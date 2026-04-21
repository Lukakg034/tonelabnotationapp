import type { GhostNote } from '../../state/initialScore'
import { getLedgerLines } from '../../music/ledgerUtils'
import type { DurationValue } from '../../types/musicTypes'
import {
  getTrebleGhostStemDown,
  getYFromPitch,
  svgYToCssYInLayer,
  TREBLE_METRICS,
  TREBLE_PITCHES,
} from '../../utils/PitchMapping'

const INNER_SIZE = 40
const INNER_CENTER = INNER_SIZE / 2

const VB_W = 24
const VB_H = 56
const NX = 12
const NY = 28
const STEM_LEN = 24
const STROKE_W = 1.35
const HEAD_RX = 6
const HEAD_RY = 4

type OverlayProps = {
  ghostNote: GhostNote
  svg: SVGSVGElement
  layerEl: HTMLElement
  duration: DurationValue
  isRest: boolean
}

/** Ghost preview: duration-aware note or rest; layer coords match svgYToCssYInLayer. */
export function GhostNoteOverlay({
  ghostNote,
  svg,
  layerEl,
  duration,
  isRest,
}: OverlayProps) {
  if (isRest) {
    return (
      <GhostRestOverlay ghostNote={ghostNote} duration={duration} />
    )
  }

  return (
    <GhostNoteShape
      ghostNote={ghostNote}
      svg={svg}
      layerEl={layerEl}
      duration={duration}
    />
  )
}

function GhostRestOverlay({
  ghostNote,
  duration,
}: {
  ghostNote: GhostNote
  duration: DurationValue
}) {
  const vb = { w: 36, h: 44 }
  const body = (() => {
    switch (duration) {
      case 'w':
        return (
          <>
            <rect
              x="14"
              y="8"
              width="8"
              height="5"
              rx="0.5"
              fill="currentColor"
            />
          </>
        )
      case 'h':
        return (
          <rect
            x="11"
            y="10"
            width="14"
            height="5"
            rx="0.5"
            fill="currentColor"
          />
        )
      case 'q':
        return (
          <path
            d="M 10 32 L 14 14 L 18 28 L 22 12 L 26 30"
            fill="none"
            stroke="currentColor"
            strokeWidth={STROKE_W}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )
      case '8':
        return (
          <path
            d="M 14 8 Q 22 14 18 22 Q 14 28 20 34"
            fill="none"
            stroke="currentColor"
            strokeWidth={STROKE_W}
            strokeLinecap="round"
          />
        )
      case '16':
        return (
          <>
            <path
              d="M 12 6 Q 20 12 16 20"
              fill="none"
              stroke="currentColor"
              strokeWidth={STROKE_W}
              strokeLinecap="round"
            />
            <path
              d="M 12 16 Q 20 22 16 30"
              fill="none"
              stroke="currentColor"
              strokeWidth={STROKE_W}
              strokeLinecap="round"
            />
          </>
        )
      default:
        return null
    }
  })()

  return (
    <div
      className="score-canvas__ghost"
      style={{
        left: ghostNote.x,
        top: ghostNote.y,
      }}
      aria-hidden
    >
      <div
        className="score-canvas__ghost-inner"
        style={{ width: INNER_SIZE, height: INNER_SIZE }}
      >
        <svg
          className="score-canvas__ghost-rest"
          width={vb.w}
          height={vb.h}
          viewBox={`0 0 ${vb.w} ${vb.h}`}
          aria-hidden
        >
          {body}
        </svg>
      </div>
    </div>
  )
}

function GhostNoteShape({
  ghostNote,
  svg,
  layerEl,
  duration,
}: {
  ghostNote: GhostNote
  svg: SVGSVGElement
  layerEl: HTMLElement
  duration: DurationValue
}) {
  const noteSvgY = getYFromPitch(
    ghostNote.pitch,
    TREBLE_METRICS,
    TREBLE_PITCHES,
  )
  const ledgerSvgYs = getLedgerLines(
    ghostNote.pitch,
    TREBLE_METRICS,
    TREBLE_PITCHES,
  )

  const noteLayerY = svgYToCssYInLayer(noteSvgY, svg, layerEl)
  const stemDown = getTrebleGhostStemDown(ghostNote.pitch)

  const showStem = duration !== 'w'
  const hollow = duration === 'w' || duration === 'h'
  const showFlags = duration === '8' || duration === '16'

  const stemLine =
    showStem && stemDown ? (
      <line
        x1={NX - HEAD_RX}
        y1={NY}
        x2={NX - HEAD_RX}
        y2={NY + STEM_LEN}
        stroke="currentColor"
        strokeWidth={STROKE_W}
        strokeLinecap="round"
      />
    ) : showStem ? (
      <line
        x1={NX + HEAD_RX}
        y1={NY}
        x2={NX + HEAD_RX}
        y2={NY - STEM_LEN}
        stroke="currentColor"
        strokeWidth={STROKE_W}
        strokeLinecap="round"
      />
    ) : null

  const head = hollow ? (
    <ellipse
      cx={NX}
      cy={NY}
      rx={HEAD_RX}
      ry={HEAD_RY}
      fill="none"
      stroke="currentColor"
      strokeWidth={STROKE_W}
    />
  ) : (
    <ellipse cx={NX} cy={NY} rx={HEAD_RX} ry={HEAD_RY} fill="currentColor" />
  )

  const flagEls = showStem && showFlags && (
    <GhostFlags stemDown={stemDown} duration={duration} />
  )

  return (
    <div
      className="score-canvas__ghost"
      style={{
        left: ghostNote.x,
        top: ghostNote.y,
      }}
      aria-hidden
    >
      <div
        className="score-canvas__ghost-inner"
        style={{ width: INNER_SIZE, height: INNER_SIZE }}
      >
        {ledgerSvgYs.map((lineSvgY, i) => {
          const lineLayerY = svgYToCssYInLayer(lineSvgY, svg, layerEl)
          const offsetPx = lineLayerY - noteLayerY
          return (
            <div
              key={i}
              className="score-canvas__ghost-ledger"
              style={{
                top: INNER_CENTER + offsetPx - 1,
              }}
            />
          )
        })}
        <svg
          className="score-canvas__ghost-note"
          width={VB_W}
          height={VB_H}
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          aria-hidden
        >
          {stemLine}
          {head}
          {flagEls}
        </svg>
      </div>
    </div>
  )
}

function GhostFlags({
  stemDown,
  duration,
}: {
  stemDown: boolean
  duration: DurationValue
}) {
  const two = duration === '16'
  if (stemDown) {
    const x0 = NX - HEAD_RX
    const yTip = NY + STEM_LEN
    return (
      <>
        <path
          d={`M ${x0} ${yTip} Q ${x0 + 10} ${yTip - 6} ${x0 + 9} ${yTip - 14}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={STROKE_W}
          strokeLinecap="round"
        />
        {two ? (
          <path
            d={`M ${x0} ${yTip - 9} Q ${x0 + 10} ${yTip - 15} ${x0 + 9} ${yTip - 23}`}
            fill="none"
            stroke="currentColor"
            strokeWidth={STROKE_W}
            strokeLinecap="round"
          />
        ) : null}
      </>
    )
  }
  const x0 = NX + HEAD_RX
  const yTip = NY - STEM_LEN
  return (
    <>
      <path
        d={`M ${x0} ${yTip} Q ${x0 - 10} ${yTip + 6} ${x0 - 9} ${yTip + 14}`}
        fill="none"
        stroke="currentColor"
        strokeWidth={STROKE_W}
        strokeLinecap="round"
      />
      {two ? (
        <path
          d={`M ${x0} ${yTip + 9} Q ${x0 - 10} ${yTip + 15} ${x0 - 9} ${yTip + 23}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={STROKE_W}
          strokeLinecap="round"
        />
      ) : null}
    </>
  )
}
