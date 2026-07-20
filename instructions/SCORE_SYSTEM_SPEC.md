# Score System Specification

This document defines implementation details for the Score module.
All features must be implemented incrementally by phases.

-------------------------------------

# GLOBAL ARCHITECTURE

## Core Concepts

- Score
- Staff (Instrument)
- Measure
- Voice
- Note
- Rest
- Accidental
- TimeSignature
- KeySignature

## Suggested Data Model (TypeScript)

```ts
type TimeSignature = {
  beats: number;      // numerator
  beatType: number;   // denominator
};

type KeySignature = {
  type: "sharp" | "flat" | "none";
  count: number;
};

type Accidental = "bb" | "b" | "n" | "#" | "##" | null;

type NoteDuration = "whole" | "half" | "quarter" | "eighth" | "sixteenth";

type Note = {
  pitch: string; // e.g. "C4"
  duration: NoteDuration;
  accidental?: Accidental;
  dots?: number;
  voice: number;
};

type Rest = {
  duration: NoteDuration;
  dots?: number;
  voice: number;
};

type Measure = {
  timeSignature: TimeSignature;
  elements: (Note | Rest)[];
};

type Staff = {
  instrument: string;
  measures: Measure[];
};

type Score = {
  staves: Staff[];
  keySignature: KeySignature;
};
```

PHASE ONE – TIME SIGNATURE
Features
Support:
2/4
3/4
4/4 (default)
6/8
UI
Toolbar button: "Time Signature"
On click → dropdown menu:
2/4
3/4
4/4
6/8
Behavior
Applies to:
Selected measure
All following measures
Logic
When time signature changes:
Update measure.timeSignature
Recalculate measure duration limits
Prevent overflow (future feature)
Cursor Tasks
Create TimeSignature type
Implement dropdown UI
Add state update logic
Apply change from selected measure onward
Acceptance Criteria
User can change time signature mid-score
Only affects selected + future measures
UI reflects change immediately
PHASE TWO – ACCIDENTALS & KEY SIGNATURE
Accidentals (Manual)
UI

Buttons:

Double flat (bb)
Flat (b)
Natural (n)
Sharp (#)
Double sharp (##)
Behavior
If note is selected:
→ apply accidental to that note
If no note selected:
→ next inserted note uses accidental
Key Signature
Supported Keys

(implement as mapping, not hardcoded UI logic)
```
const KEY_SIGNATURES = {
  "C": { type: "none", count: 0 },
  "F": { type: "flat", count: 1 },
  "G": { type: "sharp", count: 1 },
  ...
};
```
Behavior
Applied globally on Score level
Automatically alters default accidentals
Does NOT override manual accidentals
Cursor Tasks
Add Accidental type
Add accidental toolbar
Implement:
Apply to selected note
Apply to next note (state buffer)
Add KeySignature system
Connect with "New Score Wizard"
Acceptance Criteria
Clicking accidental modifies note correctly
Key signature auto-applies pitch rules
Manual accidental overrides key signature
PHASE THREE – NOTES & RESTS
UI Update

Replace text buttons with icons:

Whole
Half
Quarter
Eighth
Sixteenth

(Same for rests)

Features
Add sixteenth note/rest
Add dotted notes
Add ghost preview
Augmentation Dot
Behavior
Adds 50% duration to note

Example:

Quarter → dotted quarter = 1.5 beats
Logic

```
function getDurationValue(duration, dots) {
  let base = durationMap[duration];
  let total = base;

  for (let i = 0; i < dots; i++) {
    total += base / Math.pow(2, i + 1);
  }

  return total;
}
```
Cursor Tasks
Replace button UI with icons
Add sixteenth support
Implement dot logic
Implement ghost note preview
Acceptance Criteria
Icons visible and usable
Dotted notes calculate correctly
Ghost note follows cursor
PHASE FOUR – MULTIPLE VOICES / STAVES
Features
Multiple voices per staff
Multiple staves (instruments)
UI
Button: "Add Instrument"
Behavior
Adds new staff to Score
Each staff has independent measures
Voices tracked by voice property
Cursor Tasks
Extend Score model
Add UI button
Render multiple staves
Support voice separation
Acceptance Criteria
User can add new instrument
Notes assigned to correct staff
Voices do not conflict
PHASE FIVE – IMPORT MUSICXML
Features
Load .musicxml file
Entry Point
"Load Score" button (Welcome screen)
Behavior
Parse XML
Convert into internal Score model
Suggested Library
fast-xml-parser
Cursor Tasks
Add file upload handler
Parse XML
Map XML → Score structure
Render imported score
Acceptance Criteria
User can upload MusicXML
Score renders correctly
No crash on invalid file