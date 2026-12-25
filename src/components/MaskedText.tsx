import { useRef, type ReactNode } from 'react'
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion'

interface MaskedLineProps {
  children: ReactNode
  delay?: number
  className?: string
  immediate?: boolean
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.23, 1, 0.32, 1]

export function MaskedLine({
  children,
  delay = 0,
  className = '',
  immediate = false,
}: MaskedLineProps) {
  const wrapperRef = useRef<HTMLSpanElement>(null)
  const prefersReduced = useReducedMotion()
  const isInView = useInView(wrapperRef, { once: true, amount: 0.1 })

  if (prefersReduced) {
    return <span className={`block ${className}`}>{children}</span>
  }

  const shouldShow = immediate || isInView

  return (
    <span ref={wrapperRef} className={`block overflow-hidden ${className}`}>
      <motion.span
        className="block"
        initial={{ y: '108%' }}
        animate={shouldShow ? { y: '0%' } : { y: '108%' }}
        transition={{ duration: 0.68, delay, ease: EASE_OUT_EXPO }}
      >
        {children}
      </motion.span>
    </span>
  )
}

export function ScrollTicker({ items, paused = false }: { items: string[]; paused?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const prefersReduced = useReducedMotion()
  const isInView = useInView(containerRef, { margin: '120px 0px' })
  const baseX = useMotionValue(0)
  const { scrollY } = useScroll()
  const scrollVelocity = useVelocity(scrollY)
  const smoothVelocity = useSpring(scrollVelocity, { damping: 45, stiffness: 320 })
  const velocityFactor = useTransform(smoothVelocity, [-1800, 0, 1800], [-3.2, 0, 3.2])

  const directionRef = useRef(1)

  useAnimationFrame((_, delta) => {
    if (prefersReduced || paused || !isInView) return
    const v = velocityFactor.get()
    if (v < -0.15) directionRef.current = -1
    else if (v > 0.15) directionRef.current = 1

    const moveBy = directionRef.current * 0.0024 * delta + v * 0.0018 * delta
    let next = baseX.get() - moveBy
    // Seamless wrap over one third of the 3x-repeated track (-33.333% -> 0%)
    if (next <= -33.3333) next += 33.3333
    if (next > 0) next -= 33.3333
    baseX.set(next)
  })

  const x = useTransform(baseX, (val) => `${val}%`)
  const repeated = [...items, ...items, ...items]

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="theme-surface relative overflow-hidden border-y border-rule bg-surface py-4 select-none"
    >
      <motion.div
        style={prefersReduced ? undefined : { x }}
        className="flex w-max items-center gap-8 px-4 font-display text-base font-semibold tracking-[-0.01em] text-ink will-change-transform"
      >
        {repeated.map((label, idx) => (
          <span key={`${label}-${idx}`} className="flex items-center gap-8 whitespace-nowrap">
            <span>{label}</span>
            <span className="h-1.5 w-1.5 rotate-45 bg-accent" />
          </span>
        ))}
      </motion.div>
    </div>
  )
}
