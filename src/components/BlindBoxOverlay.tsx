import { useEffect, useState } from 'react'
import type { VaultItem, VaultTheme } from '../types/vault'
import { isMobileLiteMode } from '../utils/mobilePerf'
import { CelestialAstrolabeSvg } from './CelestialAstrolabeSvg'

interface BlindBoxOverlayProps {
  sampleCards: VaultItem[]
  winner: VaultItem
  theme: VaultTheme
  onComplete: () => void
}

/**
 * Theatrical 1.05s Full-Vault Tarot Shuffle & Blind-Box Card Draw Animation.
 * Fans 7 shimmering cards across 3D space, converges into a swift swirl,
 * then launches the randomly drawn winner directly into the Collector Lightbox!
 */
export function BlindBoxOverlay({
  sampleCards,
  winner,
  theme,
  onComplete,
}: BlindBoxOverlayProps) {
  const [liteMode] = useState(() => isMobileLiteMode())
  const [stage, setStage] = useState<'fan' | 'swirl' | 'reveal'>('fan')
  const isGallery = theme === 'gallery'

  useEffect(() => {
    // Preload full-res winner artwork during the 1.1s shuffle so Lightbox reveals instantly on frame 0
    const pre = new Image()
    pre.src = winner.imageUrl
    const t1 = window.setTimeout(() => setStage('swirl'), 360)
    const t2 = window.setTimeout(() => setStage('reveal'), 740)
    const t3 = window.setTimeout(() => onComplete(), 1180)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
    }
  }, [onComplete])

  const cards = sampleCards.slice(0, 7)

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden backdrop-blur-xl"
      style={{
        background: isGallery
          ? `radial-gradient(circle at 50% 48%, ${winner.ambientHex}34 0%, rgba(243,239,230,0.94) 64%)`
          : `radial-gradient(circle at 50% 48%, ${winner.ambientHex}46 0%, rgba(10,8,7,0.94) 64%)`,
      }}
    >
      <div
        className="relative flex h-[460px] w-full max-w-[820px] items-center justify-center"
        style={{ perspective: '1400px' }}
      >
        {/* Spinning Celestial Astrolabe Halo Behind Summoned Card */}
        <div
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-500"
          style={{
            opacity: stage === 'reveal' ? 1 : 0.62,
            transform: `translate(-50%, -50%) scale(${stage === 'reveal' ? 1.04 : 0.86})`,
          }}
        >
          <CelestialAstrolabeSvg
            accentHex="#F5D38A"
            ambientHex={winner.ambientHex}
            palette={winner.palette}
            theme={theme}
            size={620}
            vibrant
            liteMode={liteMode}
          />
        </div>
        {cards.map((card, i) => {
          const mid = (cards.length - 1) / 2
          const d = i - mid
          let tx = d * 66
          let ty = Math.abs(d) * 14
          let rot = d * 11
          let sc = 0.92
          let op = 0.95

          if (stage === 'swirl') {
            tx = -d * 26
            ty = -16 + Math.abs(d) * 6
            rot = d * -24
            sc = 0.84
            op = 0.72
          } else if (stage === 'reveal') {
            tx = d * 140
            ty = 40
            rot = d * 24
            sc = 0.65
            op = 0
          }

          return (
            <div
              key={`${card.id}-${i}`}
              style={{
                transform: `translate3d(${tx}px, ${ty}px, 0) rotate(${rot}deg) scale(${sc})`,
                opacity: op,
                transition: 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 360ms ease',
              }}
              className={`absolute h-[260px] w-[192px] overflow-hidden rounded-[16px] border shadow-2xl ${
                isGallery
                  ? 'border-white/90 bg-[#EFE9DD]'
                  : 'border-[#E9CB95]/35 bg-[#1B1612]'
              }`}
            >
              <img
                src={card.thumbUrl}
                alt={card.title}
                className="h-full w-full object-cover"
              />
            </div>
          )
        })}

        {/* Winning Drawn Card Emerging Center Stage */}
        <div
          style={{
            transform:
              stage === 'reveal'
                ? 'translate3d(0, -8px, 80px) scale(1.16) rotateY(0deg)'
                : 'translate3d(0, 30px, -120px) scale(0.65) rotateY(160deg)',
            opacity: stage === 'reveal' ? 1 : 0,
            transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease',
            boxShadow: `0 0 38px ${winner.ambientHex}72, 0 28px 64px rgba(0,0,0,0.75)`,
          }}
          className="tarot-glint-layer relative z-30 h-[316px] w-[234px] overflow-hidden rounded-[18px] bg-[#14100C]"
        >
          <img src={winner.thumbUrl} alt={winner.title} className="h-full w-full object-cover" />
          <div className="holo-foil-sheen" style={{ opacity: 0.72 }} />
        </div>
      </div>

      <p
        className={`font-editorial mt-4 text-[18px] tracking-[0.14em] transition-opacity duration-300 ${
          isGallery ? 'text-[#1C1916]' : 'text-[#F3ECE1]'
        }`}
      >
        {stage === 'reveal' ? `今日签选 · ${winner.title}` : '全馆洗牌抽签中...'}
      </p>
    </div>
  )
}
