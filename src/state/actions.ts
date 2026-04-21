import type { DurationValue, Note } from '../types/musicTypes'
import type { GhostNote } from './initialScore'

/** Phase 2 editing actions + toolbar (tool state is separate fields, not in Phase 2 doc union). */
export type AppAction =
  | { type: 'INSERT_NOTE'; payload: Note }
  | { type: 'DELETE_NOTE' }
  | { type: 'MOVE_CURSOR'; direction: 'left' | 'right' }
  | { type: 'SELECT_MEASURE'; measureIndex: number }
  | { type: 'SELECT_TOOL'; duration: DurationValue; isRest: boolean }
  | { type: 'SET_REST_TOGGLE'; isRest: boolean }
  | { type: 'SET_GHOST_NOTE'; payload: GhostNote | null }
  | { type: 'RESET_SCORE' }
