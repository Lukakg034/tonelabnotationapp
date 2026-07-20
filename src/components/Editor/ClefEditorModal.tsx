import type { Clef } from '../../types/musicTypes'

type Props = {
  open: boolean
  currentClef: Clef
  onCancel: () => void
  onPick: (clef: Clef) => void
}

export function ClefEditorModal({ open, currentClef, onCancel, onPick }: Props) {
  if (!open) return null

  return (
    <div className="new-score-modal" role="dialog" aria-modal="true" aria-labelledby="clef-editor-title">
      <div className="new-score-modal__backdrop" onClick={onCancel} aria-hidden />
      <div className="new-score-modal__panel new-score-modal__panel--compact">
        <header className="new-score-modal__header">
          <h2 id="clef-editor-title" className="new-score-modal__title">
            Clef
          </h2>
        </header>
        <div className="new-score-modal__body">
          <div className="clef-editor-grid">
            {(['treble', 'bass'] as const).map((c) => (
              <button
                key={c}
                type="button"
                className={
                  currentClef === c ? 'clef-editor-btn clef-editor-btn--active' : 'clef-editor-btn'
                }
                onClick={() => onPick(c)}
              >
                {c === 'treble' ? 'Treble' : 'Bass'}
              </button>
            ))}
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
