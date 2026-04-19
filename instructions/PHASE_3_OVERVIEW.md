# Phase 3 — Musical Expansion Layer (Music Notation App)

## 🎯 Goal of Phase 3

Phase 3 expands the notation system from a **basic editor** into a **musically meaningful structure**.

The system now supports:

* multiple measures navigation
* key signatures (rendering only)
* multiple time signatures (limited set)
* basic musical semantics improvements
* improved insertion logic stability

However:
👉 This is STILL not a full engraving system.

---

# 🚨 STRICT SCOPE RULES

Phase 3 MUST NOT include:

* playback / audio engine
* MIDI export
* dynamics UI (p, mf, ff still NOT implemented visually)
* articulations (slurs, ties still excluded)
* multi-system orchestral layouts
* advanced engraving rules (spacing optimization, collisions)
* notation “beautification” algorithms

---

# 🧠 CORE SHIFT IN PHASE 3

Phase 3 introduces:

## 👉 "Musical Context Layer"

Until now:

* Notes were just data in measures

Now:

* Notes exist inside **tonal + metric context**

---

# 🎼 NEW FEATURES INTRODUCED

## 1. Key Signature (READ-ONLY RENDERING)

### Supported keys (Phase 3 limited set):

* C major / A minor
* G major / E minor
* D major / B minor
* F major / D minor

### Behavior:

* Key signature affects rendering only
* No automatic enharmonic rewriting yet
* No harmonic logic enforcement

---

## 2. Multiple Time Signatures (limited support)

Allowed:

* 2/4
* 3/4
* 4/4
* 6/8

### Rules:

* Time signature is set per staff
* Measures must respect their staff signature
* No mixed polymeter yet

---

## 3. Measure System Upgrade

Each measure now has:

```ts id="m3q8x1"
Measure {
  id: string;
  notes: Note[];
  maxBeats: number;
  timeSignature: TimeSignature;
}
```

---

## 4. Navigation System Upgrade

Cursor now supports:

* jump between systems (future-ready)
* jump between staves
* measure wrapping (left/right navigation)

---

# 🧱 UPDATED DATA MODEL EXTENSION

### Additions to Phase 1/2 model:

```ts id="k2p9v4"
export type KeySignature =
  | "C"
  | "G"
  | "D"
  | "F"
  | "Am"
  | "Em"
  | "Bm"
  | "Dm";
```

---

# 🧠 MUSICAL CONTEXT MODEL

Each Staff now includes:

```ts id="c8n4v2"
Staff {
  id: string;
  clef: "treble" | "bass";
  timeSignature: "2/4" | "3/4" | "4/4" | "6/8";
  keySignature: KeySignature;
  measures: Measure[];
}
```

---

# 🎹 INSERTION RULES UPGRADE

Insertion logic now respects:

### 1. Time signature constraint per staff

* No measure overflow allowed

### 2. Key signature awareness (visual only)

* No automatic pitch rewriting yet

### 3. Cursor must remain valid after insert/delete

---

# 🧭 CURSOR SYSTEM UPGRADE

Cursor remains the central control system, now with:

```id="p7c1m2"
Cursor {
  systemIndex;
  staffIndex;
  measureIndex;
  noteIndex;
}
```

### New rules:

* Cursor wraps between measures
* Cursor must always point to valid note OR empty slot
* Cursor movement must respect measure boundaries

---

# 🧱 FILE STRUCTURE ADDITIONS

```id="f8m2k9"
src/
 ├── music/
 │    ├── keySignatures.ts
 │    ├── timeSignatures.ts
 │    └── musicalContext.ts
 │
 ├── rendering/
 │    ├── keySignatureRenderer.ts
 │    ├── staffRenderer.ts
 │    └── measureRenderer.ts
```

---

# 🎨 RENDERING EXPANSION (VexFlow)

## Now rendering includes:

* key signature display
* multiple time signatures per staff
* improved measure alignment

Still:

👉 Rendering remains pure function of state

---

# ⚙️ STATE MANAGEMENT RULES

Reducers must now:

### scoreReducer:

* handle time signature per staff
* validate measure consistency
* enforce key signature metadata

### cursorReducer:

* support cross-measure navigation
* maintain valid selection state

---

# 🚫 STILL NOT ALLOWED

Phase 3 explicitly prohibits:

* automatic chord detection
* harmonic analysis
* playback system
* slurs/ties implementation
* multi-system orchestration
* engraving layout optimization

---

# 🧪 SUCCESS CRITERIA

Phase 3 is complete when:

✔ multiple time signatures render correctly
✔ key signatures appear visually
✔ cursor navigation works across measures
✔ measures respect different meters
✔ insertion still stable and valid
✔ no rendering glitches in VexFlow

---

# 🧭 DESIGN PRINCIPLE OF PHASE 3

> “Music becomes contextual, not just structural.”

We move from:

* structural notation → contextual notation

But we still avoid:

* interpretive music logic

---

# ➕ PREPARATION FOR PHASE 4

Phase 3 prepares system for:

* dynamics system (p, mf, f)
* articulations (slurs, ties)
* multi-staff ensembles
* musical expression layer
* playback preparation (optional future)
