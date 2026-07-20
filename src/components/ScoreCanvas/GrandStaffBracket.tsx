import { GRAND_PIANO_BRACE_D } from '../../music/grandPianoBracePath'
import type { GrandStaffBracePlacement } from '../../music/scoreSystemLayout'

type Props = {
  viewBox: string
  paths: GrandStaffBracePlacement[]
}

/** Grand-staff brace overlay; SVG user coords match the VexFlow SVG viewBox. */
export function GrandStaffBracket({ viewBox, paths }: Props) {
  if (paths.length === 0) return null

  return (
    <svg
      viewBox={viewBox}
      width="100%"
      height="100%"
      preserveAspectRatio="none"
      overflow="visible"
      aria-hidden
    >
      <g className="grand-staff-bracket">
        {paths.map((p) => (
          <g key={p.key} transform={p.transform}>
            <path
              d={GRAND_PIANO_BRACE_D}
              fill="#000000"
              stroke="#000000"
              strokeWidth={0}
            />
            <path
              d={GRAND_PIANO_BRACE_D}
              fill="none"
              stroke="#000000"
              strokeWidth={1}
            />
          </g>
        ))}
      </g>
    </svg>
  )
}
