import { useEffect, useState } from 'react'
import type { SeedDeck, VaultItem, VaultTheme } from '../types/vault'
import {
  getInitialGyroStatus,
  isTouchCapableDevice,
  requestGyroPermission,
  type GyroStatus,
} from '../utils/gyroTilt'
import { isMobileLiteMode } from '../utils/mobilePerf'
import { vaultAudio } from '../utils/vaultAudio'
import {
  exportCroppedWallpaper,
  formatComfyRecipe,
  WALLPAPER_PRESETS,
  type WallpaperPreset,
} from '../utils/vaultExtras'
import { HoloCard } from './HoloCard'
import { Icon } from './Icons'

interface CollectorLightboxProps {
  deck: SeedDeck
  allDecks: SeedDeck[]
  items: VaultItem[]
  index: number
  theme: VaultTheme
  isCurator: boolean
  isFavorite: boolean
  isPinnedCover: boolean
  pinnedCount: number
  onToggleFavorite: (itemId: string) => void
  onToggleCoverPin: (deckId: string, itemId: string) => void
  onMoveItemToDeck: (item: VaultItem, targetDeckId: string) => void
  onBlindBoxRedraw: () => void
  onFindSimilarColor: (hex: string) => void
  onStartExhibition: () => void
  onNotify?: (msg: string) => void
  getNote: (item: VaultItem) => string
  onSaveNote: (itemId: string, note: string) => void
  onSaveTitle: (itemId: string, title: string) => void
  onSaveSubtitle: (itemId: string, subtitle: string) => void
  onDeleteItem: (item: VaultItem) => void
  onChangeIndex: (nextIdx: number) => void
  onClose: () => void
}

/**
 * Full-Viewport Collector's Lightbox featuring:
 * - Dynamic artwork-extracted dominant color backdrop
 * - 3D Magnetic Tilt + Holographic Foil Sheen + Live Photo playback
 * - 180-deg Physical Paper-Flex Card Flip + Sheen Sweep revealing Collector's Back
 * - One-click ComfyUI Recipe Copy Pack, 5-Color Swatch -> Color Similarity Search, and Wallpaper Crop Export
 */
export function CollectorLightbox({
  deck,
  allDecks,
  items,
  index,
  theme,
  isCurator,
  isFavorite,
  isPinnedCover,
  pinnedCount,
  onToggleFavorite,
  onToggleCoverPin,
  onMoveItemToDeck,
  onBlindBoxRedraw,
  onFindSimilarColor,
  onStartExhibition,
  onNotify,
  getNote,
  onSaveNote,
  onSaveTitle,
  onSaveSubtitle,
  onDeleteItem,
  onChangeIndex,
  onClose,
}: CollectorLightboxProps) {
  const item = items[index]
  const [flipped, setFlipped] = useState(false)
  const [flipPulsing, setFlipPulsing] = useState(false)
  const [sheenKey, setSheenKey] = useState(0)
  const [copiedHex, setCopiedHex] = useState<string | null>(null)
  const [selectedSwatchHex, setSelectedSwatchHex] = useState<string | null>(null)
  const [copiedRecipe, setCopiedRecipe] = useState(false)
  const [livePaused, setLivePaused] = useState(false)
  const [autoPlay, setAutoPlay] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false)
  const [moveMenuOpen, setMoveMenuOpen] = useState(false)
  const [exportingPreset, setExportingPreset] = useState<string | null>(null)
  const [gyroStatus, setGyroStatus] = useState<GyroStatus>(() => getInitialGyroStatus())
  const [gyroSignalReceived, setGyroSignalReceived] = useState(false)
  const [gyroRecenterToken, setGyroRecenterToken] = useState(0)
  const [isTouchDevice] = useState<boolean>(() => isTouchCapableDevice())
  const [liteMode] = useState<boolean>(() => isMobileLiteMode())
  const otherDecks = allDecks.filter((d) => d.id !== deck.id)
  const [draftTitle, setDraftTitle] = useState(item?.title ?? '')
  const [draftSubtitle, setDraftSubtitle] = useState(item?.subtitle ?? '')
  const [draftNote, setDraftNote] = useState(item ? getNote(item) : '')

  useEffect(() => {
    if (!item) return
    setFlipped(false)
    setFlipPulsing(false)
    setSheenKey(0)
    setLivePaused(false)
    setConfirmDelete(false)
    setDownloadMenuOpen(false)
    setMoveMenuOpen(false)
    setSelectedSwatchHex(null)
    setCopiedRecipe(false)
    setDraftTitle(item.title)
    setDraftSubtitle(item.subtitle ?? '')
    setDraftNote(getNote(item))
  }, [item?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!confirmDelete) return
    const t = window.setTimeout(() => setConfirmDelete(false), 3200)
    return () => window.clearTimeout(t)
  }, [confirmDelete])

  // Optional Slideshow Auto-Play (glides smoothly every 4.2s while on front face)
  useEffect(() => {
    if (!autoPlay || flipped || items.length <= 1) return
    const t = window.setInterval(() => {
      onChangeIndex((index + 1) % items.length)
    }, 4200)
    return () => window.clearInterval(t)
  }, [autoPlay, flipped, index, items.length, onChangeIndex])

  const triggerFlip = () => {
    vaultAudio.playCardFlip180()
    setFlipped((prev) => !prev)
    setFlipPulsing(true)
    setSheenKey((k) => k + 1)
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const typing =
        e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement
      if (e.key === 'Escape') {
        e.preventDefault()
        if (downloadMenuOpen || moveMenuOpen) {
          setDownloadMenuOpen(false)
          setMoveMenuOpen(false)
          return
        }
        onClose()
        return
      }
      if (typing) return
      if (e.key === ' ' || e.key.toLowerCase() === 'f') {
        e.preventDefault()
        triggerFlip()
      } else if (e.key === 'ArrowRight' && items.length > 1) {
        e.preventDefault()
        vaultAudio.playCrateFlip()
        onChangeIndex((index + 1) % items.length)
      } else if (e.key === 'ArrowLeft' && items.length > 1) {
        e.preventDefault()
        vaultAudio.playCrateFlip()
        onChangeIndex((index - 1 + items.length) % items.length)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [index, items.length, onChangeIndex, onClose, downloadMenuOpen, moveMenuOpen])

  if (!item) return null

  const isGallery = theme === 'gallery'
  const isLand = item.width > item.height * 1.15
  const serialText = `NO. ${String(index + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`

  const copyTextSafe = (text: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {
        try {
          const ta = document.createElement('textarea')
          ta.value = text
          ta.style.position = 'fixed'
          ta.style.opacity = '0'
          document.body.appendChild(ta)
          ta.select()
          document.execCommand('copy')
          document.body.removeChild(ta)
        } catch {
          // ignore
        }
      })
    } else {
      try {
        const ta = document.createElement('textarea')
        ta.value = text
        ta.style.position = 'fixed'
        ta.style.opacity = '0'
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        document.body.removeChild(ta)
      } catch {
        // ignore
      }
    }
  }

  const handleCopyHex = (hex: string) => {
    copyTextSafe(hex)
    setCopiedHex(hex)
    setSelectedSwatchHex(hex)
    window.setTimeout(() => {
      setCopiedHex((curr) => (curr === hex ? null : curr))
    }, 1800)
  }

  const handleCopyRecipe = () => {
    const text = formatComfyRecipe(item, deck.titleZh, draftNote)
    copyTextSafe(text)
    setCopiedRecipe(true)
    onNotify?.('已复制 ComfyUI 复刻配方，可直接粘贴使用')
    window.setTimeout(() => setCopiedRecipe(false), 2400)
  }

  const handleDownloadOriginal = () => {
    const a = document.createElement('a')
    a.href = item.imageUrl
    a.download = `${item.title}.webp`
    a.click()
    setDownloadMenuOpen(false)
  }

  const handleDownloadVideo = () => {
    if (!item.liveVideoUrl) return
    const a = document.createElement('a')
    a.href = item.liveVideoUrl
    a.download = `${item.title}_live.mp4`
    a.click()
    setDownloadMenuOpen(false)
  }

  const handleDownloadWallpaper = async (preset: WallpaperPreset) => {
    if (exportingPreset) return
    setExportingPreset(preset.id)
    try {
      await exportCroppedWallpaper(item, preset)
      setDownloadMenuOpen(false)
    } finally {
      setExportingPreset(null)
    }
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
      className="fixed inset-0 z-50 flex flex-col items-center justify-between p-3 sm:p-7"
      style={{
        background: isGallery
          ? `radial-gradient(circle at 50% 44%, ${item.ambientHex}22 0%, rgba(246,245,240,${liteMode ? '0.99' : '0.96'}) 64%)`
          : `radial-gradient(circle at 50% 44%, ${item.ambientHex}${liteMode ? '2e' : '40'} 0%, rgba(10,8,7,${liteMode ? '0.985' : '0.95'}) 64%)`,
        backdropFilter: liteMode ? undefined : 'blur(20px)',
        WebkitBackdropFilter: liteMode ? undefined : 'blur(20px)',
      }}
      onClick={() => {
        if (downloadMenuOpen || moveMenuOpen) {
          setDownloadMenuOpen(false)
          setMoveMenuOpen(false)
          return
        }
        onClose()
      }}
    >
      {/* Top Bar */}
      <div
        className={`flex w-full max-w-[1160px] flex-wrap items-center justify-between gap-2 ${
          isGallery ? 'text-[#141312]' : 'text-[#F3ECE1]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center gap-2 whitespace-nowrap sm:gap-3">
          <span
            className="font-mono-tech text-[11px] font-semibold tracking-[0.16em]"
            style={{ color: deck.accent }}
          >
            {serialText}
          </span>
          <span className="opacity-30">·</span>
          <span className="font-editorial text-[15px] font-medium tracking-[0.05em] sm:text-[16px]">
            {deck.titleZh}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Mobile Gyroscope Permission / Recenter Control (shown on touch devices or when live gyro is active) */}
          {((isTouchDevice && (gyroStatus === 'prompt' || gyroStatus === 'active')) || gyroSignalReceived) && (
            <button
              type="button"
              onClick={async () => {
                if (gyroStatus === 'prompt') {
                  const res = await requestGyroPermission()
                  setGyroStatus(res)
                  if (res === 'active') {
                    onNotify?.('已开启手机陀螺仪晃卡 · 轻轻倾斜手腕感受 3D 鎏金光影')
                  } else if (res === 'denied') {
                    onNotify?.('未授予动作传感器权限，可在系统浏览器设置中开启')
                  }
                } else {
                  setGyroRecenterToken((t) => t + 1)
                  onNotify?.('已以当前握持角度重新归零陀螺仪')
                }
              }}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] transition ${
                gyroSignalReceived
                  ? isGallery
                    ? 'border-[#7A592C]/45 bg-[#7A592C]/12 text-[#7A592C] font-medium'
                    : 'border-[#DFBD82]/48 bg-[#DFBD82]/16 text-[#EBD09F] font-medium'
                  : isGallery
                    ? 'border-[#141312]/16 bg-white/90 hover:bg-white'
                    : 'border-white/14 bg-white/8 hover:bg-white/14'
              }`}
              title={
                gyroStatus === 'prompt'
                  ? '点击授权手机陀螺仪，随手腕晃动触发 3D 鎏金反光'
                  : '轻晃手机感受 3D 晃卡；点此以当前握持角度归零'
              }
            >
              <Icon size={13}>
                <circle cx="12" cy="12" r="9" />
                <path d="M3.6 9h16.8" />
                <path d="M3.6 15h16.8" />
                <path d="M11.5 3a17 17 0 0 0 0 18" />
                <path d="M12.5 3a17 17 0 0 1 0 18" />
              </Icon>
              <span>
                {gyroStatus === 'prompt'
                  ? '开启晃卡陀螺仪'
                  : gyroSignalReceived
                    ? '晃卡感应中'
                    : '陀螺仪归零'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onStartExhibition}
            className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11.5px] transition sm:gap-1.5 sm:px-3.5 sm:py-1.5 sm:text-[12px] ${
              isGallery
                ? 'border-[#141312]/16 bg-white/90 hover:bg-white'
                : 'border-white/14 bg-white/8 hover:bg-white/14'
            }`}
            title="全屏缓慢推近轮播，适合投屏或桌面相框"
          >
            <Icon size={13}>
              <rect x="2" y="3" width="20" height="14" rx="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </Icon>
            <span className="hidden sm:inline">展览模式</span>
            <span className="sm:hidden">展览</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11.5px] transition sm:gap-1.5 sm:px-3.5 sm:py-1.5 sm:text-[12px] ${
              isGallery
                ? 'border-[#141312]/16 bg-white/90 hover:bg-white'
                : 'border-white/14 bg-white/8 hover:bg-white/14'
            }`}
          >
            <Icon size={14}>
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </Icon>
            <span className="hidden sm:inline">关闭 (Esc)</span>
            <span className="sm:hidden">关闭</span>
          </button>
        </div>
      </div>

      {/* Center 3D Flippable Collector's Card */}
      <div
        className="relative flex flex-1 items-center justify-center py-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Prev / Next Navigation Arrows (endless circular wrap; hidden on mobile card-back) */}
        <button
          type="button"
          disabled={items.length <= 1}
          onClick={() => {
            vaultAudio.playCrateFlip()
            onChangeIndex((index - 1 + items.length) % items.length)
          }}
          aria-label="上一张"
          className={`fixed left-2 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border backdrop-blur-md transition sm:left-8 sm:h-11 sm:w-11 ${
            flipped && liteMode ? 'hidden' : ''
          } ${
            isGallery
              ? 'border-[#141312]/16 bg-white/90 text-[#141312] shadow-sm'
              : 'border-white/16 bg-black/68 text-[#F3ECE1]'
          } ${items.length <= 1 ? 'pointer-events-none opacity-20' : 'hover:scale-105'}`}
        >
          <Icon size={18}>
            <polyline points="15 18 9 12 15 6" />
          </Icon>
        </button>

        <button
          type="button"
          disabled={items.length <= 1}
          onClick={() => {
            vaultAudio.playCrateFlip()
            onChangeIndex((index + 1) % items.length)
          }}
          aria-label="下一张"
          className={`fixed right-2 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border backdrop-blur-md transition sm:right-8 sm:h-11 sm:w-11 ${
            flipped && liteMode ? 'hidden' : ''
          } ${
            isGallery
              ? 'border-[#141312]/16 bg-white/90 text-[#141312] shadow-sm'
              : 'border-white/16 bg-black/68 text-[#F3ECE1]'
          } ${items.length <= 1 ? 'pointer-events-none opacity-20' : 'hover:scale-105'}`}
        >
          <Icon size={18}>
            <polyline points="9 18 15 12 9 6" />
          </Icon>
        </button>

        {/* Physical 3D 180-deg Paper-Flex Flip Card Container — matches exact artwork aspect ratio (0% cropping!) */}
        {(() => {
          const ar = item.width / Math.max(1, item.height)
          const boxStyle = flipped
            ? {
                width: isLand ? 'min(640px, 88vw)' : 'min(450px, 88vw)',
                height: isLand ? 'min(520px, 68vh)' : 'min(610px, 70vh)',
              }
            : {
                width: `min(88vw, ${isLand ? '920px' : '560px'}, calc(68vh * ${ar.toFixed(4)}))`,
                height: `min(68vh, 660px, calc(88vw / ${ar.toFixed(4)}))`,
              }

          return (
        <div
          className={`${liteMode ? '' : 'holo-perspective'} ${flipPulsing && !liteMode ? 'flip-arc-pulse' : ''}`}
          onAnimationEnd={() => setFlipPulsing(false)}
          style={boxStyle}
        >
          <div className={liteMode ? 'relative h-full w-full' : `flip-inner ${flipped ? 'is-flipped' : ''}`}>
            {/* Mid-Flip Glossy Paper Light Sweep (auto-unmounts after animation) */}
            {!liteMode && sheenKey > 0 && (
              <div
                key={sheenKey}
                onAnimationEnd={() => setSheenKey(0)}
                className="flip-sheen-sweep rounded-[18px]"
              />
            )}

            {/* FRONT FACE: Full-Res Holo Artwork + Live Photo */}
            <div
              className={
                liteMode
                  ? flipped
                    ? 'hidden'
                    : 'relative h-full w-full'
                  : `flip-face ${
                      flipped ? 'pointer-events-none invisible' : 'pointer-events-auto visible'
                    }`
              }
              style={liteMode ? undefined : { transition: 'visibility 0s linear 0.36s' }}
            >
              <HoloCard
                item={item}
                theme={theme}
                enableTilt={!flipped}
                enableGyro={!flipped && gyroStatus === 'active'}
                gyroRecenterToken={gyroRecenterToken}
                onGyroSignal={() => setGyroSignalReceived(true)}
                autoPlayLive={!livePaused && !flipped}
                useFullRes
                showCaption
                className="h-full w-full"
              />
            </div>

            {/* BACK FACE: Embossed Collector's Colophon, 5-Color Swatch Palette, ComfyUI Recipe Pack & Notes */}
            <div
              className={
                liteMode
                  ? flipped
                    ? `relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[18px] border p-5 shadow-2xl ${
                        isGallery
                          ? 'border-[#141312]/18 bg-[#FFFFFF] text-[#141312]'
                          : 'border-[#E6C792]/24 bg-[#16120E] text-[#F3ECE1]'
                      }`
                    : 'hidden'
                  : `flip-face flip-back flex flex-col justify-between overflow-hidden rounded-[18px] border p-5 shadow-2xl sm:p-6 ${
                      flipped ? 'pointer-events-auto visible z-20' : 'pointer-events-none invisible z-0'
                    } ${
                      isGallery
                        ? 'border-[#141312]/18 bg-[#FFFFFF] text-[#141312]'
                        : 'border-[#E6C792]/24 bg-[#16120E] text-[#F3ECE1]'
                    }`
              }
              style={liteMode ? undefined : { transition: 'visibility 0s linear 0.36s' }}
            >
              {/* Engraved Inner Hairline */}
              <div
                className={`pointer-events-none absolute inset-[8px] rounded-[12px] border ${
                  isGallery ? 'border-[#141312]/10' : 'border-[#E6C792]/16'
                }`}
              />

              <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto pr-1">
                {/* Colophon Header + One-Click ComfyUI Copy Pack */}
                <div className="flex items-center justify-between gap-2 border-b border-current/10 pb-2.5">
                  <div>
                    <p
                      className="font-mono-tech text-[10px] font-semibold tracking-[0.18em] uppercase"
                      style={{ color: deck.accent }}
                    >
                      ATELIER VAULT · 藏品铭牌
                    </p>
                    <p className="font-mono-tech mt-0.5 text-[11px] opacity-68">
                      {serialText} · {item.width} × {item.height} px
                      {item.liveVideoUrl ? ' · LIVE MP4' : ''}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyRecipe}
                    className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                      copiedRecipe
                        ? isGallery
                          ? 'border-[#141312] bg-[#141312] text-white'
                          : 'border-[#DFBD82] bg-[#DFBD82] text-[#14100C]'
                        : isGallery
                          ? 'border-[#141312]/18 bg-[#F6F5F0] text-[#141312] hover:bg-[#EAE7DF]'
                          : 'border-[#DFBD82]/35 bg-[#DFBD82]/10 text-[#EBD09F] hover:bg-[#DFBD82]/20'
                    }`}
                    title="复制模型、LoRA 权重、采样参数、Seed 与完整提示词，可直接用于 ComfyUI 复现"
                  >
                    <Icon size={12}>
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </Icon>
                    <span>{copiedRecipe ? '已复制复刻包' : '复制 ComfyUI 配方'}</span>
                  </button>
                </div>

                {/* Card Title & Subtitle */}
                {isCurator ? (
                  <div className="space-y-2">
                    <label className="block">
                      <span className="font-mono-tech text-[10px] tracking-[0.14em] uppercase opacity-58">
                        作品名 · TITLE（可编辑）
                      </span>
                      <input
                        type="text"
                        value={draftTitle}
                        onChange={(e) => {
                          setDraftTitle(e.target.value)
                          onSaveTitle(item.id, e.target.value)
                        }}
                        placeholder="输入作品名"
                        className={`font-editorial mt-1 w-full rounded-lg border bg-transparent px-3 py-1.5 text-[18px] font-medium tracking-[0.04em] focus:outline-none ${
                          isGallery
                            ? 'border-[#141312]/16 focus:border-[#141312]'
                            : 'border-white/12 focus:border-[#D4AF72]'
                        }`}
                      />
                    </label>
                    <label className="block">
                      <span className="font-mono-tech text-[10px] tracking-[0.14em] uppercase opacity-58">
                        副标题 · SUBTITLE（可编辑，留空即隐藏）
                      </span>
                      <input
                        type="text"
                        value={draftSubtitle}
                        onChange={(e) => {
                          setDraftSubtitle(e.target.value)
                          onSaveSubtitle(item.id, e.target.value)
                        }}
                        placeholder="输入副标题，留空则不显示"
                        className={`mt-1 w-full rounded-lg border bg-transparent px-3 py-1.5 text-[12.5px] tracking-[0.03em] focus:outline-none ${
                          isGallery
                            ? 'border-[#141312]/16 focus:border-[#141312]'
                            : 'border-white/12 focus:border-[#D4AF72]'
                        }`}
                      />
                    </label>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tech text-[10px] tracking-[0.14em] uppercase opacity-58">
                        作品名 · TITLE
                      </span>
                      <span className="text-[10.5px] opacity-55">
                        解锁右上角「馆长」后可修改标题与副标题
                      </span>
                    </div>
                    <p className="font-editorial mt-0.5 text-[20px] font-medium tracking-[0.04em]">
                      {draftTitle}
                    </p>
                    {draftSubtitle && (
                      <p className="mt-0.5 text-[12px] opacity-65">{draftSubtitle}</p>
                    )}
                  </div>
                )}

                {/* ComfyUI Technical Specs & LoRA Pills */}
                {item.recipe && (
                  <div
                    className={`rounded-xl border p-2.5 ${
                      isGallery
                        ? 'border-[#141312]/10 bg-[#F6F5F0]'
                        : 'border-white/10 bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5 font-mono-tech text-[10px] opacity-75">
                      <span>{item.recipe.model.replace('.safetensors', '')}</span>
                      <span>
                        {item.recipe.sampler} · {item.recipe.steps} steps · CFG {item.recipe.cfg}
                        {item.recipe.seed ? ` · Seed ${item.recipe.seed}` : ''}
                      </span>
                    </div>
                    {item.recipe.loras.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {item.recipe.loras.map((lora, li) => (
                          <span
                            key={li}
                            className={`font-mono-tech rounded-md px-2 py-0.5 text-[9.5px] ${
                              isGallery
                                ? 'bg-white text-[#141312]/80 shadow-xs'
                                : 'bg-white/8 text-[#EFE4D3]/85'
                            }`}
                          >
                            {lora}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Auto-Extracted 5-Color Swatch Strip (Click Copy Hex + Find Similar by Color!) */}
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tech whitespace-nowrap text-[10px] tracking-[0.14em] uppercase opacity-58">
                      色卡 · PALETTE
                    </span>
                    <div className="flex items-center gap-2 whitespace-nowrap">
                      {copiedHex && (
                        <span
                          className="font-mono-tech text-[10px] font-medium"
                          style={{ color: deck.accent }}
                        >
                          已复制 {copiedHex}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => onFindSimilarColor(selectedSwatchHex ?? item.ambientHex)}
                        className={`whitespace-nowrap text-[10.5px] font-medium underline underline-offset-2 transition ${
                          isGallery ? 'text-[#7A592C]' : 'text-[#DFBD82]'
                        }`}
                      >
                        按此色找相似图 →
                      </button>
                    </div>
                  </div>
                  <div className="mt-1.5 grid grid-cols-5 gap-2">
                    {item.palette.map((hex, i) => {
                      const picked = selectedSwatchHex === hex
                      return (
                        <button
                          key={`${hex}-${i}`}
                          type="button"
                          onClick={() => handleCopyHex(hex)}
                          className={`group flex flex-col items-center gap-1 rounded-lg border p-1.5 transition hover:-translate-y-0.5 ${
                            picked
                              ? isGallery
                                ? 'border-[#141312] bg-[#F6F5F0]'
                                : 'border-[#DFBD82] bg-white/10'
                              : isGallery
                                ? 'border-[#141312]/10 bg-[#FAF9F5]'
                                : 'border-white/10 bg-white/[0.04]'
                          }`}
                        >
                          <span
                            className="h-6 w-full rounded-[5px] shadow-inner"
                            style={{ backgroundColor: hex }}
                          />
                          <span className="font-mono-tech text-[9px] opacity-75">{hex}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Prompt / Story Notes */}
                {isCurator ? (
                  <label className="block flex-1">
                    <span className="font-mono-tech text-[10px] tracking-[0.14em] uppercase opacity-58">
                      提示词 / 笔记 · PROMPT & NOTES（自动保存）
                    </span>
                    <textarea
                      rows={isLand ? 3 : 4}
                      value={draftNote}
                      onChange={(e) => {
                        setDraftNote(e.target.value)
                        onSaveNote(item.id, e.target.value)
                      }}
                      placeholder="在这里记录你的 Krea2 提示词或这张照片背后的故事..."
                      className={`mt-1.5 w-full resize-none rounded-xl border p-2.5 text-[12px] leading-[1.6] focus:outline-none ${
                        isGallery
                          ? 'border-[#141312]/14 bg-[#F9F8F4] focus:border-[#141312]'
                          : 'border-white/12 bg-white/[0.04] focus:border-[#D4AF72]'
                      }`}
                    />
                  </label>
                ) : (
                  <div className="flex-1">
                    <span className="font-mono-tech text-[10px] tracking-[0.14em] uppercase opacity-58">
                      提示词 / 馆藏说明 · PROMPT & NOTE
                    </span>
                    <div
                      className={`mt-1.5 max-h-[115px] overflow-y-auto rounded-xl border p-2.5 text-[12px] leading-[1.65] opacity-85 ${
                        isGallery
                          ? 'border-[#141312]/10 bg-[#F9F8F4]'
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
                <span>按 Space 键翻回正面</span>
              </div>
            </div>
          </div>
        </div>
          )
        })()}
      </div>

      {/* Bottom Action Dock */}
      <div
        className={`relative flex max-w-[96vw] flex-wrap items-center justify-center gap-1 rounded-[22px] border px-2 py-1.5 backdrop-blur-xl sm:gap-1.5 sm:rounded-full sm:px-2.5 ${
          isGallery
            ? 'border-[#141312]/14 bg-white/94 text-[#141312] shadow-lg'
            : 'border-[#E6C792]/18 bg-[#18130F]/88 text-[#F3ECE1] shadow-2xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={triggerFlip}
          className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11.5px] font-medium transition ${
            isGallery
              ? 'bg-[#141312] text-[#F9F8F4] hover:bg-[#2E2C29]'
              : 'bg-[#DFBD82] text-[#14100C] hover:bg-[#EBD09F]'
          }`}
          title="翻转卡片查看背面配方与色卡（快捷键 Space）"
        >
          <Icon size={14}>
            <polyline points="17 1 21 5 17 9" />
            <path d="M3 11V9a4 4 0 0 1 4-4h14" />
            <polyline points="7 23 3 19 7 15" />
            <path d="M21 13v2a4 4 0 0 1-4 4H3" />
          </Icon>
          <span>{flipped ? '翻转正面' : '翻转卡背'}</span>
        </button>

        {flipped && (
          <button
            type="button"
            onClick={handleCopyRecipe}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11.5px] font-medium transition ${
              copiedRecipe
                ? isGallery
                  ? 'bg-[#141312]/14 text-[#141312]'
                  : 'bg-[#DFBD82]/24 text-[#EBD09F]'
                : isGallery
                  ? 'hover:bg-[#141312]/8'
                  : 'hover:bg-white/10'
            }`}
            title="一键复制 ComfyUI 复刻配方与提示词"
          >
            <Icon size={13}>
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </Icon>
            <span>{copiedRecipe ? '已复制复刻包' : '复制配方'}</span>
          </button>
        )}

        {isCurator && otherDecks.length > 0 && (
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setDownloadMenuOpen(false)
                setMoveMenuOpen((v) => !v)
              }}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11.5px] transition ${
                moveMenuOpen
                  ? isGallery
                    ? 'bg-[#141312]/12 font-medium'
                    : 'bg-white/16 font-medium'
                  : isGallery
                    ? 'hover:bg-[#141312]/8'
                    : 'hover:bg-white/10'
              }`}
              title="将这张藏品移动到另一个卡盒"
            >
              <Icon size={13}>
                <path d="M5 12h14" />
                <path d="M13 6l6 6-6 6" />
              </Icon>
              <span>移至他盒</span>
            </button>

            {moveMenuOpen && (
              <div
                className={`absolute bottom-full left-1/2 mb-2.5 w-[228px] -translate-x-1/2 overflow-hidden rounded-[16px] border p-1.5 shadow-2xl backdrop-blur-xl ${
                  isGallery
                    ? 'border-[#141312]/16 bg-white/98 text-[#141312]'
                    : 'border-[#E6C792]/22 bg-[#1A1511]/96 text-[#F3ECE1]'
                }`}
              >
                <p className="px-3 py-1 font-mono-tech text-[9.5px] tracking-[0.14em] uppercase opacity-55">
                  移动到其他卡盒 · MOVE TO
                </p>
                <div className="max-h-[240px] overflow-y-auto">
                  {otherDecks.map((targetDeck) => (
                    <button
                      key={targetDeck.id}
                      type="button"
                      onClick={() => {
                        setMoveMenuOpen(false)
                        vaultAudio.playSlipcaseSlide()
                        onMoveItemToDeck(item, targetDeck.id)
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
                        <span className="truncate font-medium">{targetDeck.titleZh}</span>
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

        {isCurator && (
          <button
            type="button"
            onClick={() => onToggleCoverPin(deck.id, item.id)}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11.5px] transition ${
              isPinnedCover
                ? isGallery
                  ? 'bg-[#7A592C]/14 text-[#7A592C] font-medium'
                  : 'bg-[#DFBD82]/18 text-[#EBD09F] font-medium'
                : isGallery
                  ? 'hover:bg-[#141312]/8'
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
            isGallery ? 'hover:bg-[#141312]/8' : 'hover:bg-white/10'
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
              isGallery ? 'hover:bg-[#141312]/8' : 'hover:bg-white/10'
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
                ? 'bg-[#7A592C]/14 text-[#7A592C] font-medium'
                : 'bg-[#DFBD82]/18 text-[#EBD09F] font-medium'
              : isGallery
                ? 'hover:bg-[#141312]/8'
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
                  ? 'bg-[#141312]/12 text-[#141312] font-medium'
                  : 'bg-white/16 text-white font-medium'
                : isGallery
                  ? 'hover:bg-[#141312]/8'
                  : 'hover:bg-white/10'
            }`}
            title="开启/暂停 4.2 秒自动翻看"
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
            {/* Unified Original + Wallpaper Crop + Live MP4 Download Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setMoveMenuOpen(false)
                  setDownloadMenuOpen((v) => !v)
                }}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11.5px] transition ${
                  downloadMenuOpen
                    ? isGallery
                      ? 'bg-[#141312]/12 font-medium'
                      : 'bg-white/16 font-medium'
                    : isGallery
                      ? 'hover:bg-[#141312]/8'
                      : 'hover:bg-white/10'
                }`}
                title="下载原图、按手机/桌面分辨率裁切壁纸或导出 Live 视频"
              >
                <Icon size={13}>
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </Icon>
                <span>下载 / 壁纸裁切</span>
              </button>

              {downloadMenuOpen && (
                <div
                  className={`absolute right-0 bottom-full mb-2.5 w-[236px] overflow-hidden rounded-[16px] border p-1.5 shadow-2xl backdrop-blur-xl ${
                    isGallery
                      ? 'border-[#141312]/16 bg-white/98 text-[#141312]'
                      : 'border-[#E6C792]/22 bg-[#1A1511]/96 text-[#F3ECE1]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={handleDownloadOriginal}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[12px] transition ${
                      isGallery ? 'hover:bg-[#141312]/6' : 'hover:bg-white/8'
                    }`}
                  >
                    <span className="font-medium">原图高清 WebP</span>
                    <span className="font-mono-tech text-[10px] opacity-55">
                      {item.width}×{item.height}
                    </span>
                  </button>

                  {item.liveVideoUrl && (
                    <button
                      type="button"
                      onClick={handleDownloadVideo}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[12px] transition ${
                        isGallery ? 'hover:bg-[#141312]/6' : 'hover:bg-white/8'
                      }`}
                    >
                      <span className="font-medium">Live 微动原视频</span>
                      <span className="font-mono-tech text-[10px] opacity-55">MP4</span>
                    </button>
                  )}

                  <div className="my-1 border-t border-current/10" />
                  <p className="px-3 py-1 font-mono-tech text-[9.5px] tracking-[0.14em] uppercase opacity-50">
                    壁纸智能裁切 · WALLPAPER
                  </p>

                  {WALLPAPER_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      disabled={Boolean(exportingPreset)}
                      onClick={() => void handleDownloadWallpaper(preset)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[12px] transition disabled:opacity-50 ${
                        isGallery ? 'hover:bg-[#141312]/6' : 'hover:bg-white/8'
                      }`}
                    >
                      <span>
                        {exportingPreset === preset.id ? '裁切导出中...' : preset.label}
                      </span>
                      <span className="font-mono-tech text-[10px] opacity-55">
                        {preset.sublabel}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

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
