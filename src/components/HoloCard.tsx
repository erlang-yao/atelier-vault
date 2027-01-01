import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { VaultItem, VaultTheme } from '../types/vault'
import { subscribeSmoothedGyro } from '../utils/gyroTilt'
import { Icon } from './Icons'

interface HoloCardProps {
  item: VaultItem
  theme: VaultTheme
  serialLabel?: string
  enableTilt?: boolean
  enableGyro?: boolean
  gyroRecenterToken?: number
  autoPlayLive?: boolean
  deferLiveOnMobile?: boolean
  useFullRes?: boolean
  showCaption?: boolean
  ornateFrame?: boolean
  className?: string
  onClick?: () => void
  onGyroSignal?: () => void
}

/**
 * Physical Collector's Card with:
 * - Smooth 3D magnetic pointer tilt (desktop) + real-time Gyroscope 3D tilt (mobile)
 * - Holographic rainbow-gold foil sheen & specular micro-grain
 * - Seamless Live Photo MP4 crossfade on hover/active
 */
export function HoloCard({
  item,
  theme,
  serialLabel,
  enableTilt = true,
  enableGyro = false,
  gyroRecenterToken = 0,
  autoPlayLive = false,
  deferLiveOnMobile = false,
  useFullRes = false,
  showCaption = true,
  ornateFrame = false,
  className = '',
  onClick,
  onGyroSignal,
}: HoloCardProps) {
  const stageRef = useRef<HTMLDivElement | null>(null)
  const fullImgRef = useRef<HTMLImageElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const pointerActiveRef = useRef(false)
  const gyroRecenterRef = useRef<(() => void) | null>(null)
  const gyroSignaledRef = useRef(false)
  const [hovered, setHovered] = useState(false)
  const [gyroLive, setGyroLive] = useState(false)
  const [videoReady, setVideoReady] = useState(false)
  const [fullResLoaded, setFullResLoaded] = useState(false)

  useEffect(() => {
    const el = fullImgRef.current
    if (el && el.complete && el.naturalWidth > 0) {
      setFullResLoaded(true)
    } else {
      setFullResLoaded(false)
    }
  }, [item.imageUrl])

  const shouldPlayVideo =
    Boolean(item.liveVideoUrl) && ((!deferLiveOnMobile && autoPlayLive) || hovered)
  const isGallery = theme === 'gallery'

  useEffect(() => {
    setVideoReady(false)
  }, [item.liveVideoUrl])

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
      setVideoReady(false)
    }
  }, [shouldPlayVideo])

  // Real-time mobile gyroscope 3D tilt & holographic foil response
  useEffect(() => {
    if (!enableTilt || !enableGyro) {
      setGyroLive(false)
      gyroRecenterRef.current = null
      return
    }

    gyroSignaledRef.current = false
    const sub = subscribeSmoothedGyro(({ rx, ry, mx, my, intensity }) => {
      if (pointerActiveRef.current) return
      const el = stageRef.current
      if (!el) return
      if (!gyroSignaledRef.current) {
        gyroSignaledRef.current = true
        setGyroLive(true)
        onGyroSignal?.()
      }
      el.style.setProperty('--rx', `${rx.toFixed(2)}deg`)
      el.style.setProperty('--ry', `${ry.toFixed(2)}deg`)
      el.style.setProperty('--mx', `${mx.toFixed(1)}%`)
      el.style.setProperty('--my', `${my.toFixed(1)}%`)
      el.style.setProperty('--holo-op', intensity.toFixed(2))
    })

    gyroRecenterRef.current = sub.recenter
    return () => {
      sub.cleanup()
      gyroRecenterRef.current = null
      setGyroLive(false)
    }
  }, [enableTilt, enableGyro, item.id, onGyroSignal])

  useEffect(() => {
    if (gyroRecenterToken > 0) {
      gyroRecenterRef.current?.()
    }
  }, [gyroRecenterToken])

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!enableTilt) return
    const el = stageRef.current
    if (!el) return
    pointerActiveRef.current = true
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
    pointerActiveRef.current = true
    if (stageRef.current && enableTilt) {
      stageRef.current.style.setProperty('--holo-op', '0.78')
    }
  }

  const handlePointerLeave = () => {
    setHovered(false)
    pointerActiveRef.current = false
    const el = stageRef.current
    if (!el || gyroLive) return
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--mx', '50%')
    el.style.setProperty('--my', '50%')
    el.style.setProperty('--holo-op', '0')
  }

  const frameBorder = ornateFrame
    ? isGallery
      ? 'border-[#1C1916]/75 bg-[#FAF8F4] shadow-[0_18px_40px_rgba(28,24,20,0.2)]'
      : 'border-[#E8C98E]/80 bg-[#14110E] shadow-[0_24px_54px_rgba(0,0,0,0.75)]'
    : isGallery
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
          hovered || gyroLive ? '' : 'is-idle'
        }`}
      >
        {/* Instant Zero-Flash Cached Thumbnail Layer Underneath Full-Res Image */}
        {useFullRes && item.thumbUrl !== item.imageUrl && (
          <img
            src={item.thumbUrl}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
        )}

        {/* Base Artwork Image */}
        <img
          ref={fullImgRef}
          src={useFullRes ? item.imageUrl : item.thumbUrl}
          alt={item.title}
          loading={useFullRes ? 'eager' : 'lazy'}
          draggable={false}
          onLoad={() => setFullResLoaded(true)}
          onError={() => setFullResLoaded(false)}
          className={`relative h-full w-full object-cover transition-opacity duration-200 ${
            useFullRes && item.thumbUrl !== item.imageUrl && !fullResLoaded
              ? 'opacity-0'
              : 'opacity-100'
          }`}
        />

        {/* Seamless Live Photo Video Overlay (only fades in once an actual frame is playing) */}
        {item.liveVideoUrl && (
          <video
            ref={videoRef}
            src={item.liveVideoUrl}
            poster={item.thumbUrl}
            muted
            loop
            playsInline
            preload={autoPlayLive && !deferLiveOnMobile ? 'auto' : 'metadata'}
            onPlaying={() => setVideoReady(true)}
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
              shouldPlayVideo && videoReady ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Inner Fine Collector's Hairline Foil Frame */}
        <div
          className={`pointer-events-none absolute inset-[7px] rounded-[12px] border ${
            ornateFrame
              ? isGallery
                ? 'border-[#7A592C]/55'
                : 'border-[#F0D59C]/55'
              : isGallery
                ? 'border-white/55'
                : 'border-[#E8CA94]/22'
          }`}
        />

        {/* Delicate Ornate Metallic Corner Brackets & Top Diamond Crest */}
        {ornateFrame && (
          <div className="pointer-events-none absolute inset-[5px] z-10">
            {[
              'top-0 left-0',
              'top-0 right-0 -scale-x-100',
              'bottom-0 left-0 -scale-y-100',
              'bottom-0 right-0 -scale-x-100 -scale-y-100',
            ].map((pos, ci) => (
              <svg
                key={ci}
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
                className={`absolute ${pos}`}
              >
                <path
                  d="M2 14V6C2 3.79 3.79 2 6 2H14"
                  stroke={isGallery ? '#7A592C' : '#F3D89A'}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <circle
                  cx="5.5"
                  cy="5.5"
                  r="1.3"
                  fill={isGallery ? '#7A592C' : '#FFF1C7'}
                />
              </svg>
            ))}
            <div
              className="absolute top-[-3px] left-1/2 h-[6px] w-[6px] -translate-x-1/2 rotate-45"
              style={{
                backgroundColor: isGallery ? '#7A592C' : '#FFF0C2',
                boxShadow: isGallery ? undefined : '0 0 8px rgba(243,216,154,0.85)',
              }}
            />
          </div>
        )}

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

        {/* Subtle Editorial Bottom Caption Gradient — hidden by default, revealed only on hover */}
        {showCaption && (
          <div
            className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-4 pt-12 pb-3.5 text-white transition-all duration-300 ${
              hovered ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
            }`}
          >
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
