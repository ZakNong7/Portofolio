import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PROFILE } from '../data/portfolio'
import { HankoStamp } from './HankoStamp'
import { AmbientAudio } from './AmbientAudio'

interface HeaderProps {
  theme: 'light' | 'dark'
  onDarkSection: boolean
  onToggleTheme: () => void
}

const NAV_ITEMS = [
  { href: '#kontribusi', label: 'Kontribusi' },
  { href: '#karya', label: 'Karya' },
  { href: '#profil', label: 'Profil' },
  { href: '#arsip', label: 'Arsip' },
  { href: '#kontak', label: 'Kontak' },
]

export function Header({ theme, onDarkSection, onToggleTheme }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let lastY = window.scrollY
    function onScroll() {
      const y = window.scrollY
      if (y < 64 || menuOpen) {
        setHidden(false)
      } else if (y > lastY + 8) {
        setHidden(true)
      } else if (y < lastY - 6) {
        setHidden(false)
      }
      lastY = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [menuOpen])

  useEffect(() => {
    if (!menuOpen) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  const textTone = onDarkSection ? 'text-[#f5f1e9]' : 'text-[#0e1726]'
  const inkHaloClass = onDarkSection ? 'header-ink-night' : 'header-ink-day'
  const topScrim = onDarkSection
    ? 'linear-gradient(180deg, rgba(10, 18, 34, 0.72) 0%, rgba(10, 18, 34, 0.30) 54%, rgba(10, 18, 34, 0) 100%)'
    : 'linear-gradient(180deg, rgba(244, 239, 230, 0.95) 0%, rgba(244, 239, 230, 0.68) 48%, rgba(244, 239, 230, 0) 100%)'

  return (
    <header
      onFocus={() => setHidden(false)}
      className="fixed top-0 right-0 left-0 z-40 bg-transparent transition-transform duration-300 ease-out"
      style={{ transform: hidden && !menuOpen ? 'translateY(-105%)' : 'translateY(0%)' }}
    >
      {/* Boxless atmospheric sky-edge feather so transparent nav stays crisp in Day & Night */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-24 transition-opacity duration-500"
        style={{ background: topScrim }}
      />

      <div
        className={`theme-text ${inkHaloClass} mx-auto flex max-w-[1220px] items-center justify-between gap-3 px-5 py-3.5 sm:px-10 ${textTone}`}
      >
        <a
          href="#atas"
          className="tap-target inline-flex min-w-0 items-center gap-2.5 text-current transition-opacity hover:opacity-75 sm:gap-3"
        >
          <HankoStamp size="sm" tone={onDarkSection ? 'light' : 'dark'} />
          <span className="truncate font-display text-base font-semibold tracking-[-0.01em] sm:hidden">
            Zakky
          </span>
          <span className="hidden font-display text-[15px] font-semibold tracking-[0.01em] whitespace-nowrap sm:inline">
            {PROFILE.shortName}
          </span>
        </a>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="nav-link tap-target inline-flex items-center px-3.5 text-[13px] font-semibold text-current opacity-95 transition-opacity hover:opacity-100"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <AmbientAudio theme={theme} />

          <span aria-hidden="true" className="hidden h-3 w-px bg-current opacity-25 sm:inline-block" />

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'Ganti ke tema Tinta Malam' : 'Ganti ke tema Kertas Siang'}
            aria-pressed={theme === 'dark'}
            className="tap-target inline-flex items-center gap-2 whitespace-nowrap px-2.5 text-xs font-medium text-current transition-opacity hover:opacity-75 active:scale-[0.97]"
          >
            <span aria-hidden="true" className="relative flex h-4 w-4 items-center justify-center overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                {theme === 'light' ? (
                  <motion.svg
                    key="moon"
                    viewBox="0 0 16 16"
                    width="14"
                    height="14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ rotate: -40, opacity: 0, scale: 0.9 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: 40, opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                  >
                    <path d="M13.2 10.1A5.5 5.5 0 0 1 5.9 2.8a5.5 5.5 0 1 0 7.3 7.3Z" />
                  </motion.svg>
                ) : (
                  <motion.svg
                    key="sun"
                    viewBox="0 0 16 16"
                    width="14"
                    height="14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ rotate: 40, opacity: 0, scale: 0.9 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: -40, opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                  >
                    <circle cx="8" cy="8" r="2.8" />
                    <path d="M8 1.8v1.4M8 12.8v1.4M1.8 8h1.4M12.8 8h1.4M3.6 3.6l1 1M11.4 11.4l1 1M12.4 3.6l-1 1M4.6 11.4l-1 1" />
                  </motion.svg>
                )}
              </AnimatePresence>
            </span>
            <span className="sm:hidden">{theme === 'light' ? 'Malam' : 'Siang'}</span>
            <span className="hidden sm:inline">{theme === 'light' ? 'Malam' : 'Siang'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            className="tap-target inline-flex items-center whitespace-nowrap px-2.5 text-xs font-medium text-current transition-opacity hover:opacity-75 md:hidden"
          >
            {menuOpen ? 'Tutup' : 'Menu'}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-nav"
            aria-label="Navigasi seluler"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-y border-rule bg-paper md:hidden"
          >
            <div className="mx-auto flex max-w-[1220px] flex-col px-5 py-3 sm:px-10">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="tap-target flex items-center border-b border-rule text-base font-medium text-ink last:border-b-0 hover:text-accent"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
