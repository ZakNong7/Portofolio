import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { ProjectItem } from '../data/portfolio'
import { ProjectInteractiveStage } from './ProjectInteractiveStage'

interface CaseStudyDrawerProps {
  project: ProjectItem | null
  paused?: boolean
  onClose: () => void
  onSelectNeighbor: (direction: 'prev' | 'next') => void
}

export function CaseStudyDrawer({
  project,
  paused = false,
  onClose,
  onSelectNeighbor,
}: CaseStudyDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const [activeNodeIndex, setActiveNodeIndex] = useState(0)

  useEffect(() => {
    setActiveNodeIndex(0)
    if (dialogRef.current) {
      dialogRef.current.scrollTop = 0
    }
  }, [project?.id])

  useEffect(() => {
    if (!project) return
    previousFocusRef.current = document.activeElement as HTMLElement | null
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    requestAnimationFrame(() => closeButtonRef.current?.focus())

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        )
        if (focusable.length === 0) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = originalOverflow
      window.removeEventListener('keydown', onKeyDown)
      previousFocusRef.current?.focus()
    }
  }, [project, onClose])

  const activeNode = project?.architectureNodes[activeNodeIndex] ?? null

  return (
    <AnimatePresence>
      {project && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            aria-hidden="true"
            className="absolute inset-0"
            style={{ backgroundColor: 'var(--backdrop)' }}
          />

          <motion.aside
            ref={dialogRef}
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-title"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-full w-full max-w-[740px] flex-col overflow-y-auto border-l border-rule bg-paper"
            style={{ boxShadow: 'var(--drawer-shadow)' }}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-rule bg-paper px-5 py-4 sm:px-9">
              <div className="min-w-0">
                <h2
                  id="case-study-title"
                  className="truncate font-display text-2xl font-bold text-ink"
                >
                  {project.title}
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  {project.disciplineLabel} ({project.year})
                </p>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                className="tap-target shrink-0 border-b border-ink px-2 text-sm font-medium text-ink transition-opacity hover:opacity-70 active:scale-[0.97]"
              >
                Tutup
              </button>
            </div>

            <div className="flex flex-1 flex-col gap-8 px-5 py-7 sm:px-9 sm:py-9">
              {/* Executive ledger row without heavy nested box */}
              <dl className="grid gap-5 border-b border-rule pb-6 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-muted">Peran</dt>
                  <dd className="mt-1 text-sm font-medium text-ink">{project.role}</dd>
                </div>
                <div>
                  <dt className="text-muted">Bukti terverifikasi</dt>
                  <dd className="mt-1 text-sm font-medium text-ink">{project.verifiedProof}</dd>
                </div>
              </dl>

              <p className="max-w-[64ch] text-base leading-[1.72] text-ink">
                {project.subtitle}. {project.summary}
              </p>

              {/* Live interactive engineering stage */}
              <div className="overflow-hidden rounded-[2px] border border-rule">
                <ProjectInteractiveStage
                  kind={project.plateKind}
                  title={project.title}
                  paused={paused}
                />
              </div>

              {/* Architecture Layer Explorer */}
              <div className="border-t border-rule pt-6">
                <h3 className="font-display text-lg font-semibold text-ink">
                  Lapisan arsitektur sistem
                </h3>
                <div
                  role="tablist"
                  aria-label={`Lapisan arsitektur ${project.title}`}
                  className="mt-3 flex flex-wrap gap-2"
                >
                  {project.architectureNodes.map((node, index) => {
                    const isSelected = index === activeNodeIndex
                    return (
                      <button
                        key={node.label}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setActiveNodeIndex(index)}
                        className={`tap-target inline-flex items-center rounded-[2px] border px-3 text-xs font-medium transition-colors ${
                          isSelected
                            ? 'border-ink bg-ink text-paper'
                            : 'border-rule bg-paper text-ink hover:border-ink'
                        }`}
                      >
                        {node.label}
                      </button>
                    )
                  })}
                </div>
                {activeNode && (
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={`${project.id}-${activeNodeIndex}`}
                      initial={{ opacity: 0, y: 4, filter: 'blur(2px)' }}
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, filter: 'blur(2px)' }}
                      transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                      className="mt-4 max-w-[64ch] text-sm leading-relaxed text-muted"
                    >
                      {activeNode.detail}
                    </motion.p>
                  </AnimatePresence>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="border border-rule px-2.5 py-1 font-mono text-[11px] text-muted"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <section aria-labelledby="cs-problem" className="border-t border-rule pt-6">
                <h3 id="cs-problem" className="font-display text-lg font-semibold text-ink">
                  Masalah yang dipecahkan
                </h3>
                <p className="mt-2.5 max-w-[65ch] text-sm leading-[1.7] text-muted">
                  {project.problem}
                </p>
              </section>

              <section aria-labelledby="cs-solution" className="border-t border-rule pt-6">
                <h3 id="cs-solution" className="font-display text-lg font-semibold text-ink">
                  Pendekatan teknis
                </h3>
                <ul className="mt-3 space-y-3 text-sm leading-[1.68] text-ink">
                  {project.solution.map((item) => (
                    <li key={item} className="flex gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-accent"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section aria-labelledby="cs-tradeoffs" className="border-t border-rule pt-6">
                <h3 id="cs-tradeoffs" className="font-display text-lg font-semibold text-ink">
                  Keputusan teknis dan pertimbangan
                </h3>
                <dl className="mt-3 divide-y divide-rule border-y border-rule">
                  {project.tradeoffs.map((tradeoff) => (
                    <div key={tradeoff.decision} className="py-3.5">
                      <dt className="text-sm font-semibold text-ink">{tradeoff.decision}</dt>
                      <dd className="mt-1 text-sm leading-relaxed text-muted">{tradeoff.reason}</dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section aria-labelledby="cs-role" className="border-t border-rule pt-6">
                <h3 id="cs-role" className="font-display text-lg font-semibold text-ink">
                  Bukti kontribusi terverifikasi
                </h3>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
                  {project.contribution.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>

              <section aria-labelledby="cs-limits" className="border-t border-rule pt-6">
                <h3 id="cs-limits" className="text-sm font-semibold text-ink">
                  Keterbatasan jujur
                </h3>
                <p className="mt-1.5 max-w-[65ch] text-sm leading-relaxed text-muted">
                  {project.limits}
                </p>
              </section>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-6">
                <div className="flex flex-wrap gap-3">
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="tap-target inline-flex items-center justify-center rounded-[2px] bg-ink px-5 text-sm font-medium text-paper transition-opacity hover:opacity-88 active:scale-[0.97]"
                  >
                    Buka repositori GitHub
                  </a>
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="tap-target inline-flex items-center justify-center rounded-[2px] border border-border-ui px-5 text-sm font-medium text-ink transition-colors hover:border-ink"
                    >
                      Buka demo langsung
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-4 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => onSelectNeighbor('prev')}
                    className="tap-target inline-flex items-center text-muted underline underline-offset-4 hover:text-ink"
                  >
                    Sebelumnya
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectNeighbor('next')}
                    className="tap-target inline-flex items-center text-muted underline underline-offset-4 hover:text-ink"
                  >
                    Berikutnya
                  </button>
                </div>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
