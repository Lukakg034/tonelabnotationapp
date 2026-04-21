import type { CSSProperties } from 'react'

type Props = {
  label: string
  selected: boolean
  style?: CSSProperties
  onPointerDown: (clientY: number) => void
  onPointerMove?: (clientX: number, clientY: number) => void
  onKeyboardActivate: () => void
}

export function MeasureView({
  label,
  selected,
  style,
  onPointerDown,
  onPointerMove,
  onKeyboardActivate,
}: Props) {
  return (
    <button
      type="button"
      className={`measure-view${selected ? ' measure-view--selected' : ''}`}
      style={style}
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
