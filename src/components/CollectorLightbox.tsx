import { useEffect, useState } from 'react'
import type { SeedDeck, VaultItem, VaultTheme } from '../types/vault'
import { vaultAudio } from '../utils/vaultAudio'
import { HoloCard } from './HoloCard'
import { Icon } from './Icons'

interface CollectorLightboxProps {
  deck: SeedDeck
  items: VaultItem[]
  index: number
  theme: VaultTheme
  isCurator: boolean
  isFavorite: boolean
  isPinnedCover: boolean
  pinnedCount: number
  onToggleFavorite: (itemId: string) => void
  onToggleCoverPin: (deckId: string, itemId: string) => void
  onBlindBoxRedraw: () => void
  getNote: (item: VaultItem) => string
  onSaveNote: (itemId: string, note: string) => void
  onSaveTitle: (itemId: string, title: string) => void
  onDeleteItem: (item: VaultItem) => void
  onChangeIndex: (nextIdx: number) => void
  onClose: () => void
}

/**
 * Full-Viewport Collector's Lightbox featuring:
 * - Dynamic artwork-extracted dominant color backdrop
 * - 3D Magnetic Tilt + Holographic Foil Sheen + Live Photo playback
 * - 180-deg Physical 3D Card Flip revealing embossed Collector's Back (5-color palette, metadata, editable prompt/story)
 */
export function CollectorLightbox({
  deck,
  items,
  index,
  theme,
  isCurator,
  isFavorite,
  isPinnedCover,
  pinnedCount,
  onToggleFavorite,
  onToggleCoverPin,
  onBlindBoxRedraw,
  getNote,
  onSaveNote,
  onSaveTitle,
  onDeleteItem,
  onChangeIndex,
  onClose,
}: CollectorLightboxProps) {
  const item = items[index]
  const [flipped, setFlipped] = useState(false)
  const [copiedHex, setCopiedHex] = useState<string | null>(null)
  const [livePaused, setLivePaused] = useState(false)
  const [autoPlay, setAutoPlay] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [draftTitle, setDraftTitle] = useState(item?.title ?? '')
  const [draftNote, setDraftNote] = useState(item ? getNote(item) : '')

  useEffect(() => {
    if (!item) return
    setFlipped(false)
    setLivePaused(false)
    setConfirmDelete(false)
    setDraftTitle(item.title)
    setDraftNote(getNote(item))
  }, [item?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!confirmDelete) return
    const t = window.setTimeout(() => setConfirmDelete(false), 3200)
    return () => window.clearTimeout(t)
  }, [confirmDelete])

  // Optional Museum Slideshow Auto-Play (glides smoothly every 4.2s while on front face)
  useEffect(() => {
    if (!autoPlay || flipped || items.length <= 1) return
    const t = window.setInterval(() => {
      onChangeIndex((index + 1) % items.length)
    }, 4200)
    return () => window.clearInterval(t)
  }, [autoPlay, flipped, index, items.length, onChangeIndex])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const typing =
        e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }
      if (typing) return
      if (e.key === ' ' || e.key.toLowerCase() === 'f') {
        e.preventDefault()
        vaultAudio.playCardFlip180()
        setFlipped((v) => !v)
      } else if (e.key === 'ArrowRight' && index < items.length - 1) {
        e.preventDefault()
        vaultAudio.playCrateFlip()
        onChangeIndex(index + 1)
      } else if (e.key === 'ArrowLeft' && index > 0) {
        e.preventDefault()
        vaultAudio.playCrateFlip()
        onChangeIndex(index - 1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [index, items.length, onChangeIndex, onClose])

  if (!item) return null

  const isGallery = theme === 'gallery'
  const isLand = item.width > item.height * 1.15
  const serialText = `NO. ${String(index + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`

  const handleCopyHex = (hex: string) => {
    navigator.clipboard?.writeText(hex).catch(() => {})
    setCopiedHex(hex)
    window.setTimeout(() => {
      setCopiedHex((curr) => (curr === hex ? null : curr))
    }, 1500)
  }

  const handleDownload = () => {
    const a = document.createElement('a')
    a.href = item.imageUrl
    a.download = `${item.title}.webp`
    a.click()
  }

  const handleDownloadVideo = () => {
    if (!item.liveVideoUrl) return
    const a = document.createElement('a')
    a.href = item.liveVideoUrl
    a.download = `${item.title}_live.mp4`
    a.click()
  }

  const handleDeleteClick = () => {
    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }
    setConfirmDelete(false)
    onDeleteItem(item)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-between p-4 sm:p-7"
      style={{
        background: isGallery
          ? `radial-gradient(circle at 50% 45%, ${item.ambientHex}2e 0%, rgba(243,239,230,0.96) 62%)`
          : `radial-gradient(circle at 50% 45%, ${item.ambientHex}42 0%, rgba(10,8,7,0.95) 62%)`,
        backdropFilter: 'blur(20px)',
      }}
      onClick={onClose}
    >
      {/* Top Bar */}
      <div
        className={`flex w-full max-w-[1160px] items-center justify-between ${
          isGallery ? 'text-[#1C1916]' : 'text-[#F3ECE1]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <span
            className="font-mono-tech text-[11px] font-medium tracking-[0.18em]"
            style={{ color: deck.accent }}
          >
            {serialText}
          </span>
          <span className="opacity-30">·</span>
          <span className="font-editorial text-[16px] tracking-[0.06em]">{deck.titleZh}</span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12px] transition ${
            isGallery
              ? 'border-[#1C1916]/14 bg-white/75 hover:bg-white'
              : 'border-white/14 bg-white/8 hover:bg-white/14'
          }`}
        >
          <Icon size={14}>
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </Icon>
          <span>关闭 (Esc)</span>
        </button>
      </div>

      {/* Center 3D Flippable Collector's Card */}
      <div
        className="relative flex flex-1 items-center justify-center py-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Prev / Next Navigation Arrows */}
        <button
          type="button"
          disabled={index <= 0}
          onClick={() => onChangeIndex(index - 1)}
          aria-label="上一张"
          className={`fixed left-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border backdrop-blur-md transition sm:left-8 ${
            isGallery
              ? 'border-[#1C1916]/14 bg-white/78 text-[#1C1916]'
              : 'border-white/14 bg-black/48 text-[#F3ECE1]'
          } ${index <= 0 ? 'pointer-events-none opacity-20' : 'hover:scale-105'}`}
        >
          <Icon size={18}>
            <polyline points="15 18 9 12 15 6" />
          </Icon>
        </button>

        <button
          type="button"
          disabled={index >= items.length - 1}
          onClick={() => onChangeIndex(index + 1)}
          aria-label="下一张"
          className={`fixed right-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border backdrop-blur-md transition sm:right-8 ${
            isGallery
              ? 'border-[#1C1916]/14 bg-white/78 text-[#1C1916]'
              : 'border-white/14 bg-black/48 text-[#F3ECE1]'
          } ${index >= items.length - 1 ? 'pointer-events-none opacity-20' : 'hover:scale-105'}`}
        >
          <Icon size={18}>
            <polyline points="9 18 15 12 9 6" />
          </Icon>
        </button>

        {/* Physical 3D 180-deg Flip Card Container */}
        <div
          className="holo-perspective"
          style={{
            width: isLand ? 'min(820px, 84vw)' : 'min(430px, 82vw)',
            height: isLand ? 'min(490px, 64vh)' : 'min(590px, 72vh)',
          }}
        >
          <div className={`flip-inner ${flipped ? 'is-flipped' : ''}`}>
            {/* FRONT FACE: Full-Res Holo Artwork + Live Photo */}
            <div className="flip-face">
              <HoloCard
                item={item}
                theme={theme}
                serialLabel={serialText}
                enableTilt={!flipped}
                autoPlayLive={!livePaused && !flipped}
                useFullRes
                showCaption
                className="h-full w-full"
              />
            </div>

            {/* BACK FACE: Embossed Collector's Colophon, 5-Color Swatch Palette & Editable Notes */}
            <div
              className={`flip-face flip-back flex flex-col justify-between overflow-hidden rounded-[18px] border p-6 shadow-2xl ${
                isGallery
                  ? 'border-[#1C1916]/16 bg-[#FAF7F0] text-[#1C1916]'
                  : 'border-[#E6C792]/24 bg-[#16120E] text-[#F3ECE1]'
              }`}
            >
              {/* Engraved Inner Border */}
              <div
                className={`pointer-events-none absolute inset-[9px] rounded-[12px] border ${
                  isGallery ? 'border-[#1C1916]/10' : 'border-[#E6C792]/16'
                }`}
              />

              <div className="relative z-10 flex flex-col gap-4">
                {/* Colophon Header */}
                <div className="flex items-center justify-between border-b pb-3 border-current/10">
                  <div>
                    <p
                      className="font-mono-tech text-[10px] tracking-[0.2em] uppercase"
                      style={{ color: deck.accent }}
                    >
                      ATELIER VAULT · 藏品铭牌
                    </p>
                    <p className="font-mono-tech mt-0.5 text-[11px] opacity-65">
                      {serialText} · {item.width} × {item.height} px
                      {item.liveVideoUrl ? ' · LIVE MP4' : ''}
                    </p>
                  </div>
                  <span
                    className="h-7 w-7 rounded-full border border-current/15"
                    style={{ backgroundColor: item.ambientHex }}
                    title={`主氛围色 ${item.ambientHex}`}
                  />
                </div>

                {/* Card Title (Editable in Curator Mode, Read-Only Plaque for Visitors) */}
                {isCurator ? (
                  <label className="block">
                    <span className="font-mono-tech text-[10px] tracking-[0.16em] uppercase opacity-55">
                      藏品题名 · TITLE（可编辑）
                    </span>
                    <input
                      type="text"
                      value={draftTitle}
                      onChange={(e) => {
                        setDraftTitle(e.target.value)
                        onSaveTitle(item.id, e.target.value)
                      }}
                      className={`font-editorial mt-1 w-full rounded-lg border bg-transparent px-3 py-1.5 text-[18px] font-medium tracking-[0.06em] focus:outline-none ${
                        isGallery
                          ? 'border-[#1C1916]/14 focus:border-[#8B6A3C]'
                          : 'border-white/12 focus:border-[#D4AF72]'
                      }`}
                    />
                  </label>
                ) : (
                  <div>
                    <span className="font-mono-tech text-[10px] tracking-[0.16em] uppercase opacity-55">
                      藏品题名 · TITLE
                    </span>
                    <p className="font-editorial mt-1 text-[20px] font-medium tracking-[0.07em]">
                      {draftTitle}
                    </p>
                  </div>
                )}

                {/* Auto-Extracted 5-Color Swatch Strip (Click to Copy Hex) */}
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-[10px] tracking-[0.16em] uppercase opacity-55">
                      提取色卡 · PALETTE（点击复制）
                    </span>
                    {copiedHex && (
                      <span
                        className="font-mono-tech text-[10px] font-medium"
                        style={{ color: deck.accent }}
                      >
                        已复制 {copiedHex}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 grid grid-cols-5 gap-2">
                    {item.palette.map((hex, i) => (
                      <button
                        key={`${hex}-${i}`}
                        type="button"
                        onClick={() => handleCopyHex(hex)}
                        className={`group flex flex-col items-center gap-1 rounded-lg border p-1.5 transition hover:-translate-y-0.5 ${
                          isGallery
                            ? 'border-[#1C1916]/10 bg-white/75'
                            : 'border-white/10 bg-white/[0.04]'
                        }`}
                      >
                        <span
                          className="h-7 w-full rounded-[5px] shadow-inner"
                          style={{ backgroundColor: hex }}
                        />
                        <span className="font-mono-tech text-[9px] opacity-70">{hex}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Prompt / Story Notes (Editable in Curator Mode, Read-Only in Visitor Mode) */}
                {isCurator ? (
                  <label className="block flex-1">
                    <span className="font-mono-tech text-[10px] tracking-[0.16em] uppercase opacity-55">
                      提示词 / 拍摄故事笔记 · NOTES（自动保存）
                    </span>
                    <textarea
                      rows={isLand ? 3 : 6}
                      value={draftNote}
                      onChange={(e) => {
                        setDraftNote(e.target.value)
                        onSaveNote(item.id, e.target.value)
                      }}
                      placeholder="在这里记录你的 Krea2 提示词、LoRA 配方或这张照片背后的故事..."
                      className={`mt-1.5 w-full resize-none rounded-xl border p-3 text-[12.5px] leading-[1.65] focus:outline-none ${
                        isGallery
                          ? 'border-[#1C1916]/14 bg-white/70 focus:border-[#8B6A3C]'
                          : 'border-white/12 bg-white/[0.04] focus:border-[#D4AF72]'
                      }`}
                    />
                  </label>
                ) : (
                  <div className="flex-1">
                    <span className="font-mono-tech text-[10px] tracking-[0.16em] uppercase opacity-55">
                      馆藏注解 · CURATOR NOTE
                    </span>
                    <div
                      className={`mt-1.5 rounded-xl border p-3 text-[12.5px] leading-[1.7] opacity-85 ${
                        isGallery
                          ? 'border-[#1C1916]/10 bg-white/55'
                          : 'border-white/8 bg-white/[0.03]'
                      }`}
                    >
                      {draftNote}
                    </div>
                  </div>
                )}
              </div>

              <div className="relative z-10 flex items-center justify-between pt-2 text-[10.5px] opacity-55">
                <span className="font-mono-tech">{deck.titleEn}</span>
                <span>再次点击「翻转正面」回赏画作</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Action Dock */}
      <div
        className={`flex max-w-[96vw] flex-wrap items-center justify-center gap-1.5 rounded-full border px-2.5 py-1.5 backdrop-blur-xl ${
          isGallery
            ? 'border-[#1C1916]/12 bg-white/82 text-[#1C1916] shadow-lg'
            : 'border-[#E6C792]/18 bg-[#18130F]/88 text-[#F3ECE1] shadow-2xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => {
            vaultAudio.playCardFlip180()
            setFlipped((v) => !v)
          }}
          className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11.5px] font-medium transition ${
            isGallery
              ? 'bg-[#1C1916] text-[#F8F5EE] hover:bg-[#332E28]'
              : 'bg-[#DFBD82] text-[#14100C] hover:bg-[#EBD09F]'
          }`}
          title="翻转卡片查看背面铭牌与色卡（快捷键 Space）"
        >
          <Icon size={14}>
            <polyline points="17 1 21 5 17 9" />
            <path d="M3 11V9a4 4 0 0 1 4-4h14" />
            <polyline points="7 23 3 19 7 15" />
            <path d="M21 13v2a4 4 0 0 1-4 4H3" />
          </Icon>
          <span>{flipped ? '翻转正面' : '翻转卡背'}</span>
        </button>

        {isCurator && (
          <button
            type="button"
            onClick={() => onToggleCoverPin(deck.id, item.id)}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11.5px] transition ${
              isPinnedCover
                ? isGallery
                  ? 'bg-[#8B6A3C]/14 text-[#8B6A3C] font-medium'
                  : 'bg-[#DFBD82]/18 text-[#EBD09F] font-medium'
                : isGallery
                  ? 'hover:bg-[#1C1916]/8'
                  : 'hover:bg-white/10'
            }`}
            title="将此张设为首页卡盒展示的 4 张封面之一"
          >
            <Icon size={13}>
              <path d="M12 17v5" />
              <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
            </Icon>
            <span>{isPinnedCover ? `封面 (${pinnedCount}/4)` : '设为封面'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onBlindBoxRedraw}
          className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11.5px] transition ${
            isGallery ? 'hover:bg-[#1C1916]/8' : 'hover:bg-white/10'
          }`}
          title="全馆随机再抽一张盲盒藏品"
        >
          <Icon size={13}>
            <polyline points="16 3 21 3 21 8" />
            <line x1="4" y1="20" x2="21" y2="3" />
            <polyline points="21 16 21 21 16 21" />
            <line x1="15" y1="15" x2="21" y2="21" />
            <line x1="4" y1="4" x2="9" y2="9" />
          </Icon>
          <span>再抽一张</span>
        </button>

        {item.liveVideoUrl && !flipped && (
          <button
            type="button"
            onClick={() => setLivePaused((v) => !v)}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11.5px] transition ${
              isGallery ? 'hover:bg-[#1C1916]/8' : 'hover:bg-white/10'
            }`}
          >
            <Icon size={13}>
              {livePaused ? (
                <polygon points="6 4 20 12 6 20 6 4" />
              ) : (
                <>
                  <rect x="6" y="4" width="4" height="16" />
                  <rect x="14" y="4" width="4" height="16" />
                </>
              )}
            </Icon>
            <span>{livePaused ? '播放微动' : '暂停微动'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onToggleFavorite(item.id)}
          className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11.5px] transition ${
            isFavorite
              ? isGallery
                ? 'bg-[#8B6A3C]/14 text-[#8B6A3C] font-medium'
                : 'bg-[#DFBD82]/18 text-[#EBD09F] font-medium'
              : isGallery
                ? 'hover:bg-[#1C1916]/8'
                : 'hover:bg-white/10'
          }`}
          title="点亮或取消星标精选"
        >
          <Icon size={13}>
            <polygon
              points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
              fill={isFavorite ? 'currentColor' : 'none'}
            />
          </Icon>
          <span>{isFavorite ? '已星标' : '星标'}</span>
        </button>

        {items.length > 1 && (
          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11.5px] transition ${
              autoPlay
                ? isGallery
                  ? 'bg-[#1C1916]/12 text-[#1C1916] font-medium'
                  : 'bg-white/16 text-white font-medium'
                : isGallery
                  ? 'hover:bg-[#1C1916]/8'
                  : 'hover:bg-white/10'
            }`}
            title="开启/暂停 4.2 秒自动展播"
          >
            <Icon size={13}>
              {autoPlay ? (
                <>
                  <rect x="6" y="4" width="4" height="16" />
                  <rect x="14" y="4" width="4" height="16" />
                </>
              ) : (
                <polygon points="6 4 20 12 6 20 6 4" />
              )}
            </Icon>
            <span>{autoPlay ? '展播中' : '自动展播'}</span>
          </button>
        )}

        {isCurator && (
          <>
            <button
              type="button"
              onClick={handleDownload}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11.5px] transition ${
                isGallery ? 'hover:bg-[#1C1916]/8' : 'hover:bg-white/10'
              }`}
              title="下载高清藏品图片"
            >
              <Icon size={13}>
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </Icon>
              <span>下载原图</span>
            </button>

            {item.liveVideoUrl && (
              <button
                type="button"
                onClick={handleDownloadVideo}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11.5px] transition ${
                  isGallery ? 'hover:bg-[#1C1916]/8' : 'hover:bg-white/10'
                }`}
                title="下载 Live 微动 MP4 原视频"
              >
                <Icon size={13}>
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <polygon points="10 9 15 12 10 15 10 9" />
                </Icon>
                <span>下载微动</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleDeleteClick}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11.5px] transition ${
                confirmDelete
                  ? 'bg-[#C94435] text-white font-medium'
                  : isGallery
                    ? 'text-[#B43B2B] hover:bg-[#B43B2B]/10'
                    : 'text-[#F07868] hover:bg-[#F07868]/12'
              }`}
              title={
                item.isBuiltIn
                  ? '将此内置藏品移入馆长回收站（随时可恢复）'
                  : '从本地永久移出此个人导入藏品'
              }
            >
              <Icon size={13}>
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              </Icon>
              <span>{confirmDelete ? '确认删除?' : '删除藏品'}</span>
            </button>
          </>
        )}
      </div>
    </div>
  )
}
