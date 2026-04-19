# Phase 2 — Editing System (Music Notation App)

## 🎯 Goal of Phase 2

Phase 2 introduces the **editing layer of the notation system**.

The application now becomes a real editor, not just a renderer.

User can:

* select position in score
* insert notes and rests
* delete notes
* navigate through measures

---

# 🚨 STRICT RULES

Phase 2 MUST NOT introduce:

* playback/audio
* multiple systems
* key signature UI
* dynamics
* articulations
* complex meters (still only 4/4)
* engraving optimizations

---

# 🧠 CORE IDEA OF PHASE 2

We now introduce the concept of:

## 👉 "Score Editing Engine"

Everything is based on:

* Score state (source of truth)
* Cursor position (editing pointer)
* Actions (insert/delete/move)

---

# 📦 NEW CORE CONCEPTS

## 1. Cursor-based editing

User interaction is NOT direct rendering.

Instead:

```
User Action → Cursor → State Update → Re-render
```

---

## 2. Action System (IMPORTANT)

All edits must go through actions:

### Supported actions:

```ts id="a1c2d4"
type Action =
  | { type: "INSERT_NOTE"; payload: Note }
  | { type: "DELETE_NOTE" }
  | { type: "MOVE_CURSOR"; direction: "left" | "right" }
  | { type: "SELECT_MEASURE"; measureIndex: number };
```

---

## 3. Cursor Rules

Cursor must always point to valid position:

* systemIndex
* staffIndex
* measureIndex
* noteIndex (optional)

No invalid cursor states allowed.

---

# 🧱 STATE ARCHITECTURE

Phase 2 introduces `useReducer` as mandatory.

## Required structure:

```
ScoreState
CursorState
ActionDispatcher
```

---

# 📁 REQUIRED FILES (Phase 2)

```
src/
 ├── state/
 │    ├── scoreReducer.ts
 │    ├── cursorReducer.ts
 │    ├── actions.ts
 │    └── initialScore.ts
```

---

# ⚙️ REDUCER LOGIC

## scoreReducer responsibilities:

* insert note into measure
* delete note from measure
* validate measure duration (4/4 rule)
* prevent overflow

---

## cursorReducer responsibilities:

* move left/right through notes
* jump between measures
* update selection state

---

# 🖱️ USER INTERACTION MODEL

## Step flow:

1. User selects note value (toolbar)
2. User clicks measure
3. Cursor is updated
4. INSERT_NOTE action is dispatched
5. Score state updates
6. VexFlow re-renders full score

---

# 🎹 TOOLBAR (Phase 2 expansion)

Toolbar now becomes functional:

* Select note duration
* Select rest
* Active tool state

---

# 📐 MEASURE VALIDATION RULES

Each measure must:

* not exceed 4 beats (4/4)
* accept only valid rhythmic sums
* reject invalid insertions

If invalid:

* action is ignored OR adjusted automatically (simple correction allowed)

---

# 🎨 RENDERING RULES (UNCHANGED FROM PHASE 1)

* VexFlow still pure renderer
* full re-render on state change
* no internal VexFlow state storage

---

# 🧩 CORE BEHAVIOR (IMPORTANT)

## Insert logic flow:

```
Click → determine measure → get cursor → dispatch INSERT_NOTE → reducer updates score → re-render
```

---

# 🚫 WHAT NOT TO DO

Cursor MUST NOT:

* store notes outside Score model
* mutate VexFlow directly
* bypass reducer logic
* allow floating notes without measure

---

# 🧪 SUCCESS CRITERIA

Phase 2 is complete when:

✔ user can click toolbar note
✔ user can click measure
✔ note is inserted correctly
✔ notes can be deleted
✔ cursor moves logically
✔ score remains valid 4/4 structure
✔ VexFlow updates correctly

---

# 🧭 DESIGN PRINCIPLE

Phase 2 introduces the rule:

> "No interaction without state transition"

Everything must go through:
Action → Reducer → State → Render

---

# ➕ PREPARATION FOR PHASE 3

Phase 2 prepares system for:

* multi-measure navigation
* multi-staff expansion
* key signatures
* musical semantics layer
