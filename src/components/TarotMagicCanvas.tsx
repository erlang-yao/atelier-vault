import { useEffect, useRef } from 'react'
import type { VaultTheme } from '../types/vault'

interface TarotMagicCanvasProps {
  accentHex: string
  ambientHex: string
  palette?: string[]
  summonKey: string
  theme: VaultTheme
}

interface BurstSpark {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  color: string
  isDiamond: boolean
}

interface AmbientMote {
  x: number
  y: number
  vy: number
  vx: number
  size: number
  phase: number
  colorIdx: number
}

/**
 * 60fps Prismatic Tarot Magic Canvas:
 * - Twin counter-swirling aurora light ribbons orbiting around the summoned card
 * - Rising luminous stardust & twinkling 4-point diamond flares
 * - Radiant 46-particle summoning burst + vertical light pillar on every card change
 */
export function TarotMagicCanvas({
  accentHex,
  ambientHex,
  palette,
  summonKey,
  theme,
}: TarotMagicCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const burstsRef = useRef<BurstSpark[]>([])
  const pillarAlphaRef = useRef(0)
  const colorsRef = useRef({
    accent: accentHex,
    ambient: ambientHex,
    swatches: palette && palette.length > 0 ? palette : [ambientHex, accentHex, '#7DF3FF', '#D68CFF'],
  })

  useEffect(() => {
    colorsRef.current = {
      accent: accentHex,
      ambient: ambientHex,
      swatches:
        palette && palette.length > 0
          ? [...palette, '#FFF4C8', ambientHex]
          : [ambientHex, accentHex, '#7DF3FF', '#D68CFF', '#FFF4C8'],
    }
  }, [accentHex, ambientHex, palette])

  // Trigger radial prismatic spark burst + vertical beam pulse whenever summonKey changes
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const cx = rect.width * 0.5
    const cy = rect.height * 0.44
    const burstColors =
      palette && palette.length > 0
        ? [ambientHex, ...palette, '#FFF6D4', accentHex]
        : [ambientHex, accentHex, '#7DF3FF', '#D68CFF', '#FFF4C8', '#FF94C8']

    const nextSparks: BurstSpark[] = []
    for (let i = 0; i < 56; i++) {
      const ang = (i / 56) * Math.PI * 2 + (Math.random() - 0.5) * 0.22
      const spd = 2.8 + Math.random() * 6.4
      nextSparks.push({
        x: cx + Math.cos(ang) * (20 + Math.random() * 30),
        y: cy + Math.sin(ang) * (20 + Math.random() * 30),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.9,
        life: 0,
        maxLife: 36 + Math.random() * 36,
        size: 2.2 + Math.random() * 4.8,
        color: burstColors[i % burstColors.length],
        isDiamond: i % 2 === 0,
      })
    }
    burstsRef.current = [...burstsRef.current.slice(-40), ...nextSparks]
    pillarAlphaRef.current = 1
  }, [summonKey, accentHex, ambientHex, palette])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const isGallery = theme === 'gallery'
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let cw = 800
    let ch = 500
    let dpr = Math.min(2, window.devicePixelRatio || 1)

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      cw = Math.max(320, rect.width)
      ch = Math.max(320, rect.height)
      dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(cw * dpr)
      canvas.height = Math.round(ch * dpr)
    }
    resize()
    window.addEventListener('resize', resize)

    // Seed continuous rising stardust motes
    const motes: AmbientMote[] = Array.from({ length: 44 }, (_, i) => ({
      x: Math.random() * cw,
      y: Math.random() * ch,
      vy: -(0.28 + Math.random() * 0.65),
      vx: (Math.random() - 0.5) * 0.28,
      size: 1.2 + Math.random() * 2.8,
      phase: (i / 44) * Math.PI * 2,
      colorIdx: i % 4,
    }))

    let rafId = 0
    const startTime = performance.now()

    const drawDiamond = (x: number, y: number, r: number) => {
      ctx.beginPath()
      ctx.moveTo(x, y - r * 1.45)
      ctx.quadraticCurveTo(x, y, x + r * 1.45, y)
      ctx.quadraticCurveTo(x, y, x, y + r * 1.45)
      ctx.quadraticCurveTo(x, y, x - r * 1.45, y)
      ctx.quadraticCurveTo(x, y, x, y - r * 1.45)
      ctx.fill()
    }

    const frame = (now: number) => {
      const t = (now - startTime) * 0.001
      const { accent, ambient, swatches } = colorsRef.current
      const activePalette = [ambient, swatches[0] || accent, swatches[1] || '#7DF3FF', swatches[2] || '#D68CFF']

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, cw, ch)
      ctx.globalCompositeOperation = isGallery ? 'source-over' : 'lighter'

      const cx = cw * 0.5
      const cy = ch * 0.44

      // 1. Vertical Prismatic Summoning Light Pillar (flashes on card change, settles to gentle glow)
      pillarAlphaRef.current = Math.max(0.18, pillarAlphaRef.current * 0.94)
      const pGrad = ctx.createLinearGradient(cx - 170, cy, cx + 170, cy)
      pGrad.addColorStop(0, 'rgba(0,0,0,0)')
      pGrad.addColorStop(0.28, isGallery ? 'rgba(130,170,220,0.06)' : 'rgba(110,225,255,0.12)')
      pGrad.addColorStop(0.5, isGallery ? 'rgba(215,175,110,0.14)' : 'rgba(255,244,205,0.22)')
      pGrad.addColorStop(0.72, isGallery ? 'rgba(180,140,225,0.06)' : 'rgba(210,140,255,0.12)')
      pGrad.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.globalAlpha = pillarAlphaRef.current * (isGallery ? 0.65 : 1)
      ctx.fillStyle = pGrad
      ctx.fillRect(cx - 170, 0, 340, ch)

      // 2. Triple Counter-Swirling Color-Matched Aurora Ribbons Orbiting the Hero Card
      for (let ribbon = 0; ribbon < 3; ribbon++) {
        const dir = ribbon % 2 === 0 ? 1 : -1
        const rx = ribbon === 0 ? 242 : ribbon === 1 ? 286 : 204
        const ry = ribbon === 0 ? 116 : ribbon === 1 ? 148 : 96
        const tilt = ribbon === 0 ? -0.34 : ribbon === 1 ? 0.36 : 0.08
        const headAngle = t * (ribbon === 0 ? 0.96 : ribbon === 1 ? 0.72 : 1.15) * dir + ribbon * 2.1
        const ribbonColor = activePalette[ribbon % activePalette.length]

        const segs = 30
        for (let s = 1; s <= segs; s++) {
          const frac = s / segs
          const a0 = headAngle - (1 - (s - 1) / segs) * 2.25 * dir
          const a1 = headAngle - (1 - frac) * 2.25 * dir

          const lx0 = Math.cos(a0) * rx
          const ly0 = Math.sin(a0) * ry
          const x0 = cx + lx0 * Math.cos(tilt) - ly0 * Math.sin(tilt)
          const y0 = cy + lx0 * Math.sin(tilt) + ly0 * Math.cos(tilt)

          const lx1 = Math.cos(a1) * rx
          const ly1 = Math.sin(a1) * ry
          const x1 = cx + lx1 * Math.cos(tilt) - ly1 * Math.sin(tilt)
          const y1 = cy + lx1 * Math.sin(tilt) + ly1 * Math.cos(tilt)

          // Outer glow ribbon
          ctx.strokeStyle = ribbonColor
          ctx.globalAlpha = frac * frac * (isGallery ? 0.24 : 0.46)
          ctx.lineWidth = 2.4 + frac * 9.5
          ctx.lineCap = 'round'
          ctx.beginPath()
          ctx.moveTo(x0, y0)
          ctx.lineTo(x1, y1)
          ctx.stroke()

          // Incandescent core
          ctx.strokeStyle = '#FFF9E6'
          ctx.globalAlpha = frac * frac * (isGallery ? 0.26 : 0.72)
          ctx.lineWidth = 0.9 + frac * 2.4
          ctx.beginPath()
          ctx.moveTo(x0, y0)
          ctx.lineTo(x1, y1)
          ctx.stroke()
        }
      }

      // 3. Rising Luminous Stardust Motes
      for (const m of motes) {
        m.y += m.vy
        m.x += m.vx + Math.sin(t * 1.4 + m.phase) * 0.18
        if (m.y < -10) {
          m.y = ch + 10
          m.x = cx + (Math.random() - 0.5) * Math.min(cw, 780)
        }
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 3.2 + m.phase))
        ctx.globalAlpha = twinkle * (isGallery ? 0.45 : 0.85)
        ctx.fillStyle = activePalette[m.colorIdx]
        if (m.size > 2.6) {
          drawDiamond(m.x, m.y, m.size)
        } else {
          ctx.beginPath()
          ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // 4. Radial Summoning Burst Sparks
      const alive: BurstSpark[] = []
      for (const sp of burstsRef.current) {
        sp.life += 1
        if (sp.life >= sp.maxLife) continue
        sp.x += sp.vx
        sp.y += sp.vy
        sp.vx *= 0.955
        sp.vy *= 0.955
        const fade = 1 - sp.life / sp.maxLife
        ctx.globalAlpha = fade * (isGallery ? 0.65 : 0.95)
        ctx.fillStyle = sp.color
        if (sp.isDiamond) {
          drawDiamond(sp.x, sp.y, sp.size * (0.5 + fade * 0.7))
        } else {
          ctx.beginPath()
          ctx.arc(sp.x, sp.y, sp.size * fade, 0, Math.PI * 2)
          ctx.fill()
        }
        alive.push(sp)
      }
      burstsRef.current = alive

      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      rafId = window.requestAnimationFrame(frame)
    }

    rafId = window.requestAnimationFrame(frame)
    return () => {
      window.removeEventListener('resize', resize)
      window.cancelAnimationFrame(rafId)
    }
  }, [theme])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  )
}
