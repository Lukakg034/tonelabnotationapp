import type { DurationValue } from '../types/musicTypes'

/** Beats per measure in 4/4. */
export const BEATS_PER_MEASURE = 4

/** Duration in quarter-note beats. */
export const DURATION_BEATS: Record<DurationValue, number> = {
  w: 4,
  h: 2,
  q: 1,
  '8': 0.5,
  '16': 0.25,
}
