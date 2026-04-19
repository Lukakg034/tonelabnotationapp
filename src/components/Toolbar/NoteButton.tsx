type Props = {
  label: string
  pressed: boolean
  onClick: () => void
}

export function NoteButton({ label, pressed, onClick }: Props) {
  return (
    <button
      type="button"
      className={`note-button${pressed ? ' note-button--active' : ''}`}
      aria-pressed={pressed}
      onClick={onClick}
    >
      {label}
    </button>
  )
}
