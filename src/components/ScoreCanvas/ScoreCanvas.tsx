import { useCallback, useRef } from 'react'
import type { GhostNote } from '../../state/initialScore'
import type { Cursor, Score } from '../../types/musicTypes'
import {
  getYFromPitch,
  mapClientYToPitch,
  svgYToCssYInLayer,
  TREBLE_METRICS,
  TREBLE_PITCHES,
} from '../../utils/PitchMapping'
import { VexRenderer } from '../VexRenderer/VexRenderer'
import { MeasureView } from './MeasureView'

type Props = {
  score: Score
  cursor: Cursor
  ghostNote: GhostNote | null
  setGhostNote: (note: GhostNote | null) => void
  isRest: boolean
  onMeasureClick: (
    measureIndex: number,
    clientY: number | null,
    svg: SVGSVGElement | null,
  ) => void
}

export function ScoreCanvas({
  score,
  cursor,
  ghostNote,
  setGhostNote,
  isRest,
  onMeasureClick,
}: Props) {
  const vexRef = useRef<HTMLDivElement>(null)
  const layerRef = useRef<HTMLDivElement>(null)
  const measureCount = score.systems[0]?.staves[0]?.measures.length ?? 0

  const updateGhostFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      if (isRest) {
        setGhostNote(null)
        return
      }
      const vex = vexRef.current
      const layer = layerRef.current
      if (!vex || !layer) return
      const svg = vex.querySelector('svg')
      if (!svg) return

      const pitch = mapClientYToPitch(
        clientY,
        svg,
        TREBLE_METRICS,
        TREBLE_PITCHES,
      )
      const svgY = getYFromPitch(pitch, TREBLE_METRICS, TREBLE_PITCHES)
      const y = svgYToCssYInLayer(svgY, svg, layer)
      const layerRect = layer.getBoundingClientRect()
      const x = clientX - layerRect.left

      setGhostNote({ pitch, x, y })
    },
    [isRest, setGhostNote],
  )

  const handleLayerPointerLeave = useCallback(() => {
    setGhostNote(null)
  }, [setGhostNote])

  const handleMeasurePointer = useCallback(
    (measureIndex: number, clientY: number | null) => {
      const el = vexRef.current
      if (!el) return
      const svg = el.querySelector('svg')
      onMeasureClick(measureIndex, clientY, svg)
    },
    [onMeasureClick],
  )

  return (
    <section className="score-canvas" aria-label="Notation">
      <div
        ref={layerRef}
        className="score-canvas__layer"
        onPointerLeave={handleLayerPointerLeave}
      >
        <VexRenderer ref={vexRef} score={score} />
        <div className="score-canvas__measures" role="group" aria-label="Measures">
          {Array.from({ length: measureCount }, (_, i) => (
            <MeasureView
              key={i}
              label={`Measure ${i + 1}`}
              selected={cursor.measureIndex === i}
              onPointerMove={updateGhostFromPointer}
              onPointerDown={(clientY) => handleMeasurePointer(i, clientY)}
              onKeyboardActivate={() => handleMeasurePointer(i, null)}
            />
          ))}
        </div>
        {ghostNote != null && !isRest ? (
          <div
            className="score-canvas__ghost"
            style={{ left: ghostNote.x, top: ghostNote.y }}
            aria-hidden
          />
        ) : null}
      </div>
    </section>
  )
}
