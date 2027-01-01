import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

interface HeroTypographyStageProps {
  ready: boolean
  theme: 'light' | 'dark'
  paused: boolean
  roleHeadline: string
}

const KATAKANA_POOL = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン富士桜墨風刻'

const WORD_FURIGANA: Record<string, string> = {
  Ahmad: 'アフマド',
  Zakky: 'ザッキー',
  Nurfauzan: 'ヌルファウザン',
}

// Bespoke 3-technique Japanese woodblock + calligraphy hero typography:
// 1. "Ahmad": Ukiyo-e two-block kento registration snap (vermilion + ink plates align from opposite offsets)
// 2. "Zakky": Katakana glyph crystallization (ザッキー -> Zakky) with kinpaku gold accent flash
// 3. "Nurfauzan": Wet sumi-e ink dispersion drying & contracting into sharp print
// Idle: subtle mouse-linked Ukiyo-e ghost-plate parallax + interactive Katakana phonetic seal on hover/click
export function HeroTypographyStage({
  ready,
  theme,
  paused,
  roleHeadline,
}: HeroTypographyStageProps) {
  const prefersReduced = useReducedMotion()
  const isDark = theme === 'dark'
  const stageRef = useRef<HTMLDivElement>(null)

  // Live Katakana crystallization state for Line 2 ("Zakky") + interactive re-crystallize on hover/click
  const [zakkyText, setZakkyText] = useState<string>('ザッキー印')
  const [zakkyLockedCount, setZakkyLockedCount] = useState<number>(0)
  const [activeSeal, setActiveSeal] = useState<string | null>(null)
  const [plateOffset, setPlateOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const morphTimerRef = useRef<number | null>(null)

  const runKatakanaMorph = useCallback(
    (target: string, startDelayMs: number) => {
      if (morphTimerRef.current) {
        window.clearInterval(morphTimerRef.current)
        morphTimerRef.current = null
      }

      if (prefersReduced) {
        setZakkyText(target)
        setZakkyLockedCount(target.length)
        return
      }

      const startTimer = window.setTimeout(() => {
        let frame = 0
        const totalFrames = 26
        morphTimerRef.current = window.setInterval(() => {
          frame += 1
          const progress = frame / totalFrames
          const locked = Math.floor(progress * (target.length + 0.45))
          setZakkyLockedCount(Math.min(target.length, locked))

          let next = ''
          for (let i = 0; i < target.length; i += 1) {
            if (i < locked) {
              next += target[i]
            } else {
              const seed = (frame * 7 + i * 13) % KATAKANA_POOL.length
              next += KATAKANA_POOL[seed]
            }
          }
          setZakkyText(next)

          if (frame >= totalFrames) {
            if (morphTimerRef.current) {
              window.clearInterval(morphTimerRef.current)
              morphTimerRef.current = null
            }
            setZakkyText(target)
            setZakkyLockedCount(target.length)
          }
        }, 36)
      }, startDelayMs)

      return () => {
        window.clearTimeout(startTimer)
        if (morphTimerRef.current) {
          window.clearInterval(morphTimerRef.current)
          morphTimerRef.current = null
        }
      }
    },
    [prefersReduced],
  )

  useEffect(() => {
    if (!ready) {
      setZakkyText('ザッキー印')
      setZakkyLockedCount(0)
      return
    }
    return runKatakanaMorph('Zakky', 220)
  }, [ready, runKatakanaMorph])

  // Subtle Ukiyo-e woodblock kento ghost-plate parallax tracking pointer in idle state
  useEffect(() => {
    if (prefersReduced || paused) {
      setPlateOffset({ x: 0, y: 0 })
      return
    }
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2
      const ny = (e.clientY / window.innerHeight - 0.5) * 2
      setPlateOffset({
        x: Math.max(-4.5, Math.min(4.5, nx * 3.8)),
        y: Math.max(-3.0, Math.min(3.0, ny * 2.4)),
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [prefersReduced, paused])

  const ghostColor = isDark ? 'rgba(239, 138, 130, 0.30)' : 'rgba(166, 38, 36, 0.22)'
  const goldColor = isDark ? '#f4ce7e' : '#a62624'

  if (prefersReduced) {
    return (
      <div>
        <h1 className="theme-text font-display text-[clamp(3.2rem,7.6vw,5.85rem)] font-bold leading-[1.0] tracking-[-0.03em] text-ink">
          <span className="block">Ahmad</span>
          <span className="block">Zakky</span>
          <span className="block">Nurfauzan</span>
        </h1>
        <p className="theme-text mt-5 font-mono text-xs font-semibold tracking-[0.02em] text-accent sm:text-[13px]">
          {roleHeadline}
        </p>
      </div>
    )
  }

  return (
    <div ref={stageRef} className="relative">
      <h1 className="theme-text relative font-display text-[clamp(3.2rem,7.6vw,5.85rem)] font-bold leading-[1.01] tracking-[-0.03em] text-ink select-none">
        <span className="sr-only">Ahmad Zakky Nurfauzan</span>

        {/* LINE 1: "Ahmad" - Ukiyo-e Dual-Block Woodblock Print Registration Snap */}
        <span
          aria-hidden="true"
          onMouseEnter={() => setActiveSeal('Ahmad')}
          onMouseLeave={() => setActiveSeal(null)}
          className="group relative block w-fit cursor-default"
        >
          {/* Vermilion keyblock plate (enters from right, snaps into idle kento parallax) */}
          <motion.span
            initial={{ x: 18, y: -6, opacity: 0 }}
            animate={
              ready
                ? {
                    x: activeSeal === 'Ahmad' ? 4 : plateOffset.x,
                    y: activeSeal === 'Ahmad' ? -2 : plateOffset.y,
                    opacity: activeSeal === 'Ahmad' ? 0.42 : 0.85,
                  }
                : { x: 18, y: -6, opacity: 0 }
            }
            transition={{ duration: 0.72, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
            style={{ color: ghostColor }}
            className="pointer-events-none absolute inset-0"
          >
            Ahmad
          </motion.span>

          {/* Primary sumi ink plate (enters from left & presses flat into registration) */}
          <motion.span
            initial={{ x: -16, y: 5, opacity: 0, scale: 1.03 }}
            animate={
              ready
                ? { x: 0, y: 0, opacity: 1, scale: 1 }
                : { x: -16, y: 5, opacity: 0, scale: 1.03 }
            }
            transition={{ duration: 0.66, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="relative block"
          >
            Ahmad
          </motion.span>

          {/* Interactive Katakana phonetic seal floating softly beside word on hover */}
          <motion.span
            initial={false}
            animate={
              activeSeal === 'Ahmad'
                ? { opacity: 0.92, x: 0, filter: 'blur(0px)' }
                : { opacity: 0, x: -8, filter: 'blur(3px)' }
            }
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute top-1/2 left-full ml-4 hidden -translate-y-1/2 whitespace-nowrap font-mono text-[11px] font-medium tracking-[0.22em] text-accent sm:inline-block"
          >
            {WORD_FURIGANA.Ahmad}
          </motion.span>
        </span>

        {/* LINE 2: "Zakky" - Katakana Brush-Glyph Crystallization + Kinpaku Gold Flash */}
        <span
          aria-hidden="true"
          onMouseEnter={() => {
            setActiveSeal('Zakky')
            if (ready && !paused) runKatakanaMorph('Zakky', 0)
          }}
          onMouseLeave={() => setActiveSeal(null)}
          onClick={() => {
            if (ready && !paused) runKatakanaMorph('Zakky', 0)
          }}
          className="relative block w-fit cursor-pointer"
        >
          {/* Subtle woodblock shadow plate */}
          <motion.span
            initial={{ opacity: 0 }}
            animate={
              ready
                ? {
                    x: -plateOffset.x * 0.85,
                    y: plateOffset.y * 0.85,
                    opacity: activeSeal === 'Zakky' ? 0.45 : 0.75,
                  }
                : { opacity: 0 }
            }
            transition={{ duration: 0.45 }}
            style={{ color: ghostColor }}
            className="pointer-events-none absolute inset-0"
          >
            Zakky
          </motion.span>

          <motion.span
            initial={{ opacity: 0, scale: 0.97 }}
            animate={ready ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.42, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="relative inline-flex"
          >
            {Array.from(zakkyText).map((ch, idx) => {
              const isLocked = idx < zakkyLockedCount
              const isGoldLead = idx === 0 && isLocked
              return (
                <span
                  key={idx}
                  className="inline-block transition-colors duration-300"
                  style={{
                    color: !isLocked
                      ? goldColor
                      : isGoldLead && activeSeal === 'Zakky'
                        ? goldColor
                        : undefined,
                    opacity: isLocked ? 1 : 0.78,
                  }}
                >
                  {ch}
                </span>
              )
            })}
          </motion.span>

          <motion.span
            initial={false}
            animate={
              activeSeal === 'Zakky'
                ? { opacity: 0.92, x: 0, filter: 'blur(0px)' }
                : { opacity: 0, x: -8, filter: 'blur(3px)' }
            }
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute top-1/2 left-full ml-4 hidden -translate-y-1/2 whitespace-nowrap font-mono text-[11px] font-medium tracking-[0.22em] text-accent sm:inline-block"
          >
            {WORD_FURIGANA.Zakky}
          </motion.span>
        </span>

        {/* LINE 3: "Nurfauzan" - Wet Sumi-e Ink Bleed Drying & Contracting into Crisp Print */}
        <span
          aria-hidden="true"
          onMouseEnter={() => setActiveSeal('Nurfauzan')}
          onMouseLeave={() => setActiveSeal(null)}
          className="relative block w-fit cursor-default"
        >
          <motion.span
            initial={{ opacity: 0 }}
            animate={
              ready
                ? {
                    x: plateOffset.x * 0.7,
                    y: -plateOffset.y * 0.7,
                    opacity: activeSeal === 'Nurfauzan' ? 0.42 : 0.72,
                  }
                : { opacity: 0 }
            }
            transition={{ duration: 0.5 }}
            style={{ color: ghostColor }}
            className="pointer-events-none absolute inset-0"
          >
            Nurfauzan
          </motion.span>

          <motion.span
            initial={{
              opacity: 0,
              letterSpacing: '0.14em',
              filter: 'blur(12px)',
              scale: 1.04,
            }}
            animate={
              ready
                ? {
                    opacity: 1,
                    letterSpacing: '-0.03em',
                    filter: 'blur(0px)',
                    scale: 1,
                  }
                : {
                    opacity: 0,
                    letterSpacing: '0.14em',
                    filter: 'blur(12px)',
                    scale: 1.04,
                  }
            }
            transition={{ duration: 0.92, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="relative block origin-left will-change-[transform,opacity,filter,letter-spacing]"
          >
            Nurfauzan
          </motion.span>

          <motion.span
            initial={false}
            animate={
              activeSeal === 'Nurfauzan'
                ? { opacity: 0.92, x: 0, filter: 'blur(0px)' }
                : { opacity: 0, x: -8, filter: 'blur(3px)' }
            }
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute top-1/2 left-full ml-4 hidden -translate-y-1/2 whitespace-nowrap font-mono text-[11px] font-medium tracking-[0.22em] text-accent sm:inline-block"
          >
            {WORD_FURIGANA.Nurfauzan}
          </motion.span>
        </span>
      </h1>

      {/* Architect's ruling-pen crosshair sweep + role headline */}
      <div className="relative mt-5 flex flex-col gap-3">
        <div className="relative flex items-center" aria-hidden="true">
          <motion.span
            initial={{ scaleX: 0, opacity: 0 }}
            animate={ready ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
            transition={{ duration: 0.84, delay: 0.56, ease: [0.22, 1, 0.36, 1] }}
            className="h-[1.5px] w-32 origin-left bg-accent"
          />
          <motion.span
            initial={{ x: -128, opacity: 0, rotate: -45 }}
            animate={
              ready
                ? { x: 0, opacity: 1, rotate: 0 }
                : { x: -128, opacity: 0, rotate: -45 }
            }
            transition={{ duration: 0.84, delay: 0.56, ease: [0.22, 1, 0.36, 1] }}
            className="ml-2 font-mono text-[10px] leading-none text-accent"
          >
            +
          </motion.span>
        </div>

        <motion.p
          initial={{ clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.35 }}
          animate={
            ready
              ? { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }
              : { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.35 }
          }
          transition={{ duration: 0.78, delay: 0.62, ease: [0.22, 1, 0.36, 1] }}
          className="theme-text font-mono text-xs font-semibold tracking-[0.02em] text-accent sm:text-[13px]"
        >
          {roleHeadline}
        </motion.p>
      </div>
    </div>
  )
}
