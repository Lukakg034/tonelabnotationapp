import { useCallback, useReducer, useRef, useEffect } from 'react'
import type { AppAction } from './actions'
import { applyMoveCursor, applySelectMeasure } from './cursorReducer'
import type { GhostNote, ScoreAppState } from './initialScore'
import { DEFAULT_TOOL, getInitialAppState } from './initialScore'
import {
  getPitchFromY,
  mapClientYToPitch,
  middleStaffSvgY,
} from '../utils/PitchMapping'
import type { StaffMetrics } from '../utils/PitchMapping'
import {
  applyAddInstrumentStaff,
  applyAugmentDotBeforeCursor,
  applyDeleteNote,
  applyInsertNote,
  applySetAccidentalBeforeCursor,
  applySetScoreKeySignature,
  applySetStaffClef,
  applySetTimeSignatureFromMeasure,
  noteFromInsert,
} from './scoreReducer'
import { appendScoreItems, createEmptyScore } from './scoreModel'
import { initialCursor } from './cursorModel'
import type { Accidental, Clef, DurationValue, Meter, Score, ScoreKeySignature } from '../types/musicTypes'
import type { ScoreItem } from '../types/newScoreWizard'

export type { GhostNote, ScoreAppState, ToolSelection } from './initialScore'

function reducer(state: ScoreAppState, action: AppAction): ScoreAppState {
  switch (action.type) {
    case 'SELECT_TOOL': {
      if (action.duration == null) {
        return { ...state, tool: { ...state.tool, duration: null } }
      }
      return {
        ...state,
        tool: { ...state.tool, duration: action.duration, isRest: action.isRest },
        ghostNote: action.isRest ? null : state.ghostNote,
      }
    }
    case 'SELECT_TOOL_VOICE':
      return {
        ...state,
        tool: {
          ...state.tool,
          voice: action.voice >= 1 ? action.voice : 1,
        },
      }
    case 'SET_REST_TOGGLE':
      return {
        ...state,
        tool: { ...state.tool, isRest: action.isRest },
        ghostNote: action.isRest ? null : state.ghostNote,
      }
    case 'SELECT_MEASURE': {
      const cursor = applySelectMeasure(
        state.score,
        action.measureIndex,
        action.staffIndex,
      )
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
        pendingAccidental: null,
        pendingDots: 0,
      }
    }
    case 'MEASURE_CLICK_INSERT': {
      const cursor = applySelectMeasure(
        state.score,
        action.measureIndex,
        action.staffIndex,
      )
      if (!cursor) return state
      const result = applyInsertNote(state.score, cursor, action.payload)
      if (!result) return state
      return {
        ...state,
        score: result.score,
        cursor: result.cursor,
        ghostNote: null,
        pendingAccidental: null,
        pendingDots: 0,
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
        pendingAccidental: null,
        pendingDots: 0,
      }
    case 'INIT_SCORE':
      return {
        score: action.score,
        cursor: initialCursor(),
        tool: { ...DEFAULT_TOOL },
        ghostNote: null,
        pendingAccidental: null,
        pendingDots: 0,
      }
    case 'SET_PENDING_ACCIDENTAL':
      return { ...state, pendingAccidental: action.payload }
    case 'APPLY_ACCIDENTAL_BEFORE_CURSOR': {
      const nextScore = applySetAccidentalBeforeCursor(
        state.score,
        state.cursor,
        action.accidental,
      )
      if (!nextScore) return state
      return { ...state, score: nextScore, pendingAccidental: null }
    }
    case 'TOGGLE_PENDING_DOTS':
      return { ...state, pendingDots: state.pendingDots > 0 ? 0 : 1 }
    case 'APPLY_DOT_TO_NOTE_BEFORE_CURSOR': {
      const nextScore = applyAugmentDotBeforeCursor(state.score, state.cursor)
      if (!nextScore) return state
      return { ...state, score: nextScore }
    }
    case 'ADD_INSTRUMENT_STAFF': {
      const nextScore = applyAddInstrumentStaff(state.score)
      if (!nextScore) return state
      return { ...state, score: nextScore }
    }
    case 'APPEND_INSTRUMENT_ITEMS': {
      const nextScore = appendScoreItems(state.score, action.items)
      if (!nextScore) return state
      return { ...state, score: nextScore }
    }
    case 'SET_SCORE_KEY_SIGNATURE': {
      const nextScore = applySetScoreKeySignature(
        state.score,
        action.keySignature,
      )
      if (!nextScore) return state
      return { ...state, score: nextScore }
    }
    case 'SET_STAFF_CLEF': {
      const nextScore = applySetStaffClef(
        state.score,
        action.staffIndex,
        action.clef,
      )
      if (!nextScore) return state
      return { ...state, score: nextScore }
    }
    case 'SET_TIME_SIGNATURE_FROM_MEASURE': {
      const nextScore = applySetTimeSignatureFromMeasure(
        state.score,
        action.measureIndex,
        action.meter,
      )
      if (!nextScore) return state
      return { ...state, score: nextScore }
    }
  }
}

export function useScoreStore() {
  const [state, dispatch] = useReducer(reducer, getInitialAppState())
  const toolRef = useRef(state.tool)
  const ghostNoteRef = useRef(state.ghostNote)
  const cursorRef = useRef(state.cursor)
  const pendingAccidentalRef = useRef(state.pendingAccidental)
  const pendingDotsRef = useRef(state.pendingDots)
  useEffect(() => {
    toolRef.current = state.tool
  }, [state.tool])
  useEffect(() => {
    ghostNoteRef.current = state.ghostNote
  }, [state.ghostNote])
  useEffect(() => {
    cursorRef.current = state.cursor
  }, [state.cursor])
  useEffect(() => {
    pendingAccidentalRef.current = state.pendingAccidental
  }, [state.pendingAccidental])
  useEffect(() => {
    pendingDotsRef.current = state.pendingDots
  }, [state.pendingDots])

  const selectTool = useCallback(
    (duration: DurationValue | null, isRest: boolean) => {
      dispatch({ type: 'SELECT_TOOL', duration, isRest })
    },
    [],
  )

  const setRestToggle = useCallback((isRest: boolean) => {
    dispatch({ type: 'SET_REST_TOGGLE', isRest })
  }, [])

  const setGhostNote = useCallback((payload: GhostNote | null) => {
    dispatch({ type: 'SET_GHOST_NOTE', payload })
  }, [])

  const clickMeasure = useCallback(
    (
      measureIndex: number,
      staffIndex: number,
      clientY: number | null,
      svg: SVGSVGElement | null,
      metrics: StaffMetrics,
      pitches: readonly string[],
    ) => {
      const tool = toolRef.current
      if (tool.duration == null) {
        dispatch({ type: 'SELECT_MEASURE', measureIndex, staffIndex })
        return
      }

      let pitch: string
      if (tool.isRest) {
        pitch = 'B4'
      } else if (clientY != null && svg != null) {
        const mapped = mapClientYToPitch(clientY, svg, metrics, pitches)
        const ghost = ghostNoteRef.current
        pitch =
          ghost !== null && ghost.pitch === mapped ? ghost.pitch : mapped
      } else {
        pitch = getPitchFromY(middleStaffSvgY(metrics), metrics, pitches)
      }

      dispatch({
        type: 'MEASURE_CLICK_INSERT',
        measureIndex,
        staffIndex,
        payload: noteFromInsert(
          tool,
          pitch,
          pendingAccidentalRef.current,
          pendingDotsRef.current,
        ),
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

  const initScore = useCallback((score: Score) => {
    dispatch({ type: 'INIT_SCORE', score })
  }, [])

  const setPendingAccidental = useCallback((acc: Accidental | null) => {
    dispatch({ type: 'SET_PENDING_ACCIDENTAL', payload: acc })
  }, [])

  const applyAccidentalAtCursor = useCallback((accidental: Accidental) => {
    if (cursorRef.current.noteIndex > 0) {
      dispatch({ type: 'APPLY_ACCIDENTAL_BEFORE_CURSOR', accidental })
    } else {
      dispatch({ type: 'SET_PENDING_ACCIDENTAL', payload: accidental })
    }
  }, [])

  const augmentDotAtCursor = useCallback(() => {
    if (cursorRef.current.noteIndex > 0) {
      dispatch({ type: 'APPLY_DOT_TO_NOTE_BEFORE_CURSOR' })
    } else {
      dispatch({ type: 'TOGGLE_PENDING_DOTS' })
    }
  }, [])

  const setToolVoice = useCallback((voice: number) => {
    dispatch({ type: 'SELECT_TOOL_VOICE', voice })
  }, [])

  const addInstrumentStaff = useCallback(() => {
    dispatch({ type: 'ADD_INSTRUMENT_STAFF' })
  }, [])

  const appendInstrumentItems = useCallback((items: ScoreItem[]) => {
    dispatch({ type: 'APPEND_INSTRUMENT_ITEMS', items })
  }, [])

  const setScoreKeySignature = useCallback((keySignature: ScoreKeySignature) => {
    dispatch({ type: 'SET_SCORE_KEY_SIGNATURE', keySignature })
  }, [])

  const setStaffClef = useCallback((staffIndex: number, clef: Clef) => {
    dispatch({ type: 'SET_STAFF_CLEF', staffIndex, clef })
  }, [])

  const setTimeSignatureFromCursorMeasure = useCallback((meter: Meter) => {
    dispatch({
      type: 'SET_TIME_SIGNATURE_FROM_MEASURE',
      measureIndex: cursorRef.current.measureIndex,
      meter,
    })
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
    initScore,
    setPendingAccidental,
    applyAccidentalAtCursor,
    augmentDotAtCursor,
    setToolVoice,
    addInstrumentStaff,
    appendInstrumentItems,
    setScoreKeySignature,
    setStaffClef,
    setTimeSignatureFromCursorMeasure,
  }
}
