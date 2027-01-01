import { useEffect, useState } from 'react'
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'

const SECTIONS = [
  { id: 'atas', label: 'Pembuka', kanji: '富' },
  { id: 'kontribusi', label: 'Kontribusi', kanji: '竹' },
  { id: 'karya', label: 'Karya', kanji: '作' },
  { id: 'profil', label: 'Profil', kanji: '歴' },
  { id: 'arsip', label: 'Arsip', kanji: '録' },
  { id: 'kontak', label: 'Kontak', kanji: '京' },
]

// Custom 5-petal notched Sakura crest drawn in clean single-weight geometry.
function SakuraCrest({
  active,
  onDarkBand,
}: {
  active: boolean
  onDarkBand: boolean
}) {
  const petalPath =
    'M12 11.1 C10.4 8.6 9.5 5.4 10.6 3.1 C11.0 2.3 11.6 2.8 12 3.8 C12.4 2.8 13.0 2.3 13.4 3.1 C14.5 5.4 13.6 8.6 12 11.1 Z'

  const activeFill = onDarkBand ? '#f4a4b8' : '#a62624'
  const inactiveStroke = onDarkBand ? 'rgba(245, 241, 233, 0.72)' : 'rgba(20, 30, 48, 0.56)'

  return (
    <motion.svg
      viewBox="0 0 24 24"
      width={active ? 20 : 15}
      height={active ? 20 : 15}
      aria-hidden="true"
      animate={{
        scale: active ? 1.12 : 1,
        rotate: active ? 18 : 0,
      }}
      transition={{ duration: 0.34, ease: [0.23, 1, 0.32, 1] }}
      className="shrink-0 overflow-visible"
    >
      {[0, 72, 144, 216, 288].map((deg) => (
        <path
          key={deg}
          d={petalPath}
          transform={`rotate(${deg} 12 12)`}
          fill={active ? activeFill : 'none'}
          stroke={active ? activeFill : inactiveStroke}
          strokeWidth={active ? 0.65 : 1.15}
          strokeLinejoin="round"
        />
      ))}
      <circle
        cx="12"
        cy="12"
        r={active ? 1.55 : 1.0}
        fill={active ? (onDarkBand ? '#0a1222' : '#f4efe6') : inactiveStroke}
      />
    </motion.svg>
  )
}

export function SectionRail({ theme }: { theme: 'light' | 'dark' }) {
  const prefersReduced = useReducedMotion()
  const [activeId, setActiveId] = useState('atas')
  const { scrollYProgress } = useScroll()
  const smoothRailFill = useSpring(scrollYProgress, { stiffness: 180, damping: 28 })

  useEffect(() => {
    function updateActive() {
      const scrollBottom = window.scrollY + window.innerHeight
      const docHeight = document.documentElement.scrollHeight

      if (scrollBottom >= docHeight - 64) {
        setActiveId('kontak')
        return
      }

      const probeY = window.scrollY + window.innerHeight * 0.36
      let current = 'atas'
      for (const { id } of SECTIONS) {
        const el = document.getElementById(id)
        if (!el) continue
        if (el.offsetTop <= probeY) {
          current = id
        }
      }
      setActiveId(current)
    }

    updateActive()
    window.addEventListener('scroll', updateActive, { passive: true })
    window.addEventListener('resize', updateActive, { passive: true })
    return () => {
      window.removeEventListener('scroll', updateActive)
      window.removeEventListener('resize', updateActive)
    }
  }, [])

  const onDarkBand = theme === 'dark' || activeId === 'kontribusi'

  return (
    <nav
      aria-label="Indikator bagian halaman"
      className="fixed top-1/2 right-4 z-40 hidden -translate-y-1/2 flex-col items-end gap-1.5 xl:flex"
    >
      {/* Subtle vertical ink thread + live scroll-filling vermilion thread connecting all six Japanese chapter seals */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-4 right-[17px] bottom-4 w-px transition-colors duration-300 ${
          onDarkBand ? 'bg-[#f5f1e9]/18' : 'bg-[#141e30]/16'
        }`}
      />
      <motion.span
        aria-hidden="true"
        style={prefersReduced ? undefined : { scaleY: smoothRailFill }}
        className={`pointer-events-none absolute top-4 right-[17px] bottom-4 w-[1.5px] origin-top will-change-transform ${
          onDarkBand ? 'bg-[#f4a4b8]/75' : 'bg-[#a62624]/75'
        }`}
      />

      {SECTIONS.map((section) => {
        const isActive = activeId === section.id
        return (
          <a
            key={section.id}
            href={`#${section.id}`}
            aria-current={isActive ? 'true' : undefined}
            className="group relative flex min-h-[34px] items-center gap-2.5 px-1.5 py-1 text-xs font-medium transition-opacity"
          >
            <span
              className={`inline-flex items-center gap-1.5 rounded-[2px] px-2.5 py-1 text-[11px] font-medium transition-all duration-200 ${
                isActive
                  ? 'translate-x-0 opacity-100'
                  : 'translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100'
              } ${
                onDarkBand
                  ? 'bg-[#f4efe6] text-[#0c172b] shadow-[0_6px_18px_rgba(4,9,18,0.34)]'
                  : 'bg-[#141e30] text-[#f4efe6] shadow-[0_6px_18px_rgba(12,23,43,0.18)]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`font-display text-xs font-semibold ${
                  onDarkBand ? 'text-[#a62624]' : 'text-[#fbcfe0]'
                }`}
              >
                {section.kanji}
              </span>
              <span>{section.label}</span>
            </span>

            <motion.span
              whileHover={prefersReduced ? undefined : { scale: 1.28, rotate: 54 }}
              transition={{ type: 'spring', stiffness: 340, damping: 18 }}
              className="relative flex h-6 w-6 items-center justify-center"
            >
              <SakuraCrest active={isActive} onDarkBand={onDarkBand} />
            </motion.span>
          </a>
        )
      })}
    </nav>
  )
}
