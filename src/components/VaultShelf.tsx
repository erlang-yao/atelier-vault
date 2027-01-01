import { useState } from 'react'
import type { SeedDeck, VaultItem, VaultTheme } from '../types/vault'
import { vaultAudio } from '../utils/vaultAudio'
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

  // Respect user-selected custom cover pins first (up to 4), filling remaining slots with curated defaults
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
  favoriteIds: Set<string>
  coverPins: Record<string, string[]>
  onChangeFilter: (f: ShelfFilter) => void
  onHoverAmbient: (hex: string | null) => void
  onOpenDeck: (deckId: string, initialCardIndex?: number) => void
  onOpenCreateDeck: () => void
  onDeleteCustomDeck: (deckId: string) => void
}

/**
 * Architectural Collector's Record-Crate / Tarot Slipcase Shelf.
 * Features 4 curated representative cards per slipcase with individual finger-pull hover lift
 * and direct jump to the clicked card.
 */
export function VaultShelf({
  decks,
  theme,
  isCurator,
  filter,
  favoriteIds,
  coverPins,
  onChangeFilter,
  onHoverAmbient,
  onOpenDeck,
  onOpenCreateDeck,
  onDeleteCustomDeck,
}: VaultShelfProps) {
  const isGallery = theme === 'gallery'
  const [hoveredCard, setHoveredCard] = useState<{ deckId: string; fanIdx: number } | null>(null)
  const [hoveredDeckId, setHoveredDeckId] = useState<string | null>(null)

  // Filter decks cleanly if user selected LIVE or Favorites filter
  const visibleDecks = decks.filter((d) => {
    if (filter === 'live') return d.items.some((it) => Boolean(it.liveVideoUrl))
    if (filter === 'favorites') return d.items.some((it) => favoriteIds.has(it.id))
    return true
  })

  const slots: Array<{ type: 'deck'; deck: SeedDeck } | { type: 'create' }> = [
    ...visibleDecks.map((deck) => ({ type: 'deck' as const, deck })),
    ...(filter === 'all' && isCurator ? [{ type: 'create' as const }] : []),
  ]
  const rows: Array<typeof slots> = []
  for (let i = 0; i < slots.length; i += 3) {
    rows.push(slots.slice(i, i + 3))
  }

  const ink = isGallery ? 'text-[#1C1916]' : 'text-[#F3ECE1]'
  const muted = isGallery ? 'text-[#1C1916]/60' : 'text-[#E7DAC6]/58'
  const filterPillBase = isGallery
    ? 'text-[#1C1916]/65 hover:text-[#1C1916]'
    : 'text-[#E7DAC6]/65 hover:text-[#F3ECE1]'
  const filterPillActive = isGallery
    ? 'bg-[#1C1916] text-[#F8F5EE]'
    : 'bg-[#DFBD82] text-[#14100C] font-medium'

  return (
    <section className="mx-auto w-full max-w-[1260px] px-6 pt-4 pb-20 sm:px-10">
      {/* Editorial Intro Header + Quick Curated Filter */}
      <div className="mb-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p
            className={`font-mono-tech text-[11px] tracking-[0.24em] uppercase ${
              isGallery ? 'text-[#8B6A3C]' : 'text-[#D4AF72]'
            }`}
          >
            PRIVATE COLLECTION SHELF · 实体抽拉典藏架
          </p>
          <h2
            className={`font-editorial mt-2 whitespace-nowrap text-[24px] font-medium tracking-[0.09em] sm:text-[32px] ${ink}`}
          >
            择一藏盒，抽牌赏光
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            className={`flex items-center rounded-full border p-0.5 backdrop-blur-md ${
              isGallery
                ? 'border-[#1C1916]/12 bg-white/75'
                : 'border-[#E6C792]/16 bg-[#18130F]/82'
            }`}
          >
            <button
              type="button"
              onClick={() => onChangeFilter('all')}
              className={`rounded-full px-3.5 py-1 text-[11.5px] transition ${
                filter === 'all' ? filterPillActive : filterPillBase
              }`}
            >
              全部卡盒
            </button>
            <button
              type="button"
              onClick={() => onChangeFilter('live')}
              className={`rounded-full px-3.5 py-1 text-[11.5px] transition ${
                filter === 'live' ? filterPillActive : filterPillBase
              }`}
            >
              微动 Live
            </button>
            <button
              type="button"
              onClick={() => onChangeFilter('favorites')}
              className={`rounded-full px-3.5 py-1 text-[11.5px] transition ${
                filter === 'favorites' ? filterPillActive : filterPillBase
              }`}
            >
              星标精选 ({favoriteIds.size})
            </button>
          </div>
        </div>
      </div>

      {/* Empty Filter Hint */}
      {visibleDecks.length === 0 && (
        <div
          className={`mx-auto my-12 flex max-w-[440px] flex-col items-center rounded-[22px] border border-dashed px-6 py-12 text-center ${
            isGallery
              ? 'border-[#1C1916]/18 bg-white/45'
              : 'border-[#E6C792]/20 bg-white/[0.025]'
          }`}
        >
          <p className={`font-editorial text-[18px] ${ink}`}>
            {filter === 'favorites' ? '尚未点亮星标藏品' : '当前筛选暂无卡盒'}
          </p>
          <p className={`mt-1.5 text-[12px] ${muted}`}>
            点开任意画作，点击星标即可将心爱藏品归入精选。
          </p>
          <button
            type="button"
            onClick={() => onChangeFilter('all')}
            className={`mt-4 rounded-full px-4 py-1.5 text-[12px] font-medium transition ${filterPillActive}`}
          >
            查看全部卡盒
          </button>
        </div>
      )}

      {/* Physical Shelf Tiers */}
      <div className="flex flex-col gap-16">
        {rows.map((row, rowIdx) => (
          <div key={rowIdx} className="relative">
            <div className="grid grid-cols-1 gap-8 px-2 sm:grid-cols-2 lg:grid-cols-3 lg:px-6">
              {row.map((slot) => {
                if (slot.type === 'create') {
                  return (
                    <button
                      key="create-deck-slot"
                      type="button"
                      onClick={onOpenCreateDeck}
                      className={`group relative flex h-[364px] flex-col items-center justify-center rounded-[20px] border border-dashed p-6 text-center transition-all duration-300 hover:-translate-y-1.5 ${
                        isGallery
                          ? 'border-[#1C1916]/22 bg-white/42 text-[#1C1916]/75 hover:border-[#8B6A3C] hover:bg-white/75'
                          : 'border-[#E6C792]/22 bg-white/[0.025] text-[#EFE4D3]/75 hover:border-[#D4AF72]/60 hover:bg-white/[0.05]'
                      }`}
                    >
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-full border transition-transform duration-300 group-hover:scale-105 ${
                          isGallery
                            ? 'border-[#1C1916]/16 bg-white/80'
                            : 'border-[#D4AF72]/35 bg-[#1B1510]'
                        }`}
                      >
                        <Icon size={20}>
                          <line x1="12" y1="5" x2="12" y2="19" />
                          <line x1="5" y1="12" x2="19" y2="12" />
                        </Icon>
                      </div>
                      <span className="font-editorial mt-4 text-[17px] font-medium tracking-[0.08em]">
                        新建个人卡盒
                      </span>
                      <span className={`mt-1.5 max-w-[210px] text-[12px] leading-relaxed ${muted}`}>
                        随时拖入你的生活摄影、AI 作品或微动短视频，本地持久珍藏
                      </span>
                    </button>
                  )
                }

                const { deck } = slot
                const previews = pickRepresentativeCards(deck, coverPins[deck.id])
                const liveCount = deck.items.filter((i) => i.liveVideoUrl).length
                const isDeckHovered = hoveredDeckId === deck.id
                const activeFanIdx =
                  hoveredCard?.deckId === deck.id ? hoveredCard.fanIdx : null

                return (
                  <div
                    key={deck.id}
                    onMouseEnter={() => {
                      setHoveredDeckId(deck.id)
                      if (previews[0]) onHoverAmbient(previews[0].item.ambientHex)
                    }}
                    onMouseLeave={() => {
                      setHoveredDeckId((curr) => (curr === deck.id ? null : curr))
                      setHoveredCard((curr) => (curr?.deckId === deck.id ? null : curr))
                      onHoverAmbient(null)
                    }}
                    className="group relative flex h-[364px] flex-col justify-end pt-20"
                  >
                    {/* 4 Curated Representative Cards Fanning Out — pulled cleanly ABOVE slipcase rim with ZERO text occlusion! */}
                    <div className="relative mx-auto mb-[-34px] h-[176px] w-[292px]">
                      {previews.length === 0 ? (
                        <div
                          onClick={() => {
                            vaultAudio.playSlipcaseSlide()
                            onOpenDeck(deck.id, 0)
                          }}
                          className={`mx-auto flex h-[142px] w-[112px] cursor-pointer items-center justify-center rounded-[12px] border border-dashed text-[11px] ${
                            isGallery
                              ? 'border-[#1C1916]/20 bg-white/60 text-[#1C1916]/45'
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
                          const allLand = previews.every((p) => p.item.width > p.item.height * 1.15)

                          // Compute base 1 / 2 / 3 / 4-card fan geometry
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

                          // Lift hovered card cleanly ABOVE the slipcase top edge so it NEVER covers DECK 01 / XII ZODIAC!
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
                                  curr?.deckId === deck.id && curr.fanIdx === fanIdx ? null : curr,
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
                                    ? '0 22px 36px rgba(24,20,16,0.28)'
                                    : `0 22px 42px rgba(0,0,0,0.82), 0 0 0 1px ${deck.accent}99`
                                  : undefined,
                              }}
                              className={`absolute overflow-hidden rounded-[12px] border text-left focus:outline-none ${
                                isThisHovered
                                  ? isGallery
                                    ? 'border-[#8B6A3C] bg-[#EFE9DD]'
                                    : 'border-[#EBD09F] bg-[#1B1612]'
                                  : isGallery
                                    ? 'border-white/85 bg-[#E7E1D5] shadow-[0_12px_24px_rgba(24,20,16,0.16)]'
                                    : 'border-[#E9CB95]/28 bg-[#1B1612] shadow-[0_14px_28px_rgba(0,0,0,0.68)]'
                              }`}
                            >
                              <img
                                src={card.thumbUrl}
                                alt={card.title}
                                loading="lazy"
                                draggable={false}
                                className="h-full w-full object-cover"
                              />
                              {/* Floating Mini Title Ribbon shown cleanly when THIS card is pulled up */}
                              <div
                                className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/82 via-black/40 to-transparent px-2 pt-5 pb-1.5 transition-opacity duration-200 ${
                                  isThisHovered ? 'opacity-100' : 'opacity-0'
                                }`}
                              >
                                <span className="font-editorial block truncate text-[11px] font-medium tracking-[0.05em] text-[#F8F3EA]">
                                  {card.title}
                                </span>
                              </div>
                            </button>
                          )
                        })
                      )}
                    </div>

                    {/* Physical Collector's Slipcase Body */}
                    <div
                      role="button"
                      tabIndex={0}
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
                      className={`relative z-20 flex h-[176px] cursor-pointer flex-col justify-between overflow-hidden rounded-[18px] p-5 text-left transition-all duration-300 group-hover:-translate-y-1 ${
                        isGallery ? 'slipcase-gallery' : 'slipcase-nocturne'
                      }`}
                    >
                      <div
                        className="absolute inset-x-0 top-0 h-[3px] opacity-85"
                        style={{ backgroundColor: deck.accent }}
                      />
                      <div
                        className={`pointer-events-none absolute -top-2.5 left-1/2 h-5 w-14 -translate-x-1/2 rounded-full border ${
                          isGallery
                            ? 'border-[#1C1916]/10 bg-[#F3EFE6]'
                            : 'border-[#E6C792]/15 bg-[#0E0C0A]'
                        }`}
                      />

                      <div className="flex items-start justify-between gap-2 pt-1">
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className="font-mono-tech text-[10px] font-medium tracking-[0.18em] uppercase"
                              style={{ color: deck.accent }}
                            >
                              {deck.code}
                            </span>
                            <span className={`font-mono-tech text-[9px] tracking-[0.14em] uppercase ${muted}`}>
                              {deck.spineTag}
                            </span>
                          </div>
                          <h3 className={`font-editorial mt-1.5 text-[19px] font-medium tracking-[0.07em] ${ink}`}>
                            {deck.titleZh}
                          </h3>
                        </div>

                        {isCurator && !deck.isBuiltIn && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              onDeleteCustomDeck(deck.id)
                            }}
                            title="删除此自定义卡盒"
                            aria-label="删除自定义卡盒"
                            className={`rounded-full p-1.5 transition ${
                              isGallery
                                ? 'text-[#1C1916]/45 hover:bg-[#1C1916]/8 hover:text-[#B43B2B]'
                                : 'text-white/40 hover:bg-white/10 hover:text-[#F07868]'
                            }`}
                          >
                            <Icon size={14}>
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                              <path d="M10 11v6" />
                              <path d="M14 11v6" />
                            </Icon>
                          </button>
                        )}
                      </div>

                      <p className={`line-clamp-1 text-[12px] ${muted}`}>{deck.subtitle}</p>

                      <div
                        className={`flex items-center justify-between border-t pt-2.5 ${
                          isGallery ? 'border-[#1C1916]/10' : 'border-white/8'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className={`font-mono-tech text-[11px] ${muted}`}>
                            {String(deck.items.length).padStart(2, '0')} 张藏品
                          </span>
                          {liveCount > 0 && (
                            <span
                              className="font-mono-tech rounded-full px-2 py-0.5 text-[9px] font-medium tracking-[0.12em]"
                              style={{
                                backgroundColor: `${deck.accent}22`,
                                color: deck.accent,
                              }}
                            >
                              {liveCount} LIVE
                            </span>
                          )}
                        </div>

                        <span
                          className={`flex items-center gap-1 text-[11px] font-medium tracking-[0.06em] transition-transform duration-300 group-hover:translate-x-1 ${
                            isGallery ? 'text-[#8B6A3C]' : 'text-[#DFBD82]'
                          }`}
                        >
                          <span>抽出翻阅</span>
                          <Icon size={13}>
                            <line x1="5" y1="12" x2="19" y2="12" />
                            <polyline points="12 5 19 12 12 19" />
                          </Icon>
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Physical Shelf Ledge Plank Beneath Every Row */}
            <div className="relative mt-4">
              <div
                className={`h-[18px] w-full rounded-[6px] ${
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
    </section>
  )
}
