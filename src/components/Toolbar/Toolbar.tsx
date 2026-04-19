import type { DurationValue } from '../../types/musicTypes'
import { NoteButton } from './NoteButton'

type Props = {
  selectedDuration: DurationValue
  isRest: boolean
  onSelectDuration: (d: DurationValue) => void
  onToggleRest: (isRest: boolean) => void
}

const DURATIONS: { value: DurationValue; label: string }[] = [
  { value: 'w', label: 'Whole' },
  { value: 'h', label: 'Half' },
  { value: 'q', label: 'Quarter' },
  { value: '8', label: 'Eighth' },
]

export function Toolbar({
  selectedDuration,
  isRest,
  onSelectDuration,
  onToggleRest,
}: Props) {
  return (
    <header className="toolbar" role="toolbar" aria-label="Note input">
      <div className="toolbar__group">
        {DURATIONS.map(({ value, label }) => (
          <NoteButton
            key={value}
            label={label}
            pressed={selectedDuration === value && !isRest}
            onClick={() => onSelectDuration(value)}
          />
        ))}
      </div>
      <div className="toolbar__group">
        <NoteButton
          label="Rest"
          pressed={isRest}
          onClick={() => onToggleRest(!isRest)}
        />
      </div>
    </header>
  )
}
