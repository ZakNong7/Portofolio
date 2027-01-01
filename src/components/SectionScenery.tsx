import { useEffect, useRef } from 'react'
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import {
  BambooInteractiveCanvas,
  SumidaLanternCanvas,
  TokyoHanabiCanvas,
  ZenGardenRippleCanvas,
} from './SectionCanvasSetpieces'

const BASE = import.meta.env.BASE_URL

interface SceneryProps {
  paused: boolean
}

const FIREFLIES = [
  { left: '6%', bottom: '18%', size: 6, dur: '7.8s', delay: '-1s' },
  { left: '12%', bottom: '42%', size: 4, dur: '9.4s', delay: '-3.2s' },
  { left: '19%', bottom: '24%', size: 5, dur: '7.2s', delay: '-2.4s' },
  { left: '27%', bottom: '12%', size: 4, dur: '10.2s', delay: '-6.1s' },
  { left: '34%', bottom: '68%', size: 3.5, dur: '11.0s', delay: '-4.2s' },
  { left: '46%', bottom: '16%', size: 4.5, dur: '8.8s', delay: '-7.3s' },
  { left: '58%', bottom: '74%', size: 3.5, dur: '9.9s', delay: '-2.8s' },
  { left: '69%', bottom: '20%', size: 5, dur: '8.1s', delay: '-5.6s' },
  { left: '76%', bottom: '32%', size: 6, dur: '8.6s', delay: '-5.1s' },
  { left: '83%', bottom: '58%', size: 4, dur: '10.5s', delay: '-1.9s' },
  { left: '88%', bottom: '36%', size: 5.5, dur: '7.5s', delay: '-0.8s' },
  { left: '94%', bottom: '18%', size: 4.5, dur: '8.9s', delay: '-3.9s' },
]

const LANTERN_MOTES = [
  { left: '8%', bottom: '22%', size: 7, dx: '14px', dur: '8.6s', delay: '-1.2s' },
  { left: '16%', bottom: '48%', size: 5, dx: '-10px', dur: '10.4s', delay: '-4.5s' },
  { left: '74%', bottom: '30%', size: 8, dx: '-16px', dur: '9.2s', delay: '-2.1s' },
  { left: '82%', bottom: '56%', size: 6, dx: '12px', dur: '11.2s', delay: '-6.3s' },
  { left: '89%', bottom: '24%', size: 7, dx: '-14px', dur: '8.1s', delay: '-0.7s' },
  { left: '94%', bottom: '42%', size: 5, dx: '10px', dur: '9.8s', delay: '-3.4s' },
]

export function BambooGroveBackdrop({
  paused,
  containerRef,
}: SceneryProps & { containerRef?: React.RefObject<HTMLElement | null> }) {
  const prefersReduced = useReducedMotion()
  const localRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef ?? localRef,
    offset: ['start end', 'end start'],
  })
  const parallaxY = useTransform(scrollYProgress, [0, 1], ['-5%', '5%'])

  return (
    <div
      ref={localRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#0a1222]"
    >
      <motion.div
        style={prefersReduced ? undefined : { y: parallaxY, scale: 1.09 }}
        className="absolute inset-0 will-change-transform"
      >
        <img
          src={`${BASE}art/bamboo-kyoto.webp`}
          alt=""
          width={1600}
          height={900}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-78"
        />
      </motion.div>

      {/* Subtle oblique moonlight shafts filtering through the bamboo stalks */}
      <div
        data-paused={paused ? 'true' : 'false'}
        className="moonbeam-shaft absolute -top-12 left-[14%] h-[125%] w-[24%] opacity-20"
        style={{
          background:
            'linear-gradient(180deg, rgba(210, 228, 255, 0.24) 0%, rgba(210, 228, 255, 0.08) 52%, rgba(10, 18, 34, 0) 100%)',
        }}
      />
      <div
        data-paused={paused ? 'true' : 'false'}
        style={{
          animationDelay: '-5.5s',
          background:
            'linear-gradient(180deg, rgba(255, 228, 178, 0.14) 0%, rgba(210, 228, 255, 0.06) 54%, rgba(10, 18, 34, 0) 100%)',
        }}
        className="moonbeam-shaft absolute -top-12 right-[18%] h-[125%] w-[20%] opacity-15"
      />

      {/* Editorial contrast protection center vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 82% at 50% 50%, rgba(10, 18, 34, 0.72) 0%, rgba(10, 18, 34, 0.42) 64%, rgba(10, 18, 34, 0.16) 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 top-0 h-28"
        style={{
          background: 'linear-gradient(180deg, #0a1222 0%, rgba(10, 18, 34, 0) 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-24"
        style={{
          background: 'linear-gradient(0deg, #0a1222 0%, rgba(10, 18, 34, 0) 100%)',
        }}
      />

      {/* Organic drifting fireflies + Interactive Hotaru swarm & bending bamboo framing */}
      <BambooInteractiveCanvas
        paused={paused}
        containerRef={containerRef ?? localRef}
      />
      {FIREFLIES.map((f, idx) => (
        <span
          key={idx}
          data-paused={paused ? 'true' : 'false'}
          style={
            {
              left: f.left,
              bottom: f.bottom,
              width: `${f.size}px`,
              height: `${f.size}px`,
              '--f-dur': f.dur,
              '--f-delay': f.delay,
            } as React.CSSProperties
          }
          className="firefly-dot absolute rounded-full bg-[#ffe2a6]"
        />
      ))}
    </div>
  )
}

export function KaryaPagodaBackdrop({
  theme,
  panX,
}: {
  theme: 'light' | 'dark'
  panX?: MotionValue<string>
}) {
  const prefersReduced = useReducedMotion()
  const isDark = theme === 'dark'

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        style={prefersReduced || !panX ? undefined : { x: panX }}
        className="absolute -inset-y-4 -right-[14%] -left-2 will-change-transform"
      >
        <img
          src={`${BASE}art/hakone-pagoda-day.webp`}
          alt=""
          width={1600}
          height={900}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover object-bottom transition-opacity duration-[640ms] ease-out"
          style={{ opacity: isDark ? 0 : 0.72 }}
        />
        <img
          src={`${BASE}art/hakone-pagoda-night.webp`}
          alt=""
          width={1600}
          height={900}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover object-bottom transition-opacity duration-[640ms] ease-out"
          style={{ opacity: isDark ? 0.76 : 0 }}
        />
      </motion.div>

      {/* Calibrated upper-left editorial reading veil so typography & interactive demos stay >= 7:1 */}
      <div
        className="absolute inset-0 transition-opacity duration-[640ms] ease-out"
        style={{
          opacity: isDark ? 0 : 1,
          background:
            'linear-gradient(180deg, rgba(244, 239, 230, 0.94) 0%, rgba(244, 239, 230, 0.62) 44%, rgba(244, 239, 230, 0.24) 76%, rgba(244, 239, 230, 0.52) 100%)',
        }}
      />
      <div
        className="absolute inset-0 transition-opacity duration-[640ms] ease-out"
        style={{
          opacity: isDark ? 1 : 0,
          background:
            'linear-gradient(180deg, rgba(10, 18, 34, 0.92) 0%, rgba(10, 18, 34, 0.56) 44%, rgba(10, 18, 34, 0.22) 76%, rgba(10, 18, 34, 0.58) 100%)',
        }}
      />

      {/* Seamless top & bottom atmospheric feathers */}
      <div
        className="absolute inset-x-0 bottom-0 h-28 transition-opacity duration-[640ms] ease-out"
        style={{
          opacity: isDark ? 0 : 1,
          background: 'linear-gradient(0deg, #ebe4d7 0%, rgba(235, 228, 215, 0) 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-28 transition-opacity duration-[640ms] ease-out"
        style={{
          opacity: isDark ? 1 : 0,
          background: 'linear-gradient(0deg, #111e38 0%, rgba(17, 30, 56, 0) 100%)',
        }}
      />
    </div>
  )
}

export function KyotoGardenBackdrop({
  theme,
  paused,
  containerRef,
}: SceneryProps & {
  theme: 'light' | 'dark'
  containerRef?: React.RefObject<HTMLElement | null>
}) {
  const prefersReduced = useReducedMotion()
  const localRef = useRef<HTMLDivElement>(null)
  const isDark = theme === 'dark'

  const { scrollYProgress } = useScroll({
    target: containerRef ?? localRef,
    offset: ['start end', 'end start'],
  })
  const parallaxY = useTransform(scrollYProgress, [0, 1], ['-4%', '5%'])

  return (
    <div ref={localRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        style={prefersReduced ? undefined : { y: parallaxY, scale: 1.08 }}
        className="absolute inset-0 will-change-transform"
      >
        <img
          src={`${BASE}art/kyoto-garden-day.webp`}
          alt=""
          width={1600}
          height={900}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover object-right-bottom transition-opacity duration-[640ms] ease-out"
          style={{ opacity: isDark ? 0 : 0.62 }}
        />
        <img
          src={`${BASE}art/kyoto-garden-night.webp`}
          alt=""
          width={1600}
          height={900}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover object-right-bottom transition-opacity duration-[640ms] ease-out"
          style={{ opacity: isDark ? 0.68 : 0 }}
        />
      </motion.div>

      {/* Airy surface veil preserving crisp editorial hierarchy over raked Zen gravel & maple */}
      <div
        className="absolute inset-0 transition-opacity duration-[640ms] ease-out"
        style={{
          opacity: isDark ? 0 : 1,
          background:
            'linear-gradient(125deg, rgba(235, 228, 215, 0.90) 0%, rgba(235, 228, 215, 0.72) 54%, rgba(235, 228, 215, 0.34) 100%)',
        }}
      />
      <div
        className="absolute inset-0 transition-opacity duration-[640ms] ease-out"
        style={{
          opacity: isDark ? 1 : 0,
          background:
            'linear-gradient(125deg, rgba(17, 30, 56, 0.90) 0%, rgba(17, 30, 56, 0.68) 54%, rgba(17, 30, 56, 0.34) 100%)',
        }}
      />

      {/* Interactive Kyoto Karesansui gravel ripples + floating Momiji maple leaves */}
      <ZenGardenRippleCanvas
        paused={paused}
        isDark={isDark}
        containerRef={containerRef ?? localRef}
      />

      {/* Warm subtle garden lantern aura in nocturnal mode */}
      <div
        data-paused={paused ? 'true' : 'false'}
        className="lantern-mote absolute right-[10%] bottom-[16%] h-24 w-24 rounded-full transition-opacity duration-[640ms]"
        style={
          {
            opacity: isDark ? 0.45 : 0,
            background: 'radial-gradient(circle, rgba(255, 214, 140, 0.45) 0%, rgba(255, 214, 140, 0) 72%)',
            '--l-dur': '7.4s',
            '--l-dx': '4px',
            '--l-op-min': isDark ? 0.25 : 0,
            '--l-op-max': isDark ? 0.55 : 0,
          } as React.CSSProperties
        }
      />

      {/* Top & bottom seamless atmospheric feathers */}
      <div
        className="absolute inset-x-0 top-0 h-24 transition-opacity duration-[640ms]"
        style={{
          opacity: isDark ? 0 : 1,
          background: 'linear-gradient(180deg, #ebe4d7 0%, rgba(235, 228, 215, 0) 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 top-0 h-24 transition-opacity duration-[640ms]"
        style={{
          opacity: isDark ? 1 : 0,
          background: 'linear-gradient(180deg, #111e38 0%, rgba(17, 30, 56, 0) 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-24 transition-opacity duration-[640ms]"
        style={{
          opacity: isDark ? 0 : 1,
          background: 'linear-gradient(0deg, #f4efe6 0%, rgba(244, 239, 230, 0) 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-24 transition-opacity duration-[640ms]"
        style={{
          opacity: isDark ? 1 : 0,
          background: 'linear-gradient(0deg, #0a1222 0%, rgba(10, 18, 34, 0) 100%)',
        }}
      />
    </div>
  )
}

export function SumidaMistBackdrop({
  theme,
  paused,
  containerRef,
}: SceneryProps & {
  theme: 'light' | 'dark'
  containerRef?: React.RefObject<HTMLElement | null>
}) {
  const prefersReduced = useReducedMotion()
  const localRef = useRef<HTMLDivElement>(null)
  const isDark = theme === 'dark'

  const { scrollYProgress } = useScroll({
    target: containerRef ?? localRef,
    offset: ['start end', 'end start'],
  })
  const parallaxY = useTransform(scrollYProgress, [0, 1], ['-4%', '5%'])

  return (
    <div ref={localRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        style={prefersReduced ? undefined : { y: parallaxY, scale: 1.07 }}
        className="absolute inset-0 will-change-transform"
      >
        <img
          src={`${BASE}art/sumida-mist-day.webp`}
          alt=""
          width={1600}
          height={900}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-[640ms] ease-out"
          style={{ opacity: isDark ? 0 : 0.65 }}
        />
        <img
          src={`${BASE}art/sumida-mist-night.webp`}
          alt=""
          width={1600}
          height={900}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-[640ms] ease-out"
          style={{ opacity: isDark ? 0.7 : 0 }}
        />
      </motion.div>

      {/* Center reading veil so archival rows & honest attribution remain crisp */}
      <div
        className="absolute inset-0 transition-opacity duration-[640ms] ease-out"
        style={{
          opacity: isDark ? 0 : 1,
          background:
            'linear-gradient(95deg, rgba(244, 239, 230, 0.88) 0%, rgba(244, 239, 230, 0.78) 64%, rgba(244, 239, 230, 0.44) 100%)',
        }}
      />
      <div
        className="absolute inset-0 transition-opacity duration-[640ms] ease-out"
        style={{
          opacity: isDark ? 1 : 0,
          background:
            'linear-gradient(95deg, rgba(10, 18, 34, 0.88) 0%, rgba(10, 18, 34, 0.74) 64%, rgba(10, 18, 34, 0.36) 100%)',
        }}
      />

      {/* Drifting illustrated Toro Nagashi paper river lanterns (click open space to launch one!) */}
      <SumidaLanternCanvas
        paused={paused}
        isDark={isDark}
        containerRef={containerRef ?? localRef}
      />

      {/* Soft drifting Sumida evening lantern motes */}
      {LANTERN_MOTES.map((m, idx) => (
        <span
          key={idx}
          data-paused={paused ? 'true' : 'false'}
          className="lantern-mote absolute rounded-full"
          style={
            {
              left: m.left,
              bottom: m.bottom,
              width: `${m.size}px`,
              height: `${m.size}px`,
              backgroundColor: isDark ? '#ffd596' : '#d89584',
              boxShadow: isDark
                ? '0 0 14px 4px rgba(255, 210, 134, 0.42)'
                : '0 0 10px 2px rgba(216, 149, 132, 0.24)',
              '--l-dx': m.dx,
              '--l-dur': m.dur,
              '--l-delay': m.delay,
              '--l-op-min': isDark ? 0.24 : 0.14,
              '--l-op-max': isDark ? 0.74 : 0.36,
            } as React.CSSProperties
          }
        />
      ))}

      {/* Seamless vertical feathers into #profil above & Tokyo skyline below */}
      <div
        className="absolute inset-x-0 top-0 h-24 transition-opacity duration-[640ms]"
        style={{
          opacity: isDark ? 0 : 1,
          background: 'linear-gradient(180deg, #f4efe6 0%, rgba(244, 239, 230, 0) 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 top-0 h-24 transition-opacity duration-[640ms]"
        style={{
          opacity: isDark ? 1 : 0,
          background: 'linear-gradient(180deg, #0a1222 0%, rgba(10, 18, 34, 0) 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-24 transition-opacity duration-[640ms]"
        style={{
          opacity: isDark ? 0 : 1,
          background: 'linear-gradient(0deg, #f4efe6 0%, rgba(244, 239, 230, 0) 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-24 transition-opacity duration-[640ms]"
        style={{
          opacity: isDark ? 1 : 0,
          background: 'linear-gradient(0deg, #0a1222 0%, rgba(10, 18, 34, 0) 100%)',
        }}
      />
    </div>
  )
}

// Real-time lightweight canvas bringing Sumida River shimmer, tower beacons, and twilight embers to life.
function TokyoLivingOverlay({
  paused,
  isDark,
}: {
  paused: boolean
  isDark: boolean
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pausedRef = useRef(paused)
  const darkRef = useRef(isDark)
  pausedRef.current = paused
  darkRef.current = isDark

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = canvas.clientWidth || 1200
    let height = canvas.clientHeight || 800
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)

    const resize = () => {
      width = Math.max(1, canvas.clientWidth)
      height = Math.max(1, canvas.clientHeight)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize, { passive: true })

    // Calibrated strictly to the actual tokyo-day/tokyo-night river, skyline, and tower coordinates
    const ripples = Array.from({ length: 28 }, (_, i) => ({
      x: ((i * 37) % 92 + 4) / 100,
      y: 0.915 + ((i * 17) % 70) / 1000,
      w: 16 + (i % 5) * 11,
      speed: 0.6 + (i % 4) * 0.24,
      phase: i * 1.13,
      warm: i % 3 === 0,
    }))

    const glints = Array.from({ length: 22 }, (_, i) => ({
      x: 0.04 + ((i * 41) % 92) / 100,
      y: 0.805 + ((i * 19) % 95) / 1000,
      phase: i * 0.9,
      speed: 0.9 + (i % 4) * 0.35,
      warm: i % 2 === 0,
    }))

    const embers = Array.from({ length: 10 }, (_, i) => ({
      x: i % 2 === 0 ? 0.03 + (i * 0.018) : 0.86 + ((i - 1) * 0.014),
      y: 0.56 + ((i * 29) % 34) / 100,
      vy: 0.00016 + (i % 3) * 0.00008,
      size: 1.4 + (i % 3) * 0.7,
      phase: i * 1.7,
    }))

    let isVisible = false
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false
      },
      { threshold: 0.02 },
    )
    io.observe(canvas)

    let time = 0
    let rafId = 0

    const draw = () => {
      rafId = window.requestAnimationFrame(draw)
      if (!isVisible || pausedRef.current || document.hidden) return

      time += 0.016
      ctx.clearRect(0, 0, width, height)
      const night = darkRef.current

      // 1. Shimmering Sumida River horizontal reflection ribbons
      for (const r of ripples) {
        const wave = Math.sin(time * r.speed + r.phase)
        const alpha = night
          ? (0.14 + (wave * 0.5 + 0.5) * 0.28)
          : (0.12 + (wave * 0.5 + 0.5) * 0.22)
        const rx = r.x * width + wave * 6
        const ry = r.y * height
        const rw = r.w * (0.85 + (wave * 0.5 + 0.5) * 0.35)
        ctx.fillStyle = night
          ? r.warm
            ? `rgba(255, 198, 136, ${alpha.toFixed(3)})`
            : `rgba(176, 206, 255, ${alpha.toFixed(3)})`
          : `rgba(255, 250, 236, ${alpha.toFixed(3)})`
        ctx.fillRect(rx - rw * 0.5, ry, rw, night ? 1.6 : 1.3)
      }

      if (night) {
        // 2. Twinkling distant Tokyo skyline window glints
        for (const g of glints) {
          const pulse = Math.sin(time * g.speed + g.phase) * 0.5 + 0.5
          const a = 0.08 + pulse * 0.42
          ctx.fillStyle = g.warm
            ? `rgba(255, 218, 156, ${a.toFixed(3)})`
            : `rgba(205, 226, 255, ${a.toFixed(3)})`
          ctx.beginPath()
          ctx.arc(g.x * width, g.y * height, 1.3 + pulse * 0.8, 0, Math.PI * 2)
          ctx.fill()
        }

        // 3. Soft pulsing crimson aviation beacons anchored to Tokyo Tower & Skytree spires
        const beaconPulse = Math.pow(Math.sin(time * 2.1) * 0.5 + 0.5, 2.4)
        const beacons = [
          { x: width * 0.328, y: height * 0.648 },
          { x: width * 0.948, y: height * 0.635 },
        ]
        for (const b of beacons) {
          const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, 10 + beaconPulse * 9)
          grad.addColorStop(0, `rgba(255, 118, 102, ${(0.28 + beaconPulse * 0.55).toFixed(3)})`)
          grad.addColorStop(1, 'rgba(255, 118, 102, 0)')
          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.arc(b.x, b.y, 10 + beaconPulse * 9, 0, Math.PI * 2)
          ctx.fill()
        }

        // 4. Slow rising twilight embers along outer Tokyo margins (never over central copy)
        for (const e of embers) {
          e.y -= e.vy
          if (e.y < 0.42) e.y = 0.9
          const driftX = Math.sin(time * 0.8 + e.phase) * 10
          const alpha = Math.sin(((0.9 - e.y) / 0.48) * Math.PI) * 0.48
          ctx.fillStyle = `rgba(255, 214, 152, ${Math.max(0, alpha).toFixed(3)})`
          ctx.beginPath()
          ctx.arc(e.x * width + driftX, e.y * height, e.size, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    rafId = window.requestAnimationFrame(draw)

    return () => {
      io.disconnect()
      window.removeEventListener('resize', resize)
      window.cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  )
}

export function TokyoNightBackdrop({
  paused,
  theme = 'dark',
  containerRef,
}: SceneryProps & {
  theme?: 'light' | 'dark'
  containerRef?: React.RefObject<HTMLElement | null>
}) {
  const prefersReduced = useReducedMotion()
  const localRef = useRef<HTMLDivElement>(null)
  const isDark = theme === 'dark'

  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const parallaxX = useSpring(rawX, { stiffness: 75, damping: 24 })
  const parallaxY = useSpring(rawY, { stiffness: 75, damping: 24 })

  const { scrollYProgress } = useScroll({
    target: containerRef ?? localRef,
    offset: ['start end', 'end end'],
  })
  const scrollShiftY = useTransform(scrollYProgress, [0, 1], ['-3%', '2%'])

  useEffect(() => {
    if (prefersReduced || paused) return
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      rawX.set(((e.clientX / window.innerWidth) - 0.5) * -18)
      rawY.set(((e.clientY / window.innerHeight) - 0.5) * -10)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [prefersReduced, paused, rawX, rawY])

  return (
    <div ref={localRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Combined scroll + 2.5D mouse-depth parallax over Shin-Hanga Tokyo & Sumida River prints */}
      <motion.div
        style={prefersReduced ? undefined : { y: scrollShiftY }}
        className="absolute inset-0 will-change-transform"
      >
        <motion.div
          style={prefersReduced ? undefined : { x: parallaxX, y: parallaxY, scale: 1.06 }}
          className="absolute inset-0 will-change-transform"
        >
          <img
            src={`${BASE}art/tokyo-day.webp`}
            alt=""
            width={1600}
            height={900}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-bottom transition-opacity duration-[640ms] ease-out"
            style={{ opacity: isDark ? 0 : 1 }}
          />
          <img
            src={`${BASE}art/tokyo-night.webp`}
            alt=""
            width={1600}
            height={900}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-bottom transition-opacity duration-[640ms] ease-out"
            style={{ opacity: isDark ? 1 : 0 }}
          />
        </motion.div>
      </motion.div>

      {/* Real-time Sumida River reflections, tower beacons, and twilight embers */}
      <TokyoLivingOverlay paused={paused} isDark={isDark} />

      {/* Tokyo Summer Hanabi Fireworks (Night, click sky to launch!) & Origami Cranes (Day) */}
      <TokyoHanabiCanvas
        paused={paused}
        isDark={isDark}
        containerRef={containerRef ?? localRef}
      />

      {/* Top atmospheric feather blending seamlessly out of #arsip (--bg-paper) */}
      <div
        className="absolute inset-x-0 top-0 h-44 transition-opacity duration-[640ms] ease-out"
        style={{
          opacity: isDark ? 0 : 1,
          background:
            'linear-gradient(180deg, #f4efe6 0%, rgba(244, 239, 230, 0.74) 36%, rgba(244, 239, 230, 0) 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 top-0 h-44 transition-opacity duration-[640ms] ease-out"
        style={{
          opacity: isDark ? 1 : 0,
          background:
            'linear-gradient(180deg, #0a1222 0%, rgba(10, 18, 34, 0.74) 38%, rgba(10, 18, 34, 0) 100%)',
        }}
      />

      {/* Nocturnal shooting star */}
      <div
        className="absolute inset-0 transition-opacity duration-[640ms] ease-out"
        style={{ opacity: isDark ? 1 : 0 }}
      >
        <span
          data-paused={paused ? 'true' : 'false'}
          className="shooting-star absolute top-[16%] left-[74%] h-[1.5px] w-24 rounded-full"
          style={{
            background: 'linear-gradient(90deg, rgba(255,250,240,0) 0%, rgba(255,250,240,0.9) 100%)',
          }}
        />
      </div>

      {/* Bottom river scrim strictly for footer colophon legibility */}
      <div
        className="absolute inset-x-0 bottom-0 h-24"
        style={{
          background:
            'linear-gradient(0deg, rgba(7, 13, 25, 0.88) 0%, rgba(7, 13, 25, 0.42) 60%, rgba(7, 13, 25, 0) 100%)',
        }}
      />
    </div>
  )
}
