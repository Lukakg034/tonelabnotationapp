/** Convert e.g. "C4" → VexFlow key "c/4". */
export function pitchToVexKey(pitch: string): string {
  const m = pitch.trim().match(/^([A-Ga-g])([#b]?)(\d+)$/)
  if (!m) return 'c/4'
  const [, letter, acc, octave] = m
  return `${letter.toLowerCase()}${acc}/${octave}`
}
