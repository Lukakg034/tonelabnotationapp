import type { CSSProperties } from 'react'

type Props = {
  label: string
  selected: boolean
  style?: CSSProperties
  onPointerDown: (clientY: number) => void
  onPointerMove?: (
    clientX: number,
    clientY: number,
    measureIndex: number,
  ) => void
  /** Passed through to `onPointerMove` so the handler knows which measure cell fired. */
  measureIndex: number
  onKeyboardActivate: () => void
}

export function MeasureView({
  label,
  selected,
  style,
  onPointerDown,
  onPointerMove,
  onKeyboardActivate,
  measureIndex,
}: Props) {
  return (
    <button
      type="button"
      className={`measure-view${selected ? ' measure-view--selected' : ''}`}
      style={style}
      aria-label={label}
      aria-pressed={selected}
      onPointerMove={(e) => {
        onPointerMove?.(e.clientX, e.clientY, measureIndex)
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
