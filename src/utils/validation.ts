import { measureBeatsCapacity, measureTotalBeats } from '../music/measureUtils'
import type { Measure } from '../types/musicTypes'

export function isMeasureValid(measure: Measure): boolean {
  const cap = measureBeatsCapacity(measure)
  const t = measureTotalBeats(measure)
  return Math.abs(t - cap) < 1e-6 || t < cap
}
