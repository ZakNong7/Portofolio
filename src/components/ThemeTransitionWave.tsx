import { AnimatePresence, motion } from 'framer-motion'

interface ThemeTransitionWaveProps {
  pulseKey: number
  targetTheme: 'light' | 'dark'
}

// GPU-composited celestial eclipse wash radiating from the top-right Sun/Moon button on Day <-> Night switch.
export function ThemeTransitionWave({ pulseKey, targetTheme }: ThemeTransitionWaveProps) {
  const isDark = targetTheme === 'dark'

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      <AnimatePresence>
        {pulseKey > 0 && (
          <motion.div
            key={pulseKey}
            initial={{
              clipPath: 'circle(2% at calc(100% - 76px) 28px)',
              opacity: 0.42,
            }}
            animate={{
              clipPath: 'circle(145% at calc(100% - 76px) 28px)',
              opacity: 0,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.78, ease: [0.23, 1, 0.32, 1] }}
            style={{
              background: isDark
                ? 'radial-gradient(circle at calc(100% - 76px) 28px, rgba(22, 42, 82, 0.72) 0%, rgba(16, 29, 56, 0.36) 46%, rgba(239, 138, 130, 0.14) 76%, rgba(10, 18, 34, 0) 100%)'
                : 'radial-gradient(circle at calc(100% - 76px) 28px, rgba(255, 244, 218, 0.85) 0%, rgba(244, 212, 166, 0.36) 48%, rgba(235, 168, 148, 0.14) 76%, rgba(244, 239, 230, 0) 100%)',
            }}
            className="absolute inset-0 will-change-[clip-path,opacity]"
          />
        )}
      </AnimatePresence>
    </div>
  )
}
