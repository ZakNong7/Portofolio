import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useReducedMotion, useScroll } from 'framer-motion'

const BASE = import.meta.env.BASE_URL

const ThreeFujiScene = lazy(() => import('./ThreeFujiScene'))

interface SakuraFujiStageProps {
  theme: 'light' | 'dark'
  paused: boolean
  heroReady: boolean
  containerRef: React.RefObject<HTMLElement | null>
}

export function SakuraFujiStage({
  theme,
  paused,
  heroReady,
  containerRef,
}: SakuraFujiStageProps) {
  const prefersReduced = useReducedMotion()
  const isDark = theme === 'dark'
  const fallbackRef = useRef<HTMLDivElement>(null)
  const scrollProgressRef = useRef(0)
  const [shaderReady, setShaderReady] = useState(false)

  const { scrollYProgress } = useScroll({
    target: containerRef ?? fallbackRef,
    offset: ['start start', 'end start'],
  })

  useEffect(() => {
    return scrollYProgress.on('change', (v) => {
      scrollProgressRef.current = v
    })
  }, [scrollYProgress])

  return (
    <div
      ref={fallbackRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-paper"
    >
      {/* Instant-paint Shin-Hanga fallback layer (fades smoothly once WebGL shader takes over) */}
      <div
        className="absolute inset-0 transition-opacity duration-500 ease-out"
        style={{ opacity: shaderReady && !prefersReduced ? 0 : 1 }}
      >
        <img
          src={`${BASE}art/fuji-day.webp`}
          alt=""
          width={1600}
          height={900}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-[72%_center] transition-opacity duration-[640ms] ease-out sm:object-center"
          style={{ opacity: isDark ? 0 : 1 }}
        />
        <img
          src={`${BASE}art/fuji-night.webp`}
          alt=""
          width={1600}
          height={900}
          className="absolute inset-0 h-full w-full object-cover object-[72%_center] transition-opacity duration-[640ms] ease-out sm:object-center"
          style={{ opacity: isDark ? 1 : 0 }}
        />
      </div>

      {/* Real-time GLSL WebGL Lake-Ripple + Twilight-Crossfade Shader + 320 Multi-Hue 3D Sakura Petals */}
      {!prefersReduced && (
        <Suspense fallback={null}>
          <ThreeFujiScene
            theme={theme}
            paused={paused}
            heroReady={heroReady}
            scrollProgressRef={scrollProgressRef}
            onReady={() => setShaderReady(true)}
          />
        </Suspense>
      )}

      {/* Staggered nocturnal shooting stars */}
      <div
        className="absolute inset-0 transition-opacity duration-[640ms] ease-out"
        style={{ opacity: isDark ? 1 : 0 }}
      >
        <span
          data-paused={paused ? 'true' : 'false'}
          className="shooting-star absolute top-[14%] left-[56%] h-[1.5px] w-36 rounded-full"
          style={{
            background: 'linear-gradient(90deg, rgba(255,250,240,0) 0%, rgba(255,250,240,0.95) 100%)',
          }}
        />
        <span
          data-paused={paused ? 'true' : 'false'}
          className="shooting-star absolute top-[24%] left-[78%] h-[1px] w-24 rounded-full"
          style={{
            animationDelay: '4.1s',
            animationDuration: '10.2s',
            background: 'linear-gradient(90deg, rgba(210,230,255,0) 0%, rgba(210,230,255,0.82) 100%)',
          }}
        />
      </div>

      {/* Left editorial reading veil preserving typography contrast */}
      <div
        className="hero-day-veil absolute inset-0 transition-opacity duration-[640ms] ease-out"
        style={{ opacity: isDark ? 0 : 1 }}
      />
      <div
        className="hero-night-veil absolute inset-0 transition-opacity duration-[640ms] ease-out"
        style={{ opacity: isDark ? 1 : 0 }}
      />

      {/* Seamless misty blend into dark #kontribusi section */}
      <div
        className="absolute inset-x-0 bottom-0 h-36"
        style={{
          background:
            'linear-gradient(180deg, rgba(10, 18, 34, 0) 0%, rgba(10, 18, 34, 0.72) 70%, #0a1222 100%)',
        }}
      />
    </div>
  )
}
