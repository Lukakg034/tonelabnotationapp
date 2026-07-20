import type { Accidental, Clef, DurationValue, Meter, Note, Score, ScoreKeySignature } from '../types/musicTypes'
import type { GhostNote } from './initialScore'
import type { ScoreItem } from '../types/newScoreWizard'

/** Phase 2 editing actions + toolbar (tool state is separate fields, not in Phase 2 doc union). */
export type AppAction =
  | { type: 'INSERT_NOTE'; payload: Note }
  | {
      type: 'MEASURE_CLICK_INSERT'
      measureIndex: number
      staffIndex: number
      payload: Note
    }
  | { type: 'DELETE_NOTE' }
  | { type: 'MOVE_CURSOR'; direction: 'left' | 'right' }
  | { type: 'SELECT_MEASURE'; measureIndex: number; staffIndex: number }
  | { type: 'SELECT_TOOL'; duration: DurationValue | null; isRest: boolean }
  | { type: 'SELECT_TOOL_VOICE'; voice: number }
  | { type: 'SET_REST_TOGGLE'; isRest: boolean }
  | { type: 'SET_GHOST_NOTE'; payload: GhostNote | null }
  | { type: 'RESET_SCORE' }
  | { type: 'SET_TIME_SIGNATURE_FROM_MEASURE'; measureIndex: number; meter: Meter }
  | { type: 'SET_PENDING_ACCIDENTAL'; payload: Accidental | null }
  | { type: 'APPLY_ACCIDENTAL_BEFORE_CURSOR'; accidental: Accidental }
  | { type: 'INIT_SCORE'; score: Score }
  | { type: 'TOGGLE_PENDING_DOTS' }
  | { type: 'APPLY_DOT_TO_NOTE_BEFORE_CURSOR' }
  | { type: 'ADD_INSTRUMENT_STAFF' }
  | { type: 'APPEND_INSTRUMENT_ITEMS'; items: ScoreItem[] }
  | { type: 'SET_SCORE_KEY_SIGNATURE'; keySignature: ScoreKeySignature }
  | { type: 'SET_STAFF_CLEF'; staffIndex: number; clef: Clef }
