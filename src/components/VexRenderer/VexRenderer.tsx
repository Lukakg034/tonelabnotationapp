import {
  forwardRef,
  useCallback,
  useLayoutEffect,
  useRef,
  type ForwardedRef,
} from 'react'
import type { Score } from '../../types/musicTypes'
import { renderScore } from './renderScore'

type Props = {
  score: Score
}

function assignRef<T>(ref: ForwardedRef<T> | null, value: T | null) {
  if (typeof ref === 'function') ref(value)
  else if (ref) ref.current = value
}

export const VexRenderer = forwardRef<HTMLDivElement, Props>(
  function VexRenderer({ score }, ref) {
    const innerRef = useRef<HTMLDivElement | null>(null)

    const setRefs = useCallback(
      (node: HTMLDivElement | null) => {
        innerRef.current = node
        assignRef(ref, node)
      },
      [ref],
    )

    useLayoutEffect(() => {
      const el = innerRef.current
      if (!el) return

      const draw = () => {
        renderScore(el, score)
      }
      draw()

      const ro = new ResizeObserver(draw)
      ro.observe(el)
      return () => ro.disconnect()
    }, [score])

    return <div ref={setRefs} className="vex-renderer" aria-hidden />
  },
)
