import type { Accidental, Cursor, DurationValue, Score } from '../types/musicTypes'
import { createEmptyScore } from './scoreModel'
import { initialCursor } from './cursorModel'

export type ToolSelection = {
  /** `null` = no note/rest duration selected; clicks move cursor only. */
  duration: DurationValue | null
  isRest: boolean
  /** Voice for the next inserted note (1-based). */
  voice: number
}

/** Ephemeral preview before click; never sent to VexFlow. */
export type GhostNote = {
  pitch: string
  x: number
  y: number
  /** Staff/clef used to interpret `pitch` (pointer hover may differ from cursor). */
  staffIndex?: number
  rowWithinStaff?: number
}

export type ScoreAppState = {
  score: Score
  cursor: Cursor
  tool: ToolSelection
  ghostNote: GhostNote | null
  /** Applied to the next inserted note when no note precedes the cursor. */
  pendingAccidental: Accidental | null
  /** Augmentation dots (0–2) for the next inserted note. */
  pendingDots: number
}

export const DEFAULT_TOOL: ToolSelection = {
  duration: null,
  isRest: false,
  voice: 1,
}

export function getInitialAppState(): ScoreAppState {
  return {
    score: createEmptyScore(),
    cursor: initialCursor(),
    tool: { ...DEFAULT_TOOL },
    ghostNote: null,
    pendingAccidental: null,
    pendingDots: 0,
  }
}
