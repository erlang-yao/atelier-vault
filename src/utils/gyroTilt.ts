/**
 * Cross-platform Mobile Gyroscope 3D Tilt helper:
 * - Supports Android Chrome (immediate deviceorientation stream)
 * - Supports iOS 13+ Safari (explicit DeviceOrientationEvent.requestPermission() on user gesture)
 * - Auto-calibrates neutral holding angle (typical 40-50 deg pitch) with gentle drift recentering
 */

export type GyroStatus = 'unsupported' | 'prompt' | 'active' | 'denied'

interface DeviceOrientationEventiOS extends DeviceOrientationEvent {
  requestPermission?: () => Promise<'granted' | 'denied'>
}

function getOrientationCtor(): (typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>
}) | null {
  if (typeof window === 'undefined' || typeof DeviceOrientationEvent === 'undefined') return null
  return DeviceOrientationEvent as typeof DeviceOrientationEvent & {
    requestPermission?: () => Promise<'granted' | 'denied'>
  }
}

export function isTouchCapableDevice(): boolean {
  if (typeof window === 'undefined') return false
  return (
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    window.matchMedia?.('(pointer: coarse)').matches === true
  )
}

export function requiresIosGyroPermission(): boolean {
  const ctor = getOrientationCtor()
  return Boolean(ctor && typeof ctor.requestPermission === 'function')
}

let cachedGyroPermission: 'unknown' | 'granted' | 'denied' = 'unknown'

export function getInitialGyroStatus(): GyroStatus {
  if (typeof window === 'undefined' || typeof DeviceOrientationEvent === 'undefined') {
    return 'unsupported'
  }
  if (cachedGyroPermission === 'granted') return 'active'
  if (cachedGyroPermission === 'denied') return 'denied'
  if (requiresIosGyroPermission()) return 'prompt'
  return 'active'
}

export async function requestGyroPermission(): Promise<GyroStatus> {
  const ctor = getOrientationCtor()
  if (!ctor) return 'unsupported'
  if (typeof ctor.requestPermission !== 'function') {
    cachedGyroPermission = 'granted'
    return 'active'
  }
  try {
    const res = await ctor.requestPermission()
    if (res === 'granted') {
      cachedGyroPermission = 'granted'
      return 'active'
    }
    cachedGyroPermission = 'denied'
    return 'denied'
  } catch {
    cachedGyroPermission = 'denied'
    return 'denied'
  }
}

export type GyroSampleHandler = (tilt: {
  rx: number
  ry: number
  mx: number
  my: number
  intensity: number
}) => void

/**
 * Subscribe to smoothed relative gyroscope tilt around the user's natural holding posture.
 * Returns { cleanup, recenter }.
 */
export function subscribeSmoothedGyro(onSample: GyroSampleHandler): {
  cleanup: () => void
  recenter: () => void
} {
  let baseBeta: number | null = null
  let baseGamma: number | null = null
  let targetRx = 0
  let targetRy = 0
  let currRx = 0
  let currRy = 0
  let rafId: number | null = null
  let hasReceivedData = false

  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

  const tick = () => {
    if (hasReceivedData) {
      currRx += (targetRx - currRx) * 0.16
      currRy += (targetRy - currRy) * 0.16

      const nx = clamp(0.5 + currRy / 32, 0.06, 0.94)
      const ny = clamp(0.5 - currRx / 28, 0.06, 0.94)
      const mag = Math.min(1, Math.hypot(currRx / 14, currRy / 16))
      const intensity = 0.24 + mag * 0.74

      onSample({
        rx: currRx,
        ry: currRy,
        mx: nx * 100,
        my: ny * 100,
        intensity,
      })
    }
    rafId = window.requestAnimationFrame(tick)
  }

  const onOrientation = (e: DeviceOrientationEvent) => {
    if (e.beta === null || e.gamma === null) return
    const beta = e.beta
    const gamma = e.gamma

    if (baseBeta === null || baseGamma === null) {
      baseBeta = beta
      baseGamma = gamma
    } else {
      // Very gentle drift recentering so changing sitting posture stays comfortable
      baseBeta += (beta - baseBeta) * 0.004
      baseGamma += (gamma - baseGamma) * 0.004
    }

    const dBeta = clamp(beta - baseBeta, -28, 28)
    const dGamma = clamp(gamma - baseGamma, -28, 28)

    // Map wrist tilt into crisp tactile 3D tarot card angles
    targetRx = clamp(-dBeta * 0.58, -15, 15)
    targetRy = clamp(dGamma * 0.68, -17, 17)
    hasReceivedData = true
  }

  window.addEventListener('deviceorientation', onOrientation, true)
  rafId = window.requestAnimationFrame(tick)

  return {
    recenter: () => {
      baseBeta = null
      baseGamma = null
    },
    cleanup: () => {
      window.removeEventListener('deviceorientation', onOrientation, true)
      if (rafId !== null) window.cancelAnimationFrame(rafId)
    },
  }
}

export type { DeviceOrientationEventiOS }
