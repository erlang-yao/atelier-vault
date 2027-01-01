export type VaultTheme = 'nocturne' | 'gallery'

export type TrayViewMode = 'crate' | 'tarot' | 'wall'

export interface ComfyRecipe {
  model: string
  loras: string[]
  sampler: string
  steps: number
  cfg: number
  seed?: number | string
  prompt?: string
}

export interface VaultItem {
  id: string
  deckId: string
  title: string
  subtitle: string
  imageUrl: string
  thumbUrl: string
  liveVideoUrl: string | null
  width: number
  height: number
  palette: string[] // 5 extracted #RRGGBB swatches
  ambientHex: string // Vibrant mid-tone ambient glow color
  defaultNote: string
  recipe?: ComfyRecipe
  isBuiltIn: boolean
  createdAt?: number
}

export interface SeedDeck {
  id: string
  code: string
  titleZh: string
  titleEn: string
  subtitle: string
  accent: string
  spineTag: string
  targetCount?: number
  isBuiltIn: boolean
  items: VaultItem[]
}

export interface CustomDeckRecord {
  id: string
  code: string
  titleZh: string
  titleEn: string
  subtitle: string
  accent: string
  spineTag: string
  createdAt: number
}

export interface CustomItemRecord {
  id: string
  deckId: string
  title: string
  subtitle: string
  imageBlob: Blob
  liveVideoBlob: Blob | null
  width: number
  height: number
  palette: string[]
  ambientHex: string
  createdAt: number
}

export interface CardNoteOverride {
  title?: string
  subtitle?: string
  note?: string
}
