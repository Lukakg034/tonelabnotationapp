import { DURATION_BEATS } from '../constants/durations'
import type { DurationValue } from '../types/musicTypes'

/** Length in quarter-note beats; each dot adds half the previous dot’s value (or half base for first dot). */
export function durationToBeats(d: DurationValue, dots = 0): number {
  const base = DURATION_BEATS[d]
  let total = base
  for (let i = 0; i < dots; i++) {
    total += base / Math.pow(2, i + 1)
  }
  return total
}
