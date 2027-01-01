import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PROFILE } from '../data/portfolio'
import { audioEngine, type AudioState, type ThemeMode } from '../lib/audioEngine'
import { HankoStamp } from './HankoStamp'

interface OpeningCurtainProps {
  visible: boolean
  theme: ThemeMode
  onDone: () => void
}

// Grand 6-Act Japanese Cinema Overture (Ku -> Gekka -> Hana -> Mei -> Ma -> Kaika)
// Total luxurious runtime ~8.8s before aperture reveal completes (skippable anytime).
const TIMELINE = {
  toriiStart: 0.15,
  toriiEnd: 1.85,
  ensoStart: 1.15,
  ensoEnd: 2.95,
  fujiStart: 1.75,
  fujiEnd: 3.65,
  branchesStart: 2.65,
  branchesEnd: 4.85,
  lanternsStart: 3.15,
  lanternsEnd: 4.95,
  sealImpact: 4.55,
  titleStart: 4.75,
  apertureStart: 7.55,
  apertureDuration: 1.32,
}

const NAME_WORDS = PROFILE.fullName.split(' ')

interface DustMote {
  x: number
  y: number
  r: number
  vx: number
  vy: number
  phase: number
  gold: boolean
}

interface Petal {
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  vrot: number
  size: number
  depth: number
  phase: number
  burstVx: number
  burstVy: number
}

interface InkDroplet {
  angle: number
  radiusOff: number
  size: number
  appearAt: number
}

interface GoldSpark {
  angle: number
  speed: number
  size: number
}

interface Star {
  x: number
  y: number
  r: number
  phase: number
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v))
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - clamp(t, 0, 1), 3)
}

function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1)
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

function drawNotchedPetal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  fill: string,
  alpha: number,
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rot)
  ctx.globalAlpha = alpha
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.moveTo(0, -size)
  ctx.bezierCurveTo(size * 0.74, -size * 0.56, size * 0.78, size * 0.45, size * 0.22, size * 0.94)
  ctx.lineTo(0, size * 0.56)
  ctx.lineTo(-size * 0.22, size * 0.94)
  ctx.bezierCurveTo(-size * 0.78, size * 0.45, -size * 0.74, -size * 0.56, 0, -size)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

function drawBlossom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  rot: number,
  isDark: boolean,
) {
  if (scale <= 0.02) return
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rot)
  ctx.scale(scale, scale)

  for (let i = 0; i < 5; i += 1) {
    ctx.save()
    ctx.rotate((i * Math.PI * 2) / 5)
    const grad = ctx.createRadialGradient(0, -10, 1, 0, -10, 12)
    grad.addColorStop(0, isDark ? '#ffebf3' : '#fff6fa')
    grad.addColorStop(1, isDark ? '#dc83a6' : '#e28dae')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(-6.5, -5, -7, -15, -2.2, -17)
    ctx.lineTo(0, -13.5)
    ctx.lineTo(2.2, -17)
    ctx.bezierCurveTo(7, -15, 6.5, -5, 0, 0)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

  ctx.fillStyle = isDark ? '#f4cc82' : '#c97236'
  ctx.beginPath()
  ctx.arc(0, 0, 2.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

// Organic variable-width sumi-e Enso brush circle with tapered dry-brush end & splatter droplets.
function drawEnsoCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  progress: number,
  isDark: boolean,
  droplets: InkDroplet[],
) {
  if (progress <= 0) return
  const startAngle = -Math.PI * 0.62
  const sweep = Math.PI * 1.92 * easeOutCubic(progress)
  const segments = 108
  const activeSegs = Math.max(2, Math.floor(segments * clamp(progress, 0, 1)))

  ctx.save()

  // Wet-ink golden/crimson bleed halo beneath the brush
  ctx.strokeStyle = isDark ? 'rgba(244, 206, 126, 0.16)' : 'rgba(166, 38, 36, 0.12)'
  ctx.lineCap = 'round'
  ctx.lineWidth = radius * 0.105
  ctx.beginPath()
  ctx.arc(cx, cy, radius, startAngle, startAngle + sweep)
  ctx.stroke()

  // Outer fine ornamental silk hairline ring tracing opposite direction
  const hairlineSweep = Math.PI * 2 * easeOutCubic(clamp((progress - 0.12) / 0.88, 0, 1))
  if (hairlineSweep > 0.05) {
    ctx.strokeStyle = isDark ? 'rgba(244, 206, 126, 0.24)' : 'rgba(22, 32, 50, 0.16)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(cx, cy, radius * 1.075, Math.PI * 0.4, Math.PI * 0.4 - hairlineSweep, true)
    ctx.stroke()
  }

  // Multi-bristle calligraphic tapered ribbons
  for (let b = -2; b <= 2; b += 1) {
    const radialOffset = b * (radius * 0.009)
    ctx.strokeStyle =
      b === 0
        ? isDark
          ? 'rgba(244, 206, 126, 0.92)'
          : 'rgba(22, 32, 50, 0.9)'
        : isDark
          ? `rgba(239, 138, 130, ${0.28 - Math.abs(b) * 0.07})`
          : `rgba(166, 38, 36, ${0.24 - Math.abs(b) * 0.06})`

    ctx.beginPath()
    for (let i = 0; i <= activeSegs; i += 1) {
      const f = i / segments
      const ang = startAngle + Math.PI * 1.92 * f
      const dry = f > 0.72 ? Math.sin(f * 52 + b * 2.1) * radius * 0.008 : 0
      const r = radius + radialOffset + Math.sin(f * 13 + b) * radius * 0.011 + dry
      const px = cx + Math.cos(ang) * r
      const py = cy + Math.sin(ang) * r
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    const baseWidth = Math.max(1.2, radius * (0.046 - Math.abs(b) * 0.011))
    ctx.lineWidth = baseWidth * (1 - clamp(progress - 0.82, 0, 0.18) * 1.45)
    ctx.stroke()
  }

  // Fine ink splatter flung off the wet brush tip
  for (const d of droplets) {
    if (progress < d.appearAt) continue
    const dp = easeOutCubic((progress - d.appearAt) / 0.16)
    const x = cx + Math.cos(d.angle) * (radius + d.radiusOff * dp)
    const y = cy + Math.sin(d.angle) * (radius + d.radiusOff * dp)
    ctx.fillStyle = isDark ? 'rgba(244, 206, 126, 0.72)' : 'rgba(166, 38, 36, 0.54)'
    ctx.globalAlpha = dp * 0.8
    ctx.beginPath()
    ctx.arc(x, y, d.size * dp, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.restore()
}

export function OpeningCurtain({ visible, theme, onDone }: OpeningCurtainProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [phase, setPhase] = useState<'playing' | 'opening'>('playing')
  const [actLabel, setActLabel] = useState('空')
  const [showTitle, setShowTitle] = useState(false)
  const [showSealImpact, setShowSealImpact] = useState(false)
  const [audioState, setAudioState] = useState<AudioState>(() => audioEngine.getState())
  const isDark = theme === 'dark'

  const exitingRef = useRef(false)
  const exitStartRef = useRef(0)
  const doneCalledRef = useRef(false)
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone

  useEffect(() => {
    return audioEngine.subscribe(setAudioState)
  }, [])

  const triggerExit = () => {
    if (exitingRef.current || doneCalledRef.current) return
    exitingRef.current = true
    exitStartRef.current = performance.now()
    setPhase('opening')
    audioEngine.playSfx('kaika')
  }

  useEffect(() => {
    if (!visible) {
      exitingRef.current = false
      doneCalledRef.current = false
      setPhase('playing')
      setActLabel('空')
      setShowTitle(false)
      setShowSealImpact(false)
      return
    }

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let w = window.innerWidth
    let h = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
    }
    resize()
    window.addEventListener('resize', resize, { passive: true })

    // Atmospheric seed buffers
    const dust: DustMote[] = Array.from({ length: 84 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.9 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.008,
      vy: -0.006 - Math.random() * 0.013,
      phase: Math.random() * Math.PI * 2,
      gold: Math.random() > 0.24,
    }))

    const stars: Star[] = Array.from({ length: 145 }, (_, i) => ({
      x: ((i * 73.17) % 100) / 100,
      y: Math.pow(((i * 37.91) % 100) / 100, 1.32) * 0.58,
      r: 0.5 + (i % 4) * 0.36,
      phase: i * 1.13,
    }))

    const petals: Petal[] = Array.from({ length: 88 }, (_, i) => {
      const ang = (i / 88) * Math.PI * 2 + (Math.random() - 0.5) * 0.45
      const burstSpeed = 280 + Math.random() * 580
      return {
        x: Math.random() * w,
        y: Math.random() * h - h * 0.25,
        vx: -26 - Math.random() * 46,
        vy: 18 + Math.random() * 34,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 3.2,
        size: 4.8 + Math.random() * 7.8,
        depth: Math.random(),
        phase: Math.random() * Math.PI * 2,
        burstVx: Math.cos(ang) * burstSpeed,
        burstVy: Math.sin(ang) * burstSpeed - 105,
      }
    })

    const droplets: InkDroplet[] = Array.from({ length: 22 }, (_, i) => {
      const f = i / 22
      return {
        angle: -Math.PI * 0.58 + f * Math.PI * 1.9,
        radiusOff: (i % 2 === 0 ? 1 : -1) * (10 + Math.random() * 28),
        size: 1.3 + Math.random() * 2.5,
        appearAt: f * 0.92 + 0.04,
      }
    })

    const sealSparks: GoldSpark[] = Array.from({ length: 26 }, (_, i) => ({
      angle: (i / 26) * Math.PI * 2 + Math.sin(i * 3.1) * 0.14,
      speed: 38 + (i % 5) * 22,
      size: 1.4 + (i % 3) * 0.9,
    }))

    // Choreographed Audio & Act Timeline
    audioEngine.playSfx('bell')
    const timers: number[] = []
    timers.push(window.setTimeout(() => {
      setActLabel('月')
      audioEngine.playSfx('brush')
    }, TIMELINE.ensoStart * 1000))
    timers.push(window.setTimeout(() => setActLabel('花'), TIMELINE.branchesStart * 1000))
    timers.push(window.setTimeout(() => {
      setActLabel('銘')
      setShowSealImpact(true)
      audioEngine.playSfx('stamp')
    }, TIMELINE.sealImpact * 1000))
    timers.push(window.setTimeout(() => setShowTitle(true), TIMELINE.titleStart * 1000))
    timers.push(window.setTimeout(() => setActLabel('間'), 6350))
    timers.push(window.setTimeout(() => triggerExit(), TIMELINE.apertureStart * 1000))

    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        void audioEngine.start().then(() => triggerExit())
        triggerExit()
      }
    }
    window.addEventListener('keydown', onKeyDown)

    const startTime = performance.now()
    let prevTime = startTime
    let rafId = 0

    const drawFrame = (now: number) => {
      const t = (now - startTime) / 1000
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000))
      prevTime = now

      const exitElapsed = exitingRef.current ? (now - exitStartRef.current) / 1000 : 0
      const exitP = exitingRef.current ? clamp(exitElapsed / TIMELINE.apertureDuration, 0, 1) : 0
      const irisEased = easeInOutCubic(exitP)

      const cx = w * 0.5
      const cy = h * (w < 640 ? 0.34 : 0.365)
      const ensoR = Math.min(w, h) * (w < 640 ? 0.3 : 0.248)
      const sunX = cx + ensoR * 0.08
      const sunY = cy - ensoR * 0.42
      const maxR = Math.hypot(w, h) * 1.1

      ctx.save()
      ctx.scale(dpr, dpr)
      ctx.clearRect(0, 0, w, h)

      // Smooth Kintsugi Iris Hole opening straight through the canvas into real WebGL Fuji Hero
      if (exitingRef.current && irisEased > 0.001) {
        const holeR = irisEased * maxR
        ctx.save()
        ctx.beginPath()
        ctx.rect(0, 0, w, h)
        ctx.arc(sunX, sunY, holeR, 0, Math.PI * 2, true)
        ctx.clip()
      }

      // 1. Rich Atmospheric Lacquer / Warm Handmade Washi Backdrop
      const bgGrad = ctx.createRadialGradient(sunX, sunY, 24, cx, cy, Math.max(w, h) * 0.82)
      if (isDark) {
        bgGrad.addColorStop(0, '#192d54')
        bgGrad.addColorStop(0.4, '#0c162b')
        bgGrad.addColorStop(1, '#030710')
      } else {
        bgGrad.addColorStop(0, '#fffbf2')
        bgGrad.addColorStop(0.48, '#f4ede0')
        bgGrad.addColorStop(1, '#ddcfba')
      }
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, w, h)

      // Delicate shoji grid whisper in deep corners
      ctx.strokeStyle = isDark ? 'rgba(244, 206, 126, 0.028)' : 'rgba(20, 30, 48, 0.036)'
      ctx.lineWidth = 1
      for (let gx = w / 6; gx < w; gx += w / 6) {
        ctx.beginPath()
        ctx.moveTo(gx, 0)
        ctx.lineTo(gx, h)
        ctx.stroke()
      }
      for (let gy = h / 5; gy < h; gy += h / 5) {
        ctx.beginPath()
        ctx.moveTo(0, gy)
        ctx.lineTo(w, gy)
        ctx.stroke()
      }

      // 2. Twinkling Starfield + Poetic Shooting Star (Night) OR Diagonal Sunbeams (Day)
      if (isDark) {
        const starAlpha = easeOutCubic(t / 1.8)
        for (const s of stars) {
          const tw = 0.35 + 0.65 * Math.sin(t * 2.1 + s.phase)
          ctx.fillStyle = `rgba(232, 242, 255, ${starAlpha * tw * 0.8})`
          ctx.beginPath()
          ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2)
          ctx.fill()
        }
        // Shooting star arcing gently across upper left between 2.6s and 4.1s
        if (t > 2.6 && t < 4.2) {
          const sp = (t - 2.6) / 1.6
          const sx = w * (0.34 - sp * 0.24)
          const sy = h * (0.1 + sp * 0.14)
          const a = Math.sin(sp * Math.PI) * 0.9
          const sGrad = ctx.createLinearGradient(sx, sy, sx + 96, sy - 54)
          sGrad.addColorStop(0, `rgba(255, 250, 236, ${a})`)
          sGrad.addColorStop(1, 'rgba(180, 214, 255, 0)')
          ctx.strokeStyle = sGrad
          ctx.lineWidth = 1.6
          ctx.beginPath()
          ctx.moveTo(sx, sy)
          ctx.lineTo(sx + 96, sy - 54)
          ctx.stroke()
        }
      } else {
        const rayAlpha = easeOutCubic(t / 1.6) * 0.16
        for (let r = 0; r < 4; r += 1) {
          const rx = w * (0.2 + r * 0.22) + Math.sin(t * 0.35 + r) * 20
          const rayGrad = ctx.createLinearGradient(rx, 0, rx - 170, h * 0.88)
          rayGrad.addColorStop(0, `rgba(255, 224, 166, ${rayAlpha})`)
          rayGrad.addColorStop(1, 'rgba(255, 224, 166, 0)')
          ctx.fillStyle = rayGrad
          ctx.beginPath()
          ctx.moveTo(rx - 38, 0)
          ctx.lineTo(rx + 62, 0)
          ctx.lineTo(rx - 140, h * 0.88)
          ctx.lineTo(rx - 260, h * 0.88)
          ctx.closePath()
          ctx.fill()
        }
      }

      // 3. Expanding Bronze Temple Bell Acoustic Ripples
      for (let ring = 0; ring < 4; ring += 1) {
        const rt = t - ring * 0.28
        if (rt <= 0 || rt > 3.2) continue
        const rp = rt / 3.2
        const rad = ensoR * (0.14 + easeOutCubic(rp) * 1.85)
        ctx.strokeStyle = isDark
          ? `rgba(244, 206, 126, ${(1 - rp) * 0.24})`
          : `rgba(166, 38, 36, ${(1 - rp) * 0.18})`
        ctx.lineWidth = 1.4 - rp * 0.9
        ctx.beginPath()
        ctx.arc(sunX, sunY, rad, 0, Math.PI * 2)
        ctx.stroke()
      }

      // 4. Act I & II: Medallion Interior (Rising Torii from Mist -> Mount Fuji -> Moon/Sun -> Toro Nagashi)
      const toriiP = easeOutCubic((t - TIMELINE.toriiStart) / (TIMELINE.toriiEnd - TIMELINE.toriiStart))
      const fujiP = easeOutCubic((t - TIMELINE.fujiStart) / (TIMELINE.fujiEnd - TIMELINE.fujiStart))
      const lantP = easeOutCubic((t - TIMELINE.lanternsStart) / (TIMELINE.lanternsEnd - TIMELINE.lanternsStart))

      if (toriiP > 0.001) {
        ctx.save()
        ctx.beginPath()
        ctx.arc(cx, cy, ensoR * 0.94, 0, Math.PI * 2)
        ctx.clip()

        const horizonY = cy + ensoR * 0.28
        const discR = ensoR * 0.19

        // Rising Moon / Crimson Sun disc (cleanly clear above Fuji snowcap!)
        if (fujiP > 0.01) {
          const sunRiseY = sunY + (1 - fujiP) * ensoR * 0.24
          const halo = ctx.createRadialGradient(sunX, sunRiseY, discR * 0.2, sunX, sunRiseY, discR * 3.4)
          if (isDark) {
            halo.addColorStop(0, `rgba(232, 240, 255, ${0.46 * fujiP})`)
            halo.addColorStop(0.4, `rgba(116, 152, 224, ${0.2 * fujiP})`)
            halo.addColorStop(1, 'rgba(116, 152, 224, 0)')
          } else {
            halo.addColorStop(0, `rgba(218, 66, 54, ${0.38 * fujiP})`)
            halo.addColorStop(0.45, `rgba(236, 146, 98, ${0.18 * fujiP})`)
            halo.addColorStop(1, 'rgba(236, 146, 98, 0)')
          }
          ctx.fillStyle = halo
          ctx.beginPath()
          ctx.arc(sunX, sunRiseY, discR * 3.4, 0, Math.PI * 2)
          ctx.fill()

          ctx.fillStyle = isDark ? `rgba(242, 248, 255, ${0.97 * fujiP})` : `rgba(182, 42, 36, ${0.9 * fujiP})`
          ctx.beginPath()
          ctx.arc(sunX, sunRiseY, discR, 0, Math.PI * 2)
          ctx.fill()

          // Painted Concave Mount Fuji
          const fBaseY = horizonY + (1 - fujiP) * ensoR * 0.26
          const fH = ensoR * 0.48
          const fHalfW = ensoR * 0.94
          const fPeakY = fBaseY - fH

          const fujiGrad = ctx.createLinearGradient(cx, fPeakY, cx, fBaseY)
          if (isDark) {
            fujiGrad.addColorStop(0, `rgba(28, 46, 86, ${fujiP})`)
            fujiGrad.addColorStop(1, `rgba(10, 18, 40, ${fujiP})`)
          } else {
            fujiGrad.addColorStop(0, `rgba(42, 62, 92, ${fujiP})`)
            fujiGrad.addColorStop(1, `rgba(136, 152, 174, ${fujiP * 0.72})`)
          }
          ctx.beginPath()
          ctx.moveTo(cx - fHalfW, fBaseY)
          ctx.bezierCurveTo(cx - fHalfW * 0.45, fBaseY - fH * 0.24, cx - ensoR * 0.2, fPeakY + fH * 0.24, cx - ensoR * 0.08, fPeakY)
          ctx.lineTo(cx + ensoR * 0.08, fPeakY)
          ctx.bezierCurveTo(cx + ensoR * 0.2, fPeakY + fH * 0.24, cx + fHalfW * 0.45, fBaseY - fH * 0.24, cx + fHalfW, fBaseY)
          ctx.closePath()
          ctx.fillStyle = fujiGrad
          ctx.fill()

          // Wind-carved ukiyo-e snowcap
          ctx.fillStyle = isDark ? `rgba(220, 234, 255, ${0.92 * fujiP})` : `rgba(255, 252, 246, ${0.96 * fujiP})`
          ctx.beginPath()
          ctx.moveTo(cx - ensoR * 0.08, fPeakY)
          ctx.lineTo(cx + ensoR * 0.08, fPeakY)
          ctx.lineTo(cx + ensoR * 0.24, fPeakY + fH * 0.32)
          ctx.lineTo(cx + ensoR * 0.11, fPeakY + fH * 0.26)
          ctx.lineTo(cx + ensoR * 0.03, fPeakY + fH * 0.36)
          ctx.lineTo(cx - ensoR * 0.07, fPeakY + fH * 0.26)
          ctx.lineTo(cx - ensoR * 0.16, fPeakY + fH * 0.35)
          ctx.lineTo(cx - ensoR * 0.25, fPeakY + fH * 0.31)
          ctx.closePath()
          ctx.fill()
        }

        // Reflective Lake Wash + horizontal moonlight shimmer
        const lakeGrad = ctx.createLinearGradient(0, horizonY, 0, cy + ensoR)
        lakeGrad.addColorStop(0, isDark ? `rgba(14, 26, 52, ${0.88 * toriiP})` : `rgba(62, 96, 128, ${0.56 * toriiP})`)
        lakeGrad.addColorStop(1, isDark ? `rgba(6, 12, 26, ${0.96 * toriiP})` : `rgba(232, 220, 202, ${0.92 * toriiP})`)
        ctx.fillStyle = lakeGrad
        ctx.fillRect(cx - ensoR, horizonY, ensoR * 2, ensoR)

        ctx.fillStyle = isDark ? `rgba(220, 234, 255, ${0.34 * fujiP})` : `rgba(255, 240, 210, ${0.42 * fujiP})`
        for (let r = 0; r < 10; r += 1) {
          const p = r / 10
          const rw = discR * (0.85 + p * 1.65) * (0.7 + 0.3 * Math.sin(t * 2.5 + r))
          ctx.fillRect(cx - rw / 2 + Math.sin(t * 1.7 + r * 1.2) * 5, horizonY + 8 + p * ensoR * 0.46, rw, 1.8)
        }

        // Act I hero anchor: Lone Lakeside Torii Gate rising from mist
        const ty = horizonY + 10 + (1 - toriiP) * 26
        ctx.fillStyle = isDark ? `rgba(234, 90, 78, ${0.86 * toriiP})` : `rgba(168, 36, 32, ${0.88 * toriiP})`
        ctx.fillRect(cx - 18, ty - 30, 3.8, 32)
        ctx.fillRect(cx + 14.2, ty - 30, 3.8, 32)
        ctx.fillRect(cx - 25, ty - 25, 50, 3.2)
        ctx.fillRect(cx - 29, ty - 32, 58, 4.2)

        // Reflected Torii silhouette beneath water
        ctx.globalAlpha = 0.25 * toriiP
        ctx.fillRect(cx - 18, horizonY + 12, 3.8, 22)
        ctx.fillRect(cx + 14.2, horizonY + 12, 3.8, 22)
        ctx.fillRect(cx - 25, horizonY + 26, 50, 3)
        ctx.globalAlpha = 1

        // Act III: 3 Glowing Paper Toro Nagashi River Lanterns drifting across ripples!
        if (lantP > 0.01) {
          const lConfigs: [number, number, number][] = [
            [-0.44, 0.26, 0.85],
            [-0.16, 0.44, 1.0],
            [0.38, 0.32, 0.9],
          ]
          for (let i = 0; i < lConfigs.length; i += 1) {
            const [ox, oy, sc] = lConfigs[i]
            const lx = cx + ox * ensoR + Math.sin(t * 0.55 + i * 2.1) * 8
            const ly = horizonY + oy * ensoR + Math.sin(t * 1.8 + i) * 1.8
            const aura = ctx.createRadialGradient(lx, ly - 4, 1, lx, ly - 4, 18 * sc)
            aura.addColorStop(0, `rgba(255, 220, 148, ${0.72 * lantP})`)
            aura.addColorStop(1, 'rgba(255, 168, 76, 0)')
            ctx.fillStyle = aura
            ctx.beginPath()
            ctx.arc(lx, ly - 4, 18 * sc, 0, Math.PI * 2)
            ctx.fill()

            ctx.fillStyle = `rgba(255, 240, 198, ${0.95 * lantP})`
            ctx.fillRect(lx - 4.5 * sc, ly - 9 * sc, 9 * sc, 8 * sc)
            ctx.fillStyle = `rgba(38, 24, 18, ${0.9 * lantP})`
            ctx.fillRect(lx - 6 * sc, ly - 1, 12 * sc, 2.4)
          }
        }

        // Drifting kasumi mist bands sweeping gracefully across Fuji's waist
        ctx.fillStyle = isDark ? `rgba(120, 148, 198, ${0.14 * toriiP})` : `rgba(255, 248, 236, ${0.56 * toriiP})`
        for (let m = 0; m < 2; m += 1) {
          const mx = cx + Math.sin(t * (0.42 + m * 0.16) + m * 2.2) * (ensoR * 0.3)
          const my = horizonY - m * ensoR * 0.16
          ctx.beginPath()
          ctx.ellipse(mx, my, ensoR * 0.58, ensoR * 0.055, 0, 0, Math.PI * 2)
          ctx.fill()
        }

        ctx.restore()
      }

      // 5. Act II: Wet Sumi-e Enso Brush Circle
      const ensoP = clamp((t - TIMELINE.ensoStart) / (TIMELINE.ensoEnd - TIMELINE.ensoStart), 0, 1)
      drawEnsoCircle(ctx, cx, cy, ensoR, ensoP, isDark, droplets)

      // 6. Act III: Twin Tapered Hand-Painted Sakura Boughs (Upper-Right AND Lower-Left!)
      const brP = easeOutCubic((t - TIMELINE.branchesStart) / (TIMELINE.branchesEnd - TIMELINE.branchesStart))
      if (brP > 0.01 && w >= 520) {
        const sway = Math.sin(t * 1.15) * 4

        // Upper-right bough
        ctx.save()
        ctx.strokeStyle = isDark ? '#2a222c' : '#3b2b26'
        ctx.lineCap = 'round'
        const startX = w + 12
        const startY = h * 0.08
        const midX = w * 0.84
        const midY = h * 0.21 + sway
        const endX = w * 0.72
        const endY = h * 0.18 + sway * 1.4
        const baseEndX = startX + (midX - startX) * brP
        const baseEndY = startY + (midY - startY) * brP
        ctx.lineWidth = 8.5
        ctx.beginPath()
        ctx.moveTo(startX, startY)
        ctx.lineTo(baseEndX, baseEndY)
        ctx.stroke()

        ctx.lineWidth = 4.2
        ctx.beginPath()
        ctx.moveTo(baseEndX, baseEndY)
        ctx.quadraticCurveTo(
          midX + (endX - midX) * 0.35 * brP,
          midY + (endY - midY) * 0.25 * brP,
          startX + (endX - startX) * brP,
          startY + (endY - startY) * brP,
        )
        ctx.stroke()

        if (brP > 0.42) {
          const sp = easeOutCubic((brP - 0.42) / 0.58)
          ctx.lineWidth = 2.6
          ctx.beginPath()
          ctx.moveTo(w * 0.86, h * 0.19 + sway * 0.5)
          ctx.lineTo(w * 0.86 - 58 * sp, h * 0.19 + 44 * sp + sway)
          ctx.stroke()
        }

        const upperBlooms: [number, number, number, number][] = [
          [w * 0.91, h * 0.14 + sway * 0.3, 0.96, 0.28],
          [w * 0.85, h * 0.19 + sway * 0.6, 1.15, 0.42],
          [w * 0.79, h * 0.19 + sway * 0.9, 1.0, 0.58],
          [w * 0.73, h * 0.18 + sway * 1.2, 0.88, 0.74],
          [w * 0.81, h * 0.25 + sway * 1.0, 0.9, 0.68],
          [w * 0.89, h * 0.22 + sway * 0.4, 0.78, 0.52],
          [w * 0.77, h * 0.15 + sway * 0.95, 0.64, 0.78],
          [w * 0.83, h * 0.27 + sway * 1.05, 0.58, 0.84],
        ]
        for (const [fx, fy, fScale, threshold] of upperBlooms) {
          if (brP > threshold) {
            drawBlossom(ctx, fx, fy, easeOutCubic((brP - threshold) / 0.22) * fScale, Math.sin(t + fx) * 0.15, isDark)
          }
        }
        ctx.restore()

        // Lower-left companion bough balancing the museum composition
        ctx.save()
        ctx.strokeStyle = isDark ? '#2a222c' : '#3b2b26'
        ctx.lineCap = 'round'
        const lx0 = -10
        const ly0 = h * 0.84
        const lmx = w * 0.11
        const lmy = h * 0.74 - sway * 0.7
        const lex = w * 0.21
        const ley = h * 0.76 - sway * 1.1
        ctx.lineWidth = 7.5
        ctx.beginPath()
        ctx.moveTo(lx0, ly0)
        ctx.lineTo(lx0 + (lmx - lx0) * brP, ly0 + (lmy - ly0) * brP)
        ctx.stroke()
        ctx.lineWidth = 3.8
        ctx.beginPath()
        ctx.moveTo(lx0 + (lmx - lx0) * brP, ly0 + (lmy - ly0) * brP)
        ctx.lineTo(lx0 + (lex - lx0) * brP, ly0 + (ley - ly0) * brP)
        ctx.stroke()

        const lowerBlooms: [number, number, number, number][] = [
          [w * 0.05, h * 0.8 - sway * 0.3, 0.88, 0.36],
          [w * 0.11, h * 0.75 - sway * 0.6, 1.04, 0.52],
          [w * 0.17, h * 0.76 - sway * 0.8, 0.88, 0.68],
          [w * 0.14, h * 0.8 - sway * 0.5, 0.72, 0.74],
          [w * 0.21, h * 0.75 - sway * 1.0, 0.68, 0.82],
        ]
        for (const [fx, fy, fScale, threshold] of lowerBlooms) {
          if (brP > threshold) {
            drawBlossom(ctx, fx, fy, easeOutCubic((brP - threshold) / 0.24) * fScale, Math.cos(t + fx) * 0.14, isDark)
          }
        }
        ctx.restore()
      }

      // 7. Act IV: Radial Kinpaku Gold-Spark Burst upon Seal Impact!
      const sparkAge = t - TIMELINE.sealImpact
      if (sparkAge > 0 && sparkAge < 1.3) {
        const sp = sparkAge / 1.3
        const sealY = h - (w < 640 ? 205 : 228)
        for (const gs of sealSparks) {
          const dist = 20 + easeOutCubic(sp) * gs.speed * 1.5
          const gx = cx + Math.cos(gs.angle) * dist
          const gy = sealY + Math.sin(gs.angle) * dist
          ctx.fillStyle = isDark
            ? `rgba(246, 214, 134, ${(1 - sp) * 0.9})`
            : `rgba(176, 40, 37, ${(1 - sp) * 0.72})`
          ctx.beginPath()
          ctx.arc(gx, gy, gs.size * (1 - sp * 0.4), 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // 8. Drifting 24k Kinpaku Gold-Leaf Dust Motes
      for (const m of dust) {
        m.x += m.vx * dt
        m.y += m.vy * dt
        if (m.y < -0.02) m.y = 1.02
        if (m.x < -0.02) m.x = 1.02
        if (m.x > 1.02) m.x = -0.02
        const twinkle = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 2.2 + m.phase))
        ctx.fillStyle = m.gold
          ? isDark
            ? `rgba(244, 206, 126, ${twinkle * 0.65})`
            : `rgba(188, 134, 52, ${twinkle * 0.48})`
          : isDark
            ? `rgba(240, 178, 198, ${twinkle * 0.44})`
            : `rgba(166, 38, 36, ${twinkle * 0.26})`
        ctx.beginPath()
        ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2)
        ctx.fill()
      }

      // 9. Fine Museum-Lithograph Corner Brackets
      const frameP = easeOutCubic((t - 2.2) / 1.4)
      if (frameP > 0.01) {
        const pad = w < 640 ? 18 : 34
        const arm = w < 640 ? 22 : 38
        ctx.strokeStyle = isDark
          ? `rgba(244, 206, 126, ${0.38 * frameP})`
          : `rgba(20, 30, 48, ${0.26 * frameP})`
        ctx.lineWidth = 1.2
        const corners: [number, number, number, number][] = [
          [pad, pad, 1, 1],
          [w - pad, pad, -1, 1],
          [pad, h - pad, 1, -1],
          [w - pad, h - pad, -1, -1],
        ]
        for (const [x, y, sx, sy] of corners) {
          ctx.beginPath()
          ctx.moveTo(x, y + arm * sy)
          ctx.lineTo(x, y)
          ctx.lineTo(x + arm * sx, y)
          ctx.stroke()
        }
      }

      if (exitingRef.current && irisEased > 0.001) {
        ctx.restore()

        // Double-ring Kintsugi golden aperture glowing cleanly into the real WebGL Fuji Hero
        const holeR = irisEased * maxR
        const rimAlpha = Math.sin(exitP * Math.PI) * 0.94
        ctx.save()
        ctx.strokeStyle = isDark
          ? `rgba(246, 212, 134, ${rimAlpha})`
          : `rgba(186, 46, 38, ${rimAlpha * 0.88})`
        ctx.lineWidth = 3 + (1 - exitP) * 14
        ctx.shadowColor = isDark ? 'rgba(246, 204, 118, 0.92)' : 'rgba(232, 130, 96, 0.72)'
        ctx.shadowBlur = 26
        ctx.beginPath()
        ctx.arc(sunX, sunY, holeR, 0, Math.PI * 2)
        ctx.stroke()

        // Outer whisper echo ring
        ctx.shadowBlur = 0
        ctx.lineWidth = 1.2
        ctx.strokeStyle = isDark
          ? `rgba(246, 212, 134, ${rimAlpha * 0.48})`
          : `rgba(186, 46, 38, ${rimAlpha * 0.42})`
        ctx.beginPath()
        ctx.arc(sunX, sunY, holeR + 18, 0, Math.PI * 2)
        ctx.stroke()
        ctx.restore()
      }

      // 10. 88 Depth-of-Field Falling Sakura Petals (exploding outward on Kaika reveal!)
      for (const p of petals) {
        if (exitingRef.current) {
          p.x += p.burstVx * dt
          p.y += p.burstVy * dt
          p.rot += p.vrot * 2.4 * dt
        } else {
          p.x += (p.vx + Math.sin(t * 1.3 + p.phase) * 18) * dt
          p.y += p.vy * dt
          p.rot += p.vrot * dt
          if (p.y > h + 24 || p.x < -30) {
            p.x = Math.random() * (w + 120)
            p.y = -24
          }
        }
        const fade = exitingRef.current ? clamp(1 - exitP * 1.05, 0, 1) : easeOutCubic(t / 1.4)
        const col = p.depth > 0.5 ? (isDark ? '#f8d2e2' : '#f2b8cf') : isDark ? '#d984a8' : '#e093b0'
        const sz = p.size * (p.depth < 0.25 ? 1.45 : 1)
        const a = fade * (p.depth < 0.25 ? 0.34 : 0.78)
        drawNotchedPetal(ctx, p.x, p.y, sz, p.rot, col, a)
      }

      ctx.restore()

      if (exitingRef.current && exitElapsed >= TIMELINE.apertureDuration + 0.05) {
        if (!doneCalledRef.current) {
          doneCalledRef.current = true
          onDoneRef.current()
        }
        return
      }

      rafId = window.requestAnimationFrame(drawFrame)
    }

    rafId = window.requestAnimationFrame(drawFrame)

    return () => {
      window.cancelAnimationFrame(rafId)
      timers.forEach((id) => window.clearTimeout(id))
      window.removeEventListener('resize', resize)
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = originalOverflow
    }
  }, [visible, isDark])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="presentation"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
          onClick={triggerExit}
          className="fixed inset-0 z-50 overflow-hidden"
        >
          <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 h-full w-full" />

          {/* Quiet Act Kanji Seal safely clear inside the top-left lithograph corner bracket */}
          <motion.div
            key={actLabel}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: phase === 'opening' ? 0 : 0.62, y: 0 }}
            transition={{ duration: 0.5 }}
            aria-hidden="true"
            className="pointer-events-none fixed top-9 left-8 z-20 flex items-center gap-2.5 font-mono text-[11px] sm:top-11 sm:left-14"
            style={{ color: isDark ? '#f4ce7e' : '#a62624' }}
          >
            <span className="font-display text-lg font-semibold leading-none">{actLabel}</span>
            <span className="tracking-[0.22em] opacity-75">2026</span>
          </motion.div>

          {/* Side vertical Japanese film poem credits */}
          <motion.span
            aria-hidden="true"
            initial={{ opacity: 0, y: -12 }}
            animate={phase === 'opening' ? { opacity: 0, x: -32 } : { opacity: 0.42, y: 0 }}
            transition={{ duration: phase === 'opening' ? 0.4 : 1.0, delay: phase === 'opening' ? 0 : 2.1 }}
            className="tate-gaki pointer-events-none fixed top-1/2 left-10 z-20 hidden -translate-y-1/2 font-display text-base md:block"
            style={{ color: isDark ? '#f4ce7e' : '#141e30' }}
          >
            {isDark ? '夜桜と富士' : '春の富士'}
          </motion.span>
          <motion.span
            aria-hidden="true"
            initial={{ opacity: 0, y: 12 }}
            animate={phase === 'opening' ? { opacity: 0, x: 32 } : { opacity: 0.42, y: 0 }}
            transition={{ duration: phase === 'opening' ? 0.4 : 1.0, delay: phase === 'opening' ? 0 : 2.25 }}
            className="tate-gaki pointer-events-none fixed top-1/2 right-10 z-20 hidden -translate-y-1/2 font-display text-base md:block"
            style={{ color: isDark ? '#f4ce7e' : '#141e30' }}
          >
            職人技の記録
          </motion.span>

          {/* Museum-Edition Title Card & Hanko Seal Stamp */}
          <motion.div
            animate={
              phase === 'opening'
                ? { opacity: 0, scale: 1.06, y: -18 }
                : showSealImpact
                  ? { opacity: 1, scale: [1.035, 0.99, 1], y: 0 }
                  : { opacity: 1, scale: 1, y: 0 }
            }
            transition={{ duration: phase === 'opening' ? 0.42 : 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none relative z-20 flex h-full w-full flex-col items-center justify-end px-6 pb-10 text-center sm:pb-14"
          >
            <div className="mb-3 flex items-center justify-center">
              <motion.div
                initial={{ opacity: 0, scale: 1.75 }}
                animate={showSealImpact ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.75 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              >
                <HankoStamp size="md" tone={isDark ? 'light' : 'dark'} />
              </motion.div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1 overflow-hidden">
              {NAME_WORDS.map((word, idx) => (
                <span key={word} className="inline-block overflow-hidden">
                  <motion.span
                    initial={{ y: '116%', opacity: 0 }}
                    animate={showTitle ? { y: '0%', opacity: 1 } : { y: '116%', opacity: 0 }}
                    transition={{
                      duration: 0.78,
                      delay: idx * 0.16,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`inline-block font-display text-[clamp(2rem,5.2vw,3.9rem)] font-bold leading-[1.06] tracking-[-0.025em] ${
                      showTitle ? 'intro-gold-sheen' : ''
                    }`}
                    style={{
                      backgroundImage: isDark
                        ? 'linear-gradient(108deg, #f4efe6 30%, #f6cf7e 50%, #f4efe6 70%)'
                        : 'linear-gradient(108deg, #141e30 30%, #b02825 50%, #141e30 70%)',
                    }}
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </div>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={showTitle ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: 0.68, delay: 0.48, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3 font-mono text-[11px] font-medium tracking-[0.14em] uppercase sm:text-xs"
              style={{ color: isDark ? '#f08d84' : '#a62624' }}
            >
              {PROFILE.roleHeadline}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, scaleX: 0.2 }}
              animate={showTitle ? { opacity: 1, scaleX: 1 } : { opacity: 0, scaleX: 0.2 }}
              transition={{ duration: 0.9, delay: 0.64, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 h-px w-52"
              style={{
                background: isDark
                  ? 'linear-gradient(90deg, transparent, rgba(244, 206, 126, 0.72), transparent)'
                  : 'linear-gradient(90deg, transparent, rgba(166, 38, 36, 0.58), transparent)',
              }}
            />

            <motion.p
              initial={{ opacity: 0 }}
              animate={showTitle ? { opacity: 0.84 } : { opacity: 0 }}
              transition={{ duration: 0.75, delay: 0.82 }}
              className="mt-3 font-mono text-[10px] tracking-[0.22em] uppercase sm:text-[11px]"
              style={{ color: isDark ? '#c5d3e5' : '#405066' }}
            >
              Bandung Barat, Jawa Barat
            </motion.p>
          </motion.div>

          {/* Subtle corner skip & audio controls safely clear inside top-right corner bracket */}
          <div className="pointer-events-auto fixed top-7 right-8 z-30 flex items-center gap-5 text-xs font-medium sm:top-9 sm:right-14">
            {audioState === 'blocked' && phase === 'playing' && (
              <motion.button
                type="button"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.35 }}
                onClick={(e) => {
                  e.stopPropagation()
                  void audioEngine.start().then(() => {
                    audioEngine.playSfx('bell')
                  })
                }}
                className="tap-target inline-flex items-center border-b pb-0.5 transition-opacity hover:opacity-75"
                style={{
                  borderColor: isDark ? '#f4ce7e' : '#a62624',
                  color: isDark ? '#f4ce7e' : '#a62624',
                }}
              >
                Aktifkan audio
              </motion.button>
            )}

            {phase === 'playing' && (
              <motion.button
                type="button"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.88 }}
                transition={{ delay: 0.5 }}
                onClick={(e) => {
                  e.stopPropagation()
                  triggerExit()
                }}
                className="tap-target inline-flex items-center border-b pb-0.5 transition-opacity hover:opacity-100"
                style={{
                  borderColor: isDark ? 'rgba(244, 239, 230, 0.45)' : 'rgba(20, 30, 48, 0.4)',
                  color: isDark ? '#f4efe6' : '#141e30',
                }}
              >
                Lewati pembuka
              </motion.button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
