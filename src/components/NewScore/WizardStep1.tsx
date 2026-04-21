import type { Dispatch, SetStateAction } from 'react'
import type {
  NewScoreDraft,
  ScoreItem,
  ScoreItemKeyboard,
  ScoreItemVoice,
  WizardClef,
} from '../../types/newScoreWizard'
import {
  newScoreItemId,
  sortScoreItems,
} from '../../types/newScoreWizard'

type PoolPick = 'voice' | 'keyboard' | null

type Props = {
  draft: NewScoreDraft
  setDraft: Dispatch<SetStateAction<NewScoreDraft>>
  poolPick: PoolPick
  setPoolPick: (p: PoolPick) => void
  panelSelectId: string | null
  setPanelSelectId: (id: string | null) => void
}

function updateItem(items: ScoreItem[], id: string, fn: (i: ScoreItem) => ScoreItem): ScoreItem[] {
  return items.map((i) => (i.id === id ? fn(i) : i))
}

export function WizardStep1({
  draft,
  setDraft,
  poolPick,
  setPoolPick,
  panelSelectId,
  setPanelSelectId,
}: Props) {
  const items = draft.items

  const addSelected = () => {
    if (!poolPick) return
    const voiceCount = items.filter((i) => i.type === 'voice').length
    const kbdCount = items.filter((i) => i.type === 'keyboard').length
    let next: ScoreItem
    if (poolPick === 'voice') {
      const v: ScoreItemVoice = {
        id: newScoreItemId(),
        type: 'voice',
        name: `Voice ${voiceCount + 1}`,
        clef: 'treble',
      }
      next = v
    } else {
      const k: ScoreItemKeyboard = {
        id: newScoreItemId(),
        type: 'keyboard',
        name: kbdCount === 0 ? 'Piano' : `Piano ${kbdCount + 1}`,
        clefs: ['treble', 'bass'],
      }
      next = k
    }
    setDraft((d) => ({
      ...d,
      items: sortScoreItems([...d.items, next]),
    }))
    setPanelSelectId(next.id)
  }

  const removeSelected = () => {
    if (!panelSelectId) return
    setDraft((d) => ({
      ...d,
      items: d.items.filter((i) => i.id !== panelSelectId),
    }))
    setPanelSelectId(null)
  }

  const setVoiceField = (id: string, patch: Partial<Pick<ScoreItemVoice, 'name' | 'clef'>>) => {
    setDraft((d) => ({
      ...d,
      items: updateItem(d.items, id, (i) =>
        i.type === 'voice' ? { ...i, ...patch } : i,
      ),
    }))
  }

  const setKeyboardField = (
    id: string,
    patch: Partial<Pick<ScoreItemKeyboard, 'name' | 'clefs'>>,
  ) => {
    setDraft((d) => ({
      ...d,
      items: updateItem(d.items, id, (i) =>
        i.type === 'keyboard' ? { ...i, ...patch } : i,
      ),
    }))
  }

  const keyboardClefValue = (k: ScoreItemKeyboard): string => {
    const [a, b] = k.clefs
    return `${a}+${b}`
  }

  const parseKeyboardClefs = (v: string): ScoreItemKeyboard['clefs'] => {
    if (v === 'treble+treble') return ['treble', 'treble']
    if (v === 'bass+bass') return ['bass', 'bass']
    return ['treble', 'bass']
  }

  return (
    <div className="wizard-step1">
      <div className="wizard-step1__instruments">
        <h3 className="wizard-step1__heading">Instruments</h3>
        <button
          type="button"
          className={`wizard-pool-item${poolPick === 'voice' ? ' wizard-pool-item--active' : ''}`}
          onClick={() => setPoolPick('voice')}
        >
          Voice (single staff)
        </button>
        <button
          type="button"
          className={`wizard-pool-item${poolPick === 'keyboard' ? ' wizard-pool-item--active' : ''}`}
          onClick={() => setPoolPick('keyboard')}
        >
          Keyboard (2 staves)
        </button>
      </div>

      <div className="wizard-step1__transfer" aria-label="Transfer">
        <button type="button" className="wizard-transfer-btn" onClick={addSelected} disabled={!poolPick}>
          Add →
        </button>
        <button
          type="button"
          className="wizard-transfer-btn"
          onClick={removeSelected}
          disabled={!panelSelectId}
        >
          ← Remove
        </button>
      </div>

      <div className="wizard-step1__score">
        <h3 className="wizard-step1__heading">Score</h3>
        <div className="wizard-score-cards" role="list">
          {items.length === 0 ? (
            <p className="wizard-score-cards__empty">Add voices or keyboard from the left.</p>
          ) : (
            items.map((item) => {
              const selected = item.id === panelSelectId
              if (item.type === 'voice') {
                return (
                  <div
                    key={item.id}
                    role="listitem"
                    className={`score-item-card${selected ? ' score-item-card--selected' : ''}`}
                  >
                    <button
                      type="button"
                      className="score-item-card__select-hit"
                      onClick={() => setPanelSelectId(item.id)}
                    >
                      Voice
                    </button>
                    <label className="score-item-card__field">
                      Name
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => setVoiceField(item.id, { name: e.target.value })}
                      />
                    </label>
                    <label className="score-item-card__field">
                      Clef
                      <select
                        value={item.clef}
                        onChange={(e) =>
                          setVoiceField(item.id, { clef: e.target.value as WizardClef })
                        }
                      >
                        <option value="treble">Treble</option>
                        <option value="bass">Bass</option>
                      </select>
                    </label>
                    <button
                      type="button"
                      className="score-item-card__remove"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => {
                        setDraft((d) => ({
                          ...d,
                          items: d.items.filter((i) => i.id !== item.id),
                        }))
                        if (panelSelectId === item.id) setPanelSelectId(null)
                      }}
                    >
                      ×
                    </button>
                  </div>
                )
              }
              return (
                <div
                  key={item.id}
                  role="listitem"
                  className={`score-item-card score-item-card--keyboard${selected ? ' score-item-card--selected' : ''}`}
                >
                  <button
                    type="button"
                    className="score-item-card__select-hit"
                    onClick={() => setPanelSelectId(item.id)}
                  >
                    Keyboard
                  </button>
                  <label className="score-item-card__field">
                    Name
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) => setKeyboardField(item.id, { name: e.target.value })}
                    />
                  </label>
                  <label className="score-item-card__field">
                    Clefs
                    <select
                      value={keyboardClefValue(item)}
                      onChange={(e) =>
                        setKeyboardField(item.id, { clefs: parseKeyboardClefs(e.target.value) })
                      }
                    >
                      <option value="treble+bass">Treble + Bass</option>
                      <option value="treble+treble">Treble + Treble</option>
                      <option value="bass+bass">Bass + Bass</option>
                    </select>
                  </label>
                  <button
                    type="button"
                    className="score-item-card__remove"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => {
                      setDraft((d) => ({
                        ...d,
                        items: d.items.filter((i) => i.id !== item.id),
                      }))
                      if (panelSelectId === item.id) setPanelSelectId(null)
                    }}
                  >
                    ×
                  </button>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
