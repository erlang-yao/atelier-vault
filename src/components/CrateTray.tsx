import {
  useEffect,
  useRef,
  useState,
  type DragEvent as ReactDragEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import type { SeedDeck, TrayViewMode, VaultItem, VaultTheme } from '../types/vault'
import { isMobileLiteMode } from '../utils/mobilePerf'
import { vaultAudio } from '../utils/vaultAudio'
import {
  CelestialAstrolabeSvg,
  MAGIC_ARRAY_LIST,
  pickMagicArrayForColor,
  type MagicArrayArchetype,
} from './CelestialAstrolabeSvg'
import { HoloCard } from './HoloCard'
import { Icon } from './Icons'
import { TarotMagicCanvas } from './TarotMagicCanvas'

interface CrateTrayProps {
  deck: SeedDeck
  allDecks: SeedDeck[]
  theme: VaultTheme
  isCurator: boolean
  viewMode: TrayViewMode
  activeIndex: number
  pinnedCoverIds: string[]
  onToggleCoverPin: (deckId: string, itemId: string) => void
  onChangeViewMode: (mode: TrayViewMode) => void
  onChangeActiveIndex: (idx: number) => void
  onOpenLightbox: (idx: number) => void
  onBackToShelf: () => void
  onUploadFiles: (deckId: string, files: File[]) => Promise<void>
  onReorderItem: (deckId: string, fromItemId: string, toItemId: string) => void
  onNudgeItem: (deckId: string, itemId: string, delta: -1 | 1) => void
  onMoveItemToDeck: (item: VaultItem, targetDeckId: string) => void
}

export function CrateTray({
  deck,
  allDecks,
  theme,
  isCurator,
  viewMode,
  activeIndex,
  pinnedCoverIds,
  onToggleCoverPin,
  onChangeViewMode,
  onChangeActiveIndex,
  onOpenLightbox,
  onBackToShelf,
  onUploadFiles,
  onReorderItem,
  onNudgeItem,
  onMoveItemToDeck,
}: CrateTrayProps) {
  const isGallery = theme === 'gallery'
  const [liteMode] = useState(() => isMobileLiteMode())
  const items = deck.items
  const otherDecks = allDecks.filter((d) => d.id !== deck.id)
  const safeIndex = items.length > 0 ? Math.max(0, Math.min(items.length - 1, activeIndex)) : 0
  const activeItem: VaultItem | null = items[safeIndex] ?? null

  const [dragOver, setDragOver] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [draggingItemId, setDraggingItemId] = useState<string | null>(null)
  const [dragTargetItemId, setDragTargetItemId] = useState<string | null>(null)
  const [moveMenuItemId, setMoveMenuItemId] = useState<string | null>(null)
  const [hoveredTarotIdx, setHoveredTarotIdx] = useState<number | null>(null)
  const [manualArrayId, setManualArrayId] = useState<MagicArrayArchetype | null>(null)
  const [tarotTrackPos, setTarotTrackPos] = useState(safeIndex)
  const draggingItemIdRef = useRef<string | null>(null)
  const wheelLockRef = useRef(0)
  const dragStartXRef = useRef<number | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const crateStageRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    setTarotTrackPos(safeIndex)
  }, [deck.id]) // eslint-disable-line react-hooks/exhaustive-deps

  // Keep unwrapped infinite tarot track synced along shortest circular delta if activeIndex updates externally
  useEffect(() => {
    if (items.length <= 1) {
      setTarotTrackPos(0)
      return
    }
    setTarotTrackPos((curr) => {
      const currMod = ((curr % items.length) + items.length) % items.length
      if (currMod === safeIndex) return curr
      let diff = safeIndex - currMod
      if (diff > items.length / 2) diff -= items.length
      if (diff < -items.length / 2) diff += items.length
      return curr + diff
    })
  }, [safeIndex, items.length])

  const stepIndex = (delta: number) => {
    if (items.length <= 1 || delta === 0) return
    const next = (((safeIndex + delta) % items.length) + items.length) % items.length
    setTarotTrackPos((curr) => curr + delta)
    vaultAudio.playCrateFlip()
    onChangeActiveIndex(next)
  }

  // Non-passive wheel listener: endless smooth circular loop in both Crate & Tarot fan
  useEffect(() => {
    const el = crateStageRef.current
    if (!el || (viewMode !== 'crate' && viewMode !== 'tarot') || items.length <= 1) return
    const onNativeWheel = (e: WheelEvent) => {
      const dominant = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      if (Math.abs(dominant) < 10) return
      e.preventDefault()
      const now = performance.now()
      if (now - wheelLockRef.current < 165) return
      wheelLockRef.current = now
      const step = dominant > 0 ? 1 : -1
      const next = (((safeIndex + step) % items.length) + items.length) % items.length
      setTarotTrackPos((curr) => curr + step)
      vaultAudio.playCrateFlip()
      onChangeActiveIndex(next)
    }
    el.addEventListener('wheel', onNativeWheel, { passive: false })
    return () => el.removeEventListener('wheel', onNativeWheel)
  }, [viewMode, items.length, safeIndex, onChangeActiveIndex])

  // Silently preload circularly adjacent full-res artworks so wrap-around switching paints in 0ms
  useEffect(() => {
    if (items.length <= 1) return
    const offsets = liteMode ? [-1, 1] : [-2, -1, 1, 2]
    for (const off of offsets) {
      const idx = (safeIndex + off + items.length) % items.length
      const img = new Image()
      img.src = items[idx].imageUrl
    }
  }, [items, safeIndex, liteMode])

  // Keyboard left/right navigation inside Crate & Tarot Astrolabe views
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (viewMode !== 'crate' && viewMode !== 'tarot') return
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        stepIndex(1)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        stepIndex(-1)
      } else if (e.key === 'Enter' && activeItem) {
        onOpenLightbox(safeIndex)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  const handleStagePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    dragStartXRef.current = e.clientX
  }

  const handleStagePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === null) return
    const dx = e.clientX - dragStartXRef.current
    dragStartXRef.current = null
    if (Math.abs(dx) > 54) {
      stepIndex(dx < 0 ? 1 : -1)
    }
  }

  const processFiles = async (fileList: File[]) => {
    const valid = fileList.filter(
      (f) => f.type.startsWith('image/') || f.type.startsWith('video/'),
    )
    if (valid.length === 0) return
    setUploading(true)
    try {
      await onUploadFiles(deck.id, valid)
    } finally {
      setUploading(false)
    }
  }

  const isExternalFileDrag = (e: ReactDragEvent) =>
    !draggingItemIdRef.current && Array.from(e.dataTransfer.types || []).includes('Files')

  const handleDrop = (e: ReactDragEvent<HTMLDivElement>) => {
    if (!isExternalFileDrag(e)) return
    e.preventDefault()
    setDragOver(false)
    if (!isCurator) return
    void processFiles(Array.from(e.dataTransfer.files || []))
  }

  const ink = isGallery ? 'text-[#1C1916]' : 'text-[#F3ECE1]'
  const muted = isGallery ? 'text-[#1C1916]/58' : 'text-[#E7DAC6]/58'
  const pillSurface = isGallery
    ? 'border-[#1C1916]/12 bg-white/75 text-[#1C1916]'
    : 'border-[#E6C792]/16 bg-[#18130F]/82 text-[#F3ECE1]'

  const isLandscapeDeck =
    activeItem !== null && activeItem.width > activeItem.height * 1.15

  return (
    <section
      className="relative mx-auto flex w-full max-w-[1320px] flex-1 flex-col px-4 pt-2 pb-12 sm:px-10"
      onDragOver={(e) => {
        if (!isCurator || !isExternalFileDrag(e)) return
        e.preventDefault()
        setDragOver(true)
      }}
      onClick={() => {
        if (moveMenuItemId) setMoveMenuItemId(null)
      }}
      onDragLeave={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node)) return
        setDragOver(false)
      }}
      onDrop={handleDrop}
    >
      {/* Dynamic Dominant-Color Ambient Aura behind the Crate Stage */}
      {activeItem && (
        <div
          className="pointer-events-none fixed inset-0 -z-10 transition-all duration-700"
          style={{
            background: isGallery
              ? `radial-gradient(circle at 50% 44%, ${activeItem.ambientHex}24 0%, transparent 56%)`
              : `radial-gradient(circle at 50% 44%, ${activeItem.ambientHex}38 0%, ${activeItem.ambientHex}12 32%, transparent 64%)`,
          }}
        />
      )}

      {/* Drag-and-Drop Overlay */}
      {dragOver && (
        <div className="pointer-events-none fixed inset-6 z-40 flex flex-col items-center justify-center rounded-[28px] border-2 border-dashed border-[#D4AF72] bg-black/68 text-[#F5EFE6] backdrop-blur-md">
          <Icon size={34} className="text-[#E6C792]">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </Icon>
          <p className="font-editorial mt-3 text-[22px] tracking-[0.08em]">
            松手即可装入「{deck.titleZh}」
          </p>
          <p className="mt-1 text-[12px] opacity-70">支持 JPG / PNG / WebP 照片与 MP4 微动短视频</p>
        </div>
      )}

      {/* Deck Control Header */}
      <div className="relative z-20 mb-5 flex flex-wrap items-center justify-between gap-3 sm:mb-6 sm:gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToShelf}
            className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-[12px] transition backdrop-blur-md sm:px-3.5 ${pillSurface} ${
              isGallery ? 'hover:bg-white' : 'hover:border-[#D4AF72]/45 hover:bg-[#221B15]'
            }`}
          >
            <Icon size={14}>
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </Icon>
            <span>放回收纳架</span>
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2 whitespace-nowrap">
              <span
                className="font-mono-tech text-[10px] font-medium tracking-[0.18em] uppercase"
                style={{ color: deck.accent }}
              >
                {deck.code}
              </span>
              <span className={`font-mono-tech text-[10px] ${muted}`}>
                {items.length} 张藏品
              </span>
            </div>
            <h2 className={`font-editorial truncate text-[20px] font-medium tracking-[0.08em] sm:text-[22px] ${ink}`}>
              {deck.titleZh}
            </h2>
          </div>
        </div>

        {/* Right Controls: View Switcher + Add Local Photo/Video */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <div
            className={`flex shrink-0 items-center rounded-full border p-0.5 backdrop-blur-md ${pillSurface}`}
          >
            <button
              type="button"
              onClick={() => onChangeViewMode('crate')}
              className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] transition sm:gap-1.5 sm:px-3 ${
                viewMode === 'crate'
                  ? isGallery
                    ? 'bg-[#1C1916] text-[#F8F5EE]'
                    : 'bg-[#DFBD82] text-[#14100C] font-medium'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              <Icon size={13}>
                <rect x="6" y="4" width="12" height="16" rx="2" />
                <path d="M2 7v10" />
                <path d="M22 7v10" />
              </Icon>
              <span>抽拉翻阅</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeViewMode('tarot')}
              className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] transition sm:gap-1.5 sm:px-3 ${
                viewMode === 'tarot'
                  ? isGallery
                    ? 'bg-[#1C1916] text-[#F8F5EE]'
                    : 'bg-[#DFBD82] text-[#14100C] font-medium'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              <Icon size={13}>
                <circle cx="12" cy="10" r="6" />
                <path d="M5 20c2.2-2.4 4.6-3.5 7-3.5s4.8 1.1 7 3.5" />
              </Icon>
              <span>塔罗星阵</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeViewMode('wall')}
              className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] transition sm:gap-1.5 sm:px-3 ${
                viewMode === 'wall'
                  ? isGallery
                    ? 'bg-[#1C1916] text-[#F8F5EE]'
                    : 'bg-[#DFBD82] text-[#14100C] font-medium'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              <Icon size={13}>
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
              </Icon>
              <span>平铺展墙</span>
            </button>
          </div>

          {isCurator && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,video/mp4,video/webm"
                className="hidden"
                onChange={(e) => {
                  void processFiles(Array.from(e.target.files || []))
                  e.target.value = ''
                }}
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-[12px] font-medium transition backdrop-blur-md sm:px-3.5 ${
                  isGallery
                    ? 'border-[#1C1916]/16 bg-white/82 text-[#1C1916] hover:bg-white'
                    : 'border-[#D4AF72]/35 bg-[#201912]/88 text-[#EAD09F] hover:border-[#D4AF72]/70 hover:bg-[#2A2017]'
                }`}
              >
                <Icon size={14}>
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </Icon>
                <span>{uploading ? '收录中...' : '放入照片/微动'}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Empty Deck State */}
      {items.length === 0 ? (
        <div
          onClick={() => {
            if (isCurator) fileInputRef.current?.click()
          }}
          className={`mx-auto my-12 flex h-[360px] w-full max-w-[540px] flex-col items-center justify-center rounded-[24px] border border-dashed p-8 text-center transition ${
            isCurator ? 'cursor-pointer' : ''
          } ${
            isGallery
              ? 'border-[#1C1916]/20 bg-white/55 hover:border-[#8B6A3C]'
              : 'border-[#E6C792]/22 bg-white/[0.025] hover:border-[#D4AF72]/60'
          }`}
        >
          <Icon size={28} className="opacity-65">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </Icon>
          <p className={`font-editorial mt-4 text-[20px] tracking-[0.06em] ${ink}`}>
            {isCurator ? '此卡盒尚空，拖入你的照片或视频' : '此卡盒暂未陈列藏品'}
          </p>
          <p className={`mt-1.5 text-[12px] ${muted}`}>
            {isCurator
              ? '所有导入的藏品自动提取 5 色色卡并持久保存在浏览器本地'
              : '解锁馆长模式后可随时向卡盒中收录或恢复藏品'}
          </p>
        </div>
      ) : viewMode === 'crate' ? (
        /* -------------------------------------------------------------------
         * MODE A: 3D Record-Crate / Tarot Flipping Tray (抽拉翻阅槽)
         * ----------------------------------------------------------------- */
        <div className="flex w-full min-w-0 flex-1 flex-col items-center justify-between">
          <div
            ref={crateStageRef}
            onPointerDown={handleStagePointerDown}
            onPointerUp={handleStagePointerUp}
            className="relative flex h-[480px] w-full items-center justify-center overflow-hidden sm:h-[520px]"
            style={{ perspective: '1650px' }}
          >
            {/* Left / Right Subtle Step Buttons (endless circular wrap!) */}
            <button
              type="button"
              disabled={items.length <= 1}
              onClick={() => stepIndex(-1)}
              aria-label="上一张"
              className={`absolute left-1 z-30 flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-md transition sm:left-4 ${pillSurface} ${
                items.length <= 1 ? 'pointer-events-none opacity-25' : 'hover:scale-105'
              }`}
            >
              <Icon size={18}>
                <polyline points="15 18 9 12 15 6" />
              </Icon>
            </button>

            <button
              type="button"
              disabled={items.length <= 1}
              onClick={() => stepIndex(1)}
              aria-label="下一张"
              className={`absolute right-1 z-30 flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-md transition sm:right-4 ${pillSurface} ${
                items.length <= 1 ? 'pointer-events-none opacity-25' : 'hover:scale-105'
              }`}
            >
              <Icon size={18}>
                <polyline points="9 18 15 12 9 6" />
              </Icon>
            </button>

            {/* 3D Endless Circular Cascading Tarot / Vinyl Crate Fan */}
            <div
              className="relative flex h-full w-full items-center justify-center"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {items.map((item, idx) => {
                let offset = idx - safeIndex
                const maxVisibleOff =
                  items.length <= 2 ? 1 : Math.min(3, Math.floor((items.length - 1) / 2))
                if (items.length >= 3) {
                  const half = items.length / 2
                  if (offset > half) offset -= items.length
                  if (offset < -half) offset += items.length
                }
                const absOff = Math.abs(offset)
                if (absOff > maxVisibleOff) return null

                const isCenter = offset === 0
                const isLand = item.width > item.height * 1.15
                const ar = item.width / Math.max(1, item.height)
                const maxW = isLand ? 540 : 340
                const maxH = isLand ? 410 : 448
                const cardW = maxW / maxH > ar ? Math.round(maxH * ar) : maxW
                const cardH = maxW / maxH > ar ? maxH : Math.round(maxW / ar)

                // Tactile cover-flow spacing
                const spacing = isLand ? 290 : 210
                const tx = offset * spacing - Math.sign(offset) * (absOff > 1 ? 30 * (absOff - 1) : 0)
                const tz = isCenter ? 60 : -110 - absOff * 78
                const ry = isCenter ? 0 : offset > 0 ? -34 - absOff * 4 : 34 + absOff * 4
                const sc = isCenter ? 1 : Math.max(0.72, 0.88 - (absOff - 1) * 0.08)
                const op = isCenter ? 1 : Math.max(0.24, 0.78 - (absOff - 1) * 0.24)

                return (
                  <div
                    key={item.id}
                    style={{
                      width: `min(${cardW}px, 84vw)`,
                      height: `min(${cardH}px, calc(84vw / ${ar.toFixed(4)}))`,
                      transform: `translate3d(${tx}px, ${isCenter ? -8 : absOff * 8}px, ${tz}px) rotateY(${ry}deg) scale(${sc})`,
                      opacity: op,
                      zIndex: 20 - absOff,
                      transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease',
                    }}
                    className={`absolute ${isCenter ? 'cursor-zoom-in' : 'cursor-pointer'}`}
                  >
                    <HoloCard
                      item={item}
                      theme={theme}
                      enableTilt={isCenter}
                      enableGyro={isCenter}
                      autoPlayLive={isCenter}
                      deferLiveOnMobile={liteMode}
                      useFullRes={isCenter}
                      showCaption={false}
                      className="h-full w-full"
                      onClick={() => {
                        if (isCenter) {
                          onOpenLightbox(idx)
                        } else {
                          vaultAudio.playCrateFlip()
                          onChangeActiveIndex(idx)
                        }
                      }}
                    />
                  </div>
                )
              })}
            </div>
          </div>

          {/* Active Card Quick Strip + Color Palette Dots + Hint */}
          {activeItem && (
            <div className="mt-1 flex w-full max-w-full flex-col items-center gap-3 overflow-hidden">
              <div className="flex w-full max-w-full flex-wrap items-center justify-center gap-x-2.5 gap-y-2 px-1">
                <div className="flex items-center gap-1.5">
                  {activeItem.palette.map((hex, i) => (
                    <span
                      key={`${hex}-${i}`}
                      title={hex}
                      className="h-3 w-3 rounded-full border border-white/25 shadow-sm"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                <span className={`font-mono-tech text-[11px] ${muted}`}>
                  {activeItem.width} × {activeItem.height}
                </span>
                {isCurator && (
                  <>
                    <div
                      className={`flex items-center rounded-full border p-0.5 ${pillSurface}`}
                      title="调整当前照片在卡盒内的排列顺序（也可拖拽下方胶片缩略图）"
                    >
                      <button
                        type="button"
                        disabled={safeIndex <= 0}
                        onClick={() => {
                          vaultAudio.playCrateFlip()
                          onNudgeItem(deck.id, activeItem.id, -1)
                        }}
                        aria-label="照片前移一位"
                        className="flex items-center gap-0.5 rounded-full px-2.5 py-0.5 text-[11px] transition hover:bg-current/10 disabled:pointer-events-none disabled:opacity-25"
                      >
                        <Icon size={12}>
                          <polyline points="15 18 9 12 15 6" />
                        </Icon>
                        <span>前移</span>
                      </button>
                      <button
                        type="button"
                        disabled={safeIndex >= items.length - 1}
                        onClick={() => {
                          vaultAudio.playCrateFlip()
                          onNudgeItem(deck.id, activeItem.id, 1)
                        }}
                        aria-label="照片后移一位"
                        className="flex items-center gap-0.5 rounded-full px-2.5 py-0.5 text-[11px] transition hover:bg-current/10 disabled:pointer-events-none disabled:opacity-25"
                      >
                        <span>后移</span>
                        <Icon size={12}>
                          <polyline points="9 18 15 12 9 6" />
                        </Icon>
                      </button>
                    </div>

                    {otherDecks.length > 0 && (
                      <div className="relative" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() =>
                            setMoveMenuItemId((curr) =>
                              curr === activeItem.id ? null : activeItem.id,
                            )
                          }
                          className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11.5px] transition ${pillSurface}`}
                          title="把这张照片移动到另一个卡盒"
                        >
                          <Icon size={13}>
                            <path d="M5 12h14" />
                            <path d="M13 6l6 6-6 6" />
                          </Icon>
                          <span>移至他盒</span>
                        </button>

                        {moveMenuItemId === activeItem.id && (
                          <div
                            className={`absolute bottom-full left-1/2 z-40 mb-2 w-[224px] -translate-x-1/2 overflow-hidden rounded-[16px] border p-1.5 shadow-2xl backdrop-blur-xl ${
                              isGallery
                                ? 'border-[#141312]/16 bg-white/98 text-[#141312]'
                                : 'border-[#E6C792]/22 bg-[#1A1511]/96 text-[#F3ECE1]'
                            }`}
                          >
                            <p className="px-3 py-1 font-mono-tech text-[9.5px] tracking-[0.14em] uppercase opacity-55">
                              移动至目标卡盒
                            </p>
                            <div className="max-h-[220px] overflow-y-auto">
                              {otherDecks.map((targetDeck) => (
                                <button
                                  key={targetDeck.id}
                                  type="button"
                                  onClick={() => {
                                    setMoveMenuItemId(null)
                                    vaultAudio.playSlipcaseSlide()
                                    onMoveItemToDeck(activeItem, targetDeck.id)
                                  }}
                                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[12px] transition ${
                                    isGallery ? 'hover:bg-[#141312]/6' : 'hover:bg-white/8'
                                  }`}
                                >
                                  <span className="flex min-w-0 items-center gap-2">
                                    <span
                                      className="h-2 w-2 shrink-0 rounded-full"
                                      style={{ backgroundColor: targetDeck.accent }}
                                    />
                                    <span className="truncate font-medium">
                                      {targetDeck.titleZh}
                                    </span>
                                  </span>
                                  <span className="font-mono-tech shrink-0 text-[10px] opacity-55">
                                    {targetDeck.items.length}张
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => onToggleCoverPin(deck.id, activeItem.id)}
                      className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[11.5px] transition ${
                        pinnedCoverIds.includes(activeItem.id)
                          ? isGallery
                            ? 'border-[#8B6A3C]/45 bg-[#8B6A3C]/12 text-[#8B6A3C] font-medium'
                            : 'border-[#DFBD82]/55 bg-[#DFBD82]/16 text-[#EBD09F] font-medium'
                          : pillSurface
                      }`}
                      title="将此张设为卡盒首页展示的 4 张封面之一"
                    >
                      <Icon size={13}>
                        <path d="M12 17v5" />
                        <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
                      </Icon>
                      <span>
                        {pinnedCoverIds.includes(activeItem.id)
                          ? `已选封面 (${pinnedCoverIds.length}/4)`
                          : '设为封面'}
                      </span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => onOpenLightbox(safeIndex)}
                  className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[11.5px] font-medium transition ${
                    isGallery
                      ? 'border-[#1C1916]/16 bg-[#1C1916] text-[#F8F5EE] hover:bg-[#332E28]'
                      : 'border-[#D4AF72]/45 bg-[#DFBD82] text-[#14100C] hover:bg-[#EBD09F]'
                  }`}
                >
                  <Icon size={13}>
                    <path d="M15 3h6v6" />
                    <path d="M9 21H3v-6" />
                    <path d="M21 3l-7 7" />
                    <path d="M3 21l7-7" />
                  </Icon>
                  <span>抽牌精赏 · 翻转卡背</span>
                </button>
              </div>

              {/* Tactile Filmstrip Thumbnail Scrubber (Draggable to Reorder in Curator Mode) */}
              <div className="flex w-full max-w-full items-center justify-start gap-2 overflow-x-auto px-2 py-1.5 sm:justify-center sm:px-4">
                {items.map((it, idx) => {
                  const active = idx === safeIndex
                  const isTarget =
                    dragTargetItemId === it.id && draggingItemId !== null && draggingItemId !== it.id
                  return (
                    <button
                      key={it.id}
                      type="button"
                      draggable={isCurator}
                      onDragStart={(e) => {
                        if (!isCurator) return
                        draggingItemIdRef.current = it.id
                        e.dataTransfer.effectAllowed = 'move'
                        e.dataTransfer.setData('application/x-atelier-card', it.id)
                        e.dataTransfer.setData('text/plain', it.id)
                        window.requestAnimationFrame(() => {
                          if (draggingItemIdRef.current === it.id) setDraggingItemId(it.id)
                        })
                      }}
                      onDragEnter={(e) => {
                        const src = draggingItemIdRef.current
                        if (!isCurator || !src || src === it.id) return
                        e.preventDefault()
                        if (dragTargetItemId !== it.id) setDragTargetItemId(it.id)
                      }}
                      onDragOver={(e) => {
                        const src = draggingItemIdRef.current
                        if (!isCurator || !src || src === it.id) return
                        e.preventDefault()
                        e.dataTransfer.dropEffect = 'move'
                        if (dragTargetItemId !== it.id) setDragTargetItemId(it.id)
                      }}
                      onDragLeave={(e) => {
                        if (e.currentTarget.contains(e.relatedTarget as Node)) return
                        if (dragTargetItemId === it.id) setDragTargetItemId(null)
                      }}
                      onDrop={(e) => {
                        const src =
                          draggingItemIdRef.current ||
                          e.dataTransfer.getData('application/x-atelier-card') ||
                          e.dataTransfer.getData('text/plain')
                        draggingItemIdRef.current = null
                        setDraggingItemId(null)
                        setDragTargetItemId(null)
                        if (!isCurator || !src || src === it.id) return
                        e.preventDefault()
                        vaultAudio.playCrateFlip()
                        onReorderItem(deck.id, src, it.id)
                      }}
                      onDragEnd={() => {
                        draggingItemIdRef.current = null
                        setDraggingItemId(null)
                        setDragTargetItemId(null)
                      }}
                      onClick={() => {
                        if (idx !== safeIndex) vaultAudio.playCrateFlip()
                        onChangeActiveIndex(idx)
                      }}
                      title={isCurator ? `${it.title}（可拖拽调整顺序）` : it.title}
                      className={`relative shrink-0 overflow-hidden rounded-[8px] border transition-all duration-300 ${
                        isLandscapeDeck ? 'h-11 w-16' : 'h-13 w-10'
                      } ${
                        isTarget
                          ? 'scale-115 border-[#39C5BB] ring-2 ring-[#39C5BB]'
                          : active
                            ? isGallery
                              ? 'scale-110 border-[#8B6A3C] ring-2 ring-[#8B6A3C]/35'
                              : 'scale-110 border-[#E6C792] ring-2 ring-[#E6C792]/35'
                            : 'border-transparent opacity-50 hover:opacity-90'
                      }`}
                    >
                      <img
                        src={it.thumbUrl}
                        alt={it.title}
                        loading="eager" decoding="async"
                        draggable={false}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  )
                })}
              </div>

              <p className={`font-mono-tech max-w-full px-2 text-center text-[10px] leading-relaxed tracking-[0.12em] uppercase ${muted}`}>
                {isCurator
                  ? '滚轮 / 拖拽翻牌 · 拖拽胶片缩略图或点前移/后移排序 · 切平铺展墙可整墙拖拽'
                  : '滚轮 / 左右拖拽 / 方向键翻牌 · 点击中央卡片打开典藏灯箱'}
              </p>
            </div>
          )}
        </div>
      ) : viewMode === 'tarot' ? (
        /* -------------------------------------------------------------------
         * MODE B: 6 Color-Keyed Mythic Magic Arrays + Curved Gilded Tarot Fan
         * ----------------------------------------------------------------- */
        (() => {
          const autoMeta = activeItem
            ? pickMagicArrayForColor(activeItem.ambientHex)
            : MAGIC_ARRAY_LIST[0]
          const activeArrayMeta = manualArrayId
            ? MAGIC_ARRAY_LIST.find((m) => m.id === manualArrayId) ?? autoMeta
            : autoMeta

          const cycleMagicArray = () => {
            vaultAudio.playCardBrush(1.1)
            if (manualArrayId === null) {
              const currIdx = MAGIC_ARRAY_LIST.findIndex((m) => m.id === autoMeta.id)
              setManualArrayId(MAGIC_ARRAY_LIST[(currIdx + 1) % MAGIC_ARRAY_LIST.length].id)
            } else {
              const currIdx = MAGIC_ARRAY_LIST.findIndex((m) => m.id === manualArrayId)
              const nextIdx = currIdx + 1
              setManualArrayId(nextIdx >= MAGIC_ARRAY_LIST.length ? null : MAGIC_ARRAY_LIST[nextIdx].id)
            }
          }

          return (
        <div
          ref={crateStageRef}
          onPointerDown={handleStagePointerDown}
          onPointerUp={handleStagePointerUp}
          className="relative flex flex-1 flex-col items-center justify-between overflow-x-clip overflow-y-visible pt-4 pb-4"
        >
          {/* 60fps Prismatic Aurora Ribbons, Rising Stardust & 56-Spark Summoning Burst */}
          {activeItem && (
            <TarotMagicCanvas
              accentHex={deck.accent}
              ambientHex={activeItem.ambientHex}
              palette={activeItem.palette}
              summonKey={`${activeItem.id}-${activeArrayMeta.id}`}
              theme={theme}
              liteMode={liteMode}
            />
          )}

          {/* Upper Stage: Color-Matched Magic Array + Tilted 3D Floor Ring (Desktop) + Elevated Hero Card */}
          <div className="relative flex h-[356px] w-full items-center justify-center sm:h-[420px]">
            {/* Left / Right Subtle Step Buttons (endless smooth circular wrap in Tarot fan) */}
            <button
              type="button"
              disabled={items.length <= 1}
              onClick={() => stepIndex(-1)}
              aria-label="上一张"
              className={`absolute left-1 z-30 flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-md transition sm:left-4 ${pillSurface} ${
                items.length <= 1 ? 'pointer-events-none opacity-25' : 'hover:scale-105'
              }`}
            >
              <Icon size={18}>
                <polyline points="15 18 9 12 15 6" />
              </Icon>
            </button>

            <button
              type="button"
              disabled={items.length <= 1}
              onClick={() => stepIndex(1)}
              aria-label="下一张"
              className={`absolute right-1 z-30 flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-md transition sm:right-4 ${pillSurface} ${
                items.length <= 1 ? 'pointer-events-none opacity-25' : 'hover:scale-105'
              }`}
            >
              <Icon size={18}>
                <polyline points="9 18 15 12 9 6" />
              </Icon>
            </button>

            {/* Multi-Layer Color-Matched Cosmic Nebula + 640px Vertical Magic Array + 3D Floor Magic Ring */}
            {activeItem && (
              <>
                {/* Intense Color-Matched Volumetric Corona Halo + Rotating Conic Prism Wheel */}
                <div
                  className={`pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-700 ${
                    liteMode ? 'h-[420px] w-[420px] blur-2xl' : 'h-[660px] w-[980px] blur-3xl'
                  }`}
                  style={{
                    background: isGallery
                      ? `radial-gradient(ellipse 56% 52% at 50% 48%, ${activeItem.ambientHex}42 0%, ${activeItem.palette[1] ?? '#7BA8E8'}22 45%, transparent 74%)`
                      : `radial-gradient(ellipse 58% 54% at 50% 48%, ${activeItem.ambientHex}88 0%, ${activeItem.palette[1] ?? '#7C62F5'}44 36%, ${activeItem.palette[2] ?? '#FFC670'}26 58%, transparent 78%)`,
                  }}
                />
                {!isGallery && !liteMode && (
                  <div
                    className="astrolabe-spin-slow pointer-events-none absolute top-1/2 left-1/2 h-[620px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-38 blur-2xl"
                    style={{
                      background: `conic-gradient(from 0deg, ${activeItem.ambientHex}00, ${activeItem.ambientHex}99, transparent 22%, ${activeArrayMeta.signatureHex}88, transparent 48%, ${activeItem.palette[1] ?? '#82E6FF'}99, transparent 74%, ${activeItem.ambientHex}00)`,
                    }}
                  />
                )}

                {/* Tilted 3D Perspective Floor Magic Array Ring Beneath the Summoned Card (Desktop only for mobile compositor safety) */}
                {!liteMode && (
                  <div
                    className="pointer-events-none absolute top-1/2 left-1/2"
                    style={{
                      perspective: '1100px',
                      transform: 'translate(-50%, 10%)',
                      opacity: isGallery ? 0.55 : 0.78,
                    }}
                  >
                    <div style={{ transform: 'rotateX(74deg) scale(1.18)' }}>
                      <CelestialAstrolabeSvg
                        accentHex={deck.accent}
                        ambientHex={activeItem.ambientHex}
                        palette={activeItem.palette}
                        archetype={activeArrayMeta.id}
                        theme={theme}
                        size={520}
                        vibrant
                        liteMode={liteMode}
                      />
                    </div>
                  </div>
                )}

                {/* Summoning Shockwave Ring on Every Card / Array Change */}
                <div
                  key={`wave-${activeItem.id}-${activeArrayMeta.id}`}
                  className="tarot-shockwave-ring"
                  style={{
                    border: `2px solid ${activeItem.ambientHex}`,
                    boxShadow: `0 0 32px ${activeItem.ambientHex}bb, inset 0 0 28px ${activeArrayMeta.signatureHex}77`,
                  }}
                />

                {/* Primary Vertical Mythic Magic Array (scaled cleanly on mobile so it never collides with toolbar) */}
                <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                  <CelestialAstrolabeSvg
                    accentHex={deck.accent}
                    ambientHex={activeItem.ambientHex}
                    palette={activeItem.palette}
                    archetype={activeArrayMeta.id}
                    theme={theme}
                    size={liteMode ? 356 : 640}
                    vibrant
                    liteMode={liteMode}
                  />
                </div>
              </>
            )}

            {/* Elevated Prismatic Hero Tarot Card — preserves exact artwork aspect ratio (0% head/edge cropping) */}
            {activeItem && (() => {
              const ar = activeItem.width / Math.max(1, activeItem.height)
              const isLand = activeItem.width > activeItem.height * 1.15
              const maxW = isLand ? 464 : 264
              const maxH = isLand ? 338 : 344
              const heroW = maxW / maxH > ar ? Math.round(maxH * ar) : maxW
              const heroH = maxW / maxH > ar ? maxH : Math.round(maxW / ar)
              return (
              <div
                key={activeItem.id}
                className="tarot-summon-enter relative z-20 cursor-zoom-in"
                style={{
                  width: `min(${heroW}px, 82vw)`,
                  height: `min(${heroH}px, calc(82vw / ${ar.toFixed(4)}))`,
                  filter: isGallery
                    ? `drop-shadow(0 20px 34px rgba(18,16,14,0.28)) drop-shadow(0 0 18px ${activeItem.ambientHex}44)`
                    : `drop-shadow(0 0 34px ${activeItem.ambientHex}88) drop-shadow(0 0 16px rgba(255,232,165,0.45)) drop-shadow(0 24px 44px rgba(0,0,0,0.88))`,
                }}
              >
                {/* Elegant Gold/Metallic Framed Tarot Hero Card (pure artwork: no corner number or caption) */}
                <div className="tarot-glint-layer relative h-full w-full overflow-hidden rounded-[18px]">
                  <HoloCard
                    item={activeItem}
                    theme={theme}
                    enableTilt
                    enableGyro
                    autoPlayLive
                    deferLiveOnMobile={liteMode}
                    useFullRes
                    showCaption={false}
                    ornateFrame
                    className="h-full w-full"
                    onClick={() => onOpenLightbox(safeIndex)}
                  />
                </div>

                {/* 4 Crisp Twinkling Diamond Starburst Glints on Card Corners */}
                {[
                  { cls: '-top-2.5 -left-2.5 star-twinkle-a', color: '#FFF7D6', size: 20 },
                  { cls: '-top-2 -right-2.5 star-twinkle-b', color: activeItem.ambientHex, size: 18 },
                  { cls: '-bottom-2 -left-2 star-twinkle-b', color: '#7DF3FF', size: 16 },
                  { cls: '-bottom-2.5 -right-2.5 star-twinkle-a', color: '#FFD88A', size: 20 },
                ].map((glint, gi) => (
                  <svg
                    key={gi}
                    width={glint.size}
                    height={glint.size}
                    viewBox="-12 -12 24 24"
                    aria-hidden="true"
                    className={`pointer-events-none absolute z-30 ${glint.cls}`}
                  >
                    <path
                      d="M 0 -11 Q 0 0 11 0 Q 0 0 0 11 Q 0 0 -11 0 Q 0 0 0 -11 Z"
                      fill={glint.color}
                    />
                  </svg>
                ))}
              </div>
              )
            })()}
          </div>

          {/* Lower Stage: Infinite Gliding Virtual-Slot Tarot Fan (always balanced left+right wings, smooth edge fade-in, zero fly-across!) */}
          <div className="relative -mt-2 flex h-[182px] w-full max-w-[1040px] items-end justify-center overflow-visible sm:h-[238px]">
            {(() => {
              const useInfiniteTrack = items.length >= 5
              const visibleHalf = useInfiniteTrack
                ? Math.min(liteMode ? 3 : 4, Math.floor((items.length - 1) / 2))
                : items.length
              const renderHalf = useInfiniteTrack ? visibleHalf + 1 : items.length
              const spreadStep = liteMode ? 44 : 68
              const fanW = liteMode ? 84 : 114
              const fanH = liteMode ? 114 : 154

              const slots = useInfiniteTrack
                ? Array.from({ length: renderHalf * 2 + 1 }, (_, i) => {
                    const slot = tarotTrackPos - renderHalf + i
                    const rel = slot - tarotTrackPos
                    const realIdx = ((slot % items.length) + items.length) % items.length
                    return { slotKey: `${deck.id}-slot-${slot}`, card: items[realIdx], realIdx, rel }
                  })
                : items.map((card, realIdx) => ({
                    slotKey: card.id,
                    card,
                    realIdx,
                    rel: realIdx - safeIndex,
                  }))

              return slots.map(({ slotKey, card, realIdx, rel }) => {
                const absRel = Math.abs(rel)
                const isEdgeBuffer = useInfiniteTrack && absRel > visibleHalf
                const isSelected = rel === 0
                const isHov = !isEdgeBuffer && hoveredTarotIdx === realIdx

                const tx = rel * spreadStep
                const arcDrop = rel * rel * (liteMode ? 3.2 : 2.5)
                const rot = rel * (liteMode ? 5.6 : 4.2)
                const liftY = isSelected ? (liteMode ? -18 : -24) : isHov ? -14 : 0
                const sc = isEdgeBuffer ? 0.84 : isSelected ? 1.08 : isHov ? 1.04 : Math.max(0.88, 0.97 - absRel * 0.016)
                const op = isEdgeBuffer ? 0 : Math.max(0.58, 1 - absRel * 0.075)

                return (
                  <button
                    key={slotKey}
                    type="button"
                    onMouseEnter={() => {
                      if (isEdgeBuffer) return
                      setHoveredTarotIdx(realIdx)
                      vaultAudio.playCardBrush(0.95 + Math.max(-4, Math.min(4, rel)) * 0.03)
                    }}
                    onMouseLeave={() =>
                      setHoveredTarotIdx((curr) => (curr === realIdx ? null : curr))
                    }
                    onClick={() => {
                      if (isEdgeBuffer) return
                      if (isSelected) {
                        onOpenLightbox(realIdx)
                      } else {
                        stepIndex(rel)
                      }
                    }}
                    title={isSelected ? `再次点击放大：${card.title}` : `平移抽起：${card.title}`}
                    style={{
                      left: '50%',
                      bottom: liteMode ? '34px' : '44px',
                      width: `${fanW}px`,
                      height: `${fanH}px`,
                      zIndex: isSelected ? 30 : isHov ? 25 : 20 - absRel,
                      opacity: op,
                      pointerEvents: isEdgeBuffer ? 'none' : 'auto',
                      willChange: 'transform',
                      transform: `translate3d(calc(-50% + ${tx}px), ${(arcDrop + liftY).toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) scale(${sc.toFixed(3)})`,
                      transition:
                        'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease',
                      borderColor: isSelected ? '#FFF1BA' : `${card.ambientHex}bb`,
                      boxShadow: isSelected
                        ? `0 18px 34px rgba(0,0,0,0.85), 0 0 22px ${card.ambientHex}99`
                        : '0 10px 20px rgba(0,0,0,0.62)',
                    }}
                    className="absolute overflow-hidden rounded-[12px] border-[2px] bg-[#16120E] focus:outline-none"
                  >
                    <img
                      src={card.thumbUrl}
                      alt={card.title}
                      loading="eager" decoding="async"
                      draggable={false}
                      className="h-full w-full object-cover object-[50%_22%]"
                    />
                    <div
                      className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/82 via-black/32 to-transparent px-2 pt-5 pb-1.5 transition-opacity ${
                        isSelected || isHov ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      <span className="font-editorial block truncate text-[11px] font-medium text-[#F8F3EA]">
                        {card.title}
                      </span>
                    </div>
                  </button>
                )
              })
            })()}
          </div>

          {/* Interactive Current Magic Array Pill (Auto-Matched by Artwork Color · Click to Cycle All 6!) */}
          <div className="relative z-30 mt-3 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={cycleMagicArray}
              className={`flex items-center gap-2 rounded-full border px-3.5 py-1 text-[11.5px] backdrop-blur-md transition hover:scale-[1.02] ${pillSurface}`}
              title="点击轮换预览全部 6 套法阵，或回归随画作主色自动感应"
            >
              <span
                className="h-2.5 w-2.5 rounded-full shadow-sm"
                style={{
                  backgroundColor: activeArrayMeta.signatureHex,
                  boxShadow: `0 0 8px ${activeArrayMeta.signatureHex}`,
                }}
              />
              <span className="font-medium">{activeArrayMeta.nameZh}</span>
              <span className={`font-mono-tech text-[10px] ${muted}`}>
                {manualArrayId ? '手动锁定 · 点此切换' : '随画主色感应 · 点此换阵'}
              </span>
            </button>
            <span className={`font-mono-tech text-[10px] tracking-[0.12em] uppercase ${muted}`}>
              滚轮 / 点击扇面抽牌 · 点主卡进灯箱
            </span>
          </div>
        </div>
          )
        })()
      ) : (
        /* -------------------------------------------------------------------
         * MODE B: Contact Sheet / Gallery Wall (平铺展墙)
         * ----------------------------------------------------------------- */
        <div
          className={`grid gap-6 ${
            isLandscapeDeck
              ? 'grid-cols-1 md:grid-cols-2'
              : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
          }`}
        >
          {items.map((item, idx) => {
            const isDragTarget =
              dragTargetItemId === item.id && draggingItemId !== null && draggingItemId !== item.id
            const menuOpen = moveMenuItemId === `wall-${item.id}`
            return (
              <div
                key={item.id}
                draggable={isCurator}
                onDragStart={(e) => {
                  if (!isCurator) return
                  draggingItemIdRef.current = item.id
                  e.dataTransfer.effectAllowed = 'move'
                  e.dataTransfer.setData('application/x-atelier-card', item.id)
                  e.dataTransfer.setData('text/plain', item.id)
                  window.requestAnimationFrame(() => {
                    if (draggingItemIdRef.current === item.id) setDraggingItemId(item.id)
                  })
                }}
                onDragEnter={(e) => {
                  const src = draggingItemIdRef.current
                  if (!isCurator || !src || src === item.id) return
                  e.preventDefault()
                  if (dragTargetItemId !== item.id) setDragTargetItemId(item.id)
                }}
                onDragOver={(e) => {
                  const src = draggingItemIdRef.current
                  if (!isCurator || !src || src === item.id) return
                  e.preventDefault()
                  e.dataTransfer.dropEffect = 'move'
                  if (dragTargetItemId !== item.id) setDragTargetItemId(item.id)
                }}
                onDragLeave={(e) => {
                  if (e.currentTarget.contains(e.relatedTarget as Node)) return
                  if (dragTargetItemId === item.id) setDragTargetItemId(null)
                }}
                onDrop={(e) => {
                  const src =
                    draggingItemIdRef.current ||
                    e.dataTransfer.getData('application/x-atelier-card') ||
                    e.dataTransfer.getData('text/plain')
                  draggingItemIdRef.current = null
                  setDraggingItemId(null)
                  setDragTargetItemId(null)
                  if (!isCurator || !src || src === item.id) return
                  e.preventDefault()
                  vaultAudio.playCrateFlip()
                  onReorderItem(deck.id, src, item.id)
                }}
                onDragEnd={() => {
                  draggingItemIdRef.current = null
                  setDraggingItemId(null)
                  setDragTargetItemId(null)
                }}
                style={{ aspectRatio: `${item.width} / ${item.height}` }}
                className={`group/wall relative cursor-zoom-in rounded-[18px] transition-all ${
                  draggingItemId === item.id ? 'opacity-45' : ''
                } ${
                  isDragTarget
                    ? isGallery
                      ? 'scale-[1.02] ring-2 ring-[#141312] ring-offset-2'
                      : 'scale-[1.02] ring-2 ring-[#DFBD82] ring-offset-2 ring-offset-[#0E0C0A]'
                    : ''
                }`}
              >
                <HoloCard
                  item={item}
                  theme={theme}
                  serialLabel={String(idx + 1).padStart(2, '0')}
                  enableTilt={!isCurator || !draggingItemId}
                  autoPlayLive={false}
                  useFullRes={false}
                  showCaption={false}
                  className="h-full w-full"
                  onClick={() => {
                    onChangeActiveIndex(idx)
                    onOpenLightbox(idx)
                  }}
                />

                {/* Curator Floating Move / Reorder Toolbar on Wall Card */}
                {isCurator && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className={`absolute top-2.5 right-2.5 z-30 flex items-center gap-1 rounded-full border border-white/18 bg-black/72 px-1.5 py-1 text-[#F6F0E6] backdrop-blur-md transition-opacity ${
                      menuOpen ? 'opacity-100' : 'opacity-90 sm:opacity-0 sm:group-hover/wall:opacity-100'
                    }`}
                  >
                    <button
                      type="button"
                      disabled={idx <= 0}
                      onClick={() => {
                        vaultAudio.playCrateFlip()
                        onNudgeItem(deck.id, item.id, -1)
                      }}
                      title="前移一位（也可直接拖拽卡片排序）"
                      aria-label={`前移 ${item.title}`}
                      className="rounded-full p-1 transition hover:bg-white/15 disabled:pointer-events-none disabled:opacity-25"
                    >
                      <Icon size={12}>
                        <polyline points="15 18 9 12 15 6" />
                      </Icon>
                    </button>
                    <button
                      type="button"
                      disabled={idx >= items.length - 1}
                      onClick={() => {
                        vaultAudio.playCrateFlip()
                        onNudgeItem(deck.id, item.id, 1)
                      }}
                      title="后移一位"
                      aria-label={`后移 ${item.title}`}
                      className="rounded-full p-1 transition hover:bg-white/15 disabled:pointer-events-none disabled:opacity-25"
                    >
                      <Icon size={12}>
                        <polyline points="9 18 15 12 9 6" />
                      </Icon>
                    </button>
                    {otherDecks.length > 0 && (
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            setMoveMenuItemId((curr) =>
                              curr === `wall-${item.id}` ? null : `wall-${item.id}`,
                            )
                          }
                          title="移至其他卡盒"
                          className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] transition hover:bg-white/15"
                        >
                          <span>移盒</span>
                        </button>
                        {menuOpen && (
                          <div className="absolute top-full right-0 z-40 mt-2 w-[206px] overflow-hidden rounded-[14px] border border-[#E6C792]/24 bg-[#18130F]/96 p-1.5 text-[#F6F0E6] shadow-2xl backdrop-blur-xl">
                            <p className="px-2.5 py-1 font-mono-tech text-[9.5px] tracking-[0.12em] uppercase opacity-55">
                              移至目标卡盒
                            </p>
                            <div className="max-h-[200px] overflow-y-auto">
                              {otherDecks.map((targetDeck) => (
                                <button
                                  key={targetDeck.id}
                                  type="button"
                                  onClick={() => {
                                    setMoveMenuItemId(null)
                                    vaultAudio.playSlipcaseSlide()
                                    onMoveItemToDeck(item, targetDeck.id)
                                  }}
                                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11.5px] transition hover:bg-white/10"
                                >
                                  <span className="flex min-w-0 items-center gap-2">
                                    <span
                                      className="h-2 w-2 shrink-0 rounded-full"
                                      style={{ backgroundColor: targetDeck.accent }}
                                    />
                                    <span className="truncate">{targetDeck.titleZh}</span>
                                  </span>
                                  <span className="font-mono-tech shrink-0 text-[9.5px] opacity-55">
                                    {targetDeck.items.length}
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
