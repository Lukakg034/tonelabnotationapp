import type { KeySignature } from '../types/newScoreWizard'
import type { ScoreKeySignature } from '../types/musicTypes'

/** Coarse display default for the key picker (score stores sharps/flats count only). */
export function wizardKeyGuessFromScore(sig: ScoreKeySignature): KeySignature {
  if (sig.type === 'none' || sig.count === 0) return { tonic: 'C', mode: 'major' }
  if (sig.type === 'sharp') {
    const t = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#']
    return { tonic: t[Math.min(sig.count, 7)] ?? 'C', mode: 'major' }
  }
  const t = ['C', 'F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb']
  return { tonic: t[Math.min(sig.count, 7)] ?? 'C', mode: 'major' }
}

/** Canonical key signature for the score (not tied to VexFlow string). */
const MAJOR: Record<string, ScoreKeySignature> = {
  C: { type: 'none', count: 0 },
  G: { type: 'sharp', count: 1 },
  D: { type: 'sharp', count: 2 },
  A: { type: 'sharp', count: 3 },
  E: { type: 'sharp', count: 4 },
  B: { type: 'sharp', count: 5 },
  'F#': { type: 'sharp', count: 6 },
  'C#': { type: 'sharp', count: 7 },
  F: { type: 'flat', count: 1 },
  Bb: { type: 'flat', count: 2 },
  Eb: { type: 'flat', count: 3 },
  Ab: { type: 'flat', count: 4 },
  Db: { type: 'flat', count: 5 },
  Gb: { type: 'flat', count: 6 },
  Cb: { type: 'flat', count: 7 },
}

/** Relative-major mapping for natural minor keys (wizard tonic → signature). */
const MINOR: Record<string, ScoreKeySignature> = {
  A: { type: 'none', count: 0 },
  E: { type: 'sharp', count: 1 },
  B: { type: 'sharp', count: 2 },
  'F#': { type: 'sharp', count: 3 },
  'C#': { type: 'sharp', count: 4 },
  'G#': { type: 'sharp', count: 5 },
  D: { type: 'flat', count: 1 },
  G: { type: 'flat', count: 2 },
  C: { type: 'flat', count: 3 },
  F: { type: 'flat', count: 4 },
  Bb: { type: 'flat', count: 5 },
  Eb: { type: 'flat', count: 6 },
  Ab: { type: 'flat', count: 7 },
  Db: { type: 'flat', count: 6 },
  Gb: { type: 'flat', count: 6 },
  Cb: { type: 'flat', count: 7 },
}

const DEFAULT_SIG: ScoreKeySignature = { type: 'none', count: 0 }

export function keySignatureFromWizard(k: KeySignature): ScoreKeySignature {
  if (k.mode === 'major') return MAJOR[k.tonic] ?? DEFAULT_SIG
  return MINOR[k.tonic] ?? DEFAULT_SIG
}

/** VexFlow `addKeySignature` spec: major key letter with optional b/#. */
export function vexKeySpecFromScoreKey(sig: ScoreKeySignature): string {
  if (sig.type === 'none' || sig.count === 0) return 'C'
  if (sig.type === 'sharp') {
    const keys = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#']
    return keys[sig.count] ?? 'C'
  }
  const keys = ['C', 'F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb']
  return keys[sig.count] ?? 'C'
}
