import type { Cursor, Score } from '../types/musicTypes'
import type { DurationValue } from '../types/musicTypes'
import { createEmptyScore } from './scoreModel'
import { initialCursor } from './cursorModel'

export type ToolSelection = {
  duration: DurationValue
  isRest: boolean
}

/** Ephemeral preview before click; never sent to VexFlow. */
export type GhostNote = {
  pitch: string
  x: number
  y: number
}

export type ScoreAppState = {
  score: Score
  cursor: Cursor
  tool: ToolSelection
  ghostNote: GhostNote | null
}

export const DEFAULT_TOOL: ToolSelection = {
  duration: 'q',
  isRest: false,
}

export function getInitialAppState(): ScoreAppState {
  return {
    score: createEmptyScore(),
    cursor: initialCursor(),
    tool: { ...DEFAULT_TOOL },
    ghostNote: null,
  }
}
