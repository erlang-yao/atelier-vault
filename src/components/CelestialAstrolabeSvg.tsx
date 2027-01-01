import { useId } from 'react'
import type { VaultTheme } from '../types/vault'

export type MagicArrayArchetype =
  | 'solar-lotus'
  | 'azure-astrolabe'
  | 'jade-botanical'
  | 'crimson-eclipse'
  | 'amethyst-prism'
  | 'lunar-silver'

export interface MagicArrayMeta {
  id: MagicArrayArchetype
  nameZh: string
  nameEn: string
  signatureHex: string
}

export const MAGIC_ARRAY_LIST: MagicArrayMeta[] = [
  { id: 'solar-lotus', nameZh: '炽金莲华阵', nameEn: 'SOLAR LOTUS', signatureHex: '#F4BA58' },
  { id: 'azure-astrolabe', nameZh: '苍穹浑仪阵', nameEn: 'AZURE ARMILLARY', signatureHex: '#63D6FF' },
  { id: 'jade-botanical', nameZh: '翡翠青莲阵', nameEn: 'JADE MANDALA', signatureHex: '#39C5BB' },
  { id: 'crimson-eclipse', nameZh: '绯红日蚀阵', nameEn: 'CRIMSON ECLIPSE', signatureHex: '#F25C74' },
  { id: 'amethyst-prism', nameZh: '紫晶棱镜阵', nameEn: 'AMETHYST PRISM', signatureHex: '#C282FF' },
  { id: 'lunar-silver', nameZh: '银月朔望阵', nameEn: 'LUNAR SILVER', signatureHex: '#BFD7F5' },
]

function hexToHsl(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean
  const num = parseInt(full, 16)
  if (Number.isNaN(num)) return [42, 60, 55]
  const r = ((num >> 16) & 255) / 255
  const g = ((num >> 8) & 255) / 255
  const b = (num & 255) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  let h = 0
  let s = 0
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0)
        break
      case g:
        h = (b - r) / d + 2
        break
      default:
        h = (r - g) / d + 4
        break
    }
    h *= 60
  }
  return [h, s * 100, l * 100]
}

/**
 * Automatically select the most visually resonant Magic Array archetype from an artwork's dominant color.
 */
export function pickMagicArrayForColor(ambientHex: string): MagicArrayMeta {
  const [h, s] = hexToHsl(ambientHex)
  if (s < 18) return MAGIC_ARRAY_LIST[5] // lunar-silver
  if (h >= 22 && h < 72) return MAGIC_ARRAY_LIST[0] // solar-lotus
  if (h >= 72 && h < 185) return MAGIC_ARRAY_LIST[2] // jade-botanical
  if (h >= 185 && h < 248) return MAGIC_ARRAY_LIST[1] // azure-astrolabe
  if (h >= 248 && h < 322) return MAGIC_ARRAY_LIST[4] // amethyst-prism
  return MAGIC_ARRAY_LIST[3] // crimson-eclipse
}

interface CelestialAstrolabeSvgProps {
  accentHex?: string
  ambientHex?: string
  palette?: string[]
  archetype?: MagicArrayArchetype
  theme?: VaultTheme
  size?: number
  vibrant?: boolean
  liteMode?: boolean
  className?: string
}

const polyPoints = (radius: number, sides: number, offsetDeg: number) =>
  Array.from({ length: sides }, (_, i) => {
    const a = ((offsetDeg + (360 / sides) * i) * Math.PI) / 180
    return `${(Math.cos(a) * radius).toFixed(1)},${(Math.sin(a) * radius).toFixed(1)}`
  }).join(' ')

const starPoints = (outerR: number, innerR: number, points: number, offsetDeg = -90) =>
  Array.from({ length: points * 2 }, (_, i) => {
    const r = i % 2 === 0 ? outerR : innerR
    const a = ((offsetDeg + (180 / points) * i) * Math.PI) / 180
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`
  }).join(' ')

/**
 * 6 Distinct Color-Keyed Mythic Magic Arrays (六大色相专属法阵):
 * Inspired by Chrono Armillary's 5-layer Dharma arrays + Tarot Astrolabe geometry.
 * Each archetype renders its own bespoke sacred geometry, orbiting sub-seals, lotus/gear/rose/lunar rings,
 * and dynamically harmonizes with the artwork's real 5-color palette.
 */
export function CelestialAstrolabeSvg({
  accentHex = '#F3CF86',
  ambientHex = '#6FE2FF',
  palette,
  archetype,
  theme = 'nocturne',
  size = 640,
  vibrant = false,
  liteMode = false,
  className = '',
}: CelestialAstrolabeSvgProps) {
  const uid = useId().replace(/:/g, '')
  const isGallery = theme === 'gallery'
  const useBloom = !isGallery && !liteMode
  const resolved = archetype ?? pickMagicArrayForColor(ambientHex).id

  // Derive bespoke harmonious 4-color triad anchored to the artwork's real palette + archetype
  const palBright = palette && palette.length >= 3 ? palette : [ambientHex, accentHex, '#FFF2C8']
  const primary = isGallery ? '#7A5424' : ambientHex
  const secondary =
    resolved === 'solar-lotus'
      ? isGallery
        ? '#B85A1E'
        : '#FFE28A'
      : resolved === 'azure-astrolabe'
        ? isGallery
          ? '#1B5E94'
          : '#7CF0FF'
        : resolved === 'jade-botanical'
          ? isGallery
            ? '#1E7A66'
            : '#86FFE0'
          : resolved === 'crimson-eclipse'
            ? isGallery
              ? '#A32A45'
              : '#FF8AA6'
            : resolved === 'amethyst-prism'
              ? isGallery
                ? '#6A3FA8'
                : '#D99CFF'
              : isGallery
                ? '#4A627A'
                : '#E4F0FF'

  const tertiary =
    resolved === 'solar-lotus'
      ? '#FF6F47'
      : resolved === 'azure-astrolabe'
        ? '#FFE8A3'
        : resolved === 'jade-botanical'
          ? '#FFF0B2'
          : resolved === 'crimson-eclipse'
            ? '#FFD27A'
            : resolved === 'amethyst-prism'
              ? '#6CEBFF'
              : '#9CD8FF'

  const highlight = isGallery ? primary : '#FFFDF2'
  const extraHex = palBright[1] || accentHex

  const ticks96 = Array.from({ length: 96 }, (_, i) => i * 3.75)
  const spokes12 = Array.from({ length: 12 }, (_, i) => i * 30)
  const subSealAngles6 = [15, 75, 135, 195, 255, 315]
  const subSealAngles8 = [0, 45, 90, 135, 180, 225, 270, 315]
  const stars = [
    { x: -252, y: -178, s: 13, cls: 'star-twinkle-a' },
    { x: 244, y: -192, s: 11, cls: 'star-twinkle-b' },
    { x: 274, y: 40, s: 10, cls: 'star-twinkle-a' },
    { x: -272, y: 54, s: 9, cls: 'star-twinkle-b' },
    { x: 176, y: -252, s: 9, cls: 'star-twinkle-a' },
    { x: -148, y: -260, s: 8, cls: 'star-twinkle-b' },
    { x: 204, y: 196, s: 10, cls: 'star-twinkle-a' },
    { x: -206, y: 186, s: 8, cls: 'star-twinkle-b' },
    { x: 0, y: -278, s: 12, cls: 'star-twinkle-a' },
  ]

  const opScale = isGallery ? 0.72 : vibrant ? 1.0 : 0.78

  return (
    <svg
      width={size}
      height={size}
      viewBox="-310 -310 620 620"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <defs>
        <radialGradient id={`arrGlow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={highlight} stopOpacity={isGallery ? 0.25 : vibrant ? 0.58 : 0.3} />
          <stop offset="24%" stopColor={primary} stopOpacity={isGallery ? 0.22 : vibrant ? 0.62 : 0.32} />
          <stop offset="52%" stopColor={secondary} stopOpacity={isGallery ? 0.12 : vibrant ? 0.36 : 0.16} />
          <stop offset="78%" stopColor={tertiary} stopOpacity={isGallery ? 0.06 : vibrant ? 0.2 : 0.08} />
          <stop offset="100%" stopColor={primary} stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`arrGradA-${uid}`} x1="-260" y1="-260" x2="260" y2="260" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={secondary} />
          <stop offset="34%" stopColor={primary} />
          <stop offset="68%" stopColor={tertiary} />
          <stop offset="100%" stopColor={extraHex} />
        </linearGradient>

        <linearGradient id={`arrGradB-${uid}`} x1="260" y1="-220" x2="-260" y2="220" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={tertiary} />
          <stop offset="48%" stopColor={highlight} />
          <stop offset="100%" stopColor={primary} />
        </linearGradient>

        {/* Dual-Pass Intense Neon Super-Bloom Filter (Desktop only — bypassed on mobile to prevent GPU stutter) */}
        {useBloom && (
          <filter id={`arrBloom-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur in="SourceGraphic" stdDeviation={vibrant ? '3.2' : '2.0'} result="tightGlow" />
            <feGaussianBlur in="SourceGraphic" stdDeviation={vibrant ? '10.5' : '5.5'} result="wideGlow" />
            <feMerge>
              <feMergeNode in="wideGlow" />
              <feMergeNode in="tightGlow" />
              <feMergeNode in="tightGlow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        )}
      </defs>

      {/* Deep Color-Matched Halo Nebula + Volumetric Rotating God-Ray Beams */}
      <circle cx="0" cy="0" r="308" fill={`url(#arrGlow-${uid})`} />

      {vibrant && !isGallery && (
        <g className="astrolabe-spin-slow" opacity="0.52">
          {Array.from({ length: 16 }, (_, i) => i * 22.5).map((deg, idx) => (
            <polygon
              key={deg}
              points="0,0 -18,-308 18,-308"
              fill={idx % 2 === 0 ? secondary : primary}
              fillOpacity={idx % 4 === 0 ? 0.22 : 0.11}
              transform={`rotate(${deg})`}
            />
          ))}
        </g>
      )}

      {/* =====================================================================
       * LAYER 1 (COMMON OUTER ASTROLABE PERIMETER): High-Density 96-Tick Dial
       * =================================================================== */}
      <g className="astrolabe-spin-slow" filter={vibrant && useBloom ? `url(#arrBloom-${uid})` : undefined}>
        <circle cx="0" cy="0" r="276" stroke={`url(#arrGradA-${uid})`} strokeOpacity={0.76 * opScale} strokeWidth="1.65" />
        <circle cx="0" cy="0" r="264" stroke={secondary} strokeOpacity={0.48 * opScale} strokeWidth="0.95" strokeDasharray="12 5 2 5" />
        <circle cx="0" cy="0" r="226" stroke={`url(#arrGradB-${uid})`} strokeOpacity={0.72 * opScale} strokeWidth="1.4" />
        <circle cx="0" cy="0" r="218" stroke={primary} strokeOpacity={0.38 * opScale} strokeWidth="0.8" strokeDasharray="2 4" />

        {/* 96 Precision Astronomical Ticks */}
        {ticks96.map((deg, idx) => {
          const rad = (deg * Math.PI) / 180
          const major = idx % 8 === 0
          const mid = idx % 4 === 0
          const r1 = major ? 252 : mid ? 260 : 267
          return (
            <line
              key={idx}
              x1={Math.cos(rad) * r1}
              y1={Math.sin(rad) * r1}
              x2={Math.cos(rad) * 276}
              y2={Math.sin(rad) * 276}
              stroke={major ? highlight : secondary}
              strokeOpacity={(major ? 0.92 : mid ? 0.58 : 0.3) * opScale}
              strokeWidth={major ? 1.8 : 0.85}
            />
          )
        })}

        {/* 12 Cardinal & Zodiac Spokes */}
        {spokes12.map((deg) => {
          const rad = (deg * Math.PI) / 180
          const card = deg % 90 === 0
          return (
            <line
              key={deg}
              x1={Math.cos(rad) * (card ? 105 : 158)}
              y1={Math.sin(rad) * (card ? 105 : 158)}
              x2={Math.cos(rad) * (card ? 296 : 282)}
              y2={Math.sin(rad) * (card ? 296 : 282)}
              stroke={card ? `url(#arrGradB-${uid})` : primary}
              strokeOpacity={(card ? 0.84 : 0.34) * opScale}
              strokeWidth={card ? 1.75 : 0.9}
            />
          )
        })}
      </g>

      {/* =====================================================================
       * LAYER 2 (FAST ORBITAL COMET ARCS — High-Bloom Counter-Rotating Energy Trails)
       * =================================================================== */}
      <g className="astrolabe-spin-fast-ccw" filter={useBloom ? `url(#arrBloom-${uid})` : undefined}>
        <path d="M 186 -186 A 264 264 0 0 1 262 36" stroke={secondary} strokeWidth="4.2" strokeLinecap="round" strokeOpacity={0.96 * opScale} />
        <path d="M -194 178 A 264 264 0 0 1 -260 -46" stroke={primary} strokeWidth="4.0" strokeLinecap="round" strokeOpacity={0.94 * opScale} />
        <path d="M -70 -248 A 256 256 0 0 1 132 -218" stroke={tertiary} strokeWidth="3.2" strokeLinecap="round" strokeOpacity={0.9 * opScale} />
        <path d="M 90 236 A 252 252 0 0 1 -118 222" stroke={extraHex} strokeWidth="3.0" strokeLinecap="round" strokeOpacity={0.85 * opScale} />
        <path d="M 142 142 A 200 200 0 0 1 -36 196" stroke={highlight} strokeWidth="2.4" strokeLinecap="round" strokeOpacity={0.88 * opScale} />
        <path d="M -142 -142 A 200 200 0 0 1 36 -196" stroke={secondary} strokeWidth="2.4" strokeLinecap="round" strokeOpacity={0.88 * opScale} />
      </g>

      {/* =====================================================================
       * LAYER 3 & 4 (ARCHETYPE-SPECIFIC BESPOKE SACRED GEOMETRY!!)
       * =================================================================== */}

      {/* 1) SOLAR LOTUS (炽金莲华阵): 12-Petal Double Lotus + 24-Ray Sunburst Crown + Flame Seals */}
      {resolved === 'solar-lotus' && (
        <>
          <g className="astrolabe-spin-ccw" filter={vibrant && useBloom ? `url(#arrBloom-${uid})` : undefined}>
            {/* 24-Ray Solar Burst Star */}
            <polygon points={starPoints(238, 198, 24)} stroke={secondary} strokeOpacity={0.68 * opScale} strokeWidth="1.2" />
            {/* 12 Sculpted Double-Layered Sacred Lotus Petals */}
            {spokes12.map((deg) => (
              <g key={deg} transform={`rotate(${deg})`}>
                <path
                  d="M 0 -224 C 24 -194 26 -160 0 -138 C -26 -160 -24 -194 0 -224 Z"
                  stroke={`url(#arrGradA-${uid})`}
                  fill={primary}
                  fillOpacity={0.07}
                  strokeOpacity={0.84 * opScale}
                  strokeWidth="1.45"
                />
                <path
                  d="M 0 -206 C 12 -186 13 -164 0 -148 C -13 -164 -12 -186 0 -206 Z"
                  stroke={tertiary}
                  strokeOpacity={0.72 * opScale}
                  strokeWidth="1"
                />
              </g>
            ))}
            {/* 6 Orbiting Miniature Solar Sub-Seals */}
            {subSealAngles6.map((deg) => {
              const rad = (deg * Math.PI) / 180
              const cx = Math.cos(rad) * 246
              const cy = Math.sin(rad) * 246
              return (
                <g key={deg} transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)})`}>
                  <circle r="16" fill={isGallery ? '#FAF9F5' : '#160E09'} stroke={secondary} strokeWidth="1.4" strokeOpacity={0.9 * opScale} />
                  <polygon points={starPoints(11, 5, 6)} stroke={tertiary} strokeWidth="1" fill={highlight} fillOpacity={0.35} />
                </g>
              )
            })}
          </g>
          <g className="astrolabe-spin-cw">
            <circle cx="0" cy="0" r="144" stroke={secondary} strokeOpacity={0.78 * opScale} strokeWidth="1.6" />
            <polygon points={polyPoints(140, 3, -90)} stroke={secondary} strokeOpacity={0.8 * opScale} strokeWidth="1.45" />
            <polygon points={polyPoints(140, 3, 90)} stroke={tertiary} strokeOpacity={0.78 * opScale} strokeWidth="1.45" />
            <polygon points={starPoints(112, 74, 12)} stroke={highlight} strokeOpacity={0.55 * opScale} strokeWidth="1" />
          </g>
        </>
      )}

      {/* 2) AZURE ASTROLABE (苍穹浑仪阵): 36-Tooth Mechanical Tourbillon Gear + Twin Ellipses + 6 Observatory Sub-Seals */}
      {resolved === 'azure-astrolabe' && (
        <>
          <g className="astrolabe-spin-ccw" filter={vibrant && useBloom ? `url(#arrBloom-${uid})` : undefined}>
            {/* 36 Precision Tourbillon Gear Teeth */}
            <polygon points={starPoints(212, 194, 36)} stroke={secondary} strokeOpacity={0.74 * opScale} strokeWidth="1.25" />
            <circle cx="0" cy="0" r="186" stroke={`url(#arrGradB-${uid})`} strokeOpacity={0.78 * opScale} strokeWidth="1.5" />
            {/* Twin Intersecting Celestial Elliptical Orbits */}
            <ellipse cx="0" cy="0" rx="236" ry="118" stroke={secondary} strokeOpacity={0.52 * opScale} strokeWidth="1.25" transform="rotate(28)" />
            <ellipse cx="0" cy="0" rx="236" ry="118" stroke={tertiary} strokeOpacity={0.48 * opScale} strokeWidth="1.25" transform="rotate(-28)" />
            {/* 6 Ringed Armillary Sub-Seals */}
            {subSealAngles6.map((deg, idx) => {
              const rad = (deg * Math.PI) / 180
              const r = idx % 2 === 0 ? 244 : 186
              const cx = Math.cos(rad) * r
              const cy = Math.sin(rad) * r
              return (
                <g key={deg} transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)})`}>
                  <circle r="15" fill={isGallery ? '#FAF9F5' : '#081320'} stroke={idx % 2 === 0 ? secondary : tertiary} strokeWidth="1.45" />
                  <circle r="9" stroke={primary} strokeWidth="0.9" strokeDasharray="3 3" />
                  <rect x="-3.4" y="-3.4" width="6.8" height="6.8" fill={highlight} transform="rotate(45)" />
                </g>
              )
            })}
          </g>
          <g className="astrolabe-spin-cw">
            <polygon points={polyPoints(162, 4, 0)} stroke={secondary} strokeOpacity={0.82 * opScale} strokeWidth="1.45" />
            <polygon points={polyPoints(162, 4, 45)} stroke={tertiary} strokeOpacity={0.78 * opScale} strokeWidth="1.45" />
            <polygon points={starPoints(130, 82, 8)} stroke={highlight} strokeOpacity={0.62 * opScale} strokeWidth="1.1" />
            <circle cx="0" cy="0" r="102" stroke={primary} strokeOpacity={0.66 * opScale} strokeWidth="1.3" />
          </g>
        </>
      )}

      {/* 3) JADE BOTANICAL (翡翠青莲阵): 16-Petal Gossamer Filigree Mandala + 8 Jade Crystal Prisms */}
      {resolved === 'jade-botanical' && (
        <>
          <g className="astrolabe-spin-ccw" filter={vibrant && useBloom ? `url(#arrBloom-${uid})` : undefined}>
            {Array.from({ length: 16 }, (_, i) => i * 22.5).map((deg) => (
              <g key={deg} transform={`rotate(${deg})`}>
                <path
                  d="M 0 -244 Q 18 -204 0 -164 Q -18 -204 0 -244 Z"
                  stroke={deg % 45 === 0 ? secondary : primary}
                  fill={secondary}
                  fillOpacity={0.06}
                  strokeOpacity={0.78 * opScale}
                  strokeWidth={deg % 45 === 0 ? 1.45 : 1}
                />
              </g>
            ))}
            {/* 8 Beveled Jade Prism Shards Orbiting */}
            {subSealAngles8.map((deg, idx) => {
              const rad = (deg * Math.PI) / 180
              const cx = Math.cos(rad) * 246
              const cy = Math.sin(rad) * 246
              return (
                <g key={deg} transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${deg + 90})`}>
                  <polygon
                    points="0,-16 8,0 0,16 -8,0"
                    fill={isGallery ? '#FAF9F5' : '#081C1A'}
                    stroke={idx % 2 === 0 ? secondary : tertiary}
                    strokeWidth="1.5"
                  />
                  <circle r="3" fill={highlight} />
                </g>
              )
            })}
          </g>
          <g className="astrolabe-spin-cw">
            <circle cx="0" cy="0" r="164" stroke={`url(#arrGradA-${uid})`} strokeOpacity={0.82 * opScale} strokeWidth="1.6" />
            <polygon points={starPoints(160, 108, 12)} stroke={secondary} strokeOpacity={0.72 * opScale} strokeWidth="1.25" />
            <polygon points={polyPoints(124, 6, 0)} stroke={tertiary} strokeOpacity={0.75 * opScale} strokeWidth="1.2" />
            <polygon points={polyPoints(124, 6, 30)} stroke={primary} strokeOpacity={0.72 * opScale} strokeWidth="1.2" />
          </g>
        </>
      )}

      {/* 4) CRIMSON ECLIPSE (绯红日蚀阵): Gothic Rose-Window 16-Arch Tracery + 8 Cardinal Sword Pointers */}
      {resolved === 'crimson-eclipse' && (
        <>
          <g className="astrolabe-spin-ccw" filter={vibrant && useBloom ? `url(#arrBloom-${uid})` : undefined}>
            {/* Gothic Rose-Window Lancet Arches */}
            {Array.from({ length: 16 }, (_, i) => i * 22.5).map((deg) => (
              <g key={deg} transform={`rotate(${deg})`}>
                <path
                  d="M -22 -174 L -14 -218 Q 0 -248 14 -218 L 22 -174"
                  stroke={deg % 45 === 0 ? tertiary : secondary}
                  strokeOpacity={0.78 * opScale}
                  strokeWidth={deg % 45 === 0 ? 1.55 : 1.05}
                />
                <circle cx="0" cy="-212" r="5" stroke={highlight} strokeOpacity={0.68 * opScale} strokeWidth="1" />
              </g>
            ))}
            {/* 8 Sharp Sword-Finial Pointers */}
            {subSealAngles8.map((deg) => (
              <g key={deg} transform={`rotate(${deg})`}>
                <polygon
                  points="0,-292 6,-244 0,-232 -6,-244"
                  fill={deg % 90 === 0 ? tertiary : primary}
                  fillOpacity={0.82 * opScale}
                />
              </g>
            ))}
          </g>
          <g className="astrolabe-spin-cw">
            <circle cx="0" cy="0" r="172" stroke={`url(#arrGradA-${uid})`} strokeOpacity={0.86 * opScale} strokeWidth="1.8" />
            <polygon points={starPoints(168, 72, 6)} stroke={tertiary} strokeOpacity={0.82 * opScale} strokeWidth="1.45" />
            <polygon points={starPoints(142, 92, 6, 30)} stroke={secondary} strokeOpacity={0.74 * opScale} strokeWidth="1.2" />
            <circle cx="0" cy="0" r="98" stroke={highlight} strokeOpacity={0.58 * opScale} strokeWidth="1.15" />
          </g>
        </>
      )}

      {/* 5) AMETHYST PRISM (紫晶棱镜阵): 12 Crystal Crown Shards + Sacred 6-Circle Flower-of-Light Web */}
      {resolved === 'amethyst-prism' && (
        <>
          <g className="astrolabe-spin-ccw" filter={vibrant && useBloom ? `url(#arrBloom-${uid})` : undefined}>
            {/* 12 Faceted Crystal Prism Shards Crown */}
            {spokes12.map((deg, idx) => (
              <g key={deg} transform={`rotate(${deg})`}>
                <polygon
                  points="0,-288 12,-234 0,-210 -12,-234"
                  fill={idx % 2 === 0 ? primary : tertiary}
                  fillOpacity={0.14}
                  stroke={idx % 2 === 0 ? secondary : tertiary}
                  strokeOpacity={0.86 * opScale}
                  strokeWidth="1.4"
                />
                <line x1="0" y1="-288" x2="0" y2="-210" stroke={highlight} strokeOpacity={0.62 * opScale} strokeWidth="0.9" />
              </g>
            ))}
            {/* Sacred 6-Circle Flower-of-Light Interlocking Rings */}
            {subSealAngles6.map((deg, idx) => {
              const rad = (deg * Math.PI) / 180
              return (
                <circle
                  key={deg}
                  cx={(Math.cos(rad) * 108).toFixed(1)}
                  cy={(Math.sin(rad) * 108).toFixed(1)}
                  r="108"
                  stroke={idx % 2 === 0 ? secondary : tertiary}
                  strokeOpacity={0.44 * opScale}
                  strokeWidth="1.15"
                />
              )
            })}
          </g>
          <g className="astrolabe-spin-cw">
            <polygon points={polyPoints(170, 6, 0)} stroke={secondary} strokeOpacity={0.82 * opScale} strokeWidth="1.45" />
            <polygon points={polyPoints(170, 6, 30)} stroke={tertiary} strokeOpacity={0.8 * opScale} strokeWidth="1.45" />
            <polygon points={starPoints(138, 66, 8)} stroke={highlight} strokeOpacity={0.65 * opScale} strokeWidth="1.1" />
          </g>
        </>
      )}

      {/* 6) LUNAR SILVER (银月朔望阵): 8 Orbiting Sculpted Lunar Phases + 12-Point Frost Crystal Star */}
      {resolved === 'lunar-silver' && (
        <>
          <g className="astrolabe-spin-ccw" filter={vibrant && useBloom ? `url(#arrBloom-${uid})` : undefined}>
            <circle cx="0" cy="0" r="236" stroke={secondary} strokeOpacity={0.65 * opScale} strokeWidth="1.3" strokeDasharray="8 6" />
            {/* 8 Sculpted Lunar Phases Orbiting Around the Perimeter */}
            {subSealAngles8.map((deg, idx) => {
              const rad = (deg * Math.PI) / 180
              const cx = Math.cos(rad) * 236
              const cy = Math.sin(rad) * 236
              const phaseFill = idx === 0 ? 1 : idx === 4 ? 0.12 : 0.65
              return (
                <g key={deg} transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)})`}>
                  <circle r="14" fill={isGallery ? '#EEF3FA' : '#0B121D'} stroke={secondary} strokeWidth="1.45" />
                  <circle r="10.5" fill={highlight} fillOpacity={phaseFill * opScale} />
                  {idx !== 0 && idx !== 4 && (
                    <circle
                      cx={idx < 4 ? 4.2 : -4.2}
                      cy="0"
                      r="9.5"
                      fill={isGallery ? '#EEF3FA' : '#0B121D'}
                    />
                  )}
                </g>
              )
            })}
            {/* 24-Ray Moonlight Frost Star */}
            <polygon points={starPoints(196, 152, 24)} stroke={tertiary} strokeOpacity={0.58 * opScale} strokeWidth="1.05" />
          </g>
          <g className="astrolabe-spin-cw">
            <circle cx="0" cy="0" r="154" stroke={`url(#arrGradB-${uid})`} strokeOpacity={0.82 * opScale} strokeWidth="1.6" />
            <polygon points={starPoints(150, 74, 12)} stroke={highlight} strokeOpacity={0.76 * opScale} strokeWidth="1.25" />
            <polygon points={polyPoints(118, 6, 0)} stroke={tertiary} strokeOpacity={0.7 * opScale} strokeWidth="1.15" />
            <polygon points={polyPoints(118, 6, 30)} stroke={secondary} strokeOpacity={0.7 * opScale} strokeWidth="1.15" />
          </g>
        </>
      )}

      {/* =====================================================================
       * LAYER 5 (TWINKLING DIAMOND STARBURST SPARKLES)
       * =================================================================== */}
      {stars.map((st, idx) => (
        <path
          key={idx}
          className={st.cls}
          d={`M ${st.x} ${st.y - st.s} Q ${st.x} ${st.y} ${st.x + st.s} ${st.y} Q ${st.x} ${st.y} ${st.x} ${st.y + st.s} Q ${st.x} ${st.y} ${st.x - st.s} ${st.y} Q ${st.x} ${st.y} ${st.x} ${st.y - st.s} Z`}
          fill={idx % 3 === 0 ? highlight : idx % 3 === 1 ? secondary : tertiary}
        />
      ))}
    </svg>
  )
}
