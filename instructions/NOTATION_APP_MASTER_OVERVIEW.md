# Notation App — Master Overview

## 1. Purpose of the Application

This application is a lightweight web-based music notation tool designed for fast input and educational use.

It is NOT intended to replace professional notation software such as Sibelius or Dorico.

Primary goals:

* Fast input of musical ideas
* Educational use in music schools
* Simple playback-ready notation structure (future phase)
* Mobile and desktop compatibility

---

## 2. Core Concept

The application is built around three layers:

### 2.1 Music Data Model (Source of Truth)

Represents musical information in structured form:

* Notes
* Rests
* Measures
* Staves
* Systems

This layer is independent of rendering.

---

### 2.2 Application State (React Layer)

Handles:

* User interactions
* Selection (cursor position)
* Editing actions
* Tool selection (note values, rests, etc.)

---

### 2.3 Rendering Layer (VexFlow)

Responsible only for:

* Drawing notation
* Rendering staves, notes, and symbols

Important rule:
👉 VexFlow never stores or defines musical logic. It only renders state.

---

## 3. Core Data Model (Simplified MVP Version)

Initial simplified structure:

```ts
Score {
  systems: System[]
}

System {
  staves: Staff[]
}

Staff {
  clef: "treble" | "bass"
  timeSignature: "4/4"
  measures: Measure[]
}

Measure {
  notes: Note[]
  duration: number // enforced by time signature
}

Note {
  pitch: string // e.g. "C4"
  duration: "w" | "h" | "q" | "8" | "16"
  type: "note" | "rest"
}
```

---

## 4. Interaction Model

### 4.1 Cursor System

User interaction is based on a logical cursor:

```ts
Cursor {
  systemIndex
  staffIndex
  measureIndex
  noteIndex
}
```

Rules:

* Cursor always points to a valid position
* Insert/delete operations apply at cursor location
* No free-floating notes allowed

---

### 4.2 Input Flow

1. User selects tool (note value or rest)
2. User clicks a measure
3. Note is inserted at cursor position
4. System validates measure duration
5. Renderer updates view

---

## 5. MVP Scope (Phase 1 — Strict)

Phase 1 includes ONLY:

### Music structure:

* 1 system
* 1 staff
* Treble clef only
* 4/4 time signature fixed
* C major (no key UI yet)

### Input features:

* Whole, half, quarter, eighth notes
* Rests (same durations)
* Click-to-insert notes
* Delete notes

### Rendering:

* VexFlow rendering of notes and measures
* Basic staff layout

---

## 6. Explicit Non-Goals (Phase 1)

The following MUST NOT be implemented in Phase 1:

* Multiple staves or instruments
* Key signature UI
* Dynamics (p, mf, f etc.)
* Articulations (slurs, ties, accents)
* Pickup measures
* Complex meters (5/8, 7/8, etc.)
* Playback/audio engine
* Voice/instrument selection system

---

## 7. Rendering Rules (VexFlow)

* Rendering is a pure function of state
* No direct mutation of VexFlow objects
* Redraw entire system on state change (initially)
* Measures must always respect time signature constraints

---

## 8. Editing Rules

* Notes must always fill measures correctly
* No overflow beyond measure duration
* No invalid rhythm states allowed
* System auto-validates measure integrity after each edit

---

## 9. UI Structure (MVP)

### Layout:

* Top toolbar (note values + rest tools)
* Main canvas (notation area)
* Optional future sidebar (disabled in MVP)

### Toolbar contains:

* Whole note
* Half note
* Quarter note
* Eighth note
* Rest toggle

---

## 10. Development Philosophy

This project must follow:

### Principle 1: Minimal First

Build the smallest usable notation system first.

### Principle 2: Data-first design

Never draw before defining structure.

### Principle 3: Incremental complexity

Features are added in phases only after stability.

---

## 11. Future Phases (High Level Roadmap)

### Phase 2 — Editing System

* Multi-measure navigation
* Better cursor control
* Insert/delete restructuring

### Phase 3 — Musical Expansion

* Key signatures
* Multiple staves
* More time signatures
* Basic notation symbols

### Phase 4 — Advanced Notation

* Dynamics
* Slurs/ties
* Multiple instruments
* Pickup measures

### Phase 5 — Playback (optional)

* MIDI mapping
* Basic playback engine

---

## 12. Key Rule for Cursor AI

Cursor must always:

* Follow current phase scope strictly
* Avoid implementing future-phase features prematurely
* Treat this document as authoritative source of truth
