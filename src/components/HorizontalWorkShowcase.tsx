import { useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { DISCIPLINES, PROJECTS, type Discipline, type ProjectItem } from '../data/portfolio'
import { ProjectInteractiveStage } from './ProjectInteractiveStage'
import { MaskedLine } from './MaskedText'
import { Magnetic } from './Magnetic'
import { KaryaPagodaBackdrop } from './SectionScenery'

const KANJI_NUMERALS = ['壱', '弐', '参', '肆', '伍']
const SLIDE_AURAS: Record<ProjectItem['plateKind'], { dark: string; light: string }> = {
  'cyber-flow': {
    dark: 'radial-gradient(ellipse 55% 60% at 72% 48%, rgba(86, 168, 255, 0.16) 0%, transparent 72%)',
    light: 'radial-gradient(ellipse 55% 60% at 72% 48%, rgba(36, 108, 186, 0.12) 0%, transparent 72%)',
  },
  'airus-audio': {
    dark: 'radial-gradient(ellipse 55% 60% at 72% 48%, rgba(244, 196, 112, 0.18) 0%, transparent 72%)',
    light: 'radial-gradient(ellipse 55% 60% at 72% 48%, rgba(206, 134, 48, 0.14) 0%, transparent 72%)',
  },
  'decko-rbac': {
    dark: 'radial-gradient(ellipse 55% 60% at 72% 48%, rgba(110, 194, 214, 0.16) 0%, transparent 72%)',
    light: 'radial-gradient(ellipse 55% 60% at 72% 48%, rgba(38, 116, 138, 0.12) 0%, transparent 72%)',
  },
  'kost-mvc': {
    dark: 'radial-gradient(ellipse 55% 60% at 72% 48%, rgba(255, 178, 96, 0.18) 0%, transparent 72%)',
    light: 'radial-gradient(ellipse 55% 60% at 72% 48%, rgba(196, 116, 44, 0.14) 0%, transparent 72%)',
  },
  'bullet-trajectory': {
    dark: 'radial-gradient(ellipse 55% 60% at 72% 48%, rgba(239, 102, 98, 0.2) 0%, transparent 72%)',
    light: 'radial-gradient(ellipse 55% 60% at 72% 48%, rgba(176, 44, 42, 0.13) 0%, transparent 72%)',
  },
}

interface HorizontalWorkShowcaseProps {
  theme: 'light' | 'dark'
  filteredProjects: ProjectItem[]
  activeDiscipline: Discipline
  viewMode: 'cerita' | 'ringkas'
  searchQuery: string
  paused: boolean
  onDisciplineChange: (d: Discipline) => void
  onViewModeChange: (m: 'cerita' | 'ringkas') => void
  onSearchChange: (q: string) => void
  onResetFilters: () => void
  onSelectProject: (p: ProjectItem) => void
}

interface RunwaySlideProps {
  project: ProjectItem
  index: number
  count: number
  smoothProgress: MotionValue<number>
  paused: boolean
  onSelectProject: (p: ProjectItem) => void
}

// Per-slide focal choreography: numeral glides in parallax while active stage sharpens into center focus.
function RunwaySlide({
  project,
  index,
  count,
  smoothProgress,
  paused,
  onSelectProject,
}: RunwaySlideProps) {
  const prefersReduced = useReducedMotion()
  const globalIndex = PROJECTS.findIndex((p) => p.id === project.id)
  const plateNum = String(globalIndex + 1).padStart(2, '0')
  const kanjiNum = KANJI_NUMERALS[globalIndex] ?? ''

  const center = count > 1 ? index / (count - 1) : 0
  const span = count > 1 ? 1 / (count - 1) : 1

  const ghostX = useTransform(
    smoothProgress,
    [center - span, center, center + span],
    ['72px', '0px', '-72px'],
  )
  const stageScale = useTransform(
    smoothProgress,
    [center - span, center, center + span],
    [0.92, 1, 0.92],
  )
  const stageRotateY = useTransform(
    smoothProgress,
    [center - span, center, center + span],
    [-9, 0, 9],
  )
  const stageOpacity = useTransform(
    smoothProgress,
    [center - span, center, center + span],
    [0.54, 1, 0.54],
  )
  const copyY = useTransform(
    smoothProgress,
    [center - span, center, center + span],
    ['18px', '0px', '-18px'],
  )

  // Interactive 3D museum-vitrine pointer tilt + moving specular sheen
  const tiltXRaw = useMotionValue(0)
  const tiltYRaw = useMotionValue(0)
  const glareXRaw = useMotionValue(50)
  const glareYRaw = useMotionValue(50)
  const tiltX = useSpring(tiltXRaw, { stiffness: 260, damping: 24 })
  const tiltY = useSpring(tiltYRaw, { stiffness: 260, damping: 24 })
  const glareBg = useTransform([glareXRaw, glareYRaw], ([gx, gy]) => {
    return `radial-gradient(circle 280px at ${gx}% ${gy}%, rgba(255, 250, 238, 0.14), transparent 72%)`
  })
  const combinedRotateY = useTransform([stageRotateY, tiltY], ([s, t]) => Number(s) + Number(t))

  const handleStageMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || paused) return
    const rect = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - rect.left) / Math.max(1, rect.width)
    const py = (e.clientY - rect.top) / Math.max(1, rect.height)
    tiltXRaw.set((0.5 - py) * 6.5)
    tiltYRaw.set((px - 0.5) * 7.5)
    glareXRaw.set(px * 100)
    glareYRaw.set(py * 100)
  }

  const handleStageLeave = () => {
    tiltXRaw.set(0)
    tiltYRaw.set(0)
    glareXRaw.set(50)
    glareYRaw.set(50)
  }

  return (
    <article className="flex h-full w-full min-w-full flex-none items-center px-10">
      <div className="relative mx-auto grid w-full max-w-[1220px] grid-cols-12 items-center gap-12">
        <motion.div
          aria-hidden="true"
          style={{ x: ghostX }}
          className="pointer-events-none absolute -top-20 -left-4 flex items-baseline gap-4 select-none will-change-transform"
        >
          <span className="font-display text-[8.5rem] font-bold leading-none text-ink opacity-[0.055]">
            {plateNum}
          </span>
          <span className="font-display text-5xl font-semibold leading-none text-accent opacity-[0.08]">
            {kanjiNum}
          </span>
        </motion.div>

        <motion.div style={{ y: copyY }} className="relative z-10 col-span-5 will-change-transform">
          <h3 className="font-display text-[clamp(2rem,3.3vw,3rem)] font-bold leading-[1.08] tracking-[-0.025em] text-ink">
            {project.title}
          </h3>
          <p className="mt-1.5 font-mono text-xs text-accent">
            {plateNum} / {project.disciplineLabel}, {project.year}
          </p>

          <p className="mt-5 max-w-[46ch] text-base leading-[1.68] text-muted">
            {project.subtitle}. {project.summary}
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-rule py-3.5 text-xs">
            <div>
              <dt className="text-muted">Peran</dt>
              <dd className="mt-0.5 font-medium text-ink">{project.role}</dd>
            </div>
            <div>
              <dt className="text-muted">Bukti repo</dt>
              <dd className="mt-0.5 font-medium text-ink">{project.verifiedProof}</dd>
            </div>
          </dl>

          <p className="mt-4 font-mono text-[11px] leading-relaxed text-muted">
            {project.stack.join(', ')}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-6">
            <Magnetic>
              <button
                type="button"
                onClick={() => onSelectProject(project)}
                className="tap-target inline-flex items-center rounded-[2px] bg-ink px-6 text-sm font-medium text-paper transition-opacity hover:opacity-88 active:scale-[0.97]"
              >
                Baca studi kasus
              </button>
            </Magnetic>
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="tap-target inline-flex items-center border-b border-ink/45 text-sm font-medium text-ink transition-opacity hover:opacity-70"
            >
              Sumber GitHub
            </a>
          </div>
        </motion.div>

        <motion.div
          onMouseMove={handleStageMove}
          onMouseLeave={handleStageLeave}
          style={{
            scale: stageScale,
            opacity: stageOpacity,
            rotateX: prefersReduced ? 0 : tiltX,
            rotateY: prefersReduced ? 0 : combinedRotateY,
            transformPerspective: 1100,
          }}
          className="group relative z-10 col-span-7 overflow-hidden rounded-[2px] border border-rule bg-paper shadow-[0_24px_64px_rgba(10,18,34,0.16)] will-change-transform"
        >
          {!prefersReduced && (
            <motion.div
              aria-hidden="true"
              style={{ background: glareBg }}
              className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />
          )}
          <ProjectInteractiveStage
            kind={project.plateKind}
            title={project.title}
            paused={paused}
          />
        </motion.div>
      </div>
    </article>
  )
}

interface DesktopHorizontalRunwayProps {
  theme: 'light' | 'dark'
  projects: ProjectItem[]
  paused: boolean
  onSelectProject: (p: ProjectItem) => void
}

// Dedicated mounted runway so scroll geometry binds cleanly and the Shin-Hanga panorama pans in parallax.
function DesktopHorizontalRunway({
  theme,
  projects,
  paused,
  onSelectProject,
}: DesktopHorizontalRunwayProps) {
  const runwayRef = useRef<HTMLDivElement>(null)
  const count = projects.length
  const [activeIndex, setActiveIndex] = useState(0)
  const rawProgress = useMotionValue(0)
  const smoothProgress = useSpring(rawProgress, {
    stiffness: 170,
    damping: 26,
    mass: 0.35,
  })
  const xPercent = useTransform(smoothProgress, [0, 1], ['0%', `${-(count - 1) * 100}%`])
  const panoramaPanX = useTransform(smoothProgress, [0, 1], ['0%', '-11%'])

  useEffect(() => {
    function syncScroll() {
      const el = runwayRef.current
      if (!el || count <= 1) return
      const rect = el.getBoundingClientRect()
      const maxScroll = Math.max(1, el.offsetHeight - window.innerHeight)
      const scrolled = Math.min(maxScroll, Math.max(0, -rect.top))
      const ratio = scrolled / maxScroll
      rawProgress.set(ratio)
      setActiveIndex(Math.min(count - 1, Math.max(0, Math.round(ratio * (count - 1)))))
    }

    syncScroll()
    window.addEventListener('scroll', syncScroll, { passive: true })
    window.addEventListener('resize', syncScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', syncScroll)
      window.removeEventListener('resize', syncScroll)
    }
  }, [count, rawProgress])

  const jumpToSlide = (targetIdx: number) => {
    const el = runwayRef.current
    if (!el || count <= 1) return
    const clamped = Math.min(count - 1, Math.max(0, targetIdx))
    const docTop = el.getBoundingClientRect().top + window.scrollY
    const maxScroll = Math.max(1, el.offsetHeight - window.innerHeight)
    const destY = docTop + (clamped / (count - 1)) * maxScroll
    window.scrollTo({ top: destY, behavior: 'smooth' })
  }

  const activeProject = projects[activeIndex] ?? projects[0]

  return (
    <div
      ref={runwayRef}
      style={{ height: `${100 + (count - 1) * 85}svh` }}
      className="relative w-full"
    >
      <div className="sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden py-8">
        {/* Panoramic Shin-Hanga Hakone/Pagoda ridge gliding smoothly behind slides 01..05 */}
        <KaryaPagodaBackdrop theme={theme} panX={panoramaPanX} />

        {/* Project-specific atmospheric light wash crossfading uniquely for each showcase slide */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`aura-${activeProject?.id}`}
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-0 z-[1]"
            style={{
              background: activeProject
                ? SLIDE_AURAS[activeProject.plateKind][theme]
                : undefined,
            }}
          />
        </AnimatePresence>

        {/* Oversized morphing Kanji seal watermark drifting in center behind the project stage */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center overflow-hidden select-none"
        >
          <AnimatePresence mode="wait">
            <motion.span
              key={`kanji-${activeIndex}`}
              initial={{ opacity: 0, scale: 0.88, y: 24, filter: 'blur(6px)' }}
              animate={{
                opacity: theme === 'dark' ? 0.045 : 0.04,
                scale: 1,
                y: 0,
                filter: 'blur(0px)',
              }}
              exit={{ opacity: 0, scale: 1.08, y: -24, filter: 'blur(6px)' }}
              transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-[clamp(14rem,34vw,26rem)] font-bold leading-none text-accent"
            >
              {KANJI_NUMERALS[activeIndex] ?? '作'}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* Full-viewport horizontal glide rail (each slide strictly 100% viewport width, flex-none) */}
        <div className="relative z-10 flex-1 overflow-hidden">
          <motion.div
            style={{ x: xPercent }}
            className="flex h-full w-full flex-nowrap will-change-transform"
          >
            {projects.map((project, idx) => (
              <RunwaySlide
                key={project.id}
                project={project}
                index={idx}
                count={count}
                smoothProgress={smoothProgress}
                paused={paused}
                onSelectProject={onSelectProject}
              />
            ))}
          </motion.div>
        </div>

        {/* Theater Bottom Scrub Bar & Direct Slide Selector */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1220px] items-center justify-between gap-6 px-10 pt-4">
          <div className="flex min-w-0 items-center gap-3 font-mono text-xs tabular-nums">
            <span className="font-semibold text-accent">
              {String(activeIndex + 1).padStart(2, '0')}
            </span>
            <span className="text-muted">/</span>
            <span className="text-muted">{String(count).padStart(2, '0')}</span>
            <AnimatePresence mode="wait">
              <motion.span
                key={activeProject?.id}
                initial={{ opacity: 0, y: 5, filter: 'blur(2px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -5, filter: 'blur(2px)' }}
                transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                className="ml-2 truncate text-xs font-medium text-ink"
              >
                {activeProject?.title}
              </motion.span>
            </AnimatePresence>
          </div>

          <div className="relative h-[2px] max-w-[300px] flex-1 overflow-hidden bg-rule">
            <motion.div
              style={{ scaleX: smoothProgress }}
              className="h-full w-full origin-left bg-accent"
            />
          </div>

          <div
            role="group"
            aria-label="Navigasi nomor proyek"
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') {
                e.preventDefault()
                jumpToSlide(activeIndex + 1)
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault()
                jumpToSlide(activeIndex - 1)
              }
            }}
            className="flex items-center gap-1"
          >
            <button
              type="button"
              onClick={() => jumpToSlide(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Proyek sebelumnya"
              className="tap-target inline-flex items-center justify-center rounded-[2px] px-2.5 font-mono text-xs text-muted transition-colors hover:text-ink disabled:opacity-35"
            >
              Prev
            </button>
            {projects.map((project, idx) => (
              <button
                key={project.id}
                type="button"
                onClick={() => jumpToSlide(idx)}
                aria-label={`Lompat ke proyek ${project.title}`}
                aria-current={activeIndex === idx ? 'true' : undefined}
                className={`tap-target inline-flex items-center justify-center rounded-[2px] px-2.5 font-mono text-xs transition-colors active:scale-[0.97] ${
                  activeIndex === idx
                    ? 'bg-ink text-paper'
                    : 'text-muted hover:bg-surface hover:text-ink'
                }`}
              >
                {String(idx + 1).padStart(2, '0')}
              </button>
            ))}
            <button
              type="button"
              onClick={() => jumpToSlide(activeIndex + 1)}
              disabled={activeIndex === count - 1}
              aria-label="Proyek berikutnya"
              className="tap-target inline-flex items-center justify-center rounded-[2px] px-2.5 font-mono text-xs text-muted transition-colors hover:text-ink disabled:opacity-35"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function HorizontalWorkShowcase({
  theme,
  filteredProjects,
  activeDiscipline,
  viewMode,
  searchQuery,
  paused,
  onDisciplineChange,
  onViewModeChange,
  onSearchChange,
  onResetFilters,
  onSelectProject,
}: HorizontalWorkShowcaseProps) {
  const prefersReduced = useReducedMotion()
  const [isDesktop, setIsDesktop] = useState(
    () => (typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : false),
  )

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const sync = () => setIsDesktop(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const useHorizontal =
    isDesktop &&
    !prefersReduced &&
    viewMode === 'cerita' &&
    filteredProjects.length > 1

  return (
    <section
      id="karya"
      aria-labelledby="karya-heading"
      className="theme-surface relative bg-paper text-ink"
    >
      {/* Static atmospheric Shin-Hanga backdrop when in mobile, single-result, or HR Table mode */}
      {!useHorizontal && <KaryaPagodaBackdrop theme={theme} />}

      {/* Top Exhibition Header & Controls */}
      <div className="relative z-10 mx-auto max-w-[1220px] px-5 pt-24 pb-8 sm:px-10 sm:pt-28">
        <div className="flex flex-col gap-6 border-b border-rule pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2
              id="karya-heading"
              className="font-display text-[clamp(2.25rem,4.2vw,3.5rem)] font-bold leading-[1.06] tracking-[-0.025em] text-ink"
            >
              <MaskedLine>Lima proyek dengan</MaskedLine>
              <MaskedLine delay={0.08}>demo langsung &amp; kode terbuka.</MaskedLine>
            </h2>
          </div>

          <div className="ink-field w-full max-w-[260px]">
            <label htmlFor="project-search" className="block text-xs text-muted">
              Cari judul atau teknologi
            </label>
            <input
              id="project-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Python, JNI, Docker..."
              className="theme-surface mt-1 block min-h-[44px] w-full border-b border-border-ui bg-transparent px-0 text-sm text-ink placeholder:text-muted focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-2">
          <div
            role="tablist"
            aria-label="Filter disiplin karya"
            className="flex flex-wrap gap-1"
          >
            {DISCIPLINES.map((tab) => {
              const isActive = activeDiscipline === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onDisciplineChange(tab.id)}
                  className={`tap-target relative px-3.5 py-2 text-sm font-medium transition-colors active:scale-[0.97] ${
                    isActive ? 'text-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  {tab.label}
                  {isActive && (
                    <motion.span
                      layoutId="discipline-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute right-2 bottom-0 left-2 h-[2px] bg-accent"
                    />
                  )}
                </button>
              )
            })}
          </div>

          <div
            role="group"
            aria-label="Mode tampilan karya"
            className="inline-flex items-center gap-5 text-xs font-medium"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'cerita'}
              onClick={() => onViewModeChange('cerita')}
              className={`tap-target inline-flex items-center border-b-2 px-1 transition-colors active:scale-[0.97] ${
                viewMode === 'cerita'
                  ? 'border-ink text-ink'
                  : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              Galeri interaktif
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'ringkas'}
              onClick={() => onViewModeChange('ringkas')}
              className={`tap-target inline-flex items-center border-b-2 px-1 transition-colors active:scale-[0.97] ${
                viewMode === 'ringkas'
                  ? 'border-ink text-ink'
                  : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              Ringkas HR
            </button>
          </div>
        </div>
      </div>

      {/* Exhibition Body */}
      <div className="relative z-10" aria-live="polite">
        <AnimatePresence mode="wait">
          {filteredProjects.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 10, filter: 'blur(2px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, filter: 'blur(2px)' }}
              transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
              className="mx-auto max-w-[1220px] px-5 pb-24 sm:px-10"
            >
              <div className="border-y border-rule py-16 text-center">
                <h3 className="font-display text-xl font-semibold text-ink">
                  Tidak ada karya yang cocok
                </h3>
                <p className="mx-auto mt-2 max-w-[44ch] text-sm text-muted">
                  Kombinasi filter disiplin dan kata kunci tidak menemukan proyek. Atur ulang filter untuk melihat seluruh studi kasus.
                </p>
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="tap-target mt-6 inline-flex items-center rounded-[2px] bg-ink px-5 text-sm font-medium text-paper hover:opacity-88 active:scale-[0.97]"
                >
                  Tampilkan semua karya
                </button>
              </div>
            </motion.div>
          ) : viewMode === 'ringkas' ? (
            <motion.div
              key={`ringkas-${activeDiscipline}-${searchQuery}`}
              initial={{ opacity: 0, y: 10, filter: 'blur(2px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, filter: 'blur(2px)' }}
              transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
              className="mx-auto max-w-[1220px] px-5 pt-4 pb-24 sm:px-10 sm:pb-28"
            >
              <div className="overflow-x-auto border-y border-rule">
                <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-rule text-xs font-medium text-muted">
                      <th className="py-4 pr-4">Proyek</th>
                      <th className="px-4 py-4">Peran</th>
                      <th className="px-4 py-4">Bukti terverifikasi</th>
                      <th className="px-4 py-4">Stack utama</th>
                      <th className="py-4 pl-4 text-right">Rincian</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule">
                    {filteredProjects.map((project) => (
                      <tr key={project.id} className="transition-colors hover:bg-surface/70">
                        <td className="py-4 pr-4">
                          <p className="font-display text-base font-bold text-ink">
                            {project.title}
                          </p>
                          <p className="text-xs text-muted">{project.disciplineLabel}</p>
                        </td>
                        <td className="px-4 py-4 text-ink">{project.role}</td>
                        <td className="px-4 py-4 text-muted">{project.verifiedProof}</td>
                        <td className="px-4 py-4 font-mono text-xs text-muted">
                          {project.stack.slice(0, 4).join(', ')}
                        </td>
                        <td className="py-4 pl-4 text-right">
                          <button
                            type="button"
                            onClick={() => onSelectProject(project)}
                            className="tap-target inline-flex items-center border-b border-ink text-xs font-medium text-ink hover:opacity-70"
                          >
                            Studi kasus
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          ) : useHorizontal ? (
            <DesktopHorizontalRunway
              key={`horiz-${activeDiscipline}-${searchQuery}`}
              theme={theme}
              projects={filteredProjects}
              paused={paused}
              onSelectProject={onSelectProject}
            />
          ) : (
            <motion.div
              key={`vert-${activeDiscipline}-${searchQuery}`}
              initial={{ opacity: 0, y: 10, filter: 'blur(2px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, filter: 'blur(2px)' }}
              transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
              className="mx-auto max-w-[1220px] divide-y divide-rule px-5 pb-24 sm:px-10"
            >
              {filteredProjects.map((project) => (
                <motion.article
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.16 }}
                  transition={{ duration: 0.48, ease: [0.23, 1, 0.32, 1] }}
                  className="grid items-center gap-8 py-12 first:pt-4 lg:grid-cols-12 lg:gap-12"
                >
                  <div className="overflow-hidden rounded-[2px] border border-rule bg-paper shadow-[0_18px_46px_rgba(10,18,34,0.12)] lg:col-span-7">
                    <ProjectInteractiveStage
                      kind={project.plateKind}
                      title={project.title}
                      paused={paused}
                    />
                  </div>
                  <div className="lg:col-span-5">
                    <h3 className="font-display text-3xl font-bold text-ink">{project.title}</h3>
                    <p className="mt-1 font-mono text-xs text-accent">
                      {project.disciplineLabel}, {project.year}
                    </p>
                    <p className="mt-4 text-sm leading-[1.7] text-muted">
                      {project.subtitle}. {project.summary}
                    </p>
                    <p className="mt-4 font-mono text-[11px] text-muted">
                      {project.stack.join(', ')}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center gap-5">
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="tap-target inline-flex items-center rounded-[2px] bg-ink px-5 text-sm font-medium text-paper active:scale-[0.97]"
                      >
                        Baca studi kasus
                      </button>
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="tap-target inline-flex items-center border-b border-ink/45 text-sm font-medium text-ink"
                      >
                        Sumber GitHub
                      </a>
                    </div>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
