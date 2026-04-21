import type { StaffMetrics } from '../utils/PitchMapping'

/**
 * SVG-space Y for each short ledger segment for a pitch outside the five-line staff.
 * Matches diatonic step grid used by getYFromPitch / getPitchFromY.
 */
export function getLedgerLines(
  pitch: string,
  metrics: StaffMetrics,
  pitches: readonly string[],
): number[] {
  const index = pitches.indexOf(pitch)
  if (index === -1) return []

  const topPitchIndex = metrics.topPitchIndex ?? 0
  const stepHeight = metrics.lineSpacing / 2

  const staffTop = topPitchIndex
  const staffBottom = topPitchIndex + (metrics.lines - 1) * 2

  const lines: number[] = []

  if (index < staffTop) {
    for (let i = staffTop - 2; i >= index; i -= 2) {
      lines.push(metrics.topY + (i - topPitchIndex) * stepHeight)
    }
  }

  if (index > staffBottom) {
    for (let i = staffBottom + 2; i <= index; i += 2) {
      lines.push(metrics.topY + (i - topPitchIndex) * stepHeight)
    }
  }

  return lines
}
