# Notation App — Implementation Status

> Living document describing what is currently implemented in the notation
> application, plus a reference summary of the separate `musicxml_playback_system`
> project we may borrow from. Use this as the shared source of truth before we
> plan further changes.
>
> Last reviewed: 2026-07-19

---

## 1. Tech Stack & Project Shape

- **Framework:** React 19 + TypeScript, bundled with Vite 8.
- **Notation rendering:** VexFlow 5 (SVG backend).
- **MusicXML import:** `fast-xml-parser`.
- **No audio/playback yet** in this project (that lives in the reference project — see Section 4).

Scripts (`package.json`): `dev` (vite), `build` (`tsc -b && vite build`), `lint`, `preview`.

### Source layout (`src/`)

```
app/            App shell + entry (App.tsx, main.tsx)
state/          Score model, reducers, cursor, store hook, wizard draft
types/          Domain types (musicTypes.ts, newScoreWizard.ts)
music/          Layout + music theory utilities
components/
  VexRenderer/  VexFlow render pipeline
  ScoreCanvas/  Interactive canvas, overlays, hit targets
  Toolbar/      Note-entry tools
  NewScore/     New-score wizard + landing page
  Editor/       Key signature + clef modals
musicxml/       parseMusicXml.ts (import)
constants/      durations.ts, defaults.ts
utils/          PitchMapping.ts, validation.ts
```

---

## 2. What Works Today (Notation App)

### Application shell (`app/App.tsx`)
- Two-phase machine: `landing` → `editor`.
- Landing offers **New Score** (wizard) or **Load MusicXML** (file input).
- Editor mounts `Toolbar` + `ScoreCanvas`.
- Modals for New Score, Add Instrument, Key Signature editor, Clef editor.
- Keyboard shortcuts: `Delete`/`Backspace` delete prior note; `←`/`→` move cursor.
- **Stubs:** tuplet, export image, export MusicXML (`() => undefined`).

### Score data model (`types/musicTypes.ts`, `state/`)
- Model hierarchy: `Score → System → Staff → Measure → Note`.
- `Note`: `pitch`, `duration` (`w|h|q|8|16`), `type` (`note|rest`), optional `accidental`, `dots`, `voice`.
- `Score.keySignature` is a single global key; clef is per-staff; time signature is per-measure.
- `Cursor`: `{ systemIndex, staffIndex, measureIndex, noteIndex }` where `noteIndex` is an insert slot (0..notes.length).
- **Note:** everything currently operates on `score.systems[0]` only — multi-system is not used.

### State management (`state/`)
- `useScoreStore.ts` wraps a single `useReducer` and exposes handlers with stale-safe refs.
- Reducers: `scoreReducer.ts` (note insert/delete, dots, accidentals, key/clef/time changes, add instrument), `cursorReducer.ts` (move, select measure).
- Model helpers (`scoreModel.ts`): `createEmptyScore`, `scoreFromNewScoreDraft`, `appendScoreItems`.
- **No undo/redo.** `INSERT_NOTE`, `resetScore`, and `addInstrumentStaff` exist but are not wired into UI.

### Note entry (`components/Toolbar/`, `ScoreCanvas/`)
- Pick a duration → hover a staff to see a **ghost-note preview** (custom SVG, `GhostNoteOverlay.tsx`) → click a measure to insert.
- Pitch is derived from click Y via `utils/PitchMapping.ts` (diatonic half-line grid).
- Supports: rest mode, accidentals (`bb b n # ##`), augmentation dots (0–2), two voices (V1/V2).
- Insert is rejected silently if the measure would overflow its beat capacity (`music/measureUtils.ts`).
- Duration toolbar icons are rendered with real VexFlow glyphs (`VexflowDurationIcon.tsx`, `vexToolbarGlyph.ts`).

### Rendering (`components/VexRenderer/renderScore.ts`)
- Full VexFlow pipeline: per staff × measure `Stave`, voices (SOFT mode), beams, formatting, accidentals, rests.
- System-start renders clef + key sig + time sig; time sig re-shown when it changes.
- **Grand staff:** paired upper/lower staves with shared barlines and a piano brace overlay (`GrandStaffBracket.tsx`, `music/grandPianoBracePath.ts`).
- **Wrapped layout:** ~5 measures per row before wrapping (`music/scoreSystemLayout.ts`).
- `VexRenderer.tsx` redraws on resize (`ResizeObserver`).
- **Not rendered:** visual cursor caret, instrument labels, score title, tempo.

### Interactive canvas (`components/ScoreCanvas/`)
- Layered: brace overlay → VexFlow SVG → transparent per-measure `<button>` hit targets (`MeasureView.tsx`) → ghost overlay.
- Y→staff resolution via `staffRowFromSvgY`; measure highlight when selected (no within-measure caret UI).

### New Score wizard (`components/NewScore/`)
- Step 1: add Voice (1 staff) or Keyboard (2 staves, clef combos treble+bass / treble+treble / bass+bass).
- Step 2: key (major/minor grid), time signature (10 options), tempo, measure count, metadata (title required).
- On done → `scoreFromNewScoreDraft` builds the score.
- **Gap:** tempo, title, and other metadata are collected but **not persisted into `Score`** or shown in the editor.
- `AddInstrumentModal` reuses Step 1 to append staves mid-session.

### Editors (`components/Editor/`)
- Key signature editor: click a tonic → applies immediately (global key).
- Clef editor: treble/bass → applies to the **cursor's staff only**.

### MusicXML import (`musicxml/parseMusicXml.ts`)
- Best-effort `score-partwise` parse: one staff per `<part>`, key from `<fifths>`, time signature, clef, notes (pitch, duration, dots, voice, rests).
- **Skipped:** chords, grace notes, ties, `<part-group>`/grand-staff linking, lyrics, articulations, metadata.

---

## 3. Known Gaps / Not Yet Implemented (Notation App)

| Area | Status |
| --- | --- |
| MusicXML **export** | Stubbed |
| Image export (PNG/SVG) | Stubbed |
| Tuplets | Stubbed |
| Playback / audio (Tone.js) | Not present |
| Visual cursor caret in a measure | Not implemented (logical cursor only) |
| Score title / composer / tempo in editor | Collected in wizard, not persisted or displayed |
| Multi-system scores | Not implemented (always `systems[0]`) |
| Undo / redo | Not implemented |
| Chords (multiple notes per onset) | Not supported in model or entry |
| Ties / slurs / articulations / dynamics | Not implemented |
| Measure validation enforcement | `utils/validation.ts` exists but is unused |
| Editor vs wizard meter mismatch | Wizard offers 10 meters; editor/model supports 4 (others coerced to `4/4`) |
| Dead code | `durationGlyphs.tsx`, `addInstrumentStaff`, `INSERT_NOTE` path |

---

## 4. Reference Project — `musicxml_playback_system` (DO NOT MODIFY)

A separate, self-contained **vanilla-JS LMS content engine** (part of a larger LMS)
with a fully working MusicXML playback system. We may reuse ideas/code but must not
change it in place.

### What it does
- Renders MusicXML with **OpenSheetMusicDisplay (OSMD)** (OSMD bundles VexFlow 1.x internally). It does **not** use VexFlow directly.
- Plays audio with **Tone.js** (`Tone.Sampler` + Salamander piano samples, scheduled via `Tone.Transport`).
- Syncs a **blue measure-highlight overlay** and optional OSMD cursor using a `requestAnimationFrame` clock (audio on Transport, visuals on rAF).
- Renders **Roman Numeral Analysis (RNA)** overlays from a custom `<tonelab-rna>` XML extension, and standard `<harmony>` labels.
- Embeds into a React LMS via `scripts/embed/lms-api.js` (`mountToneLabLessonContent` / `unmountToneLabLessonContent`).

### Key files
```
scripts/musicxml/
  index.js                     Public API
  runtime.js                   OSMD render + Tone playback controller (~1340 lines)
  core/session.js              Controller registry + playback observer
  parse/musicXmlParser.js      Custom timeline parser (events, measures, repeats, RNA)
  playback/toneLoader.js       Loads Tone + OSMD + piano sampler
  overlay/
    MeasureOverlayEngine.js    Measure-rect geometry cache
    OverlayRenderer.js         Positions the blue bar overlay
    RnaOverlayEngine.js        <tonelab-rna> label positioning
```

### External libraries
- `opensheetmusicdisplay` ^1.9.9, `tone` ^15.x, VexFlow 1.2.93 (transitive via OSMD), Salamander samples (CDN).

### Reuse potential for our editor
- **Highly reusable (pure logic, no OSMD/Tone coupling):** `musicXmlParser.js` (timeline, tick math, repeat expansion, dynamics, grace notes), the playback controller scheduling formula, the observer/registry pattern, RNA parsing.
- **Adapt:** `MeasureOverlayEngine.js` currently reads OSMD's `g.vf-measure` SVG DOM — for our editor we'd rebuild the same `Map<measureIndex, rect>` from **our** VexFlow stave/measure bounds. Replace script-tag loading with Vite `import * as Tone from 'tone'`.
- **Not reusable:** OSMD renderer setup and the lesson-block DOM — our editor already renders with VexFlow and has its own UI.

### Suggested integration direction (for later planning)
1. Keep VexFlow for editing/rendering; do not adopt OSMD in the editor.
2. Build a playback timeline from our own `Score` model (or share the parser for imported MusicXML).
3. Port the Tone.Transport scheduling + rAF measure-highlight sync pattern.
4. Rebuild a measure-rect cache from VexFlow render output for overlays.

---

## 5. Open Questions For Next Planning Session

- Which capability do we tackle first: **playback (Tone.js)**, **MusicXML export**, **cursor caret UI**, or **score metadata persistence**?
- Do we want to unify the wizard/editor time-signature support (support all 10 meters end-to-end)?
- Should chords be added to the model before playback work (affects note scheduling)?
- Do we embed the reference LMS runtime for lesson viewing, or only borrow its parser/scheduling logic?
