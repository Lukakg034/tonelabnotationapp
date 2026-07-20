/**
 * Shared layout for treble staff rendering (VexFlow) and Y→pitch mapping.
 * Must stay aligned with Stave(x, topY, width) and default line spacing.
 */

/** Matches VexFlow default spacing between staff lines (`spacingBetweenLinesPx` / `Tables.STAVE_LINE_DISTANCE`). */
export const LINE_SPACING = 10

/** Five lines → four gaps. */
export const STAFF_HEIGHT = 4 * LINE_SPACING

/** Y passed to `new Stave(x, y, width)` — not the same as the top drawn staff line. */
export const STAVE_TOP_Y = 80

/**
 * Must match VexFlow Stave default `spaceAboveStaffLn` (see `Stave.getYForLine`).
 * First drawn staff line is at `STAVE_TOP_Y + SPACE_ABOVE_STAFF_LINES * LINE_SPACING`, not at `STAVE_TOP_Y`.
 */
export const SPACE_ABOVE_STAFF_LINES = 4

/** Y of the top visible staff line in SVG space (matches `stave.getYForLine(0)`). */
export const STAFF_TOP_LINE_Y =
  STAVE_TOP_Y + SPACE_ABOVE_STAFF_LINES * LINE_SPACING

export interface StaffLayout {
  /** Y of the top staff line in SVG coordinates (VexFlow `getYForLine(0)`, not `Stave` constructor y). */
  topY: number
  lineSpacing: number
  /** Vertical span from top line to bottom line. */
  totalHeight: number
}

export const MEASURE_WIDTH = 200

/**
 * Max width of the editor column (see `.app` in `index.css`). Used to pick how
 * many measure columns fit per system at `MEASURE_WIDTH` each.
 */
export const SCORE_CANVAS_MAX_WIDTH = 1200

export const STAVE_X_START = 16

/** Horizontal offset: brace apex sits this many px left of `STAVE_X_START`. */
export const GRAND_STAFF_BRACKET_X_OFFSET = 20

/** Vertical offset between consecutive `new Stave(..., y, ...)` constructors. */
export const STAFF_VERTICAL_GAP = 110

export const RENDER_HEIGHT = 220

export const TREBLE_STAFF_LAYOUT: StaffLayout = {
  topY: STAFF_TOP_LINE_Y,
  lineSpacing: LINE_SPACING,
  totalHeight: STAFF_HEIGHT,
}
