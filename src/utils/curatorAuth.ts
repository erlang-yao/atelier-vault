const CURATOR_SALT = 'atelier-vault::curator::v1::'
const CURATOR_SHA256 =
  '2bd37875f4d1cbab9c4a58a51cd2b4eb2ec533b6fe07c5b6621dda705c4fe0d1'

const SESSION_KEY = 'atelier_vault_curator_session_v1'
const PERSIST_KEY = 'atelier_vault_curator_remember_v1'

/**
 * Pure-JS SHA-256 fallback for non-HTTPS LAN previews where crypto.subtle is unavailable.
 */
function sha256Fallback(ascii: string): string {
  const rightRotate = (value: number, amount: number) =>
    (value >>> amount) | (value << (32 - amount))
  const mathPow = Math.pow
  const maxWord = mathPow(2, 32)
  let result = ''
  const words: number[] = []
  const asciiBitLength = ascii.length * 8

  const hash: number[] = []
  const k: number[] = []
  let primeCounter = 0
  const isComposite: Record<number, number> = {}
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0
      k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0
    }
  }

  ascii += '\x80'
  while ((ascii.length % 64) - 56) ascii += '\x00'
  for (let i = 0; i < ascii.length; i++) {
    const j = ascii.charCodeAt(i)
    words[i >> 2] |= j << (((3 - i) % 4) * 8)
  }
  words[words.length] = (asciiBitLength / maxWord) | 0
  words[words.length] = asciiBitLength

  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16))
    const oldHash = hash.slice(0)
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15]
      const w2 = w[i - 2]
      const a = hash[0]
      const e = hash[4]
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0)
      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]))
      hash.unshift((temp1 + temp2) | 0)
      hash[4] = (hash[4] + temp1) | 0
      hash.pop()
    }
    for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0
  }

  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255
      result += (b < 16 ? '0' : '') + b.toString(16)
    }
  }
  return result
}

export async function verifyCuratorPin(pin: string): Promise<boolean> {
  const input = `${CURATOR_SALT}${pin.trim()}`
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
      const hex = Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
      return hex === CURATOR_SHA256
    }
  } catch {
    // Fall through to synchronous SHA-256
  }
  return sha256Fallback(input) === CURATOR_SHA256
}

export function loadCuratorUnlocked(): boolean {
  try {
    if (sessionStorage.getItem(SESSION_KEY) === '1') return true
    if (localStorage.getItem(PERSIST_KEY) === '1') return true
  } catch {
    // ignore storage errors
  }
  return false
}

export function persistCuratorUnlocked(rememberDevice: boolean): void {
  try {
    sessionStorage.setItem(SESSION_KEY, '1')
    if (rememberDevice) {
      localStorage.setItem(PERSIST_KEY, '1')
    } else {
      localStorage.removeItem(PERSIST_KEY)
    }
  } catch {
    // ignore storage errors
  }
}

export function clearCuratorUnlocked(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY)
    localStorage.removeItem(PERSIST_KEY)
  } catch {
    // ignore storage errors
  }
}
