import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 34,
    restDelta: 0.001,
  })

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[2px] origin-left bg-accent"
    />
  )
}

export function ScrollToTopRing() {
  const { scrollYProgress, scrollY } = useScroll()
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
  })
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    return scrollY.on('change', (latest) => {
      setVisible(latest > 380)
    })
  }, [scrollY])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={scrollToTop}
          aria-label="Kembali ke atas halaman"
          initial={{ opacity: 0, scale: 0.9, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 10 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="fixed right-5 bottom-5 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-paper text-ink shadow-[0_8px_24px_rgba(12,23,43,0.18)] sm:right-7 sm:bottom-7"
        >
          <svg
            viewBox="0 0 44 44"
            width="44"
            height="44"
            aria-hidden="true"
            className="absolute inset-0 -rotate-90"
          >
            <circle
              cx="22"
              cy="22"
              r="19"
              fill="none"
              stroke="var(--rule)"
              strokeWidth="1.5"
            />
            <motion.circle
              cx="22"
              cy="22"
              r="19"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1.75"
              style={{ pathLength: smoothProgress }}
            />
          </svg>
          <svg
            viewBox="0 0 16 16"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M8 12.5V3.5M4 7.5l4-4 4 4" />
          </svg>
        </motion.button>
      )}
    </AnimatePresence>
  )
}
