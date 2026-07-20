import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { GhostNote } from '../../state/initialScore'
import { measureCellInLayerPx } from '../../music/measureLayout'
import { SCORE_CANVAS_MAX_WIDTH } from '../../music/staffGrid'
import {
  grandStaffBracePlacements,
  measureRowCol,
  scoreSvgHeight,
  scoreSvgWidth,
  staffRowFromSvgY,
} from '../../music/scoreSystemLayout'
import type { Cursor, DurationValue, Score } from '../../types/musicTypes'
import { GhostNoteOverlay } from './GhostNoteOverlay'
import {
  clientYToSvgY,
  getGhostStemDown,
  getPitchArray,
  getYFromPitch,
  mapClientYToPitch,
  middleStaffSvgY,
  staffMetricsForWrappedStaffRow,
  svgYToCssYInLayer,
} from '../../utils/PitchMapping'
import type { StaffMetrics } from '../../utils/PitchMapping'
import { VexRenderer } from '../VexRenderer/VexRenderer'
import { GrandStaffBracket } from './GrandStaffBracket'
import { MeasureView } from './MeasureView'

type Props = {
  score: Score
  cursor: Cursor
  ghostNote: GhostNote | null
  setGhostNote: (note: GhostNote | null) => void
  selectedDuration: DurationValue | null
  isRest: boolean
  ghostDots: number
  onMeasureClick: (
    measureIndex: number,
    staffIndex: number,
    clientY: number | null,
    svg: SVGSVGElement | null,
    metrics: StaffMetrics,
    pitches: readonly string[],
  ) => void
}

export function ScoreCanvas({
  score,
  cursor,
  ghostNote,
  setGhostNote,
  selectedDuration,
  isRest,
  ghostDots,
  onMeasureClick,
}: Props) {
  const vexRef = useRef<HTMLDivElement>(null)
  const layerRef = useRef<HTMLDivElement>(null)
  const staffList = useMemo(
    () => score.systems[0]?.staves ?? [],
    [score],
  )
  const staffCount = Math.max(1, staffList.length)
  const measureCount = staffList[0]?.measures.length ?? 0

  const [bands, setBands] = useState<{
    left: number
    top: number
    width: number
    height: number
  }[]>([])
  const [ghostOverlayDom, setGhostOverlayDom] = useState<{
    svg: SVGSVGElement
    layer: HTMLElement
  } | null>(null)
  const [bracketOverlay, setBracketOverlay] = useState<{
    viewBox: string
    left: number
    top: number
    width: number
    height: number
  } | null>(null)

  const bracePaths = useMemo(
    () => grandStaffBracePlacements(staffList),
    [staffList],
  )

  const resolveStaffContext = useCallback(
    (
      clientY: number | null,
      _layerEl: HTMLElement,
      svg: SVGSVGElement | null,
    ) => {
      if (clientY == null || svg == null) {
        const si = Math.min(staffCount - 1, Math.max(0, cursor.staffIndex))
        const staff = staffList[si] ?? staffList[0]
        const clef = staff?.clef ?? 'treble'
        const rowWithinStaff = measureRowCol(cursor.measureIndex).row
        return {
          staffIndex: si,
          rowWithinStaff,
          metrics: staffMetricsForWrappedStaffRow(si, rowWithinStaff, staffList),
          pitches: getPitchArray(clef),
        }
      }
      const svgY = clientYToSvgY(clientY, svg)
      const { staffIndex, rowWithinStaff } = staffRowFromSvgY(svgY, staffList)
      const staff = staffList[staffIndex]
      const clef = staff?.clef ?? 'treble'
      return {
        staffIndex,
        rowWithinStaff,
        metrics: staffMetricsForWrappedStaffRow(
          staffIndex,
          rowWithinStaff,
          staffList,
        ),
        pitches: getPitchArray(clef),
      }
    },
    [cursor.measureIndex, cursor.staffIndex, staffCount, staffList],
  )

  const updateBands = useCallback(() => {
    const vex = vexRef.current
    const layer = layerRef.current
    if (!vex || !layer || measureCount === 0) {
      setBands([])
      setBracketOverlay(null)
      return
    }
    const svg = vex.querySelector('svg')
    if (!svg) {
      setBands([])
      setBracketOverlay(null)
      return
    }
    const next: { left: number; top: number; width: number; height: number }[] =
      []
    for (let i = 0; i < measureCount; i++) {
      const b = measureCellInLayerPx(i, svg, layer, staffList)
      if (!b) {
        setBands([])
        setBracketOverlay(null)
        return
      }
      next.push(b)
    }
    setBands(next)

    const vb = svg.viewBox?.baseVal
    const W =
      vb && vb.width > 0 ? vb.width : svg.width.baseVal.value
    const H =
      vb && vb.height > 0 ? vb.height : svg.height.baseVal.value
    if (!Number.isFinite(W) || W <= 0 || !Number.isFinite(H) || H <= 0) {
      setBracketOverlay(null)
      return
    }
    const rawVb = svg.getAttribute('viewBox')?.trim() ?? `0 0 ${W} ${H}`
    const segs = rawVb
      .split(/[\s,]+/)
      .map((n) => Number.parseFloat(n))
      .filter((n) => !Number.isNaN(n))
    const origMinX = segs[0] ?? 0
    const minY = segs[1] ?? 0
    const origWbW = segs[2] ?? W
    const origWbH = segs[3] ?? H
    /** Extra user-space on the left for the grand-staff brace; keep same right edge as Vex. */
    const grandStaffViewBoxMinX = -20
    const viewBoxW = origMinX + origWbW - grandStaffViewBoxMinX
    const viewBox = `${grandStaffViewBoxMinX} ${minY} ${viewBoxW} ${origWbH}`
    const svgRect = svg.getBoundingClientRect()
    const layerRect = layer.getBoundingClientRect()
    if (svgRect.width <= 0 || svgRect.height <= 0) {
      setBracketOverlay(null)
      return
    }
    setBracketOverlay({
      viewBox,
      left: svgRect.left - layerRect.left,
      top: svgRect.top - layerRect.top,
      width: svgRect.width,
      height: svgRect.height,
    })
  }, [measureCount, staffList])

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
    (clientX: number, clientY: number, measureIndex: number) => {
      const vex = vexRef.current
      const layer = layerRef.current
      if (!vex || !layer) return
      const svg = vex.querySelector('svg')
      if (!svg) return

      const layerRect = layer.getBoundingClientRect()
      const x = clientX - layerRect.left
      const rowForMeasure = measureRowCol(measureIndex).row
      const { staffIndex } = resolveStaffContext(clientY, layer, svg)
      const staff = staffList[staffIndex] ?? staffList[0]
      const clef = staff?.clef ?? 'treble'
      const metrics = staffMetricsForWrappedStaffRow(
        staffIndex,
        rowForMeasure,
        staffList,
      )
      const pitches = getPitchArray(clef)

      if (selectedDuration == null) {
        return
      }

      if (isRest) {
        const y = svgYToCssYInLayer(middleStaffSvgY(metrics), svg, layer)
        setGhostNote({
          pitch: 'B4',
          x,
          y,
          staffIndex,
          rowWithinStaff: rowForMeasure,
        })
        setGhostOverlayDom({ svg, layer })
        return
      }

      const pitch = mapClientYToPitch(clientY, svg, metrics, pitches)
      const svgY = getYFromPitch(pitch, metrics, pitches)
      const y = svgYToCssYInLayer(svgY, svg, layer)

      setGhostNote({
        pitch,
        x,
        y,
        staffIndex,
        rowWithinStaff: rowForMeasure,
      })
      setGhostOverlayDom({ svg, layer })
    },
    [isRest, resolveStaffContext, selectedDuration, setGhostNote, staffList],
  )

  const handleLayerPointerLeave = useCallback(() => {
    setGhostNote(null)
    setGhostOverlayDom(null)
  }, [setGhostNote])

  const handleMeasurePointer = useCallback(
    (measureIndex: number, clientY: number | null) => {
      const el = vexRef.current
      const layer = layerRef.current
      if (!el || !layer) return
      const svg = el.querySelector('svg')
      const rowForMeasure = measureRowCol(measureIndex).row
      const { staffIndex } = resolveStaffContext(clientY, layer, svg)
      const staff = staffList[staffIndex] ?? staffList[0]
      const clef = staff?.clef ?? 'treble'
      const metrics = staffMetricsForWrappedStaffRow(
        staffIndex,
        rowForMeasure,
        staffList,
      )
      const pitches = getPitchArray(clef)
      onMeasureClick(measureIndex, staffIndex, clientY, svg, metrics, pitches)
    },
    [onMeasureClick, resolveStaffContext, staffList],
  )

  const bandsReady = bands.length === measureCount && measureCount > 0

  const ghostStaffIndex = Math.min(
    staffCount - 1,
    Math.max(
      0,
      ghostNote?.staffIndex ?? cursor.staffIndex,
    ),
  )
  const ghostStaff = staffList[ghostStaffIndex] ?? staffList[0]
  const ghostPitches = getPitchArray(ghostStaff?.clef ?? 'treble')
  const ghostRow =
    ghostNote?.rowWithinStaff ?? measureRowCol(cursor.measureIndex).row
  const ghostMetrics = staffMetricsForWrappedStaffRow(
    ghostStaffIndex,
    ghostRow,
    staffList,
  )
  const ghostStemDown =
    ghostNote != null && !isRest
      ? getGhostStemDown(ghostNote.pitch, ghostPitches)
      : true

  const layoutW = scoreSvgWidth(staffList)
  const layoutH = scoreSvgHeight(staffList)
  const layerMinHeight = Math.max(
    220,
    layoutW > 0
      ? (layoutH / layoutW) *
        Math.min(
          SCORE_CANVAS_MAX_WIDTH,
          typeof window !== 'undefined' ? window.innerWidth - 48 : 900,
        )
      : 220,
  )

  return (
    <section className="score-canvas" aria-label="Notation">
      <div
        ref={layerRef}
        className="score-canvas__layer"
        style={{ minHeight: layerMinHeight }}
        onPointerLeave={handleLayerPointerLeave}
      >
        <div className="score-canvas__brackets">
          {bracketOverlay != null && bracePaths.length > 0 ? (
            <div
              className="score-canvas__brackets-inner"
              style={{
                position: 'absolute',
                left: bracketOverlay.left,
                top: bracketOverlay.top,
                width: bracketOverlay.width,
                height: bracketOverlay.height,
              }}
            >
              <GrandStaffBracket
                viewBox={bracketOverlay.viewBox}
                paths={bracePaths}
              />
            </div>
          ) : null}
        </div>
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
                      top: b.top,
                      left: b.left,
                      width: b.width,
                      height: b.height,
                    }}
                    measureIndex={i}
                    onPointerMove={updateGhostFromPointer}
                    onPointerDown={(clientY) => handleMeasurePointer(i, clientY)}
                    onKeyboardActivate={() => handleMeasurePointer(i, null)}
                  />
                )
              })
            : null}
        </div>
        {ghostNote != null &&
        ghostOverlayDom != null &&
        selectedDuration != null ? (
          <GhostNoteOverlay
            ghostNote={ghostNote}
            svg={ghostOverlayDom.svg}
            layerEl={ghostOverlayDom.layer}
            duration={selectedDuration}
            isRest={isRest}
            ghostDots={ghostDots}
            stemDown={ghostStemDown}
            metrics={ghostMetrics}
            pitches={ghostPitches}
          />
        ) : null}
      </div>
    </section>
  )
}
