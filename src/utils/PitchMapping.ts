import {
  LINE_SPACING,
  STAFF_HEIGHT,
  STAVE_TOP_Y,
  STAFF_TOP_LINE_Y,
  STAFF_VERTICAL_GAP,
} from '../music/staffGrid'
import { staveConstructorY } from '../music/scoreSystemLayout'
import type { Staff } from '../types/musicTypes'

export type Clef = 'treble' | 'bass'

export interface StaffMetrics {
  topY: number
  lineSpacing: number
  lines: number
  /** Index in `pitches` at `topY` (top staff line). Doc treble array: F5 = index 4. */
  topPitchIndex?: number
}

export interface PitchMappingConfig {
  clef: Clef
}

export const TREBLE_PITCHES = [
  'C6',
  'B5',
  'A5',
  'G5',
  'F5',
  'E5',
  'D5',
  'C5',
  'B4',
  'A4',
  'G4',
  'F4',
  'E4',
  'D4',
  'C4',
  'B3',
  'A3',
  'G3',
  'F3',
  'E3',
  'D3',
  'C3',
] as const

export const BASS_PITCHES = [
  'E4',
  'D4',
  'C4',
  'B3',
  'A3',
  'G3',
  'F3',
  'E3',
  'D3',
  'C3',
  'B2',
  'A2',
  'G2',
  'F2',
  'E2',
  'D2',
  'C2',
  'B1',
  'A1',
  'G1',
  'F1',
  'E1',
] as const

/** Aligns with staffGrid and VexFlow Stave in renderScore (first staff, index 0). */
export const TREBLE_METRICS: StaffMetrics = {
  topY: STAFF_TOP_LINE_Y,
  lineSpacing: LINE_SPACING,
  lines: 5,
  topPitchIndex: 4,
}

/** Staff line geometry for staves stacked vertically in the score. */
export function staffMetricsForIndex(staffIndex: number): StaffMetrics {
  const delta = staffIndex * STAFF_VERTICAL_GAP
  return {
    topY: STAFF_TOP_LINE_Y + delta,
    lineSpacing: LINE_SPACING,
    lines: 5,
    topPitchIndex: 4,
  }
}

/** Staff lines for a given staff and measure row (wrapped layout). */
export function staffMetricsForWrappedStaffRow(
  staffIndex: number,
  rowWithinStaff: number,
  staves: Staff[],
): StaffMetrics {
  const staveY = staveConstructorY(staffIndex, rowWithinStaff, staves)
  const delta = STAFF_TOP_LINE_Y - STAVE_TOP_Y
  return {
    topY: staveY + delta,
    lineSpacing: LINE_SPACING,
    lines: 5,
    topPitchIndex: 4,
  }
}

/** B4 (third line from bottom in treble) in `TREBLE_PITCHES` (top-to-bottom order). */
export const TREBLE_MIDDLE_LINE_PITCH_INDEX = 8

/**
 * Ghost preview stem: stem down on middle line and above (B4+), stem up below middle line.
 */
export function getTrebleGhostStemDown(pitch: string): boolean {
  const i = (TREBLE_PITCHES as readonly string[]).indexOf(pitch)
  if (i === -1) return true
  return i <= TREBLE_MIDDLE_LINE_PITCH_INDEX
}

export function clientYToSvgY(clientY: number, svg: SVGSVGElement): number {
  const rect = svg.getBoundingClientRect()
  const viewBox = svg.viewBox.baseVal
  const svgHeight =
    viewBox?.height && viewBox.height > 0
      ? viewBox.height
      : svg.height.baseVal.value

  if (rect.height <= 0 || !Number.isFinite(svgHeight) || svgHeight <= 0) {
    return clientY - rect.top
  }

  const scaleY = svgHeight / rect.height

  return (clientY - rect.top) * scaleY
}

/**
 * SVG user-space Y → CSS `top` offset inside `layerEl` (for `position: absolute` overlay).
 * Inverse scaling of `clientYToSvgY` along the rendered SVG element height.
 */
export function svgYToCssYInLayer(
  svgY: number,
  svg: SVGSVGElement,
  layerEl: HTMLElement,
): number {
  const layerRect = layerEl.getBoundingClientRect()
  const svgRect = svg.getBoundingClientRect()
  const viewBox = svg.viewBox.baseVal
  const svgHeight =
    viewBox?.height && viewBox.height > 0
      ? viewBox.height
      : svg.height.baseVal.value

  if (
    svgRect.height <= 0 ||
    !Number.isFinite(svgHeight) ||
    svgHeight <= 0
  ) {
    return svgY + (svgRect.top - layerRect.top)
  }

  const offsetFromSvgTop = (svgY / svgHeight) * svgRect.height
  return svgRect.top - layerRect.top + offsetFromSvgTop
}

export function getPitchFromY(
  y: number,
  metrics: StaffMetrics,
  pitches: readonly string[],
): string {
  const { topY, lineSpacing } = metrics
  const topPitchIndex = metrics.topPitchIndex ?? 0
  const stepHeight = lineSpacing / 2
  const relativeY = y - topY

  const stepIndex =
    Math.floor((relativeY + stepHeight / 2) / stepHeight) + topPitchIndex

  const clampedIndex = Math.max(0, Math.min(pitches.length - 1, stepIndex))

  return pitches[clampedIndex]!
}

export function getYFromPitch(
  pitch: string,
  metrics: StaffMetrics,
  pitches: readonly string[],
): number {
  const index = pitches.indexOf(pitch)
  if (index === -1) throw new Error('Pitch not found')

  const topPitchIndex = metrics.topPitchIndex ?? 0
  const stepHeight = metrics.lineSpacing / 2
  const relativeSteps = index - topPitchIndex

  return metrics.topY + relativeSteps * stepHeight
}

export function mapClientYToPitch(
  clientY: number,
  svg: SVGSVGElement,
  metrics: StaffMetrics,
  pitches: readonly string[],
): string {
  const svgY = clientYToSvgY(clientY, svg)
  return getPitchFromY(svgY, metrics, pitches)
}

export function getPitchArray(clef: Clef): readonly string[] {
  switch (clef) {
    case 'treble':
      return TREBLE_PITCHES
    case 'bass':
      return BASS_PITCHES
  }
}

/** Middle of five-line staff in SVG Y (keyboard fallback). */
export function trebleMiddleSvgY(): number {
  return STAFF_TOP_LINE_Y + STAFF_HEIGHT / 2
}

export function middleStaffSvgY(metrics: StaffMetrics): number {
  return metrics.topY + STAFF_HEIGHT / 2
}

export function getGhostStemDown(
  pitch: string,
  pitches: readonly string[],
): boolean {
  const i = pitches.indexOf(pitch)
  if (i === -1) return true
  const mid = Math.floor(pitches.length / 2)
  return i <= mid
}