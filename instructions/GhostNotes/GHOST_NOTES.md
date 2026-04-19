### Ghost notes

## Overview

Goal of the "Ghost note" system is:

While mouse movement:

- user can see note "preview" in stave;
- note is snapped to the pitch;
- note is not "commited" still
- commiting is finished by left mouse button - writen on canvas

IMPORTANT: Ghost note does not go into VexFlow data model

Instead:
Mouse move → pitch mapping → ghost state → overlay render

Code suggestion:

```
ghostNote: {
  pitch: string
  x: number
  y: number
} | null
```
Action:

```
setGhostNote: (note) => set({ ghostNote: note })
clearGhostNote: () => set({ ghostNote: null })
```

Mouse move handler (ScoreCanvas)
```
const svg = vexRef.current.querySelector("svg")

const pitch = mapClientYToPitch(
  e.clientY,
  svg,
  TREBLE_METRICS,
  TREBLE_PITCHES
)

const y = getYFromPitch(
  pitch,
  TREBLE_METRICS,
  TREBLE_PITCHES
)

setGhostNote({
  pitch,
  x: mouseX, // već imaš ili uzmi iz eventa
  y
})
```
Render (overlay layer)

```
{ghostNote && (
  <div
    style={{
      position: "absolute",
      left: ghostNote.x,
      top: ghostNote.y,
      transform: "translate(-50%, -50%)",
      pointerEvents: "none",
      opacity: 0.6,
    }}
  >
    ●
  </div>
)}
```

Snap:
```
Math.floor((relativeY + stepHeight / 2) / stepHeight)
```

Click = commit

onClick:

```
if (ghostNote) {
  addNote({
    pitch: ghostNote.pitch,
    ...
  })
}
```
