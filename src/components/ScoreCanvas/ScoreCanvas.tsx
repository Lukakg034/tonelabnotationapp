import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import type { GhostNote } from '../../state/initialScore'
import { measureBandInLayerPx } from '../../music/measureLayout'
import type { Cursor, DurationValue, Score } from '../../types/musicTypes'
import { GhostNoteOverlay } from './GhostNoteOverlay'
import {
  getYFromPitch,
  mapClientYToPitch,
  svgYToCssYInLayer,
  trebleMiddleSvgY,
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
  selectedDuration: DurationValue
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
  selectedDuration,
  isRest,
  onMeasureClick,
}: Props) {
  const vexRef = useRef<HTMLDivElement>(null)
  const layerRef = useRef<HTMLDivElement>(null)
  const measureCount = score.systems[0]?.staves[0]?.measures.length ?? 0

  const [bands, setBands] = useState<{ left: number; width: number }[]>([])
  const [ghostOverlayDom, setGhostOverlayDom] = useState<{
    svg: SVGSVGElement
    layer: HTMLElement
  } | null>(null)

  const updateBands = useCallback(() => {
    const vex = vexRef.current
    const layer = layerRef.current
    if (!vex || !layer || measureCount === 0) {
      setBands([])
      return
    }
    const svg = vex.querySelector('svg')
    if (!svg) {
      setBands([])
      return
    }
    const next: { left: number; width: number }[] = []
    for (let i = 0; i < measureCount; i++) {
      const b = measureBandInLayerPx(i, svg, layer)
      if (!b) {
        setBands([])
        return
      }
      next.push(b)
    }
    setBands(next)
  }, [measureCount])

  useLayoutEffect(() => {
    updateBands()
    if (measureCount > 0) {
      requestAnimationFrame(() => {
        updateBands()
      })
    }

    const layer = layerRef.current
    const vex = vexRef.current
    if (!layer) return

    const ro = new ResizeObserver(() => {
      updateBands()
    })
    ro.observe(layer)
    if (vex) ro.observe(vex)

    return () => ro.disconnect()
  }, [updateBands, score, measureCount])

  useLayoutEffect(() => {
    const id = requestAnimationFrame(() => {
      if (ghostNote == null) {
        setGhostOverlayDom(null)
        return
      }
      const vex = vexRef.current
      const layer = layerRef.current
      const svg = vex?.querySelector('svg')
      if (!vex || !layer || !svg) {
        setGhostOverlayDom(null)
        return
      }
      setGhostOverlayDom({ svg, layer })
    })
    return () => cancelAnimationFrame(id)
  }, [ghostNote, score, bands])

  const updateGhostFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const vex = vexRef.current
      const layer = layerRef.current
      if (!vex || !layer) return
      const svg = vex.querySelector('svg')
      if (!svg) return

      const layerRect = layer.getBoundingClientRect()
      const x = clientX - layerRect.left

      if (isRest) {
        const y = svgYToCssYInLayer(trebleMiddleSvgY(), svg, layer)
        setGhostNote({ pitch: 'B4', x, y })
        setGhostOverlayDom({ svg, layer })
        return
      }

      const pitch = mapClientYToPitch(
        clientY,
        svg,
        TREBLE_METRICS,
        TREBLE_PITCHES,
      )
      const svgY = getYFromPitch(pitch, TREBLE_METRICS, TREBLE_PITCHES)
      const y = svgYToCssYInLayer(svgY, svg, layer)

      setGhostNote({ pitch, x, y })
      setGhostOverlayDom({ svg, layer })
    },
    [isRest, setGhostNote],
  )

  const handleLayerPointerLeave = useCallback(() => {
    setGhostNote(null)
    setGhostOverlayDom(null)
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

  const bandsReady = bands.length === measureCount && measureCount > 0

  return (
    <section className="score-canvas" aria-label="Notation">
      <div
        ref={layerRef}
        className="score-canvas__layer"
        onPointerLeave={handleLayerPointerLeave}
      >
        <VexRenderer ref={vexRef} score={score} />
        <div className="score-canvas__measures" role="group" aria-label="Measures">
          {bandsReady
            ? Array.from({ length: measureCount }, (_, i) => {
                const b = bands[i]!
                return (
                  <MeasureView
                    key={i}
                    label={`Measure ${i + 1}`}
                    selected={cursor.measureIndex === i}
                    style={{
                      position: 'absolute',
                      top: 0,
                      bottom: 0,
                      left: b.left,
                      width: b.width,
                    }}
                    onPointerMove={updateGhostFromPointer}
                    onPointerDown={(clientY) => handleMeasurePointer(i, clientY)}
                    onKeyboardActivate={() => handleMeasurePointer(i, null)}
                  />
                )
              })
            : null}
        </div>
        {ghostNote != null && ghostOverlayDom != null ? (
          <GhostNoteOverlay
            ghostNote={ghostNote}
            svg={ghostOverlayDom.svg}
            layerEl={ghostOverlayDom.layer}
            duration={selectedDuration}
            isRest={isRest}
          />
        ) : null}
      </div>
    </section>
  )
}
