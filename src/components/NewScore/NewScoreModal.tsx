import { useState } from 'react'
import type { NewScoreDraft } from '../../types/newScoreWizard'
import { createEmptyNewScoreDraft } from '../../types/newScoreWizard'
import { WizardStep1 } from './WizardStep1'
import { WizardStep2 } from './WizardStep2'

type Props = {
  open: boolean
  onCancel: () => void
  onDone: (draft: NewScoreDraft) => void
}

export function NewScoreModal({ open, onCancel, onDone }: Props) {
  const [step, setStep] = useState<1 | 2>(1)
  const [draft, setDraft] = useState<NewScoreDraft>(() => createEmptyNewScoreDraft())
  const [poolPick, setPoolPick] = useState<'voice' | 'keyboard' | null>(null)
  const [panelSelectId, setPanelSelectId] = useState<string | null>(null)

  if (!open) return null

  const canNext = draft.items.length > 0
  const titleOk = draft.meta.title.trim().length > 0

  const handleDone = () => {
    if (!titleOk) return
    onDone(draft)
  }

  return (
    <div className="new-score-modal" role="dialog" aria-modal="true" aria-labelledby="new-score-modal-title">
      <div className="new-score-modal__backdrop" aria-hidden />
      <div className="new-score-modal__panel">
        <header className="new-score-modal__header">
          <h2 id="new-score-modal-title" className="new-score-modal__title">
            New score — Step {step} of 2
          </h2>
        </header>

        <div className="new-score-modal__body">
          {step === 1 ? (
            <WizardStep1
              draft={draft}
              setDraft={setDraft}
              poolPick={poolPick}
              setPoolPick={setPoolPick}
              panelSelectId={panelSelectId}
              setPanelSelectId={setPanelSelectId}
            />
          ) : (
            <WizardStep2 draft={draft} setDraft={setDraft} />
          )}
        </div>

        <footer className="new-score-modal__footer">
          {step === 1 ? (
            <>
              <button type="button" className="btn btn--ghost" onClick={onCancel}>
                Cancel
              </button>
              <button type="button" className="btn btn--primary" disabled={!canNext} onClick={() => setStep(2)}>
                Next
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn btn--ghost" onClick={onCancel}>
                Cancel
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => setStep(1)}>
                Back
              </button>
              <button type="button" className="btn btn--primary" disabled={!titleOk} onClick={handleDone}>
                Done
              </button>
            </>
          )}
        </footer>
      </div>
    </div>
  )
}
