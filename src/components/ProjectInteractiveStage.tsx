import { useEffect, useRef, useState } from 'react'
import type { ProjectItem } from '../data/portfolio'

const BASE = import.meta.env.BASE_URL

interface InteractiveStageProps {
  kind: ProjectItem['plateKind']
  title: string
  paused?: boolean
}

// 1. cyber-log-evaluation: Real verified figures from GitHub repo + interactive chronological split inspector
function CyberResearchStage() {
  const figures = [
    {
      id: 'acf',
      label: 'ACF & Harian',
      src: `${BASE}evidence/cyber-log/fig2_daily_acf.webp`,
      caption: 'fig2_daily_acf.png: Distribusi serangan harian dan uji autokorelasi ACF (lag 1 sampai 40).',
    },
    {
      id: 'forecast',
      label: 'Peramalan Uji',
      src: `${BASE}evidence/cyber-log/fig3_forecast_test.webp`,
      caption: 'fig3_forecast_test.png: Regresi polinomial out-of-sample (R² negatif dibanding baseline naif).',
    },
    {
      id: 'matrix',
      label: 'Matriks Konfusi',
      src: `${BASE}evidence/cyber-log/fig4_confusion_matrix.webp`,
      caption: 'fig4_confusion_matrix.png: Random Forest 300 pohon (~0,33, setara tebakan seragam 1/3).',
    },
  ]

  const [activeFig, setActiveFig] = useState(figures[0])
  const [splitMode, setSplitMode] = useState<'kronologis' | 'acak'>('kronologis')

  return (
    <div className="flex flex-col bg-[var(--bg-elevated)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5">
        <span className="font-mono text-[11px] font-medium text-muted">
          ZakNong7/cyber-log-evaluation/figures
        </span>
        <div role="tablist" aria-label="Grafik publikasi cyber-log-evaluation" className="flex flex-wrap gap-1">
          {figures.map((fig) => {
            const active = fig.id === activeFig.id
            return (
              <button
                key={fig.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveFig(fig)}
                className={`min-h-[34px] rounded-[2px] px-2.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-ink text-paper'
                    : 'text-muted hover:bg-surface hover:text-ink'
                }`}
              >
                {fig.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Real verified publication chart from ZakNong7 repository */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#faf8f4] p-2 sm:p-3">
        <img
          src={activeFig.src}
          alt={activeFig.caption}
          width={1200}
          height={675}
          loading="lazy"
          className="h-full w-full object-contain"
        />
      </div>

      {/* Interactive chronological vs random split leak comparison */}
      <div className="border-t border-rule bg-surface px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setSplitMode('kronologis')}
              aria-pressed={splitMode === 'kronologis'}
              className={`min-h-[32px] rounded-[2px] border px-2.5 font-medium transition-colors ${
                splitMode === 'kronologis'
                  ? 'border-ink bg-ink text-paper'
                  : 'border-border-ui bg-paper text-ink hover:border-ink'
              }`}
            >
              Split kronologis 80/20
            </button>
            <button
              type="button"
              onClick={() => setSplitMode('acak')}
              aria-pressed={splitMode === 'acak'}
              className={`min-h-[32px] rounded-[2px] border px-2.5 font-medium transition-colors ${
                splitMode === 'acak'
                  ? 'border-accent bg-accent text-accent-ink'
                  : 'border-border-ui bg-paper text-ink hover:border-ink'
              }`}
            >
              Bandingkan split acak
            </button>
          </div>
          <span className="font-mono text-[11px] tabular-nums text-muted">
            {splitMode === 'kronologis'
              ? '1.104 hari latih | 276 hari uji (tanpa kebocoran)'
              : 'Pola masa depan tercampur ke latih (skor semu)'}
          </span>
        </div>

        <div className="mt-2.5 flex h-2 w-full overflow-hidden rounded-[1px] bg-paper">
          {splitMode === 'kronologis' ? (
            <>
              <div className="h-full w-[80%] bg-ink transition-all duration-300" />
              <div className="h-full w-[20%] bg-accent transition-all duration-300" />
            </>
          ) : (
            <div className="grid h-full w-full grid-cols-20 gap-[1px]">
              {[1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1].map((v, i) => (
                <span key={i} className={v ? 'bg-ink/70' : 'bg-accent'} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// 2. Airus: Live interactive 5-band FLAC Equalizer & Native PCM Waveform Canvas
const AIRUS_PRESETS: Record<string, number[]> = {
  Flat: [0, 0, 0, 0, 0],
  Acoustic: [2, 1, 3, 2, 1],
  Midnight: [5, 3, -1, 1, 3],
  Vocal: [-2, 1, 4, 3, 0],
}
const EQ_LABELS = ['60Hz', '230Hz', '910Hz', '3.6kHz', '14kHz']

function AirusAudioStage({ paused }: { paused?: boolean }) {
  const [bands, setBands] = useState<number[]>(AIRUS_PRESETS.Acoustic)
  const [preset, setPreset] = useState<string>('Acoustic')
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const bandsRef = useRef(bands)
  bandsRef.current = bands

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let rafId = 0
    let phase = 0
    let isVisible = true

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.01 },
    )
    io.observe(canvas)

    const draw = () => {
      if (!isVisible && phase > 0) {
        if (!paused && !reduced) {
          rafId = window.requestAnimationFrame(draw)
        }
        return
      }
      const w = canvas.width
      const h = canvas.height
      ctx.clearRect(0, 0, w, h)

      // Subtle studio oscilloscope grid
      ctx.strokeStyle = 'rgba(246, 242, 234, 0.08)'
      ctx.lineWidth = 1
      for (let gx = 0; gx <= w; gx += w / 8) {
        ctx.beginPath()
        ctx.moveTo(gx, 0)
        ctx.lineTo(gx, h)
        ctx.stroke()
      }
      ctx.beginPath()
      ctx.moveTo(0, h / 2)
      ctx.lineTo(w, h / 2)
      ctx.stroke()

      const b = bandsRef.current
      // Secondary harmonic shadow wave
      ctx.beginPath()
      for (let x = 0; x <= w; x += 4) {
        const t = x / w
        const idx = Math.min(4, Math.floor(t * 5))
        const gain = 1 + b[idx] * 0.14
        const y =
          h / 2 +
          Math.sin(t * Math.PI * 6 + phase * 0.9) * 14 * gain +
          Math.cos(t * Math.PI * 14 - phase * 1.4) * 7 * gain
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.strokeStyle = 'rgba(242, 139, 139, 0.35)'
      ctx.lineWidth = 1.5
      ctx.stroke()

      // Primary FLAC PCM decoded signal curve
      ctx.beginPath()
      for (let x = 0; x <= w; x += 3) {
        const t = x / w
        const env = Math.sin(t * Math.PI)
        const bandPos = t * 4
        const i0 = Math.floor(bandPos)
        const i1 = Math.min(4, i0 + 1)
        const frac = bandPos - i0
        const eqGain = 1 + (b[i0] * (1 - frac) + b[i1] * frac) * 0.14

        const y =
          h / 2 +
          (Math.sin(t * Math.PI * 8 + phase) * 20 +
            Math.sin(t * Math.PI * 19 + phase * 1.8) * 9 +
            Math.cos(t * Math.PI * 3.5 - phase * 0.6) * 11) *
            eqGain *
            (0.35 + env * 0.65)
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.strokeStyle = '#f6f2ea'
      ctx.lineWidth = 2
      ctx.stroke()

      if (!paused && !reduced) {
        phase += 0.045
        rafId = window.requestAnimationFrame(draw)
      }
    }

    draw()
    return () => {
      io.disconnect()
      window.cancelAnimationFrame(rafId)
    }
  }, [paused, bands])

  const applyPreset = (name: string) => {
    setPreset(name)
    setBands([...AIRUS_PRESETS[name]])
  }

  const updateBand = (index: number, value: number) => {
    setPreset('Custom')
    setBands((prev) => prev.map((v, i) => (i === index ? value : v)))
  }

  return (
    <div className="flex flex-col bg-[#101c34] text-[#f6f2ea]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/12 px-4 py-2.5">
        <span className="font-mono text-[11px] text-[#c8d6e8]">
          FLAC 24-bit, libFLAC C++ (JNI/NDK)
        </span>
        <div className="flex flex-wrap gap-1">
          {Object.keys(AIRUS_PRESETS).map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => applyPreset(name)}
              aria-pressed={preset === name}
              className={`min-h-[30px] rounded-[2px] px-2 text-[11px] font-medium transition-colors ${
                preset === name
                  ? 'bg-[#f28b8b] text-[#101c34]'
                  : 'text-[#c8d6e8] hover:bg-white/10 hover:text-white'
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <div className="relative px-3 pt-3">
        <canvas
          ref={canvasRef}
          width={560}
          height={128}
          aria-label="Simulasi gelombang audio lossless libFLAC Airus"
          className="h-[118px] w-full rounded-[2px] bg-[#0a1324]"
        />
      </div>

      {/* Interactive 5-band Equalizer controls */}
      <div className="grid grid-cols-5 gap-2 px-4 py-3.5">
        {EQ_LABELS.map((label, idx) => (
          <div key={label} className="flex flex-col items-center gap-1.5">
            <span className="font-mono text-[10px] tabular-nums text-[#f28b8b]">
              {bands[idx] > 0 ? `+${bands[idx]}` : bands[idx]} dB
            </span>
            <input
              type="range"
              min={-6}
              max={6}
              step={1}
              value={bands[idx]}
              aria-label={`Equalizer band ${label}`}
              onChange={(e) => updateBand(idx, Number(e.target.value))}
              className="h-1.5 w-full accent-[#f28b8b]"
            />
            <span className="font-mono text-[10px] text-[#b9c9de]">{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// 3. Decko: Live interactive 4-tier RBAC simulator + Kanban card reorder transaction preview
type DeckoRole = 'Owner' | 'Admin' | 'Member' | 'Observer'

const ROLE_CAPS: Record<DeckoRole, { moveCard: boolean; manageUsers: boolean; deleteWs: boolean }> = {
  Owner: { moveCard: true, manageUsers: true, deleteWs: true },
  Admin: { moveCard: true, manageUsers: true, deleteWs: false },
  Member: { moveCard: true, manageUsers: false, deleteWs: false },
  Observer: { moveCard: false, manageUsers: false, deleteWs: false },
}

function DeckoRbacStage() {
  const [role, setRole] = useState<DeckoRole>('Owner')
  const [cardColumn, setCardColumn] = useState<'Proses' | 'Selesai'>('Proses')
  const [logLine, setLogLine] = useState('JWT terverifikasi: peran Owner aktif')
  const caps = ROLE_CAPS[role]

  const tryMoveCard = () => {
    if (!caps.moveCard) {
      setLogLine(`403 Forbidden: peran ${role} hanya memiliki akses baca`)
      return
    }
    const next = cardColumn === 'Proses' ? 'Selesai' : 'Proses'
    setCardColumn(next)
    setLogLine(`200 OK: BEGIN; UPDATE cards SET col='${next}'; COMMIT; -> io.emit()`)
  }

  return (
    <div className="flex flex-col bg-[var(--bg-elevated)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5">
        <span className="font-mono text-[11px] text-muted">Simulasi RBAC server</span>
        <div role="tablist" aria-label="Pilih peran RBAC Decko" className="flex flex-wrap gap-1">
          {(['Owner', 'Admin', 'Member', 'Observer'] as DeckoRole[]).map((r) => (
            <button
              key={r}
              type="button"
              role="tab"
              aria-selected={role === r}
              onClick={() => {
                setRole(r)
                setLogLine(`Konteks JWT beralih ke peran ${r}`)
              }}
              className={`min-h-[30px] rounded-[2px] px-2.5 text-[11px] font-semibold transition-colors ${
                role === r
                  ? 'bg-ink text-paper'
                  : 'text-muted hover:bg-surface hover:text-ink'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 p-4 sm:grid-cols-2">
        <div className="rounded-[2px] border border-rule bg-paper p-3">
          <div className="flex items-center justify-between text-[11px] font-medium text-muted">
            <span>Kartu papan Kanban</span>
            <span className="font-mono text-accent">{cardColumn}</span>
          </div>
          <p className="mt-1.5 text-xs font-semibold text-ink">
            Batch reorder posisi kartu PostgreSQL
          </p>
          <button
            type="button"
            onClick={tryMoveCard}
            className={`mt-3 inline-flex min-h-[34px] items-center rounded-[2px] border px-3 text-xs font-medium transition-colors ${
              caps.moveCard
                ? 'border-ink bg-ink text-paper hover:opacity-90'
                : 'border-rule bg-surface text-muted'
            }`}
          >
            {caps.moveCard
              ? `Pindah ke ${cardColumn === 'Proses' ? 'Selesai' : 'Proses'}`
              : 'Terkunci (Observer)'}
          </button>
        </div>

        <div className="space-y-1.5 rounded-[2px] border border-rule bg-paper p-3 text-xs">
          {[
            { label: 'Pindah & edit kartu', ok: caps.moveCard },
            { label: 'Kelola anggota papan', ok: caps.manageUsers },
            { label: 'Hapus workspace', ok: caps.deleteWs },
          ].map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-2 py-0.5">
              <span className="text-ink">{row.label}</span>
              <span
                className={`font-mono text-[10px] font-semibold ${
                  row.ok ? 'text-ink' : 'text-accent'
                }`}
              >
                {row.ok ? '200 OK' : '403 DENY'}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-rule bg-surface px-4 py-2 font-mono text-[11px] text-muted">
        {logLine}
      </div>
    </div>
  )
}

// 4. kost-zone: Interactive Laravel Guard & toggleActive unit controller demo
type KostGuard = 'Publik' | 'guest:owner' | 'auth:owner' | 'Admin'

const GUARD_ROUTES: Record<KostGuard, { endpoint: string; handler: string; access: string }> = {
  Publik: {
    endpoint: 'GET /',
    handler: 'HomeController@index',
    access: 'Daftar hunian aktif terbuka untuk pencari kos.',
  },
  'guest:owner': {
    endpoint: 'POST /owner/login',
    handler: 'AuthController@authenticate',
    access: 'Menerima sesi pemilik yang belum masuk; otomatis redirect bila sudah login.',
  },
  'auth:owner': {
    endpoint: 'PATCH /owner/kost/{id}/toggle',
    handler: 'KostController@toggleActive',
    access: 'Pemilik terautentikasi dapat CRUD unit serta mengubah status aktif kamar.',
  },
  Admin: {
    endpoint: 'GET /admin/dashboard',
    handler: 'Admin\\DashboardController',
    access: 'Namespace pengelola terpisah untuk moderasi daftar kos.',
  },
}

function KostGuardStage() {
  const [guard, setGuard] = useState<KostGuard>('auth:owner')
  const [unitActive, setUnitActive] = useState(true)
  const route = GUARD_ROUTES[guard]

  return (
    <div className="flex flex-col bg-[var(--bg-elevated)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5">
        <span className="font-mono text-[11px] text-muted">routes/web.php (Laravel)</span>
        <div role="tablist" aria-label="Pilih guard Laravel kost-zone" className="flex flex-wrap gap-1">
          {(['Publik', 'guest:owner', 'auth:owner', 'Admin'] as KostGuard[]).map((g) => (
            <button
              key={g}
              type="button"
              role="tab"
              aria-selected={guard === g}
              onClick={() => setGuard(g)}
              className={`min-h-[30px] rounded-[2px] px-2 font-mono text-[11px] transition-colors ${
                guard === g
                  ? 'bg-ink text-paper'
                  : 'text-muted hover:bg-surface hover:text-ink'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3 p-4">
        <div className="rounded-[2px] border border-rule bg-paper p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
            <span className="font-semibold text-accent">{route.endpoint}</span>
            <span className="text-muted">{route.handler}</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">{route.access}</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-rule bg-surface px-3.5 py-2.5">
          <div>
            <p className="text-xs font-semibold text-ink">Simulasi KostController::toggleActive()</p>
            <p className="font-mono text-[11px] text-muted">
              Status unit: {unitActive ? 'aktif (tampil di pencarian)' : 'nonaktif (disembunyikan)'}
            </p>
          </div>
          <button
            type="button"
            disabled={guard !== 'auth:owner' && guard !== 'Admin'}
            onClick={() => setUnitActive((prev) => !prev)}
            className={`min-h-[34px] rounded-[2px] border px-3 text-xs font-semibold transition-colors ${
              guard === 'auth:owner' || guard === 'Admin'
                ? 'border-ink bg-ink text-paper hover:opacity-90'
                : 'border-rule bg-paper text-muted opacity-60'
            }`}
          >
            {guard === 'auth:owner' || guard === 'Admin'
              ? unitActive
                ? 'Nonaktifkan unit'
                : 'Aktifkan unit'
              : 'Perlu auth:owner'}
          </button>
        </div>
      </div>
    </div>
  )
}

// 5. Bullet_Hell: Live 60fps interactive danmaku canvas using actual ZakNong7/Bullet_Hell sprites
type PatternMode = 'spiral' | 'radial' | 'crossfire'

interface Bullet {
  x: number
  y: number
  vx: number
  vy: number
  color: string
}

function BulletHellStage({ paused }: { paused?: boolean }) {
  const [pattern, setPattern] = useState<PatternMode>('spiral')
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const patternRef = useRef<PatternMode>(pattern)
  patternRef.current = pattern

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const playerImg = new Image()
    playerImg.src = `${BASE}evidence/bullet-hell/char.webp`
    const bossImg = new Image()
    bossImg.src = `${BASE}evidence/bullet-hell/boss2.webp`

    const bullets: Bullet[] = []
    let frame = 0
    let rafId = 0
    let isVisible = true
    const player = { x: 260, y: 170, tx: 260, ty: 170 }
    const boss = { x: 260, y: 44 }

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.01 },
    )
    io.observe(canvas)

    const handleMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      player.tx = ((e.clientX - rect.left) / rect.width) * canvas.width
      player.ty = Math.max(96, ((e.clientY - rect.top) / rect.height) * canvas.height)
    }

    canvas.addEventListener('pointermove', handleMove)

    const tick = () => {
      if (!isVisible && frame > 0) {
        if (!paused && !reduced) {
          rafId = window.requestAnimationFrame(tick)
        }
        return
      }
      const w = canvas.width
      const h = canvas.height
      ctx.fillStyle = '#0c162b'
      ctx.fillRect(0, 0, w, h)

      // Subtle arena grid
      ctx.strokeStyle = 'rgba(202, 215, 232, 0.06)'
      ctx.lineWidth = 1
      for (let x = 0; x < w; x += 32) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, h)
        ctx.stroke()
      }

      if (!paused && !reduced) {
        frame += 1
        boss.x = w / 2 + Math.sin(frame * 0.022) * 95
        player.x += (player.tx - player.x) * 0.14
        player.y += (player.ty - player.y) * 0.14

        const mode = patternRef.current
        if (mode === 'spiral' && frame % 5 === 0) {
          const base = frame * 0.14
          for (let k = 0; k < 3; k += 1) {
            const ang = base + (k * Math.PI * 2) / 3
            bullets.push({
              x: boss.x,
              y: boss.y + 12,
              vx: Math.cos(ang) * 2.1,
              vy: Math.sin(ang) * 2.1 + 0.65,
              color: k === 0 ? '#f28b8b' : '#f4d192',
            })
          }
        } else if (mode === 'radial' && frame % 24 === 0) {
          for (let k = 0; k < 12; k += 1) {
            const ang = (k * Math.PI * 2) / 12 + frame * 0.03
            bullets.push({
              x: boss.x,
              y: boss.y + 10,
              vx: Math.cos(ang) * 1.9,
              vy: Math.sin(ang) * 1.9 + 0.45,
              color: '#f28b8b',
            })
          }
        } else if (mode === 'crossfire' && frame % 9 === 0) {
          const aim = Math.atan2(player.y - boss.y, player.x - boss.x)
          for (const offset of [-0.28, 0, 0.28]) {
            bullets.push({
              x: boss.x,
              y: boss.y + 12,
              vx: Math.cos(aim + offset) * 2.5,
              vy: Math.sin(aim + offset) * 2.5,
              color: offset === 0 ? '#f28b8b' : '#9bc2ff',
            })
          }
        }

        for (let i = bullets.length - 1; i >= 0; i -= 1) {
          const b = bullets[i]
          b.x += b.vx
          b.y += b.vy
          if (b.x < -12 || b.x > w + 12 || b.y < -12 || b.y > h + 12) {
            bullets.splice(i, 1)
          }
        }
        if (bullets.length > 160) bullets.splice(0, bullets.length - 160)
      }

      // Draw boss sprite (actual Bullet_Hell asset)
      if (bossImg.complete && bossImg.naturalWidth > 0) {
        ctx.drawImage(bossImg, boss.x - 24, boss.y - 24, 48, 48)
      } else {
        ctx.fillStyle = '#f28b8b'
        ctx.fillRect(boss.x - 14, boss.y - 10, 28, 20)
      }

      // Draw bullets
      for (const b of bullets) {
        ctx.beginPath()
        ctx.arc(b.x, b.y, 3.2, 0, Math.PI * 2)
        ctx.fillStyle = b.color
        ctx.fill()
      }

      // Draw player sprite (actual Bullet_Hell asset)
      if (playerImg.complete && playerImg.naturalWidth > 0) {
        ctx.drawImage(playerImg, player.x - 16, player.y - 16, 32, 32)
      } else {
        ctx.fillStyle = '#f6f2ea'
        ctx.beginPath()
        ctx.moveTo(player.x, player.y - 10)
        ctx.lineTo(player.x - 8, player.y + 8)
        ctx.lineTo(player.x + 8, player.y + 8)
        ctx.closePath()
        ctx.fill()
      }

      if (!paused && !reduced) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    tick()
    return () => {
      io.disconnect()
      canvas.removeEventListener('pointermove', handleMove)
      window.cancelAnimationFrame(rafId)
    }
  }, [paused])

  return (
    <div className="flex flex-col bg-[#0c162b] text-[#f6f2ea]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/12 px-4 py-2.5">
        <span className="font-mono text-[11px] text-[#c8d6e8]">
          Sprite asli Bullet_Hell, gerakkan kursor di arena
        </span>
        <div className="flex gap-1">
          {(['spiral', 'radial', 'crossfire'] as PatternMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setPattern(mode)}
              aria-pressed={pattern === mode}
              className={`min-h-[30px] rounded-[2px] px-2.5 text-[11px] font-medium capitalize transition-colors ${
                pattern === mode
                  ? 'bg-[#f28b8b] text-[#0c162b]'
                  : 'text-[#c8d6e8] hover:bg-white/10 hover:text-white'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={520}
        height={210}
        aria-label="Arena demo interaktif pola peluru Bullet_Hell"
        className="block h-[196px] w-full cursor-crosshair"
      />
    </div>
  )
}

export function ProjectInteractiveStage({ kind, title, paused }: InteractiveStageProps) {
  switch (kind) {
    case 'cyber-flow':
      return <CyberResearchStage />
    case 'airus-audio':
      return <AirusAudioStage paused={paused} />
    case 'decko-rbac':
      return <DeckoRbacStage />
    case 'kost-mvc':
      return <KostGuardStage />
    case 'bullet-trajectory':
      return <BulletHellStage paused={paused} />
    default:
      return (
        <div className="p-6 text-sm text-muted">
          Pratinjau artefak untuk {title}
        </div>
      )
  }
}
