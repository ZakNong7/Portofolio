import { motion } from 'framer-motion'

interface HankoStampProps {
  size?: 'sm' | 'md' | 'xl'
  tone?: 'auto' | 'light' | 'dark'
  animated?: boolean
}

const SIZE_MAP = {
  sm: 'h-9 w-9',
  md: 'h-12 w-12',
  xl: 'h-[76px] w-[76px]',
}

// Box-free geometric Fuji-Z monogram: Mount Fuji/A crater peak fused with an integrated Z ridge and vermilion sun dot.
export function HankoStamp({
  size = 'sm',
  tone = 'auto',
  animated = false,
}: HankoStampProps) {
  const strokeColor =
    tone === 'light'
      ? '#f6f2ea'
      : tone === 'dark'
        ? '#182234'
        : 'currentColor'
  const sunColor =
    tone === 'light'
      ? '#f28b8b'
      : tone === 'dark'
        ? '#b22a2a'
        : 'var(--accent)'

  const peakPath = 'M10 49 L28 19 L34 19 L52 49'
  const zPath = 'M19 34 H43 L19 49 H52'

  if (animated) {
    return (
      <svg
        viewBox="0 0 64 64"
        aria-hidden="true"
        className={`${SIZE_MAP[size]} shrink-0 overflow-visible select-none`}
      >
        <motion.circle
          cx="45"
          cy="19"
          r="6.2"
          fill={sunColor}
          initial={{ scale: 0, opacity: 0, y: 8 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{
            type: 'spring',
            stiffness: 320,
            damping: 18,
            delay: 0.62,
          }}
          style={{ transformOrigin: '45px 19px' }}
        />
        <motion.path
          d={peakPath}
          fill="none"
          stroke={strokeColor}
          strokeWidth="4.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.62, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
        />
        <motion.path
          d={zPath}
          fill="none"
          stroke={strokeColor}
          strokeWidth="4.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.52, delay: 0.48, ease: [0.22, 1, 0.36, 1] }}
        />
        {/* Crisp snowcap accent notch */}
        <motion.line
          x1="28.2"
          y1="19"
          x2="33.8"
          y2="19"
          stroke={sunColor}
          strokeWidth="4.4"
          strokeLinecap="round"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.28, delay: 0.72 }}
        />
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={`${SIZE_MAP[size]} shrink-0 overflow-visible select-none`}
    >
      <circle cx="45" cy="19" r="6.2" fill={sunColor} />
      <path
        d={peakPath}
        fill="none"
        stroke={strokeColor}
        strokeWidth="4.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={zPath}
        fill="none"
        stroke={strokeColor}
        strokeWidth="4.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
