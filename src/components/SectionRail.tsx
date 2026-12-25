import { useEffect, useState } from 'react'

const SECTIONS = [
  { id: 'atas', label: 'Pembuka' },
  { id: 'kontribusi', label: 'Kontribusi' },
  { id: 'karya', label: 'Karya' },
  { id: 'profil', label: 'Profil' },
  { id: 'arsip', label: 'Arsip' },
  { id: 'kontak', label: 'Kontak' },
]

export function SectionRail({ theme }: { theme: 'light' | 'dark' }) {
  const [activeId, setActiveId] = useState('atas')

  useEffect(() => {
    function updateActive() {
      const scrollBottom = window.scrollY + window.innerHeight
      const docHeight = document.documentElement.scrollHeight

      if (scrollBottom >= docHeight - 64) {
        setActiveId('kontak')
        return
      }

      const probeY = window.scrollY + window.innerHeight * 0.36
      let current = 'atas'
      for (const { id } of SECTIONS) {
        const el = document.getElementById(id)
        if (!el) continue
        if (el.offsetTop <= probeY) {
          current = id
        }
      }
      setActiveId(current)
    }

    updateActive()
    window.addEventListener('scroll', updateActive, { passive: true })
    window.addEventListener('resize', updateActive, { passive: true })
    return () => {
      window.removeEventListener('scroll', updateActive)
      window.removeEventListener('resize', updateActive)
    }
  }, [])

  const onDarkBand = theme === 'dark' || activeId === 'kontribusi'

  return (
    <nav
      aria-label="Indikator bagian halaman"
      className="fixed top-1/2 right-4 z-40 hidden -translate-y-1/2 flex-col items-end gap-2 xl:flex"
    >
      {SECTIONS.map((section) => {
        const isActive = activeId === section.id
        return (
          <a
            key={section.id}
            href={`#${section.id}`}
            aria-current={isActive ? 'true' : undefined}
            className="group flex min-h-[32px] items-center gap-2.5 rounded-full px-2 py-1 text-xs font-semibold transition-opacity"
          >
            <span
              className={`rounded-[3px] px-2 py-0.5 text-[11px] transition-opacity ${
                isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
              } ${
                onDarkBand
                  ? 'bg-[#f6f2ea] text-[#101d38]'
                  : 'bg-[#14223d] text-[#f6f2ea]'
              }`}
            >
              {section.label}
            </span>
            <span
              aria-hidden="true"
              className={`block rounded-full transition-all duration-300 ${
                isActive
                  ? 'h-5 w-1.5 bg-accent'
                  : onDarkBand
                    ? 'h-2 w-2 bg-[#f6f2ea]/60 group-hover:bg-[#f6f2ea]'
                    : 'h-2 w-2 bg-[#182234]/45 group-hover:bg-[#182234]'
              }`}
            />
          </a>
        )
      })}
    </nav>
  )
}
