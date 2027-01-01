import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from './components/Icons'
import { VaultShelf, type ShelfFilter } from './components/VaultShelf'
import { lazyWithRetry } from './utils/lazyWithRetry'

const BlindBoxOverlay = lazyWithRetry(
  () => import('./components/BlindBoxOverlay').then((m) => ({ default: m.BlindBoxOverlay })),
  'BlindBoxOverlay',
)
const CollectorLightbox = lazyWithRetry(
  () => import('./components/CollectorLightbox').then((m) => ({ default: m.CollectorLightbox })),
  'CollectorLightbox',
)
const ColorConstellationView = lazyWithRetry(
  () =>
    import('./components/ColorConstellationView').then((m) => ({
      default: m.ColorConstellationView,
    })),
  'ColorConstellationView',
)
const CrateTray = lazyWithRetry(
  () => import('./components/CrateTray').then((m) => ({ default: m.CrateTray })),
  'CrateTray',
)
const CreateDeckModal = lazyWithRetry(
  () => import('./components/CreateDeckModal').then((m) => ({ default: m.CreateDeckModal })),
  'CreateDeckModal',
)
const CuratorModal = lazyWithRetry(
  () => import('./components/CuratorModal').then((m) => ({ default: m.CuratorModal })),
  'CuratorModal',
)
const ExhibitionOverlay = lazyWithRetry(
  () => import('./components/ExhibitionOverlay').then((m) => ({ default: m.ExhibitionOverlay })),
  'ExhibitionOverlay',
)
const OrbitRingGallery = lazyWithRetry(
  () => import('./components/OrbitRingGallery').then((m) => ({ default: m.OrbitRingGallery })),
  'OrbitRingGallery',
)
import { SEED_DECKS } from './data/seedCatalog'
import {
  deleteCustomDeck,
  deleteCustomItem,
  loadCoverPins,
  loadCuratorLayout,
  loadCustomDecks,
  loadCustomItems,
  loadFavorites,
  loadHiddenBuiltInIds,
  loadNoteOverrides,
  saveCoverPins,
  saveCuratorLayout,
  saveCustomDeck,
  saveCustomItem,
  saveFavorites,
  saveHiddenBuiltInIds,
  saveNoteOverride,
  updateCustomItemDeck,
  type CuratorLayout,
} from './storage/vaultDb'
import type {
  CardNoteOverride,
  CustomDeckRecord,
  CustomItemRecord,
  SeedDeck,
  TrayViewMode,
  VaultItem,
  VaultTheme,
} from './types/vault'
import { analyzeImageBlob, extractVideoPoster } from './utils/colorPalette'
import {
  clearCuratorUnlocked,
  loadCuratorUnlocked,
  persistCuratorUnlocked,
} from './utils/curatorAuth'
import { vaultAudio } from './utils/vaultAudio'
import { getSeasonalAtmosphere, pickDailyArtwork } from './utils/vaultExtras'

const THEME_STORAGE_KEY = 'atelier_vault_theme_v1'

export default function App() {
  const [theme, setTheme] = useState<VaultTheme>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY)
      return saved === 'gallery' ? 'gallery' : 'nocturne'
    } catch {
      return 'nocturne'
    }
  })

  const [customDecks, setCustomDecks] = useState<CustomDeckRecord[]>([])
  const [customItems, setCustomItems] = useState<VaultItem[]>([])
  const [noteOverrides, setNoteOverrides] = useState<Record<string, CardNoteOverride>>(() =>
    loadNoteOverrides(),
  )
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => new Set(loadFavorites()))
  const [coverPins, setCoverPins] = useState<Record<string, string[]>>(() => loadCoverPins())
  const [hiddenBuiltInIds, setHiddenBuiltInIds] = useState<Set<string>>(
    () => new Set(loadHiddenBuiltInIds()),
  )
  const [layout, setLayout] = useState<CuratorLayout>(() => loadCuratorLayout())
  const [isCurator, setIsCurator] = useState<boolean>(() => loadCuratorUnlocked())
  const [curatorModalOpen, setCuratorModalOpen] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => vaultAudio.isEnabled())
  const [blindBoxRun, setBlindBoxRun] = useState<{
    sampleCards: VaultItem[]
    winner: VaultItem
    deckId: string
    itemIndex: number
  } | null>(null)
  const [homeMode, setHomeMode] = useState<'shelf' | 'ring' | 'constellation'>('shelf')
  const [shelfFilter, setShelfFilter] = useState<ShelfFilter>('all')
  const [selectedColorHex, setSelectedColorHex] = useState<string | null>(null)
  const [shelfAmbientHex, setShelfAmbientHex] = useState<string | null>(null)
  const [exhibitionRun, setExhibitionRun] = useState<{
    entries: Array<{ item: VaultItem; deck: SeedDeck; itemIndex: number }>
    initialIndex: number
  } | null>(null)

  const [openDeckId, setOpenDeckId] = useState<string | null>(null)
  const [trayViewMode, setTrayViewMode] = useState<TrayViewMode>('crate')
  const [activeCardIndex, setActiveCardIndex] = useState(0)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const toastTimerRef = useRef<number | null>(null)
  const objectUrlsRef = useRef<string[]>([])

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600)
  }, [])

  const hydrateCustomItems = useCallback((records: CustomItemRecord[]): VaultItem[] => {
    // Release old Object URLs to prevent memory leaks
    for (const u of objectUrlsRef.current) URL.revokeObjectURL(u)
    objectUrlsRef.current = []

    return records.map((rec) => {
      const imgUrl = URL.createObjectURL(rec.imageBlob)
      objectUrlsRef.current.push(imgUrl)
      let liveUrl: string | null = null
      if (rec.liveVideoBlob) {
        liveUrl = URL.createObjectURL(rec.liveVideoBlob)
        objectUrlsRef.current.push(liveUrl)
      }
      return {
        id: rec.id,
        deckId: rec.deckId,
        title: rec.title,
        subtitle: rec.subtitle,
        imageUrl: imgUrl,
        thumbUrl: imgUrl,
        liveVideoUrl: liveUrl,
        width: rec.width,
        height: rec.height,
        palette: rec.palette,
        ambientHex: rec.ambientHex,
        defaultNote: '个人导入藏品 · 可在卡背自由编辑记录故事或提示词',
        isBuiltIn: false,
        createdAt: rec.createdAt,
      }
    })
  }, [])

  useEffect(() => {
    let alive = true
    Promise.all([loadCustomDecks(), loadCustomItems()])
      .then(([decks, items]) => {
        if (!alive) return
        setCustomDecks(decks)
        setCustomItems(hydrateCustomItems(items))
      })
      .catch(() => {
        // Fallback gracefully if IndexedDB unavailable
      })
    return () => {
      alive = false
      for (const u of objectUrlsRef.current) URL.revokeObjectURL(u)
    }
  }, [hydrateCustomItems])

  const handleToggleTheme = () => {
    setTheme((prev) => {
      const next: VaultTheme = prev === 'nocturne' ? 'gallery' : 'nocturne'
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next)
      } catch {
        // ignore
      }
      return next
    })
  }

  // Keyboard shortcut Ctrl+Shift+L (or Alt+A) to open Curator Unlock / Control Modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'l') || (e.altKey && e.key.toLowerCase() === 'a')) {
        e.preventDefault()
        setCuratorModalOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  // Merge built-in Krea2 collections + custom user decks + custom items + Curator ordering & cross-deck moves
  const allDecks: SeedDeck[] = useMemo(() => {
    const applyOverride = (item: VaultItem): VaultItem => {
      const ov = noteOverrides[item.id]
      if (!ov) return item
      return {
        ...item,
        title: ov.title !== undefined ? ov.title : item.title,
        subtitle: ov.subtitle !== undefined ? ov.subtitle : item.subtitle,
      }
    }

    const baseDecks: SeedDeck[] = [
      ...SEED_DECKS.map((d) => ({ ...d, items: [] as VaultItem[] })),
      ...customDecks.map((cd) => ({
        id: cd.id,
        code: cd.code,
        titleZh: cd.titleZh,
        titleEn: cd.titleEn,
        subtitle: cd.subtitle,
        accent: cd.accent,
        spineTag: cd.spineTag,
        isBuiltIn: false,
        items: [] as VaultItem[],
      })),
    ]

    const deckMap = new Map<string, SeedDeck>()
    for (const d of baseDecks) deckMap.set(d.id, d)

    // Gather all visible items (built-in minus hidden + custom IndexedDB items) and route to effective deck
    const allVisibleItems: VaultItem[] = []
    for (const d of SEED_DECKS) {
      for (const it of d.items) {
        if (!hiddenBuiltInIds.has(it.id)) {
          allVisibleItems.push(applyOverride(it))
        }
      }
    }
    for (const it of customItems) {
      allVisibleItems.push(applyOverride(it))
    }

    for (const item of allVisibleItems) {
      const movedDeckId = layout.itemDeckMoves[item.id]
      const targetId = movedDeckId && deckMap.has(movedDeckId) ? movedDeckId : item.deckId
      const targetDeck = deckMap.get(targetId) ?? baseDecks[0]
      if (targetDeck) {
        targetDeck.items.push({ ...item, deckId: targetDeck.id })
      }
    }

    // Apply per-deck item ordering
    for (const deck of baseDecks) {
      const order = layout.itemOrders[deck.id]
      if (order && order.length > 0) {
        const rank = new Map(order.map((id, idx) => [id, idx]))
        deck.items.sort((a, b) => {
          const ra = rank.get(a.id)
          const rb = rank.get(b.id)
          if (ra !== undefined && rb !== undefined) return ra - rb
          if (ra !== undefined) return -1
          if (rb !== undefined) return 1
          return 0
        })
      }
    }

    // Apply shelf deck order & refresh sequential NO.01..NO.0N display codes
    if (layout.deckOrder.length > 0) {
      const deckRank = new Map(layout.deckOrder.map((id, idx) => [id, idx]))
      baseDecks.sort((a, b) => {
        const ra = deckRank.get(a.id)
        const rb = deckRank.get(b.id)
        if (ra !== undefined && rb !== undefined) return ra - rb
        if (ra !== undefined) return -1
        if (rb !== undefined) return 1
        return 0
      })
    }

    return baseDecks.map((d, idx) => ({
      ...d,
      code: `NO.${String(idx + 1).padStart(2, '0')}`,
    }))
  }, [customDecks, customItems, hiddenBuiltInIds, layout, noteOverrides])

  const hasCustomLayout =
    layout.deckOrder.length > 0 ||
    Object.keys(layout.itemDeckMoves).length > 0 ||
    Object.keys(layout.itemOrders).length > 0

  const hiddenBuiltInItems = useMemo(() => {
    if (hiddenBuiltInIds.size === 0) return []
    const list: Array<{ item: VaultItem; deckTitle: string }> = []
    for (const d of SEED_DECKS) {
      for (const it of d.items) {
        if (hiddenBuiltInIds.has(it.id)) {
          list.push({ item: it, deckTitle: d.titleZh })
        }
      }
    }
    return list
  }, [hiddenBuiltInIds])

  const totalItemsCount = useMemo(
    () => allDecks.reduce((sum, d) => sum + d.items.length, 0),
    [allDecks],
  )

  const season = useMemo(() => getSeasonalAtmosphere(), [])
  const dailyPick = useMemo(() => pickDailyArtwork(allDecks), [allDecks])

  const openDeck = useMemo(
    () => (openDeckId ? allDecks.find((d) => d.id === openDeckId) ?? null : null),
    [allDecks, openDeckId],
  )

  const handleStartExhibition = useCallback(
    (scopeDeck?: SeedDeck | null, startItemId?: string) => {
      const targetDecks = scopeDeck ? [scopeDeck] : allDecks
      const entries: Array<{ item: VaultItem; deck: SeedDeck; itemIndex: number }> = []
      for (const d of targetDecks) {
        d.items.forEach((item, itemIndex) => entries.push({ item, deck: d, itemIndex }))
      }
      if (entries.length === 0) return
      const initialIndex = startItemId
        ? Math.max(
            0,
            entries.findIndex((e) => e.item.id === startItemId),
          )
        : 0
      setLightboxIndex(null)
      setExhibitionRun({ entries, initialIndex })
    },
    [allDecks],
  )

  const handleOpenDirectCard = useCallback((deckId: string, itemIndex: number) => {
    setOpenDeckId(deckId)
    setTrayViewMode('crate')
    setActiveCardIndex(itemIndex)
    setLightboxIndex(itemIndex)
    setShelfAmbientHex(null)
    window.scrollTo(0, 0)
  }, [])

  const handleFindSimilarColor = useCallback((hex: string) => {
    setLightboxIndex(null)
    setOpenDeckId(null)
    setHomeMode('shelf')
    setShelfFilter('all')
    setSelectedColorHex(hex)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handleUploadFiles = useCallback(
    async (deckId: string, files: File[]) => {
      let added = 0
      for (const file of files) {
        try {
          const id = `usr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
          const rawName = file.name.replace(/\.[^.]+$/, '')
          const isRandomHash = /^[0-9a-f_-]{20,}$/i.test(rawName) || /^mmexport\d+$/i.test(rawName)
          const cleanName = isRandomHash
            ? `新藏品 ${String(added + 1).padStart(2, '0')}`
            : rawName
          const isVideo = file.type.startsWith('video/')

          let imageBlob: Blob = file
          let liveVideoBlob: Blob | null = null
          let width = 1200
          let height = 1600
          let palette = ['#D4A359', '#5A6B7C', '#2B241E', '#E8DFD0', '#8C7A64']
          let ambientHex = '#D4A359'

          if (isVideo) {
            liveVideoBlob = file
            const poster = await extractVideoPoster(file)
            imageBlob = poster.posterBlob
            const analyzed = await analyzeImageBlob(poster.posterBlob)
            width = poster.width
            height = poster.height
            palette = analyzed.palette
            ambientHex = analyzed.ambientHex
          } else {
            const analyzed = await analyzeImageBlob(file)
            width = analyzed.width
            height = analyzed.height
            palette = analyzed.palette
            ambientHex = analyzed.ambientHex
          }

          const record: CustomItemRecord = {
            id,
            deckId,
            title: cleanName,
            subtitle: isVideo ? '本地导入微动 Live Photo' : '本地导入典藏照片',
            imageBlob,
            liveVideoBlob,
            width,
            height,
            palette,
            ambientHex,
            createdAt: Date.now() + added,
          }
          await saveCustomItem(record)
          added += 1
        } catch {
          // Skip unreadable files
        }
      }

      if (added > 0) {
        const refreshed = await loadCustomItems()
        setCustomItems(hydrateCustomItems(refreshed))
        showToast(`已收录 ${added} 件新藏品并持久保存`)
      }
    },
    [hydrateCustomItems, showToast],
  )

  const handleCreateDeck = async (payload: {
    titleZh: string
    titleEn: string
    subtitle: string
    accent: string
    initialFiles: File[]
  }) => {
    const id = `deck-${Date.now()}`
    const nextNum = allDecks.length + 1
    const rec: CustomDeckRecord = {
      id,
      code: `DECK ${String(nextNum).padStart(2, '0')}`,
      titleZh: payload.titleZh,
      titleEn: payload.titleEn,
      subtitle: payload.subtitle,
      accent: payload.accent,
      spineTag: 'PERSONAL',
      createdAt: Date.now(),
    }
    await saveCustomDeck(rec)
    const refreshedDecks = await loadCustomDecks()
    setCustomDecks(refreshedDecks)
    setCreateModalOpen(false)
    setOpenDeckId(id)
    setActiveCardIndex(0)
    showToast(`已上架新卡盒「${payload.titleZh}」`)

    if (payload.initialFiles.length > 0) {
      await handleUploadFiles(id, payload.initialFiles)
    }
  }

  const handleDeleteCustomDeck = async (deckId: string) => {
    await deleteCustomDeck(deckId)
    const [decks, items] = await Promise.all([loadCustomDecks(), loadCustomItems()])
    setCustomDecks(decks)
    setCustomItems(hydrateCustomItems(items))
    if (openDeckId === deckId) setOpenDeckId(null)
    showToast('已移出自定义卡盒')
  }

  const handleDeleteItem = async (item: VaultItem) => {
    // Clean up any cover pin referencing the deleted item
    setCoverPins((prev) => {
      const curr = prev[item.deckId]
      if (!curr || !curr.includes(item.id)) return prev
      const next = { ...prev, [item.deckId]: curr.filter((id) => id !== item.id) }
      saveCoverPins(next)
      return next
    })

    if (!item.isBuiltIn) {
      await deleteCustomItem(item.id)
      const items = await loadCustomItems()
      setCustomItems(hydrateCustomItems(items))
      setLightboxIndex(null)
      setActiveCardIndex((prev) => Math.max(0, prev - 1))
      showToast(`已永久移出「${item.title}」`)
      return
    }

    setHiddenBuiltInIds((prev) => {
      const next = new Set(prev)
      next.add(item.id)
      saveHiddenBuiltInIds([...next])
      return next
    })
    setLightboxIndex(null)
    setActiveCardIndex((prev) => Math.max(0, prev - 1))
    showToast(`已将「${item.title}」移入馆长回收站（随时可恢复）`)
  }

  const handleRestoreBuiltInItem = (itemId: string) => {
    setHiddenBuiltInIds((prev) => {
      const next = new Set(prev)
      next.delete(itemId)
      saveHiddenBuiltInIds([...next])
      return next
    })
    showToast('已从回收站恢复该藏品')
  }

  const handleRestoreAllBuiltIn = () => {
    setHiddenBuiltInIds(new Set())
    saveHiddenBuiltInIds([])
    showToast('已恢复全部内置藏品')
  }

  const handleCuratorUnlock = (rememberDevice: boolean) => {
    persistCuratorUnlocked(rememberDevice)
    setIsCurator(true)
    showToast('馆长权限已解锁：支持下载、删除、上传与编辑')
  }

  const handleCuratorLock = () => {
    clearCuratorUnlocked()
    setIsCurator(false)
    setCreateModalOpen(false)
    showToast('已锁定退出馆长模式，切换回纯净访客视角')
  }

  const updateLayout = useCallback((updater: (prev: CuratorLayout) => CuratorLayout) => {
    setLayout((prev) => {
      const next = updater(prev)
      saveCuratorLayout(next)
      return next
    })
  }, [])

  const handleReorderDecks = useCallback(
    (fromDeckId: string, toDeckId: string) => {
      const currentIds = allDecks.map((d) => d.id)
      const fromIdx = currentIds.indexOf(fromDeckId)
      const toIdx = currentIds.indexOf(toDeckId)
      if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return
      const nextOrder = [...currentIds]
      const [moved] = nextOrder.splice(fromIdx, 1)
      nextOrder.splice(toIdx, 0, moved)
      updateLayout((prev) => ({ ...prev, deckOrder: nextOrder }))
      showToast('已调整卡盒排列顺序')
    },
    [allDecks, showToast, updateLayout],
  )

  const handleNudgeDeck = useCallback(
    (deckId: string, delta: -1 | 1) => {
      const currentIds = allDecks.map((d) => d.id)
      const idx = currentIds.indexOf(deckId)
      const targetIdx = idx + delta
      if (idx === -1 || targetIdx < 0 || targetIdx >= currentIds.length) return
      const nextOrder = [...currentIds]
      const [moved] = nextOrder.splice(idx, 1)
      nextOrder.splice(targetIdx, 0, moved)
      updateLayout((prev) => ({ ...prev, deckOrder: nextOrder }))
      showToast('已移动卡盒位置')
    },
    [allDecks, showToast, updateLayout],
  )

  const handleReorderItem = useCallback(
    (deckId: string, fromItemId: string, toItemId: string) => {
      const deck = allDecks.find((d) => d.id === deckId)
      if (!deck) return
      const ids = deck.items.map((it) => it.id)
      const fromIdx = ids.indexOf(fromItemId)
      const toIdx = ids.indexOf(toItemId)
      if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return
      const nextIds = [...ids]
      const [moved] = nextIds.splice(fromIdx, 1)
      nextIds.splice(toIdx, 0, moved)
      updateLayout((prev) => ({
        ...prev,
        itemOrders: { ...prev.itemOrders, [deckId]: nextIds },
      }))
      setActiveCardIndex(toIdx)
      showToast('已调整照片顺序')
    },
    [allDecks, showToast, updateLayout],
  )

  const handleNudgeItem = useCallback(
    (deckId: string, itemId: string, delta: -1 | 1) => {
      const deck = allDecks.find((d) => d.id === deckId)
      if (!deck) return
      const ids = deck.items.map((it) => it.id)
      const idx = ids.indexOf(itemId)
      const targetIdx = idx + delta
      if (idx === -1 || targetIdx < 0 || targetIdx >= ids.length) return
      const nextIds = [...ids]
      const [moved] = nextIds.splice(idx, 1)
      nextIds.splice(targetIdx, 0, moved)
      updateLayout((prev) => ({
        ...prev,
        itemOrders: { ...prev.itemOrders, [deckId]: nextIds },
      }))
      setActiveCardIndex(targetIdx)
    },
    [allDecks, updateLayout],
  )

  const handleMoveItemToDeck = useCallback(
    async (item: VaultItem, targetDeckId: string) => {
      const sourceDeckId = item.deckId
      if (sourceDeckId === targetDeckId) return
      const targetDeck = allDecks.find((d) => d.id === targetDeckId)
      if (!targetDeck) return

      // Remove from source deck cover pins if pinned
      setCoverPins((prev) => {
        const curr = prev[sourceDeckId]
        if (!curr || !curr.includes(item.id)) return prev
        const next = { ...prev, [sourceDeckId]: curr.filter((id) => id !== item.id) }
        saveCoverPins(next)
        return next
      })

      if (!item.isBuiltIn) {
        await updateCustomItemDeck(item.id, targetDeckId)
        const refreshed = await loadCustomItems()
        setCustomItems(hydrateCustomItems(refreshed))
      }

      updateLayout((prev) => {
        const nextMoves = { ...prev.itemDeckMoves }
        if (item.isBuiltIn) {
          nextMoves[item.id] = targetDeckId
        } else {
          delete nextMoves[item.id]
        }
        const nextOrders = { ...prev.itemOrders }
        if (nextOrders[sourceDeckId]) {
          nextOrders[sourceDeckId] = nextOrders[sourceDeckId].filter((id) => id !== item.id)
        }
        if (nextOrders[targetDeckId]) {
          nextOrders[targetDeckId] = [
            ...nextOrders[targetDeckId].filter((id) => id !== item.id),
            item.id,
          ]
        }
        return {
          ...prev,
          itemDeckMoves: nextMoves,
          itemOrders: nextOrders,
        }
      })

      setLightboxIndex(null)
      setActiveCardIndex((prev) => Math.max(0, prev - 1))
      showToast(`已将「${item.title}」移入「${targetDeck.titleZh}」`)
    },
    [allDecks, hydrateCustomItems, showToast, updateLayout],
  )

  const handleResetLayout = useCallback(() => {
    const empty: CuratorLayout = { deckOrder: [], itemDeckMoves: {}, itemOrders: {} }
    setLayout(empty)
    saveCuratorLayout(empty)
    showToast('已恢复全部卡盒与照片默认顺序')
  }, [showToast])

  const handleSaveNote = (itemId: string, note: string) => {
    setNoteOverrides(saveNoteOverride(itemId, { note }))
  }

  const handleSaveTitle = (itemId: string, title: string) => {
    setNoteOverrides(saveNoteOverride(itemId, { title }))
  }

  const handleToggleFavorite = (itemId: string) => {
    setFavoriteIds((prev) => {
      const next = new Set(prev)
      if (next.has(itemId)) {
        next.delete(itemId)
        showToast('已移出星标精选')
      } else {
        next.add(itemId)
        showToast('已加入星标精选')
      }
      saveFavorites([...next])
      return next
    })
  }

  const handleToggleCoverPin = (deckId: string, itemId: string) => {
    setCoverPins((prev) => {
      const existing = prev[deckId] ?? []
      let nextList: string[]
      if (existing.includes(itemId)) {
        nextList = existing.filter((id) => id !== itemId)
        showToast('已移出该卡盒自选封面')
      } else {
        // Keep up to 4 pinned cover slots; if adding a 5th, rotate out the oldest pin cleanly
        nextList = [...existing, itemId].slice(-4)
        showToast(`已设为卡盒封面 (${nextList.length}/4)`)
      }
      const next = { ...prev, [deckId]: nextList }
      saveCoverPins(next)
      return next
    })
  }

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev
      vaultAudio.setEnabled(next)
      showToast(next ? '已开启物理翻牌音效' : '已静音')
      return next
    })
  }

  const handleTriggerBlindBox = () => {
    const pool: Array<{ item: VaultItem; deckId: string; itemIndex: number }> = []
    for (const d of allDecks) {
      d.items.forEach((item, itemIndex) => pool.push({ item, deckId: d.id, itemIndex }))
    }
    if (pool.length === 0) return

    // Pick a random winner (avoid repeating exact current lightbox card when possible)
    const currentId =
      openDeck && lightboxIndex !== null ? openDeck.items[lightboxIndex]?.id : null
    const candidates =
      pool.length > 1 && currentId ? pool.filter((p) => p.item.id !== currentId) : pool
    const picked = candidates[Math.floor(Math.random() * candidates.length)]

    // Pick 7 shuffled visual decoy cards for the cascade animation
    const shuffled = [...pool]
      .sort(() => Math.random() - 0.5)
      .slice(0, 7)
      .map((p) => p.item)

    setLightboxIndex(null)
    vaultAudio.playBlindBoxShuffle()
    setBlindBoxRun({
      sampleCards: shuffled,
      winner: picked.item,
      deckId: picked.deckId,
      itemIndex: picked.itemIndex,
    })
  }

  const getNote = (item: VaultItem) => {
    const ov = noteOverrides[item.id]
    return ov?.note !== undefined ? ov.note : item.defaultNote
  }

  const isGallery = theme === 'gallery'

  return (
    <div
      className={`relative isolate flex min-h-screen flex-col transition-colors duration-500 ${
        isGallery ? 'gallery-white-wall text-[#141312]' : 'bg-[#0E0C0A] text-[#F3ECE1]'
      }`}
    >
      {/* Seasonal Color-Temperature Overhead Atmosphere (dynamically tinted on card hover!) */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 -z-20 h-[480px] transition-all duration-700"
        style={{
          background:
            shelfAmbientHex && !openDeck
              ? isGallery
                ? `radial-gradient(ellipse 68% 56% at 50% 0%, ${shelfAmbientHex}22 0%, transparent 100%)`
                : `radial-gradient(ellipse 68% 56% at 50% 0%, ${shelfAmbientHex}34 0%, transparent 100%)`
              : isGallery
                ? season.gallerySpotlight
                : season.nocturneSpotlight,
        }}
      />

      {/* Top Museum Navigation Header */}
      <header
        className={`sticky top-0 z-30 w-full border-b backdrop-blur-md transition-colors duration-500 ${
          isGallery
            ? 'border-[#141312]/8 bg-[#F6F5F0]/86'
            : 'border-white/5 bg-[#0E0C0A]/78'
        }`}
      >
        <div className="mx-auto flex w-full max-w-[1320px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3 sm:px-10 sm:py-3.5">
        <button
          type="button"
          onClick={() => {
            setOpenDeckId(null)
            setLightboxIndex(null)
            setSelectedColorHex(null)
            setHomeMode('shelf')
          }}
          className="group flex shrink-0 items-baseline gap-3 whitespace-nowrap text-left focus:outline-none"
        >
          <span className="font-editorial whitespace-nowrap text-[19px] font-medium tracking-[0.12em] sm:text-[21px]">
            光影藏阁
          </span>
          <span
            className={`font-mono-tech hidden text-[10px] tracking-[0.2em] uppercase sm:inline ${
              isGallery ? 'text-[#141312]/50' : 'text-[#E7DAC6]/52'
            }`}
          >
            ATELIER VAULT
          </span>
        </button>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span
            className={`font-mono-tech hidden text-[11.5px] tracking-[0.06em] xl:inline ${
              isGallery ? 'text-[#141312]/58' : 'text-[#E7DAC6]/58'
            }`}
          >
            {allDecks.length} 盒 · {totalItemsCount} 张
          </span>

          {/* Home 3-Way Panorama Switcher: Shelf <-> 3D Ring Wall <-> Color Constellation */}
          {!openDeck && (
            <div
              className={`flex items-center rounded-full border p-0.5 backdrop-blur-md ${
                isGallery
                  ? 'border-[#141312]/16 bg-white/92 text-[#141312]'
                  : 'border-[#E6C792]/18 bg-[#18130F]/84 text-[#F3ECE1]'
              }`}
            >
              {(
                [
                  { id: 'shelf', label: '书架' },
                  { id: 'ring', label: '3D 环幕' },
                  { id: 'constellation', label: '色相星图' },
                ] as const
              ).map((tab) => {
                const active = homeMode === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      vaultAudio.playCardBrush(1.04)
                      setSelectedColorHex(null)
                      setHomeMode(tab.id)
                      window.scrollTo(0, 0)
                    }}
                    className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] transition ${
                      active
                        ? isGallery
                          ? 'bg-[#141312] text-[#F9F8F4] font-medium'
                          : 'bg-[#DFBD82] text-[#14100C] font-medium'
                        : 'opacity-72 hover:opacity-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>
          )}

          {/* Fullscreen Exhibition / Photo Frame Mode */}
          <button
            type="button"
            onClick={() => handleStartExhibition(openDeck, openDeck?.items[activeCardIndex]?.id)}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-[12px] backdrop-blur-md transition ${
              isGallery
                ? 'border-[#141312]/16 bg-white/90 text-[#141312] hover:bg-white'
                : 'border-[#E6C792]/18 bg-[#18130F]/80 text-[#F3ECE1] hover:border-[#D4AF72]/45'
            }`}
            title="全屏缓慢推近展览模式（适合投屏或桌面相框）"
          >
            <Icon size={13}>
              <rect x="2" y="3" width="20" height="14" rx="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </Icon>
            <span className="hidden md:inline">展览模式</span>
          </button>

          {/* Full-Vault Blind-Box Random Draw */}
          <button
            type="button"
            onClick={handleTriggerBlindBox}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-[12px] backdrop-blur-md transition ${
              isGallery
                ? 'border-[#7A592C]/30 bg-white/90 text-[#7A592C] hover:bg-white'
                : 'border-[#D4AF72]/32 bg-[#201912]/85 text-[#EBD09F] hover:border-[#D4AF72]/65'
            }`}
            title="全馆洗牌随机抽出一张藏品"
          >
            <Icon size={13}>
              <polyline points="16 3 21 3 21 8" />
              <line x1="4" y1="20" x2="21" y2="3" />
              <polyline points="21 16 21 21 16 21" />
              <line x1="15" y1="15" x2="21" y2="21" />
              <line x1="4" y1="4" x2="9" y2="9" />
            </Icon>
            <span>随机抽一张</span>
          </button>

          {/* Physical Foley Audio Toggle */}
          <button
            type="button"
            onClick={handleToggleSound}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-[12px] backdrop-blur-md transition ${
              isGallery
                ? 'border-[#141312]/16 bg-white/90 text-[#141312] hover:bg-white'
                : 'border-[#E6C792]/18 bg-[#18130F]/80 text-[#F3ECE1] hover:border-[#D4AF72]/45'
            }`}
            title={soundEnabled ? '点击静音翻牌音效' : '点击开启拟真物理翻牌音效'}
          >
            <Icon size={14}>
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              {soundEnabled ? (
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              ) : (
                <>
                  <line x1="22" y1="9" x2="16" y2="15" />
                  <line x1="16" y1="9" x2="22" y2="15" />
                </>
              )}
            </Icon>
            <span className="hidden lg:inline">{soundEnabled ? '音效' : '静音'}</span>
          </button>

          {/* Dual Theme Switcher (Nocturne Walnut <-> White-Wall Gallery) */}
          <button
            type="button"
            onClick={handleToggleTheme}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-[12px] backdrop-blur-md transition ${
              isGallery
                ? 'border-[#141312]/16 bg-white/90 text-[#141312] hover:bg-white'
                : 'border-[#E6C792]/18 bg-[#18130F]/80 text-[#F3ECE1] hover:border-[#D4AF72]/45'
            }`}
            title="切换暗夜胡桃木藏馆 / 美术馆白墙画廊"
          >
            <Icon size={14}>
              {isGallery ? (
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              ) : (
                <>
                  <circle cx="12" cy="12" r="4" />
                  <line x1="12" y1="2" x2="12" y2="4" />
                  <line x1="12" y1="20" x2="12" y2="22" />
                  <line x1="4.93" y1="4.93" x2="6.34" y2="6.34" />
                  <line x1="17.66" y1="17.66" x2="19.07" y2="19.07" />
                  <line x1="2" y1="12" x2="4" y2="12" />
                  <line x1="20" y1="12" x2="22" y2="12" />
                  <line x1="6.34" y1="17.66" x2="4.93" y2="19.07" />
                  <line x1="19.07" y1="4.93" x2="17.66" y2="6.34" />
                </>
              )}
            </Icon>
            <span className="hidden sm:inline">{isGallery ? '暗夜藏馆' : '白墙画廊'}</span>
          </button>

          {/* Curator Mode Lock / Control Pill */}
          <button
            type="button"
            onClick={() => setCuratorModalOpen(true)}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-[12px] backdrop-blur-md transition ${
              isCurator
                ? isGallery
                  ? 'border-[#8B6A3C]/45 bg-[#8B6A3C]/12 text-[#8B6A3C] font-medium hover:bg-[#8B6A3C]/18'
                  : 'border-[#DFBD82]/48 bg-[#DFBD82]/14 text-[#EBD09F] font-medium hover:bg-[#DFBD82]/22'
                : isGallery
                  ? 'border-[#1C1916]/14 bg-white/75 text-[#1C1916]/78 hover:bg-white hover:text-[#1C1916]'
                  : 'border-[#E6C792]/18 bg-[#18130F]/80 text-[#E7DAC6]/78 hover:border-[#D4AF72]/45 hover:text-[#F3ECE1]'
            }`}
            title={
              isCurator
                ? '馆长模式已开启（点击打开回收站或锁定退出 · Ctrl+Shift+L）'
                : '馆长身份验证（解锁上传、删图、下载与编辑 · Ctrl+Shift+L）'
            }
          >
            <Icon size={14}>
              {isCurator ? (
                <>
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 9.9-1" />
                </>
              ) : (
                <>
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </>
              )}
            </Icon>
            <span>{isCurator ? '馆长模式' : '馆长'}</span>
            {isCurator && hiddenBuiltInItems.length > 0 && (
              <span className="font-mono-tech rounded-full bg-current/15 px-1.5 py-0.2 text-[10px]">
                {hiddenBuiltInItems.length}
              </span>
            )}
          </button>

          {isCurator && (
            <button
              type="button"
              onClick={() => setCreateModalOpen(true)}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12px] font-medium transition ${
                isGallery
                  ? 'bg-[#1C1916] text-[#F8F5EE] hover:bg-[#332E28]'
                  : 'bg-[#DFBD82] text-[#14100C] hover:bg-[#EBD09F]'
              }`}
            >
              <Icon size={14}>
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </Icon>
              <span>新建卡盒</span>
            </button>
          )}
        </div>
        </div>
      </header>

      {/* Main View: Either Architectural Vault Shelf OR Opened 3D Crate Tray */}
      <main className="flex flex-1 flex-col">
        <Suspense
          fallback={
            <div className="flex flex-1 items-center justify-center py-24 text-[12px] tracking-[0.14em] opacity-55">
              正在展开藏阁视图…
            </div>
          }
        >
        {openDeck ? (
          <CrateTray
            deck={openDeck}
            allDecks={allDecks}
            theme={theme}
            isCurator={isCurator}
            viewMode={trayViewMode}
            activeIndex={activeCardIndex}
            pinnedCoverIds={coverPins[openDeck.id] ?? []}
            onToggleCoverPin={handleToggleCoverPin}
            onChangeViewMode={setTrayViewMode}
            onChangeActiveIndex={setActiveCardIndex}
            onOpenLightbox={(idx) => setLightboxIndex(idx)}
            onBackToShelf={() => {
              setOpenDeckId(null)
              setLightboxIndex(null)
              window.scrollTo(0, 0)
            }}
            onUploadFiles={handleUploadFiles}
            onReorderItem={handleReorderItem}
            onNudgeItem={handleNudgeItem}
            onMoveItemToDeck={(item, targetId) => void handleMoveItemToDeck(item, targetId)}
          />
        ) : homeMode === 'ring' ? (
          <OrbitRingGallery
            decks={allDecks}
            theme={theme}
            onHoverAmbient={setShelfAmbientHex}
            onOpenDirectCard={handleOpenDirectCard}
            onBackToShelf={() => {
              setHomeMode('shelf')
              window.scrollTo(0, 0)
            }}
          />
        ) : homeMode === 'constellation' ? (
          <ColorConstellationView
            decks={allDecks}
            theme={theme}
            onHoverAmbient={setShelfAmbientHex}
            onOpenDirectCard={handleOpenDirectCard}
            onBackToShelf={() => {
              setHomeMode('shelf')
              window.scrollTo(0, 0)
            }}
          />
        ) : (
          <VaultShelf
            decks={allDecks}
            theme={theme}
            isCurator={isCurator}
            filter={shelfFilter}
            selectedColorHex={selectedColorHex}
            dailyPick={dailyPick}
            season={season}
            favoriteIds={favoriteIds}
            coverPins={coverPins}
            onChangeFilter={setShelfFilter}
            onSelectColorHex={setSelectedColorHex}
            onHoverAmbient={setShelfAmbientHex}
            onOpenDeck={(deckId, initialCardIndex = 0) => {
              setOpenDeckId(deckId)
              setTrayViewMode('crate')
              setActiveCardIndex(initialCardIndex)
              setShelfAmbientHex(null)
              window.scrollTo(0, 0)
            }}
            onOpenDirectCard={handleOpenDirectCard}
            onTriggerBlindBox={handleTriggerBlindBox}
            onOpenCreateDeck={() => setCreateModalOpen(true)}
            onDeleteCustomDeck={(deckId) => void handleDeleteCustomDeck(deckId)}
            onReorderDecks={handleReorderDecks}
            onNudgeDeck={handleNudgeDeck}
          />
        )}
        </Suspense>
      </main>

      {/* Lightbox Modal (3D Tilt + Live Photo + 180-deg Card-Back Flip + Recipe + Wallpaper Crop) */}
      <Suspense fallback={null}>
      {openDeck && lightboxIndex !== null && openDeck.items[lightboxIndex] && (
        <CollectorLightbox
          deck={openDeck}
          allDecks={allDecks}
          items={openDeck.items}
          index={lightboxIndex}
          theme={theme}
          isCurator={isCurator}
          isFavorite={favoriteIds.has(openDeck.items[lightboxIndex].id)}
          isPinnedCover={(coverPins[openDeck.id] ?? []).includes(openDeck.items[lightboxIndex].id)}
          pinnedCount={(coverPins[openDeck.id] ?? []).length}
          onToggleFavorite={handleToggleFavorite}
          onToggleCoverPin={handleToggleCoverPin}
          onMoveItemToDeck={(item, targetId) => void handleMoveItemToDeck(item, targetId)}
          onBlindBoxRedraw={handleTriggerBlindBox}
          onFindSimilarColor={handleFindSimilarColor}
          onStartExhibition={() =>
            handleStartExhibition(openDeck, openDeck.items[lightboxIndex]?.id)
          }
          onNotify={showToast}
          getNote={getNote}
          onSaveNote={handleSaveNote}
          onSaveTitle={handleSaveTitle}
          onDeleteItem={(item) => void handleDeleteItem(item)}
          onChangeIndex={(next) => {
            setLightboxIndex(next)
            setActiveCardIndex(next)
          }}
          onClose={() => setLightboxIndex(null)}
        />
      )}

      {/* Fullscreen Cinema Exhibition Mode */}
      {exhibitionRun && (
        <ExhibitionOverlay
          entries={exhibitionRun.entries}
          initialIndex={exhibitionRun.initialIndex}
          onClose={() => setExhibitionRun(null)}
          onOpenInLightbox={(deckId, itemIndex) => {
            setExhibitionRun(null)
            handleOpenDirectCard(deckId, itemIndex)
          }}
        />
      )}

      {/* Full-Vault Blind-Box Card Shuffle Animation */}
      {blindBoxRun && (
        <BlindBoxOverlay
          sampleCards={blindBoxRun.sampleCards}
          winner={blindBoxRun.winner}
          theme={theme}
          onComplete={() => {
            const done = blindBoxRun
            setBlindBoxRun(null)
            setOpenDeckId(done.deckId)
            setTrayViewMode('crate')
            setActiveCardIndex(done.itemIndex)
            setLightboxIndex(done.itemIndex)
            window.scrollTo(0, 0)
          }}
        />
      )}

      {/* Create New Custom Deck Modal (Curator Only) */}
      {isCurator && createModalOpen && (
        <CreateDeckModal
          theme={theme}
          nextIndex={allDecks.length + 1}
          onClose={() => setCreateModalOpen(false)}
          onCreate={(payload) => void handleCreateDeck(payload)}
        />
      )}

      {/* Curator Access PIN Modal & Recycle Bin Drawer */}
      {curatorModalOpen && (
        <CuratorModal
          theme={theme}
          isCurator={isCurator}
          hasCustomLayout={hasCustomLayout}
          hiddenBuiltInItems={hiddenBuiltInItems}
          onUnlock={handleCuratorUnlock}
          onLock={handleCuratorLock}
          onResetLayout={handleResetLayout}
          onRestoreBuiltInItem={handleRestoreBuiltInItem}
          onRestoreAllBuiltIn={handleRestoreAllBuiltIn}
          onClose={() => setCuratorModalOpen(false)}
        />
      )}
      </Suspense>

      {/* Ephemeral Toast Notification (Top Floating Pill — never overlaps bottom dock) */}
      {toast && (
        <div
          className={`fixed top-18 left-1/2 z-[80] -translate-x-1/2 whitespace-nowrap rounded-full border px-4 py-2 text-[12px] shadow-xl backdrop-blur-xl ${
            isGallery
              ? 'border-[#141312]/14 bg-[#141312] text-[#F8F5EE]'
              : 'border-[#E6C792]/25 bg-[#201912]/95 text-[#F3ECE1]'
          }`}
        >
          {toast}
        </div>
      )}
    </div>
  )
}
