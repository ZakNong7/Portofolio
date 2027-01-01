import { useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PROFILE } from '../data/portfolio'
import { MaskedLine } from './MaskedText'
import { TokyoNightBackdrop } from './SectionScenery'
import { HankoStamp } from './HankoStamp'
import { Magnetic } from './Magnetic'
import { audioEngine } from '../lib/audioEngine'

interface ContactSectionProps {
  theme: 'light' | 'dark'
  copied: boolean
  paused: boolean
  onCopyEmail: () => void
  onReplayIntro: () => void
  onOpenCv: () => void
}

export function ContactSection({
  theme,
  copied,
  paused,
  onCopyEmail,
  onReplayIntro,
  onOpenCv,
}: ContactSectionProps) {
  const footerRef = useRef<HTMLElement>(null)
  const [senderName, setSenderName] = useState('')
  const [roleContext, setRoleContext] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [draftReady, setDraftReady] = useState(false)

  const isDark = theme === 'dark'

  function handleDraftSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanName = senderName.trim()
    const cleanRole = roleContext.trim()
    const cleanMessage = message.trim()

    if (!cleanName || !cleanMessage) {
      setDraftReady(false)
      setError('Isi nama dan ringkasan kebutuhan terlebih dahulu sebelum membuka draf email.')
      return
    }

    setError('')
    const subject = cleanRole
      ? `Diskusi peluang ${cleanRole} dari ${cleanName}`
      : `Diskusi kolaborasi dari ${cleanName}`
    const body = `Halo Zakky,\n\nSaya ${cleanName}${cleanRole ? ` (${cleanRole})` : ''}.\n\n${cleanMessage}\n\nSalam,\n${cleanName}`
    const mailtoUrl = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`

    setDraftReady(true)
    audioEngine.playSfx('stamp')
    window.location.href = mailtoUrl
  }

  return (
    <footer
      ref={footerRef}
      id="kontak"
      className="relative flex min-h-[min(100svh,940px)] flex-col justify-between overflow-hidden"
    >
      <TokyoNightBackdrop paused={paused} theme={theme} containerRef={footerRef} />

      <span
        aria-hidden="true"
        style={{ opacity: 0.2 }}
        className={`theme-text tate-gaki pointer-events-none absolute top-20 left-6 z-10 hidden font-display text-xl font-semibold xl:block ${
          isDark ? 'text-[#f4efe6]' : 'text-[#141e30]'
        }`}
      >
        東京
      </span>

      <div className="relative z-10 mx-auto flex w-full max-w-[1220px] flex-1 flex-col justify-between px-5 pt-28 pb-7 sm:px-10 sm:pt-32">
        <div className="grid items-start gap-12 pb-32 lg:grid-cols-12 lg:gap-14 lg:pb-44">
          <div className="flex flex-col justify-between gap-9 lg:col-span-6">
            <div>
              <h2
                className={`theme-text max-w-[14ch] font-display text-[clamp(2.3rem,4.6vw,3.65rem)] font-bold leading-[1.06] tracking-[-0.025em] ${
                  isDark ? 'text-[#f4efe6]' : 'text-[#141e30]'
                }`}
              >
                <MaskedLine>Bicara langsung</MaskedLine>
                <MaskedLine delay={0.08}>soal peran atau</MaskedLine>
                <MaskedLine delay={0.16}>proyek berikutnya.</MaskedLine>
              </h2>
              <p
                className={`theme-text mt-6 max-w-[46ch] text-base leading-[1.7] ${
                  isDark ? 'text-[#d3dfee]' : 'text-[#28384e]'
                }`}
              >
                {PROFILE.availability} {PROFILE.education}. Berdomisili di {PROFILE.location}.
              </p>
              <p
                className={`theme-text mt-3 font-mono text-[11px] ${
                  isDark ? 'text-[#f4ce7e]/85' : 'text-[#a62624]/85'
                }`}
              >
                {isDark
                  ? 'Klik langit malam untuk meluncurkan kembang api hanabi.'
                  : 'Bangau kertas origami melintasi cakrawala siang Tokyo.'}
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-4">
                <Magnetic>
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className={`theme-surface tap-target inline-flex items-center rounded-[2px] px-6 text-sm font-medium hover:opacity-88 active:scale-[0.97] ${
                      isDark
                        ? 'bg-[#f4efe6] text-[#0a1222]'
                        : 'bg-[#141e30] text-[#f4efe6]'
                    }`}
                  >
                    Kirim email langsung
                  </a>
                </Magnetic>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('stamp')
                    onCopyEmail()
                  }}
                  className={`theme-text tap-target inline-flex items-center gap-2 border-b text-sm font-medium transition-opacity hover:opacity-75 ${
                    isDark
                      ? 'border-[#f4efe6]/45 text-[#f4efe6]'
                      : 'border-[#141e30]/45 text-[#141e30]'
                  }`}
                >
                  <span>{copied ? 'Email tersalin' : 'Salin alamat email'}</span>
                  <AnimatePresence>
                    {copied && (
                      <motion.span
                        key="hanko-copy-seal"
                        aria-hidden="true"
                        initial={{ scale: 2.2, rotate: -18, opacity: 0 }}
                        animate={{ scale: 1, rotate: -6, opacity: 1 }}
                        exit={{ scale: 0.7, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 460, damping: 20 }}
                        className="inline-flex h-5 w-5 items-center justify-center rounded-[2px] border border-[#b22a2a] bg-[#b22a2a] font-display text-[11px] font-bold text-[#f6f2ea] shadow-sm"
                      >
                        印
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </div>

              <p
                className={`theme-text font-mono text-xs ${
                  isDark ? 'text-[#c5d3e5]' : 'text-[#405066]'
                }`}
                aria-live="polite"
              >
                {PROFILE.email}
                {copied ? ' (sudah disalin ke clipboard)' : ''}
              </p>

              <div
                className={`theme-text flex flex-wrap items-center gap-6 pt-2 text-sm font-medium ${
                  isDark ? 'text-[#f4efe6]' : 'text-[#141e30]'
                }`}
              >
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="tap-target inline-flex items-center underline underline-offset-4 transition-opacity hover:opacity-70"
                >
                  LinkedIn
                </a>
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="tap-target inline-flex items-center underline underline-offset-4 transition-opacity hover:opacity-70"
                >
                  GitHub {PROFILE.handle}
                </a>
                <button
                  type="button"
                  onClick={onOpenCv}
                  className="tap-target inline-flex items-center underline underline-offset-4 transition-opacity hover:opacity-70"
                >
                  Cetak / Simpan CV (PDF)
                </button>
                <button
                  type="button"
                  onClick={onReplayIntro}
                  className="tap-target inline-flex items-center underline underline-offset-4 transition-opacity hover:opacity-70"
                >
                  Putar ulang pembuka
                </button>
              </div>
            </div>
          </div>

          {/* Correspondence form unveiling upward like a folded Japanese letter (tegami) */}
          <motion.div
            initial={{ opacity: 0, clipPath: 'inset(18% 0% 0% 0%)', y: 24 }}
            whileInView={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', y: 0 }}
            viewport={{ once: true, amount: 0.18 }}
            transition={{ duration: 0.88, ease: [0.22, 1, 0.36, 1] }}
            className={`lg:col-span-6 lg:border-l lg:pl-12 ${
              isDark ? 'lg:border-[#f4efe6]/18' : 'lg:border-[#141e30]/16'
            }`}
          >
            <h3
              className={`theme-text font-display text-xl font-semibold ${
                isDark ? 'text-[#f4efe6]' : 'text-[#141e30]'
              }`}
            >
              Siapkan draf email
            </h3>
            <p
              className={`theme-text mt-1.5 max-w-[46ch] text-sm leading-relaxed ${
                isDark ? 'text-[#c5d3e5]' : 'text-[#405066]'
              }`}
            >
              Situs ini statis tanpa server pengirim. Formulir di bawah membuka aplikasi email kamu dengan draf pesan yang siap dikirim.
            </p>

            <form onSubmit={handleDraftSubmit} noValidate className="mt-7 space-y-5">
              <div className="ink-field">
                <label
                  htmlFor="sender-name"
                  className={`theme-text block text-xs font-medium ${
                    isDark ? 'text-[#c5d3e5]' : 'text-[#405066]'
                  }`}
                >
                  Nama atau perusahaan
                </label>
                <input
                  id="sender-name"
                  name="senderName"
                  type="text"
                  autoComplete="name"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Contoh: Tim Rekrutmen / Nama kamu"
                  className={`theme-surface mt-1 block min-h-[44px] w-full border-b bg-transparent px-0 text-sm focus:outline-none ${
                    isDark
                      ? 'border-[#f4efe6]/35 text-[#f4efe6] placeholder:text-[#9cb1cc]'
                      : 'border-[#141e30]/35 text-[#141e30] placeholder:text-[#5b6c82]'
                  }`}
                />
              </div>

              <div className="ink-field">
                <label
                  htmlFor="role-context"
                  className={`theme-text block text-xs font-medium ${
                    isDark ? 'text-[#c5d3e5]' : 'text-[#405066]'
                  }`}
                >
                  Posisi atau topik (opsional)
                </label>
                <input
                  id="role-context"
                  name="roleContext"
                  type="text"
                  value={roleContext}
                  onChange={(e) => setRoleContext(e.target.value)}
                  placeholder="Contoh: Junior Full-Stack / Android Engineer"
                  className={`theme-surface mt-1 block min-h-[44px] w-full border-b bg-transparent px-0 text-sm focus:outline-none ${
                    isDark
                      ? 'border-[#f4efe6]/35 text-[#f4efe6] placeholder:text-[#9cb1cc]'
                      : 'border-[#141e30]/35 text-[#141e30] placeholder:text-[#5b6c82]'
                  }`}
                />
              </div>

              <div className="ink-field">
                <label
                  htmlFor="draft-message"
                  className={`theme-text block text-xs font-medium ${
                    isDark ? 'text-[#c5d3e5]' : 'text-[#405066]'
                  }`}
                >
                  Ringkasan singkat
                </label>
                <textarea
                  id="draft-message"
                  name="message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ceritakan singkat proyek atau kebutuhan timmu"
                  className={`theme-surface mt-1 block w-full resize-y border-b bg-transparent px-0 py-2 text-sm focus:outline-none ${
                    isDark
                      ? 'border-[#f4efe6]/35 text-[#f4efe6] placeholder:text-[#9cb1cc]'
                      : 'border-[#141e30]/35 text-[#141e30] placeholder:text-[#5b6c82]'
                  }`}
                />
              </div>

              <AnimatePresence mode="wait">
                {error && (
                  <motion.p
                    key="form-err"
                    role="alert"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className={`text-sm font-medium ${isDark ? 'text-[#ef8a82]' : 'text-[#a62624]'}`}
                  >
                    {error}
                  </motion.p>
                )}

                {draftReady && !error && (
                  <motion.p
                    key="form-ok"
                    role="status"
                    aria-live="polite"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className={`text-sm font-medium ${isDark ? 'text-[#f4efe6]' : 'text-[#141e30]'}`}
                  >
                    Draf email disiapkan. Bila aplikasi email tidak terbuka otomatis, gunakan tombol Salin alamat email.
                  </motion.p>
                )}
              </AnimatePresence>

              <div className="pt-1">
                <button
                  type="submit"
                  className={`theme-surface tap-target inline-flex w-full items-center justify-center rounded-[2px] px-6 text-sm font-medium hover:opacity-88 active:scale-[0.97] sm:w-auto ${
                    isDark
                      ? 'bg-[#ef8a82] text-[#0b1528]'
                      : 'bg-[#a62624] text-[#f4efe6]'
                  }`}
                >
                  Buka draf di aplikasi email
                </button>
              </div>
            </form>
          </motion.div>
        </div>

        {/* Colophon anchored cleanly over dark Sumida River water */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/18 pt-5 text-xs text-[#f4efe6]">
          <div className="flex items-center gap-3">
            <HankoStamp size="sm" tone="light" />
            <span>
              {PROFILE.fullName}, disusun dari repositori publik GitHub {PROFILE.handle}.
            </span>
          </div>
          <span className="text-[#d3dfee]">
            Seluruh peran, figur riset, dan batasan proyek ditulis apa adanya tanpa angka rekaan.
          </span>
        </div>
      </div>
    </footer>
  )
}
