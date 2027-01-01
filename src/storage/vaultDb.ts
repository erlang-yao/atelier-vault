import type { CardNoteOverride, CustomDeckRecord, CustomItemRecord } from '../types/vault'

const DB_NAME = 'atelier_vault_db_v1'
const DB_VERSION = 1
const STORE_DECKS = 'custom_decks'
const STORE_ITEMS = 'custom_items'
const NOTES_STORAGE_KEY = 'atelier_vault_notes_v1'
const FAVORITES_STORAGE_KEY = 'atelier_vault_favorites_v1'
const COVER_PINS_STORAGE_KEY = 'atelier_vault_cover_pins_v1'
const HIDDEN_BUILTIN_KEY = 'atelier_vault_hidden_builtin_v1'
const LAYOUT_STORAGE_KEY = 'atelier_vault_layout_v1'

export interface CuratorLayout {
  deckOrder: string[]
  itemDeckMoves: Record<string, string>
  itemOrders: Record<string, string[]>
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE_DECKS)) {
        db.createObjectStore(STORE_DECKS, { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains(STORE_ITEMS)) {
        const items = db.createObjectStore(STORE_ITEMS, { keyPath: 'id' })
        items.createIndex('deckId', 'deckId', { unique: false })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export async function loadCustomDecks(): Promise<CustomDeckRecord[]> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_DECKS, 'readonly')
    const req = tx.objectStore(STORE_DECKS).getAll()
    req.onsuccess = () => {
      const list = (req.result as CustomDeckRecord[]).sort((a, b) => a.createdAt - b.createdAt)
      resolve(list)
    }
    req.onerror = () => reject(req.error)
  })
}

export async function saveCustomDeck(deck: CustomDeckRecord): Promise<void> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_DECKS, 'readwrite')
    tx.objectStore(STORE_DECKS).put(deck)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export async function deleteCustomDeck(deckId: string): Promise<void> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_DECKS, STORE_ITEMS], 'readwrite')
    tx.objectStore(STORE_DECKS).delete(deckId)
    const idx = tx.objectStore(STORE_ITEMS).index('deckId')
    const curReq = idx.openCursor(IDBKeyRange.only(deckId))
    curReq.onsuccess = () => {
      const cur = curReq.result
      if (cur) {
        cur.delete()
        cur.continue()
      }
    }
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export async function loadCustomItems(): Promise<CustomItemRecord[]> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_ITEMS, 'readonly')
    const req = tx.objectStore(STORE_ITEMS).getAll()
    req.onsuccess = () => {
      const list = (req.result as CustomItemRecord[]).sort((a, b) => a.createdAt - b.createdAt)
      resolve(list)
    }
    req.onerror = () => reject(req.error)
  })
}

export async function saveCustomItem(item: CustomItemRecord): Promise<void> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_ITEMS, 'readwrite')
    tx.objectStore(STORE_ITEMS).put(item)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export async function updateCustomItemDeck(itemId: string, nextDeckId: string): Promise<void> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_ITEMS, 'readwrite')
    const store = tx.objectStore(STORE_ITEMS)
    const getReq = store.get(itemId)
    getReq.onsuccess = () => {
      const rec = getReq.result as CustomItemRecord | undefined
      if (rec) {
        store.put({ ...rec, deckId: nextDeckId })
      }
    }
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export async function deleteCustomItem(itemId: string): Promise<void> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_ITEMS, 'readwrite')
    tx.objectStore(STORE_ITEMS).delete(itemId)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export function loadNoteOverrides(): Record<string, CardNoteOverride> {
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY)
    if (!raw) return {}
    return JSON.parse(raw) as Record<string, CardNoteOverride>
  } catch {
    return {}
  }
}

export function saveNoteOverride(itemId: string, patch: CardNoteOverride): Record<string, CardNoteOverride> {
  const current = loadNoteOverrides()
  const next = {
    ...current,
    [itemId]: {
      ...current[itemId],
      ...patch,
    },
  }
  try {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(next))
  } catch {
    // ignore quota error
  }
  return next
}

export function loadFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY)
    if (!raw) return []
    return JSON.parse(raw) as string[]
  } catch {
    return []
  }
}

export function saveFavorites(ids: string[]): void {
  try {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(ids))
  } catch {
    // ignore quota error
  }
}

export function loadCoverPins(): Record<string, string[]> {
  try {
    const raw = localStorage.getItem(COVER_PINS_STORAGE_KEY)
    if (!raw) return {}
    return JSON.parse(raw) as Record<string, string[]>
  } catch {
    return {}
  }
}

export function saveCoverPins(pins: Record<string, string[]>): void {
  try {
    localStorage.setItem(COVER_PINS_STORAGE_KEY, JSON.stringify(pins))
  } catch {
    // ignore quota error
  }
}

export function loadHiddenBuiltInIds(): string[] {
  try {
    const raw = localStorage.getItem(HIDDEN_BUILTIN_KEY)
    if (!raw) return []
    return JSON.parse(raw) as string[]
  } catch {
    return []
  }
}

export function saveHiddenBuiltInIds(ids: string[]): void {
  try {
    localStorage.setItem(HIDDEN_BUILTIN_KEY, JSON.stringify(ids))
  } catch {
    // ignore quota error
  }
}

export function loadCuratorLayout(): CuratorLayout {
  try {
    const raw = localStorage.getItem(LAYOUT_STORAGE_KEY)
    if (!raw) return { deckOrder: [], itemDeckMoves: {}, itemOrders: {} }
    const parsed = JSON.parse(raw) as Partial<CuratorLayout>
    return {
      deckOrder: Array.isArray(parsed.deckOrder) ? parsed.deckOrder : [],
      itemDeckMoves:
        parsed.itemDeckMoves && typeof parsed.itemDeckMoves === 'object'
          ? parsed.itemDeckMoves
          : {},
      itemOrders:
        parsed.itemOrders && typeof parsed.itemOrders === 'object' ? parsed.itemOrders : {},
    }
  } catch {
    return { deckOrder: [], itemDeckMoves: {}, itemOrders: {} }
  }
}

export function saveCuratorLayout(layout: CuratorLayout): void {
  try {
    localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(layout))
  } catch {
    // ignore quota error
  }
}
