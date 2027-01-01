import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import type { SeedDeck, VaultItem, VaultTheme } from '../types/vault'
import { vaultAudio } from '../utils/vaultAudio'
import { Icon } from './Icons'

interface ColorConstellationViewProps {
  decks: SeedDeck[]
  theme: VaultTheme
  onHoverAmbient: (hex: string | null) => void
  onOpenDirectCard: (deckId: string, itemIndex: number) => void
  onBackToShelf: () => void
}

interface StarNode {
  item: VaultItem
  deck: SeedDeck
  itemIndex: number
  hue: number // 0..360
  sat: number // 0..100
  lum: number // 0..100
  x: number // Canvas virtual coords centered at (0,0)
  y: number
  w: number
  h: number
}

const WORLD_RADIUS = 520

const HUE_SECTORS = [
  { deg: 0, label: '绯红', hex: '#D9544D' },
  { deg: 42, label: '暖金', hex: '#DFAA4E' },
  { deg: 92, label: '青芽', hex: '#76B962' },
  { deg: 158, label: '葱绿', hex: '#39C5BB' },
  { deg: 208, label: '冰蓝', hex: '#5D9CE6' },
  { deg: 266, label: '暮紫', hex: '#9D72DE' },
  { deg: 322, label: '玫瑰', hex: '#D46A9A' },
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
  if (Number.isNaN(num)) return [0, 0, 50]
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
 * Compute polar 360-deg Hue x Chroma/Luminance coordinates with collision relaxation
 * so every artwork sits faithfully in its color cluster with zero messy overlap.
 */
function buildConstellationNodes(decks: SeedDeck[]): StarNode[] {
  const nodes: StarNode[] = []

  for (const deck of decks) {
    deck.items.forEach((item, itemIndex) => {
      const [hue, sat, lum] = hexToHsl(item.ambientHex)
      const isLand = item.width > item.height * 1.15
      const w = isLand ? 86 : 64
      const h = isLand ? 58 : 84

      // Low-saturation silver/ink artworks orbit inner ring; vivid chromatic works radiate outward
      const normSat = Math.min(1, sat / 82)
      const lumBias = (lum - 50) * 0.0022
      const baseRadius =
        sat < 14
          ? 70 + (lum / 100) * 95
          : 155 + normSat * (WORLD_RADIUS - 195) + lumBias * 80
      // Convert hue so 0 deg = 12 o'clock (top) rotating clockwise
      const rad = ((hue - 90) * Math.PI) / 180
      const jitter = ((itemIndex % 5) - 2) * 3.5

      nodes.push({
        item,
        deck,
        itemIndex,
        hue,
        sat,
        lum,
        x: Math.cos(rad) * baseRadius + jitter,
        y: Math.sin(rad) * baseRadius - jitter * 0.7,
        w,
        h,
      })
    })
  }

  // Deterministic gentle collision-relaxation (24 passes) keeping nodes near their true polar slots
  const anchors = nodes.map((n) => ({ x: n.x, y: n.y }))
  for (let pass = 0; pass < 24; pass++) {
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i]
        const b = nodes[j]
        const dx = b.x - a.x
        const dy = b.y - a.y
        const minX = (a.w + b.w) * 0.54 + 14
        const minY = (a.h + b.h) * 0.54 + 14
        const ox = minX - Math.abs(dx)
        const oy = minY - Math.abs(dy)
        if (ox > 0 && oy > 0) {
          const dist = Math.hypot(dx, dy) || 0.01
          const push = Math.min(ox, oy) * 0.42
          const nx = dx / dist
          const ny = dy / dist
          a.x -= nx * push
          a.y -= ny * push
          b.x += nx * push
          b.y += ny * push
        }
      }
    }
    // Gentle spring back toward true hue/chroma anchor + boundary clamp
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i]
      n.x += (anchors[i].x - n.x) * 0.045
      n.y += (anchors[i].y - n.y) * 0.045
      const r = Math.hypot(n.x, n.y)
      if (r > WORLD_RADIUS) {
        const s = WORLD_RADIUS / r
        n.x *= s
        n.y *= s
      }
    }
  }

  return nodes
}

export function ColorConstellationView({
  decks,
  theme,
  onHoverAmbient,
  onOpenDirectCard,
  onBackToShelf,
}: ColorConstellationViewProps) {
  const isGallery = theme === 'gallery'
  const stageRef = useRef<HTMLDivElement | null>(null)
  const nodes = useMemo(() => buildConstellationNodes(decks), [decks])

  const [zoom, setZoom] = useState(0.56)
  const [fitZoom, setFitZoom] = useState(0.56)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isPanning, setIsPanning] = useState(false)
  const [spotlightDeckId, setSpotlightDeckId] = useState<string | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  const panStartRef = useRef<{ x: number; y: number; origX: number; origY: number } | null>(null)
  const movedRef = useRef(false)
  const pinchRef = useRef<{ dist: number; origZoom: number } | null>(null)
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map())

  const hoveredNode = useMemo(
    () => (hoveredId ? nodes.find((n) => n.item.id === hoveredId) ?? null : null),
    [hoveredId, nodes],
  )

  // Compute gossamer constellation edges between nearest chromatic neighbors (or within spotlighted deck)
  const edges = useMemo(() => {
    const segs: Array<{ x1: number; y1: number; x2: number; y2: number; hex: string; strong: boolean }> =
      []
    if (spotlightDeckId) {
      const subset = nodes
        .filter((n) => n.deck.id === spotlightDeckId)
        .sort((a, b) => a.hue - b.hue)
      for (let i = 0; i < subset.length - 1; i++) {
        segs.push({
          x1: subset[i].x,
          y1: subset[i].y,
          x2: subset[i + 1].x,
          y2: subset[i + 1].y,
          hex: subset[i].deck.accent,
          strong: true,
        })
      }
      return segs
    }

    for (let i = 0; i < nodes.length; i++) {
      let bestJ = -1
      let bestD = 175
      for (let j = i + 1; j < nodes.length; j++) {
        const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y)
        if (d < bestD) {
          bestD = d
          bestJ = j
        }
      }
      if (bestJ !== -1) {
        segs.push({
          x1: nodes[i].x,
          y1: nodes[i].y,
          x2: nodes[bestJ].x,
          y2: nodes[bestJ].y,
          hex: nodes[i].item.ambientHex,
          strong: false,
        })
      }
    }
    return segs
  }, [nodes, spotlightDeckId])

  // Auto-fit initial zoom to container bounds so all 7 hue labels fit cleanly on both desktop and 390px mobile
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const minDim = Math.min(rect.width, rect.height)
    const ideal = Math.max(0.26, Math.min(0.84, Number(((minDim - 24) / ((WORLD_RADIUS + 76) * 2)).toFixed(2))))
    setFitZoom(ideal)
    setZoom(ideal)
  }, [])

  // Non-passive wheel zoom on the Constellation stage so scrolling zooms smoothly without moving page
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const factor = e.deltaY < 0 ? 1.1 : 0.91
      setZoom((z) => Math.max(0.26, Math.min(2.5, Number((z * factor).toFixed(3)))))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values())
      pinchRef.current = {
        dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
        origZoom: zoom,
      }
      panStartRef.current = null
      return
    }
    movedRef.current = false
    panStartRef.current = { x: e.clientX, y: e.clientY, origX: pan.x, origY: pan.y }
    setIsPanning(true)
  }

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    }
    if (activePointersRef.current.size === 2 && pinchRef.current) {
      const pts = Array.from(activePointersRef.current.values())
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)
      if (pinchRef.current.dist > 10) {
        const nextZ = pinchRef.current.origZoom * (dist / pinchRef.current.dist)
        setZoom(Math.max(0.55, Math.min(2.5, nextZ)))
      }
      return
    }
    if (!panStartRef.current) return
    const dx = e.clientX - panStartRef.current.x
    const dy = e.clientY - panStartRef.current.y
    if (Math.hypot(dx, dy) > 5) movedRef.current = true
    setPan({ x: panStartRef.current.origX + dx, y: panStartRef.current.origY + dy })
  }

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(e.pointerId)
    if (activePointersRef.current.size < 2) pinchRef.current = null
    if (activePointersRef.current.size === 0) {
      panStartRef.current = null
      setIsPanning(false)
    }
  }

  const resetView = () => {
    setZoom(fitZoom)
    setPan({ x: 0, y: 0 })
  }

  const ink = isGallery ? 'text-[#141312]' : 'text-[#F6F0E6]'
  const muted = isGallery ? 'text-[#2B2825]/60' : 'text-[#E7DAC6]/60'

  return (
    <section className="mx-auto flex w-full max-w-[1320px] flex-1 flex-col px-4 pt-3 pb-8 sm:px-10 sm:pb-10">
      {/* Header Row: Title + Deck Spotlight Filter Chips */}
      <div className="mb-3 flex flex-col justify-between gap-2.5 sm:mb-4 sm:gap-3 lg:flex-row lg:items-end">
        <div>
          <p className={`font-mono-tech text-[10.5px] tracking-[0.2em] uppercase ${muted}`}>
            360° CHROMATIC CONSTELLATION · 全馆色相星图（{nodes.length} 颗藏品星点）
          </p>
          <h2 className={`font-editorial mt-1 text-[22px] font-medium tracking-[0.06em] sm:text-[28px] ${ink}`}>
            按色相与饱和度铺开整座藏馆
          </h2>
        </div>

        {/* Deck Spotlight Chips */}
        <div className="flex max-w-full flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <button
            type="button"
            onClick={() => setSpotlightDeckId(null)}
            className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-[11.5px] transition ${
              spotlightDeckId === null
                ? isGallery
                  ? 'border-[#141312] bg-[#141312] text-[#F9F8F4] font-medium'
                  : 'border-[#DFBD82] bg-[#DFBD82] text-[#14100C] font-medium'
                : isGallery
                  ? 'border-[#141312]/14 bg-white/85 text-[#141312]/72 hover:text-[#141312]'
                  : 'border-white/14 bg-white/5 text-[#E7DAC6]/72 hover:text-[#F6F0E6]'
            }`}
          >
            全部星群
          </button>
          {decks.map((d) => {
            const active = spotlightDeckId === d.id
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setSpotlightDeckId(active ? null : d.id)}
                className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11.5px] transition ${
                  active
                    ? isGallery
                      ? 'border-[#141312] bg-[#141312] text-[#F9F8F4] font-medium'
                      : 'border-[#DFBD82]/60 bg-white/14 text-[#F6F0E6] font-medium'
                    : isGallery
                      ? 'border-[#141312]/12 bg-white/80 text-[#141312]/72 hover:bg-white'
                      : 'border-white/12 bg-white/[0.04] text-[#E7DAC6]/72 hover:bg-white/10'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: d.accent }}
                />
                <span>{d.titleZh}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Interactive Pannable & Zoomable Chromatic Starfield Stage */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative h-[60vh] min-h-[420px] w-full overflow-hidden rounded-[24px] border select-none touch-none sm:h-[68vh] sm:min-h-[540px] ${
          isPanning ? 'cursor-grabbing' : 'cursor-grab'
        } ${
          isGallery
            ? 'border-[#141312]/14 bg-[#FAF9F5] shadow-[inset_0_0_60px_rgba(20,18,16,0.04)]'
            : 'border-[#E6C792]/16 bg-[#0B0908] shadow-[inset_0_0_100px_rgba(0,0,0,0.85)]'
        }`}
      >
        {/* Subtle Deep Nebula Aura */}
        <div
          className="pointer-events-none absolute inset-0 transition-all duration-700"
          style={{
            background: hoveredNode
              ? isGallery
                ? `radial-gradient(circle at 50% 50%, ${hoveredNode.item.ambientHex}1a 0%, transparent 62%)`
                : `radial-gradient(circle at 50% 50%, ${hoveredNode.item.ambientHex}28 0%, transparent 65%)`
              : isGallery
                ? 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.9) 0%, transparent 72%)'
                : 'radial-gradient(circle at 50% 50%, rgba(212,175,114,0.07) 0%, transparent 68%)',
          }}
        />

        {/* World Transform Layer (Centered at 50% 50%) */}
        <div
          className="absolute top-1/2 left-1/2"
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            transformOrigin: '0 0',
            transition: isPanning ? 'none' : 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Architectural Chromatic Astrolabe SVG Rings, Spokes & Constellation Filaments */}
          <svg
            width={WORLD_RADIUS * 2 + 240}
            height={WORLD_RADIUS * 2 + 240}
            viewBox={`${-(WORLD_RADIUS + 120)} ${-(WORLD_RADIUS + 120)} ${(WORLD_RADIUS + 120) * 2} ${(WORLD_RADIUS + 120) * 2}`}
            className="pointer-events-none absolute"
            style={{
              left: -(WORLD_RADIUS + 120),
              top: -(WORLD_RADIUS + 120),
            }}
          >
            {/* Concentric Chroma / Saturation Rings */}
            {[160, 330, WORLD_RADIUS].map((r, ri) => (
              <circle
                key={r}
                cx={0}
                cy={0}
                r={r}
                fill="none"
                stroke={isGallery ? 'rgba(20,19,18,0.1)' : 'rgba(230,199,146,0.14)'}
                strokeWidth={ri === 2 ? 1.2 : 0.9}
                strokeDasharray={ri === 1 ? '4 6' : undefined}
              />
            ))}

            {/* 7 Hue Compass Spokes + Labels */}
            {HUE_SECTORS.map((sec) => {
              const rad = ((sec.deg - 90) * Math.PI) / 180
              const xOuter = Math.cos(rad) * (WORLD_RADIUS + 14)
              const yOuter = Math.sin(rad) * (WORLD_RADIUS + 14)
              const xText = Math.cos(rad) * (WORLD_RADIUS + 42)
              const yText = Math.sin(rad) * (WORLD_RADIUS + 42)
              return (
                <g key={sec.deg}>
                  <line
                    x1={Math.cos(rad) * 44}
                    y1={Math.sin(rad) * 44}
                    x2={xOuter}
                    y2={yOuter}
                    stroke={isGallery ? 'rgba(20,19,18,0.07)' : 'rgba(230,199,146,0.09)'}
                    strokeWidth={0.9}
                  />
                  <circle cx={xOuter} cy={yOuter} r={4} fill={sec.hex} opacity={0.85} />
                  <text
                    x={xText}
                    y={yText + 4}
                    textAnchor="middle"
                    fill={isGallery ? 'rgba(20,19,18,0.58)' : 'rgba(243,236,225,0.62)'}
                    fontSize={13}
                    fontFamily="PingFang SC, Microsoft YaHei, sans-serif"
                  >
                    {sec.label} {sec.deg}°
                  </text>
                </g>
              )
            })}

            {/* Center Core Label */}
            <text
              x={0}
              y={4}
              textAnchor="middle"
              fill={isGallery ? 'rgba(20,19,18,0.34)' : 'rgba(230,199,146,0.34)'}
              fontSize={11}
              letterSpacing={2}
            >
              银墨低饱和核
            </text>

            {/* Gossamer Constellation Filaments */}
            {edges.map((e, ei) => (
              <line
                key={ei}
                x1={e.x1}
                y1={e.y1}
                x2={e.x2}
                y2={e.y2}
                stroke={e.hex}
                strokeOpacity={e.strong ? 0.52 : isGallery ? 0.22 : 0.2}
                strokeWidth={e.strong ? 1.8 : 1}
              />
            ))}
          </svg>

          {/* Artwork Star Nodes */}
          {nodes.map((node) => {
            const isHovered = hoveredId === node.item.id
            const dimmed = spotlightDeckId !== null && node.deck.id !== spotlightDeckId

            return (
              <button
                key={node.item.id}
                type="button"
                onMouseEnter={() => {
                  setHoveredId(node.item.id)
                  onHoverAmbient(node.item.ambientHex)
                  vaultAudio.playCardBrush(0.95 + (node.hue / 360) * 0.25)
                }}
                onMouseLeave={() => {
                  setHoveredId((curr) => (curr === node.item.id ? null : curr))
                  onHoverAmbient(null)
                }}
                onClick={(e) => {
                  e.stopPropagation()
                  if (movedRef.current) return
                  vaultAudio.playSlipcaseSlide()
                  onOpenDirectCard(node.deck.id, node.itemIndex)
                }}
                style={{
                  left: `${node.x}px`,
                  top: `${node.y}px`,
                  width: `${node.w}px`,
                  height: `${node.h}px`,
                  transform: `translate(-50%, -50%) scale(${isHovered ? 1.42 : 1})`,
                  zIndex: isHovered ? 40 : dimmed ? 4 : 12,
                  opacity: dimmed ? 0.16 : 1,
                  boxShadow: isHovered
                    ? isGallery
                      ? `0 18px 34px rgba(18,16,14,0.34), 0 0 0 2.5px ${node.item.ambientHex}`
                      : `0 18px 38px rgba(0,0,0,0.88), 0 0 22px ${node.item.ambientHex}88, 0 0 0 2px ${node.item.ambientHex}`
                    : isGallery
                      ? '0 8px 16px rgba(18,16,14,0.16)'
                      : `0 10px 22px rgba(0,0,0,0.72), 0 0 0 1px ${node.item.ambientHex}55`,
                  transition: 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease, box-shadow 240ms ease',
                }}
                className={`absolute overflow-hidden rounded-[9px] focus:outline-none ${
                  isGallery
                    ? 'border-[2px] border-[#141312]/85 bg-[#141312]'
                    : 'border border-white/16 bg-[#181410]'
                }`}
                title={`${node.item.title} · ${node.deck.titleZh}`}
              >
                <img
                  src={node.item.thumbUrl}
                  alt={node.item.title}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  className="h-full w-full object-cover"
                />
              </button>
            )
          })}
        </div>

        {/* Bottom-Left Floating Museum Specimen Preview Card */}
        <div
          className={`pointer-events-none absolute bottom-5 left-5 z-30 transition-all duration-300 ${
            hoveredNode ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-85'
          }`}
        >
          {hoveredNode ? (
            <div
              className={`flex items-center gap-3.5 rounded-[16px] border p-3 backdrop-blur-xl ${
                isGallery
                  ? 'border-[#141312]/16 bg-white/94 text-[#141312] shadow-lg'
                  : 'border-[#E6C792]/22 bg-[#171310]/92 text-[#F6F0E6] shadow-2xl'
              }`}
            >
              <img
                src={hoveredNode.item.thumbUrl}
                alt={hoveredNode.item.title}
                className="h-16 w-14 shrink-0 rounded-[9px] object-cover shadow"
              />
              <div className="min-w-[165px]">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: hoveredNode.item.ambientHex }}
                  />
                  <span className="font-mono-tech text-[10px] tracking-[0.14em] opacity-68">
                    {hoveredNode.deck.titleZh}
                  </span>
                </div>
                <p className="font-editorial mt-0.5 text-[16px] font-medium">
                  {hoveredNode.item.title}
                </p>
                <div className="mt-1.5 flex items-center gap-1.5">
                  {hoveredNode.item.palette.map((hex, i) => (
                    <span
                      key={i}
                      className="h-2.5 w-2.5 rounded-full border border-white/20"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                  <span className="font-mono-tech ml-1.5 text-[9.5px] opacity-55">
                    H{Math.round(hoveredNode.hue)}° S{Math.round(hoveredNode.sat)}%
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div
              className={`hidden rounded-full border px-3.5 py-1.5 text-[11.5px] backdrop-blur-md sm:block ${
                isGallery
                  ? 'border-[#141312]/14 bg-white/88 text-[#141312]/72'
                  : 'border-white/12 bg-black/55 text-[#E7DAC6]/72'
              }`}
            >
              滚轮缩放 · 拖拽漫游星图 · 悬停预览 · 点击画作直达灯箱
            </div>
          )}
        </div>

        {/* Bottom-Right Zoom & Reset Controls (centered cleanly on mobile) */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className={`absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full border p-1 backdrop-blur-xl sm:right-5 sm:bottom-5 sm:left-auto sm:translate-x-0 ${
            isGallery
              ? 'border-[#141312]/16 bg-white/92 text-[#141312] shadow-md'
              : 'border-[#E6C792]/18 bg-[#18130F]/90 text-[#F6F0E6] shadow-xl'
          }`}
        >
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.26, Number((z * 0.85).toFixed(2))))}
            aria-label="缩小星图"
            title="缩小"
            className="rounded-full p-2 transition hover:bg-current/10"
          >
            <Icon size={14}>
              <line x1="5" y1="12" x2="19" y2="12" />
            </Icon>
          </button>
          <span className="font-mono-tech min-w-[44px] text-center text-[11px] opacity-75">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.5, Number((z * 1.18).toFixed(2))))}
            aria-label="放大星图"
            title="放大"
            className="rounded-full p-2 transition hover:bg-current/10"
          >
            <Icon size={14}>
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </Icon>
          </button>
          <button
            type="button"
            onClick={resetView}
            className="rounded-full px-2.5 py-1 text-[11px] transition hover:bg-current/10"
            title="重置缩放与居中"
          >
            归位
          </button>
          <button
            type="button"
            onClick={onBackToShelf}
            className={`ml-0.5 rounded-full px-3 py-1 text-[11px] font-medium transition ${
              isGallery
                ? 'bg-[#141312] text-[#F9F8F4] hover:bg-[#2C2A27]'
                : 'bg-[#DFBD82] text-[#14100C] hover:bg-[#EBD09F]'
            }`}
          >
            回书架
          </button>
        </div>
      </div>
    </section>
  )
}
