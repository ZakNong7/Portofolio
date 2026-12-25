import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PROFILE } from '../data/portfolio'
import { audioEngine, type AudioState, type ThemeMode } from '../lib/audioEngine'
import { HankoStamp } from './HankoStamp'

interface OpeningCurtainProps {
  visible: boolean
  theme: ThemeMode
  onDone: () => void
}

const GRAND_SHOJI_EASE: [number, number, number, number] = [0.78, 0, 0.12, 1]
const NAME_WORDS = PROFILE.fullName.split(' ')

const BURST_PETALS = [
  { x: -360, y: -170, r: -160, size: 12, d: 0.06 },
  { x: -270, y: 160, r: 175, size: 10, d: 0.1 },
  { x: -430, y: -12, r: -210, size: 13, d: 0.03 },
  { x: -180, y: -240, r: 120, size: 9, d: 0.13 },
  { x: 360, y: -185, r: 195, size: 12, d: 0.05 },
  { x: 280, y: 155, r: -160, size: 10, d: 0.1 },
  { x: 440, y: 18, r: 225, size: 13, d: 0.04 },
  { x: 195, y: -250, r: -135, size: 9, d: 0.12 },
  { x: -90, y: 270, r: 145, size: 10, d: 0.11 },
  { x: 110, y: 260, r: -140, size: 11, d: 0.09 },
]

function ArchitecturalShoji({ isDark }: { isDark: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background: isDark
            ? 'radial-gradient(circle at 50% 48%, rgba(232, 92, 82, 0.12) 0%, rgba(10, 18, 34, 0.4) 48%, rgba(6, 11, 22, 0.94) 100%)'
            : 'radial-gradient(circle at 50% 48%, rgba(255, 240, 214, 0.72) 0%, rgba(244, 239, 230, 0.25) 52%, rgba(206, 194, 176, 0.34) 100%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: isDark
            ? 'linear-gradient(to right, rgba(244, 239, 230, 0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(244, 239, 230, 0.045) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(20, 30, 48, 0.065) 1px, transparent 1px), linear-gradient(to bottom, rgba(20, 30, 48, 0.055) 1px, transparent 1px)',
          backgroundSize: '16.666% 14.285%',
        }}
      />
    </div>
  )
}

export function OpeningCurtain({ visible, theme, onDone }: OpeningCurtainProps) {
  const [counter, setCounter] = useState(0)
  const [audioState, setAudioState] = useState<AudioState>(() => audioEngine.getState())
  const sfxPlayedRef = useRef(false)
  const isDark = theme === 'dark'

  useEffect(() => {
    return audioEngine.subscribe(setAudioState)
  }, [])

  useEffect(() => {
    if (!visible) {
      sfxPlayedRef.current = false
      return
    }

    setCounter(0)
    const start = performance.now()
    const totalMs = 2500
    let rafId = 0

    if (audioEngine.getState() === 'playing' && !sfxPlayedRef.current) {
      sfxPlayedRef.current = true
      audioEngine.playSfx('bell')
    }

    const tBrush = window.setTimeout(() => audioEngine.playSfx('brush'), 200)
    const tStamp = window.setTimeout(() => audioEngine.playSfx('stamp'), 540)
    const tShoji = window.setTimeout(() => audioEngine.playSfx('shoji'), 2460)

    const tick = (now: number) => {
      const elapsed = now - start
      const eased = 1 - Math.pow(1 - Math.min(1, elapsed / totalMs), 2.7)
      setCounter(Math.round(eased * 100))
      if (elapsed < totalMs) {
        rafId = window.requestAnimationFrame(tick)
      }
    }
    rafId = window.requestAnimationFrame(tick)

    const timer = window.setTimeout(onDone, 2720)

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
        audioEngine.start()
        audioEngine.playSfx('shoji')
        onDone()
      }
    }

    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.clearTimeout(timer)
      window.clearTimeout(tBrush)
      window.clearTimeout(tStamp)
      window.clearTimeout(tShoji)
      document.body.style.overflow = originalOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [visible, onDone])

  const handleCurtainClick = () => {
    audioEngine.start().then(() => {
      audioEngine.playSfx('shoji')
    })
    onDone()
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="presentation"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.34, delay: 0.96 } }}
          onClick={handleCurtainClick}
          className="fixed inset-0 z-50 overflow-hidden"
        >
          {/* Left Shoji Panel */}
          <motion.div
            initial={{ x: '0%' }}
            exit={{ x: '-106%' }}
            transition={{ duration: 1.04, delay: 0.12, ease: GRAND_SHOJI_EASE }}
            className="washi-grain absolute inset-y-0 left-0 w-1/2 border-r"
            style={{
              backgroundColor: isDark ? '#080f1e' : '#f4efe6',
              borderColor: isDark ? 'rgba(228, 188, 122, 0.24)' : 'rgba(20, 30, 48, 0.16)',
            }}
          >
            <ArchitecturalShoji isDark={isDark} />
          </motion.div>

          {/* Right Shoji Panel */}
          <motion.div
            initial={{ x: '0%' }}
            exit={{ x: '106%' }}
            transition={{ duration: 1.04, delay: 0.12, ease: GRAND_SHOJI_EASE }}
            className="washi-grain absolute inset-y-0 right-0 w-1/2 border-l"
            style={{
              backgroundColor: isDark ? '#080f1e' : '#f4efe6',
              borderColor: isDark ? 'rgba(228, 188, 122, 0.24)' : 'rgba(20, 30, 48, 0.16)',
            }}
          >
            <ArchitecturalShoji isDark={isDark} />
          </motion.div>

          {/* Oversized faint atmospheric kanji backdrop */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: isDark ? 0.055 : 0.045, scale: 1 }}
            exit={{ opacity: 0, scale: 1.16 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center select-none font-display text-[clamp(11rem,28vw,24rem)] font-bold leading-none"
            style={{ color: isDark ? '#f4efe6' : '#141e30' }}
          >
            富士
          </motion.div>

          {/* Side vertical Japanese telemetry columns */}
          <motion.span
            aria-hidden="true"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 0.34, y: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.65, delay: 0.18 }}
            className="tate-gaki pointer-events-none fixed top-1/2 left-8 z-10 hidden -translate-y-1/2 font-display text-lg md:block"
            style={{ color: isDark ? '#e4bc7a' : '#141e30' }}
          >
            {isDark ? '東京夜想' : '春の富士'}
          </motion.span>
          <motion.span
            aria-hidden="true"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 0.34, y: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ duration: 0.65, delay: 0.24 }}
            className="tate-gaki pointer-events-none fixed top-1/2 right-8 z-10 hidden -translate-y-1/2 font-display text-lg md:block"
            style={{ color: isDark ? '#e4bc7a' : '#141e30' }}
          >
            職人技
          </motion.span>

          {/* Radial sakura burst released outward when shoji doors part */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center overflow-hidden"
          >
            {BURST_PETALS.map((p, idx) => (
              <motion.span
                key={idx}
                initial={{ x: 0, y: 0, opacity: 0, scale: 0.4, rotate: 0 }}
                exit={{
                  x: p.x,
                  y: p.y,
                  opacity: [0, 0.94, 0],
                  scale: [0.6, 1.35, 0.7],
                  rotate: p.r,
                }}
                transition={{ duration: 0.98, delay: p.d, ease: [0.22, 1, 0.36, 1] }}
                style={{ width: p.size, height: p.size * 0.62 }}
                className="absolute rounded-[75%_20%_75%_20%] bg-gradient-to-br from-[#f8d7e4] to-[#d66d93]"
              />
            ))}
          </div>

          {/* Center seam horizon light burst */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scaleX: 0.2 }}
            animate={{ opacity: [0, 0.62, 0.25], scaleX: [0.2, 1.5, 0.9] }}
            exit={{ opacity: 0.95, scaleX: 34, transition: { duration: 0.52, ease: 'easeOut' } }}
            transition={{ duration: 1.9, delay: 0.42 }}
            className="pointer-events-none fixed inset-y-0 left-1/2 z-10 w-[5px] -translate-x-1/2"
            style={{
              backgroundColor: isDark ? '#f4d192' : '#fff6df',
              filter: 'blur(7px)',
            }}
          />

          {/* Frameless Kinetic Editorial Centerpiece */}
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95, y: -22 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-20 flex h-full w-full flex-col items-center justify-center px-6 text-center"
          >
            <div className="relative flex flex-col items-center">
              <div className="relative mb-9 flex items-center justify-center">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 180 180"
                  className="pointer-events-none absolute h-[154px] w-[154px] sm:h-[172px] sm:w-[172px]"
                >
                  <motion.circle
                    cx="90"
                    cy="90"
                    r="78"
                    fill="none"
                    stroke={isDark ? '#ef8a82' : '#b22924'}
                    strokeWidth="3.4"
                    strokeLinecap="round"
                    strokeDasharray="465 28"
                    opacity="0.4"
                    initial={{ pathLength: 0, rotate: -90 }}
                    animate={{ pathLength: 1, rotate: -20 }}
                    transition={{ duration: 1.05, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                    style={{ transformOrigin: '90px 90px' }}
                  />
                  <motion.circle
                    cx="90"
                    cy="90"
                    r="64"
                    fill="none"
                    stroke={isDark ? '#e4bc7a' : '#141e30'}
                    strokeWidth="1"
                    strokeDasharray="135 110"
                    opacity="0.34"
                    initial={{ pathLength: 0, rotate: 90 }}
                    animate={{ pathLength: 1, rotate: 190 }}
                    transition={{ duration: 1.25, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    style={{ transformOrigin: '90px 90px' }}
                  />
                </svg>

                <HankoStamp size="xl" tone={isDark ? 'light' : 'dark'} animated />
              </div>

              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 overflow-hidden">
                {NAME_WORDS.map((word, idx) => (
                  <span key={word} className="inline-block overflow-hidden">
                    <motion.span
                      initial={{ y: '118%', opacity: 0, skewY: 5 }}
                      animate={{ y: '0%', opacity: 1, skewY: 0 }}
                      transition={{
                        duration: 0.58,
                        delay: 0.48 + idx * 0.1,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="inline-block font-display text-[clamp(2.25rem,5.8vw,4.25rem)] font-bold leading-[1.04] tracking-[-0.025em]"
                      style={{ color: isDark ? '#f4efe6' : '#141e30' }}
                    >
                      {word}
                    </motion.span>
                  </span>
                ))}
              </div>

              <div
                className="relative mt-6 h-[2px] w-56 overflow-hidden"
                style={{
                  backgroundColor: isDark ? 'rgba(244, 239, 230, 0.15)' : 'rgba(20, 30, 48, 0.14)',
                }}
              >
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: counter / 100 }}
                  transition={{ duration: 0.08, ease: 'linear' }}
                  className="h-full w-full origin-left"
                  style={{ backgroundColor: isDark ? '#ef8a82' : '#b22924' }}
                />
              </div>

              <div
                className="mt-4 flex items-center gap-4 font-mono text-xs tabular-nums"
                style={{ color: isDark ? '#c5d3e5' : '#405066' }}
              >
                <span>Bandung Barat, ID</span>
                <span aria-hidden="true">/</span>
                <span style={{ color: isDark ? '#e4bc7a' : '#b22924' }}>
                  {String(counter).padStart(3, '0')}%
                </span>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs font-medium">
                {audioState === 'blocked' && (
                  <motion.button
                    type="button"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.22 }}
                    onClick={(e) => {
                      e.stopPropagation()
                      audioEngine.start().then(() => {
                        sfxPlayedRef.current = true
                        audioEngine.playSfx('stamp')
                      })
                    }}
                    className="tap-target inline-flex items-center border-b pb-0.5 transition-opacity hover:opacity-75"
                    style={{
                      borderColor: isDark ? '#e4bc7a' : '#b22924',
                      color: isDark ? '#e4bc7a' : '#b22924',
                    }}
                  >
                    Aktifkan lofi &amp; efek suara
                  </motion.button>
                )}

                <motion.button
                  type="button"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.65 }}
                  onClick={(e) => {
                    e.stopPropagation()
                    handleCurtainClick()
                  }}
                  className="tap-target inline-flex items-center border-b pb-0.5 transition-opacity hover:opacity-75"
                  style={{
                    borderColor: isDark ? 'rgba(244, 239, 230, 0.4)' : 'rgba(20, 30, 48, 0.35)',
                    color: isDark ? '#f4efe6' : '#141e30',
                  }}
                >
                  Lewati pembuka
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
