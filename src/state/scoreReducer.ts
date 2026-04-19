import { durationToBeats } from '../music/durationUtils'
import { measureHasRoomFor } from '../music/measureUtils'
import type { Cursor, Note, Score } from '../types/musicTypes'
import type { ToolSelection } from './initialScore'

function getStaff(score: Score) {
  return score.systems[0].staves[0]
}

function cloneScore(score: Score): Score {
  return structuredClone(score)
}

/** Placeholder pitch for rests (glyph ignores vertical pitch). */
const REST_PLACEHOLDER_PITCH = 'B4'

/**
 * Build a note for insert from toolbar + computed pitch (Phase 2B: pitch from staff Y for notes).
 */
export function noteFromInsert(tool: ToolSelection, pitchForNote: string): Note {
  if (tool.isRest) {
    return {
      pitch: REST_PLACEHOLDER_PITCH,
      duration: tool.duration,
      type: 'rest',
    }
  }
  return {
    pitch: pitchForNote,
    duration: tool.duration,
    type: 'note',
  }
}

/** Insert `note` at `cursor.noteIndex`; advance cursor after the new note. */
export function applyInsertNote(
  score: Score,
  cursor: Cursor,
  note: Note,
): { score: Score; cursor: Cursor } | null {
  const staff = getStaff(score)
  const measure = staff.measures[cursor.measureIndex]
  if (!measure) return null

  const beats = durationToBeats(note.duration)
  if (!measureHasRoomFor(measure, beats)) return null

  const next = cloneScore(score)
  const m = next.systems[0].staves[0].measures[cursor.measureIndex]
  const notes = [...m.notes]
  const idx = Math.min(cursor.noteIndex, notes.length)
  notes.splice(idx, 0, note)
  m.notes = notes

  return {
    score: next,
    cursor: {
      ...cursor,
      noteIndex: idx + 1,
    },
  }
}

/** Remove note before insert slot; cursor moves to that slot. */
export function applyDeleteNote(
  score: Score,
  cursor: Cursor,
): { score: Score; cursor: Cursor } | null {
  if (cursor.noteIndex <= 0) return null
  const next = cloneScore(score)
  const m = next.systems[0].staves[0].measures[cursor.measureIndex]
  const notes = [...m.notes]
  const removeAt = cursor.noteIndex - 1
  notes.splice(removeAt, 1)
  m.notes = notes
  return {
    score: next,
    cursor: { ...cursor, noteIndex: removeAt },
  }
}
