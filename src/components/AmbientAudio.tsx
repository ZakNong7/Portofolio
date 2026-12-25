import { useEffect, useState } from 'react'
import { audioEngine, type AudioState, type ThemeMode } from '../lib/audioEngine'

interface AmbientAudioProps {
  theme: ThemeMode
}

export function AmbientAudio({ theme }: AmbientAudioProps) {
  const [state, setState] = useState<AudioState>('blocked')

  useEffect(() => {
    const unsub = audioEngine.subscribe(setState)
    audioEngine.setTheme(theme)

    // Try immediate start; browsers that block autoplay unlock on first pointer/key gesture.
    audioEngine.start()

    const unlock = () => {
      if (audioEngine.getState() === 'blocked') {
        audioEngine.start()
      }
    }

    window.addEventListener('pointerdown', unlock, { passive: true })
    window.addEventListener('keydown', unlock, { passive: true })
    window.addEventListener('touchend', unlock, { passive: true })

    return () => {
      unsub()
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
      window.removeEventListener('touchend', unlock)
    }
  }, [])

  useEffect(() => {
    audioEngine.setTheme(theme)
  }, [theme])

  const isPlaying = state === 'playing'
  const isBlocked = state === 'blocked'
  const isMuted = state === 'muted'

  const labelText = isPlaying
    ? theme === 'dark'
      ? 'Lofi malam'
      : 'Lofi siang'
    : isBlocked
      ? 'Nyalakan lofi'
      : 'Audio mati'

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        audioEngine.toggle()
      }}
      aria-pressed={!isMuted}
      aria-label={
        isPlaying
          ? `Matikan soundscape ${theme === 'dark' ? 'koto malam' : 'koto siang'}`
          : 'Putar soundscape akustik Jepang'
      }
      className="tap-target inline-flex items-center gap-2 whitespace-nowrap px-2.5 text-xs font-medium text-current transition-opacity hover:opacity-75 active:scale-[0.97]"
    >
      <span aria-hidden="true" className="inline-flex h-3.5 items-end gap-[2px]">
        <span
          className={`w-[1.5px] rounded-full bg-current transition-all ${
            isPlaying ? 'eq-bar-1 h-3.5' : isBlocked ? 'h-2 opacity-75' : 'h-1 opacity-40'
          }`}
        />
        <span
          className={`w-[1.5px] rounded-full bg-current transition-all ${
            isPlaying ? 'eq-bar-2 h-2.5' : isBlocked ? 'h-3 opacity-75' : 'h-1 opacity-40'
          }`}
        />
        <span
          className={`w-[1.5px] rounded-full bg-current transition-all ${
            isPlaying ? 'eq-bar-3 h-3' : isBlocked ? 'h-1.5 opacity-75' : 'h-1 opacity-40'
          }`}
        />
      </span>
      <span className="hidden sm:inline">{labelText}</span>
    </button>
  )
}
