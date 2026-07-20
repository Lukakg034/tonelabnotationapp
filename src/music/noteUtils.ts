import type { DurationValue, Note } from '../types/musicTypes'

/** Convert e.g. "C4" → VexFlow key "c/4". */
export function pitchToVexKey(pitch: string): string {
  const m = pitch.trim().match(/^([A-Ga-g])([#b]?)(\d+)$/)
  if (!m) return 'c/4'
  const [, letter, acc, octave] = m
  return `${letter.toLowerCase()}${acc}/${octave}`
}

const NOTE_DUR_VEX: Record<DurationValue, string> = {
  w: 'w',
  h: 'h',
  q: 'q',
  '8': '8',
  '16': '16',
}

const REST_DUR_VEX: Record<DurationValue, string> = {
  w: 'wr',
  h: 'hr',
  q: 'qr',
  '8': '8r',
  '16': '16r',
}

/** VexFlow duration string including augmentation d suffixes. */
export function vexDurationForNote(n: Note): string {
  const base = n.type === 'rest' ? REST_DUR_VEX[n.duration] : NOTE_DUR_VEX[n.duration]
  const dots = n.dots ?? 0
  return base + 'd'.repeat(dots)
}
