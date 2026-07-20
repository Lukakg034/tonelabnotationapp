import type { Cursor, Score } from '../types/musicTypes'

function getStaff(score: Score, staffIndex: number) {
  return score.systems[0]?.staves[staffIndex]
}

/**
 * Move cursor to end of measure (append insert position).
 */
export function applySelectMeasure(
  score: Score,
  measureIndex: number,
  staffIndex: number,
): Cursor | null {
  const staff = getStaff(score, staffIndex)
  const measure = staff?.measures[measureIndex]
  if (!measure) return null
  return {
    systemIndex: 0,
    staffIndex,
    measureIndex,
    noteIndex: measure.notes.length,
  }
}

/**
 * Move one step left/right through insert slots; cross measure boundaries at ends.
 */
export function applyMoveCursor(
  score: Score,
  cursor: Cursor,
  direction: 'left' | 'right',
): Cursor {
  const staff = getStaff(score, cursor.staffIndex)
  if (!staff) return cursor
  const measures = staff.measures
  const mCount = measures.length

  if (direction === 'right') {
    const m = cursor.measureIndex
    const notes = measures[m].notes
    if (cursor.noteIndex < notes.length) {
      return { ...cursor, noteIndex: cursor.noteIndex + 1 }
    }
    if (cursor.noteIndex === notes.length && m < mCount - 1) {
      return { ...cursor, measureIndex: m + 1, noteIndex: 0 }
    }
    return cursor
  }

  const m = cursor.measureIndex
  if (cursor.noteIndex > 0) {
    return { ...cursor, noteIndex: cursor.noteIndex - 1 }
  }
  if (m > 0) {
    const prevLen = measures[m - 1].notes.length
    return { ...cursor, measureIndex: m - 1, noteIndex: prevLen }
  }
  return cursor
}
