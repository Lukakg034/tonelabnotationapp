import type { DurationValue } from '../../types/musicTypes'
import { VexflowDurationIcon } from './VexflowDurationIcon'

type Props = {
  duration: DurationValue
  isRest: boolean
  pressed: boolean
  onClick: () => void
  label: string
}

export function DurationIconButton({
  duration,
  isRest,
  pressed,
  onClick,
  label,
}: Props) {
  return (
    <button
      type="button"
      className={`toolbar__dur-icon${pressed ? ' toolbar__dur-icon--active' : ''}`}
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      onClick={onClick}
    >
      <VexflowDurationIcon duration={duration} isRest={isRest} />
    </button>
  )
}
