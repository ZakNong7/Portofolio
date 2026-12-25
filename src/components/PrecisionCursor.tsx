import { useEffect, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

// Neo-Tokyo precision editorial cursor ring for fine pointer devices.
export function PrecisionCursor() {
  const prefersReduced = useReducedMotion()
  const [active, setActive] = useState(false)
  const [interactive, setInteractive] = useState(false)
  const [pressed, setPressed] = useState(false)

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const ringX = useSpring(x, { stiffness: 360, damping: 30, mass: 0.32 })
  const ringY = useSpring(y, { stiffness: 360, damping: 30, mass: 0.32 })

  useEffect(() => {
    if (prefersReduced) return
    if (!window.matchMedia('(pointer: fine)').matches) return
    setActive(true)

    const onMove = (e: PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      const target = e.target as HTMLElement | null
      setInteractive(Boolean(target?.closest('a, button, input, textarea, [role="tab"]')))
    }
    const onDown = () => setPressed(true)
    const onUp = () => setPressed(false)
    const onLeave = () => {
      x.set(-100)
      y.set(-100)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    document.addEventListener('pointerleave', onLeave)

    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [prefersReduced, x, y])

  if (!active) return null

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <motion.div
        style={{ x: ringX, y: ringY }}
        animate={{
          scale: pressed ? 0.72 : interactive ? 1.65 : 1,
          opacity: interactive ? 0.75 : 0.36,
        }}
        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        className="-mt-4 -ml-4 h-8 w-8 rounded-full border border-accent"
      />
      <motion.div
        style={{ x, y }}
        animate={{ scale: interactive ? 0.45 : 1 }}
        transition={{ duration: 0.12 }}
        className="absolute top-0 left-0 -mt-[3px] -ml-[3px] h-1.5 w-1.5 rounded-full bg-accent"
      />
    </div>
  )
}
