function rgbToHex(r: number, g: number, b: number): string {
  const h = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')
  return `#${h(r)}${h(g)}${h(b)}`.toUpperCase()
}

/**
 * Extracts an authentic 5-color swatch palette + vibrant mid-tone ambient glow color
 * and true pixel dimensions from any user-uploaded Image File/Blob using an offscreen Canvas.
 */
export async function analyzeImageBlob(blob: Blob): Promise<{
  width: number
  height: number
  palette: string[]
  ambientHex: string
}> {
  const url = URL.createObjectURL(blob)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = reject
      el.src = url
    })

    const width = img.naturalWidth || 1200
    const height = img.naturalHeight || 1600

    const canvas = document.createElement('canvas')
    const s = 64
    canvas.width = s
    canvas.height = s
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(img, 0, 0, s, s)
    const data = ctx.getImageData(0, 0, s, s).data

    // Bucket quantize pixels (32-step grid per channel)
    const buckets = new Map<string, { r: number; g: number; b: number; count: number }>()
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const key = `${r >> 5}-${g >> 5}-${b >> 5}`
      const cur = buckets.get(key)
      if (cur) {
        cur.r += r
        cur.g += g
        cur.b += b
        cur.count += 1
      } else {
        buckets.set(key, { r, g, b, count: 1 })
      }
    }

    const sorted = [...buckets.values()]
      .sort((a, b) => b.count - a.count)
      .map((b) => [b.r / b.count, b.g / b.count, b.b / b.count] as [number, number, number])

    const picked: Array<[number, number, number]> = []
    for (const c of sorted) {
      if (
        picked.every(
          (p) => Math.abs(p[0] - c[0]) + Math.abs(p[1] - c[1]) + Math.abs(p[2] - c[2]) > 55,
        )
      ) {
        picked.push(c)
      }
      if (picked.length >= 5) break
    }
    while (picked.length < 5) {
      picked.push([140, 128, 112])
    }

    let best = picked[0]
    let bestScore = -1
    for (const c of picked) {
      const mx = Math.max(c[0], c[1], c[2])
      const mn = Math.min(c[0], c[1], c[2])
      const sat = (mx - mn) / Math.max(1, mx)
      const lum = (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255
      const score = sat * 1.45 + Math.max(0.05, 1 - Math.abs(lum - 0.54) * 1.4)
      if (score > bestScore) {
        bestScore = score
        best = c
      }
    }

    return {
      width,
      height,
      palette: picked.map((c) => rgbToHex(c[0], c[1], c[2])),
      ambientHex: rgbToHex(best[0], best[1], best[2]),
    }
  } finally {
    URL.revokeObjectURL(url)
  }
}

/**
 * Extracts a crisp first-frame poster JPEG Blob + dimensions from an uploaded MP4/WebM video.
 */
export async function extractVideoPoster(videoBlob: Blob): Promise<{
  posterBlob: Blob
  width: number
  height: number
}> {
  const url = URL.createObjectURL(videoBlob)
  try {
    const video = document.createElement('video')
    video.muted = true
    video.playsInline = true
    video.preload = 'auto'
    video.src = url

    await new Promise<void>((resolve, reject) => {
      video.onloadeddata = () => resolve()
      video.onerror = () => reject(new Error('Video decode failed'))
    })

    const w = video.videoWidth || 960
    const h = video.videoHeight || 1280
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(video, 0, 0, w, h)

    const posterBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Poster capture failed'))),
        'image/webp',
        0.88,
      )
    })

    return { posterBlob, width: w, height: h }
  } finally {
    URL.revokeObjectURL(url)
  }
}
