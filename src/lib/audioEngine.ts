// Cinematic Japanese Chillhop / Nujabes-inspired Lofi Engine + Theatrical Intro SFX + MP3 Drop-in.
// Day ("Sakura Sunlit Lofi", ~78 BPM) vs Night ("Midnight Shibuya Rain", ~68 BPM).
// Uses warm tape-saturated Rhodes chords, Karplus-Strong physical Koto strings, sub-bass groove,
// soft vinyl boom-bap percussion, and O-daiko/temple-bell intro cues.

export type ThemeMode = 'light' | 'dark'
export type AudioState = 'playing' | 'blocked' | 'muted'

// Day: Nujabes-inspired bright jazz-hop (Fmaj9 -> Em7 -> Dm9 -> Cmaj9)
const DAY_CHORDS: number[][] = [
  [174.61, 220.0, 261.63, 329.63, 392.0],
  [164.81, 196.0, 246.94, 293.66, 392.0],
  [146.83, 174.61, 220.0, 261.63, 329.63],
  [130.81, 164.81, 196.0, 246.94, 293.66],
]
const DAY_BASS = [87.31, 82.41, 73.42, 65.41]
const DAY_KOTO = [349.23, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0]
const DAY_MELODY = [
  2, -1, 3, 4, -1, 3, 2, -1,
  5, -1, 4, -1, 2, 1, 0, -1,
  2, -1, 4, 6, -1, 5, 4, 3,
  2, -1, 1, -1, 3, -1, -1, -1,
]

// Night: Midnight Tokyo Rain Chillhop (Dm11 -> Bbmaj9 -> Gm9 -> A7sus4)
const NIGHT_CHORDS: number[][] = [
  [146.83, 174.61, 220.0, 261.63, 329.63],
  [116.54, 174.61, 220.0, 261.63, 293.66],
  [196.0, 233.08, 293.66, 349.23, 440.0],
  [110.0, 164.81, 196.0, 261.63, 293.66],
]
const NIGHT_BASS = [73.42, 58.27, 98.0, 55.0]
const NIGHT_KOTO = [293.66, 329.63, 349.23, 440.0, 466.16, 587.33, 659.25, 698.46]
const NIGHT_MELODY = [
  5, -1, -1, 3, 2, -1, 0, -1,
  3, -1, 4, -1, 3, -1, 1, -1,
  5, -1, 6, -1, 7, -1, 5, 3,
  2, -1, 1, -1, 0, -1, -1, -1,
]

type Listener = (state: AudioState) => void

class JapaneseAudioEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private musicBus: GainNode | null = null
  private sfxBus: GainNode | null = null
  private reverbSend: GainNode | null = null
  private delaySend: GainNode | null = null
  private ambienceGain: GainNode | null = null
  private ambienceFilter: BiquadFilterNode | null = null
  private timerId: number | null = null
  private step = 0
  private enabled = true
  private theme: ThemeMode = 'light'
  private running = false
  private listeners = new Set<Listener>()
  private noiseBuffer: AudioBuffer | null = null
  private kotoCache = new Map<string, AudioBuffer>()

  private mp3Checked = false
  private mp3Available: Record<ThemeMode, boolean> = { light: false, dark: false }
  private mp3El: Record<ThemeMode, HTMLAudioElement | null> = { light: null, dark: null }

  subscribe(fn: Listener) {
    this.listeners.add(fn)
    fn(this.getState())
    return () => {
      this.listeners.delete(fn)
    }
  }

  getState(): AudioState {
    if (!this.enabled) return 'muted'
    if (this.running) return 'playing'
    return 'blocked'
  }

  private emit() {
    const s = this.getState()
    this.listeners.forEach((fn) => fn(s))
  }

  private async probeCustomTracks() {
    if (this.mp3Checked || typeof window === 'undefined') return
    this.mp3Checked = true
    try {
      const base = import.meta.env.BASE_URL
      const res = await fetch(`${base}audio/manifest.json`)
      if (!res.ok) return
      const manifest = (await res.json()) as { day?: string | null; night?: string | null }
      const mapping: Record<ThemeMode, string | null | undefined> = {
        light: manifest.day,
        dark: manifest.night,
      }
      ;(['light', 'dark'] as ThemeMode[]).forEach((mode) => {
        const rawSrc = mapping[mode]
        if (typeof rawSrc === 'string' && rawSrc.trim().length > 0) {
          const resolved = rawSrc.startsWith('http')
            ? rawSrc
            : `${base}${rawSrc.replace(/^\/+/, '')}`
          this.mp3Available[mode] = true
          const audio = new Audio(resolved)
          audio.loop = true
          audio.volume = 0.34
          this.mp3El[mode] = audio
        }
      })
    } catch {
      this.mp3Available = { light: false, dark: false }
    }
  }

  setTheme(theme: ThemeMode) {
    if (this.theme === theme) return
    this.theme = theme
    this.syncMp3Playback()
    if (!this.ctx || !this.ambienceFilter || !this.ambienceGain) return
    const now = this.ctx.currentTime
    this.ambienceFilter.frequency.cancelScheduledValues(now)
    this.ambienceFilter.frequency.setTargetAtTime(theme === 'dark' ? 880 : 1420, now, 0.4)
    this.ambienceGain.gain.cancelScheduledValues(now)
    this.ambienceGain.gain.setTargetAtTime(theme === 'dark' ? 0.058 : 0.022, now, 0.4)
  }

  private syncMp3Playback() {
    const other: ThemeMode = this.theme === 'dark' ? 'light' : 'dark'
    const otherEl = this.mp3El[other]
    if (otherEl && !otherEl.paused) otherEl.pause()
    const activeEl = this.mp3El[this.theme]
    if (this.enabled && this.running && activeEl) {
      activeEl.play().catch(() => {})
    } else if (activeEl && !activeEl.paused) {
      activeEl.pause()
    }
  }

  private buildTapeCurve() {
    const samples = 512
    const curve = new Float32Array(samples)
    for (let i = 0; i < samples; i += 1) {
      const x = (i * 2) / samples - 1
      curve[i] = Math.tanh(x * 1.65)
    }
    return curve
  }

  private buildImpulse(ctx: AudioContext, seconds: number, decay: number) {
    const length = Math.floor(ctx.sampleRate * seconds)
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate)
    for (let ch = 0; ch < 2; ch += 1) {
      const data = impulse.getChannelData(ch)
      for (let i = 0; i < length; i += 1) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay)
      }
    }
    return impulse
  }

  private buildPinkNoise(ctx: AudioContext, seconds: number) {
    const length = Math.floor(ctx.sampleRate * seconds)
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const output = buffer.getChannelData(0)
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1
      b0 = 0.99886 * b0 + white * 0.0555179
      b1 = 0.99332 * b1 + white * 0.0750759
      b2 = 0.96900 * b2 + white * 0.1538520
      b3 = 0.86650 * b3 + white * 0.3104856
      b4 = 0.55000 * b4 + white * 0.5329522
      b5 = -0.7616 * b5 - white * 0.0168980
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.048
      b6 = white * 0.115926
    }
    return buffer
  }

  private getKotoBuffer(ctx: AudioContext, freq: number, damping: number) {
    const key = `${Math.round(freq)}-${damping}`
    const cached = this.kotoCache.get(key)
    if (cached) return cached

    const sampleRate = ctx.sampleRate
    const durationSec = 2.4
    const totalSamples = Math.floor(sampleRate * durationSec)
    const period = Math.max(2, Math.round(sampleRate / freq))
    const buf = ctx.createBuffer(1, totalSamples, sampleRate)
    const out = buf.getChannelData(0)
    const ring = new Float32Array(period)
    let prev = 0
    for (let i = 0; i < period; i += 1) {
      const raw = Math.random() * 2 - 1
      prev = prev * 0.42 + raw * 0.58
      ring[i] = prev
    }
    let idx = 0
    for (let i = 0; i < totalSamples; i += 1) {
      const nextIdx = (idx + 1) % period
      const val = ring[idx]
      out[i] = val
      ring[idx] = damping * 0.5 * (val + ring[nextIdx])
      idx = nextIdx
    }
    this.kotoCache.set(key, buf)
    return buf
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (this.ctx) return this.ctx

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null

    const ctx = new AudioCtx()
    this.ctx = ctx

    // Warm analog tape master stage (gentle saturation + bus compressor)
    const tape = ctx.createWaveShaper()
    tape.curve = this.buildTapeCurve()
    tape.oversample = '2x'

    const masterLp = ctx.createBiquadFilter()
    masterLp.type = 'lowpass'
    masterLp.frequency.setValueAtTime(6400, ctx.currentTime)

    const compressor = ctx.createDynamicsCompressor()
    compressor.threshold.setValueAtTime(-16, ctx.currentTime)
    compressor.knee.setValueAtTime(20, ctx.currentTime)
    compressor.ratio.setValueAtTime(3.0, ctx.currentTime)

    tape.connect(masterLp)
    masterLp.connect(compressor)
    compressor.connect(ctx.destination)

    const master = ctx.createGain()
    master.gain.setValueAtTime(0.0001, ctx.currentTime)
    master.connect(tape)
    this.master = master

    const musicBus = ctx.createGain()
    musicBus.gain.setValueAtTime(0.86, ctx.currentTime)
    musicBus.connect(master)
    this.musicBus = musicBus

    const sfxBus = ctx.createGain()
    sfxBus.gain.setValueAtTime(0.95, ctx.currentTime)
    sfxBus.connect(master)
    this.sfxBus = sfxBus

    // Lush concert-hall wooden reverb
    const convolver = ctx.createConvolver()
    convolver.buffer = this.buildImpulse(ctx, 2.4, 2.6)
    const reverbReturn = ctx.createGain()
    reverbReturn.gain.setValueAtTime(0.32, ctx.currentTime)
    const reverbHp = ctx.createBiquadFilter()
    reverbHp.type = 'highpass'
    reverbHp.frequency.setValueAtTime(220, ctx.currentTime)
    const reverbSend = ctx.createGain()
    reverbSend.gain.setValueAtTime(1, ctx.currentTime)
    reverbSend.connect(reverbHp)
    reverbHp.connect(convolver)
    convolver.connect(reverbReturn)
    reverbReturn.connect(master)
    this.reverbSend = reverbSend

    // Analog dotted-eighth tape echo
    const delay = ctx.createDelay(1.2)
    delay.delayTime.setValueAtTime(0.44, ctx.currentTime)
    const delayFilter = ctx.createBiquadFilter()
    delayFilter.type = 'lowpass'
    delayFilter.frequency.setValueAtTime(1350, ctx.currentTime)
    const delayFeedback = ctx.createGain()
    delayFeedback.gain.setValueAtTime(0.3, ctx.currentTime)
    const delayReturn = ctx.createGain()
    delayReturn.gain.setValueAtTime(0.24, ctx.currentTime)
    const delaySend = ctx.createGain()
    delaySend.gain.setValueAtTime(1, ctx.currentTime)
    delaySend.connect(delay)
    delay.connect(delayFilter)
    delayFilter.connect(delayFeedback)
    delayFeedback.connect(delay)
    delayFilter.connect(delayReturn)
    delayReturn.connect(master)
    this.delaySend = delaySend

    // Continuous vinyl warmth / midnight rain texture
    const noiseBuffer = this.buildPinkNoise(ctx, 5)
    this.noiseBuffer = noiseBuffer
    const noise = ctx.createBufferSource()
    noise.buffer = noiseBuffer
    noise.loop = true
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(this.theme === 'dark' ? 880 : 1420, ctx.currentTime)
    const aGain = ctx.createGain()
    aGain.gain.setValueAtTime(this.theme === 'dark' ? 0.058 : 0.022, ctx.currentTime)
    noise.connect(lp)
    lp.connect(aGain)
    aGain.connect(musicBus)
    noise.start()
    this.ambienceFilter = lp
    this.ambienceGain = aGain

    return ctx
  }

  private clearTimer() {
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId)
      this.timerId = null
    }
  }

  private playRhodesChord(ctx: AudioContext, notes: number[], dur: number, isDark: boolean) {
    if (!this.musicBus || !this.reverbSend) return
    const now = ctx.currentTime
    notes.forEach((freq, idx) => {
      const t0 = now + idx * 0.032
      const osc = ctx.createOscillator()
      const mod = ctx.createOscillator()
      const modGain = ctx.createGain()
      const lp = ctx.createBiquadFilter()
      const env = ctx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, t0)
      mod.type = 'sine'
      mod.frequency.setValueAtTime(freq * 2, t0)
      modGain.gain.setValueAtTime(isDark ? 16 : 24, t0)
      modGain.gain.exponentialRampToValueAtTime(0.5, t0 + 0.55)
      mod.connect(modGain)
      modGain.connect(osc.frequency)

      lp.type = 'lowpass'
      lp.frequency.setValueAtTime(isDark ? 760 : 1240, t0)
      lp.frequency.exponentialRampToValueAtTime(360, t0 + dur)

      env.gain.setValueAtTime(0.0001, t0)
      env.gain.linearRampToValueAtTime(isDark ? 0.038 : 0.044, t0 + 0.05)
      env.gain.exponentialRampToValueAtTime(0.0007, t0 + dur)

      osc.connect(lp)
      lp.connect(env)
      env.connect(this.musicBus!)
      if (idx % 2 === 0) env.connect(this.reverbSend!)

      osc.start(t0)
      mod.start(t0)
      osc.stop(t0 + dur + 0.08)
      mod.stop(t0 + dur + 0.08)
    })
  }

  private playSubBass(ctx: AudioContext, freq: number, dur: number) {
    if (!this.musicBus) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const lp = ctx.createBiquadFilter()
    const env = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(freq, now)
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(220, now)
    env.gain.setValueAtTime(0.0001, now)
    env.gain.linearRampToValueAtTime(0.14, now + 0.025)
    env.gain.exponentialRampToValueAtTime(0.001, now + dur)
    osc.connect(lp)
    lp.connect(env)
    env.connect(this.musicBus)
    osc.start(now)
    osc.stop(now + dur + 0.05)
  }

  private playKoto(ctx: AudioContext, freq: number, gainVal: number, isDark: boolean) {
    if (!this.musicBus || !this.reverbSend || !this.delaySend) return
    const now = ctx.currentTime
    const src = ctx.createBufferSource()
    src.buffer = this.getKotoBuffer(ctx, freq, isDark ? 0.996 : 0.995)

    const body = ctx.createBiquadFilter()
    body.type = 'peaking'
    body.frequency.setValueAtTime(380, now)
    body.gain.setValueAtTime(4, now)

    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(isDark ? 1750 : 2500, now)

    const env = ctx.createGain()
    env.gain.setValueAtTime(gainVal, now)
    env.gain.exponentialRampToValueAtTime(0.0008, now + 2.3)

    src.connect(body)
    body.connect(lp)
    lp.connect(env)
    env.connect(this.musicBus)
    env.connect(this.reverbSend)
    env.connect(this.delaySend)
    src.start(now)
  }

  private playDustyKick(ctx: AudioContext, level: number) {
    if (!this.musicBus) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const env = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(104, now)
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.11)
    env.gain.setValueAtTime(level, now)
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.22)
    osc.connect(env)
    env.connect(this.musicBus)
    osc.start(now)
    osc.stop(now + 0.24)
  }

  private playBrushPerc(ctx: AudioContext, kind: 'snare' | 'hat', level: number) {
    if (!this.musicBus || !this.noiseBuffer) return
    const now = ctx.currentTime
    const src = ctx.createBufferSource()
    src.buffer = this.noiseBuffer
    const filter = ctx.createBiquadFilter()
    filter.type = kind === 'snare' ? 'bandpass' : 'highpass'
    filter.frequency.setValueAtTime(kind === 'snare' ? 1450 : 5400, now)
    filter.Q.setValueAtTime(kind === 'snare' ? 1.8 : 0.9, now)
    const env = ctx.createGain()
    env.gain.setValueAtTime(level, now)
    env.gain.exponentialRampToValueAtTime(0.0008, now + (kind === 'snare' ? 0.12 : 0.045))
    src.connect(filter)
    filter.connect(env)
    env.connect(this.musicBus)
    src.start(now)
    src.stop(now + 0.14)
  }

  private scheduleStep = () => {
    const ctx = this.ctx
    if (!ctx || !this.enabled || ctx.state !== 'running') {
      this.running = false
      this.emit()
      return
    }

    if (this.mp3Available[this.theme]) {
      this.syncMp3Playback()
      this.timerId = window.setTimeout(this.scheduleStep, 1200)
      return
    }

    const isDark = this.theme === 'dark'
    const step = this.step
    const stepInBar = step % 8
    const bar = Math.floor(step / 8) % 4

    if (isDark) {
      // ~68 BPM swung nocturnal Shibuya lofi
      const durMs = step % 2 === 0 ? 425 : 465
      if (stepInBar === 0) {
        this.playRhodesChord(ctx, NIGHT_CHORDS[bar], 3.7, true)
        this.playSubBass(ctx, NIGHT_BASS[bar], 2.5)
      }
      if (stepInBar === 5) this.playSubBass(ctx, NIGHT_BASS[bar] * 1.5, 0.95)
      if (stepInBar === 0 || stepInBar === 5) this.playDustyKick(ctx, stepInBar === 0 ? 0.18 : 0.11)
      if (stepInBar === 2 || stepInBar === 6) this.playBrushPerc(ctx, 'snare', 0.18)
      if (step % 2 === 1) this.playBrushPerc(ctx, 'hat', 0.055)

      const mIdx = NIGHT_MELODY[step % NIGHT_MELODY.length]
      if (mIdx >= 0) this.playKoto(ctx, NIGHT_KOTO[mIdx], 0.14, true)
      this.step += 1
      this.timerId = window.setTimeout(this.scheduleStep, durMs)
    } else {
      // ~78 BPM warm Nujabes-style sunlit groove
      const durMs = step % 2 === 0 ? 368 : 402
      if (stepInBar === 0) {
        this.playRhodesChord(ctx, DAY_CHORDS[bar], 3.2, false)
        this.playSubBass(ctx, DAY_BASS[bar], 2.1)
      }
      if (stepInBar === 4) this.playSubBass(ctx, DAY_BASS[bar] * 1.25, 0.85)
      if (stepInBar === 0 || stepInBar === 4) this.playDustyKick(ctx, 0.15)
      if (stepInBar === 2 || stepInBar === 6) this.playBrushPerc(ctx, 'snare', 0.14)
      if (step % 2 === 0) this.playBrushPerc(ctx, 'hat', 0.048)

      const mIdx = DAY_MELODY[step % DAY_MELODY.length]
      if (mIdx >= 0) this.playKoto(ctx, DAY_KOTO[mIdx], 0.145, false)
      this.step += 1
      this.timerId = window.setTimeout(this.scheduleStep, durMs)
    }
  }

  async start() {
    this.enabled = true
    await this.probeCustomTracks()
    const ctx = this.ensureContext()
    if (!ctx) return false

    try {
      if (ctx.state === 'suspended') {
        await ctx.resume()
      }
    } catch {
      this.emit()
      return false
    }

    if (ctx.state !== 'running' || !this.enabled) {
      this.emit()
      return false
    }

    const master = this.master
    if (master) {
      const now = ctx.currentTime
      master.gain.cancelScheduledValues(now)
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now)
      master.gain.linearRampToValueAtTime(0.46, now + 0.7)
    }

    if (!this.running) {
      this.running = true
      this.syncMp3Playback()
      this.clearTimer()
      this.scheduleStep()
    }
    this.emit()
    return true
  }

  stop() {
    this.enabled = false
    this.running = false
    this.clearTimer()
    this.syncMp3Playback()
    if (this.ctx && this.master) {
      const now = this.ctx.currentTime
      this.master.gain.cancelScheduledValues(now)
      this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now)
      this.master.gain.linearRampToValueAtTime(0.0001, now + 0.35)
    }
    this.emit()
  }

  async toggle() {
    if (this.enabled && this.running) {
      this.stop()
      return
    }
    await this.start()
  }

  // Grand theatrical Japanese SFX cues: deep O-daiko drum, bronze temple bell, brush sweep, shoji, koto glissando, and cinematic iris bloom
  playSfx(kind: 'taiko' | 'bell' | 'brush' | 'stamp' | 'shoji' | 'themeFlip' | 'kaika') {
    if (!this.enabled) return
    const ctx = this.ensureContext()
    if (!ctx || ctx.state !== 'running' || !this.sfxBus || !this.reverbSend) return
    const now = ctx.currentTime

    if (kind === 'taiko') {
      // Deep resonant Japanese O-daiko drum strike
      const drum = ctx.createOscillator()
      const env = ctx.createGain()
      drum.type = 'sine'
      drum.frequency.setValueAtTime(98, now)
      drum.frequency.exponentialRampToValueAtTime(42, now + 0.45)
      env.gain.setValueAtTime(0.42, now)
      env.gain.exponentialRampToValueAtTime(0.001, now + 1.15)
      drum.connect(env)
      env.connect(this.sfxBus)
      env.connect(this.reverbSend)
      drum.start(now)
      drum.stop(now + 1.2)
      return
    }

    if (kind === 'bell') {
      const freqs = this.theme === 'dark' ? [293.66, 587.33, 810.5] : [349.23, 698.46, 963.2]
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator()
        const env = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(f, now)
        const peak = idx === 0 ? 0.16 : idx === 1 ? 0.07 : 0.035
        env.gain.setValueAtTime(0.0001, now)
        env.gain.linearRampToValueAtTime(peak, now + 0.015)
        env.gain.exponentialRampToValueAtTime(0.0004, now + (idx === 0 ? 2.8 : 1.8))
        osc.connect(env)
        env.connect(this.sfxBus!)
        env.connect(this.reverbSend!)
        osc.start(now)
        osc.stop(now + 3.0)
      })
      return
    }

    if (kind === 'brush' && this.noiseBuffer) {
      const src = ctx.createBufferSource()
      src.buffer = this.noiseBuffer
      const bp = ctx.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.setValueAtTime(540, now)
      bp.frequency.exponentialRampToValueAtTime(1780, now + 0.5)
      bp.frequency.exponentialRampToValueAtTime(820, now + 0.9)
      bp.Q.setValueAtTime(2.0, now)
      const env = ctx.createGain()
      env.gain.setValueAtTime(0.0001, now)
      env.gain.linearRampToValueAtTime(0.22, now + 0.18)
      env.gain.exponentialRampToValueAtTime(0.0008, now + 0.92)
      src.connect(bp)
      bp.connect(env)
      env.connect(this.sfxBus)
      src.start(now)
      src.stop(now + 0.98)
      return
    }

    if (kind === 'stamp') {
      this.playSfx('taiko')
      const scale = this.theme === 'dark' ? NIGHT_KOTO : DAY_KOTO
      this.playKoto(ctx, scale[5], 0.18, this.theme === 'dark')
      return
    }

    if (kind === 'shoji') {
      if (this.noiseBuffer) {
        const slide = ctx.createBufferSource()
        slide.buffer = this.noiseBuffer
        const bp = ctx.createBiquadFilter()
        bp.type = 'bandpass'
        bp.frequency.setValueAtTime(320, now)
        bp.frequency.exponentialRampToValueAtTime(920, now + 0.48)
        bp.frequency.exponentialRampToValueAtTime(250, now + 0.95)
        bp.Q.setValueAtTime(1.4, now)
        const env = ctx.createGain()
        env.gain.setValueAtTime(0.0001, now)
        env.gain.linearRampToValueAtTime(0.28, now + 0.14)
        env.gain.exponentialRampToValueAtTime(0.0008, now + 1.0)
        slide.connect(bp)
        bp.connect(env)
        env.connect(this.sfxBus)
        slide.start(now)
        slide.stop(now + 1.05)
      }
      const scale = this.theme === 'dark' ? NIGHT_KOTO : DAY_KOTO
      scale.slice(0, 7).forEach((freq, idx) => {
        window.setTimeout(() => {
          if (!this.enabled || this.ctx?.state !== 'running') return
          this.playKoto(this.ctx, freq, 0.12, this.theme === 'dark')
        }, idx * 78)
      })
      return
    }

    if (kind === 'themeFlip') {
      const scale = this.theme === 'dark' ? NIGHT_KOTO : DAY_KOTO
      this.playKoto(ctx, scale[4], 0.13, this.theme === 'dark')
      window.setTimeout(() => {
        if (this.ctx?.state === 'running') this.playKoto(this.ctx, scale[6], 0.11, this.theme === 'dark')
      }, 110)
      return
    }

    if (kind === 'kaika') {
      // Soft wind sweep + ascending full pentatonic koto bloom as the iris opens
      if (this.noiseBuffer) {
        const sweep = ctx.createBufferSource()
        sweep.buffer = this.noiseBuffer
        const bp = ctx.createBiquadFilter()
        bp.type = 'bandpass'
        bp.frequency.setValueAtTime(280, now)
        bp.frequency.exponentialRampToValueAtTime(1650, now + 0.65)
        bp.frequency.exponentialRampToValueAtTime(420, now + 1.45)
        bp.Q.setValueAtTime(1.1, now)
        const env = ctx.createGain()
        env.gain.setValueAtTime(0.0001, now)
        env.gain.linearRampToValueAtTime(0.24, now + 0.25)
        env.gain.exponentialRampToValueAtTime(0.0008, now + 1.5)
        sweep.connect(bp)
        bp.connect(env)
        env.connect(this.sfxBus)
        env.connect(this.reverbSend)
        sweep.start(now)
        sweep.stop(now + 1.55)
      }
      const scale = this.theme === 'dark' ? NIGHT_KOTO : DAY_KOTO
      const notes = [scale[0], scale[1], scale[2], scale[4], scale[5], scale[6], scale[7], scale[4] * 2]
      notes.forEach((freq, idx) => {
        window.setTimeout(() => {
          if (!this.enabled || this.ctx?.state !== 'running') return
          this.playKoto(this.ctx, freq, 0.115 + idx * 0.006, this.theme === 'dark')
        }, idx * 72)
      })
    }
  }
}

export const audioEngine = new JapaneseAudioEngine()
