import type { KeySignature } from '../../types/newScoreWizard'
import { MAJOR_TONICS, MINOR_TONICS } from '../../types/newScoreWizard'

type Props = {
  open: boolean
  initial: KeySignature
  onCancel: () => void
  onConfirm: (key: KeySignature) => void
}

export function KeySignatureEditorModal({
  open,
  initial,
  onCancel,
  onConfirm,
}: Props) {
  if (!open) return null
  const k = initial

  const pick = (tonic: string, mode: KeySignature['mode']) => {
    onConfirm({ tonic, mode })
  }

  return (
    <div className="new-score-modal" role="dialog" aria-modal="true" aria-labelledby="key-sig-editor-title">
      <div className="new-score-modal__backdrop" onClick={onCancel} aria-hidden />
      <div className="new-score-modal__panel">
        <header className="new-score-modal__header">
          <h2 id="key-sig-editor-title" className="new-score-modal__title">
            Key signature
          </h2>
        </header>
        <div className="new-score-modal__body">
          <div className="wizard-step2">
            <section className="wizard-card">
              <h3 className="wizard-card__title">Key signature</h3>
              <div className="wizard-key-grid">
                <span className="wizard-key-grid__label">Major</span>
                <div className="wizard-key-grid__buttons" role="radiogroup" aria-label="Major keys">
                  {MAJOR_TONICS.map((tonic) => (
                    <button
                      key={`maj-${tonic}`}
                      type="button"
                      className={
                        k.mode === 'major' && k.tonic === tonic
                          ? 'wizard-key-btn wizard-key-btn--active'
                          : 'wizard-key-btn'
                      }
                      onClick={() => pick(tonic, 'major')}
                    >
                      {tonic}
                    </button>
                  ))}
                </div>
              </div>
              <div className="wizard-key-grid wizard-key-grid--minor">
                <span className="wizard-key-grid__label">Minor</span>
                <div className="wizard-key-grid__buttons" role="radiogroup" aria-label="Minor keys">
                  {MINOR_TONICS.map((tonic) => (
                    <button
                      key={`min-${tonic}`}
                      type="button"
                      className={
                        k.mode === 'minor' && k.tonic === tonic
                          ? 'wizard-key-btn wizard-key-btn--active'
                          : 'wizard-key-btn'
                      }
                      onClick={() => pick(tonic, 'minor')}
                    >
                      {tonic}
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </div>
        <footer className="new-score-modal__footer">
          <button type="button" className="btn btn--ghost" onClick={onCancel}>
            Close
          </button>
        </footer>
      </div>
    </div>
  )
}
