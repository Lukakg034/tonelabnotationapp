import { BEATS_PER_MEASURE } from '../constants/durations'
import { measureTotalBeats } from '../music/measureUtils'
import type { Measure } from '../types/musicTypes'

export function isMeasureValid(measure: Measure): boolean {
  const t = measureTotalBeats(measure)
  return Math.abs(t - BEATS_PER_MEASURE) < 1e-6 || t < BEATS_PER_MEASURE
}
