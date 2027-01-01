import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import type { SeedDeck, VaultItem, VaultTheme } from '../types/vault'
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
  originX: number
  originY: number
  endAngle: number
  endRadiusX: number
  endY: number
  spiralTurns: number
  spiralDir: 1 | -1
  delay: number
  duration: number
  color: string
  secondaryColor: string
  landed: boolean
  trail: Array<{ x: number; y: number }>
}

interface OrbitStreamer {
  tierY: number
  radiusX: number
  radiusY: number
  angle: number
  speed: number
  color: string
  secondaryColor: string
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
  return t >= 1 ? 1 : 1 - Math.pow(2, -9 * t)
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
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
  const [assembling, setAssembling] = useState(true)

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
    cameraZRef.current = baseCameraZ + offset
  }, [baseCameraZ, cameraMode])

  // Trigger ULTRA-SPECTACULAR 3D Helical Comet-Trail Fountain + Persistent Orbiting Streamers!
  useEffect(() => {
    setAssembling(true)
    vaultAudio.playBlindBoxShuffle()
    // Hold cards briefly at portal so blazing helical trails erupt first, then cards surf the comet heads!
    const settleTimer = window.setTimeout(() => setAssembling(false), 320)
    const canvas = trailCanvasRef.current
    const stage = stageRef.current
    if (!canvas || !stage || entries.length === 0) {
      return () => window.clearTimeout(settleTimer)
    }

    const rect = stage.getBoundingClientRect()
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const cw = Math.max(320, rect.width)
    const ch = Math.max(320, rect.height)
    canvas.width = Math.round(cw * dpr)
    canvas.height = Math.round(ch * dpr)
    const ctx = canvas.getContext('2d')
    if (!ctx) return () => window.clearTimeout(settleTimer)

    const cx = cw * 0.5
    const cy = ch * 0.5
    const origins = [
      { x: cw * 0.34, y: ch * 0.94 },
      { x: cw * 0.5, y: ch * 0.96 },
      { x: cw * 0.66, y: ch * 0.94 },
    ]
    const prismColors = ['#FFE699', '#5CF5FF', '#D98CFF', '#FF85C4', '#6BFFBF', '#7EB6FF']

    // Full 360°-wrapping helical spiral launch comets!
    const comets: CometParticle[] = entries.map((entry, idx) => {
      const origin = origins[idx % origins.length]
      const endAngle = (entry.angleDeg * Math.PI) / 180
      const endRadiusX = Math.min(cw * 0.46, 540) * (0.86 + (idx % 4) * 0.05)
      const endY = cy + entry.yOffset * 0.86
      const spiralDir: 1 | -1 = entry.tier === 0 ? -1 : 1
      return {
        originX: origin.x,
        originY: origin.y,
        endAngle,
        endRadiusX,
        endY,
        spiralTurns: 1.05 + (idx % 3) * 0.28, // Sweeps >360 deg around the cylinder before landing!
        spiralDir,
        delay: Math.min(820, idx * 14),
        duration: 1320 + (idx % 5) * 90,
        color: entry.item.ambientHex,
        secondaryColor: prismColors[idx % prismColors.length],
        landed: false,
        trail: [],
      }
    })

    // 9 Persistent Ambient Orbiting Comet Streamers (3 per counter-rotating tier — keeps 3D ring blazing!)
    const orbitStreamers: OrbitStreamer[] = Array.from({ length: 9 }, (_, i) => {
      const tierIdx = i % 3 // 0 top (CW), 1 mid (CCW), 2 bot (CW)
      const tierYOffset = isMultiTier ? [-165, 0, 165][tierIdx] : [-70, 0, 70][tierIdx]
      const dir = tierIdx === 1 ? -1 : 1
      return {
        tierY: cy + tierYOffset,
        radiusX: Math.min(cw * 0.45, 520) + (tierIdx === 1 ? 26 : -14),
        radiusY: Math.min(ch * 0.14, 78),
        angle: ((i / 9) * Math.PI * 2) + tierIdx * 0.8,
        speed: dir * (0.017 + (i % 3) * 0.004),
        color: entries[i % entries.length]?.item.ambientHex || prismColors[i % prismColors.length],
        secondaryColor: prismColors[(i + 2) % prismColors.length],
        trail: [],
      }
    })

    const wakeSparks: WakeSpark[] = []
    const t0 = performance.now()
    let rafId = 0

    const drawStar = (x: number, y: number, r: number) => {
      ctx.beginPath()
      ctx.moveTo(x, y - r * 1.75)
      ctx.quadraticCurveTo(x, y, x + r * 1.75, y)
      ctx.quadraticCurveTo(x, y, x, y + r * 1.75)
      ctx.quadraticCurveTo(x, y, x - r * 1.75, y)
      ctx.quadraticCurveTo(x, y, x, y - r * 1.75)
      ctx.fill()
    }

    const renderTripleRibbon = (
      pts: Array<{ x: number; y: number }>,
      colA: string,
      colB: string,
      masterFade: number,
      widthScale = 1,
    ) => {
      if (pts.length < 2 || masterFade <= 0.01) return
      ctx.lineCap = 'round'
      for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1]
        const p1 = pts[i]
        const frac = i / pts.length
        const s = frac * frac * masterFade
        if (s <= 0.012) continue

        // Layer 1: Huge Soft Neon Plasma Halo
        ctx.strokeStyle = colA
        ctx.globalAlpha = s * (isGallery ? 0.2 : 0.34)
        ctx.lineWidth = (6 + frac * 22) * widthScale
        ctx.beginPath()
        ctx.moveTo(p0.x, p0.y)
        ctx.lineTo(p1.x, p1.y)
        ctx.stroke()

        // Layer 2: Vivid Chromatic Rainbow Body
        ctx.strokeStyle = frac > 0.58 ? colB : colA
        ctx.globalAlpha = s * (isGallery ? 0.56 : 0.9)
        ctx.lineWidth = (2 + frac * 8) * widthScale
        ctx.beginPath()
        ctx.moveTo(p0.x, p0.y)
        ctx.lineTo(p1.x, p1.y)
        ctx.stroke()

        // Layer 3: Blazing Incandescent White-Gold Core
        ctx.strokeStyle = '#FFFDF5'
        ctx.globalAlpha = s * (isGallery ? 0.52 : 1)
        ctx.lineWidth = (0.9 + frac * 2.8) * widthScale
        ctx.beginPath()
        ctx.moveTo(p0.x, p0.y)
        ctx.lineTo(p1.x, p1.y)
        ctx.stroke()
      }
    }

    const drawFrame = (now: number) => {
      const elapsed = now - t0
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, cw, ch)
      ctx.globalCompositeOperation = isGallery ? 'source-over' : 'lighter'

      // 1. Blazing Bottom Slipcase Vortex Portal + Upward Light Pillar (0..1750ms)
      if (elapsed < 1780) {
        const portalFade = Math.max(0, 1 - elapsed / 1780)
        const pulse = 0.88 + 0.14 * Math.sin(elapsed * 0.022)

        // Vertical fountain eruption beam from center slipcase
        const beamGrad = ctx.createLinearGradient(cx - 190, ch, cx + 190, ch)
        beamGrad.addColorStop(0, 'rgba(0,0,0,0)')
        beamGrad.addColorStop(0.3, `rgba(92, 240, 255, ${(portalFade * 0.28).toFixed(3)})`)
        beamGrad.addColorStop(0.5, `rgba(255, 246, 205, ${(portalFade * 0.45).toFixed(3)})`)
        beamGrad.addColorStop(0.7, `rgba(216, 136, 255, ${(portalFade * 0.28).toFixed(3)})`)
        beamGrad.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = beamGrad
        ctx.fillRect(cx - 190, ch * 0.12, 380, ch * 0.88)

        for (const orig of origins) {
          const g = ctx.createRadialGradient(orig.x, orig.y, 4, orig.x, orig.y, 210 * pulse)
          g.addColorStop(0, `rgba(255, 252, 232, ${(portalFade * 0.92).toFixed(3)})`)
          g.addColorStop(0.3, `rgba(96, 238, 255, ${(portalFade * 0.56).toFixed(3)})`)
          g.addColorStop(0.62, `rgba(216, 130, 255, ${(portalFade * 0.3).toFixed(3)})`)
          g.addColorStop(1, 'rgba(0,0,0,0)')
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(orig.x, orig.y, 215, 0, Math.PI * 2)
          ctx.fill()
        }

        // Expanding twin golden/cyan launch portal rings
        for (let rIdx = 0; rIdx < 2; rIdx++) {
          const p = Math.min(1, Math.max(0, (elapsed - rIdx * 180) / 1050))
          const sealR = 55 + easeOutExpo(p) * 240
          ctx.strokeStyle = rIdx === 0 ? '#FFE79E' : '#66F0FF'
          ctx.globalAlpha = portalFade * (1 - p * 0.45) * (isGallery ? 0.55 : 0.92)
          ctx.lineWidth = 3.2 - rIdx * 0.8
          ctx.beginPath()
          ctx.ellipse(cx, ch * 0.93, sealR, sealR * 0.25, 0, 0, Math.PI * 2)
          ctx.stroke()
        }
      }

      // 2. Massive Helical 360°-Wrapping Launch Comet Ribbons (0..2900ms)
      if (elapsed < 3100) {
        for (const c of comets) {
          const localT = (elapsed - c.delay) / c.duration
          if (localT < 0) continue

          const clamped = Math.min(1, localT)
          const easedPos = easeOutExpo(clamped)
          const easedSpin = easeInOutCubic(clamped)

          // Helical 3D spiral: sweeps around full cylinder circumference while rising to target tier!
          const curAngle = c.endAngle - (1 - easedSpin) * Math.PI * 2 * c.spiralTurns * c.spiralDir
          const curRadius = easedPos * c.endRadiusX
          const baseY = c.originY + (c.endY - c.originY) * easedPos
          const x = c.originX + (cx - c.originX) * easedPos + Math.sin(curAngle) * curRadius
          const y = baseY - Math.cos(curAngle) * (curRadius * 0.16)

          if (localT <= 1.02) {
            c.trail.push({ x, y })
            if (c.trail.length > 42) c.trail.shift()

            // Dense sparkling stardust wake shedding off every streaking comet!
            if (localT > 0.04 && localT < 0.94 && Math.random() < 0.62 && wakeSparks.length < 520) {
              wakeSparks.push({
                x: x + (Math.random() - 0.5) * 14,
                y: y + (Math.random() - 0.5) * 14,
                vx: (Math.random() - 0.5) * 2.1,
                vy: (Math.random() - 0.5) * 2.1 - 0.45,
                life: 0,
                maxLife: 28 + Math.random() * 32,
                size: 1.6 + Math.random() * 3.8,
                color: Math.random() < 0.45 ? c.color : c.secondaryColor,
                isStar: Math.random() < 0.45,
              })
            }
          } else {
            if (!c.landed) {
              c.landed = true
              for (let k = 0; k < 6; k++) {
                const ang = (k / 6) * Math.PI * 2 + Math.random() * 0.5
                wakeSparks.push({
                  x,
                  y,
                  vx: Math.cos(ang) * (2.2 + Math.random() * 3.2),
                  vy: Math.sin(ang) * (2.2 + Math.random() * 3.2),
                  life: 0,
                  maxLife: 26 + Math.random() * 18,
                  size: 3.0 + Math.random() * 3.4,
                  color: k % 2 === 0 ? '#FFF9E2' : c.color,
                  isStar: true,
                })
              }
            }
            if (c.trail.length > 0) {
              c.trail.shift()
              if (c.trail.length > 0) c.trail.shift()
            }
          }

          const tailFade = localT > 1 ? Math.max(0, 1 - (localT - 1) * 1.9) : 1
          renderTripleRibbon(c.trail, c.color, c.secondaryColor, tailFade, 1)

          if (localT <= 1.05 && c.trail.length > 0) {
            const head = c.trail[c.trail.length - 1]
            const headAlpha = Math.max(0, 1 - Math.max(0, localT - 0.84) * 5.2)
            ctx.globalAlpha = headAlpha * (isGallery ? 0.8 : 1)
            ctx.fillStyle = '#FFFFFF'
            drawStar(head.x, head.y, 6.2)
          }
        }
      }

      // 3. Persistent Ambient Counter-Rotating Orbit Streamers (keeps 3D cylinder blazing after launch!)
      const ambientFade = Math.min(1, Math.max(0, (elapsed - 1250) / 900))
      if (ambientFade > 0.01) {
        for (const st of orbitStreamers) {
          if (autoSpinRef.current || Math.abs(velUserRef.current) > 0.01) {
            st.angle += st.speed + velUserRef.current * (st.speed < 0 ? 0.014 : -0.009)
          }
          const sx = cx + Math.sin(st.angle) * st.radiusX
          const sy = st.tierY - Math.cos(st.angle) * st.radiusY
          st.trail.push({ x: sx, y: sy })
          if (st.trail.length > 34) st.trail.shift()

          // Subtle front/back depth dimming as streamer orbits behind the cylinder
          const depthFactor = 0.45 + 0.55 * (0.5 + 0.5 * Math.cos(st.angle))
          renderTripleRibbon(
            st.trail,
            st.color,
            st.secondaryColor,
            ambientFade * depthFactor * (isGallery ? 0.48 : 0.72),
            0.72,
          )
          if (st.trail.length > 0 && Math.random() < 0.22 && wakeSparks.length < 420) {
            wakeSparks.push({
              x: sx + (Math.random() - 0.5) * 6,
              y: sy + (Math.random() - 0.5) * 6,
              vx: (Math.random() - 0.5) * 0.7,
              vy: -0.35 - Math.random() * 0.5,
              life: 0,
              maxLife: 24 + Math.random() * 20,
              size: 1.4 + Math.random() * 2.2,
              color: st.secondaryColor,
              isStar: true,
            })
          }
          ctx.globalAlpha = ambientFade * depthFactor * (isGallery ? 0.55 : 0.92)
          ctx.fillStyle = '#FFFDF5'
          drawStar(sx, sy, 4.2)
        }
      }

      // 4. Render All Shedding Stardust Wake Sparks & Landing Starbursts
      for (let i = wakeSparks.length - 1; i >= 0; i--) {
        const sp = wakeSparks[i]
        sp.life += 1
        if (sp.life >= sp.maxLife) {
          wakeSparks.splice(i, 1)
          continue
        }
        sp.x += sp.vx
        sp.y += sp.vy
        sp.vx *= 0.955
        sp.vy *= 0.955
        const fade = 1 - sp.life / sp.maxLife
        ctx.globalAlpha = fade * (isGallery ? 0.65 : 0.98)
        ctx.fillStyle = sp.color
        if (sp.isStar) {
          drawStar(sp.x, sp.y, sp.size * (0.45 + fade * 0.75))
        } else {
          ctx.beginPath()
          ctx.arc(sp.x, sp.y, sp.size * fade, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // 5. Triple Grand 3D Perspective Shockwave Rings as Wall Completes (1350..2650ms)
      if (elapsed > 1320 && elapsed < 2680) {
        const waves = [
          { start: 1320, dur: 1120, color: '#FFE79A', w: 4.0 },
          { start: 1480, dur: 1080, color: '#5EF2FF', w: 3.2 },
          { start: 1640, dur: 1000, color: '#D98CFF', w: 2.6 },
        ]
        for (const wv of waves) {
          if (elapsed < wv.start) continue
          const p = Math.min(1, (elapsed - wv.start) / wv.dur)
          const r = 60 + easeOutExpo(p) * Math.max(cw, ch) * 0.54
          ctx.globalAlpha = (1 - p) * (isGallery ? 0.45 : 0.85)
          ctx.strokeStyle = wv.color
          ctx.lineWidth = wv.w * (1 - p) + 0.6
          ctx.beginPath()
          ctx.ellipse(cx, cy, r, r * 0.34, 0, 0, Math.PI * 2)
          ctx.stroke()
        }
      }

      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      rafId = window.requestAnimationFrame(drawFrame)
    }

    rafId = window.requestAnimationFrame(drawFrame)
    return () => {
      window.clearTimeout(settleTimer)
      window.cancelAnimationFrame(rafId)
    }
  }, [entries, launchKey, isGallery, isMultiTier])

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
      const launchDelay = Math.min(580, entry.globalIdx * 11)

      // During initial slipcase fly-out frame, cards start clustered at bottom slipcase portal and spiral out!
      const transformStr = assembling
        ? `rotateY(${(entry.angleDeg - 75).toFixed(1)}deg) translate3d(0, 390px, 40px) rotateX(48deg) scale(0.16)`
        : `rotateY(${entry.angleDeg.toFixed(2)}deg) translate3d(0, ${entry.yOffset}px, ${entry.radius + popZ}px) scale(${isHovered ? 1.13 : 1})`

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
            opacity: assembling ? 0.12 : 1,
            transition: assembling
              ? 'none'
              : `transform 980ms cubic-bezier(0.16, 1, 0.3, 1) ${launchDelay}ms, opacity 540ms ease ${launchDelay}ms, box-shadow 260ms ease`,
            borderColor: isHovered ? '#FFF2C2' : isGallery ? 'rgba(20,19,18,0.82)' : `${entry.item.ambientHex}88`,
            boxShadow: isHovered
              ? isGallery
                ? `0 22px 36px rgba(18,16,14,0.34), 0 0 0 2px ${entry.item.ambientHex}`
                : `0 24px 44px rgba(0,0,0,0.88), 0 0 28px ${entry.item.ambientHex}aa, 0 0 0 1.5px #FFF0B8`
              : isGallery
                ? '0 12px 24px rgba(18,16,14,0.18)'
                : `0 16px 32px rgba(0,0,0,0.72), 0 0 12px ${entry.item.ambientHex}28`,
          }}
          className={`absolute top-0 left-0 overflow-hidden rounded-[12px] border text-left focus:outline-none ${
            isGallery ? 'bg-[#141312]' : 'bg-[#16120E]'
          }`}
          title={`${entry.item.title} · ${entry.deck.titleZh}`}
        >
          <img
            src={entry.item.thumbUrl}
            alt={entry.item.title}
            loading="lazy"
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
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedDeckId(null)}
            className={`rounded-full border px-3 py-1 text-[11.5px] transition ${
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
                className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] transition ${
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
        className={`relative h-[68vh] min-h-[560px] w-full overflow-hidden rounded-[24px] border select-none touch-none ${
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
          {/* Horizontal Prismatic Celestial Astrolabe Floor Inside the Cylinder */}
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
            />
          </div>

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
              className={`rounded-full border px-3.5 py-1.5 text-[11.5px] backdrop-blur-md ${
                isGallery
                  ? 'border-[#141312]/14 bg-white/88 text-[#141312]/72'
                  : 'border-white/12 bg-black/55 text-[#E7DAC6]/72'
              }`}
            >
              上顺 / 中逆 / 下顺三层交错旋转 · 左右拖拽或滚轮加速 · 点击直达灯箱
            </div>
          )}
        </div>

        {/* Bottom-Right Orbit Controls */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className={`absolute right-5 bottom-5 z-30 flex items-center gap-1 rounded-full border p-1 backdrop-blur-xl ${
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
