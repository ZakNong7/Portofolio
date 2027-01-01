import type { ReactNode } from 'react'
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'

// 1. Center-outward Kintsugi gold/vermilion brush divider between major chapters.
export function KintsugiDivider({ tone = 'auto' }: { tone?: 'auto' | 'dark' }) {
  const prefersReduced = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.4 })

  const lineColor = tone === 'dark' ? '#ef8a82' : 'var(--accent)'

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none relative z-20 flex w-full items-center justify-center overflow-hidden"
    >
      <motion.div
        initial={prefersReduced ? undefined : { scaleX: 0, opacity: 0.4 }}
        animate={prefersReduced || inView ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0.4 }}
        transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
        className="h-px w-full origin-center"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${lineColor} 28%, #f4ce7e 50%, ${lineColor} 72%, transparent 100%)`,
          opacity: 0.52,
        }}
      />
      <motion.span
        initial={prefersReduced ? undefined : { scale: 0, rotate: 45, opacity: 0 }}
        animate={
          prefersReduced || inView
            ? { scale: 1, rotate: 45, opacity: 0.95 }
            : { scale: 0, rotate: 45, opacity: 0 }
        }
        transition={{ duration: 0.52, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="absolute h-2 w-2 border bg-paper"
        style={{ borderColor: lineColor }}
      />
    </div>
  )
}

// 2. Bamboo-slat diagonal light sweep exclusively for #kontribusi.
export function BambooLightSweep({ containerRef }: { containerRef: React.RefObject<HTMLElement | null> }) {
  const prefersReduced = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  })
  const sweepX = useTransform(scrollYProgress, [0, 1], ['-38%', '58%'])

  if (prefersReduced) return null

  return (
    <motion.div
      aria-hidden="true"
      style={{ x: sweepX }}
      className="pointer-events-none absolute inset-y-0 left-0 z-[2] w-[42%] -skew-x-[18deg] will-change-transform"
    >
      <div
        className="h-full w-full"
        style={{
          background:
            'linear-gradient(90deg, rgba(244,206,126,0) 0%, rgba(162,216,184,0.065) 42%, rgba(244,206,126,0.085) 55%, rgba(244,206,126,0) 100%)',
        }}
      />
    </motion.div>
  )
}

// 3. Orihon accordion horizontal clip-path unfolding row for #kontribusi.
// Observe the unclipped <li> wrapper so Chrome IntersectionObserver always triggers reliably!
export function OrihonRow({
  children,
  index,
  className = '',
}: {
  children: ReactNode
  index: number
  className?: string
}) {
  const prefersReduced = useReducedMotion()
  const ref = useRef<HTMLLIElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.16 })
  const open = Boolean(prefersReduced || inView)

  return (
    <li ref={ref} className="overflow-hidden">
      <motion.div
        initial={
          prefersReduced
            ? undefined
            : { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.3, x: -12 }
        }
        animate={
          open
            ? { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, x: 0 }
            : { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.3, x: -12 }
        }
        transition={{ duration: 0.72, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
        className={className}
      >
        {children}
      </motion.div>
    </li>
  )
}

// 4. Authentic hanging Kakejiku silk scroll unroll with animated wooden dowel bar for Zakky's portrait in #profil!
export function KakejikuScrollUnroll({
  children,
  caption,
  isDark,
}: {
  children: ReactNode
  caption: ReactNode
  isDark: boolean
}) {
  const prefersReduced = useReducedMotion()
  const outerRef = useRef<HTMLDivElement>(null)
  const inView = useInView(outerRef, { once: true, amount: 0.14 })
  const open = Boolean(prefersReduced || inView)

  return (
    <div ref={outerRef} className="relative w-full max-w-[266px] sm:max-w-[288px]">
      {/* Fixed top hanging cord & lacquered cedar dowel */}
      <div aria-hidden="true" className="mx-auto mb-1 flex flex-col items-center">
        <div
          className="h-4 w-16 rounded-t-full border-t border-x"
          style={{ borderColor: isDark ? 'rgba(244,206,126,0.45)' : 'rgba(166,38,36,0.42)' }}
        />
        <div
          className="h-2.5 w-[108%] rounded-full shadow-sm"
          style={{
            background: isDark
              ? 'linear-gradient(90deg, #b58d46 0%, #f0cd80 50%, #b58d46 100%)'
              : 'linear-gradient(90deg, #3c261d 0%, #6e4838 50%, #3c261d 100%)',
          }}
        />
      </div>

      {/* Unrolling silk mounting */}
      <motion.div
        initial={
          prefersReduced
            ? undefined
            : { clipPath: 'inset(0% 0% 88% 0%)', opacity: 0.35 }
        }
        animate={
          open
            ? { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }
            : { clipPath: 'inset(0% 0% 88% 0%)', opacity: 0.35 }
        }
        transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
        className="overflow-hidden border-x border-rule bg-paper p-2 shadow-[0_22px_50px_rgba(10,18,34,0.16)] will-change-transform"
      >
        {children}
        {caption}
      </motion.div>

      {/* Bottom weighted roller rod gliding down synchronously with the scroll unroll */}
      <motion.div
        aria-hidden="true"
        initial={prefersReduced ? undefined : { y: -260, opacity: 0.7 }}
        animate={open ? { y: 0, opacity: 1 } : { y: -260, opacity: 0.7 }}
        transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
        className="relative left-1/2 -mt-1 flex h-3 w-[108%] -translate-x-1/2 items-center justify-between rounded-full px-1 shadow-md"
        style={{
          background: isDark
            ? 'linear-gradient(90deg, #a67f3c 0%, #f4d38a 50%, #a67f3c 100%)'
            : 'linear-gradient(90deg, #2d1b14 0%, #634031 50%, #2d1b14 100%)',
        }}
      >
        <span className="h-2.5 w-2.5 rounded-full bg-accent/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-accent/80" />
      </motion.div>
    </div>
  )
}

// 5. Dusk Sumida Lantern Row reveal exclusively for #arsip (glowing dot sweeps across each entry like lighting river lanterns).
export function LanternLedgerRow({
  children,
  index,
  className = '',
}: {
  children: ReactNode
  index: number
  className?: string
}) {
  const prefersReduced = useReducedMotion()

  return (
    <motion.li
      initial={prefersReduced ? undefined : { opacity: 0, x: -18 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.22 }}
      transition={{ duration: 0.56, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      className={`relative overflow-hidden ${className}`}
    >
      {!prefersReduced && (
        <motion.span
          aria-hidden="true"
          initial={{ x: '-110%', opacity: 0.9 }}
          whileInView={{ x: '220%', opacity: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1.1, delay: 0.14 + index * 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3"
          style={{
            background:
              'linear-gradient(90deg, transparent, rgba(244, 206, 126, 0.16), transparent)',
          }}
        />
      )}
      {children}
    </motion.li>
  )
}
