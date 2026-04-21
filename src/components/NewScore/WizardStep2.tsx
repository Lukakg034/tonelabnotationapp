import type { Dispatch, SetStateAction } from 'react'
import type { KeySignature, NewScoreDraft, TimeSignatureOption } from '../../types/newScoreWizard'
import {
  MAJOR_TONICS,
  MINOR_TONICS,
  TIME_SIGNATURE_OPTIONS,
} from '../../types/newScoreWizard'

type Props = {
  draft: NewScoreDraft
  setDraft: Dispatch<SetStateAction<NewScoreDraft>>
}

export function WizardStep2({ draft, setDraft }: Props) {
  const { keySignature, meta } = draft

  const pickKey = (tonic: string, mode: KeySignature['mode']) => {
    setDraft((d) => ({
      ...d,
      keySignature: { tonic, mode },
    }))
  }

  return (
    <div className="wizard-step2">
      <section className="wizard-card">
        <h3 className="wizard-card__title">Key signature</h3>
        <p className="wizard-card__hint">Single selection (major or minor).</p>
        <div className="wizard-key-grid">
          <span className="wizard-key-grid__label">Major</span>
          <div className="wizard-key-grid__buttons" role="radiogroup" aria-label="Major keys">
            {MAJOR_TONICS.map((tonic) => (
              <button
                key={`maj-${tonic}`}
                type="button"
                role="radio"
                aria-checked={keySignature.mode === 'major' && keySignature.tonic === tonic}
                className={
                  keySignature.mode === 'major' && keySignature.tonic === tonic
                    ? 'wizard-key-btn wizard-key-btn--active'
                    : 'wizard-key-btn'
                }
                onClick={() => pickKey(tonic, 'major')}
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
                role="radio"
                aria-checked={keySignature.mode === 'minor' && keySignature.tonic === tonic}
                className={
                  keySignature.mode === 'minor' && keySignature.tonic === tonic
                    ? 'wizard-key-btn wizard-key-btn--active'
                    : 'wizard-key-btn'
                }
                onClick={() => pickKey(tonic, 'minor')}
              >
                {tonic}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="wizard-card">
        <h3 className="wizard-card__title">Time signature</h3>
        <select
          className="wizard-select"
          value={draft.timeSignature}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              timeSignature: e.target.value as TimeSignatureOption,
            }))
          }
        >
          {TIME_SIGNATURE_OPTIONS.map((ts) => (
            <option key={ts} value={ts}>
              {ts}
            </option>
          ))}
        </select>
      </section>

      <section className="wizard-card wizard-card--row">
        <div>
          <h3 className="wizard-card__title">Tempo (BPM)</h3>
          <div className="wizard-number-row">
            <button
              type="button"
              className="wizard-stepper"
              onClick={() =>
                setDraft((d) => ({
                  ...d,
                  tempo: Math.max(20, d.tempo - 1),
                }))
              }
            >
              −
            </button>
            <input
              type="number"
              className="wizard-number"
              min={20}
              max={300}
              value={draft.tempo}
              onChange={(e) => {
                const v = Number(e.target.value)
                if (Number.isNaN(v)) return
                setDraft((d) => ({
                  ...d,
                  tempo: Math.min(300, Math.max(20, v)),
                }))
              }}
            />
            <button
              type="button"
              className="wizard-stepper"
              onClick={() =>
                setDraft((d) => ({
                  ...d,
                  tempo: Math.min(300, d.tempo + 1),
                }))
              }
            >
              +
            </button>
          </div>
        </div>
        <div>
          <h3 className="wizard-card__title">Measures</h3>
          <div className="wizard-number-row">
            <button
              type="button"
              className="wizard-stepper"
              onClick={() =>
                setDraft((d) => ({
                  ...d,
                  measures: Math.max(1, d.measures - 1),
                }))
              }
            >
              −
            </button>
            <input
              type="number"
              className="wizard-number"
              min={1}
              max={200}
              value={draft.measures}
              onChange={(e) => {
                const v = Number(e.target.value)
                if (Number.isNaN(v)) return
                setDraft((d) => ({
                  ...d,
                  measures: Math.min(200, Math.max(1, Math.floor(v))),
                }))
              }}
            />
            <button
              type="button"
              className="wizard-stepper"
              onClick={() =>
                setDraft((d) => ({
                  ...d,
                  measures: Math.min(200, d.measures + 1),
                }))
              }
            >
              +
            </button>
          </div>
        </div>
      </section>

      <section className="wizard-card">
        <h3 className="wizard-card__title">Score information</h3>
        <label className="wizard-meta-field">
          Title <span className="wizard-meta-field__req">(required)</span>
          <input
            type="text"
            value={meta.title}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                meta: { ...d.meta, title: e.target.value },
              }))
            }
            required
            autoComplete="off"
          />
        </label>
        <label className="wizard-meta-field">
          Composer
          <input
            type="text"
            value={meta.composer ?? ''}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                meta: { ...d.meta, composer: e.target.value },
              }))
            }
            autoComplete="off"
          />
        </label>
        <label className="wizard-meta-field">
          Subtitle
          <input
            type="text"
            value={meta.subtitle ?? ''}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                meta: { ...d.meta, subtitle: e.target.value },
              }))
            }
            autoComplete="off"
          />
        </label>
        <label className="wizard-meta-field">
          Description
          <textarea
            rows={3}
            value={meta.description ?? ''}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                meta: { ...d.meta, description: e.target.value },
              }))
            }
          />
        </label>
      </section>
    </div>
  )
}
