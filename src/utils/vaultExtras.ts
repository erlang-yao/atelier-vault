import type { SeedDeck, VaultItem } from '../types/vault'

export interface SeasonalAtmosphere {
  key: 'spring' | 'summer' | 'autumn' | 'winter'
  label: string
  dateLabel: string
  nocturneSpotlight: string
  gallerySpotlight: string
  tintHex: string
}

/**
 * Automatic seasonal color temperature matching the calendar month:
 * Winter cool moonlight blue, Spring celadon mist, Summer warm gold, Autumn copper amber.
 */
export function getSeasonalAtmosphere(now = new Date()): SeasonalAtmosphere {
  const m = now.getMonth() + 1
  const mm = String(m).padStart(2, '0')
  const dd = String(now.getDate()).padStart(2, '0')
  const dateLabel = `${now.getFullYear()}.${mm}.${dd}`

  if (m >= 3 && m <= 5) {
    return {
      key: 'spring',
      label: '春令 · 青瓷微风',
      dateLabel,
      nocturneSpotlight: 'radial-gradient(ellipse 72% 58% at 50% 0%, rgba(114, 198, 168, 0.14) 0%, rgba(212, 175, 114, 0.05) 45%, transparent 100%)',
      gallerySpotlight: 'radial-gradient(ellipse 70% 56% at 50% 0%, rgba(235, 248, 242, 0.85) 0%, transparent 100%)',
      tintHex: '#6EC9A8',
    }
  }
  if (m >= 6 && m <= 8) {
    return {
      key: 'summer',
      label: '夏令 · 暖金日光',
      dateLabel,
      nocturneSpotlight: 'radial-gradient(ellipse 72% 58% at 50% 0%, rgba(230, 178, 96, 0.16) 0%, rgba(212, 140, 82, 0.06) 45%, transparent 100%)',
      gallerySpotlight: 'radial-gradient(ellipse 70% 56% at 50% 0%, rgba(255, 246, 230, 0.9) 0%, transparent 100%)',
      tintHex: '#E4B15C',
    }
  }
  if (m >= 9 && m <= 11) {
    return {
      key: 'autumn',
      label: '秋令 · 琥珀赭暖',
      dateLabel,
      nocturneSpotlight: 'radial-gradient(ellipse 72% 58% at 50% 0%, rgba(224, 137, 99, 0.15) 0%, rgba(196, 146, 86, 0.06) 45%, transparent 100%)',
      gallerySpotlight: 'radial-gradient(ellipse 70% 56% at 50% 0%, rgba(252, 241, 232, 0.88) 0%, transparent 100%)',
      tintHex: '#E08963',
    }
  }
  // Winter (Dec - Feb): cool Nordic blue-slate moonlight
  return {
    key: 'winter',
    label: '冬令 · 冷月青蓝',
    dateLabel,
    nocturneSpotlight: 'radial-gradient(ellipse 72% 58% at 50% 0%, rgba(110, 158, 214, 0.15) 0%, rgba(180, 198, 224, 0.05) 45%, transparent 100%)',
    gallerySpotlight: 'radial-gradient(ellipse 70% 56% at 50% 0%, rgba(236, 243, 252, 0.88) 0%, transparent 100%)',
    tintHex: '#7BA8E8',
  }
}

export interface DailyPick {
  item: VaultItem
  deck: SeedDeck
  itemIndex: number
  dateStamp: string
  weekday: string
}

const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

/**
 * Deterministic date-seeded "Daily Card" picker so every visit on the same day
 * highlights the exact same curated artwork.
 */
export function pickDailyArtwork(decks: SeedDeck[], now = new Date()): DailyPick | null {
  const flat: Array<{ item: VaultItem; deck: SeedDeck; itemIndex: number }> = []
  for (const deck of decks) {
    deck.items.forEach((item, itemIndex) => flat.push({ item, deck, itemIndex }))
  }
  if (flat.length === 0) return null

  const y = now.getFullYear()
  const m = now.getMonth() + 1
  const d = now.getDate()
  const key = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
  let hash = 2166136261
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  const idx = Math.abs(hash) % flat.length
  const picked = flat[idx]
  return {
    ...picked,
    dateStamp: `${y}.${String(m).padStart(2, '0')}.${String(d).padStart(2, '0')}`,
    weekday: WEEKDAYS[now.getDay()],
  }
}

export interface ColorFamily {
  id: string
  label: string
  hex: string
}

export const COLOR_FAMILIES: ColorFamily[] = [
  { id: 'gold', label: '暖金琥珀', hex: '#D8A24A' },
  { id: 'mint', label: '葱绿青瓷', hex: '#39C5BB' },
  { id: 'azure', label: '极光冰蓝', hex: '#5D9CE6' },
  { id: 'crimson', label: '绯红炽焰', hex: '#D4524C' },
  { id: 'violet', label: '暮紫星梦', hex: '#9D72DE' },
  { id: 'silver', label: '银灰月影', hex: '#8E99A8' },
]

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean
  const num = parseInt(full, 16)
  if (Number.isNaN(num)) return [128, 128, 128]
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255]
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  let h = 0
  let s = 0
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0)
        break
      case gn:
        h = (bn - rn) / d + 2
        break
      default:
        h = (rn - gn) / d + 4
        break
    }
    h *= 60
  }
  return [h, s, l]
}

/**
 * Perceptual color distance blending hue proximity, saturation alignment, and redmean RGB distance.
 */
function colorDistance(hexA: string, hexB: string): number {
  const [r1, g1, b1] = hexToRgb(hexA)
  const [r2, g2, b2] = hexToRgb(hexB)
  const rMean = (r1 + r2) / 2
  const dr = r1 - r2
  const dg = g1 - g2
  const db = b1 - b2
  const rgbDist = Math.sqrt(
    (2 + rMean / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rMean) / 256) * db * db,
  )

  const [h1, s1] = rgbToHsl(r1, g1, b1)
  const [h2, s2] = rgbToHsl(r2, g2, b2)
  // If querying a low-saturation silver/grey tone, rely primarily on RGB + low saturation
  if (s1 < 0.18) {
    return rgbDist * 0.72 + s2 * 260
  }
  const dhRaw = Math.abs(h1 - h2)
  const dh = Math.min(dhRaw, 360 - dhRaw)
  return rgbDist * 0.52 + dh * 2.15 + Math.max(0, 0.2 - s2) * 180
}

export interface ColorSearchMatch {
  item: VaultItem
  deck: SeedDeck
  itemIndex: number
  matchedHex: string
  score: number // 0..100 match confidence
}

export function findItemsByColor(
  decks: SeedDeck[],
  targetHex: string,
  limit = 16,
): ColorSearchMatch[] {
  const scored: Array<ColorSearchMatch & { dist: number }> = []

  for (const deck of decks) {
    deck.items.forEach((item, itemIndex) => {
      const candidates = [item.ambientHex, ...item.palette]
      let bestDist = Infinity
      let bestHex = item.ambientHex
      candidates.forEach((cHex, ci) => {
        // Give ambientHex and primary palette swatches slight priority
        const weight = ci === 0 ? 0.92 : 1 + ci * 0.03
        const d = colorDistance(targetHex, cHex) * weight
        if (d < bestDist) {
          bestDist = d
          bestHex = cHex
        }
      })
      if (bestDist < 240) {
        const score = Math.max(40, Math.min(99, Math.round(100 - bestDist * 0.26)))
        scored.push({ item, deck, itemIndex, matchedHex: bestHex, score, dist: bestDist })
      }
    })
  }

  scored.sort((a, b) => a.dist - b.dist)
  return scored.slice(0, limit).map(({ dist: _d, ...rest }) => rest)
}

/**
 * Format a clean, ComfyUI-ready copyable recipe block from item metadata + prompt note.
 */
export function formatComfyRecipe(item: VaultItem, deckTitle: string, noteText: string): string {
  const r = item.recipe
  const lines: string[] = [
    `# ${item.title}（${deckTitle}）`,
    `Resolution: ${item.width} × ${item.height}`,
  ]
  if (r) {
    lines.push(`Model: ${r.model}`)
    if (r.loras.length > 0) {
      lines.push(`LoRAs: ${r.loras.join(' + ')}`)
    }
    lines.push(`Sampler: ${r.sampler} | Steps: ${r.steps} | CFG: ${r.cfg}`)
    if (r.seed !== undefined && r.seed !== '') {
      lines.push(`Seed: ${r.seed}`)
    }
  }
  lines.push(`Palette: ${item.palette.join(', ')}`)
  const promptBody = (noteText || r?.prompt || '').trim()
  if (promptBody) {
    lines.push('', 'Prompt:', promptBody)
  }
  return lines.join('\n')
}

export interface WallpaperPreset {
  id: 'phone' | 'desktop-2k' | 'desktop-4k'
  label: string
  sublabel: string
  width: number
  height: number
}

export const WALLPAPER_PRESETS: WallpaperPreset[] = [
  { id: 'phone', label: '手机壁纸 9:16', sublabel: '1440 × 2560', width: 1440, height: 2560 },
  { id: 'desktop-2k', label: '桌面壁纸 2K', sublabel: '2560 × 1440', width: 2560, height: 1440 },
  { id: 'desktop-4k', label: '桌面壁纸 4K', sublabel: '3840 × 2160', width: 3840, height: 2160 },
]

/**
 * Smart center-cover crop & download as crisp PNG wallpaper via offscreen Canvas.
 * Uses upper-center framing bias (0.34 vertical anchor) for portraits so faces stay centered.
 */
export async function exportCroppedWallpaper(
  item: VaultItem,
  preset: WallpaperPreset,
): Promise<void> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image()
    el.crossOrigin = 'anonymous'
    el.onload = () => resolve(el)
    el.onerror = () => reject(new Error('Image load failed'))
    el.src = item.imageUrl
  })

  const canvas = document.createElement('canvas')
  canvas.width = preset.width
  canvas.height = preset.height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  const srcW = img.naturalWidth
  const srcH = img.naturalHeight
  const srcRatio = srcW / srcH
  const dstRatio = preset.width / preset.height

  let sx = 0
  let sy = 0
  let sw = srcW
  let sh = srcH

  if (srcRatio > dstRatio) {
    // Source is wider -> crop left/right symmetrically
    sw = srcH * dstRatio
    sx = (srcW - sw) / 2
  } else {
    // Source is taller -> bias crop slightly toward upper third for portraits
    sh = srcW / dstRatio
    const verticalBias = srcH > srcW ? 0.32 : 0.48
    sy = Math.max(0, Math.min(srcH - sh, (srcH - sh) * verticalBias))
  }

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, preset.width, preset.height)

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', 0.94),
  )
  if (!blob) throw new Error('Export failed')

  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${item.title}_${preset.id}_${preset.width}x${preset.height}.jpg`
  a.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 4000)
}
