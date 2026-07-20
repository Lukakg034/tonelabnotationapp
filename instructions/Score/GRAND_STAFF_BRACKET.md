# Grand Staff Bracket Rendering

Create a component `GrandStaffBracket.tsx`.

## Requirements:

- Render a vertical bracket on the left side of two staves (treble + bass).
- The bracket must visually connect both staves.
- Use SVG path (not text or font).

## Positioning:

- X position: fixed offset left of staves (e.g. x = staffStartX - 20)
- Y start: top line of treble staff
- Y end: bottom line of bass staff

## Shape:

- Slightly curved bracket (not straight line)
- Similar to piano brace (like in MuseScore)

## Example SVG path:

M x1 y1
C x0 y1, x0 yMid, x1 yMid
C x0 yMid, x0 y2, x1 y2

## Notes:

- yMid = (y1 + y2) / 2
- Make curvature subtle (x0 = x1 - 10 to 15px)

## Output:

Return <path /> inside SVG group