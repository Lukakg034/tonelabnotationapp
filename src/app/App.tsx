import { useEffect } from 'react'
import { ScoreCanvas } from '../components/ScoreCanvas/ScoreCanvas'
import { Toolbar } from '../components/Toolbar/Toolbar'
import { useScoreStore } from '../state/useScoreStore'

function isEditableTarget(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false
  const tag = t.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true
  return t.isContentEditable
}

export default function App() {
  const {
    state,
    selectTool,
    setRestToggle,
    setGhostNote,
    clickMeasure,
    deleteNote,
    moveCursor,
  } = useScoreStore()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target)) return

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault()
        deleteNote()
        return
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        moveCursor('left')
        return
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        moveCursor('right')
        return
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [deleteNote, moveCursor])

  return (
    <div className="app">
      <Toolbar
        selectedDuration={state.tool.duration}
        isRest={state.tool.isRest}
        onSelectDuration={(d) => selectTool(d, false)}
        onToggleRest={setRestToggle}
      />
      <ScoreCanvas
        score={state.score}
        cursor={state.cursor}
        ghostNote={state.ghostNote}
        setGhostNote={setGhostNote}
        selectedDuration={state.tool.duration}
        isRest={state.tool.isRest}
        onMeasureClick={clickMeasure}
      />
      <p className="hint">
        Choose duration (and rest if needed), then click on the staff: vertical
        position sets pitch; the measure column sets where to insert. Arrow keys
        move the cursor; Backspace or Delete removes the note before the cursor.
      </p>
    </div>
  )
}
