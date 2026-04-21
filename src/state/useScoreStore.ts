import { useCallback, useReducer, useRef, useEffect } from 'react'
import type { AppAction } from './actions'
import { applyMoveCursor, applySelectMeasure } from './cursorReducer'
import type { GhostNote, ScoreAppState } from './initialScore'
import { DEFAULT_TOOL, getInitialAppState } from './initialScore'
import {
  getPitchFromY,
  mapClientYToPitch,
  TREBLE_METRICS,
  TREBLE_PITCHES,
  trebleMiddleSvgY,
} from '../utils/PitchMapping'
import { applyDeleteNote, applyInsertNote, noteFromInsert } from './scoreReducer'
import { createEmptyScore } from './scoreModel'
import { initialCursor } from './cursorModel'
import type { DurationValue } from '../types/musicTypes'

export type { GhostNote, ScoreAppState, ToolSelection } from './initialScore'

function reducer(state: ScoreAppState, action: AppAction): ScoreAppState {
  switch (action.type) {
    case 'SELECT_TOOL':
      return {
        ...state,
        tool: { duration: action.duration, isRest: action.isRest },
        ghostNote: action.isRest ? null : state.ghostNote,
      }
    case 'SET_REST_TOGGLE':
      return {
        ...state,
        tool: { ...state.tool, isRest: action.isRest },
        ghostNote: action.isRest ? null : state.ghostNote,
      }
    case 'SELECT_MEASURE': {
      const cursor = applySelectMeasure(state.score, action.measureIndex)
      if (!cursor) return state
      return { ...state, cursor }
    }
    case 'INSERT_NOTE': {
      const result = applyInsertNote(state.score, state.cursor, action.payload)
      if (!result) return state
      return {
        ...state,
        score: result.score,
        cursor: result.cursor,
        ghostNote: null,
      }
    }
    case 'SET_GHOST_NOTE':
      return { ...state, ghostNote: action.payload }
    case 'DELETE_NOTE': {
      const result = applyDeleteNote(state.score, state.cursor)
      if (!result) return state
      return { ...state, score: result.score, cursor: result.cursor }
    }
    case 'MOVE_CURSOR': {
      const cursor = applyMoveCursor(state.score, state.cursor, action.direction)
      return { ...state, cursor }
    }
    case 'RESET_SCORE':
      return {
        score: createEmptyScore(),
        cursor: initialCursor(),
        tool: { ...DEFAULT_TOOL },
        ghostNote: null,
      }
  }
}

export function useScoreStore() {
  const [state, dispatch] = useReducer(reducer, getInitialAppState())
  const toolRef = useRef(state.tool)
  const ghostNoteRef = useRef(state.ghostNote)
  useEffect(() => {
    toolRef.current = state.tool
  }, [state.tool])
  useEffect(() => {
    ghostNoteRef.current = state.ghostNote
  }, [state.ghostNote])

  const selectTool = useCallback((duration: DurationValue, isRest: boolean) => {
    dispatch({ type: 'SELECT_TOOL', duration, isRest })
  }, [])

  const setRestToggle = useCallback((isRest: boolean) => {
    dispatch({ type: 'SET_REST_TOGGLE', isRest })
  }, [])

  const setGhostNote = useCallback((payload: GhostNote | null) => {
    dispatch({ type: 'SET_GHOST_NOTE', payload })
  }, [])

  const clickMeasure = useCallback(
    (
      measureIndex: number,
      clientY: number | null,
      svg: SVGSVGElement | null,
    ) => {
      dispatch({ type: 'SELECT_MEASURE', measureIndex })
      const tool = toolRef.current

      let pitch: string
      if (tool.isRest) {
        pitch = 'B4'
      } else if (clientY != null && svg != null) {
        const mapped = mapClientYToPitch(
          clientY,
          svg,
          TREBLE_METRICS,
          TREBLE_PITCHES,
        )
        const ghost = ghostNoteRef.current
        pitch =
          ghost !== null && ghost.pitch === mapped ? ghost.pitch : mapped
      } else {
        pitch = getPitchFromY(trebleMiddleSvgY(), TREBLE_METRICS, TREBLE_PITCHES)
      }

      dispatch({
        type: 'INSERT_NOTE',
        payload: noteFromInsert(tool, pitch),
      })
    },
    [],
  )

  const deleteNote = useCallback(() => {
    dispatch({ type: 'DELETE_NOTE' })
  }, [])

  const moveCursor = useCallback((direction: 'left' | 'right') => {
    dispatch({ type: 'MOVE_CURSOR', direction })
  }, [])

  const resetScore = useCallback(() => {
    dispatch({ type: 'RESET_SCORE' })
  }, [])

  return {
    state,
    selectTool,
    setRestToggle,
    setGhostNote,
    clickMeasure,
    deleteNote,
    moveCursor,
    resetScore,
  }
}
