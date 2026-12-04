// src/services/audio-manager.ts
// Singleton AudioManager using the Web Audio API.
// All sounds are oscillator-based — no external audio files are needed,
// so the app works fully offline. Gracefully skips in SSR / jsdom environments
// where window or AudioContext are not available.
// NO React imports — this is a pure service module.

// ── Sound / Music key types ───────────────────────────────────────────────────

export type SoundKey =
  | 'click'
  | 'success'
  | 'failure'
  | 'event_alert'
  | 'day_advance'
  | 'level_complete'
  | 'game_over'
  | 'ui_hover'
  | 'crisis_alarm'

export type MusicKey =
  | 'menu'
  | 'gameplay_moon'
  | 'gameplay_mars'
  | 'cinematic'

// ── Oscillator parameters per sound key ──────────────────────────────────────

interface OscillatorParams {
  readonly type: OscillatorType
  readonly frequency: number
  readonly duration: number   // seconds
  readonly gainPeak: number   // 0–1
}

interface ToneStep extends OscillatorParams {
  readonly delay: number
}

const SOUND_PARAMS: Record<SoundKey, OscillatorParams> = {
  click:          { type: 'sine',     frequency: 740,  duration: 0.07, gainPeak: 0.11 },
  ui_hover:       { type: 'sine',     frequency: 520,  duration: 0.045, gainPeak: 0.06 },
  success:        { type: 'triangle', frequency: 523,  duration: 0.20, gainPeak: 0.18 },
  failure:        { type: 'sine',     frequency: 180,  duration: 0.28, gainPeak: 0.16 },
  event_alert:    { type: 'triangle', frequency: 440,  duration: 0.18, gainPeak: 0.14 },
  day_advance:    { type: 'sine',     frequency: 392,  duration: 0.16, gainPeak: 0.11 },
  level_complete: { type: 'triangle', frequency: 659,  duration: 0.22, gainPeak: 0.22 },
  game_over:      { type: 'sine',     frequency: 150,  duration: 0.35, gainPeak: 0.18 },
  crisis_alarm:   { type: 'sine',     frequency: 880,  duration: 0.6,  gainPeak: 0.2 },
}

const SOUND_PATTERNS: Partial<Record<SoundKey, readonly ToneStep[]>> = {
  // Warning bell: three strikes with a bright overtone.
  crisis_alarm: [
    { type: 'sine', frequency: 880, duration: 0.55, gainPeak: 0.2, delay: 0 },
    { type: 'triangle', frequency: 1760, duration: 0.3, gainPeak: 0.08, delay: 0 },
    { type: 'sine', frequency: 880, duration: 0.55, gainPeak: 0.2, delay: 0.7 },
    { type: 'triangle', frequency: 1760, duration: 0.3, gainPeak: 0.08, delay: 0.7 },
    { type: 'sine', frequency: 880, duration: 0.55, gainPeak: 0.2, delay: 1.4 },
  ],
  success: [
    { type: 'sine', frequency: 523, duration: 0.16, gainPeak: 0.14, delay: 0 },
    { type: 'sine', frequency: 659, duration: 0.20, gainPeak: 0.14, delay: 0.1 },
    { type: 'triangle', frequency: 784, duration: 0.28, gainPeak: 0.12, delay: 0.2 },
  ],
  level_complete: [
    { type: 'sine', frequency: 523, duration: 0.22, gainPeak: 0.14, delay: 0 },
    { type: 'sine', frequency: 659, duration: 0.22, gainPeak: 0.14, delay: 0.12 },
    { type: 'triangle', frequency: 784, duration: 0.32, gainPeak: 0.14, delay: 0.24 },
    { type: 'sine', frequency: 1046, duration: 0.5, gainPeak: 0.12, delay: 0.38 },
  ],
  failure: [
    { type: 'sine', frequency: 220, duration: 0.28, gainPeak: 0.13, delay: 0 },
    { type: 'sine', frequency: 165, duration: 0.42, gainPeak: 0.12, delay: 0.16 },
  ],
  event_alert: [
    { type: 'triangle', frequency: 440, duration: 0.12, gainPeak: 0.11, delay: 0 },
    { type: 'triangle', frequency: 554, duration: 0.16, gainPeak: 0.10, delay: 0.14 },
  ],
}

interface MusicProfile {
  readonly root: number
  readonly level: number
  readonly cutoff: number
  /** Chord voicings as ratios of the root. */
  readonly chords: readonly (readonly [number, number, number])[]
  /** Pentatonic scale degrees as ratios of the root. */
  readonly scale: readonly number[]
}

const MINOR_PENTATONIC = [1, 6 / 5, 4 / 3, 3 / 2, 9 / 5] as const
const MAJOR_PENTATONIC = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3] as const

const MUSIC_PROFILES: Record<MusicKey, MusicProfile> = {
  menu:          { root: 130.81, level: 0.05, cutoff: 1400, chords: [[1, 3 / 2, 2], [8 / 9, 4 / 3, 5 / 3], [4 / 5, 6 / 5, 3 / 2]], scale: MAJOR_PENTATONIC },
  gameplay_moon: { root: 146.83, level: 0.05, cutoff: 1800, chords: [[1, 3 / 2, 2], [9 / 10, 27 / 20, 9 / 5], [4 / 5, 6 / 5, 8 / 5]], scale: MAJOR_PENTATONIC },
  gameplay_mars: { root: 110, level: 0.05, cutoff: 1000, chords: [[1, 6 / 5, 3 / 2], [8 / 9, 4 / 3, 5 / 3], [5 / 6, 5 / 4, 3 / 2]], scale: MINOR_PENTATONIC },
  cinematic:     { root: 123.47, level: 0.055, cutoff: 1300, chords: [[1, 3 / 2, 2], [6 / 5, 9 / 5, 12 / 5]], scale: MINOR_PENTATONIC },
}

// ── AudioManager class ────────────────────────────────────────────────────────

class AudioManager {
  private muted: boolean = false
  private volume: number = 0.8
  private sfxVolume: number = 0.8
  private audioCtx: AudioContext | null = null
  private musicNodes: OscillatorNode[] = []
  private musicGain: GainNode | null = null
  private musicTimers: ReturnType<typeof setInterval>[] = []

  /** Lazily initialises AudioContext on first user interaction. */
  private getCtx(): AudioContext | null {
    // Guard: skip in SSR / jsdom (no window)
    if (typeof window === 'undefined') return null
    // Guard: skip if AudioContext is not available (some test environments)
    if (typeof AudioContext === 'undefined' && typeof (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext === 'undefined') {
      return null
    }
    if (!this.audioCtx) {
      try {
        const Ctx =
          AudioContext ??
          (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        if (Ctx) {
          this.audioCtx = new Ctx()
        }
      } catch {
        // AudioContext construction can fail in restricted environments
        return null
      }
    }
    return this.audioCtx
  }

  /**
   * Plays a short oscillator-based sound effect.
   * Uses an ADSR-like gain envelope to avoid clicking artefacts.
   * Silently no-ops when muted or when AudioContext is unavailable.
   */
  playSound(key: SoundKey): void {
    if (this.muted) return
    const ctx = this.getCtx()
    if (!ctx) return

    const pattern = SOUND_PATTERNS[key] ?? [{ ...SOUND_PARAMS[key], delay: 0 }]

    try {
      pattern.forEach((params) => {
        const oscillator = ctx.createOscillator()
        const gainNode = ctx.createGain()
        const start = ctx.currentTime + params.delay
        const effectiveGain = params.gainPeak * this.volume * this.sfxVolume
        oscillator.type = params.type
        oscillator.frequency.setValueAtTime(params.frequency, start)
        gainNode.gain.setValueAtTime(0, start)
        gainNode.gain.linearRampToValueAtTime(effectiveGain, start + 0.012)
        gainNode.gain.exponentialRampToValueAtTime(0.001, start + params.duration)
        oscillator.connect(gainNode)
        gainNode.connect(ctx.destination)
        oscillator.start(start)
        oscillator.stop(start + params.duration)
      })
    } catch {
      // Silently swallow AudioContext errors (e.g. context suspended)
    }
  }

  /**
   * Starts a generative ambient bed for the given scene. No audio files: a slowly
   * moving three-voice pad (chord changes every ~9 s, lowpass filter swept by an LFO)
   * plus sparse pentatonic "bell" notes. Mars sits lower and darker, the Moon higher
   * and glassier. Safe to call repeatedly; a second call while playing is ignored.
   */
  playMusic(key: MusicKey): void {
    if (this.muted || this.musicNodes.length > 0) return
    const ctx = this.getCtx()
    if (!ctx) return
    try {
      const profile = MUSIC_PROFILES[key]
      const master = ctx.createGain()
      master.gain.setValueAtTime(0, ctx.currentTime)
      master.gain.linearRampToValueAtTime(profile.level * this.volume, ctx.currentTime + 2.5)
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(profile.cutoff, ctx.currentTime)
      filter.Q.setValueAtTime(0.7, ctx.currentTime)
      filter.connect(master)
      master.connect(ctx.destination)

      const lfo = ctx.createOscillator()
      const lfoDepth = ctx.createGain()
      lfo.frequency.setValueAtTime(0.07, ctx.currentTime)
      lfoDepth.gain.setValueAtTime(profile.cutoff * 0.45, ctx.currentTime)
      lfo.connect(lfoDepth)
      lfoDepth.connect(filter.frequency)
      lfo.start()

      const voices: OscillatorNode[] = []
      const voiceGains: GainNode[] = []
      const chord = profile.chords[0]
      chord.forEach((ratio, i) => {
        ;[-6, 6].forEach((detune) => {
          const osc = ctx.createOscillator()
          const g = ctx.createGain()
          osc.type = i === 0 ? 'sine' : 'triangle'
          osc.frequency.setValueAtTime(profile.root * ratio, ctx.currentTime)
          osc.detune.setValueAtTime(detune, ctx.currentTime)
          g.gain.setValueAtTime(i === 0 ? 0.5 : 0.3, ctx.currentTime)
          osc.connect(g)
          g.connect(filter)
          osc.start()
          voices.push(osc)
          voiceGains.push(g)
        })
      })

      let chordIndex = 0
      const changeChord = (): void => {
        chordIndex = (chordIndex + 1) % profile.chords.length
        const next = profile.chords[chordIndex]
        voices.forEach((osc, i) => {
          const ratio = next[Math.floor(i / 2)]
          osc.frequency.setTargetAtTime(profile.root * ratio, ctx.currentTime, 1.6)
        })
      }
      const bell = (): void => {
        if (this.muted) return
        const degree = profile.scale[Math.floor(Math.random() * profile.scale.length)]
        const octave = Math.random() < 0.35 ? 4 : 2
        const osc = ctx.createOscillator()
        const g = ctx.createGain()
        const t = ctx.currentTime
        osc.type = 'sine'
        osc.frequency.setValueAtTime(profile.root * degree * octave, t)
        g.gain.setValueAtTime(0, t)
        g.gain.linearRampToValueAtTime(0.5, t + 0.02)
        g.gain.exponentialRampToValueAtTime(0.001, t + 3.2)
        osc.connect(g)
        g.connect(master)
        osc.start(t)
        osc.stop(t + 3.3)
      }
      const chordTimer = setInterval(changeChord, 9000)
      const bellTimer = setInterval(() => { if (Math.random() < 0.7) bell() }, 3600)

      this.musicNodes = [...voices, lfo]
      this.musicGain = master
      this.musicTimers = [chordTimer, bellTimer]
      void voiceGains
    } catch {
      this.musicNodes = []
      this.musicGain = null
    }
  }

  /** Fades out and stops the ambient bed. */
  stopMusic(): void {
    this.musicTimers.forEach((t) => clearInterval(t))
    this.musicTimers = []
    const ctx = this.audioCtx
    if (!ctx || this.musicNodes.length === 0) return
    const nodes = this.musicNodes
    const gain = this.musicGain
    if (gain) {
      gain.gain.cancelScheduledValues(ctx.currentTime)
      gain.gain.setValueAtTime(Math.max(0.001, gain.gain.value), ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6)
    }
    nodes.forEach((node) => {
      try { node.stop(ctx.currentTime + 0.65) } catch { /* already stopped */ }
    })
    this.musicNodes = []
    this.musicGain = null
  }

  /** Mutes or unmutes all audio output. */
  setMuted(v: boolean): void {
    this.muted = v
    if (v) this.stopMusic()
  }

  /**
   * Sets the master volume (0–1). Values are clamped automatically.
   * Also updates sfxVolume proportionally.
   */
  setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v))
    const ctx = this.audioCtx
    if (ctx && this.musicGain) {
      const profileLevel = 0.05
      this.musicGain.gain.setTargetAtTime(profileLevel * this.volume, ctx.currentTime, 0.1)
    }
  }

  /** Returns current mute state. */
  isMuted(): boolean {
    return this.muted
  }

  /** Returns current master volume (0–1). */
  getVolume(): number {
    return this.volume
  }
}

// ── Singleton factory ─────────────────────────────────────────────────────────

let _instance: AudioManager | null = null

/**
 * Returns the singleton AudioManager.
 * Call this instead of constructing AudioManager directly.
 */
export function getAudioManager(): AudioManager {
  if (!_instance) {
    _instance = new AudioManager()
  }
  return _instance
}

/**
 * Pre-constructed singleton for convenience import:
 *   import { audioManager } from '@/services/audio-manager'
 *   audioManager.playSound('click')
 */
export const audioManager: AudioManager = getAudioManager()
