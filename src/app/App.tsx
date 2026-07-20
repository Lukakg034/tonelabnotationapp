import { useEffect, useState } from 'react'
import { KeySignatureEditorModal } from '../components/Editor/KeySignatureEditorModal'
import { ClefEditorModal } from '../components/Editor/ClefEditorModal'
import { LandingPage } from '../components/NewScore/LandingPage'
import { AddInstrumentModal } from '../components/NewScore/AddInstrumentModal'
import { NewScoreModal } from '../components/NewScore/NewScoreModal'
import { ScoreCanvas } from '../components/ScoreCanvas/ScoreCanvas'
import { Toolbar } from '../components/Toolbar/Toolbar'
import { keySignatureFromWizard, wizardKeyGuessFromScore } from '../music/keySignatureFromWizard'
import { setLastCompletedNewScoreDraft } from '../state/newScoreDraft'
import { parseMusicXmlToScore } from '../musicxml/parseMusicXml'
import { scoreFromNewScoreDraft } from '../state/scoreModel'
import { useScoreStore } from '../state/useScoreStore'
import type { NewScoreDraft } from '../types/newScoreWizard'
import type { DurationValue } from '../types/musicTypes'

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
  const [addInstrumentOpen, setAddInstrumentOpen] = useState(false)
  const [addInstrumentKey, setAddInstrumentKey] = useState(0)
  const [keyModalOpen, setKeyModalOpen] = useState(false)
  const [clefModalOpen, setClefModalOpen] = useState(false)

  const {
    state,
    selectTool,
    setRestToggle,
    setGhostNote,
    clickMeasure,
    deleteNote,
    moveCursor,
    initScore,
    applyAccidentalAtCursor,
    augmentDotAtCursor,
    setToolVoice,
    appendInstrumentItems,
    setScoreKeySignature,
    setStaffClef,
    setTimeSignatureFromCursorMeasure,
  } = useScoreStore()

  const activeMeter =
    state.score.systems[0]?.staves[0]?.measures[state.cursor.measureIndex]
      ?.timeSignature ?? '4/4'

  const currentStaffClef =
    state.score.systems[0]?.staves[state.cursor.staffIndex]?.clef ?? 'treble'

  const handleDurationPick = (d: DurationValue) => {
    if (state.tool.duration === d) {
      selectTool(null, state.tool.isRest)
    } else {
      selectTool(d, state.tool.isRest)
    }
  }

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
    initScore(scoreFromNewScoreDraft(draft))
    setNewScoreOpen(false)
    setPhase('editor')
  }

  const handleLoadScoreFile = (file: File) => {
    void file
      .text()
      .then((xml) => {
        const score = parseMusicXmlToScore(xml)
        if (!score) {
          window.alert('Could not read this MusicXML file.')
          return
        }
        initScore(score)
        setPhase('editor')
      })
      .catch(() => {
        window.alert('Invalid or unsupported MusicXML file.')
      })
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
            activeMeter={activeMeter}
            pendingAccidental={state.pendingAccidental}
            pendingDots={state.pendingDots}
            toolVoice={state.tool.voice}
            onSelectDuration={handleDurationPick}
            onToggleRest={setRestToggle}
            onSetMeter={setTimeSignatureFromCursorMeasure}
            onAccidental={applyAccidentalAtCursor}
            onAugmentDot={augmentDotAtCursor}
            onToolVoice={setToolVoice}
            onAddInstrument={() => {
              setAddInstrumentKey((k) => k + 1)
              setAddInstrumentOpen(true)
            }}
            onTuplet={() => undefined}
            onExportImage={() => undefined}
            onExportXml={() => undefined}
            onOpenKey={() => setKeyModalOpen(true)}
            onOpenClef={() => setClefModalOpen(true)}
          />
          <ScoreCanvas
            score={state.score}
            cursor={state.cursor}
            ghostNote={state.ghostNote}
            setGhostNote={setGhostNote}
            selectedDuration={state.tool.duration}
            isRest={state.tool.isRest}
            ghostDots={state.pendingDots}
            onMeasureClick={clickMeasure}
          />
          <p className="hint">
            Select a duration (and rest mode if needed), then click the staff to insert. Click the
            same duration again to clear the input tool. Arrow keys move the cursor; Backspace or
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

      <AddInstrumentModal
        key={addInstrumentKey}
        open={addInstrumentOpen}
        onCancel={() => setAddInstrumentOpen(false)}
        onConfirm={(items) => {
          appendInstrumentItems(items)
          setAddInstrumentOpen(false)
        }}
      />

      <KeySignatureEditorModal
        open={keyModalOpen}
        initial={wizardKeyGuessFromScore(state.score.keySignature)}
        onCancel={() => setKeyModalOpen(false)}
        onConfirm={(k) => {
          setScoreKeySignature(keySignatureFromWizard(k))
          setKeyModalOpen(false)
        }}
      />

      <ClefEditorModal
        open={clefModalOpen}
        currentClef={currentStaffClef}
        onCancel={() => setClefModalOpen(false)}
        onPick={(clef) => {
          setStaffClef(state.cursor.staffIndex, clef)
          setClefModalOpen(false)
        }}
      />
    </div>
  )
}
