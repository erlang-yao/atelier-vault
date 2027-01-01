/**
 * Pure Web Audio API tactile physical foley synthesizer for Atelier Vault.
 * Zero external audio files — synthesizes subtle velvet paper-slide, tarot/vinyl flip,
 * walnut slipcase slide, 180-deg card turn, and blind-box shuffle cascade sounds.
 */

const SOUND_STORAGE_KEY = 'atelier_vault_sound_v1'

class VaultAudioEngine {
  private ctx: AudioContext | null = null
  private noiseBuf: AudioBuffer | null = null
  private enabled = true
  private lastHoverAt = 0

  constructor() {
    try {
      const saved = localStorage.getItem(SOUND_STORAGE_KEY)
      if (saved === 'off') this.enabled = false
    } catch {
      // ignore
    }
  }

  public isEnabled(): boolean {
    return this.enabled
  }

  public setEnabled(next: boolean): void {
    this.enabled = next
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, next ? 'on' : 'off')
    } catch {
      // ignore
    }
    if (next) {
      this.ensureCtx()
      this.playCardBrush(1.15)
    }
  }

  private ensureCtx(): AudioContext | null {
    if (!this.enabled) return null
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!AudioCtx) return null
      this.ctx = new AudioCtx()
      // Create 1.2s soft pink-ish filtered noise buffer for paper & velvet friction
      const len = Math.floor(this.ctx.sampleRate * 1.2)
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate)
      const data = buf.getChannelData(0)
      let b0 = 0
      let b1 = 0
      let b2 = 0
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1
        b0 = 0.99765 * b0 + white * 0.099046
        b1 = 0.963 * b1 + white * 0.2965164
        b2 = 0.57 * b2 + white * 1.0526913
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.16
      }
      this.noiseBuf = buf
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  /**
   * Subtle linen-card brush when hovering one of the 4 peeking covers on the shelf.
   */
  public playCardBrush(pitchMult = 1.0): void {
    const nowMs = performance.now()
    if (nowMs - this.lastHoverAt < 65) return
    this.lastHoverAt = nowMs

    const ctx = this.ensureCtx()
    if (!ctx || !this.noiseBuf || ctx.state !== 'running') return
    const t = ctx.currentTime

    const src = ctx.createBufferSource()
    src.buffer = this.noiseBuf
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(1750 * pitchMult, t)
    filter.frequency.exponentialRampToValueAtTime(2900 * pitchMult, t + 0.065)
    filter.Q.value = 1.8

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.linearRampToValueAtTime(0.09, t + 0.014)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.075)

    src.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    src.start(t, Math.random() * 0.5, 0.09)
  }

  /**
   * Crisp vinyl-crate / tarot card flip sound when scrolling or stepping cards in the 3D tray.
   */
  public playCrateFlip(): void {
    const ctx = this.ensureCtx()
    if (!ctx || !this.noiseBuf || ctx.state !== 'running') return
    const t = ctx.currentTime

    // Paper flick transient
    const src = ctx.createBufferSource()
    src.buffer = this.noiseBuf
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.setValueAtTime(1350, t)
    bp.frequency.exponentialRampToValueAtTime(3400, t + 0.04)
    bp.frequency.exponentialRampToValueAtTime(980, t + 0.095)
    bp.Q.value = 1.4

    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(0.14, t + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11)

    src.connect(bp)
    bp.connect(g)
    g.connect(ctx.destination)
    src.start(t, Math.random() * 0.5, 0.12)

    // Subtle warm woody detent tap
    const osc = ctx.createOscillator()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(240, t)
    osc.frequency.exponentialRampToValueAtTime(92, t + 0.045)
    const og = ctx.createGain()
    og.gain.setValueAtTime(0.055, t)
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.05)
    osc.connect(og)
    og.connect(ctx.destination)
    osc.start(t)
    osc.stop(t + 0.055)
  }

  /**
   * Warm walnut slipcase drawer slide + delicate brass harmonic when opening a deck.
   */
  public playSlipcaseSlide(): void {
    const ctx = this.ensureCtx()
    if (!ctx || !this.noiseBuf || ctx.state !== 'running') return
    const t = ctx.currentTime

    const src = ctx.createBufferSource()
    src.buffer = this.noiseBuf
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(620, t)
    lp.frequency.linearRampToValueAtTime(1450, t + 0.12)
    lp.frequency.exponentialRampToValueAtTime(420, t + 0.24)

    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(0.14, t + 0.04)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26)

    src.connect(lp)
    lp.connect(g)
    g.connect(ctx.destination)
    src.start(t, Math.random() * 0.4, 0.28)
  }

  /**
   * Silky 180-deg card flip swoosh in the Lightbox.
   */
  public playCardFlip180(): void {
    const ctx = this.ensureCtx()
    if (!ctx || !this.noiseBuf || ctx.state !== 'running') return
    const t = ctx.currentTime

    const src = ctx.createBufferSource()
    src.buffer = this.noiseBuf
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.setValueAtTime(900, t)
    bp.frequency.exponentialRampToValueAtTime(2600, t + 0.09)
    bp.frequency.exponentialRampToValueAtTime(700, t + 0.22)
    bp.Q.value = 1.2

    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(0.13, t + 0.05)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24)

    src.connect(bp)
    bp.connect(g)
    g.connect(ctx.destination)
    src.start(t, Math.random() * 0.4, 0.26)
  }

  /**
   * Cascading 6-card tarot shuffle + warm luminous harmonic chord for Blind-Box random draw.
   */
  public playBlindBoxShuffle(): void {
    const ctx = this.ensureCtx()
    if (!ctx || !this.noiseBuf || ctx.state !== 'running') return
    const base = ctx.currentTime

    // 6 rapid staggered card flicks
    for (let i = 0; i < 6; i++) {
      const t = base + i * 0.095
      const src = ctx.createBufferSource()
      src.buffer = this.noiseBuf
      const bp = ctx.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.setValueAtTime(1400 + i * 240, t)
      bp.Q.value = 1.7
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, t)
      g.gain.linearRampToValueAtTime(0.11, t + 0.012)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.085)
      src.connect(bp)
      bp.connect(g)
      g.connect(ctx.destination)
      src.start(t, Math.random() * 0.5, 0.1)
    }

    // Gentle shimmering reveal triad at t + 0.72s
    const notes = [523.25, 659.25, 783.99, 1046.5]
    notes.forEach((freq, idx) => {
      const t = base + 0.72 + idx * 0.045
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, t)
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, t)
      g.gain.linearRampToValueAtTime(0.042, t + 0.04)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85)
      osc.connect(g)
      g.connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.9)
    })
  }
}

export const vaultAudio = new VaultAudioEngine()
