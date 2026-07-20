# Grand Staff Barline Rendering

Update barline rendering logic.

## Current issue:

Barlines are rendered per staff (treble and bass separately).

## Required behavior:

- Render ONE barline per measure for piano/keyboard score
- Barline must span from:
  - top line of treble staff
  - to bottom line of bass staff

## Implementation:

For each measure:

- x = measure start position
- yTop = trebleStaff.topLineY
- yBottom = bassStaff.bottomLineY

Draw:



## Important:

- Remove individual staff barlines
- Use shared layout system for both staves

## Data structure hint:

GrandStaff {
  trebleStaff
  bassStaff
  measures[]
}