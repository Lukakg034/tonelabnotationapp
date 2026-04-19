import { BEATS_PER_MEASURE } from '../constants/durations'
import { durationToBeats } from './durationUtils'
import type { Measure } from '../types/musicTypes'

export function measureTotalBeats(measure: Measure): number {
  return measure.notes.reduce((sum, n) => sum + durationToBeats(n.duration), 0)
}

export function measureHasRoomFor(measure: Measure, additionalBeats: number): boolean {
  return measureTotalBeats(measure) + additionalBeats <= BEATS_PER_MEASURE + 1e-9
}
