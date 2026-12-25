import { useEffect, useRef } from 'react'

interface PetalParticle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  rot: number
  vrot: number
  life: number
  maxLife: number
  hue: string
}

const PETAL_COLORS = ['#f5c8da', '#eba2bd', '#f9dde8', '#dc80a4', '#fce7f0']

export function SakuraTrailCanvas({ paused }: { paused: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pausedRef = useRef(paused)
  pausedRef.current = paused

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const isFinePointer = window.matchMedia('(pointer: fine)').matches
    let width = window.innerWidth
    let height = window.innerHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })

    const particles: PetalParticle[] = []
    let lastX = -100
    let lastY = -100
    let lastScrollY = window.scrollY
    let scrollWind = 0
    let rafId = 0

    const spawn = (x: number, y: number, count: number, burst = false, windBoost = 0) => {
      for (let i = 0; i < count; i += 1) {
        if (particles.length > 125) particles.shift()
        const angle = burst
          ? (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45
          : 0
        const speed = burst ? 1.6 + Math.random() * 2.6 : 0
        particles.push({
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 14,
          vx: burst
            ? Math.cos(angle) * speed
            : (Math.random() - 0.5) * 1.0 - 0.35 - windBoost * 0.08,
          vy: burst
            ? Math.sin(angle) * speed - 0.4
            : 0.48 + Math.random() * 0.95 - windBoost * 0.14,
          size: (burst ? 5.2 : 4.6) + Math.random() * 4.8,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * (burst ? 0.15 : 0.09),
          life: 0,
          maxLife: (burst ? 62 : 52) + Math.random() * 42,
          hue: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
        })
      }
    }

    const onPointerMove = (event: PointerEvent) => {
      if (!isFinePointer || pausedRef.current) return
      const dx = event.clientX - lastX
      const dy = event.clientY - lastY
      const dist = Math.hypot(dx, dy)
      if (dist >= 12) {
        const count = dist > 44 ? 2 : 1
        spawn(event.clientX, event.clientY, count)
        lastX = event.clientX
        lastY = event.clientY
      }
    }

    const onPointerDown = (event: PointerEvent) => {
      if (pausedRef.current) return
      spawn(event.clientX, event.clientY, 9, true)
    }

    const onScroll = () => {
      if (pausedRef.current) return
      const nextY = window.scrollY
      const delta = nextY - lastScrollY
      lastScrollY = nextY
      const clamped = Math.max(-28, Math.min(28, delta * 0.35))
      scrollWind = scrollWind * 0.65 + clamped * 0.35

      // Release gentle wind-swept petals along viewport margins during active scrolling
      if (Math.abs(delta) > 18 && particles.length < 95 && Math.random() < 0.45) {
        const fromRight = Math.random() > 0.35
        const sx = fromRight ? width * (0.68 + Math.random() * 0.3) : width * (0.04 + Math.random() * 0.25)
        const sy = delta > 0 ? height * (0.15 + Math.random() * 0.65) : height * (0.1 + Math.random() * 0.4)
        spawn(sx, sy, 1, false, clamped)
      }
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      scrollWind *= 0.92

      if (!pausedRef.current && !document.hidden) {
        for (let i = particles.length - 1; i >= 0; i -= 1) {
          const p = particles[i]
          p.life += 1
          if (p.life >= p.maxLife) {
            particles.splice(i, 1)
            continue
          }
          // Gentle gravity, air drag, and scroll-velocity wind shear
          p.vx = p.vx * 0.985 - scrollWind * 0.012
          p.vy = p.vy * 0.985 + 0.025 - scrollWind * 0.018
          p.x += p.vx + Math.sin(p.life * 0.085) * 0.4
          p.y += p.vy
          p.rot += p.vrot + scrollWind * 0.0025
          const progress = p.life / p.maxLife
          const alpha = progress < 0.12 ? progress / 0.12 : 1 - (progress - 0.12) / 0.88

          ctx.save()
          ctx.translate(p.x, p.y)
          ctx.rotate(p.rot)
          ctx.globalAlpha = Math.max(0, alpha * 0.92)
          ctx.fillStyle = p.hue
          // Authentic notched sakura petal silhouette
          ctx.beginPath()
          ctx.moveTo(0, p.size * 0.92)
          ctx.bezierCurveTo(
            p.size * 0.78,
            p.size * 0.52,
            p.size * 0.88,
            -p.size * 0.38,
            p.size * 0.24,
            -p.size * 0.94,
          )
          ctx.lineTo(0, -p.size * 0.62)
          ctx.lineTo(-p.size * 0.24, -p.size * 0.94)
          ctx.bezierCurveTo(
            -p.size * 0.88,
            -p.size * 0.38,
            -p.size * 0.78,
            p.size * 0.52,
            0,
            p.size * 0.92,
          )
          ctx.fill()
          ctx.restore()
        }
      }

      rafId = window.requestAnimationFrame(draw)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    rafId = window.requestAnimationFrame(draw)

    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('scroll', onScroll)
      window.cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40"
    />
  )
}
