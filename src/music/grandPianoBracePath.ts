/**
 * Grand-piano system brace from instructions/Score/GRAND_STAFF_SVG.md (Raphaël export).
 * One canonical path; position with grandPianoBraceTransform per system row.
 */

export const GRAND_PIANO_BRACE_REF_Y_TOP = 149
export const GRAND_PIANO_BRACE_REF_Y_BOTTOM = 251
export const GRAND_PIANO_BRACE_REF_HEIGHT =
  GRAND_PIANO_BRACE_REF_Y_BOTTOM - GRAND_PIANO_BRACE_REF_Y_TOP

/** In reference coords: inner edge of the brace toward the stave (right side of glyph). */
export const GRAND_PIANO_BRACE_ANCHOR_X = 18

/** Comma-separated d (same for fill and stroke layer in the source SVG). */
export const GRAND_PIANO_BRACE_D =
  'M18,149C-4.8,169.4,31.2,186.23,6,200C31.2,213.77,-4.8,230.6,18,251C-6,230.6,22.8,213.77,6,200C22.8,186.23,-6,169.4,18,149'

/**
 * Map reference 149–251 y and local x to score user space: align top to y1, span to y2−y1,
 * and put reference x=anchorXRef at `anchorX` in score space.
 */
export function grandPianoBraceTransform(
  anchorX: number,
  y1: number,
  y2: number,
  anchorXRef: number = GRAND_PIANO_BRACE_ANCHOR_X,
): string {
  const h = GRAND_PIANO_BRACE_REF_HEIGHT
  if (!Number.isFinite(anchorX) || !Number.isFinite(y1) || !Number.isFinite(y2) || h <= 0) {
    return 'translate(0 0) scale(1)'
  }
  const span = y2 - y1
  if (span <= 0) {
    return 'translate(0 0) scale(1)'
  }
  const s = span / h
  const tx = anchorX - anchorXRef * s
  const ty = y1 - GRAND_PIANO_BRACE_REF_Y_TOP * s
  return `translate(${tx} ${ty}) scale(${s})`
}
