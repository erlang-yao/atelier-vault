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
  dealOrder: number // true sequential one-by-one deal order (bottom -> middle -> top spiral)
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
  const [launchKey, setLaunchKey] = useState(1)
  const [assembling, setAssembling] = useState(() => !isMobileLiteMode())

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
          dealOrder: idx,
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
          dealOrder: 0,
          tier: tierNum,
          angleDeg,
          radius: r,
          yOffset: tierY[tierNum],
        }
      })

      // Assign shuffled random deal order across all 3 tiers (re-shuffled every launch)
      const orderIndices = Array.from({ length: placed.length }, (_, i) => i)
      for (let i = orderIndices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        const tmp = orderIndices[i]
        orderIndices[i] = orderIndices[j]
        orderIndices[j] = tmp
      }
      placed.forEach((entry, idx) => {
        entry.dealOrder = orderIndices[idx]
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
    }, [decks, selectedDeckId, launchKey])

  useEffect(() => {
    const offset = cameraMode === 'close' ? 160 : cameraMode === 'wide' ? -240 : 0
    const mobilePullback = typeof window !== 'undefined' && window.innerWidth < 640 ? -340 : 0
    cameraZRef.current = baseCameraZ + offset + mobilePullback
  }, [baseCameraZ, cameraMode])

  // Trigger epic cinema fly-out triple-layer comet-trail + shedding stardust assembly!
  useEffect(() => {
    if (liteMode) {
      // Keep mobile 3D ring immediately visible & interactive (no off-axis opacity:0.12 freeze on WebViews)
      setAssembling(false)
      return
    }
    setAssembling(true)
    vaultAudio.playBlindBoxShuffle()
    const settleTimer = window.setTimeout(() => setAssembling(false), 180)
    const canvas = trailCanvasRef.current
    const stage = stageRef.current
    if (!canvas || !stage || entries.length === 0) {
      return () => window.clearTimeout(settleTimer)
    }

    const rect = stage.getBoundingClientRect()
    const dpr = liteMode ? 1 : Math.min(2, window.devicePixelRatio || 1)
    const maxTrailLen = liteMode ? 12 : 26
    const maxSparks = liteMode ? 90 : 360
    const cw = Math.max(320, rect.width)
    const ch = Math.max(320, rect.height)
    canvas.width = Math.round(cw * dpr)
    canvas.height = Math.round(ch * dpr)
    const ctx = canvas.getContext('2d')
    if (!ctx) return () => window.clearTimeout(settleTimer)

    // Fast lively 3-portal random launch: pure light-bolts crisscross randomly, then flash into photos!
    const origins = [
      { x: cw * 0.34, y: ch * 0.93 },
      { x: cw * 0.5, y: ch * 0.95 },
      { x: cw * 0.66, y: ch * 0.93 },
    ]
    const rainbowAccents = ['#FFE499', '#6CF4FF', '#D68CFF', '#FF8CC6', '#72F5BA']
    const dealStepMs = isMultiTier ? 28 : 58
    const flightMs = 420
    const lastDelay = Math.max(0, (entries.length - 1) * dealStepMs)
    const portalEndMs = lastDelay + 280
    const shockwaveAtMs = lastDelay + flightMs
    const totalAnimMs = lastDelay + flightMs + 680

    const materializeFlashes: Array<{
      x: number
      y: number
      bornAt: number
      color: string
    }> = []

    const comets: CometParticle[] = entries.map((entry) => {
      const origin = origins[entry.dealOrder % origins.length]
      const rad = (entry.angleDeg * Math.PI) / 180
      const endX = cw * 0.5 + Math.sin(rad) * Math.min(cw * 0.45, 500)
      const endY = ch * 0.5 + entry.yOffset * 0.88 - Math.cos(rad) * 36
      const spiralDir = entry.tier === 0 ? -1 : 1
      const sweep = 135 + (entry.dealOrder % 4) * 34
      const ctrlX = (origin.x + endX) * 0.5 + spiralDir * sweep
      const ctrlY = Math.min(origin.y, endY) - 85 - (entry.dealOrder % 3) * 28
      return {
        startX: origin.x,
        startY: origin.y,
        ctrlX,
        ctrlY,
        endX,
        endY,
        delay: entry.dealOrder * dealStepMs,
        duration: flightMs,
        color: entry.item.ambientHex,
        secondaryColor: rainbowAccents[entry.dealOrder % rainbowAccents.length],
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

      // 1. Glowing Single Slipcase Energy Vortex Portal at Bottom Center (stays alive through full deal sequence)
      if (elapsed < portalEndMs) {
        const portalFade = Math.min(1, Math.max(0, (portalEndMs - elapsed) / 620))
        const pulse = 0.85 + 0.15 * Math.sin(elapsed * 0.018)
        for (const orig of origins) {
          const g = ctx.createRadialGradient(orig.x, orig.y, 4, orig.x, orig.y, 175 * pulse)
          g.addColorStop(0, `rgba(255, 248, 215, ${(portalFade * 0.82).toFixed(3)})`)
          g.addColorStop(0.32, `rgba(105, 232, 255, ${(portalFade * 0.48).toFixed(3)})`)
          g.addColorStop(0.62, `rgba(205, 130, 255, ${(portalFade * 0.24).toFixed(3)})`)
          g.addColorStop(1, 'rgba(0,0,0,0)')
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(orig.x, orig.y, 180, 0, Math.PI * 2)
          ctx.fill()
        }

        // Elliptical golden portal seal ring expanding from bottom center
        const sealR = 55 + easeOutExpo(Math.min(1, elapsed / 900)) * 165
        ctx.strokeStyle = '#FFE499'
        ctx.globalAlpha = portalFade * (isGallery ? 0.55 : 0.85)
        ctx.lineWidth = 2.4
        ctx.beginPath()
        ctx.ellipse(cw * 0.5, ch * 0.94, sealR, sealR * 0.24, 0, 0, Math.PI * 2)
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
          if (localT > 0.05 && localT < 0.92 && Math.random() < (liteMode ? 0.2 : 0.42) && wakeSparks.length < maxSparks) {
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
          // Arrival photon-to-photo materialization flash + electric burst!
          if (!c.landed) {
            c.landed = true
            materializeFlashes.push({
              x: c.endX,
              y: c.endY,
              bornAt: elapsed,
              color: c.color,
            })
            for (let k = 0; k < 7; k++) {
              const ang = (k / 7) * Math.PI * 2 + Math.random() * 0.45
              wakeSparks.push({
                x: c.endX,
                y: c.endY,
                vx: Math.cos(ang) * (2.6 + Math.random() * 3.4),
                vy: Math.sin(ang) * (2.6 + Math.random() * 3.4),
                life: 0,
                maxLife: 18 + Math.random() * 14,
                size: 2.8 + Math.random() * 2.8,
                color: k % 2 === 0 ? '#FFFDF2' : k % 3 === 0 ? c.secondaryColor : c.color,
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
          for (let i = 1; i < c.trail.length; i++) {
            const p0 = c.trail[i - 1]
            const p1 = c.trail[i]
            const frac = i / c.trail.length
            const strength = frac * frac * tailFade
            if (strength <= 0.015) continue

            ctx.lineCap = 'round'

            // Layer A: Wide Outer Plasma Glow Ribbon
            ctx.strokeStyle = c.color
            ctx.globalAlpha = strength * (isGallery ? 0.22 : 0.34)
            ctx.lineWidth = 4 + frac * 14
            ctx.beginPath()
            ctx.moveTo(p0.x, p0.y)
            ctx.lineTo(p1.x, p1.y)
            ctx.stroke()

            // Layer B: Vivid Chromatic Mid Ribbon
            ctx.strokeStyle = frac > 0.55 ? c.secondaryColor : c.color
            ctx.globalAlpha = strength * (isGallery ? 0.58 : 0.85)
            ctx.lineWidth = 1.6 + frac * 5.2
            ctx.beginPath()
            ctx.moveTo(p0.x, p0.y)
            ctx.lineTo(p1.x, p1.y)
            ctx.stroke()

            // Layer C: Incandescent White-Gold Core Filament
            ctx.strokeStyle = '#FFFBEF'
            ctx.globalAlpha = strength * (isGallery ? 0.5 : 0.96)
            ctx.lineWidth = 0.8 + frac * 1.9
            ctx.beginPath()
            ctx.moveTo(p0.x, p0.y)
            ctx.lineTo(p1.x, p1.y)
            ctx.stroke()
          }

          // Radiant Starburst Comet Head Flare
          if (localT <= 1.04) {
            const head = c.trail[c.trail.length - 1]
            const headAlpha = Math.max(0, 1 - Math.max(0, localT - 0.82) * 4.5)
            ctx.globalAlpha = headAlpha * (isGallery ? 0.72 : 1)
            ctx.fillStyle = '#FFFDF2'
            drawStar(head.x, head.y, 4.6)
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

      // 3b. Render Photon-to-Photo Materialization Flashes at exact card arrival spots
      for (let i = materializeFlashes.length - 1; i >= 0; i--) {
        const fl = materializeFlashes[i]
        const age = elapsed - fl.bornAt
        const dur = 310
        if (age >= dur) {
          materializeFlashes.splice(i, 1)
          continue
        }
        anyActive = true
        const p = age / dur
        const fade = (1 - p) * (1 - p)
        // Bright radial photon orb collapsing into crisp photo
        const r = 18 + easeOutExpo(p) * 66
        const fg = ctx.createRadialGradient(fl.x, fl.y, 1, fl.x, fl.y, r)
        fg.addColorStop(0, `rgba(255, 253, 240, ${(fade * 0.96).toFixed(3)})`)
        fg.addColorStop(0.4, `${fl.color}${Math.round(fade * 195).toString(16).padStart(2, '0')}`)
        fg.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = fg
        ctx.beginPath()
        ctx.arc(fl.x, fl.y, r, 0, Math.PI * 2)
        ctx.fill()

        // Expanding holographic card-frame energy outline
        const fw = (cardW * 0.72) * (0.45 + easeOutExpo(p) * 0.75)
        const fh = (cardH * 0.72) * (0.45 + easeOutExpo(p) * 0.75)
        ctx.strokeStyle = p < 0.35 ? '#FFFDF5' : fl.color
        ctx.globalAlpha = fade * (isGallery ? 0.55 : 0.92)
        ctx.lineWidth = 2.4 * (1 - p) + 0.6
        ctx.strokeRect(fl.x - fw * 0.5, fl.y - fh * 0.5, fw, fh)
        ctx.globalAlpha = 1
      }

      // 4. Twin Grand 3D Perspective Shockwave Rings as Final Card Locks Into Place
      if (elapsed > shockwaveAtMs && elapsed < shockwaveAtMs + 1050) {
        anyActive = true
        const p1 = Math.min(1, (elapsed - shockwaveAtMs) / 880)
        const r1 = 60 + easeOutExpo(p1) * Math.max(cw, ch) * 0.48
        ctx.globalAlpha = (1 - p1) * (isGallery ? 0.42 : 0.72)
        ctx.strokeStyle = '#FFE49A'
        ctx.lineWidth = 3.2 * (1 - p1) + 0.6
        ctx.beginPath()
        ctx.ellipse(cw * 0.5, ch * 0.5, r1, r1 * 0.34, 0, 0, Math.PI * 2)
        ctx.stroke()

        if (elapsed > shockwaveAtMs + 140) {
          const p2 = Math.min(1, (elapsed - shockwaveAtMs - 140) / 840)
          const r2 = 40 + easeOutExpo(p2) * Math.max(cw, ch) * 0.44
          ctx.globalAlpha = (1 - p2) * (isGallery ? 0.36 : 0.66)
          ctx.strokeStyle = '#6CF0FF'
          ctx.lineWidth = 2.6 * (1 - p2) + 0.5
          ctx.beginPath()
          ctx.ellipse(cw * 0.5, ch * 0.5, r2, r2 * 0.34, 0, 0, Math.PI * 2)
          ctx.stroke()
        }
      }

      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'

      if (anyActive && elapsed < totalAnimMs) {
        rafId = window.requestAnimationFrame(drawFrame)
      } else {
        ctx.clearRect(0, 0, cw, ch)
      }
    }

    rafId = window.requestAnimationFrame(drawFrame)
    return () => {
      window.clearTimeout(settleTimer)
      window.cancelAnimationFrame(rafId)
    }
  }, [entries, isMultiTier, launchKey, isGallery, liteMode])

  // 60fps 3-Tier Counter-Rotating Orbit Physics Loop!
  useEffect(() => {
    let rafId = 0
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
        worldRef.current.style.transform = `translate3d(0, 0, ${cameraZRef.current}px) rotateX(${pitchXRef.current.toFixed(2)}deg)`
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
      const isHovered = hoveredEntry?.item.id === entry.item.id
      const popZ = isHovered ? 38 : 0
      const dealStepMs = isMultiTier ? 28 : 58
      const materializeDelay = entry.dealOrder * dealStepMs + 350

      // Keep cards parked strictly at their final ring coordinates; pure light-bolt flies first, then card flashes into existence!
      const transformStr = `rotateY(${entry.angleDeg.toFixed(2)}deg) translate3d(0, ${entry.yOffset}px, ${entry.radius + popZ}px) scale(${isHovered ? 1.13 : 1})`

      return (
        <button
          key={`${launchKey}-${entry.item.id}`}
          type="button"
          onMouseEnter={() => {
            setHoveredEntry(entry)
            onHoverAmbient(entry.item.ambientHex)
            vaultAudio.playCardBrush(0.96)
          }}
          onMouseLeave={() => {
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
            opacity: liteMode ? 1 : assembling ? 0 : undefined,
            animationDelay: !liteMode && !assembling ? `${materializeDelay}ms` : undefined,
            transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 260ms ease',
            borderColor: isHovered ? '#FFF2C2' : isGallery ? 'rgba(20,19,18,0.82)' : `${entry.item.ambientHex}88`,
            boxShadow: isHovered
              ? isGallery
                ? `0 22px 36px rgba(18,16,14,0.34), 0 0 0 2px ${entry.item.ambientHex}`
                : `0 24px 44px rgba(0,0,0,0.88), 0 0 28px ${entry.item.ambientHex}aa, 0 0 0 1.5px #FFF0B8`
              : liteMode
                ? isGallery
                  ? '0 6px 14px rgba(18,16,14,0.18)'
                  : '0 8px 18px rgba(0,0,0,0.62)'
                : isGallery
                  ? '0 12px 24px rgba(18,16,14,0.18)'
                  : `0 16px 32px rgba(0,0,0,0.72), 0 0 12px ${entry.item.ambientHex}28`,
          }}
          className={`absolute top-0 left-0 overflow-hidden rounded-[12px] border text-left focus:outline-none ${
            !liteMode && !assembling ? 'ring-card-materialize' : ''
          } ${isGallery ? 'bg-[#141312]' : 'bg-[#16120E]'}`}
          title={`${entry.item.title} · ${entry.deck.titleZh}`}
        >
          <img
            src={entry.item.thumbUrl}
            alt={entry.item.title}
            loading="eager"
            decoding="async"
            draggable={false}
            className="h-full w-full object-cover"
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

  const ink = isGallery ? 'text-[#141312]' : 'text-[#F6F0E6]'
  const muted = isGallery ? 'text-[#2B2825]/60' : 'text-[#E7DAC6]/60'

  return (
    <section className="mx-auto flex w-full max-w-[1320px] flex-1 flex-col px-6 pt-3 pb-10 sm:px-10">
      {/* Header Row */}
      <div className="mb-4 flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
        <div>
          <p className={`font-mono-tech text-[10.5px] tracking-[0.2em] uppercase ${muted}`}>
            3D ORBIT RING WALL · {isMultiTier ? '上顺 · 中逆 · 下顺三层交错环幕' : '360° 单盒星环照片墙'}（
            {entries.length} 张）
          </p>
          <h2
            className={`font-editorial mt-1 text-[24px] font-medium tracking-[0.06em] sm:text-[28px] ${ink}`}
          >
            {isMultiTier ? '三层逆向环幕，流光出盒成阵' : '单盒星环，360° 环视赏画'}
          </h2>
        </div>

        {/* Deck Filter Chips */}
        <div className="flex max-w-full flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <button
            type="button"
            onClick={() => setSelectedDeckId(null)}
            className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-[11.5px] transition ${
              selectedDeckId === null
                ? isGallery
                  ? 'border-[#141312] bg-[#141312] text-[#F9F8F4] font-medium'
                  : 'border-[#DFBD82] bg-[#DFBD82] text-[#14100C] font-medium'
                : isGallery
                  ? 'border-[#141312]/14 bg-white/85 text-[#141312]/72 hover:text-[#141312]'
                  : 'border-white/14 bg-white/5 text-[#E7DAC6]/72 hover:text-[#F6F0E6]'
            }`}
          >
            全馆三层环幕
          </button>
          {decks.map((d) => {
            const active = selectedDeckId === d.id
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedDeckId(active ? null : d.id)}
                className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11.5px] transition ${
                  active
                    ? isGallery
                      ? 'border-[#141312] bg-[#141312] text-[#F9F8F4] font-medium'
                      : 'border-[#DFBD82]/60 bg-white/14 text-[#F6F0E6] font-medium'
                    : isGallery
                      ? 'border-[#141312]/12 bg-white/80 text-[#141312]/72 hover:bg-white'
                      : 'border-white/12 bg-white/[0.04] text-[#E7DAC6]/72 hover:bg-white/10'
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.accent }} />
                <span>{d.titleZh}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 3D Cylindrical Photo Ring Stage */}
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
        className={`relative h-[60vh] min-h-[440px] w-full overflow-hidden rounded-[24px] border select-none touch-none sm:h-[68vh] sm:min-h-[560px] ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        } ${
          isGallery
            ? 'border-[#141312]/14 bg-[#F6F5F0] shadow-[inset_0_0_80px_rgba(20,18,16,0.05)]'
            : 'border-[#E6C792]/16 bg-[#09080A] shadow-[inset_0_0_120px_rgba(0,0,0,0.88)]'
        }`}
        style={{ perspective: '1320px' }}
      >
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
                vibrant
                liteMode={liteMode}
              />
            </div>
          )}

          {/* TIER TOP (-1): Rotates CLOCKWISE */}
          {topEntries.length > 0 && (
            <div
              ref={tierTopRef}
              className="absolute top-0 left-0 h-0 w-0"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {renderRingCards(topEntries)}
            </div>
          )}

          {/* TIER MIDDLE (0): Rotates COUNTER-CLOCKWISE */}
          <div
            ref={tierMidRef}
            className="absolute top-0 left-0 h-0 w-0"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {renderRingCards(midEntries)}
          </div>

          {/* TIER BOTTOM (+1): Rotates CLOCKWISE */}
          {botEntries.length > 0 && (
            <div
              ref={tierBotRef}
              className="absolute top-0 left-0 h-0 w-0"
              style={{ transformStyle: 'preserve-3d' }}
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
