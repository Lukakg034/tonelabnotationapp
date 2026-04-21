### Accidentals (no toolbar yet)

Ghost state

Code example:

```
ghostNote: {
  pitch: string
  x: number
  y: number
  accidental?: "#" | "b" | "n"
}
```

Render placeholder:

```
{ghostNote.accidental && (
  <div
    style={{
      position: "absolute",
      left: -20,
      top: 0,
      fontSize: "16px",
    }}
  >
    {ghostNote.accidental === "#" ? "♯" :
     ghostNote.accidental === "b" ? "♭" : "♮"}
  </div>
)}
```

Example for accidental logic:

```
type Pitch = {
  step: "C" | "D" | "E" | "F" | "G" | "A" | "B"
  octave: number
  accidental?: "#" | "b" | "n"
}
```
