import type { Staff } from '../types/musicTypes'
import { grandPianoBraceTransform } from './grandPianoBracePath'
import {
  GRAND_STAFF_BRACKET_X_OFFSET,
  MEASURE_WIDTH,
  SCORE_CANVAS_MAX_WIDTH,
  STAFF_HEIGHT,
  STAFF_TOP_LINE_Y,
  STAVE_TOP_Y,
  STAVE_X_START,
  STAFF_VERTICAL_GAP,
} from './staffGrid'

/** Measures per horizontal row before wrapping (fits `SCORE_CANVAS_MAX_WIDTH` at `MEASURE_WIDTH`). */
export const MEASURES_PER_ROW = Math.max(
  1,
  Math.floor((SCORE_CANVAS_MAX_WIDTH - STAVE_X_START) / MEASURE_WIDTH),
)

export function measureRowCol(measureIndex: number): { row: number; col: number } {
  return {
    row: Math.floor(measureIndex / MEASURES_PER_ROW),
    col: measureIndex % MEASURES_PER_ROW,
  }
}

export function rowsForMeasureCount(n: number): number {
  if (n <= 0) return 0
  return Math.ceil(n / MEASURES_PER_ROW)
}

export function scoreSystemRows(staves: Staff[]): number {
  let rows = 0
  for (const s of staves) {
    rows = Math.max(rows, rowsForMeasureCount(s.measures.length))
  }
  return rows
}

type LayoutBlock = {
  firstStaff: number
  lastStaff: number
  rows: number
  /** Vertical footprint of this block inside a single shared system row. */
  rowStep: number
}

function layoutBlocks(staves: Staff[]): LayoutBlock[] {
  const blocks: LayoutBlock[] = []
  for (let i = 0; i < staves.length; ) {
    const pair =
      staves[i]?.grandStaffRole === 'upper' &&
      staves[i + 1]?.grandStaffRole === 'lower'
    if (pair) {
      const rows = rowsForMeasureCount(staves[i]!.measures.length)
      blocks.push({
        firstStaff: i,
        lastStaff: i + 1,
        rows,
        rowStep: 2 * STAFF_VERTICAL_GAP,
      })
      i += 2
    } else {
      const rows = rowsForMeasureCount(staves[i]!.measures.length)
      blocks.push({
        firstStaff: i,
        lastStaff: i,
        rows,
        rowStep: STAFF_VERTICAL_GAP,
      })
      i += 1
    }
  }
  return blocks
}

function totalRowsForBlocks(blocks: LayoutBlock[]): number {
  if (blocks.length === 0) return 0
  return blocks.reduce((maxRows, b) => Math.max(maxRows, b.rows), 0)
}

/** Vertical footprint of one wrapped system row across all blocks. */
function systemRowStep(blocks: LayoutBlock[]): number {
  if (blocks.length === 0) return 0
  return blocks.reduce((sum, b) => sum + b.rowStep, 0)
}

function blockOffsetWithinRow(blocks: LayoutBlock[], blockIndex: number): number {
  let offset = 0
  for (let i = 0; i < blockIndex; i++) offset += blocks[i]!.rowStep
  return offset
}

/**
 * Y passed to `new Stave(x, y, width)`.
 * Grand-staff upper/lower staves share the same measure `row`; independent staves stack by block.
 */
export function staveConstructorY(
  staffIndex: number,
  rowWithinStaff: number,
  staves: Staff[],
): number {
  if (staves.length === 0) return STAVE_TOP_Y
  const blocks = layoutBlocks(staves)
  const rowStep = systemRowStep(blocks)
  const totalRows = totalRowsForBlocks(blocks)
  if (rowStep <= 0 || totalRows <= 0) return STAVE_TOP_Y
  const clampedRow = Math.max(0, Math.min(totalRows - 1, rowWithinStaff))
  for (let bi = 0; bi < blocks.length; bi++) {
    const b = blocks[bi]!
    if (staffIndex >= b.firstStaff && staffIndex <= b.lastStaff) {
      const row = Math.max(0, Math.min(b.rows - 1, clampedRow))
      const rowBase = STAVE_TOP_Y + row * rowStep
      const blockOffset = blockOffsetWithinRow(blocks, bi)
      const pairedLowerOffset =
        staffIndex === b.lastStaff && b.lastStaff > b.firstStaff
          ? STAFF_VERTICAL_GAP
          : 0
      return rowBase + blockOffset + pairedLowerOffset
    }
  }
  return STAVE_TOP_Y
}

/** True if this staff is the upper line of its system (gets time sig at new systems). */
export function isSystemTopStaff(staves: Staff[], staffIndex: number): boolean {
  return staves[staffIndex]?.grandStaffRole !== 'lower'
}

/** Max measure columns needed (1…MEASURES_PER_ROW) for the widest row. */
export function scoreMeasureColumns(staves: Staff[]): number {
  let maxN = 0
  for (const s of staves) {
    maxN = Math.max(maxN, s.measures.length)
  }
  if (maxN === 0) return 0
  return Math.min(MEASURES_PER_ROW, maxN)
}

export function scoreSvgWidth(staves: Staff[]): number {
  const cols = scoreMeasureColumns(staves)
  return STAVE_X_START + MEASURE_WIDTH * cols
}

export function scoreSvgHeight(staves: Staff[]): number {
  if (staves.length === 0) return STAVE_TOP_Y + 48
  const blocks = layoutBlocks(staves)
  const rows = totalRowsForBlocks(blocks)
  const rowStep = systemRowStep(blocks)
  return STAVE_TOP_Y + rows * rowStep + 48
}

const STAVE_Y_TO_TOP_LINE = STAFF_TOP_LINE_Y - STAVE_TOP_Y

/** Treble top line Y to bass bottom line Y for one grand-staff system row (SVG user space). */
export function grandStaffBarlineSpanY(
  staves: Staff[],
  upperStaffIndex: number,
  row: number,
): { yTop: number; yBottom: number } {
  const lower = upperStaffIndex + 1
  const yTop =
    staveConstructorY(upperStaffIndex, row, staves) + STAVE_Y_TO_TOP_LINE
  const yBottom =
    staveConstructorY(lower, row, staves) + STAVE_Y_TO_TOP_LINE + STAFF_HEIGHT
  return { yTop, yBottom }
}

/** Top and bottom Y spanning all staves that have measures in this wrapped row. */
export function systemRowSpanY(
  staves: Staff[],
  row: number,
): { yTop: number; yBottom: number } | null {
  if (staves.length === 0) return null
  const clampedRow = Math.max(0, row)
  let yTop = Number.POSITIVE_INFINITY
  let yBottom = Number.NEGATIVE_INFINITY

  for (let si = 0; si < staves.length; si++) {
    const staff = staves[si]
    if (!staff) continue
    const rows = rowsForMeasureCount(staff.measures.length)
    if (clampedRow >= rows) continue
    const top =
      staveConstructorY(si, clampedRow, staves) + STAVE_Y_TO_TOP_LINE
    const bottom = top + STAFF_HEIGHT
    yTop = Math.min(yTop, top)
    yBottom = Math.max(yBottom, bottom)
  }

  if (!Number.isFinite(yTop) || !Number.isFinite(yBottom)) return null
  return { yTop, yBottom }
}

export type GrandStaffBracePlacement = { key: string; transform: string }

/** One brace per grand-staff block and per wrapped system row. */
export function grandStaffBracePlacements(
  staves: Staff[],
): GrandStaffBracePlacement[] {
  if (staves.length === 0) return []
  const out: GrandStaffBracePlacement[] = []
  let blockIndex = 0
  for (let i = 0; i < staves.length; ) {
    const pair =
      staves[i]?.grandStaffRole === 'upper' &&
      staves[i + 1]?.grandStaffRole === 'lower'
    if (pair) {
      const rows = rowsForMeasureCount(staves[i]!.measures.length)
      const upper = i
      const lower = i + 1
      const anchorX = STAVE_X_START - GRAND_STAFF_BRACKET_X_OFFSET
      for (let row = 0; row < rows; row++) {
        const y1 =
          staveConstructorY(upper, row, staves) + STAVE_Y_TO_TOP_LINE
        const y2 =
          staveConstructorY(lower, row, staves) + STAVE_Y_TO_TOP_LINE + STAFF_HEIGHT
        out.push({
          key: `grand-brace-b${blockIndex}-r${row}`,
          transform: grandPianoBraceTransform(anchorX, y1, y2),
        })
      }
      blockIndex++
      i += 2
    } else {
      blockIndex++
      i += 1
    }
  }
  return out
}

/**
 * Map SVG user Y to staff index and measure row within that staff (for pitch mapping).
 */
export function staffRowFromSvgY(
  svgY: number,
  staves: Staff[],
): { staffIndex: number; rowWithinStaff: number } {
  if (staves.length === 0) return { staffIndex: 0, rowWithinStaff: 0 }
  const y = Math.max(STAVE_TOP_Y, svgY)
  const blocks = layoutBlocks(staves)
  const totalRows = totalRowsForBlocks(blocks)
  const rowStep = systemRowStep(blocks)
  if (blocks.length === 0 || totalRows <= 0 || rowStep <= 0) {
    return { staffIndex: 0, rowWithinStaff: 0 }
  }
  const relY = y - STAVE_TOP_Y
  const rowWithinSystem = Math.max(
    0,
    Math.min(totalRows - 1, Math.floor(relY / rowStep)),
  )
  const relInRow = relY - rowWithinSystem * rowStep

  let acc = 0
  for (const b of blocks) {
    const next = acc + b.rowStep
    if (relInRow < next || b === blocks[blocks.length - 1]) {
      const rowWithinStaff = Math.max(
        0,
        Math.min(b.rows - 1, rowWithinSystem),
      )
      const relInBlock = relInRow - acc
      if (b.lastStaff > b.firstStaff) {
        const staffIndex =
          relInBlock >= STAFF_VERTICAL_GAP ? b.lastStaff : b.firstStaff
        return { staffIndex, rowWithinStaff }
      }
      return { staffIndex: b.firstStaff, rowWithinStaff }
    }
    acc = next
  }

  const lastB = blocks[blocks.length - 1]!
  return {
    staffIndex: lastB.lastStaff,
    rowWithinStaff: Math.max(0, lastB.rows - 1),
  }
}
