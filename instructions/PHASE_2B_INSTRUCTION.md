# Phase 2B — Staff Position Pitch Mapping

## 🎯 Goal of Phase 2B

Phase 2B replaces fixed pitch selection with a **spatial pitch input system**.

Instead of selecting pitch from UI:
👉 pitch is derived from mouse/touch position on the staff.

This introduces a **real notation input model** similar to professional notation software.

---

# 🚨 STRICT SCOPE

This phase ONLY modifies input logic.

It MUST NOT introduce:

* playback/audio
* dynamics (p, mf, f)
* articulations
* multi-staff expansion
* engraving optimization
* harmonic analysis

---

# 🧠 CORE IDEA

We now define:

## 👉 “Staff is a pitch grid”

Vertical position = pitch
Horizontal position = time (measure + beat)

---

# 🎼 INPUT MODEL CHANGE

## BEFORE (Phase 2)

```text
User selects pitch manually → insert note
```

## NOW (Phase 2B)

```text
User clicks staff position → system calculates pitch → insert note
```

---

# 🧱 NEW CORE CONCEPT: STAFF PITCH MAPPING

Each staff is treated as a vertical pitch grid.

## Reference system:

* Staff lines = reference pitches
* Spaces = intermediate pitches
* Ledger lines = extended range (Phase 2B simplified optional)

---

# 📐 PITCH MAPPING RULE

We define a fixed mapping for treble clef:

## Treble clef reference (simplified)

```text
Top line:     F5
Space above:  G5
1st line:     E5
2nd space:    D5
2nd line:     C5
3rd space:    B4
3rd line:     A4
4th space:    G4
4th line:     F4
Bottom space: E4
```

---

# 🧠 CORE FUNCTION (REQUIRED)

## Mouse → Pitch conversion

```ts id="pmc8x2"
function getPitchFromYPosition(y: number, staffTop: number): string
```

### Responsibilities:

* convert Y coordinate into staff step index
* map step index → pitch name
* return valid pitch string (e.g. "C4")

---

# 🧱 REQUIRED FILES (Phase 2B)

```text
src/
 ├── music/
 │    ├── pitchMapping.ts   ✅ NEW
 │    ├── staffGrid.ts      ✅ NEW
 │
 ├── utils/
 │    ├── positionToPitch.ts
```

---

# ⚙️ CORE IMPLEMENTATION RULES

## 1. Click handling changes

### BEFORE:

* click → insert selectedPitch

### NOW:

* click → compute pitch from Y position → insert note

---

## 2. Insert action changes

```ts id="ins9p1"
INSERT_NOTE payload now becomes:

{
  duration: Duration;
  pitch: computedFromClick;
  type: "note" | "rest";
}
```

---

## 3. Staff coordinate system

Each staff must expose:

```ts id="scf3m2"
StaffLayout {
  topY: number;
  lineSpacing: number;
  totalHeight: number;
}
```

Used for pitch calculation.

---

# 🖱️ USER INTERACTION FLOW (UPDATED)

```text
1. user selects duration (toolbar)
2. user clicks staff position
3. system calculates Y position
4. Y → pitch conversion
5. INSERT_NOTE dispatched
6. reducer updates score
7. VexFlow renders updated staff
```

---

# 🎯 SIMPLIFIED RULES (Phase 2B)

* Only treble clef supported (for now)
* No accidentals yet (natural notes only recommended)
* No ledger line complexity required in MVP version
* One staff system only (Phase 2 constraint)

---

# 🚫 WHAT NOT TO DO

Cursor MUST NOT:

* revert to manual pitch selection UI
* hardcode pitch values like "C4"
* store pixel positions in state
* couple VexFlow coordinates with data model

---

# 🧪 SUCCESS CRITERIA

Phase 2B is complete when:

✔ user clicks different vertical positions
✔ different pitches are generated automatically
✔ notes appear at correct staff positions
✔ duration still controlled by toolbar
✔ no pitch dropdown UI exists
✔ system remains stable with 4/4 measures

---

# 🧭 DESIGN PRINCIPLE

> “Pitch is a function of space, not a selection.”

This is the foundation of real notation UX.

---

# ➕ PREPARATION FOR PHASE 3

Phase 2B enables:

* true notation-style input
* multi-pitch melodic entry
* foundation for key signatures (Phase 3)
* ledger line expansion
* accidental system
