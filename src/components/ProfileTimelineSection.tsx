import { useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { JOURNEY_TIMELINE, PROFILE, SKILL_GROUPS } from '../data/portfolio'
import { MaskedLine } from './MaskedText'
import { KyotoGardenBackdrop } from './SectionScenery'
import { Magnetic } from './Magnetic'
import { KakejikuScrollUnroll } from './ChapterMotion'

const BASE = import.meta.env.BASE_URL

interface ProfileTimelineSectionProps {
  theme: 'light' | 'dark'
  paused: boolean
  onOpenProject: (projectId: string) => void
  onOpenCv: () => void
}

export function ProfileTimelineSection({
  theme,
  paused,
  onOpenProject,
  onOpenCv,
}: ProfileTimelineSectionProps) {
  const prefersReduced = useReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const timelineRef = useRef<HTMLOListElement>(null)

  const [activeSkill, setActiveSkill] = useState<{
    name: string
    proof: string
    projectId?: string
  }>({
    name: 'Pilih teknologi',
    proof: 'Arahkan kursor atau klik tag di bawah untuk membuka studi kasus bukti kodenya.',
  })

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 0.76', 'end 0.56'],
  })
  const inkLineScale = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
  })

  return (
    <section
      ref={sectionRef}
      id="profil"
      aria-labelledby="profil-heading"
      className="theme-surface relative overflow-hidden bg-surface text-ink"
    >
      <KyotoGardenBackdrop theme={theme} paused={paused} containerRef={sectionRef} />

      <span
        aria-hidden="true"
        style={{ opacity: 0.18 }}
        className="tate-gaki pointer-events-none absolute top-16 left-6 z-10 hidden font-display text-xl font-semibold text-ink xl:block"
      >
        経歴
      </span>

      <div className="relative z-10 mx-auto max-w-[1220px] px-5 py-24 sm:px-10 sm:py-32">
        <div className="grid items-end gap-10 border-b border-rule pb-12 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-8">
            <h2
              id="profil-heading"
              className="font-display text-[clamp(2.2rem,4vw,3.35rem)] font-bold leading-[1.08] tracking-[-0.025em] text-ink"
            >
              <MaskedLine>Profil, perjalanan,</MaskedLine>
              <MaskedLine delay={0.08}>dan matriks keahlian.</MaskedLine>
            </h2>
            <p className="mt-3 font-mono text-xs text-accent">{PROFILE.roleHeadline}</p>
            <p className="mt-4 max-w-[58ch] text-base leading-[1.7] text-muted">
              {PROFILE.education}. Fokus utama pada sistem web yang aman di server, pemrosesan native Android C++, dan validasi data yang dapat direplikasi.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Magnetic>
                <button
                  type="button"
                  onClick={onOpenCv}
                  className="tap-target inline-flex items-center rounded-[2px] bg-ink px-5 text-sm font-medium text-paper transition-opacity hover:opacity-88 active:scale-[0.97]"
                >
                  Ringkasan CV / Cetak PDF
                </button>
              </Magnetic>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="tap-target inline-flex items-center border-b border-ink/45 text-sm font-medium text-ink transition-opacity hover:opacity-70"
              >
                LinkedIn
              </a>
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="tap-target inline-flex items-center border-b border-ink/45 text-sm font-medium text-ink transition-opacity hover:opacity-70"
              >
                GitHub {PROFILE.handle}
              </a>
            </div>
          </div>

          {/* Authentic hanging Kakejiku silk scroll unrolling with weighted wooden dowel bar */}
          <figure className="lg:col-span-4 lg:justify-self-end">
            <KakejikuScrollUnroll
              isDark={theme === 'dark'}
              caption={
                <figcaption className="mt-2 flex items-center justify-between gap-2 px-0.5 font-mono text-[10px] text-muted">
                  <span>{PROFILE.shortName}</span>
                  <span>Bandung Barat</span>
                </figcaption>
              }
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-[1px] bg-surface">
                <img
                  src={`${BASE}portrait-zakky.webp`}
                  alt="Potret Ahmad Zakky Nurfauzan"
                  width={800}
                  height={1000}
                  loading="lazy"
                  className={`h-full w-full object-cover object-top transition-all duration-500 ${
                    theme === 'dark' ? 'brightness-[0.9] contrast-[1.04]' : ''
                  }`}
                />
              </div>
            </KakejikuScrollUnroll>
          </figure>
        </div>

        <div className="mt-14 grid gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Verified Academic & Engineering Journey Timeline with scroll-drawn ink rail */}
          <div className="lg:col-span-6">
            <h3 className="font-display text-xl font-semibold text-ink">
              Jejak pendidikan dan perkembangan karya
            </h3>
            <ol ref={timelineRef} className="relative mt-6 space-y-8 pl-7">
              {/* Quiet base track */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2 bottom-2 left-0 w-px bg-rule"
              />
              {/* Scroll-drawn vermilion ink line */}
              <motion.span
                aria-hidden="true"
                style={prefersReduced ? undefined : { scaleY: inkLineScale }}
                className="pointer-events-none absolute top-2 bottom-2 left-0 w-[2px] -translate-x-[0.5px] origin-top bg-accent will-change-transform"
              />

              {JOURNEY_TIMELINE.map((step, idx) => {
                const isLinkedToSkill = Boolean(
                  activeSkill.projectId && step.projectIds.includes(activeSkill.projectId),
                )
                const hasSkillFocus = Boolean(activeSkill.projectId)
                return (
                  <motion.li
                    key={step.title}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.46, delay: idx * 0.06, ease: [0.23, 1, 0.32, 1] }}
                    className={`relative rounded-[2px] transition-all duration-300 ${
                      isLinkedToSkill
                        ? 'translate-x-1.5 opacity-100'
                        : hasSkillFocus
                          ? 'opacity-58'
                          : 'opacity-100'
                    }`}
                  >
                    {/* Glowing vermilion node pulse when linked to hovered/focused skill */}
                    {isLinkedToSkill && !prefersReduced && (
                      <motion.span
                        aria-hidden="true"
                        initial={{ scale: 0.9, opacity: 0.75 }}
                        animate={{ scale: 2.4, opacity: 0 }}
                        transition={{ duration: 1.15, repeat: Infinity, ease: 'easeOut' }}
                        className="pointer-events-none absolute top-1.5 -left-[33px] h-2.5 w-2.5 rounded-full bg-accent"
                      />
                    )}
                    <motion.span
                      aria-hidden="true"
                      animate={{
                        scale: isLinkedToSkill ? 1.45 : 1,
                        backgroundColor: isLinkedToSkill ? 'var(--accent)' : 'var(--bg-surface)',
                      }}
                      transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                      className="absolute top-1.5 -left-[33px] h-2.5 w-2.5 rounded-full border-2 border-accent"
                    />
                    <p className="font-mono text-xs text-accent">
                      {step.period}
                      {isLinkedToSkill ? ' [terkait keahlian]' : ''}
                    </p>
                    <h4 className="mt-1 font-display text-lg font-bold text-ink">{step.title}</h4>
                    <p className="text-xs font-medium text-muted">{step.context}</p>
                    <p className="mt-2 text-sm leading-[1.68] text-muted">{step.detail}</p>
                    {step.projectIds.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-3">
                        {step.projectIds.map((pid) => (
                          <button
                            key={pid}
                            type="button"
                            onClick={() => onOpenProject(pid)}
                            className={`tap-target inline-flex items-center border-b font-mono text-xs transition-colors active:scale-[0.97] ${
                              activeSkill.projectId === pid
                                ? 'border-accent font-semibold text-accent'
                                : 'border-border-ui text-ink hover:border-accent hover:text-accent'
                            }`}
                          >
                            Buka {pid}
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.li>
                )
              })}
            </ol>
          </div>

          {/* Interactive Skill Matrix linked 1:1 to Verified Proof */}
          <div className="lg:col-span-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-xl font-semibold text-ink">
                Matriks teknologi terverifikasi
              </h3>
              <span className="font-mono text-[11px] text-muted">
                Setiap tag terhubung ke repo asli
              </span>
            </div>

            {/* Blur-morphing live proof strip */}
            <div className="mt-4 min-h-[52px] overflow-hidden border-y border-rule py-2.5 font-mono text-xs">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSkill.name}
                  initial={{ opacity: 0, y: 4, filter: 'blur(2px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -4, filter: 'blur(2px)' }}
                  transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                  className="flex flex-wrap items-baseline justify-between gap-2"
                >
                  <span className="text-accent">
                    <strong className="font-semibold text-ink">{activeSkill.name}:</strong>{' '}
                    {activeSkill.proof}
                  </span>
                  {activeSkill.projectId && (
                    <span className="text-[11px] text-muted">
                      Klik untuk buka {activeSkill.projectId}
                    </span>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {SKILL_GROUPS.map((group, groupIdx) => (
                <motion.div
                  key={group.category}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.42, delay: groupIdx * 0.06, ease: [0.23, 1, 0.32, 1] }}
                  className="space-y-3"
                >
                  <h4 className="text-xs font-semibold text-ink">{group.category}</h4>
                  <div className="flex flex-wrap gap-2">
                    {group.skills.map((skill) => {
                      const isCurrent = activeSkill.name === skill.name
                      return (
                        <button
                          key={skill.name}
                          type="button"
                          onMouseEnter={() =>
                            setActiveSkill({
                              name: skill.name,
                              proof: skill.proof,
                              projectId: skill.projectId,
                            })
                          }
                          onFocus={() =>
                            setActiveSkill({
                              name: skill.name,
                              proof: skill.proof,
                              projectId: skill.projectId,
                            })
                          }
                          onClick={() => onOpenProject(skill.projectId)}
                          className={`tap-target relative inline-flex items-center overflow-hidden rounded-[2px] border px-3 text-xs font-medium transition-colors active:scale-[0.97] ${
                            isCurrent
                              ? 'border-accent text-accent-ink'
                              : 'border-rule bg-paper/90 text-ink hover:border-accent hover:text-accent'
                          }`}
                        >
                          {isCurrent && (
                            <motion.span
                              layoutId="active-skill-lacquer"
                              aria-hidden="true"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className="absolute inset-0 bg-accent"
                            />
                          )}
                          <span className="relative z-10">{skill.name}</span>
                        </button>
                      )
                    })}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
