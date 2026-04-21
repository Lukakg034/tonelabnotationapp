import { useEffect, useState } from 'react'
import { LandingPage } from '../components/NewScore/LandingPage'
import { NewScoreModal } from '../components/NewScore/NewScoreModal'
import { ScoreCanvas } from '../components/ScoreCanvas/ScoreCanvas'
import { Toolbar } from '../components/Toolbar/Toolbar'
import { setLastCompletedNewScoreDraft } from '../state/newScoreDraft'
import { useScoreStore } from '../state/useScoreStore'
import type { NewScoreDraft } from '../types/newScoreWizard'

function isEditableTarget(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false
  const tag = t.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true
  return t.isContentEditable
}

type AppPhase = 'landing' | 'editor'

export default function App() {
  const [phase, setPhase] = useState<AppPhase>('landing')
  const [newScoreOpen, setNewScoreOpen] = useState(false)
  const [newScoreWizardKey, setNewScoreWizardKey] = useState(0)

  const {
    state,
    selectTool,
    setRestToggle,
    setGhostNote,
    clickMeasure,
    deleteNote,
    moveCursor,
    resetScore,
  } = useScoreStore()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'editor') return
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
  }, [deleteNote, moveCursor, phase])

  const handleWizardDone = (draft: NewScoreDraft) => {
    setLastCompletedNewScoreDraft(draft)
    resetScore()
    setNewScoreOpen(false)
    setPhase('editor')
  }

  const handleLoadScoreFile = (file: File) => {
    void file
    window.alert('MusicXML import is not implemented yet.')
  }

  return (
    <div className="app">
      {phase === 'landing' ? (
        <LandingPage
          onNewScore={() => {
            setNewScoreWizardKey((k) => k + 1)
            setNewScoreOpen(true)
          }}
          onLoadScoreFile={handleLoadScoreFile}
        />
      ) : (
        <>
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
            Choose duration (and rest if needed), then click on the staff: vertical position sets
            pitch; the measure column sets where to insert. Arrow keys move the cursor; Backspace or
            Delete removes the note before the cursor.
          </p>
        </>
      )}

      <NewScoreModal
        key={newScoreWizardKey}
        open={newScoreOpen}
        onCancel={() => setNewScoreOpen(false)}
        onDone={handleWizardDone}
      />
    </div>
  )
}
