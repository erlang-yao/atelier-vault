import { useEffect, useMemo, useRef, useState } from 'react'
import type { SeedDeck, VaultItem, VaultTheme } from '../types/vault'
import { vaultAudio } from '../utils/vaultAudio'
import {
  COLOR_FAMILIES,
  findItemsByColor,
  type DailyPick,
  type SeasonalAtmosphere,
} from '../utils/vaultExtras'
import { Icon } from './Icons'

export type ShelfFilter = 'all' | 'live' | 'favorites'

/**
 * Curated indices of the 4 most visually iconic & distinct artworks per built-in Krea2 deck.
 */
const CURATED_COVER_INDICES: Record<string, number[]> = {
  'zodiac-v3': [2, 4, 6, 3], // 寅虎 · 辰龙 · 午马 · 卯兔
  'constellation-v3': [4, 7, 10, 11], // 狮子 · 天蝎 · 水瓶 · 双鱼
  'seasons-live': [0, 1, 2, 4], // 春 · 夏 · 秋 · 冬(高冷A，4张全带 2K Live!)
  'prism-portraits': [0, 2, 5, 7], // 碎钻星蝶 · 鎏金琴房 · 月下碎星 · 绯红彩窗
  'lora-alchemy': [0, 2, 6, 8], // 白垩厚涂 · 电影逆光 · 破壁实景 · 和纸水彩
  'oil-wallpapers': [0, 1], // 极光雪原 · 云海花丘
  'miku-collection': [0, 2, 1, 4], // 暗夜超跑 · 虹光超跑 · 薄荷超跑 · 晶体棱镜
}

function pickRepresentativeCards(
  deck: SeedDeck,
  pinnedIds?: string[],
): Array<{ item: VaultItem; itemIndex: number }> {
  const n = deck.items.length
  if (n === 0) return []

  const picked: Array<{ item: VaultItem; itemIndex: number }> = []
  const usedIndices = new Set<number>()

  if (pinnedIds && pinnedIds.length > 0) {
    for (const pid of pinnedIds) {
      const idx = deck.items.findIndex((it) => it.id === pid)
      if (idx !== -1 && !usedIndices.has(idx)) {
        picked.push({ item: deck.items[idx], itemIndex: idx })
        usedIndices.add(idx)
      }
      if (picked.length >= 4) return picked
    }
  }

  const preset = CURATED_COVER_INDICES[deck.id]
  if (preset) {
    for (const idx of preset) {
      if (idx >= 0 && idx < n && !usedIndices.has(idx)) {
        picked.push({ item: deck.items[idx], itemIndex: idx })
        usedIndices.add(idx)
      }
      if (picked.length >= 4) return picked
    }
  }

  const fallbackIndices =
    n <= 4
      ? Array.from({ length: n }, (_, i) => i)
      : [0, Math.floor((n - 1) / 3), Math.floor(((n - 1) * 2) / 3), n - 1]
  for (const idx of fallbackIndices) {
    if (!usedIndices.has(idx)) {
      picked.push({ item: deck.items[idx], itemIndex: idx })
      usedIndices.add(idx)
    }
    if (picked.length >= 4) break
  }
  return picked
}

interface VaultShelfProps {
  decks: SeedDeck[]
  theme: VaultTheme
  isCurator: boolean
  filter: ShelfFilter
  selectedColorHex: string | null
  dailyPick: DailyPick | null
  season: SeasonalAtmosphere
  favoriteIds: Set<string>
  coverPins: Record<string, string[]>
  onChangeFilter: (f: ShelfFilter) => void
  onSelectColorHex: (hex: string | null) => void
  onHoverAmbient: (hex: string | null) => void
  onOpenDeck: (deckId: string, initialCardIndex?: number) => void
  onOpenDirectCard: (deckId: string, itemIndex: number) => void
  onTriggerBlindBox: () => void
  onOpenCreateDeck: () => void
  onDeleteCustomDeck: (deckId: string) => void
  onReorderDecks: (fromDeckId: string, toDeckId: string) => void
  onNudgeDeck: (deckId: string, delta: -1 | 1) => void
}

type ShelfSlot =
  | { type: 'deck'; deck: SeedDeck }
  | { type: 'create' }
  | { type: 'daily'; span: 1 | 2; pick: DailyPick }

/**
 * Architectural Collector's Record-Crate / Tarot Slipcase Shelf:
 * - Natural human editorial copy & 3-tier typography hierarchy
 * - Perceptual Color-Similarity Search bar ("按色找图")
 * - Collection progress rails on each slipcase ("12/12 已集齐")
 * - Physically grounded shelf contact shadows + accent shelf reflections
 * - Trailing empty shelf slot populated with Daily Featured Masterpiece Showcase
 */
export function VaultShelf({
  decks,
  theme,
  isCurator,
  filter,
  selectedColorHex,
  dailyPick,
  season,
  favoriteIds,
  coverPins,
  onChangeFilter,
  onSelectColorHex,
  onHoverAmbient,
  onOpenDeck,
  onOpenDirectCard,
  onTriggerBlindBox,
  onOpenCreateDeck,
  onDeleteCustomDeck,
  onReorderDecks,
  onNudgeDeck,
}: VaultShelfProps) {
  const isGallery = theme === 'gallery'
  const [hoveredCard, setHoveredCard] = useState<{ deckId: string; fanIdx: number } | null>(null)
  const [hoveredDeckId, setHoveredDeckId] = useState<string | null>(null)
  const [draggingDeckId, setDraggingDeckId] = useState<string | null>(null)
  const [dragTargetDeckId, setDragTargetDeckId] = useState<string | null>(null)
  const draggingDeckIdRef = useRef<string | null>(null)
  const [colsPerRow, setColsPerRow] = useState<1 | 2 | 3>(() => {
    if (typeof window === 'undefined') return 3
    if (window.innerWidth >= 1024) return 3
    if (window.innerWidth >= 640) return 2
    return 1
  })

  useEffect(() => {
    const updateCols = () => {
      const w = window.innerWidth
      setColsPerRow(w >= 1024 ? 3 : w >= 640 ? 2 : 1)
    }
    updateCols()
    window.addEventListener('resize', updateCols)
    return () => window.removeEventListener('resize', updateCols)
  }, [])

  const colorMatches = useMemo(() => {
    if (!selectedColorHex) return []
    return findItemsByColor(decks, selectedColorHex, 16)
  }, [decks, selectedColorHex])

  const selectedColorMeta = useMemo(
    () => COLOR_FAMILIES.find((c) => c.hex.toLowerCase() === selectedColorHex?.toLowerCase()),
    [selectedColorHex],
  )

  const visibleDecks = decks.filter((d) => {
    if (filter === 'live') return d.items.some((it) => Boolean(it.liveVideoUrl))
    if (filter === 'favorites') return d.items.some((it) => favoriteIds.has(it.id))
    return true
  })

  // Build responsive physical shelf rows matching exact live grid columns (1/2/3), so NO row ever leaves an orphan gap!
  const { rows, dailyPlacedOnShelf } = useMemo(() => {
    const baseSlots: ShelfSlot[] = [
      ...visibleDecks.map((deck) => ({ type: 'deck' as const, deck })),
      ...(filter === 'all' && isCurator ? [{ type: 'create' as const }] : []),
    ]

    let placedDaily = false
    if (filter === 'all' && dailyPick && baseSlots.length > 0 && colsPerRow > 1) {
      const remainder = baseSlots.length % colsPerRow
      if (remainder !== 0) {
        const missing = (colsPerRow - remainder) as 1 | 2
        baseSlots.push({ type: 'daily', span: missing, pick: dailyPick })
        placedDaily = true
      }
    }

    const grouped: ShelfSlot[][] = []
    let currRow: ShelfSlot[] = []
    let usedCols = 0
    for (const s of baseSlots) {
      const colSpan = s.type === 'daily' ? s.span : 1
      if (usedCols + colSpan > colsPerRow) {
        grouped.push(currRow)
        currRow = []
        usedCols = 0
      }
      currRow.push(s)
      usedCols += colSpan
    }
    if (currRow.length > 0) grouped.push(currRow)
    return { rows: grouped, dailyPlacedOnShelf: placedDaily }
  }, [visibleDecks, filter, isCurator, dailyPick, colsPerRow])

  const ink = isGallery ? 'text-[#141312]' : 'text-[#F6F0E6]'
  const bodyInk = isGallery ? 'text-[#2B2825]/76' : 'text-[#E9DEC9]/74'
  const muted = isGallery ? 'text-[#2B2825]/56' : 'text-[#E7DAC6]/56'
  const filterPillBase = isGallery
    ? 'text-[#1C1916]/68 hover:text-[#141312]'
    : 'text-[#E7DAC6]/68 hover:text-[#F6F0E6]'
  const filterPillActive = isGallery
    ? 'bg-[#141312] text-[#F9F8F4] font-medium'
    : 'bg-[#DFBD82] text-[#14100C] font-medium'

  return (
    <section className="mx-auto w-full max-w-[1260px] px-6 pt-3 pb-20 sm:px-10">
      {/* Editorial Intro + Seasonal Cue + Filter & Color-Similarity Search Bar */}
      <div className="mb-9 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: season.tintHex }}
            />
            <span className={`font-mono-tech text-[11px] tracking-[0.16em] ${muted}`}>
              {season.dateLabel} · {season.label}
            </span>
            {dailyPick && (
              <>
                <span className={`text-[11px] opacity-30`}>/</span>
                <button
                  type="button"
                  onClick={() => {
                    vaultAudio.playSlipcaseSlide()
                    onOpenDirectCard(dailyPick.deck.id, dailyPick.itemIndex)
                  }}
                  className={`flex items-center gap-1.5 text-[11.5px] font-medium transition hover:underline underline-offset-4 ${
                    isGallery ? 'text-[#7A592C]' : 'text-[#E5C58A]'
                  }`}
                >
                  <span>今日藏品：{dailyPick.item.title}</span>
                  <Icon size={12}>
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </Icon>
                </button>
              </>
            )}
          </div>
          <h2
            className={`font-editorial mt-2 text-[26px] font-medium tracking-[0.06em] sm:text-[32px] ${ink}`}
          >
            {selectedColorHex
              ? `按色寻画 · ${selectedColorMeta?.label ?? selectedColorHex}`
              : '挑一盒，慢慢翻'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Color-Similarity Pigment Strip ("按色找图") */}
          <div
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 backdrop-blur-md ${
              isGallery
                ? 'border-[#141312]/14 bg-white/92 shadow-sm'
                : 'border-[#E6C792]/16 bg-[#18130F]/84'
            }`}
          >
            <span className={`mr-1 text-[11px] ${muted}`}>按色找图</span>
            {COLOR_FAMILIES.map((cf) => {
              const active = selectedColorHex?.toLowerCase() === cf.hex.toLowerCase()
              return (
                <button
                  key={cf.id}
                  type="button"
                  onClick={() => {
                    vaultAudio.playCardBrush(1.05)
                    onSelectColorHex(active ? null : cf.hex)
                  }}
                  title={`筛选主色相近的作品：${cf.label}`}
                  aria-label={`按色找图：${cf.label}`}
                  className={`h-4 w-4 rounded-full transition-transform duration-200 hover:scale-125 ${
                    active
                      ? isGallery
                        ? 'scale-125 ring-2 ring-[#141312] ring-offset-2 ring-offset-white'
                        : 'scale-125 ring-2 ring-[#F6F0E6] ring-offset-2 ring-offset-[#18130F]'
                      : 'ring-1 ring-black/15'
                  }`}
                  style={{ backgroundColor: cf.hex }}
                />
              )
            })}
            {selectedColorHex && (
              <button
                type="button"
                onClick={() => onSelectColorHex(null)}
                title="清除颜色筛选"
                className={`ml-1 rounded-full px-1.5 py-0.5 text-[10.5px] transition ${
                  isGallery
                    ? 'bg-[#141312]/8 text-[#141312] hover:bg-[#141312]/15'
                    : 'bg-white/10 text-[#F6F0E6] hover:bg-white/18'
                }`}
              >
                清除
              </button>
            )}
          </div>

          {/* Standard Deck Filter Pills */}
          <div
            className={`flex items-center rounded-full border p-0.5 backdrop-blur-md ${
              isGallery
                ? 'border-[#141312]/14 bg-white/92 shadow-sm'
                : 'border-[#E6C792]/16 bg-[#18130F]/84'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                onSelectColorHex(null)
                onChangeFilter('all')
              }}
              className={`rounded-full px-3.5 py-1 text-[12px] transition ${
                !selectedColorHex && filter === 'all' ? filterPillActive : filterPillBase
              }`}
            >
              全部
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectColorHex(null)
                onChangeFilter('live')
              }}
              className={`rounded-full px-3.5 py-1 text-[12px] transition ${
                !selectedColorHex && filter === 'live' ? filterPillActive : filterPillBase
              }`}
            >
              微动 Live
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectColorHex(null)
                onChangeFilter('favorites')
              }}
              className={`rounded-full px-3.5 py-1 text-[12px] transition ${
                !selectedColorHex && filter === 'favorites' ? filterPillActive : filterPillBase
              }`}
            >
              星标 ({favoriteIds.size})
            </button>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------------
       * COLOR-SIMILARITY RESULT GALLERY ("按色找图" 展墙)
       * ---------------------------------------------------------------- */}
      {selectedColorHex ? (
        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                className="h-4 w-4 rounded-full border border-black/15"
                style={{ backgroundColor: selectedColorHex }}
              />
              <span className={`text-[13px] ${bodyInk}`}>
                找到 <strong>{colorMatches.length}</strong> 张色温相近的作品（点击任意画作直达灯箱精赏）
              </span>
            </div>
            <button
              type="button"
              onClick={() => onSelectColorHex(null)}
              className={`rounded-full border px-3.5 py-1 text-[12px] transition ${
                isGallery
                  ? 'border-[#141312]/16 bg-white text-[#141312] hover:bg-[#141312]/6'
                  : 'border-white/14 bg-white/6 text-[#F6F0E6] hover:bg-white/12'
              }`}
            >
              返回实体书架
            </button>
          </div>

          {colorMatches.length === 0 ? (
            <div
              className={`mx-auto my-12 max-w-[440px] rounded-[20px] border border-dashed px-6 py-12 text-center ${
                isGallery
                  ? 'border-[#141312]/18 bg-white/75'
                  : 'border-[#E6C792]/20 bg-white/[0.025]'
              }`}
            >
              <p className={`font-editorial text-[18px] ${ink}`}>暂时没有特别接近这个色相的作品</p>
              <p className={`mt-1.5 text-[12.5px] ${muted}`}>试试换另一个色点，或在卡背点击任意提取色卡。</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
              {colorMatches.map(({ item, deck, itemIndex, matchedHex, score }) => (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => {
                    onHoverAmbient(item.ambientHex)
                    vaultAudio.playCardBrush(1.0)
                  }}
                  onMouseLeave={() => onHoverAmbient(null)}
                  onClick={() => {
                    vaultAudio.playSlipcaseSlide()
                    onOpenDirectCard(deck.id, itemIndex)
                  }}
                  className={`group relative overflow-hidden rounded-[16px] border text-left transition-all duration-300 hover:-translate-y-1.5 ${
                    isGallery
                      ? 'border-[#141312]/80 bg-[#141312] p-1.5 shadow-[0_14px_28px_rgba(18,16,14,0.16)]'
                      : 'border-[#E9CB95]/22 bg-[#16120E] shadow-[0_16px_34px_rgba(0,0,0,0.62)]'
                  }`}
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[11px]">
                    <img
                      src={item.thumbUrl}
                      alt={item.title}
                      loading="eager" decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/86 via-black/42 to-transparent px-3 pt-10 pb-3 text-[#F8F3EA]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-[10px] tracking-[0.12em] opacity-75">
                          {deck.titleZh}
                        </span>
                        <span className="flex items-center gap-1 rounded-full bg-black/55 px-1.5 py-0.5 font-mono-tech text-[9.5px]">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: matchedHex }}
                          />
                          {score}%
                        </span>
                      </div>
                      <p className="font-editorial mt-0.5 truncate text-[15px] font-medium tracking-[0.04em]">
                        {item.title}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Optional Compact Daily Card Banner ONLY when shelf has zero open slots */}
          {!dailyPlacedOnShelf && dailyPick && filter === 'all' && (
            <div
              className={`mb-10 flex flex-col items-center justify-between gap-5 rounded-[20px] border p-5 sm:flex-row ${
                isGallery
                  ? 'border-[#141312]/14 bg-white shadow-[0_12px_28px_rgba(18,16,14,0.08)]'
                  : 'border-[#E6C792]/18 bg-[#18130F]/90 shadow-xl'
              }`}
            >
              <div className="flex items-center gap-4">
                <img
                  src={dailyPick.item.thumbUrl}
                  alt={dailyPick.item.title}
                  className="h-16 w-14 rounded-lg object-cover shadow"
                />
                <div>
                  <span className={`font-mono-tech text-[10.5px] tracking-[0.16em] ${muted}`}>
                    今日藏品 · {dailyPick.dateStamp} {dailyPick.weekday}
                  </span>
                  <p className={`font-editorial mt-0.5 text-[19px] font-medium ${ink}`}>
                    {dailyPick.item.title}
                  </p>
                  <p className={`text-[12px] ${bodyInk}`}>出自「{dailyPick.deck.titleZh}」</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenDirectCard(dailyPick.deck.id, dailyPick.itemIndex)}
                className={`rounded-full px-4 py-2 text-[12px] font-medium transition ${filterPillActive}`}
              >
                翻看今日这一张
              </button>
            </div>
          )}

          {/* Empty Filter Hint */}
          {visibleDecks.length === 0 && (
            <div
              className={`mx-auto my-12 flex max-w-[440px] flex-col items-center rounded-[22px] border border-dashed px-6 py-12 text-center ${
                isGallery
                  ? 'border-[#141312]/18 bg-white/80'
                  : 'border-[#E6C792]/20 bg-white/[0.025]'
              }`}
            >
              <p className={`font-editorial text-[19px] ${ink}`}>
                {filter === 'favorites' ? '还没有点亮星标的作品' : '这个筛选下暂无卡盒'}
              </p>
              <p className={`mt-1.5 text-[12.5px] ${muted}`}>
                点开喜欢的画作，按一下星标就会收进这里。
              </p>
              <button
                type="button"
                onClick={() => onChangeFilter('all')}
                className={`mt-4 rounded-full px-4 py-1.5 text-[12px] font-medium transition ${filterPillActive}`}
              >
                回到全部卡盒
              </button>
            </div>
          )}

          {/* Physical Architectural Shelf Tiers */}
          <div className="flex flex-col gap-16">
            {rows.map((row, rowIdx) => (
              <div key={rowIdx} className="relative">
                {/* Gallery White-Wall Overhead Track-Light Cones */}
                {isGallery && (
                  <div
                    className="pointer-events-none absolute -top-10 inset-x-0 h-[260px] -z-10 opacity-75"
                    style={{
                      background:
                        'radial-gradient(ellipse 26% 70% at 18% 0%, rgba(255,252,242,0.95) 0%, transparent 100%), radial-gradient(ellipse 26% 70% at 50% 0%, rgba(255,252,242,0.95) 0%, transparent 100%), radial-gradient(ellipse 26% 70% at 82% 0%, rgba(255,252,242,0.95) 0%, transparent 100%)',
                    }}
                  />
                )}

                <div
                  className={`grid gap-8 px-2 lg:px-6 ${
                    colsPerRow === 3
                      ? 'grid-cols-3'
                      : colsPerRow === 2
                        ? 'grid-cols-2'
                        : 'grid-cols-1'
                  }`}
                >
                  {row.map((slot) => {
                    /* -------- CREATE CUSTOM DECK SLOT (Curator Mode) -------- */
                    if (slot.type === 'create') {
                      return (
                        <div key="create-deck-slot" className="relative flex h-[376px] flex-col justify-end">
                          <button
                            type="button"
                            onClick={onOpenCreateDeck}
                            className={`group relative z-20 flex h-[196px] flex-col items-center justify-center rounded-[18px] border border-dashed p-6 text-center transition-all duration-300 hover:-translate-y-1 ${
                              isGallery
                                ? 'border-[#141312]/24 bg-white/80 text-[#141312]/80 hover:border-[#7A592C] hover:bg-white'
                                : 'border-[#E6C792]/24 bg-white/[0.025] text-[#EFE4D3]/80 hover:border-[#D4AF72]/60 hover:bg-white/[0.05]'
                            }`}
                          >
                            <div
                              className={`flex h-11 w-11 items-center justify-center rounded-full border transition-transform duration-300 group-hover:scale-105 ${
                                isGallery
                                  ? 'border-[#141312]/16 bg-[#F6F5F0]'
                                  : 'border-[#D4AF72]/35 bg-[#1B1510]'
                              }`}
                            >
                              <Icon size={18}>
                                <line x1="12" y1="5" x2="12" y2="19" />
                                <line x1="5" y1="12" x2="19" y2="12" />
                              </Icon>
                            </div>
                            <span className="font-editorial mt-3 text-[18px] font-medium tracking-[0.06em]">
                              新建一个卡盒
                            </span>
                            <span className={`mt-1 max-w-[220px] text-[12px] leading-relaxed ${muted}`}>
                              拖入生活照、新画的图或微动短视频
                            </span>
                          </button>
                          <div
                            className={`pointer-events-none mx-4 -mt-1.5 h-3.5 rounded-full ${
                              isGallery
                                ? 'shelf-contact-shadow-gallery'
                                : 'shelf-contact-shadow-nocturne'
                            }`}
                          />
                        </div>
                      )
                    }

                    /* -------- DAILY FEATURED SHOWCASE (Fills Trailing Empty Shelf Slot!) -------- */
                    if (slot.type === 'daily') {
                      const { pick, span } = slot
                      const isWide = span === 2
                      return (
                        <div
                          key="daily-showcase-slot"
                          onMouseEnter={() => onHoverAmbient(pick.item.ambientHex)}
                          onMouseLeave={() => onHoverAmbient(null)}
                          className={`group relative flex h-[376px] flex-col justify-end ${
                            isWide ? 'sm:col-span-2 lg:col-span-2' : ''
                          }`}
                        >
                          <div
                            className={`relative z-20 flex overflow-hidden rounded-[18px] transition-all duration-300 group-hover:-translate-y-1 ${
                              isWide
                                ? 'h-[268px] flex-row items-stretch'
                                : 'h-[268px] flex-col justify-between p-5'
                            } ${isGallery ? 'slipcase-gallery' : 'slipcase-nocturne'}`}
                          >
                            {/* Top Hairline Accent */}
                            <div
                              className="absolute inset-x-0 top-0 h-[3px]"
                              style={{ backgroundColor: pick.item.ambientHex }}
                            />

                            {isWide ? (
                              <>
                                {/* Framed Daily Artwork Left */}
                                <button
                                  type="button"
                                  onClick={() => {
                                    vaultAudio.playSlipcaseSlide()
                                    onOpenDirectCard(pick.deck.id, pick.itemIndex)
                                  }}
                                  className="relative m-4 w-[210px] shrink-0 overflow-hidden rounded-[12px] border border-black/25 bg-black shadow-lg focus:outline-none sm:w-[240px]"
                                >
                                  <img
                                    src={pick.item.thumbUrl}
                                    alt={pick.item.title}
                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                  />
                                  <span className="font-mono-tech absolute top-2.5 left-2.5 rounded-full bg-black/62 px-2.5 py-0.5 text-[10px] tracking-[0.14em] text-[#F6F0E6] backdrop-blur-md">
                                    {pick.dateStamp}
                                  </span>
                                </button>

                                {/* Editorial Plaque Right */}
                                <div className="flex flex-1 flex-col justify-between py-5 pr-6 pl-2 text-left">
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <span
                                        className="font-mono-tech text-[10.5px] font-medium tracking-[0.18em] uppercase"
                                        style={{ color: pick.item.ambientHex }}
                                      >
                                        DAILY PICK · 今日藏品
                                      </span>
                                      <span className={`font-mono-tech text-[10.5px] ${muted}`}>
                                        {pick.weekday}
                                      </span>
                                    </div>
                                    <h3
                                      className={`font-editorial mt-2 text-[24px] font-medium tracking-[0.05em] ${ink}`}
                                    >
                                      {pick.item.title}
                                    </h3>
                                    <p className={`mt-1.5 text-[13px] leading-relaxed ${bodyInk}`}>
                                      今日从「{pick.deck.titleZh}」挑出的值日画作。每天零点自动换新一张，点开能看完整色卡和 ComfyUI 复刻配方。
                                    </p>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-2.5 pt-3">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        vaultAudio.playSlipcaseSlide()
                                        onOpenDirectCard(pick.deck.id, pick.itemIndex)
                                      }}
                                      className={`rounded-full px-4 py-1.5 text-[12px] font-medium transition ${filterPillActive}`}
                                    >
                                      赏今日这一张
                                    </button>
                                    <button
                                      type="button"
                                      onClick={onTriggerBlindBox}
                                      className={`rounded-full border px-3.5 py-1.5 text-[12px] transition ${
                                        isGallery
                                          ? 'border-[#141312]/16 text-[#141312] hover:bg-[#141312]/6'
                                          : 'border-white/14 text-[#E7DAC6] hover:bg-white/10'
                                      }`}
                                    >
                                      手气再抽一张
                                    </button>
                                  </div>
                                </div>
                              </>
                            ) : (
                              /* Compact 1-Column Daily Showcase (Curator Mode Row 3) */
                              <>
                                <div className="flex items-start justify-between gap-3">
                                  <div>
                                    <span
                                      className="font-mono-tech text-[10px] font-medium tracking-[0.16em] uppercase"
                                      style={{ color: pick.item.ambientHex }}
                                    >
                                      今日藏品 · {pick.dateStamp}
                                    </span>
                                    <h3
                                      className={`font-editorial mt-1 text-[20px] font-medium tracking-[0.05em] ${ink}`}
                                    >
                                      {pick.item.title}
                                    </h3>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    vaultAudio.playSlipcaseSlide()
                                    onOpenDirectCard(pick.deck.id, pick.itemIndex)
                                  }}
                                  className="relative my-2.5 h-[132px] w-full overflow-hidden rounded-[10px] border border-black/20"
                                >
                                  <img
                                    src={pick.item.thumbUrl}
                                    alt={pick.item.title}
                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                  />
                                </button>
                                <div className="flex items-center justify-between text-[12px]">
                                  <span className={muted}>{pick.deck.titleZh}</span>
                                  <button
                                    type="button"
                                    onClick={() => onOpenDirectCard(pick.deck.id, pick.itemIndex)}
                                    className={`font-medium ${
                                      isGallery ? 'text-[#7A592C]' : 'text-[#DFBD82]'
                                    }`}
                                  >
                                    翻看这张 →
                                  </button>
                                </div>
                              </>
                            )}
                          </div>

                          {/* Grounded Contact Shadow + Ambient Shelf Reflection */}
                          <div
                            className={`pointer-events-none mx-4 -mt-1.5 h-3.5 rounded-full ${
                              isGallery
                                ? 'shelf-contact-shadow-gallery'
                                : 'shelf-contact-shadow-nocturne'
                            }`}
                          />
                          <div
                            className="pointer-events-none mx-10 -mt-1 h-2 rounded-full opacity-35 blur-sm"
                            style={{
                              background: `radial-gradient(ellipse at center, ${pick.item.ambientHex} 0%, transparent 72%)`,
                            }}
                          />
                        </div>
                      )
                    }

                    /* -------- REGULAR COLLECTOR SLIPCASE SLOT -------- */
                    const { deck } = slot
                    const deckPos = decks.findIndex((d) => d.id === deck.id)
                    const previews = pickRepresentativeCards(deck, coverPins[deck.id])
                    const liveCount = deck.items.filter((i) => i.liveVideoUrl).length
                    const isDeckHovered = hoveredDeckId === deck.id
                    const activeFanIdx =
                      hoveredCard?.deckId === deck.id ? hoveredCard.fanIdx : null
                    const isDragTarget =
                      dragTargetDeckId === deck.id && draggingDeckId !== null && draggingDeckId !== deck.id

                    const target = deck.targetCount ?? Math.max(deck.items.length, 1)
                    const progressRatio = Math.min(1, deck.items.length / target)
                    const isComplete = deck.items.length >= target

                    return (
                      <div
                        key={deck.id}
                        onDragEnter={(e) => {
                          const src = draggingDeckIdRef.current
                          if (!isCurator || !src || src === deck.id) return
                          e.preventDefault()
                          if (dragTargetDeckId !== deck.id) setDragTargetDeckId(deck.id)
                        }}
                        onDragOver={(e) => {
                          const src = draggingDeckIdRef.current
                          if (!isCurator || !src || src === deck.id) return
                          e.preventDefault()
                          e.dataTransfer.dropEffect = 'move'
                          if (dragTargetDeckId !== deck.id) setDragTargetDeckId(deck.id)
                        }}
                        onDragLeave={(e) => {
                          if (e.currentTarget.contains(e.relatedTarget as Node)) return
                          if (dragTargetDeckId === deck.id) setDragTargetDeckId(null)
                        }}
                        onDrop={(e) => {
                          const src =
                            draggingDeckIdRef.current ||
                            e.dataTransfer.getData('application/x-atelier-deck') ||
                            e.dataTransfer.getData('text/plain')
                          draggingDeckIdRef.current = null
                          setDraggingDeckId(null)
                          setDragTargetDeckId(null)
                          if (!isCurator || !src || src === deck.id) return
                          e.preventDefault()
                          vaultAudio.playSlipcaseSlide()
                          onReorderDecks(src, deck.id)
                        }}
                        onMouseEnter={() => {
                          setHoveredDeckId(deck.id)
                          if (previews[0]) onHoverAmbient(previews[0].item.ambientHex)
                        }}
                        onMouseLeave={() => {
                          setHoveredDeckId((curr) => (curr === deck.id ? null : curr))
                          setHoveredCard((curr) => (curr?.deckId === deck.id ? null : curr))
                          onHoverAmbient(null)
                        }}
                        className={`group relative flex h-[376px] flex-col justify-end pt-18 transition-opacity ${
                          draggingDeckId === deck.id ? 'opacity-55' : ''
                        }`}
                      >
                        {/* 4 Curated Representative Cards Fanning Out — pulled cleanly ABOVE slipcase rim */}
                        <div className="relative mx-auto mb-[-34px] h-[176px] w-[292px]">
                          {previews.length === 0 ? (
                            <div
                              onClick={() => {
                                vaultAudio.playSlipcaseSlide()
                                onOpenDeck(deck.id, 0)
                              }}
                              className={`mx-auto flex h-[142px] w-[112px] cursor-pointer items-center justify-center rounded-[12px] border border-dashed text-[11px] ${
                                isGallery
                                  ? 'border-[#141312]/22 bg-white/80 text-[#141312]/48'
                                  : 'border-white/15 bg-white/5 text-white/40'
                              }`}
                            >
                              空盒待藏
                            </div>
                          ) : (
                            previews.map(({ item: card, itemIndex }, fanIdx) => {
                              const count = previews.length
                              const isThisHovered = activeFanIdx === fanIdx
                              const isLand = card.width > card.height * 1.15
                              const allLand = previews.every(
                                (p) => p.item.width > p.item.height * 1.15,
                              )

                              let baseX = 0
                              let baseY = 0
                              let baseRot = 0
                              let baseZ = 10 + fanIdx

                              if (count === 4) {
                                const xs = allLand ? [-80, -28, 28, 80] : [-76, -26, 26, 76]
                                const ys = allLand ? [26, 16, 16, 26] : [10, -2, -2, 10]
                                const rots = [-13, -4.5, 4.5, 13]
                                const zs = [8, 12, 13, 9]
                                baseX = xs[fanIdx]
                                baseY = ys[fanIdx]
                                baseRot = rots[fanIdx]
                                baseZ = zs[fanIdx]
                              } else if (count === 3) {
                                const xs = [-54, 0, 54]
                                const ys = allLand ? [24, 14, 24] : [8, -4, 8]
                                const rots = [-11, 0, 11]
                                const zs = [9, 13, 10]
                                baseX = xs[fanIdx]
                                baseY = ys[fanIdx]
                                baseRot = rots[fanIdx]
                                baseZ = zs[fanIdx]
                              } else if (count === 2) {
                                const xs = isLand ? [-44, 44] : [-38, 38]
                                const ys = [2, 0]
                                const rots = [-7, 7]
                                const zs = [10, 12]
                                baseX = xs[fanIdx]
                                baseY = ys[fanIdx]
                                baseRot = rots[fanIdx]
                                baseZ = zs[fanIdx]
                              }

                              let tx = baseX * (isDeckHovered ? 1.1 : 1)
                              let ty = baseY + (isDeckHovered ? -10 : 0)
                              let rot = baseRot * (isDeckHovered ? 1.05 : 1)
                              let sc = 1
                              let zIdx = baseZ

                              if (isThisHovered) {
                                ty = allLand && count >= 3 ? -34 : -56
                                rot *= 0.2
                                sc = 1.09
                                zIdx = 32
                              } else if (activeFanIdx !== null) {
                                const dir = fanIdx < activeFanIdx ? -1 : 1
                                tx += dir * 11
                                ty += 4
                                sc = 0.96
                              }

                              const cardW = isLand && count <= 2 ? 156 : allLand ? 124 : 104
                              const cardH = isLand && count <= 2 ? 112 : allLand ? 106 : 144

                              return (
                                <button
                                  key={card.id}
                                  type="button"
                                  onMouseEnter={() => {
                                    setHoveredCard({ deckId: deck.id, fanIdx })
                                    onHoverAmbient(card.ambientHex)
                                    vaultAudio.playCardBrush(0.92 + fanIdx * 0.08)
                                  }}
                                  onMouseLeave={() => {
                                    setHoveredCard((curr) =>
                                      curr?.deckId === deck.id && curr.fanIdx === fanIdx
                                        ? null
                                        : curr,
                                    )
                                  }}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    vaultAudio.playSlipcaseSlide()
                                    onOpenDeck(deck.id, itemIndex)
                                  }}
                                  title={`点击直达：${card.title}`}
                                  style={{
                                    width: `${cardW}px`,
                                    height: `${cardH}px`,
                                    left: '50%',
                                    top: '12px',
                                    zIndex: zIdx,
                                    transform: `translate3d(calc(-50% + ${tx}px), ${ty}px, 0) rotate(${rot}deg) scale(${sc})`,
                                    transition:
                                      'transform 340ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 300ms ease, border-color 300ms ease',
                                    boxShadow: isThisHovered
                                      ? isGallery
                                        ? '0 22px 34px rgba(18,16,14,0.34)'
                                        : `0 22px 42px rgba(0,0,0,0.85), 0 0 0 1px ${deck.accent}99`
                                      : undefined,
                                  }}
                                  className={`absolute overflow-hidden rounded-[11px] text-left focus:outline-none ${
                                    isGallery
                                      ? isThisHovered
                                        ? 'border-[2.5px] border-[#141312] bg-[#141312]'
                                        : 'border-[2px] border-[#1C1A18]/85 bg-[#1C1A18] shadow-[0_12px_22px_rgba(18,16,14,0.22)]'
                                      : isThisHovered
                                        ? 'border border-[#EBD09F] bg-[#1B1612]'
                                        : 'border border-[#E9CB95]/30 bg-[#1B1612] shadow-[0_14px_28px_rgba(0,0,0,0.72)]'
                                  }`}
                                >
                                  <img
                                    src={card.thumbUrl}
                                    alt={card.title}
                                    loading="eager" decoding="async"
                                    draggable={false}
                                    className="h-full w-full object-cover object-[50%_22%]"
                                  />
                                  <div
                                    className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/42 to-transparent px-2 pt-5 pb-1.5 transition-opacity duration-200 ${
                                      isThisHovered ? 'opacity-100' : 'opacity-0'
                                    }`}
                                  >
                                    <span className="font-editorial block truncate text-[11px] font-medium tracking-[0.04em] text-[#F8F3EA]">
                                      {card.title}
                                    </span>
                                  </div>
                                </button>
                              )
                            })
                          )}
                        </div>

                        {/* Physical Collector's Slipcase Body (Clear 3-Tier Typography + Progress Rail) */}
                        <div
                          role="button"
                          tabIndex={0}
                          draggable={isCurator}
                          onDragStart={(e) => {
                            if (!isCurator) return
                            draggingDeckIdRef.current = deck.id
                            e.dataTransfer.effectAllowed = 'move'
                            e.dataTransfer.setData('application/x-atelier-deck', deck.id)
                            e.dataTransfer.setData('text/plain', deck.id)
                            // Defer state update by 1 frame so Chromium doesn't cancel the drag on DOM mutation
                            window.requestAnimationFrame(() => {
                              if (draggingDeckIdRef.current === deck.id) {
                                setDraggingDeckId(deck.id)
                              }
                            })
                          }}
                          onDragEnd={() => {
                            draggingDeckIdRef.current = null
                            setDraggingDeckId(null)
                            setDragTargetDeckId(null)
                          }}
                          onClick={() => {
                            vaultAudio.playSlipcaseSlide()
                            onOpenDeck(deck.id, 0)
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault()
                              vaultAudio.playSlipcaseSlide()
                              onOpenDeck(deck.id, 0)
                            }
                          }}
                          className={`relative z-20 flex h-[196px] flex-col justify-between overflow-hidden rounded-[18px] p-5 text-left transition-all duration-300 group-hover:-translate-y-1 ${
                            isCurator ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                          } ${
                            isGallery ? 'slipcase-gallery' : 'slipcase-nocturne'
                          } ${
                            isDragTarget
                              ? isGallery
                                ? 'scale-[1.02] ring-2 ring-[#141312]'
                                : 'scale-[1.02] ring-2 ring-[#DFBD82]'
                              : ''
                          }`}
                        >
                          <div
                            className="absolute inset-x-0 top-0 h-[3px] opacity-90"
                            style={{ backgroundColor: deck.accent }}
                          />
                          <div
                            className={`pointer-events-none absolute -top-2.5 left-1/2 h-5 w-14 -translate-x-1/2 rounded-full border ${
                              isGallery
                                ? 'border-[#141312]/14 bg-[#F6F5F0]'
                                : 'border-[#E6C792]/16 bg-[#0E0C0A]'
                            }`}
                          />

                          {/* Tier 3 Metadata + Tier 2 Strong Deck Title */}
                          <div className="flex items-start justify-between gap-2 pt-1">
                            <div>
                              <div className="flex items-center gap-2">
                                <span
                                  className="font-mono-tech text-[10.5px] font-semibold tracking-[0.16em]"
                                  style={{ color: deck.accent }}
                                >
                                  {deck.code}
                                </span>
                                <span className={`font-mono-tech text-[10px] tracking-[0.12em] uppercase ${muted}`}>
                                  {deck.titleEn}
                                </span>
                              </div>
                              <h3
                                className={`font-editorial mt-1.5 text-[21px] font-medium tracking-[0.04em] ${ink}`}
                              >
                                {deck.titleZh}
                              </h3>
                            </div>

                            {isCurator && (
                              <div className="flex shrink-0 items-center gap-0.5">
                                <button
                                  type="button"
                                  disabled={deckPos <= 0}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    vaultAudio.playSlipcaseSlide()
                                    onNudgeDeck(deck.id, -1)
                                  }}
                                  title="卡盒前移一位（也可直接拖拽卡盒换位）"
                                  aria-label={`将${deck.titleZh}前移一位`}
                                  className={`rounded-full p-1 transition disabled:pointer-events-none disabled:opacity-20 ${
                                    isGallery
                                      ? 'text-[#141312]/58 hover:bg-[#141312]/8 hover:text-[#141312]'
                                      : 'text-white/55 hover:bg-white/10 hover:text-[#EBD09F]'
                                  }`}
                                >
                                  <Icon size={13}>
                                    <polyline points="15 18 9 12 15 6" />
                                  </Icon>
                                </button>
                                <button
                                  type="button"
                                  disabled={deckPos >= decks.length - 1}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    vaultAudio.playSlipcaseSlide()
                                    onNudgeDeck(deck.id, 1)
                                  }}
                                  title="卡盒后移一位（也可直接拖拽卡盒换位）"
                                  aria-label={`将${deck.titleZh}后移一位`}
                                  className={`rounded-full p-1 transition disabled:pointer-events-none disabled:opacity-20 ${
                                    isGallery
                                      ? 'text-[#141312]/58 hover:bg-[#141312]/8 hover:text-[#141312]'
                                      : 'text-white/55 hover:bg-white/10 hover:text-[#EBD09F]'
                                  }`}
                                >
                                  <Icon size={13}>
                                    <polyline points="9 18 15 12 9 6" />
                                  </Icon>
                                </button>
                                {!deck.isBuiltIn && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      onDeleteCustomDeck(deck.id)
                                    }}
                                    title="删除此自定义卡盒"
                                    aria-label="删除自定义卡盒"
                                    className={`rounded-full p-1 transition ${
                                      isGallery
                                        ? 'text-[#141312]/48 hover:bg-[#141312]/8 hover:text-[#B43B2B]'
                                        : 'text-white/45 hover:bg-white/10 hover:text-[#F07868]'
                                    }`}
                                  >
                                    <Icon size={13}>
                                      <polyline points="3 6 5 6 21 6" />
                                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                      <path d="M10 11v6" />
                                      <path d="M14 11v6" />
                                    </Icon>
                                  </button>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Natural Human Description (Readable 2-Line Middle Tier) */}
                          <p className={`line-clamp-2 text-[12.5px] leading-[1.55] ${bodyInk}`}>
                            {deck.subtitle}
                          </p>

                          {/* Collection Progress Bar + Clear Count Tier */}
                          <div className="space-y-2 pt-1">
                            <div
                              className={`h-[2px] w-full overflow-hidden rounded-full ${
                                isGallery ? 'bg-[#141312]/10' : 'bg-white/10'
                              }`}
                            >
                              <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{
                                  width: `${Math.round(progressRatio * 100)}%`,
                                  backgroundColor: deck.accent,
                                }}
                              />
                            </div>

                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`font-mono-tech text-[12.5px] font-medium ${ink}`}
                                >
                                  {deck.items.length}
                                  {deck.targetCount ? (
                                    <span className={`font-normal ${muted}`}>
                                      /{deck.targetCount}
                                    </span>
                                  ) : (
                                    <span className={`ml-0.5 text-[11px] font-normal ${muted}`}>
                                      张
                                    </span>
                                  )}
                                </span>
                                {deck.targetCount && (
                                  <span
                                    className={`text-[10.5px] ${
                                      isComplete
                                        ? isGallery
                                          ? 'font-medium text-[#7A592C]'
                                          : 'font-medium text-[#DFBD82]'
                                        : muted
                                    }`}
                                  >
                                    {isComplete ? '已集齐' : '收集中'}
                                  </span>
                                )}
                                {liveCount > 0 && (
                                  <span
                                    className="font-mono-tech rounded-full px-1.5 py-0.5 text-[9.5px] font-medium"
                                    style={{
                                      backgroundColor: `${deck.accent}20`,
                                      color: deck.accent,
                                    }}
                                  >
                                    {liveCount} LIVE
                                  </span>
                                )}
                              </div>

                              <span
                                className={`flex items-center gap-1 text-[12px] font-medium transition-transform duration-300 group-hover:translate-x-1 ${
                                  isGallery ? 'text-[#141312]' : 'text-[#DFBD82]'
                                }`}
                              >
                                <span>翻看</span>
                                <Icon size={13}>
                                  <line x1="5" y1="12" x2="19" y2="12" />
                                  <polyline points="12 5 19 12 12 19" />
                                </Icon>
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Grounded Contact Shadow + Colored Ambient Shelf Reflection */}
                        <div
                          className={`pointer-events-none mx-4 -mt-1.5 h-3.5 rounded-full transition-opacity duration-300 group-hover:opacity-65 ${
                            isGallery
                              ? 'shelf-contact-shadow-gallery'
                              : 'shelf-contact-shadow-nocturne'
                          }`}
                        />
                        <div
                          className="pointer-events-none mx-8 -mt-1 h-2 rounded-full opacity-32 blur-sm transition-opacity duration-300 group-hover:opacity-60"
                          style={{
                            background: `radial-gradient(ellipse at center, ${deck.accent} 0%, transparent 72%)`,
                          }}
                        />
                      </div>
                    )
                  })}
                </div>

                {/* Physical Shelf Ledge Plank Beneath Every Row */}
                <div className="relative mt-1">
                  <div
                    className={`h-[18px] w-full rounded-[5px] ${
                      isGallery ? 'shelf-plank-gallery' : 'shelf-plank-nocturne'
                    }`}
                  />
                  {!isGallery && (
                    <div className="mx-3 h-[1.5px] bg-gradient-to-r from-transparent via-[#C8A46B]/55 to-transparent" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  )
}
