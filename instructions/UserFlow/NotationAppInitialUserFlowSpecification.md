# Notation App – Initial User Flow & UI/UX Specification

## Overview

This document defines the **initial user flow**, **UI structure**, and **interaction logic** for the Notation App.

The goal is to ensure:
- Clear separation of concerns (UI vs state vs logic)
- Predictable behavior for all user actions
- Scalable architecture for future features

---

# 1. Landing Screen

## UI Elements

- Welcome message (centered)
- Two main action cards:
  - [New Score]
  - [Load Score]

## Behavior

- Clicking **New Score** → opens modal (multi-step wizard)
- Clicking **Load Score** → opens file picker

---

# 2. New Score – Step 1: Instrument & Voice Selection

## Layout Structure

Modal with 3 main sections (horizontal flex layout):

[ Instruments Panel ] → [ Transfer Control ] → [ Score Panel ]


---

## 2.1 Instruments Panel (Left)

### Available Options

- Voice (single staff)
- Keyboard (2 staves, default piano)

### Behavior

- Clicking an item selects it (highlight state)
- Multiple selections allowed (optional improvement)
- Selected item is "ready for transfer"

---

## 2.2 Transfer Control (Middle)

- Button: `→` or `Add`
- Button: `←` for removal

### Behavior

- On click:
  - Transfers selected item(s) to Score Panel
  - Supports multiple additions (e.g., 3 Voices + 1 Piano)

---

## 2.3 Score Panel (Right)

### Represents current score structure

Each added item becomes a **Score Item Card**

---

## Score Item Structure

### For Voice:

- Name input (default: Voice 1, Voice 2…)
- Clef dropdown:
  - Treble
  - Bass
- Remove button (X)

---

### For Keyboard (Piano):

- Instrument name input (default: Piano)
- Clef configuration dropdown:
  - Treble + Bass (default)
  - Treble + Treble
  - Bass + Bass

- Optional (future):
  - Staff name inputs (RH / LH)

- Remove button

---

## Ordering Logic

- Items displayed top-to-bottom
- Rule:
  - Voices first
  - Instruments last (e.g., Piano always at bottom)

---

## Internal State Representation (IMPORTANT)

```ts
type ScoreItem =
  | {
      id: string
      type: "voice"
      name: string
      clef: "treble" | "bass"
    }
  | {
      id: string
      type: "keyboard"
      name: string
      clefs: ["treble", "bass"] | ["treble", "treble"] | ["bass", "bass"]
    }
```
Edge Cases
Prevent empty Score (disable "Next" if no items)
Auto-increment naming
Removing item updates order
Changing clef updates preview state (future)
Bottom Actions
Cancel → closes modal (reset state)
Next → goes to Step 2
#3. Step 2: Score Setup

Layout

Vertical stack of cards:

##3.1 Key Signature

UI
Card → opens selection panel
Two sections:
Major
Minor
Behavior
Single selection only
Acts like radio group
State

```
keySignature: {
  tonic: string // e.g. "C", "G", "F#"
  mode: "major" | "minor"
}
```
##3.2 Time Signature
UI

Dropdown or selectable list:

```
2/4, 3/4, 4/4, 5/8, 6/8, 7/8, 9/8, 11/8, 2/2, 4/2
```
##3.3 Tempo

UI
Number input OR stepper
Range: 20 – 300
Behavior
Represents BPM (quarter note = tempo)
State

```
tempo: number
```
##3.4 Measures
UI
Number input or stepper
Default
16 measures
Constraints
Min: 1
Max: (suggestion: 200)

##3.5 Metadata Fields

Title (required)
Composer (optional but recommended)
Subtitle (optional)
Description (optional textarea)
State Structure

```
scoreMeta = {
  title: string
  composer?: string
  subtitle?: string
  description?: string
}
```

Navigation Buttons
Cancel → exits flow
Back → returns to Step 1 (preserves state)
Done → creates score

#4. Score Creation Logic
On "Done"

##System generates:

1. Staff Structure
Based on Score Items
Each item → one or two staves
2. Measures
Create N empty measures per staff
3. Apply:
Clefs
Key signature
Time signature
Tempo
Output Object (IMPORTANT)

```
type Score = {
  items: ScoreItem[]
  keySignature: {...}
  timeSignature: string
  tempo: number
  measures: number
  meta: scoreMeta
}
```

#5. Load Score

##Behavior
Opens file picker
Accepts:
.musicxml
Flow
User selects file
Parse file
Convert into internal Score format
Render on canvas
Error Handling
Invalid file → show error message
Unsupported features → fallback or warning

#6. UX Notes (IMPORTANT FOR FUTURE)

Entire flow behaves like a wizard
State must persist between steps
Avoid full reset unless Cancel is clicked
Prepare for:
drag & drop ordering
templates
saved presets

#7. Suggested React Architecture

Components

```
<LandingPage />
<NewScoreModal />
<InstrumentSelector />
<ScorePreviewPanel />
<ScoreSetup />
```

State Management
Use:
Context OR Zustand (recommended)
Separation
UI State vs Score Data MUST be separated

#8. Future Extensions (DO NOT IMPLEMENT NOW)

Instrument libraries (violin, flute…)
Custom time signatures
Pickup measures
Transposing instruments
Staff grouping (brackets)