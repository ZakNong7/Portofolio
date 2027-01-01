import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import Lenis from 'lenis'
import {
  ARCHIVE_ENTRIES,
  CONTRIBUTIONS,
  HONEST_NOTE,
  PROFILE,
  PROJECTS,
  VERIFIED_COUNTS,
  type Discipline,
  type ProjectItem,
} from './data/portfolio'
import { Header } from './components/Header'
import { HankoStamp } from './components/HankoStamp'
import { SakuraFujiStage } from './components/SakuraFujiStage'
import { GlobalSakuraLayer } from './components/GlobalSakuraLayer'
import { SakuraTrailCanvas } from './components/SakuraTrailCanvas'
import { SectionRail } from './components/SectionRail'
import { HorizontalWorkShowcase } from './components/HorizontalWorkShowcase'
import { ProfileTimelineSection } from './components/ProfileTimelineSection'
import { CaseStudyDrawer } from './components/CaseStudyDrawer'
import { CvModal } from './components/CvModal'
import { ContactSection } from './components/ContactSection'
import { OpeningCurtain } from './components/OpeningCurtain'
import { ScrollRevealParagraph } from './components/ScrollRevealParagraph'
import { ScrollProgressBar, ScrollToTopRing } from './components/MotionChrome'
import { MaskedLine, ScrollTicker } from './components/MaskedText'
import { ThemeTransitionWave } from './components/ThemeTransitionWave'
import { CountUp } from './components/CountUp'
import { Magnetic } from './components/Magnetic'
import { PrecisionCursor } from './components/PrecisionCursor'
import { audioEngine } from './lib/audioEngine'
import { BambooGroveBackdrop, SumidaMistBackdrop } from './components/SectionScenery'
import {
  BambooLightSweep,
  KintsugiDivider,
  LanternLedgerRow,
  OrihonRow,
} from './components/ChapterMotion'
import { HeroTypographyStage } from './components/HeroTypographyStage'

const HERO_SEALS = [
  { kanji: '富士', caption: '静寂' },
  { kanji: '桜風', caption: '匠心' },
  { kanji: '墨刻', caption: '構築' },
] as const

const CONTRIB_KANJI = ['壱', '弐', '参', '肆'] as const

const STACK_TICKER = [
  'Python',
  'Chi-Square & KS',
  'Walk-Forward CV',
  'Kotlin',
  'C++ libFLAC',
  'JNI / Android NDK',
  'React',
  'Socket.io',
  'PostgreSQL',
  'Docker Compose',
  'Laravel',
  'LibGDX',
]

function getInitialTheme(): 'light' | 'dark' {
  if (typeof document === 'undefined') return 'light'
  const current = document.documentElement.getAttribute('data-theme')
  return current === 'dark' ? 'dark' : 'light'
}

function getInitialCurtain(): boolean {
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    return sessionStorage.getItem('zakky-intro-seen') !== '1'
  } catch {
    return true
  }
}

export default function App() {
  const prefersReduced = useReducedMotion()
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme)
  const [curtainOpen, setCurtainOpen] = useState<boolean>(getInitialCurtain)
  const [heroKey, setHeroKey] = useState(0)
  const [ambientPaused, setAmbientPaused] = useState(false)
  const [activeDiscipline, setActiveDiscipline] = useState<Discipline>('semua')
  const [viewMode, setViewMode] = useState<'cerita' | 'ringkas'>('cerita')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null)
  const [cvOpen, setCvOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [onDarkSection, setOnDarkSection] = useState(theme === 'dark')
  const [themePulse, setThemePulse] = useState(0)
  const [heroSealIdx, setHeroSealIdx] = useState(0)
  const [hoveredContribId, setHoveredContribId] = useState<string | null>(null)

  useEffect(() => {
    const ids = ['atas', 'kontribusi', 'karya', 'profil', 'arsip', 'kontak']
    function updateHeaderContrast() {
      if (theme === 'dark') {
        setOnDarkSection(true)
        return
      }
      const probeY = window.scrollY + 34
      let current = 'atas'
      for (const id of ids) {
        const el = document.getElementById(id)
        if (!el) continue
        if (el.offsetTop <= probeY) {
          current = id
        }
      }
      setOnDarkSection(current === 'kontribusi')
    }

    updateHeaderContrast()
    window.addEventListener('scroll', updateHeaderContrast, { passive: true })
    window.addEventListener('resize', updateHeaderContrast, { passive: true })
    return () => {
      window.removeEventListener('scroll', updateHeaderContrast)
      window.removeEventListener('resize', updateHeaderContrast)
    }
  }, [theme])

  const heroRef = useRef<HTMLElement>(null)
  const contributionRef = useRef<HTMLElement>(null)
  const archiveRef = useRef<HTMLElement>(null)
  const lenisRef = useRef<Lenis | null>(null)
  const { scrollYProgress: contribProgress } = useScroll({
    target: contributionRef,
    offset: ['start 0.75', 'end 0.55'],
  })
  const smoothContribLine = useSpring(contribProgress, { stiffness: 180, damping: 30 })

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const heroContentY = useTransform(heroScroll, [0, 1], [0, -76])
  const heroContentOpacity = useTransform(heroScroll, [0, 0.72], [1, 0.08])
  const scrollCueOpacity = useTransform(heroScroll, [0, 0.14], [1, 0])

  useEffect(() => {
    if (prefersReduced) return
    const lenis = new Lenis({
      duration: 1.08,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.2,
    })
    lenisRef.current = lenis

    let rafId = 0
    const raf = (time: number) => {
      lenis.raf(time)
      rafId = window.requestAnimationFrame(raf)
    }
    rafId = window.requestAnimationFrame(raf)

    return () => {
      window.cancelAnimationFrame(rafId)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [prefersReduced])

  useEffect(() => {
    const lenis = lenisRef.current
    if (!lenis) return
    if (selectedProject || curtainOpen || cvOpen) {
      lenis.stop()
    } else {
      lenis.start()
    }
  }, [selectedProject, curtainOpen, cvOpen])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem('zakky-theme', theme)
    } catch {
      // Ignore storage errors in restricted browsing contexts.
    }
  }, [theme])

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light'
      audioEngine.setTheme(next)
      audioEngine.playSfx('themeFlip')
      return next
    })
    setThemePulse((k) => k + 1)
  }, [])

  const handleCurtainDone = useCallback(() => {
    setCurtainOpen(false)
    try {
      sessionStorage.setItem('zakky-intro-seen', '1')
    } catch {
      // Ignore storage errors in restricted browsing contexts.
    }
  }, [])

  const handleReplayIntro = useCallback(() => {
    if (prefersReduced) return
    window.scrollTo({ top: 0, behavior: 'auto' })
    setHeroKey((k) => k + 1)
    setCurtainOpen(true)
  }, [prefersReduced])

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setCopied(true)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = PROFILE.email
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
    }
    window.setTimeout(() => setCopied(false), 2600)
  }, [])

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return PROJECTS.filter((project) => {
      const matchesDiscipline =
        activeDiscipline === 'semua' || project.discipline === activeDiscipline
      if (!matchesDiscipline) return false
      if (!q) return true
      const haystack = [
        project.title,
        project.subtitle,
        project.summary,
        project.disciplineLabel,
        ...project.stack,
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [activeDiscipline, searchQuery])

  const openProjectById = useCallback((projectId: string) => {
    const match = PROJECTS.find((p) => p.id === projectId)
    if (match) setSelectedProject(match)
  }, [])

  const selectNeighborProject = useCallback((direction: 'prev' | 'next') => {
    setSelectedProject((current) => {
      if (!current) return null
      const idx = PROJECTS.findIndex((p) => p.id === current.id)
      if (idx === -1) return current
      const nextIdx =
        direction === 'next'
          ? (idx + 1) % PROJECTS.length
          : (idx - 1 + PROJECTS.length) % PROJECTS.length
      return PROJECTS[nextIdx]
    })
  }, [])

  const resetFilters = useCallback(() => {
    setActiveDiscipline('semua')
    setSearchQuery('')
  }, [])

  const heroDelayBase = 0.06
  const heroReady = !curtainOpen

  return (
    <div className="theme-surface washi-grain min-h-svh bg-paper text-ink">
      <OpeningCurtain visible={curtainOpen} theme={theme} onDone={handleCurtainDone} />
      <ThemeTransitionWave pulseKey={themePulse} targetTheme={theme} />
      <PrecisionCursor />
      <GlobalSakuraLayer paused={ambientPaused} />
      <SakuraTrailCanvas paused={ambientPaused} />
      <ScrollProgressBar />
      <SectionRail theme={theme} />

      <a href="#konten-utama" className="skip-link">
        Lompat ke konten utama
      </a>

      <Header
        theme={theme}
        onDarkSection={onDarkSection}
        onToggleTheme={handleToggleTheme}
      />

      <main id="konten-utama">
        {/* HERO: Interactive Shin-Hanga WebGL Mount Fuji Diorama + Calligraphic Brush Arrival */}
        <section
          ref={heroRef}
          id="atas"
          className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden"
        >
          <SakuraFujiStage
            theme={theme}
            paused={ambientPaused}
            heroReady={heroReady}
            containerRef={heroRef}
          />

          {/* Interactive right-edge Japanese scroll colophon (click for temple bell chime & seasonal seal cycle) */}
          <motion.button
            type="button"
            onClick={() => {
              audioEngine.playSfx('bell')
              setHeroSealIdx((prev) => (prev + 1) % HERO_SEALS.length)
            }}
            aria-label="Bunyikan lonceng zen dan ganti stempel kaligrafi"
            title="Klik untuk mengganti stempel kaligrafi"
            initial={prefersReduced ? false : { opacity: 0, y: -12 }}
            animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: -12 }}
            whileHover={prefersReduced ? undefined : { scale: 1.06 }}
            whileTap={prefersReduced ? undefined : { scale: 0.94 }}
            transition={{ duration: 0.68, delay: heroDelayBase + 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="group absolute top-24 right-10 z-20 hidden flex-col items-center gap-3.5 text-ink focus-visible:outline-2 lg:flex"
          >
            <motion.span
              aria-hidden="true"
              initial={prefersReduced ? false : { scaleY: 0 }}
              animate={heroReady ? { scaleY: 1 } : { scaleY: 0 }}
              transition={{ duration: 0.68, delay: heroDelayBase + 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="h-12 w-px origin-top bg-ink/30 transition-colors group-hover:bg-accent"
            />
            <motion.span
              key={HERO_SEALS[heroSealIdx].kanji}
              initial={prefersReduced ? false : { opacity: 0, y: 6, filter: 'blur(3px)' }}
              animate={{ opacity: 0.72, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              data-paused={ambientPaused ? 'true' : 'false'}
              className="tate-gaki hero-kanji-breathe font-display text-2xl font-semibold text-ink transition-colors group-hover:text-accent"
            >
              {HERO_SEALS[heroSealIdx].kanji}
            </motion.span>
            <span className="font-mono text-[9px] tracking-[0.22em] text-accent opacity-0 transition-opacity duration-200 group-hover:opacity-95">
              {HERO_SEALS[heroSealIdx].caption}
            </span>
            <motion.div
              key={`seal-${heroSealIdx}`}
              initial={prefersReduced ? false : { rotate: -18, scale: 1.18 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 360, damping: 20 }}
              className="opacity-80 transition-opacity group-hover:opacity-100"
            >
              {heroReady && (
                <HankoStamp
                  size="sm"
                  tone={theme === 'dark' ? 'light' : 'dark'}
                  animated={!prefersReduced}
                />
              )}
            </motion.div>
          </motion.button>

          <div className="h-16 shrink-0" aria-hidden="true" />

          <motion.div
            key={heroKey}
            style={prefersReduced ? undefined : { y: heroContentY, opacity: heroContentOpacity }}
            className="relative z-10 mx-auto w-full max-w-[1220px] px-5 py-12 sm:px-10"
          >
            <div className="max-w-[590px]">
              <HeroTypographyStage
                ready={heroReady}
                theme={theme}
                paused={ambientPaused}
                roleHeadline={PROFILE.roleHeadline}
              />

              <motion.p
                initial={
                  prefersReduced ? false : { opacity: 0, y: 12, filter: 'blur(4px)' }
                }
                animate={
                  heroReady
                    ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                    : { opacity: 0, y: 12, filter: 'blur(4px)' }
                }
                transition={{ duration: 0.64, delay: heroDelayBase + 0.78, ease: [0.22, 1, 0.36, 1] }}
                className="theme-text mt-4 max-w-[46ch] text-[clamp(1.02rem,1.5vw,1.16rem)] leading-[1.72] text-[var(--hero-muted)]"
              >
                Membangun aplikasi web dengan kontrol akses tegas, pemutar audio Android berbasis decoder native C++, dan evaluasi dataset yang tahan uji. Setiap studi kasus tertaut langsung ke kode publik di GitHub {PROFILE.handle}.
              </motion.p>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 12, scale: 0.97 }}
                animate={
                  heroReady
                    ? { opacity: 1, y: 0, scale: 1 }
                    : { opacity: 0, y: 12, scale: 0.97 }
                }
                transition={{ duration: 0.56, delay: heroDelayBase + 0.84, ease: [0.22, 1, 0.36, 1] }}
                className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2"
              >
                <Magnetic>
                  <a
                    href="#karya"
                    className="theme-surface tap-target inline-flex items-center rounded-[2px] bg-ink px-6 text-sm font-medium text-paper hover:opacity-88 active:scale-[0.97]"
                  >
                    Eksplorasi karya &amp; demo
                  </a>
                </Magnetic>
                <button
                  type="button"
                  onClick={() => setCvOpen(true)}
                  className="theme-text tap-target inline-flex items-center border-b border-ink/50 text-sm font-medium text-ink transition-opacity hover:opacity-70"
                >
                  Ringkasan CV (PDF)
                </button>
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="theme-text tap-target inline-flex items-center border-b border-ink/35 text-sm font-medium text-ink transition-opacity hover:opacity-70"
                >
                  LinkedIn
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="theme-text tap-target inline-flex items-center border-b border-ink/35 text-sm font-medium text-ink transition-opacity hover:opacity-70"
                >
                  {copied ? 'Email tersalin' : 'Salin email'}
                </button>
              </motion.div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={heroReady ? { opacity: 1 } : { opacity: 0 }}
                transition={{ duration: 0.45, delay: heroDelayBase + 0.46 }}
                className="theme-text mt-4 text-xs text-[var(--hero-muted)]"
                aria-live="polite"
              >
                {copied
                  ? `${PROFILE.email} sudah disalin ke clipboard.`
                  : PROFILE.availability}
              </motion.p>
            </div>
          </motion.div>

          {/* Quiet architectural telemetry footer over dark mist feather + living scroll cue */}
          <div className="relative z-10 mx-auto flex w-full max-w-[1220px] items-end justify-between gap-4 px-5 pb-5 text-xs text-[#e3ebf5] sm:px-10">
            <div className="flex flex-col gap-0.5">
              <span className="font-mono text-[11px] opacity-90">
                D4 Teknik Informatika ULBI, Bandung Barat
              </span>
              <span className="hidden font-mono text-[10px] opacity-65 sm:inline">
                Klik langit atau danau untuk hembusan sakura
              </span>
            </div>

            <motion.a
              href="#kontribusi"
              style={prefersReduced ? undefined : { opacity: scrollCueOpacity }}
              className="hidden flex-col items-center gap-2 pb-1 text-[11px] font-medium tracking-[0.14em] text-[#f4efe6]/80 transition-opacity hover:text-[#f4efe6] md:inline-flex"
            >
              <span>Gulir</span>
              <span
                aria-hidden="true"
                className="relative h-9 w-px overflow-hidden bg-white/25"
              >
                <span
                  data-paused={ambientPaused ? 'true' : 'false'}
                  className="scroll-bead absolute top-0 left-0 h-3.5 w-full bg-[#ef8a82]"
                />
              </span>
            </motion.a>

            <button
              type="button"
              onClick={() => setAmbientPaused((prev) => !prev)}
              aria-pressed={ambientPaused}
              className="tap-target inline-flex items-center border-b border-white/35 text-xs font-medium text-[#f4efe6] transition-opacity hover:opacity-75"
            >
              {ambientPaused ? 'Putar gerak' : 'Jeda gerak'}
            </button>
          </div>
        </section>

        {/* KONTRIBUSI: Nocturnal Arashiyama Bamboo Grove Print + Diagonal Light Sweep + Orihon Rows */}
        <section
          ref={contributionRef}
          id="kontribusi"
          aria-labelledby="kontribusi-heading"
          className="relative flex min-h-[min(100svh,880px)] items-center overflow-hidden bg-band text-band-ink"
        >
          <BambooGroveBackdrop paused={ambientPaused} containerRef={contributionRef} />
          <BambooLightSweep containerRef={contributionRef} />
          <span
            aria-hidden="true"
            style={{ opacity: 0.22 }}
            className="tate-gaki pointer-events-none absolute top-16 left-6 z-10 hidden font-display text-xl font-semibold text-[#f5f1e9] xl:block"
          >
            竹林
          </span>

          <div className="relative z-10 mx-auto w-full max-w-[1220px] px-5 py-24 sm:px-10 sm:py-32">
            <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-4">
                <div className="lg:sticky lg:top-28">
                  <h2
                    id="kontribusi-heading"
                    className="font-display text-[clamp(2.1rem,3.6vw,3rem)] font-bold leading-[1.1] tracking-[-0.025em] text-band-ink"
                  >
                    <MaskedLine>Di mana saya</MaskedLine>
                    <MaskedLine delay={0.07}>bisa langsung</MaskedLine>
                    <MaskedLine delay={0.14}>membantu tim.</MaskedLine>
                  </h2>

                  <div className="mt-8 hidden items-center gap-4 lg:flex">
                    <div className="relative h-24 w-px overflow-hidden bg-band-rule">
                      <motion.div
                        aria-hidden="true"
                        style={{ scaleY: smoothContribLine }}
                        className="h-full w-full origin-top bg-band-accent"
                      />
                    </div>
                    <p className="max-w-[23ch] text-xs leading-relaxed text-band-muted">
                      Cara kerja yang bisa diverifikasi langsung melalui riwayat commit dan dokumentasi repositori.
                    </p>
                  </div>

                  <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-band-rule pt-6 lg:max-w-[270px] lg:grid-cols-1 lg:gap-5">
                    {VERIFIED_COUNTS.map((item) => (
                      <div key={item.label} className="lg:flex lg:items-baseline lg:justify-between lg:gap-3">
                        <dd className="font-display text-3xl font-bold text-band-ink">
                          <CountUp value={item.value} />
                        </dd>
                        <dt className="text-xs text-band-muted">{item.label}</dt>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>

              <div className="lg:col-span-8">
                <ScrollRevealParagraph
                  text="Saya tidak menaruh daftar jargon atau klaim performa kosong di portofolio. Ketika masuk ke sebuah tim, saya memeriksa alur data lebih dulu, menulis otorisasi yang tegas di server, memisahkan antarmuka dari proses berat, dan memastikan rekan lain bisa menjalankan proyek tanpa menebak."
                  className="font-display text-[clamp(1.45rem,2.5vw,2.15rem)] font-medium leading-[1.46] tracking-[-0.015em] text-band-ink"
                />

                <ul
                  onMouseLeave={() => setHoveredContribId(null)}
                  className="mt-16 divide-y divide-band-rule border-t border-b border-band-rule"
                >
                  {CONTRIBUTIONS.map((item, idx) => {
                    const isActiveRow = hoveredContribId === item.id
                    return (
                      <OrihonRow
                        key={item.id}
                        index={idx}
                        className="ink-row ink-row-band group relative grid gap-3 py-7 pl-4 transition-colors sm:grid-cols-12 sm:items-baseline sm:gap-6 sm:pl-5"
                      >
                        {isActiveRow && (
                          <motion.span
                            layoutId="contrib-lacquer-rail"
                            aria-hidden="true"
                            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                            className="pointer-events-none absolute top-4 bottom-4 left-0 w-[2.5px] rounded-full bg-band-accent"
                          />
                        )}
                        <div
                          onMouseEnter={() => setHoveredContribId(item.id)}
                          onFocus={() => setHoveredContribId(item.id)}
                          className="contents"
                        >
                          <h3 className="flex items-baseline gap-2.5 font-display text-lg font-semibold text-band-ink transition-transform duration-300 group-hover:translate-x-1 group-hover:text-band-accent sm:col-span-5">
                            <span
                              aria-hidden="true"
                              className={`font-display text-xs transition-opacity duration-200 ${
                                isActiveRow ? 'text-band-accent opacity-100' : 'text-band-muted opacity-45'
                              }`}
                            >
                              {CONTRIB_KANJI[idx]}
                            </span>
                            <span>{item.area}</span>
                          </h3>
                          <div className="sm:col-span-7">
                            <p className="text-sm leading-[1.7] text-band-muted">
                              {item.howIHelp}
                            </p>
                            <button
                              type="button"
                              onClick={() => openProjectById(item.projectId)}
                              className="tap-target mt-2 inline-flex items-center border-b border-band-accent/60 text-xs font-medium text-band-accent transition-colors hover:border-band-ink hover:text-band-ink active:scale-[0.97]"
                            >
                              {item.evidenceLabel}
                            </button>
                          </div>
                        </div>
                      </OrihonRow>
                    )
                  })}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <ScrollTicker items={STACK_TICKER} paused={ambientPaused} />

        {/* KARYA: Awwwards Pinned Horizontal Scroll Gallery + Panoramic Shin-Hanga + 5 Live Demos */}
        <HorizontalWorkShowcase
          theme={theme}
          filteredProjects={filteredProjects}
          activeDiscipline={activeDiscipline}
          viewMode={viewMode}
          searchQuery={searchQuery}
          paused={ambientPaused}
          onDisciplineChange={setActiveDiscipline}
          onViewModeChange={setViewMode}
          onSearchChange={setSearchQuery}
          onResetFilters={resetFilters}
          onSelectProject={setSelectedProject}
        />

        {/* PROFIL: Kyoto Zen Garden Backdrop, Scroll-Drawn Ink Timeline & Interactive Skill Matrix */}
        <ProfileTimelineSection
          theme={theme}
          paused={ambientPaused}
          onOpenProject={openProjectById}
          onOpenCv={() => setCvOpen(true)}
        />

        <KintsugiDivider />

        {/* ARSIP: Sumida Mist & Drifting Lanterns Ledger blending seamlessly into Tokyo Skyline */}
        <section
          ref={archiveRef}
          id="arsip"
          aria-labelledby="arsip-heading"
          className="theme-surface relative overflow-hidden bg-paper text-ink"
        >
          <SumidaMistBackdrop theme={theme} paused={ambientPaused} containerRef={archiveRef} />

          <div className="relative z-10 mx-auto w-full max-w-[1220px] px-5 py-24 sm:px-10 sm:py-28">
            <span
              aria-hidden="true"
              style={{ opacity: 0.18 }}
              className="tate-gaki pointer-events-none absolute top-16 left-6 hidden font-display text-xl font-semibold text-ink xl:block"
            >
              目録
            </span>
            <div className="grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <h2
                  id="arsip-heading"
                  className="font-display text-[clamp(2rem,3.4vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.02em] text-ink"
                >
                  <MaskedLine>Arsip eksperimen</MaskedLine>
                  <MaskedLine delay={0.08}>dan catatan atribusi.</MaskedLine>
                </h2>
                <p className="mt-4 max-w-[34ch] text-sm leading-[1.7] text-muted">
                  Repositori pembelajaran dan eksperimen publik lain yang tetap terbuka di GitHub.
                </p>
                <p className="mt-3 font-mono text-[11px] text-accent/85">
                  Klik ruang kosong untuk melepas lentera Sumida.
                </p>
              </div>

              <div className="lg:col-span-8">
                <ul className="divide-y divide-rule border-t border-b border-rule">
                  {ARCHIVE_ENTRIES.map((entry, idx) => (
                    <LanternLedgerRow
                      key={entry.name}
                      index={idx}
                      className="ink-row group flex flex-col justify-between gap-2 py-5 transition-transform duration-200 sm:flex-row sm:items-center sm:gap-6 sm:hover:translate-x-1"
                    >
                      <div className="flex min-w-0 items-baseline gap-4">
                        <span className="shrink-0 font-mono text-xs text-muted transition-colors group-hover:text-accent">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-display text-lg font-semibold text-ink transition-colors group-hover:text-accent">
                            {entry.name}
                          </h3>
                          <p className="mt-0.5 text-sm text-muted">
                            {entry.note} ({entry.stack})
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-5 pl-8 text-sm font-medium sm:pl-0">
                        {entry.liveUrl && (
                          <a
                            href={entry.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="tap-target inline-flex items-center text-accent underline underline-offset-4 hover:text-ink"
                          >
                            Demo langsung
                          </a>
                        )}
                        <a
                          href={entry.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="tap-target inline-flex items-center text-ink underline underline-offset-4 hover:text-accent"
                        >
                          GitHub
                        </a>
                      </div>
                    </LanternLedgerRow>
                  ))}
                </ul>

                <div className="mt-10 border-t border-rule pt-6">
                  <p className="text-sm font-semibold text-ink">
                    Catatan atribusi jujur: repositori {HONEST_NOTE.repoName}
                  </p>
                  <p className="mt-1.5 max-w-[66ch] text-sm leading-relaxed text-muted">
                    {HONEST_NOTE.text}
                  </p>
                  <a
                    href={HONEST_NOTE.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="tap-target mt-2 inline-flex items-center text-sm font-medium text-ink underline underline-offset-4 transition-colors hover:text-accent"
                  >
                    Periksa riwayat commit {HONEST_NOTE.repoName}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <KintsugiDivider tone="dark" />

      <ContactSection
        theme={theme}
        copied={copied}
        paused={ambientPaused}
        onCopyEmail={handleCopyEmail}
        onReplayIntro={handleReplayIntro}
        onOpenCv={() => setCvOpen(true)}
      />

      <ScrollToTopRing />

      <CaseStudyDrawer
        project={selectedProject}
        paused={ambientPaused}
        onClose={() => setSelectedProject(null)}
        onSelectNeighbor={selectNeighborProject}
      />

      <CvModal open={cvOpen} onClose={() => setCvOpen(false)} />
    </div>
  )
}
