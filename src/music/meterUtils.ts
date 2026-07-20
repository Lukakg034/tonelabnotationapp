import type { TimeSignatureOption } from '../types/newScoreWizard'
import type { Meter } from '../types/musicTypes'

/**
 * Measure capacity in quarter-note beat units (same basis as DURATION_BEATS).
 * 6/8 is treated as compound: six eighths fill three quarter-beat units.
 */
export function meterToBeatsPerMeasure(meter: Meter): number {
  switch (meter) {
    case '2/4':
      return 2
    case '3/4':
      return 3
    case '4/4':
      return 4
    case '6/8':
      return 3
  }
}

export const EDITOR_METER_OPTIONS: Meter[] = ['2/4', '3/4', '4/4', '6/8']

/** Wizard allows more meters than the editor; unsupported values default to 4/4. */
export function draftTimeSignatureToMeter(ts: TimeSignatureOption): Meter {
  if (ts === '2/4' || ts === '3/4' || ts === '4/4' || ts === '6/8') return ts
  return '4/4'
}

