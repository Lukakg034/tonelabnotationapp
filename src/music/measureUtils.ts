import { durationToBeats } from './durationUtils'
import { meterToBeatsPerMeasure } from './meterUtils'
import type { Measure } from '../types/musicTypes'

export function measureTotalBeats(measure: Measure): number {
  return measure.notes.reduce(
    (sum, n) => sum + durationToBeats(n.duration, n.dots ?? 0),
    0,
  )
}

export function measureBeatsCapacity(measure: Measure): number {
  return meterToBeatsPerMeasure(measure.timeSignature)
}

export function measureHasRoomFor(measure: Measure, additionalBeats: number): boolean {
  return measureTotalBeats(measure) + additionalBeats <= measureBeatsCapacity(measure) + 1e-9
}
