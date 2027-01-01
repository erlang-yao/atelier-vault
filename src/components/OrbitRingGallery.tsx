import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import type { SeedDeck, VaultItem, VaultTheme } from '../types/vault'
import { isMobileLiteMode } from '../utils/mobilePerf'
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
  globalIdx: number
  tier: -1 | 0 | 1 // -1 top (CW), 0 center (CCW), +1 bottom (CW)
  angleDeg: number
  radius: number
  yOffset: number
}

interface CometParticle {
  startX: number
  startY: number
  ctrlX: number
  ctrlY: number
  endX: number
  endY: number
  delay: number
  duration: number
  color: string
  secondaryColor: string
  landed: boolean
  trail: Array<{ x: number; y: number }>
}

interface WakeSpark {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  color: string
  isStar: boolean
}

function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)
}

function quadBezier(p0: number, p1: number, p2: number, t: number): number {
  const u = 1 - t
  return u * u * p0 + 2 * u * t * p1 + t * t * p2
}

/**
 * Symmetrical center-out rising wave from the bottom magic array:
 * Bottom tier ignites first, then middle & top rise in waves, while left & right wings
 * always bloom in stereo symmetry (never left-half-then-right-half!).
 */
function getSymmetricLaunchDelay(entry: RingEntry): number {
  const norm = ((entry.angleDeg % 360) + 360) % 360
  const frontDist = Math.min(norm, 360 - norm) // 0 deg = dead center front, 180 deg = back
  const tierDelay = entry.tier === 1 ? 0 : entry.tier === 0 ? 75 : 150
  const microJitter = (entry.globalIdx * 17) % 38
  return Math.round((frontDist / 180) * 420 + tierDelay + microJitter)
}

/**
 * 3D Circular Ring Photo Wall (3D 环幕照片墙) V2:
 * - Independent Counter-Rotating 3-Tier Rings: Top CW, Middle CCW, Bottom CW!
 * - Cinematic Slipcase Fly-Out + 60fps Canvas Colored Comet-Trail Assembly Animation on entry & deck switch!
 * - Smooth rAF drag-inertia & wheel orbit, hover pop-out, horizontal prismatic astrolabe floor
 */
export function OrbitRingGallery({
  decks,
  theme,
  onHoverAmbient,
  onOpenDirectCard,
  onBackToShelf,
}: OrbitRingGalleryProps) {
  const isGallery = theme === 'gallery'
  const [liteMode] = useState(() => isMobileLiteMode())
  const stageRef = useRef<HTMLDivElement | null>(null)
  const worldRef = useRef<HTMLDivElement | null>(null)
  const tierTopRef = useRef<HTMLDivElement | null>(null)
  const tierMidRef = useRef<HTMLDivElement | null>(null)
  const tierBotRef = useRef<HTMLDivElement | null>(null)
  const trailCanvasRef = useRef<HTMLCanvasElement | null>(null)

  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(null)
  const [autoSpin, setAutoSpin] = useState(true)
  const [cameraMode, setCameraMode] = useState<'close' | 'standard' | 'wide'>('standard')
  const [hoveredEntry, setHoveredEntry] = useState<RingEntry | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [launchKey, setLaunchKey] = useState(1)
  const [entrancePhase, setEntrancePhase] = useState<'prep' | 'flying' | 'ready'>(() =>
    isMobileLiteMode() ? 'ready' : 'prep',
  )

  // Independent 3-tier angular velocities & rotations for true counter-rotating cylinder!
  const rotTopRef = useRef(0)
  const rotMidRef = useRef(0)
  const rotBotRef = useRef(0)
  const velUserRef = useRef(0)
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

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      stageRef.current?.requestFullscreen?.().catch(() => {
        document.documentElement.requestFullscreen?.().catch(() => {})
      })
    } else {
      document.exitFullscreen?.().catch(() => {})
    }
  }

  // Build circular 3D ring placements grouped into 3 counter-rotating tiers
  const { entries, topEntries, midEntries, botEntries, isMultiTier, cardW, cardH, baseCameraZ } =
    useMemo(() => {
      const flat: Array<{ item: VaultItem; deck: SeedDeck; itemIndex: number }> = []
      const targetDecks = selectedDeckId ? decks.filter((d) => d.id === selectedDeckId) : decks

      for (const d of targetDecks) {
        d.items.forEach((item, itemIndex) => flat.push({ item, deck: d, itemIndex }))
      }

      const total = flat.length
      if (total === 0) {
        return {
          entries: [] as RingEntry[],
          topEntries: [] as RingEntry[],
          midEntries: [] as RingEntry[],
          botEntries: [] as RingEntry[],
          isMultiTier: false,
          cardW: 160,
          cardH: 210,
          baseCameraZ: -180,
        }
      }

      if (total <= 16) {
        const w = 186
        const h = 248
        const circumference = Math.max(total, 6) * (w + 34)
        const r = Math.max(360, Math.min(640, Math.round(circumference / (2 * Math.PI))))
        const placed: RingEntry[] = flat.map((f, idx) => ({
          ...f,
          globalIdx: idx,
          tier: 0,
          angleDeg: (idx / total) * 360,
          radius: r,
          yOffset: 0,
        }))
        return {
          entries: placed,
          topEntries: [] as RingEntry[],
          midEntries: placed,
          botEntries: [] as RingEntry[],
          isMultiTier: false,
          cardW: w,
          cardH: h,
          baseCameraZ: -(r - 220),
        }
      }

      const w = 132
      const h = 172
      const perTier = Math.ceil(total / 3)
      const circumference = Math.max(perTier, 10) * (w + 26)
      const r = Math.max(460, Math.min(680, Math.round(circumference / (2 * Math.PI))))
      const tierY: Record<-1 | 0 | 1, number> = { '-1': -188, 0: 0, 1: 188 }
      const tierPhase: Record<-1 | 0 | 1, number> = {
        '-1': 0,
        0: 180 / perTier,
        1: 90 / perTier,
      }

      const placed: RingEntry[] = flat.map((f, idx) => {
        const tierNum = ((idx % 3) - 1) as -1 | 0 | 1
        const slotInTier = Math.floor(idx / 3)
        const countInTier = Math.ceil((total - (idx % 3)) / 3)
        const angleDeg = (slotInTier / Math.max(1, countInTier)) * 360 + tierPhase[tierNum]
        return {
          ...f,
          globalIdx: idx,
          tier: tierNum,
          angleDeg,
          radius: r,
          yOffset: tierY[tierNum],
        }
      })

      return {
        entries: placed,
        topEntries: placed.filter((e) => e.tier === -1),
        midEntries: placed.filter((e) => e.tier === 0),
        botEntries: placed.filter((e) => e.tier === 1),
        isMultiTier: true,
        cardW: w,
        cardH: h,
        baseCameraZ: -(r - 120),
      }
    }, [decks, selectedDeckId])

  useEffect(() => {
    const offset = cameraMode === 'close' ? 160 : cameraMode === 'wide' ? -240 : 0
    const mobilePullback = typeof window !== 'undefined' && window.innerWidth < 640 ? -340 : 0
    cameraZRef.current = baseCameraZ + offset + mobilePullback
  }, [baseCameraZ, cameraMode])

  // Trigger ultra-smooth 60fps GPU-composited fly-out + zero-allocation canvas comet trails!
  useEffect(() => {
    if (liteMode) {
      setEntrancePhase('ready')
      return
    }
    setHoveredEntry(null)
    // Align ring symmetry axis dead-center toward viewer before unfurling
    rotTopRef.current = 0
    rotMidRef.current = 0
    rotBotRef.current = 0
    velUserRef.current = 0
    setEntrancePhase('prep')
    vaultAudio.playBlindBoxShuffle()

    // Double-rAF guarantees the browser commits the coiled vortex start before starting the GPU transition
    let innerRaf = 0
    const outerRaf = window.requestAnimationFrame(() => {
      innerRaf = window.requestAnimationFrame(() => {
        setEntrancePhase('flying')
      })
    })
    const readyTimer = window.setTimeout(() => {
      setEntrancePhase('ready')
    }, 1680)

    const canvas = trailCanvasRef.current
    const stage = stageRef.current
    if (!canvas || !stage || entries.length === 0) {
      return () => {
        window.cancelAnimationFrame(outerRaf)
        window.cancelAnimationFrame(innerRaf)
        window.clearTimeout(readyTimer)
      }
    }

    const rect = stage.getBoundingClientRect()
    const dpr = Math.min(1.5, window.devicePixelRatio || 1)
    const maxTrailLen = 12
    const maxSparks = 110
    const cw = Math.max(320, rect.width)
    const ch = Math.max(320, rect.height)
    canvas.width = Math.round(cw * dpr)
    canvas.height = Math.round(ch * dpr)
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      return () => {
        window.cancelAnimationFrame(outerRaf)
        window.cancelAnimationFrame(innerRaf)
        window.clearTimeout(readyTimer)
      }
    }

    // Pre-allocate ONE reusable bottom magic-array aura gradient + horizon flare (0 allocs/frame!)
    const cx = cw * 0.5
    const cy = ch * 0.5
    const floorCy = ch * 0.87
    const floorRx = Math.min(cw * 0.34, 320)
    const floorRy = Math.min(ch * 0.085, 52)

    const coreRadius = Math.min(cw * 0.44, 380)
    const coreGrad = ctx.createRadialGradient(cx, floorCy, 6, cx, floorCy, coreRadius)
    coreGrad.addColorStop(0, 'rgba(255, 252, 228, 0.88)')
    coreGrad.addColorStop(0.28, 'rgba(255, 220, 138, 0.48)')
    coreGrad.addColorStop(0.58, 'rgba(104, 232, 255, 0.24)')
    coreGrad.addColorStop(1, 'rgba(0,0,0,0)')

    const flareW = Math.min(cw * 0.82, 820)
    const flareGrad = ctx.createLinearGradient(cx - flareW * 0.5, floorCy, cx + flareW * 0.5, floorCy)
    flareGrad.addColorStop(0, 'rgba(0,0,0,0)')
    flareGrad.addColorStop(0.28, 'rgba(108, 240, 255, 0.52)')
    flareGrad.addColorStop(0.5, 'rgba(255, 252, 235, 0.92)')
    flareGrad.addColorStop(0.72, 'rgba(255, 212, 132, 0.52)')
    flareGrad.addColorStop(1, 'rgba(0,0,0,0)')

    const rainbowAccents = ['#FFE499', '#6CF4FF', '#D68CFF', '#FF8CC6', '#72F5BA']

    // Luminous light-orbs launch around the bottom magic array perimeter and spiral symmetrically upward!
    const comets: CometParticle[] = entries.map((entry, idx) => {
      const rad = (entry.angleDeg * Math.PI) / 180
      const startX = cx + Math.sin(rad) * floorRx
      const startY = floorCy - Math.cos(rad) * floorRy
      const endX = cx + Math.sin(rad) * Math.min(cw * 0.45, 500)
      const endY = cy + entry.yOffset * 0.88 - Math.cos(rad) * 36
      const swirlDir = entry.tier === 0 ? -1 : 1
      const swirlOffset = Math.cos(rad) * 95 * swirlDir + Math.sin(rad) * 65
      const ctrlX = (startX + endX) * 0.5 + swirlOffset
      const ctrlY = (startY + endY) * 0.5 - 70 - (idx % 4) * 26
      return {
        startX,
        startY,
        ctrlX,
        ctrlY,
        endX,
        endY,
        delay: getSymmetricLaunchDelay(entry),
        duration: 660 + (idx % 4) * 45,
        color: entry.item.ambientHex,
        secondaryColor: rainbowAccents[idx % rainbowAccents.length],
        landed: false,
        trail: [],
      }
    })

    const wakeSparks: WakeSpark[] = []
    const t0 = performance.now()
    let rafId = 0

    const drawStar = (x: number, y: number, r: number) => {
      ctx.beginPath()
      ctx.moveTo(x, y - r * 1.6)
      ctx.quadraticCurveTo(x, y, x + r * 1.6, y)
      ctx.quadraticCurveTo(x, y, x, y + r * 1.6)
      ctx.quadraticCurveTo(x, y, x - r * 1.6, y)
      ctx.quadraticCurveTo(x, y, x, y - r * 1.6)
      ctx.fill()
    }

    const drawFrame = (now: number) => {
      const elapsed = now - t0
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, cw, ch)
      ctx.globalCompositeOperation = isGallery ? 'source-over' : 'lighter'

      // 1. Glowing Bottom Magic Array Ignition + Expanding Summoning Rings (0..1150ms)
      if (elapsed < 1150) {
        const p = elapsed / 1150
        const fade = (1 - p) * (1 - p)
        ctx.globalAlpha = fade * (isGallery ? 0.42 : 0.88)
        ctx.fillStyle = coreGrad
        ctx.fillRect(0, ch * 0.45, cw, ch * 0.55)

        // Horizontal golden-cyan magic array horizon glint
        const streakScale = 0.3 + easeOutExpo(Math.min(1, elapsed / 480)) * 0.7
        const curW = flareW * streakScale
        ctx.globalAlpha = fade * (isGallery ? 0.32 : 0.78)
        ctx.fillStyle = flareGrad
        ctx.fillRect(cx - curW * 0.5, floorCy - 2, curW, 4)

        // Twin elliptical rune rings expanding directly off the bottom floor magic array
        const sealR1 = floorRx * (0.42 + easeOutExpo(Math.min(1, elapsed / 760)) * 0.72)
        ctx.strokeStyle = '#FFE499'
        ctx.globalAlpha = fade * (isGallery ? 0.5 : 0.88)
        ctx.lineWidth = 2.4
        ctx.beginPath()
        ctx.ellipse(cx, floorCy, sealR1, sealR1 * 0.2, 0, 0, Math.PI * 2)
        ctx.stroke()

        const sealR2 = floorRx * (0.28 + easeOutExpo(Math.min(1, elapsed / 920)) * 0.88)
        ctx.strokeStyle = '#6CF0FF'
        ctx.globalAlpha = fade * (isGallery ? 0.35 : 0.72)
        ctx.lineWidth = 1.6
        ctx.beginPath()
        ctx.ellipse(cx, floorCy, sealR2, sealR2 * 0.2, 0, 0, Math.PI * 2)
        ctx.stroke()
      }

      // 2. Triple-Layer Luminous Plasma Comet Ribbons + Wake Sparks
      let anyActive = false
      for (const c of comets) {
        const localT = (elapsed - c.delay) / c.duration
        if (localT < 0) {
          anyActive = true
          continue
        }
        const clamped = Math.min(1, localT)
        const eased = easeOutExpo(clamped)
        const x = quadBezier(c.startX, c.ctrlX, c.endX, eased)
        const y = quadBezier(c.startY, c.ctrlY, c.endY, eased)

        if (localT <= 1.02) {
          anyActive = true
          c.trail.push({ x, y })
          if (c.trail.length > maxTrailLen) c.trail.shift()

          // Shed glowing stardust wake sparks while streaking across screen
          if (localT > 0.05 && localT < 0.92 && Math.random() < (liteMode ? 0.1 : 0.2) && wakeSparks.length < maxSparks) {
            wakeSparks.push({
              x: x + (Math.random() - 0.5) * 8,
              y: y + (Math.random() - 0.5) * 8,
              vx: (Math.random() - 0.5) * 1.4,
              vy: (Math.random() - 0.5) * 1.4 - 0.35,
              life: 0,
              maxLife: 24 + Math.random() * 24,
              size: 1.4 + Math.random() * 3.0,
              color: Math.random() < 0.5 ? c.color : c.secondaryColor,
              isStar: Math.random() < 0.38,
            })
          }
        } else {
          // Arrival starburst pop!
          if (!c.landed) {
            c.landed = true
            for (let k = 0; k < 4; k++) {
              const ang = (k / 4) * Math.PI * 2 + Math.random() * 0.7
              wakeSparks.push({
                x: c.endX,
                y: c.endY,
                vx: Math.cos(ang) * (1.8 + Math.random() * 2.2),
                vy: Math.sin(ang) * (1.8 + Math.random() * 2.2),
                life: 0,
                maxLife: 22 + Math.random() * 14,
                size: 2.6 + Math.random() * 2.6,
                color: k % 2 === 0 ? '#FFF7DC' : c.color,
                isStar: true,
              })
            }
          }
          if (c.trail.length > 0) {
            anyActive = true
            c.trail.shift()
          }
        }

        if (c.trail.length >= 2) {
          const tailFade = localT > 1 ? Math.max(0, 1 - (localT - 1) * 2.2) : 1
          const first = c.trail[0]
          const last = c.trail[c.trail.length - 1]
          const midIdx = Math.floor(c.trail.length * 0.42)

          ctx.lineCap = 'round'
          ctx.lineJoin = 'round'

          // Zero-allocation dual-pass ribbon (no per-frame CanvasGradient creation!)
          ctx.strokeStyle = c.color
          ctx.globalAlpha = tailFade * (isGallery ? 0.36 : 0.58)
          ctx.lineWidth = 7.5
          ctx.beginPath()
          ctx.moveTo(first.x, first.y)
          for (let i = 1; i < c.trail.length; i++) {
            ctx.lineTo(c.trail[i].x, c.trail[i].y)
          }
          ctx.stroke()

          // Crisp incandescent white-gold core streak over leading half
          ctx.strokeStyle = '#FFFBEF'
          ctx.globalAlpha = tailFade * (isGallery ? 0.46 : 0.92)
          ctx.lineWidth = 2.1
          ctx.beginPath()
          ctx.moveTo(c.trail[midIdx].x, c.trail[midIdx].y)
          for (let i = midIdx + 1; i < c.trail.length; i++) {
            ctx.lineTo(c.trail[i].x, c.trail[i].y)
          }
          ctx.stroke()

          // Luminous Glowing Light-Orb Head (bright colored halo + incandescent white-gold star core!)
          if (localT <= 1.04) {
            const headAlpha = Math.max(0, 1 - Math.max(0, localT - 0.84) * 5)
            ctx.globalAlpha = headAlpha * (isGallery ? 0.42 : 0.72)
            ctx.fillStyle = c.color
            ctx.beginPath()
            ctx.arc(last.x, last.y, 9.5, 0, Math.PI * 2)
            ctx.fill()

            ctx.globalAlpha = headAlpha * (isGallery ? 0.85 : 1)
            ctx.fillStyle = '#FFFDF5'
            ctx.beginPath()
            ctx.arc(last.x, last.y, 3.8, 0, Math.PI * 2)
            ctx.fill()
            drawStar(last.x, last.y, 5.4)
          }
        }
      }

      // 3. Render Shedding Wake Sparks & Arrival Starbursts
      for (let i = wakeSparks.length - 1; i >= 0; i--) {
        const sp = wakeSparks[i]
        sp.life += 1
        if (sp.life >= sp.maxLife) {
          wakeSparks.splice(i, 1)
          continue
        }
        anyActive = true
        sp.x += sp.vx
        sp.y += sp.vy
        sp.vx *= 0.95
        sp.vy *= 0.95
        const fade = 1 - sp.life / sp.maxLife
        ctx.globalAlpha = fade * (isGallery ? 0.62 : 0.95)
        ctx.fillStyle = sp.color
        if (sp.isStar) {
          drawStar(sp.x, sp.y, sp.size * (0.45 + fade * 0.65))
        } else {
          ctx.beginPath()
          ctx.arc(sp.x, sp.y, sp.size * fade, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // 4. Twin Grand 3D Perspective Shockwave Rings as Galaxy Crown Unfurls (460..1450ms)
      if (elapsed > 460 && elapsed < 1450) {
        anyActive = true
        const p1 = Math.min(1, (elapsed - 460) / 860)
        const r1 = 60 + easeOutExpo(p1) * Math.max(cw, ch) * 0.48
        ctx.globalAlpha = (1 - p1) * (isGallery ? 0.42 : 0.72)
        ctx.strokeStyle = '#FFE49A'
        ctx.lineWidth = 3.2 * (1 - p1) + 0.6
        ctx.beginPath()
        ctx.ellipse(cx, cy, r1, r1 * 0.34, 0, 0, Math.PI * 2)
        ctx.stroke()

        if (elapsed > 610) {
          const p2 = Math.min(1, (elapsed - 610) / 820)
          const r2 = 40 + easeOutExpo(p2) * Math.max(cw, ch) * 0.44
          ctx.globalAlpha = (1 - p2) * (isGallery ? 0.36 : 0.66)
          ctx.strokeStyle = '#6CF0FF'
          ctx.lineWidth = 2.6 * (1 - p2) + 0.5
          ctx.beginPath()
          ctx.ellipse(cx, cy, r2, r2 * 0.34, 0, 0, Math.PI * 2)
          ctx.stroke()
        }
      }

      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'

      if (anyActive && elapsed < 2100) {
        rafId = window.requestAnimationFrame(drawFrame)
      } else {
        ctx.clearRect(0, 0, cw, ch)
      }
    }

    rafId = window.requestAnimationFrame(drawFrame)
    return () => {
      window.cancelAnimationFrame(outerRaf)
      window.cancelAnimationFrame(innerRaf)
      window.clearTimeout(readyTimer)
      window.cancelAnimationFrame(rafId)
    }
  }, [entries, launchKey, isGallery, liteMode])

  // 60fps 3-Tier Counter-Rotating Orbit Physics Loop!
  useEffect(() => {
    let rafId = 0
    let lastWorldKey = ''
    const loop = () => {
      if (!draggingRef.current) {
        // User kinetic inertia drives center directly, top & bottom counter-glide smoothly!
        rotMidRef.current += velUserRef.current
        rotTopRef.current -= velUserRef.current * 0.62
        rotBotRef.current -= velUserRef.current * 0.68

        velUserRef.current *= 0.93
        if (Math.abs(velUserRef.current) < 0.004) velUserRef.current = 0

        if (autoSpinRef.current && !hoveredRef.current) {
          // Distinct counter-rotating orbital directions: Top CW, Middle CCW, Bottom CW!
          rotTopRef.current += 0.17
          rotMidRef.current -= 0.22
          rotBotRef.current += 0.19
        }
      }
      pitchXRef.current += (targetPitchXRef.current - pitchXRef.current) * 0.08

      if (worldRef.current) {
        const wKey = `${cameraZRef.current.toFixed(0)}:${pitchXRef.current.toFixed(2)}`
        if (wKey !== lastWorldKey) {
          lastWorldKey = wKey
          worldRef.current.style.transform = `translate3d(0, 0, ${cameraZRef.current}px) rotateX(${pitchXRef.current.toFixed(2)}deg)`
        }
      }
      if (tierTopRef.current) {
        tierTopRef.current.style.transform = `rotateY(${rotTopRef.current.toFixed(2)}deg)`
      }
      if (tierMidRef.current) {
        tierMidRef.current.style.transform = `rotateY(${rotMidRef.current.toFixed(2)}deg)`
      }
      if (tierBotRef.current) {
        tierBotRef.current.style.transform = `rotateY(${rotBotRef.current.toFixed(2)}deg)`
      }
      rafId = window.requestAnimationFrame(loop)
    }
    rafId = window.requestAnimationFrame(loop)
    return () => window.cancelAnimationFrame(rafId)
  }, [])

  // Non-passive wheel listener to spin the counter-rotating rings smoothly
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      velUserRef.current += delta * 0.014
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    draggingRef.current = true
    movedRef.current = false
    lastXRef.current = e.clientX
    velUserRef.current = 0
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
    rotMidRef.current += step
    rotTopRef.current -= step * 0.62
    rotBotRef.current -= step * 0.68
    velUserRef.current = step * 0.65
  }

  const handlePointerUp = () => {
    draggingRef.current = false
    setIsDragging(false)
  }

  const renderRingCards = (list: RingEntry[]) =>
    list.map((entry) => {
      const isHovered = entrancePhase === 'ready' && hoveredEntry?.item.id === entry.item.id
      const popZ = isHovered ? 38 : 0
      const launchDelay = getSymmetricLaunchDelay(entry)
      const isPrep = entrancePhase === 'prep'
      const isFlying = entrancePhase === 'flying'

      // Symmetrical Rising Unfurl straight out of the bottom magic array ring (pure GPU 4-transform interpolation!)
      const riseSwirl = entry.tier === 0 ? 64 : -64
      const transformStr = isPrep
        ? `rotateY(${(entry.angleDeg + riseSwirl).toFixed(1)}deg) translate3d(0, 295px, ${(entry.radius * 0.46).toFixed(0)}px) rotateX(54deg) scale(0.14)`
        : `rotateY(${entry.angleDeg.toFixed(2)}deg) translate3d(0, ${entry.yOffset}px, ${entry.radius + popZ}px) rotateX(0deg) scale(${isHovered ? 1.13 : 1})`

      return (
        <button
          key={entry.item.id}
          type="button"
          onMouseEnter={() => {
            if (entrancePhase !== 'ready') return
            setHoveredEntry(entry)
            onHoverAmbient(entry.item.ambientHex)
            vaultAudio.playCardBrush(0.96)
          }}
          onMouseLeave={() => {
            if (entrancePhase !== 'ready') return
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
            transform: transformStr,
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            willChange: isPrep || isFlying ? 'transform, opacity' : undefined,
            opacity: isPrep ? 0 : 1,
            transition: isPrep
              ? 'none'
              : isFlying
                ? `transform 920ms cubic-bezier(0.16, 1, 0.3, 1) ${launchDelay}ms, opacity 320ms ease ${launchDelay}ms`
                : 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)',
            borderColor: isHovered ? '#FFF2C2' : isGallery ? 'rgba(20,19,18,0.82)' : `${entry.item.ambientHex}88`,
            boxShadow: isHovered
              ? isGallery
                ? `0 22px 36px rgba(18,16,14,0.34), 0 0 0 2px ${entry.item.ambientHex}`
                : `0 24px 44px rgba(0,0,0,0.88), 0 0 28px ${entry.item.ambientHex}aa, 0 0 0 1.5px #FFF0B8`
              : isGallery
                ? '0 6px 14px rgba(18,16,14,0.16)'
                : '0 8px 18px rgba(0,0,0,0.58)',
          }}
          className={`absolute top-0 left-0 overflow-hidden rounded-[12px] border text-left focus:outline-none ${
            isGallery ? 'bg-[#141312]' : 'bg-[#16120E]'
          }`}
          title={`${entry.item.title} · ${entry.deck.titleZh}`}
        >
          <img
            src={entry.item.thumbUrl}
            alt={entry.item.title}
            loading="eager"
            decoding="async"
            draggable={false}
            className="h-full w-full object-cover object-[50%_22%]"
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
    })

  return (
    <section className="relative flex w-full flex-1 flex-col">
      {/* Full-Viewport Edge-to-Edge 3D Cylindrical Photo Ring Stage */}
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
        className={`relative min-h-[calc(100vh-58px)] w-full flex-1 overflow-hidden select-none touch-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        } ${
          isGallery
            ? 'bg-[#F6F5F0]'
            : 'bg-[#09080A]'
        }`}
        style={{ perspective: '1320px' }}
      >
        {/* Floating Top Deck Filter Chip Bar Overlaid Cleanly Over Full-Bleed Stage */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="pointer-events-none absolute inset-x-3 top-3 z-30 flex justify-center sm:inset-x-6 sm:top-4"
        >
          <div className="pointer-events-auto flex max-w-full flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:justify-center sm:overflow-visible sm:pb-0">
            <button
              type="button"
              onClick={() => setSelectedDeckId(null)}
              className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-[11.5px] backdrop-blur-md transition ${
                selectedDeckId === null
                  ? isGallery
                    ? 'border-[#141312] bg-[#141312] text-[#F9F8F4] font-medium'
                    : 'border-[#DFBD82] bg-[#DFBD82] text-[#14100C] font-medium'
                  : isGallery
                    ? 'border-[#141312]/16 bg-white/88 text-[#141312]/78 hover:bg-white hover:text-[#141312]'
                    : 'border-white/14 bg-black/52 text-[#E7DAC6]/78 hover:bg-black/72 hover:text-[#F6F0E6]'
              }`}
            >
              全馆三层环幕 ({entries.length})
            </button>
            {decks.map((d) => {
              const active = selectedDeckId === d.id
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setSelectedDeckId(active ? null : d.id)}
                  className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11.5px] backdrop-blur-md transition ${
                    active
                      ? isGallery
                        ? 'border-[#141312] bg-[#141312] text-[#F9F8F4] font-medium'
                        : 'border-[#DFBD82]/65 bg-[#201912]/90 text-[#F6F0E6] font-medium'
                      : isGallery
                        ? 'border-[#141312]/14 bg-white/85 text-[#141312]/76 hover:bg-white'
                        : 'border-white/12 bg-black/48 text-[#E7DAC6]/76 hover:bg-black/70'
                  }`}
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.accent }} />
                  <span>{d.titleZh}</span>
                </button>
              )
            })}
          </div>
        </div>
        {/* Dynamic Ambient Glow Behind Cylinder */}
        <div
          className="pointer-events-none absolute inset-0 transition-all duration-700"
          style={{
            background: hoveredEntry
              ? isGallery
                ? `radial-gradient(circle at 50% 48%, ${hoveredEntry.item.ambientHex}20 0%, transparent 64%)`
                : `radial-gradient(circle at 50% 48%, ${hoveredEntry.item.ambientHex}38 0%, transparent 66%)`
              : isGallery
                ? 'radial-gradient(circle at 50% 48%, rgba(255,255,255,0.92) 0%, transparent 72%)'
                : 'radial-gradient(circle at 50% 48%, rgba(114,178,246,0.14) 0%, rgba(212,175,114,0.08) 40%, transparent 72%)',
          }}
        />

        {/* 60fps Canvas Colored Comet-Trail Fly-Out Layer */}
        <canvas
          ref={trailCanvasRef}
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        />

        {/* Tilted 3D World Holding 3 Independent Counter-Rotating Tiers */}
        <div
          ref={worldRef}
          className="absolute top-1/2 left-1/2 h-0 w-0"
          style={{
            transformStyle: 'preserve-3d',
            transform: `translate3d(0, 0, ${baseCameraZ}px) rotateX(-4deg)`,
          }}
        >
          {/* Horizontal Prismatic Celestial Astrolabe Floor Inside the Cylinder (Desktop only; lightweight CSS ring on mobile to avoid WebKit 3D crash) */}
          {liteMode ? (
            <div
              className="pointer-events-none absolute top-0 left-0 rounded-full border"
              style={{
                width: '520px',
                height: '520px',
                transform: `translate(-50%, -50%) translateY(${isMultiTier ? 295 : 165}px) rotateX(90deg)`,
                borderColor: isGallery ? 'rgba(122,89,44,0.28)' : `${hoveredEntry?.item.ambientHex ?? '#68DBFF'}55`,
                background: isGallery
                  ? 'radial-gradient(circle, rgba(122,89,44,0.08) 0%, transparent 70%)'
                  : `radial-gradient(circle, ${hoveredEntry?.item.ambientHex ?? '#68DBFF'}22 0%, transparent 68%)`,
              }}
            />
          ) : (
            <div
              className="pointer-events-none absolute top-0 left-0"
              style={{
                transform: `translate(-50%, -50%) translateY(${isMultiTier ? 295 : 165}px) rotateX(90deg)`,
                opacity: isGallery ? 0.62 : 0.85,
              }}
            >
              <CelestialAstrolabeSvg
                accentHex="#F5D38A"
                ambientHex={hoveredEntry?.item.ambientHex ?? '#68DBFF'}
                theme={theme}
                size={760}
                vibrant={false}
                liteMode
              />
            </div>
          )}

          {/* TIER TOP (-1): Rotates CLOCKWISE */}
          {topEntries.length > 0 && (
            <div
              ref={tierTopRef}
              className="absolute top-0 left-0 h-0 w-0"
              style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
            >
              {renderRingCards(topEntries)}
            </div>
          )}

          {/* TIER MIDDLE (0): Rotates COUNTER-CLOCKWISE */}
          <div
            ref={tierMidRef}
            className="absolute top-0 left-0 h-0 w-0"
            style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
          >
            {renderRingCards(midEntries)}
          </div>

          {/* TIER BOTTOM (+1): Rotates CLOCKWISE */}
          {botEntries.length > 0 && (
            <div
              ref={tierBotRef}
              className="absolute top-0 left-0 h-0 w-0"
              style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
            >
              {renderRingCards(botEntries)}
            </div>
          )}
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
              className={`hidden rounded-full border px-3.5 py-1.5 text-[11.5px] backdrop-blur-md sm:block ${
                isGallery
                  ? 'border-[#141312]/14 bg-white/88 text-[#141312]/72'
                  : 'border-white/12 bg-black/55 text-[#E7DAC6]/72'
              }`}
            >
              上顺 / 中逆 / 下顺三层交错旋转 · 左右拖拽或滚轮加速 · 点击直达灯箱
            </div>
          )}
        </div>

        {/* Bottom-Right Orbit Controls (centered cleanly on mobile so zero overlap) */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className={`absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full border p-1 backdrop-blur-xl sm:right-5 sm:bottom-5 sm:left-auto sm:translate-x-0 ${
            isGallery
              ? 'border-[#141312]/16 bg-white/92 text-[#141312] shadow-md'
              : 'border-[#E6C792]/18 bg-[#18130F]/90 text-[#F6F0E6] shadow-xl'
          }`}
        >
          <button
            type="button"
            onClick={() => setLaunchKey((k) => k + 1)}
            className="flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] transition hover:bg-current/10"
            title="重播藏品出盒拖尾飞入成环特效"
          >
            <Icon size={12}>
              <polyline points="1 4 1 10 7 10" />
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
            </Icon>
            <span>重播入场</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoSpin((v) => !v)}
            className="flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] transition hover:bg-current/10"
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
            onClick={toggleFullscreen}
            className="hidden items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] transition hover:bg-current/10 sm:flex"
            title="进入 / 退出浏览器真全屏"
          >
            <Icon size={12}>
              <path d="M15 3h6v6" />
              <path d="M9 21H3v-6" />
              <path d="M21 3l-7 7" />
              <path d="M3 21l7-7" />
            </Icon>
            <span>{isFullscreen ? '退全屏' : '全屏'}</span>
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
