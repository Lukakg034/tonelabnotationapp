import { durationToBeats } from '../music/durationUtils'
import { measureHasRoomFor } from '../music/measureUtils'
import type { Accidental, Clef, Cursor, Meter, Note, Score, ScoreKeySignature, Staff } from '../types/musicTypes'
import type { ToolSelection } from './initialScore'

function getStaffAt(score: Score, staffIndex: number): Staff | null {
  return score.systems[0]?.staves[staffIndex] ?? null
}

function cloneScore(score: Score): Score {
  return structuredClone(score)
}

/** Placeholder pitch for rests (glyph ignores vertical pitch). */
const REST_PLACEHOLDER_PITCH = 'B4'

/**
 * Build a note for insert from toolbar + computed pitch (Phase 2B: pitch from staff Y for notes).
 */
export function noteFromInsert(
  tool: ToolSelection,
  pitchForNote: string,
  pendingAccidental: Accidental | null,
  pendingDots: number,
): Note {
  if (tool.duration == null) {
    throw new Error('noteFromInsert requires a selected duration')
  }
  const d = tool.duration
  const dots = pendingDots > 0 ? Math.min(2, pendingDots) : undefined
  const voice = tool.voice >= 1 ? tool.voice : 1
  if (tool.isRest) {
    const r: Note = {
      pitch: REST_PLACEHOLDER_PITCH,
      duration: d,
      type: 'rest',
      voice,
    }
    if (dots) r.dots = dots
    return r
  }
  const note: Note = {
    pitch: pitchForNote,
    duration: d,
    type: 'note',
    voice,
  }
  if (pendingAccidental) note.accidental = pendingAccidental
  if (dots) note.dots = dots
  return note
}

/** Insert `note` at `cursor.noteIndex`; advance cursor after the new note. */
export function applyInsertNote(
  score: Score,
  cursor: Cursor,
  note: Note,
): { score: Score; cursor: Cursor } | null {
  const staff = getStaffAt(score, cursor.staffIndex)
  if (!staff) return null
  const measure = staff.measures[cursor.measureIndex]
  if (!measure) return null

  const beats = durationToBeats(note.duration, note.dots ?? 0)
  if (!measureHasRoomFor(measure, beats)) return null

  const next = cloneScore(score)
  const m = next.systems[0].staves[cursor.staffIndex].measures[cursor.measureIndex]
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

export function applyAugmentDotBeforeCursor(score: Score, cursor: Cursor): Score | null {
  if (cursor.noteIndex <= 0) return null
  const staff = getStaffAt(score, cursor.staffIndex)
  if (!staff) return null
  const measure = staff.measures[cursor.measureIndex]
  if (!measure) return null
  const idx = cursor.noteIndex - 1
  const target = measure.notes[idx]
  if (!target) return null
  const nextDots = Math.min(2, (target.dots ?? 0) + 1)
  const next = cloneScore(score)
  const m = next.systems[0].staves[cursor.staffIndex].measures[cursor.measureIndex]
  const notes = [...m.notes]
  notes[idx] = { ...notes[idx], dots: nextDots }
  m.notes = notes
  return next
}

export function applySetAccidentalBeforeCursor(
  score: Score,
  cursor: Cursor,
  accidental: Accidental,
): Score | null {
  if (cursor.noteIndex <= 0) return null
  const staff = getStaffAt(score, cursor.staffIndex)
  if (!staff) return null
  const measure = staff.measures[cursor.measureIndex]
  if (!measure) return null
  const idx = cursor.noteIndex - 1
  const target = measure.notes[idx]
  if (!target || target.type === 'rest') return null
  const next = cloneScore(score)
  const m = next.systems[0].staves[cursor.staffIndex].measures[cursor.measureIndex]
  const notes = [...m.notes]
  notes[idx] = { ...notes[idx], accidental }
  m.notes = notes
  return next
}

/** Set time signature on `fromMeasureIndex` and all following measures on every staff. */
export function applySetScoreKeySignature(
  score: Score,
  keySignature: ScoreKeySignature,
): Score | null {
  const next = cloneScore(score)
  next.keySignature = keySignature
  return next
}

export function applySetStaffClef(
  score: Score,
  staffIndex: number,
  clef: Clef,
): Score | null {
  const st = score.systems[0]?.staves[staffIndex]
  if (!st) return null
  const next = cloneScore(score)
  next.systems[0].staves[staffIndex] = { ...st, clef }
  return next
}

export function applySetTimeSignatureFromMeasure(
  score: Score,
  fromMeasureIndex: number,
  meter: Meter,
): Score | null {
  const first = score.systems[0]?.staves[0]
  if (!first || fromMeasureIndex < 0 || fromMeasureIndex >= first.measures.length) return null
  const next = cloneScore(score)
  for (const sys of next.systems) {
    for (const staff of sys.staves) {
      for (let i = fromMeasureIndex; i < staff.measures.length; i++) {
        staff.measures[i] = { ...staff.measures[i], timeSignature: meter }
      }
    }
  }
  return next
}

export function applyAddInstrumentStaff(score: Score): Score | null {
  const sys = score.systems[0]
  if (!sys || sys.staves.length === 0) return null
  const ref = sys.staves[0]
  const measures = ref.measures.map((m) => ({
    timeSignature: m.timeSignature,
    notes: [] as Note[],
  }))
  const next = cloneScore(score)
  next.systems[0].staves.push({ clef: ref.clef, measures })
  return next
}

/** Remove note before insert slot; cursor moves to that slot. */
export function applyDeleteNote(
  score: Score,
  cursor: Cursor,
): { score: Score; cursor: Cursor } | null {
  if (cursor.noteIndex <= 0) return null
  const staff = getStaffAt(score, cursor.staffIndex)
  if (!staff) return null
  const next = cloneScore(score)
  const m = next.systems[0].staves[cursor.staffIndex].measures[cursor.measureIndex]
  const notes = [...m.notes]
  const removeAt = cursor.noteIndex - 1
  notes.splice(removeAt, 1)
  m.notes = notes
  return {
    score: next,
    cursor: { ...cursor, noteIndex: removeAt },
  }
}
