### LEDGER LINES

## Ledger lines for ghost note

IMPORTANT: 
Ledger lines are used for notating note above and below staff, but on every other note.

Code example:

PitchMapping.ts or create new ledgerUtils.ts

```
export function getLedgerLines(
  pitch: string,
  metrics: StaffMetrics,
  pitches: readonly string[]
) {
  const index = pitches.indexOf(pitch)
  if (index === -1) return []

  const topPitchIndex = metrics.topPitchIndex ?? 0
  const stepHeight = metrics.lineSpacing / 2

  // opseg sistema (5 linija = 9 stepova: line-space-line...)
  const staffTop = topPitchIndex
  const staffBottom = topPitchIndex + (metrics.lines - 1) * 2

  const lines: number[] = []

  // iznad sistema
  if (index < staffTop) {
    for (let i = staffTop - 2; i >= index; i -= 2) {
      lines.push(metrics.topY + (i - topPitchIndex) * stepHeight)
    }
  }

  // ispod sistema
  if (index > staffBottom) {
    for (let i = staffBottom + 2; i <= index; i += 2) {
      lines.push(metrics.topY + (i - topPitchIndex) * stepHeight)
    }
  }

  return lines
}
```

Render ghost note + ledger lines
In render overlay:

```
{ghostNote && (
  <div
    style={{
      position: "absolute",
      left: ghostNote.x,
      top: ghostNote.y,
      transform: "translate(-50%, -50%)",
      pointerEvents: "none",
    }}
  >
    {/* NOTE HEAD */}
    <svg width={20} height={20}>
      <ellipse cx="10" cy="10" rx="6" ry="4" fill="black" />
    </svg>

    {/* LEDGER LINES */}
    {getLedgerLines(
      ghostNote.pitch,
      TREBLE_METRICS,
      TREBLE_PITCHES
    ).map((y, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: -10,
          top: y - ghostNote.y,
          width: 30,
          height: 2,
          background: "black",
        }}
      />
    ))}
  </div>
)}
```


