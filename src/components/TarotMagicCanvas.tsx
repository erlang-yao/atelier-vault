import { useEffect, useRef } from 'react'
import type { VaultTheme } from '../types/vault'

interface TarotMagicCanvasProps {
  accentHex: string
  ambientHex: string
  palette?: string[]
  summonKey: string
  theme: VaultTheme
  liteMode?: boolean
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
  kind: 'spark' | 'bokeh' | 'diamond'
}

/**
 * 60fps High-Luminance Prismatic Tarot VFX Engine ("光污染拉满版"):
 * - Rotating volumetric god-ray light fans + cinema anamorphic horizontal lens flare
 * - 4 counter-swirling neon plasma energy ribbons with white-hot incandescent cores
 * - 105 luminous bokeh light orbs, rising embers, and twinkling 4-point diamond flares
 * - 84-spark radial prismatic summoning explosion + twin light shockwaves on every card change
 */
export function TarotMagicCanvas({
  accentHex,
  ambientHex,
  palette,
  summonKey,
  theme,
  liteMode = false,
}: TarotMagicCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const burstsRef = useRef<BurstSpark[]>([])
  const pillarAlphaRef = useRef(0)
  const flarePulseRef = useRef(0)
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

  // Explosive 84-spark summoning burst + intense anamorphic lens flare on card/array change
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const cx = rect.width * 0.5
    const cy = rect.height * 0.43
    const burstColors =
      palette && palette.length > 0
        ? [ambientHex, ...palette, '#FFF9DE', '#7DF4FF', '#FF98D4']
        : [ambientHex, accentHex, '#7DF3FF', '#D68CFF', '#FFF4C8', '#FF94C8']

    const sparkCount = liteMode ? 32 : 84
    const nextSparks: BurstSpark[] = []
    for (let i = 0; i < sparkCount; i++) {
      const ang = (i / sparkCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.2
      const spd = 2.6 + Math.random() * 8.6
      nextSparks.push({
        x: cx + Math.cos(ang) * (16 + Math.random() * 34),
        y: cy + Math.sin(ang) * (16 + Math.random() * 34),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.8,
        life: 0,
        maxLife: 34 + Math.random() * 36,
        size: 2.2 + Math.random() * 4.8,
        color: burstColors[i % burstColors.length],
        isDiamond: i % 2 === 0,
      })
    }
    burstsRef.current = [...burstsRef.current.slice(liteMode ? -20 : -60), ...nextSparks]
    pillarAlphaRef.current = 1.25
    flarePulseRef.current = 1
  }, [summonKey, accentHex, ambientHex, palette, liteMode])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const isGallery = theme === 'gallery'
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let cw = 900
    let ch = 600
    let dpr = liteMode ? 1 : Math.min(2, window.devicePixelRatio || 1)

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      cw = Math.max(320, rect.width)
      ch = Math.max(320, rect.height)
      dpr = liteMode ? 1 : Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(cw * dpr)
      canvas.height = Math.round(ch * dpr)
    }
    resize()
    window.addEventListener('resize', resize)

    // Fewer motes on mobile lite mode for rock-solid frame pacing
    const moteCount = liteMode ? 40 : 105
    const motes: AmbientMote[] = Array.from({ length: moteCount }, (_, i) => ({
      x: Math.random() * cw,
      y: Math.random() * ch,
      vy: -(0.22 + Math.random() * 0.85),
      vx: (Math.random() - 0.5) * 0.45,
      size: i % 7 === 0 ? 10 + Math.random() * 18 : 1.4 + Math.random() * 3.6,
      phase: (i / moteCount) * Math.PI * 2,
      colorIdx: i % 5,
      kind: i % 7 === 0 ? 'bokeh' : i % 3 === 0 ? 'diamond' : 'spark',
    }))

    let rafId = 0
    let lastDraw = 0
    const startTime = performance.now()
    const frameInterval = liteMode ? 33 : 0

    const drawDiamond = (x: number, y: number, r: number) => {
      ctx.beginPath()
      ctx.moveTo(x, y - r * 1.65)
      ctx.quadraticCurveTo(x, y, x + r * 1.65, y)
      ctx.quadraticCurveTo(x, y, x, y + r * 1.65)
      ctx.quadraticCurveTo(x, y, x - r * 1.65, y)
      ctx.quadraticCurveTo(x, y, x, y - r * 1.65)
      ctx.fill()
    }

    const frame = (now: number) => {
      if (frameInterval > 0 && now - lastDraw < frameInterval) {
        rafId = window.requestAnimationFrame(frame)
        return
      }
      lastDraw = now
      const t = (now - startTime) * 0.001
      const { accent, ambient, swatches } = colorsRef.current
      const activePalette = [
        ambient,
        swatches[0] || accent,
        swatches[1] || '#7DF3FF',
        swatches[2] || '#D68CFF',
        '#FFF5CC',
      ]

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, cw, ch)
      ctx.globalCompositeOperation = isGallery ? 'source-over' : 'lighter'

      const cx = cw * 0.5
      const cy = ch * 0.43

      // 1. Rotating Volumetric God-Ray Beams Sweeping Behind the Magic Array
      const rayCount = liteMode ? 8 : 14
      const rayRadius = Math.max(cw, ch) * 0.62
      for (let i = 0; i < rayCount; i++) {
        const ang = (i / rayCount) * Math.PI * 2 + t * (i % 2 === 0 ? 0.12 : -0.09)
        const halfSpread = 0.048 + 0.025 * Math.sin(t * 1.6 + i)
        const rayGrad = ctx.createRadialGradient(cx, cy, 24, cx, cy, rayRadius)
        const col = activePalette[i % 4]
        rayGrad.addColorStop(0, col)
        rayGrad.addColorStop(0.45, col)
        rayGrad.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.globalAlpha = (isGallery ? 0.05 : 0.11 + 0.05 * Math.sin(t * 2.1 + i * 1.3))
        ctx.fillStyle = rayGrad
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.arc(cx, cy, rayRadius, ang - halfSpread, ang + halfSpread)
        ctx.closePath()
        ctx.fill()
      }

      // 2. Cinema Anamorphic Horizontal Lens Flare Streak + Vertical Summoning Light Pillar
      pillarAlphaRef.current = Math.max(0.32, pillarAlphaRef.current * 0.945)
      flarePulseRef.current = Math.max(0.42, flarePulseRef.current * 0.94)

      const pGrad = ctx.createLinearGradient(cx - 230, cy, cx + 230, cy)
      pGrad.addColorStop(0, 'rgba(0,0,0,0)')
      pGrad.addColorStop(0.26, ambient)
      pGrad.addColorStop(0.5, '#FFF8DF')
      pGrad.addColorStop(0.74, activePalette[2])
      pGrad.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.globalAlpha = pillarAlphaRef.current * (isGallery ? 0.14 : 0.28)
      ctx.fillStyle = pGrad
      ctx.fillRect(cx - 230, 0, 460, ch)

      // Horizontal Anamorphic Cinema Flare across the stage
      const flareW = Math.min(cw * 0.92, 980)
      const hFlare = ctx.createLinearGradient(cx - flareW * 0.5, cy, cx + flareW * 0.5, cy)
      hFlare.addColorStop(0, 'rgba(0,0,0,0)')
      hFlare.addColorStop(0.24, ambient)
      hFlare.addColorStop(0.45, '#FFF9E2')
      hFlare.addColorStop(0.5, '#FFFFFF')
      hFlare.addColorStop(0.55, '#FFF9E2')
      hFlare.addColorStop(0.76, activePalette[3])
      hFlare.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.globalAlpha = flarePulseRef.current * (isGallery ? 0.2 : 0.52)
      ctx.fillStyle = hFlare
      ctx.fillRect(cx - flareW * 0.5, cy - 2.5, flareW, 5)
      ctx.globalAlpha = flarePulseRef.current * (isGallery ? 0.1 : 0.24)
      ctx.fillRect(cx - flareW * 0.42, cy - 16, flareW * 0.84, 32)

      // 3. Counter-Swirling Neon Plasma Ribbons Orbiting the Hero Card
      const ribbonCount = liteMode ? 2 : 4
      const segs = liteMode ? 18 : 36
      for (let ribbon = 0; ribbon < ribbonCount; ribbon++) {
        const dir = ribbon % 2 === 0 ? 1 : -1
        const rx = [258, 308, 224, 344][ribbon]
        const ry = [122, 162, 102, 192][ribbon]
        const tilt = [-0.36, 0.38, 0.12, -0.18][ribbon]
        const speed = [1.05, 0.78, 1.24, 0.62][ribbon]
        const headAngle = t * speed * dir + ribbon * 1.65
        const ribbonColor = activePalette[ribbon % activePalette.length]

        for (let s = 1; s <= segs; s++) {
          const frac = s / segs
          const a0 = headAngle - (1 - (s - 1) / segs) * 2.6 * dir
          const a1 = headAngle - (1 - frac) * 2.6 * dir

          const lx0 = Math.cos(a0) * rx
          const ly0 = Math.sin(a0) * ry
          const x0 = cx + lx0 * Math.cos(tilt) - ly0 * Math.sin(tilt)
          const y0 = cy + lx0 * Math.sin(tilt) + ly0 * Math.cos(tilt)

          const lx1 = Math.cos(a1) * rx
          const ly1 = Math.sin(a1) * ry
          const x1 = cx + lx1 * Math.cos(tilt) - ly1 * Math.sin(tilt)
          const y1 = cy + lx1 * Math.sin(tilt) + ly1 * Math.cos(tilt)

          ctx.lineCap = 'round'
          // Wide plasma halo
          ctx.strokeStyle = ribbonColor
          ctx.globalAlpha = frac * frac * (isGallery ? 0.18 : 0.38)
          ctx.lineWidth = 4 + frac * 16
          ctx.beginPath()
          ctx.moveTo(x0, y0)
          ctx.lineTo(x1, y1)
          ctx.stroke()

          // Vivid mid neon ribbon
          ctx.strokeStyle = ribbonColor
          ctx.globalAlpha = frac * frac * (isGallery ? 0.38 : 0.82)
          ctx.lineWidth = 1.6 + frac * 5.2
          ctx.beginPath()
          ctx.moveTo(x0, y0)
          ctx.lineTo(x1, y1)
          ctx.stroke()

          // White-hot core
          ctx.strokeStyle = '#FFFDF5'
          ctx.globalAlpha = frac * frac * (isGallery ? 0.3 : 0.94)
          ctx.lineWidth = 0.8 + frac * 2.2
          ctx.beginPath()
          ctx.moveTo(x0, y0)
          ctx.lineTo(x1, y1)
          ctx.stroke()
        }

        // Starburst comet head on each orbital ribbon!
        const lxh = Math.cos(headAngle) * rx
        const lyh = Math.sin(headAngle) * ry
        const hx = cx + lxh * Math.cos(tilt) - lyh * Math.sin(tilt)
        const hy = cy + lxh * Math.sin(tilt) + lyh * Math.cos(tilt)
        ctx.globalAlpha = isGallery ? 0.65 : 0.96
        ctx.fillStyle = '#FFFDF2'
        drawDiamond(hx, hy, 5.5)
      }

      // 4. 105 Floating Bokeh Orbs, Rising Embers & Diamond Sparkles
      for (const m of motes) {
        m.y += m.vy
        m.x += m.vx + Math.sin(t * 1.5 + m.phase) * 0.25
        if (m.y < -28) {
          m.y = ch + 28
          m.x = cx + (Math.random() - 0.5) * Math.min(cw, 980)
        }
        const twinkle = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 3.4 + m.phase))
        const col = activePalette[m.colorIdx]
        if (m.kind === 'bokeh') {
          const bGrad = ctx.createRadialGradient(m.x, m.y, 1, m.x, m.y, m.size)
          bGrad.addColorStop(0, '#FFFDF5')
          bGrad.addColorStop(0.35, col)
          bGrad.addColorStop(1, 'rgba(0,0,0,0)')
          ctx.globalAlpha = twinkle * (isGallery ? 0.16 : 0.34)
          ctx.fillStyle = bGrad
          ctx.beginPath()
          ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2)
          ctx.fill()
        } else if (m.kind === 'diamond') {
          ctx.globalAlpha = twinkle * (isGallery ? 0.52 : 0.92)
          ctx.fillStyle = col
          drawDiamond(m.x, m.y, m.size)
        } else {
          ctx.globalAlpha = twinkle * (isGallery ? 0.48 : 0.88)
          ctx.fillStyle = col
          ctx.beginPath()
          ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // 5. Explosive 84-Spark Summoning Burst
      const alive: BurstSpark[] = []
      for (const sp of burstsRef.current) {
        sp.life += 1
        if (sp.life >= sp.maxLife) continue
        sp.x += sp.vx
        sp.y += sp.vy
        sp.vx *= 0.952
        sp.vy *= 0.952
        const fade = 1 - sp.life / sp.maxLife
        ctx.globalAlpha = fade * (isGallery ? 0.68 : 0.98)
        ctx.fillStyle = sp.color
        if (sp.isDiamond) {
          drawDiamond(sp.x, sp.y, sp.size * (0.5 + fade * 0.85))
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
  }, [theme, liteMode])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  )
}
