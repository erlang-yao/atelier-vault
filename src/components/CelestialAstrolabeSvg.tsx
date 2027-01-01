import type { VaultTheme } from '../types/vault'

interface CelestialAstrolabeSvgProps {
  accentHex?: string
  ambientHex?: string
  theme?: VaultTheme
  size?: number
  className?: string
}

/**
 * Pure-vector Celestial Tarot Astrolabe inspired by the user's zodiac tarot opener:
 * - Outer graduated degree dial with radial spokes and orbiting square-in-circle nodes
 * - Counter-rotating luminous cyan/ambient halo ring with 4-point star sparkles
 * - Inner inscribed sacred-geometry hexagram / octagram polygon
 */
export function CelestialAstrolabeSvg({
  accentHex = '#DFBD82',
  ambientHex = '#7EC8F2',
  theme = 'nocturne',
  size = 560,
  className = '',
}: CelestialAstrolabeSvgProps) {
  const isGallery = theme === 'gallery'
  const gold = isGallery ? '#7A592C' : accentHex
  const cyan = isGallery ? '#2A6F9E' : ambientHex

  // 72 fine perimeter degree ticks
  const ticks = Array.from({ length: 72 }, (_, i) => i * 5)
  // 12 zodiac radial spokes
  const spokes = Array.from({ length: 12 }, (_, i) => i * 30)
  // 6 orbiting square-in-circle planetary seal nodes
  const orbitNodes = [18, 72, 134, 198, 255, 314]
  // 4-point star sparkles scattered outside the dial
  const stars = [
    { x: -215, y: -150, s: 10 },
    { x: 205, y: -175, s: 8 },
    { x: 230, y: 45, s: 7 },
    { x: -235, y: 58, s: 6 },
    { x: 145, y: -215, s: 6 },
    { x: -120, y: -225, s: 5 },
  ]

  const polyPoints = (radius: number, sides: number, offsetDeg: number) =>
    Array.from({ length: sides }, (_, i) => {
      const a = ((offsetDeg + (360 / sides) * i) * Math.PI) / 180
      return `${(Math.cos(a) * radius).toFixed(1)},${(Math.sin(a) * radius).toFixed(1)}`
    }).join(' ')

  return (
    <svg
      width={size}
      height={size}
      viewBox="-280 -280 560 560"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <defs>
        <radialGradient id="astroGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={cyan} stopOpacity={isGallery ? '0.16' : '0.28'} />
          <stop offset="52%" stopColor={gold} stopOpacity={isGallery ? '0.07' : '0.12'} />
          <stop offset="100%" stopColor={cyan} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft Celestial Aura Halo */}
      <circle cx="0" cy="0" r="258" fill="url(#astroGlow)" />

      {/* Outer Slow-Rotating Graduated Dial + Spokes + Planetary Seal Nodes */}
      <g className="astrolabe-spin-slow">
        <circle cx="0" cy="0" r="236" stroke={gold} strokeOpacity={isGallery ? 0.34 : 0.42} strokeWidth="1.2" />
        <circle cx="0" cy="0" r="224" stroke={cyan} strokeOpacity={isGallery ? 0.25 : 0.34} strokeWidth="0.9" />
        <circle
          cx="0"
          cy="0"
          r="192"
          stroke={gold}
          strokeOpacity={isGallery ? 0.36 : 0.48}
          strokeWidth="1.15"
        />

        {ticks.map((deg) => {
          const rad = (deg * Math.PI) / 180
          const major = deg % 30 === 0
          const r1 = major ? 220 : 228
          const r2 = 236
          return (
            <line
              key={deg}
              x1={Math.cos(rad) * r1}
              y1={Math.sin(rad) * r1}
              x2={Math.cos(rad) * r2}
              y2={Math.sin(rad) * r2}
              stroke={gold}
              strokeOpacity={major ? 0.72 : 0.32}
              strokeWidth={major ? 1.4 : 0.8}
            />
          )
        })}

        {spokes.map((deg) => {
          const rad = (deg * Math.PI) / 180
          return (
            <line
              key={deg}
              x1={Math.cos(rad) * 142}
              y1={Math.sin(rad) * 142}
              x2={Math.cos(rad) * 246}
              y2={Math.sin(rad) * 246}
              stroke={gold}
              strokeOpacity={deg % 60 === 0 ? 0.46 : 0.22}
              strokeWidth={deg % 60 === 0 ? 1.15 : 0.8}
            />
          )
        })}

        {/* Orbiting Square-in-Circle Celestial Nodes */}
        {orbitNodes.map((deg, idx) => {
          const rad = (deg * Math.PI) / 180
          const r = idx % 2 === 0 ? 214 : 178
          const cx = Math.cos(rad) * r
          const cy = Math.sin(rad) * r
          return (
            <g key={deg} transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)})`}>
              <circle
                cx="0"
                cy="0"
                r="10.5"
                fill={isGallery ? '#FAF9F5' : '#0E141D'}
                stroke={idx % 2 === 0 ? cyan : gold}
                strokeOpacity="0.82"
                strokeWidth="1.2"
              />
              <rect
                x="-3.2"
                y="-3.2"
                width="6.4"
                height="6.4"
                rx="1"
                fill={isGallery ? gold : '#F7F3EA'}
                transform={`rotate(${deg})`}
              />
            </g>
          )
        })}
      </g>

      {/* Mid Counter-Rotating Cyan Ring + Inscribed Sacred Star Polygons */}
      <g className="astrolabe-spin-ccw">
        <circle cx="0" cy="0" r="154" stroke={cyan} strokeOpacity={isGallery ? 0.42 : 0.62} strokeWidth="1.4" />
        <circle
          cx="0"
          cy="0"
          r="142"
          stroke={gold}
          strokeOpacity={isGallery ? 0.28 : 0.36}
          strokeWidth="0.9"
          strokeDasharray="3 5"
        />
        <polygon
          points={polyPoints(150, 3, -90)}
          stroke={gold}
          strokeOpacity={isGallery ? 0.4 : 0.56}
          strokeWidth="1.15"
        />
        <polygon
          points={polyPoints(150, 3, 90)}
          stroke={cyan}
          strokeOpacity={isGallery ? 0.38 : 0.54}
          strokeWidth="1.15"
        />
        <polygon
          points={polyPoints(126, 4, 0)}
          stroke={gold}
          strokeOpacity={isGallery ? 0.26 : 0.35}
          strokeWidth="0.95"
        />
        <polygon
          points={polyPoints(126, 4, 45)}
          stroke={cyan}
          strokeOpacity={isGallery ? 0.24 : 0.34}
          strokeWidth="0.95"
        />
      </g>

      {/* Inner Rotating Core Compass Ring */}
      <g className="astrolabe-spin-cw">
        <circle cx="0" cy="0" r="96" stroke={gold} strokeOpacity={isGallery ? 0.34 : 0.44} strokeWidth="1.1" />
        <circle cx="0" cy="0" r="88" stroke={cyan} strokeOpacity={isGallery ? 0.22 : 0.34} strokeWidth="0.8" />
      </g>

      {/* Crisp 4-Point Celestial Star Sparkles */}
      {stars.map((st, idx) => (
        <path
          key={idx}
          d={`M ${st.x} ${st.y - st.s} Q ${st.x} ${st.y} ${st.x + st.s} ${st.y} Q ${st.x} ${st.y} ${st.x} ${st.y + st.s} Q ${st.x} ${st.y} ${st.x - st.s} ${st.y} Q ${st.x} ${st.y} ${st.x} ${st.y - st.s} Z`}
          fill={idx % 2 === 0 ? (isGallery ? gold : '#F7F1E2') : cyan}
          opacity={isGallery ? 0.58 : 0.78}
        />
      ))}
    </svg>
  )
}
