# PitchMapping System – Implementation Guide

## 🎯 Goal

Design a robust and scalable **PitchMapping system** that converts user interaction (mouse input) into accurate musical pitch placement on a staff.

This system must decouple:

* UI coordinates (CSS pixels)
* SVG coordinate system
* Musical staff logic
* Pitch representation

---

## 🧠 Conceptual Pipeline

```
Mouse (clientY)
↓
SVG coordinates (scaled correctly)
↓
Staff space (lines & spaces)
↓
Pitch (C4, D4, etc.)
↓
Rendering (VexFlow)
```

---

## 📦 Module Structure

Create a new file:

```
src/utils/PitchMapping.ts
```

---

## 1. Types

```ts
export type Clef = "treble" | "bass"

export interface StaffMetrics {
  topY: number        // Y position of the top staff line in SVG space
  lineSpacing: number // distance between two staff lines
  lines: number       // usually 5
}

export interface PitchMappingConfig {
  clef: Clef
}
```

---

## 2. Pitch Arrays

Define pitch arrays ordered **top → bottom**.

```ts
export const TREBLE_PITCHES = [
  "C6","B5","A5","G5","F5","E5","D5","C5",
  "B4","A4","G4","F4","E4","D4","C4",
  "B3","A3","G3","F3","E3","D3","C3"
]

export const BASS_PITCHES = [
  "E4","D4","C4","B3","A3","G3","F3","E3",
  "D3","C3","B2","A2","G2","F2","E2",
  "D2","C2","B1","A1","G1","F1","E1"
]
```

---

## 3. Coordinate Conversion (CRITICAL FIX)

Convert browser coordinates → SVG space.

```ts
export function clientYToSvgY(
  clientY: number,
  svg: SVGSVGElement
): number {

  const rect = svg.getBoundingClientRect()

  const viewBox = svg.viewBox.baseVal
  const svgHeight = viewBox?.height || svg.height.baseVal.value

  const scaleY = svgHeight / rect.height

  return (clientY - rect.top) * scaleY
}
```

⚠️ This step fixes mismatch caused by responsive SVG scaling.

---

## 4. Y → Pitch Mapping

```ts
export function getPitchFromY(
  y: number,
  metrics: StaffMetrics,
  pitches: string[]
): string {

  const { topY, lineSpacing } = metrics

  const stepHeight = lineSpacing / 2
  const relativeY = y - topY

  const stepIndex = Math.round(relativeY / stepHeight)

  const clampedIndex = Math.max(0, Math.min(pitches.length - 1, stepIndex))

  return pitches[clampedIndex]
}
```

---

## 5. Pitch → Y (for preview)

```ts
export function getYFromPitch(
  pitch: string,
  metrics: StaffMetrics,
  pitches: string[]
): number {

  const index = pitches.indexOf(pitch)
  if (index === -1) throw new Error("Pitch not found")

  const stepHeight = metrics.lineSpacing / 2

  return metrics.topY + index * stepHeight
}
```

---

## 6. High-Level API

```ts
export function mapClientYToPitch(
  clientY: number,
  svg: SVGSVGElement,
  metrics: StaffMetrics,
  pitches: string[]
): string {

  const svgY = clientYToSvgY(clientY, svg)

  return getPitchFromY(svgY, metrics, pitches)
}
```

---

## 7. Clef-based Pitch Selection

```ts
export function getPitchArray(clef: Clef): string[] {
  switch (clef) {
    case "treble": return TREBLE_PITCHES
    case "bass": return BASS_PITCHES
  }
}
```

---

## 📐 Staff Metrics Alignment

Ensure values match your rendering logic:

```ts
export const TREBLE_METRICS: StaffMetrics = {
  topY: 80,        // must match Stave Y in renderScore.ts
  lineSpacing: 10, // must match VexFlow spacing
  lines: 5
}
```

---

## ⚠️ Common Pitfalls

### 1. Mixing coordinate systems

Do NOT use raw `clientY` for pitch mapping.

### 2. Incorrect staff metrics

Mismatch with rendering will break alignment.

### 3. SVG scaling

Always convert using `clientYToSvgY`.

---

## 🚀 Recommended Improvements

### 1. Snap Behavior (Better UX)

Replace:

```ts
Math.round(relativeY / stepHeight)
```

With:

```ts
Math.floor((relativeY + stepHeight / 2) / stepHeight)
```

This creates a “magnetic” snapping effect.

---

### 2. Support Ledger Lines

Do NOT clamp immediately:

```ts
// allow values outside pitch array
```

Instead:

* detect out-of-range indices
* render ledger lines dynamically

---

### 3. Cursor Preview System

Add a “ghost note” before placement:

* Use `getYFromPitch`
* Render preview note following cursor

---

### 4. Extend to X-axis Mapping

Future module:

```
TimeMapping.ts
```

To handle:

* note duration
* measure positioning
* rhythmic grid

---

### 5. Pitch Object Instead of String

Upgrade later:

```ts
type Pitch = {
  note: string  // C, D, E
  accidental?: "#" | "b"
  octave: number
}
```

---

### 6. Dynamic Staff Detection (Advanced)

Instead of fixed `topY`:

* detect staff position per system
* support multiple systems/pages

---

### 7. Multi-clef Support

Allow switching dynamically:

```ts
mapClientYToPitch(clientY, svg, metrics, getPitchArray(currentClef))
```

---

## 🧩 Integration Steps

1. Replace existing mapping:

   ```
   getPitchFromYPosition → mapClientYToPitch
   ```

2. Ensure access to SVG element:

   ```
   vexRef.current.querySelector("svg")
   ```

3. Pass correct `StaffMetrics`

4. Validate visually using cursor preview

---

## 🧠 Final Insight

This system transforms your editor from:

```
pixel-based guessing
```

into:

```
structured musical coordinate system
```

This is a foundational layer for:

* accurate notation input
* future editing tools
* professional-grade UX
