import { useState } from 'react'
import { createEmptyNewScoreDraft } from '../../types/newScoreWizard'
import type { NewScoreDraft, ScoreItem } from '../../types/newScoreWizard'
import { WizardStep1 } from './WizardStep1'

type Props = {
  open: boolean
  onCancel: () => void
  onConfirm: (items: ScoreItem[]) => void
}

export function AddInstrumentModal({ open, onCancel, onConfirm }: Props) {
  const [draft, setDraft] = useState<NewScoreDraft>(() => createEmptyNewScoreDraft())
  const [poolPick, setPoolPick] = useState<'voice' | 'keyboard' | null>(null)
  const [panelSelectId, setPanelSelectId] = useState<string | null>(null)

  if (!open) return null

  const canAdd = draft.items.length > 0

  return (
    <div
      className="new-score-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-instrument-title"
    >
      <div className="new-score-modal__backdrop" onClick={onCancel} aria-hidden />
      <div className="new-score-modal__panel">
        <header className="new-score-modal__header">
          <h2 id="add-instrument-title" className="new-score-modal__title">
            Add instrument
          </h2>
        </header>
        <div className="new-score-modal__body">
          <WizardStep1
            draft={draft}
            setDraft={setDraft}
            poolPick={poolPick}
            setPoolPick={setPoolPick}
            panelSelectId={panelSelectId}
            setPanelSelectId={setPanelSelectId}
          />
        </div>
        <footer className="new-score-modal__footer">
          <button type="button" className="btn btn--ghost" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--primary"
            disabled={!canAdd}
            onClick={() => onConfirm(draft.items)}
          >
            Add to score
          </button>
        </footer>
      </div>
    </div>
  )
}
