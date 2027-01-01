import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { VaultItem, VaultTheme } from '../types/vault'
import { Icon } from './Icons'

interface HoloCardProps {
  item: VaultItem
  theme: VaultTheme
  serialLabel?: string
  enableTilt?: boolean
  autoPlayLive?: boolean
  useFullRes?: boolean
  showCaption?: boolean
  className?: string
  onClick?: () => void
}

/**
 * Physical Collector's Card with:
 * - Smooth 3D magnetic pointer tilt
 * - Holographic rainbow-gold foil sheen & specular micro-grain
 * - Seamless Live Photo MP4 crossfade on hover/active
 */
export function HoloCard({
  item,
  theme,
  serialLabel,
  enableTilt = true,
  autoPlayLive = false,
  useFullRes = false,
  showCaption = true,
  className = '',
  onClick,
}: HoloCardProps) {
  const stageRef = useRef<HTMLDivElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [hovered, setHovered] = useState(false)
  const [videoReady, setVideoReady] = useState(false)

  const shouldPlayVideo = Boolean(item.liveVideoUrl) && (autoPlayLive || hovered)
  const isGallery = theme === 'gallery'

  useEffect(() => {
    const vid = videoRef.current
    if (!vid) return
    if (shouldPlayVideo) {
      vid.play().catch(() => {
        // Ignore autoplay rejection on background tabs
      })
    } else {
      vid.pause()
      vid.currentTime = 0
    }
  }, [shouldPlayVideo])

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!enableTilt) return
    const el = stageRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height))
    const ry = (px - 0.5) * 18
    const rx = (0.5 - py) * 16
    el.style.setProperty('--rx', `${rx.toFixed(2)}deg`)
    el.style.setProperty('--ry', `${ry.toFixed(2)}deg`)
    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`)
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`)
    el.style.setProperty('--holo-op', '0.92')
  }

  const handlePointerEnter = () => {
    setHovered(true)
    if (stageRef.current && enableTilt) {
      stageRef.current.style.setProperty('--holo-op', '0.78')
    }
  }

  const handlePointerLeave = () => {
    setHovered(false)
    const el = stageRef.current
    if (!el) return
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--mx', '50%')
    el.style.setProperty('--my', '50%')
    el.style.setProperty('--holo-op', '0')
  }

  const frameBorder = isGallery
    ? 'border-[#1C1916]/12 bg-[#FAF8F4] shadow-[0_18px_40px_rgba(28,24,20,0.14)]'
    : 'border-[#E6C792]/20 bg-[#14110E] shadow-[0_24px_54px_rgba(0,0,0,0.68)]'

  return (
    <div
      className={`holo-perspective select-none ${className}`}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onClick={onClick}
    >
      <div
        ref={stageRef}
        className={`holo-tilt-stage relative h-full w-full overflow-hidden rounded-[18px] border ${frameBorder} ${
          hovered ? '' : 'is-idle'
        }`}
      >
        {/* Base Artwork Image */}
        <img
          src={useFullRes ? item.imageUrl : item.thumbUrl}
          alt={item.title}
          loading={useFullRes ? 'eager' : 'lazy'}
          draggable={false}
          className="h-full w-full object-cover"
        />

        {/* Seamless Live Photo Video Overlay */}
        {item.liveVideoUrl && (
          <video
            ref={videoRef}
            src={item.liveVideoUrl}
            muted
            loop
            playsInline
            preload={autoPlayLive ? 'auto' : 'metadata'}
            onCanPlay={() => setVideoReady(true)}
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
              shouldPlayVideo && videoReady ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Inner Fine Collector's Hairline Foil Frame */}
        <div
          className={`pointer-events-none absolute inset-[7px] rounded-[12px] border ${
            isGallery ? 'border-white/55' : 'border-[#E8CA94]/22'
          }`}
        />

        {/* Physical Holographic Rainbow-Gold Sheen & Micro-Grain */}
        <div className="holo-foil-sheen" />
        <div className="holo-foil-grain" />

        {/* Top Optical Badges (Serial + LIVE Indicator) */}
        {(serialLabel || item.liveVideoUrl) && (
          <div className="pointer-events-none absolute top-3 right-3 left-3 flex items-center justify-between gap-2">
            {serialLabel ? (
              <span className="font-mono-tech rounded-full bg-black/48 px-2.5 py-0.5 text-[10px] tracking-[0.14em] text-[#F5EFE6]/92 backdrop-blur-md">
                {serialLabel}
              </span>
            ) : (
              <span />
            )}

            {item.liveVideoUrl && (
              <span className="font-mono-tech flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-0.5 text-[10px] tracking-[0.14em] text-[#E9D7B2] backdrop-blur-md">
                <Icon size={11}>
                  <circle cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="4" />
                </Icon>
                <span>{shouldPlayVideo ? 'LIVE' : 'LIVE PHOTO'}</span>
              </span>
            )}
          </div>
        )}

        {/* Subtle Editorial Bottom Caption Gradient */}
        {showCaption && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-4 pt-12 pb-3.5 text-white">
            <div className="font-editorial truncate text-[16px] font-medium tracking-[0.08em]">
              {item.title}
            </div>
            {item.subtitle && (
              <div className="mt-0.5 truncate text-[11px] tracking-[0.06em] text-white/74">
                {item.subtitle}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
