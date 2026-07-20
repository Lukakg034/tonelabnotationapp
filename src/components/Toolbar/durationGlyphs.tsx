import type { DurationValue } from '../../types/musicTypes'

const VB = { w: 32, h: 44 }

/** Shared notehead + stem + flags for toolbar icons (not SMuFL; readable at small size). */
export function NoteGlyph({ duration }: { duration: DurationValue }) {
  const stemUp = true
  const hollow = duration === 'w' || duration === 'h'
  const flags = duration === '8' || duration === '16'
  const twoFlags = duration === '16'
  const showStem = duration !== 'w'

  const cx = 14
  const cy = 28
  const rx = 6
  const ry = 4

  return (
    <svg
      width={VB.w}
      height={VB.h}
      viewBox={`0 0 ${VB.w} ${VB.h}`}
      aria-hidden
      className="toolbar__glyph"
    >
      {showStem &&
        (stemUp ? (
          <line
            x1={cx + rx}
            y1={cy}
            x2={cx + rx}
            y2={10}
            stroke="currentColor"
            strokeWidth={1.4}
            strokeLinecap="round"
          />
        ) : (
          <line
            x1={cx - rx}
            y1={cy}
            x2={cx - rx}
            y2={36}
            stroke="currentColor"
            strokeWidth={1.4}
            strokeLinecap="round"
          />
        ))}
      {hollow ? (
        <ellipse
          cx={cx}
          cy={cy}
          rx={rx}
          ry={ry}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.35}
        />
      ) : (
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="currentColor" />
      )}
      {flags && stemUp ? (
        <>
          <path
            d="M 20 10 Q 28 16 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.2}
            strokeLinecap="round"
          />
          {twoFlags ? (
            <path
              d="M 20 16 Q 28 22 24 30"
              fill="none"
            stroke="currentColor"
            strokeWidth={1.2}
            strokeLinecap="round"
          />
          ) : null}
        </>
      ) : null}
    </svg>
  )
}

export function RestGlyph({ duration }: { duration: DurationValue }) {
  return (
    <svg
      width={VB.w}
      height={VB.h}
      viewBox={`0 0 ${VB.w} ${VB.h}`}
      aria-hidden
      className="toolbar__glyph"
    >
      {duration === 'w' ? (
        <rect x="11" y="14" width="10" height="5" rx="0.5" fill="currentColor" />
      ) : duration === 'h' ? (
        <rect x="9" y="16" width="14" height="5" rx="0.5" fill="currentColor" />
      ) : duration === 'q' ? (
        <path
          d="M 8 34 L 12 16 L 16 30 L 20 14 L 24 32"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.35}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : duration === '8' ? (
        <path
          d="M 14 10 Q 22 16 18 24 Q 14 30 20 36"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.35}
          strokeLinecap="round"
        />
      ) : (
        <>
          <path
            d="M 12 8 Q 20 14 16 22"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.35}
            strokeLinecap="round"
          />
          <path
            d="M 12 18 Q 20 24 16 32"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.35}
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  )
}
