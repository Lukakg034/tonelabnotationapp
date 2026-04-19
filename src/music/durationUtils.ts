import { DURATION_BEATS } from '../constants/durations'
import type { DurationValue } from '../types/musicTypes'

export function durationToBeats(d: DurationValue): number {
  return DURATION_BEATS[d]
}
