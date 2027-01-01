import { useEffect, useRef } from 'react'

interface SetpieceProps {
  paused: boolean
  isDark?: boolean
  containerRef: React.RefObject<HTMLElement | null>
}

// Helper: skip interactivity cleanly when user clicks actual UI controls.
function isInteractiveEl(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false
  return Boolean(target.closest('a, button, input, textarea, select, label, [role="button"], [role="tab"]'))
}

// =========================================================================
// 1. #KONTRIBUSI: Magnetic Hotaru Fireflies + Interactive Click Shockwave
//    + Swaying Painted Bamboo Silhouette Framing
// =========================================================================
export function BambooInteractiveCanvas({ paused, containerRef }: SetpieceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pausedRef = useRef(paused)
  pausedRef.current = paused

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = canvasRef.current
    const host = containerRef.current
    if (!canvas || !host) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let w = Math.max(1, canvas.clientWidth)
    let h = Math.max(1, canvas.clientHeight)
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)

    const resize = () => {
      w = Math.max(1, canvas.clientWidth)
      h = Math.max(1, canvas.clientHeight)
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize, { passive: true })

    // 44 living Hotaru fireflies with real flocking & gentle cursor attraction
    const flies = Array.from({ length: 44 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.48,
      vy: (Math.random() - 0.5) * 0.36 - 0.08,
      r: 1.6 + (i % 4) * 0.85,
      phase: i * 1.37,
      hue: i % 5 === 0 ? '186, 255, 206' : '255, 224, 146', // soft jade-gold mix
    }))

    const waves: { x: number; y: number; r: number; alpha: number }[] = []

    const pointer = { x: -999, y: -999, active: false }
    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect()
      pointer.active = e.clientY >= rect.top && e.clientY <= rect.bottom
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
    }
    const onClick = (e: MouseEvent) => {
      if (isInteractiveEl(e.target)) return
      const rect = host.getBoundingClientRect()
      const cx = e.clientX - rect.left
      const cy = e.clientY - rect.top
      waves.push({ x: cx, y: cy, r: 8, alpha: 0.72 })
      for (const f of flies) {
        const dx = f.x - cx
        const dy = f.y - cy
        const d = Math.hypot(dx, dy)
        if (d < 220 && d > 1) {
          const push = (1 - d / 220) * 3.8
          f.vx += (dx / d) * push
          f.vy += (dy / d) * push
        }
      }
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    host.addEventListener('click', onClick)

    let visible = false
    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? false
    }, { threshold: 0.02 })
    io.observe(canvas)

    let time = 0
    let rafId = 0
    const draw = () => {
      rafId = window.requestAnimationFrame(draw)
      if (!visible || pausedRef.current || document.hidden) return
      time += 0.016
      ctx.clearRect(0, 0, w, h)

      // Foreground painted bamboo framing stalks gently bending away from pointer
      for (let i = 0; i < 6; i += 1) {
        const isLeft = i < 3
        const bx = isLeft ? 24 + i * 42 : w - 24 - (i - 3) * 44
        const bendBase = Math.sin(time * 0.9 + i * 1.4) * 14
        const ptrBend = pointer.active
          ? Math.max(-28, Math.min(28, ((bx - pointer.x) / 180) * 16))
          : 0
        const bend = bendBase + ptrBend

        ctx.strokeStyle = isLeft ? 'rgba(6, 14, 24, 0.56)' : 'rgba(6, 14, 24, 0.52)'
        ctx.lineWidth = 6 + (i % 3) * 2.5
        ctx.beginPath()
        ctx.moveTo(bx, h + 10)
        ctx.quadraticCurveTo(bx + bend * 0.45, h * 0.5, bx + bend, -20)
        ctx.stroke()
      }

      // Click golden lantern shockwaves
      for (let i = waves.length - 1; i >= 0; i -= 1) {
        const wv = waves[i]
        wv.r += 3.6
        wv.alpha *= 0.955
        if (wv.alpha < 0.02) {
          waves.splice(i, 1)
          continue
        }
        ctx.strokeStyle = `rgba(244, 214, 140, ${wv.alpha})`
        ctx.lineWidth = 1.6
        ctx.beginPath()
        ctx.arc(wv.x, wv.y, wv.r, 0, Math.PI * 2)
        ctx.stroke()
      }

      // Glowing magnetic fireflies
      for (const f of flies) {
        if (pointer.active) {
          const dx = pointer.x - f.x
          const dy = pointer.y - f.y
          const d = Math.hypot(dx, dy)
          if (d < 240 && d > 28) {
            f.vx += (dx / d) * 0.045
            f.vy += (dy / d) * 0.045
          }
        }
        f.vx += Math.sin(time * 0.7 + f.phase) * 0.012
        f.vy += Math.cos(time * 0.6 + f.phase) * 0.01
        f.vx *= 0.985
        f.vy *= 0.985
        f.x += f.vx
        f.y += f.vy
        if (f.x < -20) f.x = w + 16
        if (f.x > w + 20) f.x = -16
        if (f.y < -20) f.y = h + 16
        if (f.y > h + 20) f.y = -16

        const glow = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 2.5 + f.phase))
        const rad = f.r * (5.5 + glow * 3)
        const grad = ctx.createRadialGradient(f.x, f.y, 0.5, f.x, f.y, rad)
        grad.addColorStop(0, `rgba(${f.hue}, ${glow * 0.95})`)
        grad.addColorStop(0.32, `rgba(${f.hue}, ${glow * 0.36})`)
        grad.addColorStop(1, `rgba(${f.hue}, 0)`)
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(f.x, f.y, rad, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    rafId = window.requestAnimationFrame(draw)
    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      host.removeEventListener('click', onClick)
      io.disconnect()
    }
  }, [containerRef])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[3] h-full w-full"
    />
  )
}

// =========================================================================
// 2. #PROFIL: Interactive Kyoto Karesansui Sand Ripples + Drifting Momiji
//    Leaves + Click Vermilion Hanko Ink Ripple
// =========================================================================
export function ZenGardenRippleCanvas({ paused, isDark = false, containerRef }: SetpieceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pausedRef = useRef(paused)
  const darkRef = useRef(isDark)
  pausedRef.current = paused
  darkRef.current = isDark

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = canvasRef.current
    const host = containerRef.current
    if (!canvas || !host) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let w = Math.max(1, canvas.clientWidth)
    let h = Math.max(1, canvas.clientHeight)
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)

    const resize = () => {
      w = Math.max(1, canvas.clientWidth)
      h = Math.max(1, canvas.clientHeight)
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize, { passive: true })

    // Drifting crimson Japanese maple (Momiji) leaves
    const leaves = Array.from({ length: 18 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: -0.26 - (i % 4) * 0.14,
      vy: 0.24 + (i % 3) * 0.12,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.024,
      size: 6 + (i % 4) * 2.1,
      phase: i * 1.15,
    }))

    const ripples: { x: number; y: number; r: number; alpha: number; accent: boolean }[] = []
    let lastTrail = 0

    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect()
      if (e.clientY < rect.top || e.clientY > rect.bottom) return
      const now = performance.now()
      if (now - lastTrail > 210) {
        lastTrail = now
        if (ripples.length > 22) ripples.shift()
        ripples.push({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          r: 8,
          alpha: 0.42,
          accent: false,
        })
      }
    }

    const onClick = (e: MouseEvent) => {
      const rect = host.getBoundingClientRect()
      const cx = e.clientX - rect.left
      const cy = e.clientY - rect.top
      // Concentric triple Zen ink ripple even when clicking a verified skill tag!
      for (let ring = 0; ring < 3; ring += 1) {
        ripples.push({ x: cx, y: cy, r: 8 + ring * 18, alpha: 0.62 - ring * 0.14, accent: true })
      }
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    host.addEventListener('click', onClick)

    let visible = false
    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? false
    }, { threshold: 0.02 })
    io.observe(canvas)

    let time = 0
    let rafId = 0

    const drawMapleLeaf = (x: number, y: number, sz: number, rot: number, dark: boolean) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.fillStyle = dark ? 'rgba(218, 94, 88, 0.78)' : 'rgba(176, 46, 38, 0.72)'
      ctx.beginPath()
      for (let p = 0; p < 5; p += 1) {
        const ang = (p * Math.PI * 2) / 5 - Math.PI / 2
        const tipX = Math.cos(ang) * sz
        const tipY = Math.sin(ang) * sz
        const innerAng = ang + Math.PI / 5
        const inX = Math.cos(innerAng) * (sz * 0.36)
        const inY = Math.sin(innerAng) * (sz * 0.36)
        if (p === 0) ctx.moveTo(tipX, tipY)
        else ctx.lineTo(tipX, tipY)
        ctx.lineTo(inX, inY)
      }
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }

    const draw = () => {
      rafId = window.requestAnimationFrame(draw)
      if (!visible || pausedRef.current || document.hidden) return
      time += 0.016
      ctx.clearRect(0, 0, w, h)
      const dark = darkRef.current

      // Interactive concentric Karesansui gravel & vermilion hanko ink ripples
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const rp = ripples[i]
        rp.r += rp.accent ? 2.4 : 1.3
        rp.alpha *= rp.accent ? 0.968 : 0.972
        if (rp.alpha < 0.015) {
          ripples.splice(i, 1)
          continue
        }
        ctx.strokeStyle = rp.accent
          ? dark
            ? `rgba(239, 138, 130, ${rp.alpha})`
            : `rgba(176, 40, 37, ${rp.alpha})`
          : dark
            ? `rgba(244, 206, 126, ${rp.alpha * 0.55})`
            : `rgba(20, 30, 48, ${rp.alpha * 0.36})`
        ctx.lineWidth = rp.accent ? 1.8 : 1.1
        ctx.beginPath()
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2)
        ctx.stroke()
      }

      // Gently swirling Momiji autumn maple leaves
      for (const lv of leaves) {
        lv.x += lv.vx + Math.sin(time * 0.8 + lv.phase) * 0.25
        lv.y += lv.vy
        lv.rot += lv.vrot
        if (lv.y > h + 24 || lv.x < -24) {
          lv.x = Math.random() * w + 120
          lv.y = -20
        }
        drawMapleLeaf(lv.x, lv.y, lv.size, lv.rot, dark)
      }
    }

    rafId = window.requestAnimationFrame(draw)
    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      host.removeEventListener('click', onClick)
      io.disconnect()
    }
  }, [containerRef])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
    />
  )
}

// =========================================================================
// 3. #ARSIP: Drifting Toro Nagashi Glowing Paper River Lanterns
//    (Click anywhere in open space to launch a new floating lantern!)
// =========================================================================
export function SumidaLanternCanvas({ paused, isDark = false, containerRef }: SetpieceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pausedRef = useRef(paused)
  const darkRef = useRef(isDark)
  pausedRef.current = paused
  darkRef.current = isDark

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = canvasRef.current
    const host = containerRef.current
    if (!canvas || !host) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let w = Math.max(1, canvas.clientWidth)
    let h = Math.max(1, canvas.clientHeight)
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)

    const resize = () => {
      w = Math.max(1, canvas.clientWidth)
      h = Math.max(1, canvas.clientHeight)
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize, { passive: true })

    interface Lantern {
      x: number
      y: number
      vx: number
      vy: number
      scale: number
      phase: number
      extra: boolean
    }

    const lanterns: Lantern[] = Array.from({ length: 12 }, (_, i) => ({
      x: ((i * 89) % 100) / 100 * w,
      y: h * (0.28 + ((i * 23) % 64) / 100),
      vx: 0.22 + (i % 4) * 0.08,
      vy: -0.06 - (i % 3) * 0.04,
      scale: 0.65 + (i % 3) * 0.26,
      phase: i * 1.45,
      extra: false,
    }))

    const onClick = (e: MouseEvent) => {
      if (isInteractiveEl(e.target)) return
      const rect = host.getBoundingClientRect()
      if (lanterns.length > 26) lanterns.shift()
      lanterns.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        vx: 0.16 + Math.random() * 0.18,
        vy: -0.35 - Math.random() * 0.22,
        scale: 1.05,
        phase: Math.random() * Math.PI * 2,
        extra: true,
      })
    }

    host.addEventListener('click', onClick)

    let visible = false
    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? false
    }, { threshold: 0.02 })
    io.observe(canvas)

    let time = 0
    let rafId = 0
    const draw = () => {
      rafId = window.requestAnimationFrame(draw)
      if (!visible || pausedRef.current || document.hidden) return
      time += 0.016
      ctx.clearRect(0, 0, w, h)
      const dark = darkRef.current

      for (let i = lanterns.length - 1; i >= 0; i -= 1) {
        const l = lanterns[i]
        l.x += l.vx + Math.sin(time * 0.6 + l.phase) * 0.14
        l.y += l.vy + Math.cos(time * 0.9 + l.phase) * 0.08
        if (l.x > w + 40) l.x = -36
        if (l.y < -40) {
          if (l.extra) {
            lanterns.splice(i, 1)
            continue
          }
          l.y = h + 28
        }

        const flicker = 0.85 + 0.15 * Math.sin(time * 3.8 + l.phase)
        const s = l.scale

        // Soft glowing reflection aura
        const rad = 34 * s
        const grad = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, rad)
        if (dark) {
          grad.addColorStop(0, `rgba(255, 224, 152, ${0.56 * flicker})`)
          grad.addColorStop(0.42, `rgba(255, 166, 78, ${0.2 * flicker})`)
          grad.addColorStop(1, 'rgba(255, 166, 78, 0)')
        } else {
          grad.addColorStop(0, `rgba(218, 128, 92, ${0.34 * flicker})`)
          grad.addColorStop(1, 'rgba(218, 128, 92, 0)')
        }
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(l.x, l.y, rad, 0, Math.PI * 2)
        ctx.fill()

        // Illustrated paper lantern body + dark wooden cap/tray
        ctx.fillStyle = dark ? `rgba(255, 236, 186, ${0.85 * flicker})` : `rgba(248, 226, 206, ${0.88 * flicker})`
        ctx.fillRect(l.x - 6 * s, l.y - 9 * s, 12 * s, 16 * s)
        ctx.fillStyle = dark ? 'rgba(24, 22, 32, 0.86)' : 'rgba(66, 44, 34, 0.78)'
        ctx.fillRect(l.x - 8 * s, l.y + 6 * s, 16 * s, 3 * s)
        ctx.fillRect(l.x - 5 * s, l.y - 11 * s, 10 * s, 2.5 * s)
      }
    }

    rafId = window.requestAnimationFrame(draw)
    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      host.removeEventListener('click', onClick)
      io.disconnect()
    }
  }, [containerRef])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
    />
  )
}

// =========================================================================
// 4. #KONTAK: Tokyo Summer Hanabi Fireworks (Night, click-to-launch!)
//    & Graceful White Origami Cranes (Day)
// =========================================================================
export function TokyoHanabiCanvas({ paused, isDark = false, containerRef }: SetpieceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pausedRef = useRef(paused)
  const darkRef = useRef(isDark)
  pausedRef.current = paused
  darkRef.current = isDark

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = canvasRef.current
    const host = containerRef.current
    if (!canvas || !host) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let w = Math.max(1, canvas.clientWidth)
    let h = Math.max(1, canvas.clientHeight)
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)

    const resize = () => {
      w = Math.max(1, canvas.clientWidth)
      h = Math.max(1, canvas.clientHeight)
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize, { passive: true })

    interface Spark {
      x: number
      y: number
      vx: number
      vy: number
      life: number
      maxLife: number
      color: string
    }

    const sparks: Spark[] = []
    const palettes = [
      ['#ffe2a6', '#ff9e78', '#f08d84'],
      ['#b8d8ff', '#f4ce7e', '#ffffff'],
      ['#ffcbd9', '#ff7a8a', '#ffe8a8'],
      ['#a7f3d0', '#fde68a', '#ffffff'],
    ]

    const launchHanabi = (bx: number, by: number, scale = 1) => {
      if (sparks.length > 360) return
      const cols = palettes[Math.floor(Math.random() * palettes.length)]
      const count = Math.round(36 * scale)
      for (let i = 0; i < count; i += 1) {
        const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.08
        const ring = i % 2 === 0 ? 1 : 0.62
        const spd = (1.6 + Math.random() * 1.45) * ring * scale
        sparks.push({
          x: bx,
          y: by,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          maxLife: 1.15 + Math.random() * 0.45,
          color: cols[i % cols.length],
        })
      }
    }

    // Gentle origami cranes for Day mode
    const cranes = Array.from({ length: 7 }, (_, i) => ({
      x: ((i * 190) % (w + 140)) - 70,
      y: h * (0.12 + (i % 4) * 0.14),
      vx: 0.45 + (i % 3) * 0.18,
      size: 11 + (i % 3) * 4,
      phase: i * 1.3,
    }))

    const onClick = (e: MouseEvent) => {
      if (isInteractiveEl(e.target)) return
      const rect = host.getBoundingClientRect()
      const cx = e.clientX - rect.left
      const cy = e.clientY - rect.top
      if (darkRef.current) launchHanabi(cx, cy)
    }
    host.addEventListener('click', onClick)

    let visible = false
    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? false
    }, { threshold: 0.02 })
    io.observe(canvas)

    let time = 0
    let nextBurst = 0.25
    let rafId = 0

    const draw = () => {
      rafId = window.requestAnimationFrame(draw)
      if (!visible || pausedRef.current || document.hidden) return
      const dt = 0.016
      time += dt
      ctx.clearRect(0, 0, w, h)

      if (darkRef.current) {
        // Frequent Tokyo summer Hanabi fireworks across the upper skyline (with occasional twin salvos)
        if (time >= nextBurst) {
          nextBurst = time + 0.85 + Math.random() * 0.8
          const bx = w * (0.1 + Math.random() * 0.8)
          const by = h * (0.1 + Math.random() * 0.36)
          launchHanabi(bx, by, 1)
          if (Math.random() < 0.38) {
            const bx2 = w * (0.12 + Math.random() * 0.76)
            const by2 = h * (0.12 + Math.random() * 0.32)
            launchHanabi(bx2, by2, 0.78)
          }
        }

        for (let i = sparks.length - 1; i >= 0; i -= 1) {
          const sp = sparks[i]
          sp.life += dt
          if (sp.life >= sp.maxLife) {
            sparks.splice(i, 1)
            continue
          }
          sp.x += sp.vx
          sp.y += sp.vy
          sp.vy += 0.032 // gentle chrysanthemum gravity droop
          sp.vx *= 0.985
          const p = sp.life / sp.maxLife
          const a = (1 - p) * 0.9

          ctx.globalAlpha = a
          ctx.fillStyle = sp.color
          ctx.beginPath()
          ctx.arc(sp.x, sp.y, 1.9 * (1 - p * 0.5), 0, Math.PI * 2)
          ctx.fill()

          ctx.strokeStyle = sp.color
          ctx.lineWidth = 1.2 * (1 - p * 0.6)
          ctx.beginPath()
          ctx.moveTo(sp.x, sp.y)
          ctx.lineTo(sp.x - sp.vx * 3.8, sp.y - sp.vy * 3.8)
          ctx.stroke()
        }
        ctx.globalAlpha = 1
      } else {
        // Graceful white origami paper cranes gliding across sunlit Tokyo sky
        for (const c of cranes) {
          c.x += c.vx
          c.y += Math.sin(time * 0.8 + c.phase) * 0.16
          if (c.x > w + 50) c.x = -50
          const wing = Math.sin(time * 3.4 + c.phase) * c.size * 0.58

          ctx.save()
          ctx.translate(c.x, c.y)
          ctx.fillStyle = 'rgba(255, 250, 242, 0.88)'
          ctx.strokeStyle = 'rgba(20, 30, 48, 0.25)'
          ctx.lineWidth = 0.8
          ctx.beginPath()
          ctx.moveTo(-c.size, 0)
          ctx.lineTo(0, -wing)
          ctx.lineTo(c.size * 0.85, 0)
          ctx.lineTo(0, c.size * 0.26)
          ctx.closePath()
          ctx.fill()
          ctx.stroke()
          ctx.restore()
        }
      }
    }

    rafId = window.requestAnimationFrame(draw)
    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      host.removeEventListener('click', onClick)
      io.disconnect()
    }
  }, [containerRef])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
    />
  )
}
