import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import type { SeedDeck, VaultItem, VaultTheme } from '../types/vault'
import { vaultAudio } from '../utils/vaultAudio'
import { CelestialAstrolabeSvg } from './CelestialAstrolabeSvg'
import { Icon } from './Icons'

interface OrbitRingGalleryProps {
  decks: SeedDeck[]
  theme: VaultTheme
  onHoverAmbient: (hex: string | null) => void
  onOpenDirectCard: (deckId: string, itemIndex: number) => void
  onBackToShelf: () => void
}

interface RingEntry {
  item: VaultItem
  deck: SeedDeck
  itemIndex: number
  tier: number // -1 top, 0 center, +1 bottom
  angleDeg: number
  radius: number
  yOffset: number
}

/**
 * 3D Circular Ring Photo Wall (3D 环幕照片墙):
 * - All artworks arranged into a true 360-deg 3D cylindrical orbit ring (1 tier for single deck, 3 tiers for full vault)
 * - Smooth rAF inertia drag-spin, non-passive mouse-wheel orbit, gentle autonomous drift, subtle vertical pitch
 * - Center horizontal celestial astrolabe ring anchoring the 3D cylinder
 */
export function OrbitRingGallery({
  decks,
  theme,
  onHoverAmbient,
  onOpenDirectCard,
  onBackToShelf,
}: OrbitRingGalleryProps) {
  const isGallery = theme === 'gallery'
  const stageRef = useRef<HTMLDivElement | null>(null)
  const cylinderRef = useRef<HTMLDivElement | null>(null)

  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(null)
  const [autoSpin, setAutoSpin] = useState(true)
  const [cameraMode, setCameraMode] = useState<'close' | 'standard' | 'wide'>('standard')
  const [hoveredEntry, setHoveredEntry] = useState<RingEntry | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  // Smooth rAF physics state kept in refs for 60fps zero-re-render spinning
  const rotYRef = useRef(0)
  const velYRef = useRef(0)
  const pitchXRef = useRef(-4)
  const targetPitchXRef = useRef(-4)
  const draggingRef = useRef(false)
  const movedRef = useRef(false)
  const lastXRef = useRef(0)
  const autoSpinRef = useRef(true)
  const hoveredRef = useRef(false)
  const cameraZRef = useRef(-180)

  useEffect(() => {
    autoSpinRef.current = autoSpin
  }, [autoSpin])

  useEffect(() => {
    hoveredRef.current = Boolean(hoveredEntry)
  }, [hoveredEntry])

  // Build circular 3D ring placements
  const { entries, isMultiTier, cardW, cardH, baseCameraZ } = useMemo(() => {
    const flat: Array<{ item: VaultItem; deck: SeedDeck; itemIndex: number }> = []
    const targetDecks = selectedDeckId
      ? decks.filter((d) => d.id === selectedDeckId)
      : decks

    for (const d of targetDecks) {
      d.items.forEach((item, itemIndex) => flat.push({ item, deck: d, itemIndex }))
    }

    const total = flat.length
    if (total === 0) {
      return { entries: [] as RingEntry[], isMultiTier: false, cardW: 160, cardH: 210, baseCameraZ: -180 }
    }

    // Single deck or <= 16 cards -> Dramatic 1-tier eye-level 360-deg ring of large cards
    if (total <= 16) {
      const w = 186
      const h = 248
      const circumference = Math.max(total, 6) * (w + 34)
      const r = Math.max(360, Math.min(640, Math.round(circumference / (2 * Math.PI))))
      const placed: RingEntry[] = flat.map((f, idx) => ({
        ...f,
        tier: 0,
        angleDeg: (idx / total) * 360,
        radius: r,
        yOffset: 0,
      }))
      return { entries: placed, isMultiTier: false, cardW: w, cardH: h, baseCameraZ: -(r - 220) }
    }

    // Full vault (17+ cards) -> Architectural 3-tier 360-deg cylindrical gallery wall!
    const w = 132
    const h = 172
    const perTier = Math.ceil(total / 3)
    const circumference = Math.max(perTier, 10) * (w + 26)
    const r = Math.max(460, Math.min(680, Math.round(circumference / (2 * Math.PI))))
    const tierY = [-188, 0, 188]
    const tierPhase = [0, 180 / perTier, 90 / perTier]

    const placed: RingEntry[] = flat.map((f, idx) => {
      const tierIdx = idx % 3
      const slotInTier = Math.floor(idx / 3)
      const countInTier = Math.ceil((total - tierIdx) / 3)
      const angleDeg = (slotInTier / Math.max(1, countInTier)) * 360 + tierPhase[tierIdx]
      return {
        ...f,
        tier: tierIdx - 1,
        angleDeg,
        radius: r,
        yOffset: tierY[tierIdx],
      }
    })

    return { entries: placed, isMultiTier: true, cardW: w, cardH: h, baseCameraZ: -(r - 120) }
  }, [decks, selectedDeckId])

  useEffect(() => {
    const offset = cameraMode === 'close' ? 160 : cameraMode === 'wide' ? -240 : 0
    cameraZRef.current = baseCameraZ + offset
  }, [baseCameraZ, cameraMode])

  // 60fps 3D Cylinder Orbit Animation Loop
  useEffect(() => {
    let rafId = 0
    const loop = () => {
      if (!draggingRef.current) {
        rotYRef.current += velYRef.current
        velYRef.current *= 0.93
        if (Math.abs(velYRef.current) < 0.004) velYRef.current = 0

        if (autoSpinRef.current && !hoveredRef.current) {
          rotYRef.current += 0.14
        }
      }
      pitchXRef.current += (targetPitchXRef.current - pitchXRef.current) * 0.08

      const cyl = cylinderRef.current
      if (cyl) {
        cyl.style.transform = `translate3d(0, 0, ${cameraZRef.current}px) rotateX(${pitchXRef.current.toFixed(2)}deg) rotateY(${rotYRef.current.toFixed(2)}deg)`
      }
      rafId = window.requestAnimationFrame(loop)
    }
    rafId = window.requestAnimationFrame(loop)
    return () => window.cancelAnimationFrame(rafId)
  }, [])

  // Non-passive wheel listener to spin the 3D ring smoothly
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      velYRef.current += delta * 0.014
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    draggingRef.current = true
    movedRef.current = false
    lastXRef.current = e.clientX
    velYRef.current = 0
    setIsDragging(true)
  }

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = stageRef.current
    if (el) {
      const rect = el.getBoundingClientRect()
      const ny = (e.clientY - rect.top) / rect.height - 0.5
      targetPitchXRef.current = Math.max(-14, Math.min(10, -ny * 18 - 2))
    }
    if (!draggingRef.current) return
    const dx = e.clientX - lastXRef.current
    lastXRef.current = e.clientX
    if (Math.abs(dx) > 2) movedRef.current = true
    const step = dx * 0.24
    rotYRef.current += step
    velYRef.current = step * 0.65
  }

  const handlePointerUp = () => {
    draggingRef.current = false
    setIsDragging(false)
  }

  const ink = isGallery ? 'text-[#141312]' : 'text-[#F6F0E6]'
  const muted = isGallery ? 'text-[#2B2825]/60' : 'text-[#E7DAC6]/60'

  return (
    <section className="mx-auto flex w-full max-w-[1320px] flex-1 flex-col px-6 pt-3 pb-10 sm:px-10">
      {/* Header Row: Title + Single-Deck / Full-Vault Ring Selector */}
      <div className="mb-4 flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
        <div>
          <p className={`font-mono-tech text-[10.5px] tracking-[0.2em] uppercase ${muted}`}>
            3D ORBIT RING WALL · 3D 环幕照片墙（{entries.length} 张藏品环绕成圈）
          </p>
          <h2
            className={`font-editorial mt-1 text-[24px] font-medium tracking-[0.06em] sm:text-[28px] ${ink}`}
          >
            {isMultiTier ? '三层环幕，步入光影圆阵' : '单盒星环，360° 环视赏画'}
          </h2>
        </div>

        {/* Deck Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedDeckId(null)}
            className={`rounded-full border px-3 py-1 text-[11.5px] transition ${
              selectedDeckId === null
                ? isGallery
                  ? 'border-[#141312] bg-[#141312] text-[#F9F8F4] font-medium'
                  : 'border-[#DFBD82] bg-[#DFBD82] text-[#14100C] font-medium'
                : isGallery
                  ? 'border-[#141312]/14 bg-white/85 text-[#141312]/72 hover:text-[#141312]'
                  : 'border-white/14 bg-white/5 text-[#E7DAC6]/72 hover:text-[#F6F0E6]'
            }`}
          >
            全馆三层环幕
          </button>
          {decks.map((d) => {
            const active = selectedDeckId === d.id
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedDeckId(active ? null : d.id)}
                className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] transition ${
                  active
                    ? isGallery
                      ? 'border-[#141312] bg-[#141312] text-[#F9F8F4] font-medium'
                      : 'border-[#DFBD82]/60 bg-white/14 text-[#F6F0E6] font-medium'
                    : isGallery
                      ? 'border-[#141312]/12 bg-white/80 text-[#141312]/72 hover:bg-white'
                      : 'border-white/12 bg-white/[0.04] text-[#E7DAC6]/72 hover:bg-white/10'
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.accent }} />
                <span>{d.titleZh}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 3D Cylindrical Photo Ring Stage */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={() => {
          handlePointerUp()
          targetPitchXRef.current = -4
        }}
        className={`relative h-[68vh] min-h-[560px] w-full overflow-hidden rounded-[24px] border select-none touch-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        } ${
          isGallery
            ? 'border-[#141312]/14 bg-[#F6F5F0] shadow-[inset_0_0_80px_rgba(20,18,16,0.05)]'
            : 'border-[#E6C792]/16 bg-[#0A0908] shadow-[inset_0_0_120px_rgba(0,0,0,0.88)]'
        }`}
        style={{ perspective: '1320px' }}
      >
        {/* Dynamic Ambient Glow Behind Cylinder */}
        <div
          className="pointer-events-none absolute inset-0 transition-all duration-700"
          style={{
            background: hoveredEntry
              ? isGallery
                ? `radial-gradient(circle at 50% 48%, ${hoveredEntry.item.ambientHex}20 0%, transparent 64%)`
                : `radial-gradient(circle at 50% 48%, ${hoveredEntry.item.ambientHex}32 0%, transparent 66%)`
              : isGallery
                ? 'radial-gradient(circle at 50% 48%, rgba(255,255,255,0.92) 0%, transparent 72%)'
                : 'radial-gradient(circle at 50% 48%, rgba(212,175,114,0.11) 0%, transparent 68%)',
          }}
        />

        {/* Rotating 3D Cylinder World */}
        <div
          ref={cylinderRef}
          className="absolute top-1/2 left-1/2 h-0 w-0"
          style={{
            transformStyle: 'preserve-3d',
            transform: `translate3d(0, 0, ${baseCameraZ}px) rotateX(-4deg) rotateY(0deg)`,
          }}
        >
          {/* Horizontal Celestial Astrolabe Floor Ring Inside the Cylinder */}
          <div
            className="pointer-events-none absolute top-0 left-0"
            style={{
              transform: `translate(-50%, -50%) translateY(${isMultiTier ? 295 : 165}px) rotateX(90deg)`,
              opacity: isGallery ? 0.55 : 0.72,
            }}
          >
            <CelestialAstrolabeSvg
              accentHex="#DFBD82"
              ambientHex={hoveredEntry?.item.ambientHex ?? '#7BA8E8'}
              theme={theme}
              size={720}
            />
          </div>

          {/* All Artworks Positioned Along the 360-deg Cylinder */}
          {entries.map((entry) => {
            const isHovered = hoveredEntry?.item.id === entry.item.id
            const popZ = isHovered ? 38 : 0

            return (
              <button
                key={entry.item.id}
                type="button"
                onMouseEnter={() => {
                  setHoveredEntry(entry)
                  onHoverAmbient(entry.item.ambientHex)
                  vaultAudio.playCardBrush(0.96)
                }}
                onMouseLeave={() => {
                  setHoveredEntry((curr) => (curr?.item.id === entry.item.id ? null : curr))
                  onHoverAmbient(null)
                }}
                onClick={(e) => {
                  e.stopPropagation()
                  if (movedRef.current) return
                  vaultAudio.playSlipcaseSlide()
                  onOpenDirectCard(entry.deck.id, entry.itemIndex)
                }}
                style={{
                  width: `${cardW}px`,
                  height: `${cardH}px`,
                  marginLeft: `${-cardW / 2}px`,
                  marginTop: `${-cardH / 2}px`,
                  transform: `rotateY(${entry.angleDeg.toFixed(2)}deg) translate3d(0, ${entry.yOffset}px, ${entry.radius + popZ}px) scale(${isHovered ? 1.12 : 1})`,
                  transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 260ms ease',
                  boxShadow: isHovered
                    ? isGallery
                      ? `0 22px 36px rgba(18,16,14,0.34), 0 0 0 2px ${entry.item.ambientHex}`
                      : `0 24px 44px rgba(0,0,0,0.88), 0 0 24px ${entry.item.ambientHex}88, 0 0 0 1.5px ${entry.item.ambientHex}`
                    : isGallery
                      ? '0 12px 24px rgba(18,16,14,0.18)'
                      : '0 16px 32px rgba(0,0,0,0.72)',
                }}
                className={`absolute top-0 left-0 overflow-hidden rounded-[12px] border text-left focus:outline-none ${
                  isGallery
                    ? 'border-[#141312]/80 bg-[#141312]'
                    : 'border-[#E9CB95]/32 bg-[#16120E]'
                }`}
                title={`${entry.item.title} · ${entry.deck.titleZh}`}
              >
                <img
                  src={entry.item.thumbUrl}
                  alt={entry.item.title}
                  loading="lazy"
                  draggable={false}
                  className="h-full w-full object-cover"
                />
                <div
                  className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/84 via-black/36 to-transparent px-2.5 pt-6 pb-2 transition-opacity duration-200 ${
                    isHovered ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <p className="font-editorial truncate text-[12px] font-medium text-[#F8F3EA]">
                    {entry.item.title}
                  </p>
                </div>
              </button>
            )
          })}
        </div>

        {/* Bottom-Left Floating Active Artwork Plaque */}
        <div className="pointer-events-none absolute bottom-5 left-5 z-30">
          {hoveredEntry ? (
            <div
              className={`flex items-center gap-3 rounded-[16px] border p-2.5 backdrop-blur-xl ${
                isGallery
                  ? 'border-[#141312]/16 bg-white/94 text-[#141312] shadow-lg'
                  : 'border-[#E6C792]/22 bg-[#171310]/92 text-[#F6F0E6] shadow-2xl'
              }`}
            >
              <img
                src={hoveredEntry.item.thumbUrl}
                alt={hoveredEntry.item.title}
                className="h-14 w-12 shrink-0 rounded-[8px] object-cover"
              />
              <div className="min-w-[140px] pr-2">
                <div className="flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: hoveredEntry.deck.accent }}
                  />
                  <span className="font-mono-tech text-[10px] tracking-[0.14em] opacity-68">
                    {hoveredEntry.deck.titleZh}
                  </span>
                </div>
                <p className="font-editorial mt-0.5 text-[15px] font-medium">
                  {hoveredEntry.item.title}
                </p>
              </div>
            </div>
          ) : (
            <div
              className={`rounded-full border px-3.5 py-1.5 text-[11.5px] backdrop-blur-md ${
                isGallery
                  ? 'border-[#141312]/14 bg-white/88 text-[#141312]/72'
                  : 'border-white/12 bg-black/55 text-[#E7DAC6]/72'
              }`}
            >
              左右拖拽或滚轮旋转 3D 环幕 · 悬停暂缓并凸出 · 点击画作直达灯箱
            </div>
          )}
        </div>

        {/* Bottom-Right Orbit Controls */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className={`absolute right-5 bottom-5 z-30 flex items-center gap-1 rounded-full border p-1 backdrop-blur-xl ${
            isGallery
              ? 'border-[#141312]/16 bg-white/92 text-[#141312] shadow-md'
              : 'border-[#E6C792]/18 bg-[#18130F]/90 text-[#F6F0E6] shadow-xl'
          }`}
        >
          <button
            type="button"
            onClick={() => setAutoSpin((v) => !v)}
            className="flex items-center gap-1 rounded-full px-3 py-1 text-[11.5px] transition hover:bg-current/10"
          >
            <Icon size={12}>
              {autoSpin ? (
                <>
                  <rect x="6" y="4" width="4" height="16" />
                  <rect x="14" y="4" width="4" height="16" />
                </>
              ) : (
                <polygon points="6 4 20 12 6 20 6 4" />
              )}
            </Icon>
            <span>{autoSpin ? '缓转中' : '已暂停'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setCameraMode((m) => (m === 'standard' ? 'wide' : m === 'wide' ? 'close' : 'standard'))
            }
            className="rounded-full px-2.5 py-1 text-[11.5px] transition hover:bg-current/10"
            title="切换环幕视距（近景 / 标准 / 全景）"
          >
            {cameraMode === 'close' ? '近景' : cameraMode === 'wide' ? '全景' : '标准视距'}
          </button>

          <button
            type="button"
            onClick={onBackToShelf}
            className={`ml-0.5 rounded-full px-3 py-1 text-[11.5px] font-medium transition ${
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
