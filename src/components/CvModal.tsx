import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ARCHIVE_ENTRIES, PROFILE, PROJECTS, SKILL_GROUPS } from '../data/portfolio'

const BASE = import.meta.env.BASE_URL

interface CvModalProps {
  open: boolean
  onClose: () => void
}

// Print-ready A4 Executive CV sheet populated strictly from verified @ZakNong7 GitHub facts.
export function CvModal({ open, onClose }: CvModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    requestAnimationFrame(() => closeRef.current?.focus())

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div className="cv-print-root fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
            className="no-print absolute inset-0"
            style={{ backgroundColor: 'var(--backdrop)' }}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cv-sheet-title"
            data-lenis-prevent
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="cv-sheet relative z-10 flex max-h-[90svh] w-full max-w-[820px] flex-col overflow-hidden rounded-[2px] border border-border-ui bg-[#fbf9f5] text-[#141e30] shadow-2xl"
          >
            <div className="no-print flex items-center justify-between gap-4 border-b border-[#141e30]/15 bg-[#f4efe6] px-5 py-3.5 sm:px-8">
              <span className="font-mono text-xs font-medium text-[#405066]">
                Ringkasan CV Siap Cetak (A4 / PDF)
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="tap-target inline-flex items-center rounded-[2px] bg-[#141e30] px-4 text-xs font-medium text-[#f4efe6] transition-opacity hover:opacity-88"
                >
                  Cetak / Simpan PDF
                </button>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={onClose}
                  className="tap-target inline-flex items-center border-b border-[#141e30] px-2 text-xs font-medium text-[#141e30] hover:opacity-70"
                >
                  Tutup
                </button>
              </div>
            </div>

            <div className="overflow-y-auto px-6 py-7 sm:px-10 sm:py-9">
              <header className="flex flex-col gap-4 border-b border-[#141e30]/20 pb-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 id="cv-sheet-title" className="font-display text-3xl font-bold text-[#141e30]">
                    {PROFILE.fullName}
                  </h2>
                  <p className="mt-0.5 font-mono text-xs font-medium text-[#a62624]">
                    {PROFILE.roleHeadline}
                  </p>
                  <p className="mt-1 text-sm text-[#405066]">{PROFILE.education}</p>
                  <p className="mt-2 font-mono text-[11px] leading-relaxed text-[#141e30]">
                    {PROFILE.location} | {PROFILE.email}
                    <br />
                    GitHub: {PROFILE.githubUrl} | LinkedIn: {PROFILE.linkedinUrl}
                  </p>
                </div>
                <img
                  src={`${BASE}portrait-zakky.webp`}
                  alt="Potret Ahmad Zakky Nurfauzan"
                  width={800}
                  height={1000}
                  className="h-[96px] w-[77px] shrink-0 rounded-[2px] border border-[#141e30]/20 object-cover object-top"
                />
              </header>

              <section className="mt-5">
                <h3 className="font-display text-base font-bold text-[#141e30]">Ringkasan</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#28384e]">
                  Pengembang perangkat lunak dari Bandung Barat dengan rekam kode publik di GitHub ({PROFILE.handle}, 19 repositori publik). Berpengalaman membangun aplikasi web full-stack dengan RBAC backend, pemutar audio Android berbasis decoder native C++ (libFLAC JNI/NDK), serta evaluasi statistik deret waktu tanpa kebocoran data.
                </p>
              </section>

              <section className="mt-6">
                <h3 className="font-display text-base font-bold text-[#141e30]">
                  Proyek Utama Terverifikasi
                </h3>
                <div className="mt-3 space-y-4">
                  {PROJECTS.map((p) => (
                    <div key={p.id} className="border-b border-[#141e30]/10 pb-3.5 last:border-b-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="font-semibold text-[#141e30]">
                          {p.title} ({p.role})
                        </h4>
                        <span className="font-mono text-xs text-[#405066]">{p.year}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#405066]">{p.subtitle}</p>
                      <p className="mt-1 text-xs leading-relaxed text-[#28384e]">{p.summary}</p>
                      <p className="mt-1 font-mono text-[11px] text-[#405066]">
                        Stack: {p.stack.join(', ')} | Bukti: {p.verifiedProof}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="mt-5">
                <h3 className="font-display text-base font-bold text-[#141e30]">
                  Keahlian Teknis
                </h3>
                <div className="mt-2 grid gap-2 text-xs sm:grid-cols-2">
                  {SKILL_GROUPS.map((g) => (
                    <p key={g.category} className="text-[#28384e]">
                      <strong className="text-[#141e30]">{g.category}:</strong>{' '}
                      {g.skills.map((s) => s.name).join(', ')}
                    </p>
                  ))}
                </div>
              </section>

              <section className="mt-5 border-t border-[#141e30]/15 pt-4 text-xs text-[#405066]">
                <strong className="text-[#141e30]">Arsip publik lain:</strong>{' '}
                {ARCHIVE_ENTRIES.map((a) => `${a.name} (${a.stack})`).join(', ')}.
              </section>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
