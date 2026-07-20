import type { GhostNote } from '../../state/initialScore'
import { getLedgerLines } from '../../music/ledgerUtils'
import type { DurationValue } from '../../types/musicTypes'
import { getYFromPitch, svgYToCssYInLayer } from '../../utils/PitchMapping'
import type { StaffMetrics } from '../../utils/PitchMapping'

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
  /** Augmentation dots preview for the next insert (0–2). */
  ghostDots: number
  stemDown: boolean
  metrics: StaffMetrics
  pitches: readonly string[]
}

/** Ghost preview: duration-aware note or rest; layer coords match svgYToCssYInLayer. */
export function GhostNoteOverlay({
  ghostNote,
  svg,
  layerEl,
  duration,
  isRest,
  ghostDots,
  stemDown,
  metrics,
  pitches,
}: OverlayProps) {
  if (isRest) {
    return (
      <GhostRestOverlay ghostNote={ghostNote} duration={duration} ghostDots={ghostDots} />
    )
  }

  return (
    <GhostNoteShape
      ghostNote={ghostNote}
      svg={svg}
      layerEl={layerEl}
      duration={duration}
      ghostDots={ghostDots}
      stemDown={stemDown}
      metrics={metrics}
      pitches={pitches}
    />
  )
}

function GhostAugmentationDots({
  count,
  cx,
  cy,
}: {
  count: number
  cx: number
  cy: number
}) {
  if (count <= 0) return null
  const start = cx + 4
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <circle
          key={i}
          cx={start + i * 7}
          cy={cy}
          r={2.2}
          fill="currentColor"
          opacity={0.85}
        />
      ))}
    </>
  )
}

function GhostRestOverlay({
  ghostNote,
  duration,
  ghostDots,
}: {
  ghostNote: GhostNote
  duration: DurationValue
  ghostDots: number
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
          <GhostAugmentationDots count={ghostDots} cx={vb.w * 0.35} cy={vb.h - 6} />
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
  ghostDots,
  stemDown,
  metrics,
  pitches,
}: {
  ghostNote: GhostNote
  svg: SVGSVGElement
  layerEl: HTMLElement
  duration: DurationValue
  ghostDots: number
  stemDown: boolean
  metrics: StaffMetrics
  pitches: readonly string[]
}) {
  const noteSvgY = getYFromPitch(ghostNote.pitch, metrics, pitches)
  const ledgerSvgYs = getLedgerLines(ghostNote.pitch, metrics, pitches)

  const noteLayerY = svgYToCssYInLayer(noteSvgY, svg, layerEl)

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
          <GhostAugmentationDots count={ghostDots} cx={NX + HEAD_RX} cy={NY + HEAD_RY + 10} />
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
