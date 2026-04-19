type Props = {
  label: string
  selected: boolean
  onPointerDown: (clientY: number) => void
  onPointerMove?: (clientX: number, clientY: number) => void
  onKeyboardActivate: () => void
}

export function MeasureView({
  label,
  selected,
  onPointerDown,
  onPointerMove,
  onKeyboardActivate,
}: Props) {
  return (
    <button
      type="button"
      className={`measure-view${selected ? ' measure-view--selected' : ''}`}
      aria-label={label}
      aria-pressed={selected}
      onPointerMove={(e) => {
        onPointerMove?.(e.clientX, e.clientY)
      }}
      onClick={(e) => {
        if (e.detail === 0) {
          onKeyboardActivate()
        } else {
          onPointerDown(e.clientY)
        }
      }}
    />
  )
}
