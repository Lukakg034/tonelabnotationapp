import { useLayoutEffect, useRef } from 'react'
import type { DurationValue } from '../../types/musicTypes'
import { renderVexToolbarGlyphSvg } from './vexToolbarGlyph'

type Props = {
  duration: DurationValue
  isRest: boolean
}

/** VexFlow-rendered note or rest matching score rendering. */
export function VexflowDurationIcon({ duration, isRest }: Props) {
  const hostRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const host = hostRef.current
    if (!host) return
    host.replaceChildren()
    const svg = renderVexToolbarGlyphSvg(duration, isRest)
    if (svg) {
      svg.setAttribute('width', '32')
      svg.setAttribute('height', '44')
      svg.setAttribute('class', 'toolbar__glyph')
      svg.style.display = 'block'
      host.appendChild(svg)
    }
  }, [duration, isRest])

  return <div ref={hostRef} className="vexflow-toolbar-glyph-host" aria-hidden />
}
