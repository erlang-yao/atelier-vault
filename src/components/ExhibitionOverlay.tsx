import { useCallback, useEffect, useRef, useState } from 'react'
import type { SeedDeck, VaultItem } from '../types/vault'
import { Icon } from './Icons'

interface ExhibitionEntry {
  item: VaultItem
  deck: SeedDeck
  itemIndex: number
}

interface ExhibitionOverlayProps {
  entries: ExhibitionEntry[]
  initialIndex?: number
  onClose: () => void
  onOpenInLightbox?: (deckId: string, itemIndex: number) => void
}

/**
 * Full-Viewport Cinema Exhibition / Digital Photo Frame Mode:
 * - Slow Ken Burns push-in & smooth crossfade every 8 seconds
 * - Auto-plays Live Photo MP4 seamlessly
 * - Auto-hides controls after 2.4s of pointer stillness for distraction-free projection
 */
export function ExhibitionOverlay({
  entries,
  initialIndex = 0,
  onClose,
  onOpenInLightbox,
}: ExhibitionOverlayProps) {
  const [index, setIndex] = useState(() =>
    entries.length > 0 ? Math.max(0, Math.min(entries.length - 1, initialIndex)) : 0,
  )
  const [paused, setPaused] = useState(false)
  const [showHud, setShowHud] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const hudTimerRef = useRef<number | null>(null)

  const current = entries[index]

  const pokeHud = useCallback(() => {
    setShowHud(true)
    if (hudTimerRef.current !== null) window.clearTimeout(hudTimerRef.current)
    hudTimerRef.current = window.setTimeout(() => setShowHud(false), 2400)
  }, [])

  useEffect(() => {
    pokeHud()
    return () => {
      if (hudTimerRef.current !== null) window.clearTimeout(hudTimerRef.current)
    }
  }, [pokeHud])

  // Auto-advance timer (8 seconds per artwork)
  useEffect(() => {
    if (paused || entries.length <= 1) return
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % entries.length)
    }, 8000)
    return () => window.clearInterval(timer)
  }, [paused, entries.length])

  // Preload next artwork silently for zero-flash crossfade
  useEffect(() => {
    if (entries.length <= 1) return
    const nextEntry = entries[(index + 1) % entries.length]
    if (!nextEntry) return
    const img = new Image()
    img.src = nextEntry.item.imageUrl
  }, [index, entries])

  // Track native Fullscreen state
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFsChange)
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange)
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {})
      }
    }
  }, [])

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === ' ') {
        e.preventDefault()
        setPaused((v) => !v)
        pokeHud()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        setIndex((prev) => (prev + 1) % entries.length)
        pokeHud()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        setIndex((prev) => (prev - 1 + entries.length) % entries.length)
        pokeHud()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [entries.length, onClose, pokeHud])

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {})
    } else {
      rootRef.current?.requestFullscreen?.().catch(() => {})
    }
  }

  if (!current) return null

  return (
    <div
      ref={rootRef}
      onMouseMove={pokeHud}
      onClick={pokeHud}
      className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden bg-[#060504] text-[#F5EFE6] select-none"
    >
      {/* Dynamic Deep Ambient Aura Matching Current Artwork */}
      <div
        className="pointer-events-none absolute inset-0 transition-all duration-1000"
        style={{
          background: `radial-gradient(circle at 50% 48%, ${current.item.ambientHex}28 0%, rgba(6,5,4,0.94) 68%)`,
        }}
      />

      {/* Full-Bleed / Museum-Framed Slow Ken Burns Stage */}
      <div
        key={current.item.id}
        className="relative flex h-full w-full items-center justify-center p-6 sm:p-12"
      >
        <div
          className="relative flex max-h-[88vh] max-w-[92vw] items-center justify-center overflow-hidden rounded-[12px] border border-white/10 bg-black shadow-[0_36px_90px_rgba(0,0,0,0.9)]"
          style={{
            aspectRatio: `${current.item.width} / ${current.item.height}`,
            height: current.item.width > current.item.height ? 'auto' : '86vh',
            width: current.item.width > current.item.height ? 'min(88vw, 1360px)' : 'auto',
          }}
        >
          {current.item.liveVideoUrl ? (
            <video
              key={current.item.liveVideoUrl}
              src={current.item.liveVideoUrl}
              poster={current.item.imageUrl}
              autoPlay
              loop
              muted
              playsInline
              className="h-full w-full object-cover"
            />
          ) : (
            <img
              src={current.item.imageUrl}
              alt={current.item.title}
              draggable={false}
              className={`h-full w-full object-cover ${paused ? '' : 'exhibition-ken-burns'}`}
            />
          )}
        </div>
      </div>

      {/* Bottom-Left Subtle Museum Plaque (sits cleanly above mobile playback pill) */}
      <div
        className={`pointer-events-none fixed bottom-20 left-4 z-20 transition-opacity duration-500 sm:bottom-7 sm:left-7 ${
          showHud ? 'opacity-95' : 'opacity-45'
        }`}
      >
        <div className="flex items-center gap-2">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: current.deck.accent }}
          />
          <span className="font-mono-tech text-[10.5px] tracking-[0.2em] uppercase text-[#E7DAC6]/75">
            {current.deck.titleZh} · {String(index + 1).padStart(2, '0')} /{' '}
            {String(entries.length).padStart(2, '0')}
          </span>
        </div>
        <h3 className="font-editorial mt-1 text-[19px] font-medium tracking-[0.07em] text-[#F8F3EA] drop-shadow sm:text-[22px]">
          {current.item.title}
        </h3>
      </div>

      {/* Auto-Hiding Top & Bottom Controls */}
      <div
        className={`fixed inset-x-0 top-0 z-30 flex flex-wrap items-center justify-between gap-2 px-3.5 py-3.5 transition-opacity duration-400 sm:px-7 sm:py-5 ${
          showHud ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <div className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-white/12 bg-black/62 px-3 py-1.5 text-[11px] backdrop-blur-md sm:gap-2.5 sm:px-3.5 sm:text-[11.5px]">
          <span className="font-mono-tech tracking-[0.14em] uppercase text-[#DFBD82]">
            展览模式
          </span>
          <span className="hidden opacity-45 sm:inline">·</span>
          <span className="hidden opacity-70 sm:inline">{paused ? '已暂停' : '缓慢推近轮播中'}</span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              toggleFullscreen()
            }}
            className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-white/14 bg-black/62 px-3 py-1.5 text-[11.5px] backdrop-blur-md transition hover:bg-white/14 sm:gap-1.5 sm:px-3.5 sm:text-[12px]"
          >
            <Icon size={14}>
              <path d="M15 3h6v6" />
              <path d="M9 21H3v-6" />
              <path d="M21 3l-7 7" />
              <path d="M3 21l7-7" />
            </Icon>
            <span className="hidden sm:inline">{isFullscreen ? '退出全屏' : '浏览器全屏'}</span>
            <span className="sm:hidden">{isFullscreen ? '退全屏' : '全屏'}</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onClose()
            }}
            className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-white/16 bg-black/68 px-3 py-1.5 text-[11.5px] backdrop-blur-md transition hover:bg-white/16 sm:gap-1.5 sm:px-3.5 sm:text-[12px]"
          >
            <Icon size={14}>
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </Icon>
            <span className="hidden sm:inline">退出展览 (Esc)</span>
            <span className="sm:hidden">退出</span>
          </button>
        </div>
      </div>

      {/* Bottom Playback Controls (centered on mobile so zero overlap with bottom-left caption) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/14 bg-black/68 px-2.5 py-1.5 backdrop-blur-xl transition-opacity duration-400 sm:right-7 sm:bottom-7 sm:left-auto sm:translate-x-0 ${
          showHud ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <button
          type="button"
          onClick={() => setIndex((prev) => (prev - 1 + entries.length) % entries.length)}
          aria-label="上一幅"
          className="rounded-full p-2 transition hover:bg-white/12"
        >
          <Icon size={15}>
            <polyline points="15 18 9 12 15 6" />
          </Icon>
        </button>

        <button
          type="button"
          onClick={() => setPaused((v) => !v)}
          className="flex items-center gap-1.5 rounded-full bg-[#DFBD82] px-3.5 py-1.5 text-[11.5px] font-medium text-[#14100C] transition hover:bg-[#EBD09F]"
        >
          <Icon size={13}>
            {paused ? (
              <polygon points="6 4 20 12 6 20 6 4" />
            ) : (
              <>
                <rect x="6" y="4" width="4" height="16" />
                <rect x="14" y="4" width="4" height="16" />
              </>
            )}
          </Icon>
          <span>{paused ? '继续轮播' : '暂停'}</span>
        </button>

        <button
          type="button"
          onClick={() => setIndex((prev) => (prev + 1) % entries.length)}
          aria-label="下一幅"
          className="rounded-full p-2 transition hover:bg-white/12"
        >
          <Icon size={15}>
            <polyline points="9 18 15 12 9 6" />
          </Icon>
        </button>

        {onOpenInLightbox && (
          <button
            type="button"
            onClick={() => onOpenInLightbox(current.deck.id, current.itemIndex)}
            className="ml-1 rounded-full px-3 py-1.5 text-[11.5px] text-[#E7DAC6] transition hover:bg-white/12"
          >
            查看详情
          </button>
        )}
      </div>
    </div>
  )
}
