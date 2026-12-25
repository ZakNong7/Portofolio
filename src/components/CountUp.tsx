import { useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'

interface CountUpProps {
  value: string
  className?: string
}

export function CountUp({ value, className = '' }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.4 })
  const prefersReduced = useReducedMotion()
  const numeric = Number.parseInt(value.replace(/\D/g, ''), 10)
  const suffix = value.replace(/[0-9]/g, '')
  const [display, setDisplay] = useState(Number.isNaN(numeric) ? value : '0')

  useEffect(() => {
    if (Number.isNaN(numeric)) return
    if (!inView) return
    if (prefersReduced) {
      setDisplay(`${numeric}${suffix}`)
      return
    }

    const start = performance.now()
    const duration = 900
    let rafId = 0

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(`${Math.round(eased * numeric)}${suffix}`)
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [inView, numeric, prefersReduced, suffix])

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {display}
    </span>
  )
}
