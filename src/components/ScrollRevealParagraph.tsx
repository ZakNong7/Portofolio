import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'

interface WordProps {
  word: string
  range: [number, number]
  progress: MotionValue<number>
}

function RevealWord({ word, range, progress }: WordProps) {
  const opacity = useTransform(progress, range, [0.24, 1])
  return (
    <motion.span style={{ opacity }} className="mr-[0.26em] inline-block will-change-opacity">
      {word}
    </motion.span>
  )
}

interface ScrollRevealParagraphProps {
  text: string
  className?: string
}

export function ScrollRevealParagraph({ text, className = '' }: ScrollRevealParagraphProps) {
  const ref = useRef<HTMLParagraphElement>(null)
  const prefersReduced = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.86', 'end 0.45'],
  })

  if (prefersReduced) {
    return <p className={className}>{text}</p>
  }

  const words = text.split(' ')

  return (
    <p ref={ref} className={className}>
      {words.map((word, index) => {
        const start = index / words.length
        const end = Math.min(1, start + 1 / Math.max(words.length * 0.65, 1))
        return (
          <RevealWord
            key={`${word}-${index}`}
            word={word}
            range={[start, end]}
            progress={scrollYProgress}
          />
        )
      })}
    </p>
  )
}
