You are building Phase 1 of a web-based Music Notation App using React + VexFlow.

## 🚨 STRICT SCOPE (DO NOT EXCEED)

This is ONLY Phase 1 MVP.

You are NOT allowed to implement:

* multiple instruments
* key signatures UI
* dynamics
* articulations
* pickup measures
* multiple staves
* playback/audio
* complex meters (only 4/4 allowed later phases)

---

## 🎯 GOAL OF PHASE 1

Build a minimal functional notation system that allows:

* 1 staff system
* 4/4 fixed time signature
* Treble clef only
* C major implicit (no key signature rendering)
* Insert notes and rests into measures
* Basic rendering using VexFlow
* Click-to-insert interaction
* Simple toolbar for note selection

---

## 🧠 CORE ARCHITECTURE RULES

### 1. Music data is the source of truth

All notation must come from a structured JS/TS state object.

DO NOT draw directly in VexFlow without state.

---

### 2. VexFlow is ONLY a renderer

* It renders state → visual notation
* It does NOT store musical logic
* It is re-rendered on state changes

---

### 3. Editing model is cursor-based

User interaction is based on a logical cursor:

* systemIndex
* staffIndex
* measureIndex
* noteIndex

---

## 📦 MINIMAL DATA MODEL

```ts
Score {
  systems: [
    {
      staves: [
        {
          clef: "treble",
          timeSignature: "4/4",
          measures: [
            {
              notes: [
                {
                  pitch: "C4",
                  duration: "q", // w, h, q, 8, 16
                  type: "note" // or "rest"
                }
              ]
            }
          ]
        }
      ]
    }
  ]
}
```

---

## 🖱️ USER INTERACTION RULES

1. User selects note value from toolbar
2. User clicks a measure
3. Note/rest is inserted into that measure
4. System validates measure duration
5. UI re-renders via VexFlow

---

## 🎨 UI REQUIREMENTS

* Top toolbar:

  * Whole note
  * Half note
  * Quarter note
  * Eighth note
  * Rest toggle

* Main canvas:

  * One system rendered with VexFlow
  * Measures aligned horizontally

---

## 🔁 RENDER RULES

* Always fully re-render staff on state update
* No incremental VexFlow patching in Phase 1
* Rendering function must be pure:
  render(scoreState) → SVG output

---

## ⚠️ VALIDATION RULES

* Measures must respect 4/4 timing
* No overflow of beats in a measure
* Invalid inserts must be rejected or adjusted

---

## 🧱 IMPLEMENTATION ORDER

1. Create data model (Score, System, Staff, Measure, Note)
2. Build React state store (useState or useReducer)
3. Build toolbar UI
4. Build click-to-select measure system
5. Implement note insertion logic
6. Connect VexFlow renderer
7. Implement full re-render on state change

---

## 🚫 DO NOT

* Do not implement playback
* Do not implement multi-staff systems
* Do not implement key signatures
* Do not implement advanced notation symbols
* Do not optimize rendering prematurely

---

## ✅ SUCCESS CRITERIA

Phase 1 is complete when:

* User can click toolbar note
* User can click a measure
* Note appears correctly in VexFlow
* System stays in valid 4/4 structure
