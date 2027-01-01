import { useId } from 'react'
import type { VaultTheme } from '../types/vault'

interface CelestialAstrolabeSvgProps {
  accentHex?: string
  ambientHex?: string
  theme?: VaultTheme
  size?: number
  vibrant?: boolean
  className?: string
}

/**
 * Multi-Layer Prismatic Celestial Magic Array (星轨塔罗法阵):
 * - Radial aurora god-ray halo & soft SVG glow bloom
 * - 5 counter-rotating geometric rings: outer 72-tick zodiac dial, orbiting diamond-seal nodes,
 *   luminous prismatic comet orbital arcs, runic crescent/arc compass ring, and dual inscribed star polygons
 * - Twinkling 4-point diamond starlight sparkles
 */
export function CelestialAstrolabeSvg({
  accentHex = '#F3CF86',
  ambientHex = '#6FE2FF',
  theme = 'nocturne',
  size = 580,
  vibrant = false,
  className = '',
}: CelestialAstrolabeSvgProps) {
  const uid = useId().replace(/:/g, '')
  const isGallery = theme === 'gallery'
  const gold = isGallery ? '#8B622C' : accentHex
  const cyan = isGallery ? '#1E73A8' : ambientHex
  const violet = isGallery ? '#6A4BA8' : '#C68CFF'
  const rose = isGallery ? '#B84B78' : '#FF8DC7'

  const ticks = Array.from({ length: 72 }, (_, i) => i * 5)
  const spokes = Array.from({ length: 12 }, (_, i) => i * 30)
  const orbitNodes = [16, 68, 128, 194, 250, 312]
  const microRunes = Array.from({ length: 16 }, (_, i) => i * 22.5)
  const stars = [
    { x: -222, y: -158, s: 12, cls: 'star-twinkle-a' },
    { x: 214, y: -172, s: 10, cls: 'star-twinkle-b' },
    { x: 244, y: 36, s: 9, cls: 'star-twinkle-a' },
    { x: -246, y: 48, s: 8, cls: 'star-twinkle-b' },
    { x: 156, y: -224, s: 8, cls: 'star-twinkle-a' },
    { x: -132, y: -232, s: 7, cls: 'star-twinkle-b' },
    { x: 178, y: 174, s: 9, cls: 'star-twinkle-a' },
    { x: -186, y: 166, s: 7, cls: 'star-twinkle-b' },
  ]

  const polyPoints = (radius: number, sides: number, offsetDeg: number) =>
    Array.from({ length: sides }, (_, i) => {
      const a = ((offsetDeg + (360 / sides) * i) * Math.PI) / 180
      return `${(Math.cos(a) * radius).toFixed(1)},${(Math.sin(a) * radius).toFixed(1)}`
    }).join(' ')

  const boost = vibrant ? 1.25 : 1

  return (
    <svg
      width={size}
      height={size}
      viewBox="-290 -290 580 580"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <defs>
        <radialGradient id={`astroGlow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={cyan} stopOpacity={isGallery ? 0.22 : vibrant ? 0.42 : 0.28} />
          <stop offset="38%" stopColor={violet} stopOpacity={isGallery ? 0.08 : vibrant ? 0.2 : 0.1} />
          <stop offset="68%" stopColor={gold} stopOpacity={isGallery ? 0.06 : vibrant ? 0.14 : 0.08} />
          <stop offset="100%" stopColor={cyan} stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`prismRingA-${uid}`} x1="-240" y1="-240" x2="240" y2="240" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={gold} />
          <stop offset="35%" stopColor={cyan} />
          <stop offset="70%" stopColor={violet} />
          <stop offset="100%" stopColor={rose} />
        </linearGradient>

        <linearGradient id={`prismRingB-${uid}`} x1="240" y1="-200" x2="-240" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={cyan} />
          <stop offset="50%" stopColor="#FFF0B8" />
          <stop offset="100%" stopColor={violet} />
        </linearGradient>

        <filter id={`astroBloom-${uid}`} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation={vibrant ? '3.4' : '2.2'} result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Deep Prismatic Nebula Aura */}
      <circle cx="0" cy="0" r="276" fill={`url(#astroGlow-${uid})`} />

      {/* Layer 1: Outer Slow-Rotating Graduated Prismatic Dial + Spokes + Planetary Seal Nodes */}
      <g className="astrolabe-spin-slow" filter={vibrant && !isGallery ? `url(#astroBloom-${uid})` : undefined}>
        <circle
          cx="0"
          cy="0"
          r="248"
          stroke={`url(#prismRingA-${uid})`}
          strokeOpacity={Math.min(1, (isGallery ? 0.45 : 0.62) * boost)}
          strokeWidth="1.5"
        />
        <circle
          cx="0"
          cy="0"
          r="236"
          stroke={cyan}
          strokeOpacity={Math.min(1, (isGallery ? 0.3 : 0.48) * boost)}
          strokeWidth="1"
          strokeDasharray="10 6 2 6"
        />
        <circle
          cx="0"
          cy="0"
          r="202"
          stroke={`url(#prismRingB-${uid})`}
          strokeOpacity={Math.min(1, (isGallery ? 0.44 : 0.66) * boost)}
          strokeWidth="1.35"
        />

        {ticks.map((deg) => {
          const rad = (deg * Math.PI) / 180
          const major = deg % 30 === 0
          const mid = deg % 15 === 0
          const r1 = major ? 228 : mid ? 234 : 240
          const r2 = 248
          return (
            <line
              key={deg}
              x1={Math.cos(rad) * r1}
              y1={Math.sin(rad) * r1}
              x2={Math.cos(rad) * r2}
              y2={Math.sin(rad) * r2}
              stroke={major ? '#FFF3C4' : gold}
              strokeOpacity={major ? 0.88 : mid ? 0.56 : 0.34}
              strokeWidth={major ? 1.7 : 0.9}
            />
          )
        })}

        {spokes.map((deg) => {
          const rad = (deg * Math.PI) / 180
          const cardinal = deg % 90 === 0
          return (
            <line
              key={deg}
              x1={Math.cos(rad) * (cardinal ? 116 : 148)}
              y1={Math.sin(rad) * (cardinal ? 116 : 148)}
              x2={Math.cos(rad) * (cardinal ? 268 : 254)}
              y2={Math.sin(rad) * (cardinal ? 268 : 254)}
              stroke={cardinal ? `url(#prismRingB-${uid})` : gold}
              strokeOpacity={cardinal ? 0.78 : 0.34}
              strokeWidth={cardinal ? 1.65 : 0.9}
            />
          )
        })}

        {/* Orbiting Glowing Square-in-Circle Planetary Seals */}
        {orbitNodes.map((deg, idx) => {
          const rad = (deg * Math.PI) / 180
          const r = idx % 2 === 0 ? 224 : 186
          const cx = Math.cos(rad) * r
          const cy = Math.sin(rad) * r
          const ringColor = idx % 3 === 0 ? cyan : idx % 3 === 1 ? gold : violet
          return (
            <g key={deg} transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)})`}>
              <circle
                cx="0"
                cy="0"
                r="11.5"
                fill={isGallery ? '#FAF9F5' : '#0B1320'}
                stroke={ringColor}
                strokeOpacity="0.92"
                strokeWidth="1.45"
              />
              <rect
                x="-3.6"
                y="-3.6"
                width="7.2"
                height="7.2"
                rx="1.2"
                fill={isGallery ? ringColor : '#FFFBF0'}
                transform={`rotate(${deg})`}
              />
            </g>
          )
        })}
      </g>

      {/* Layer 2: Fast Counter-Rotating Prismatic Comet Arcs (Orbital Light Swirls!) */}
      <g className="astrolabe-spin-fast-ccw" filter={!isGallery ? `url(#astroBloom-${uid})` : undefined}>
        <path
          d="M 168 -168 A 238 238 0 0 1 236 32"
          stroke={cyan}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeOpacity={isGallery ? 0.5 : 0.85}
        />
        <path
          d="M -176 160 A 238 238 0 0 1 -234 -42"
          stroke={violet}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeOpacity={isGallery ? 0.45 : 0.78}
        />
        <path
          d="M -60 -218 A 226 226 0 0 1 118 -192"
          stroke={rose}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeOpacity={isGallery ? 0.38 : 0.68}
        />
      </g>

      {/* Layer 3: Mid Counter-Rotating Sacred Geometry Polygons & Runic Diamonds */}
      <g className="astrolabe-spin-ccw" filter={vibrant && !isGallery ? `url(#astroBloom-${uid})` : undefined}>
        <circle
          cx="0"
          cy="0"
          r="164"
          stroke={`url(#prismRingB-${uid})`}
          strokeOpacity={isGallery ? 0.52 : 0.82}
          strokeWidth="1.7"
        />
        <circle
          cx="0"
          cy="0"
          r="152"
          stroke={gold}
          strokeOpacity={isGallery ? 0.34 : 0.46}
          strokeWidth="1"
          strokeDasharray="3 5"
        />

        {/* Dual Inscribed Hexagram (Gold + Cyan) */}
        <polygon
          points={polyPoints(158, 3, -90)}
          stroke={gold}
          strokeOpacity={isGallery ? 0.5 : 0.76}
          strokeWidth="1.4"
        />
        <polygon
          points={polyPoints(158, 3, 90)}
          stroke={cyan}
          strokeOpacity={isGallery ? 0.48 : 0.78}
          strokeWidth="1.4"
        />

        {/* Dual Inscribed Octagram (Violet + Rose-Gold) */}
        <polygon
          points={polyPoints(134, 4, 0)}
          stroke={violet}
          strokeOpacity={isGallery ? 0.38 : 0.58}
          strokeWidth="1.15"
        />
        <polygon
          points={polyPoints(134, 4, 45)}
          stroke={rose}
          strokeOpacity={isGallery ? 0.34 : 0.52}
          strokeWidth="1.15"
        />

        {/* 16 Micro Diamond Compass Pips Around Inner Perimeter */}
        {microRunes.map((deg, idx) => {
          const rad = (deg * Math.PI) / 180
          const x = Math.cos(rad) * 164
          const y = Math.sin(rad) * 164
          return (
            <rect
              key={deg}
              x={x - 2.4}
              y={y - 2.4}
              width="4.8"
              height="4.8"
              fill={idx % 2 === 0 ? '#FFF4CE' : cyan}
              opacity={isGallery ? 0.65 : 0.9}
              transform={`rotate(45 ${x.toFixed(1)} ${y.toFixed(1)})`}
            />
          )
        })}
      </g>

      {/* Layer 4: Inner Clockwise Runic Core Compass */}
      <g className="astrolabe-spin-cw">
        <circle
          cx="0"
          cy="0"
          r="102"
          stroke={`url(#prismRingA-${uid})`}
          strokeOpacity={isGallery ? 0.44 : 0.62}
          strokeWidth="1.35"
        />
        <circle
          cx="0"
          cy="0"
          r="92"
          stroke={cyan}
          strokeOpacity={isGallery ? 0.32 : 0.46}
          strokeWidth="0.9"
          strokeDasharray="6 4"
        />
        <polygon
          points={polyPoints(98, 6, 30)}
          stroke={gold}
          strokeOpacity={isGallery ? 0.32 : 0.48}
          strokeWidth="1"
        />
      </g>

      {/* Layer 5: Twinkling 4-Point Diamond Starburst Sparkles */}
      {stars.map((st, idx) => (
        <path
          key={idx}
          className={st.cls}
          d={`M ${st.x} ${st.y - st.s} Q ${st.x} ${st.y} ${st.x + st.s} ${st.y} Q ${st.x} ${st.y} ${st.x} ${st.y + st.s} Q ${st.x} ${st.y} ${st.x - st.s} ${st.y} Q ${st.x} ${st.y} ${st.x} ${st.y - st.s} Z`}
          fill={idx % 3 === 0 ? (isGallery ? gold : '#FFF9E8') : idx % 3 === 1 ? cyan : violet}
        />
      ))}
    </svg>
  )
}
