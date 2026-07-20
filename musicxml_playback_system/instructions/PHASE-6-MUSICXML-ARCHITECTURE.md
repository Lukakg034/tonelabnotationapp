# Phase 6 - MusicXML Architecture (Planning Only)

## Purpose

This document defines the Phase 6 architecture decisions for MusicXML support.

This phase is planning-only and does not include full runtime implementation.

## Non-Goals

- No full score renderer integration in the current vanilla app.
- No complete playback engine implementation.
- No measure-level interaction implementation yet.
- No React migration work (belongs to Phase 7).

---

## 1) Phase 6 Requirement Checklist

Source: `instructions/LESSON-SYSTEM-ROADMAP.md` (Phase 6).

- [x] Define MusicXML file storage structure.
- [x] Define lesson linking strategy.
- [x] Define asset naming conventions.
- [x] Specify MusicXML block schema.
- [x] Design playback-state architecture.
- [x] Evaluate OSMD / Verovio / VexFlow.
- [x] Plan future notation interactions.
- [x] Produce Phase 7 handoff criteria.

---

## 2) MusicXML File Strategy

### 2.1 Local Project Layout (current phase planning target)

```
assets/
  musicxml/
    course-{courseSlug}/
      module-{moduleSlug}/
        lesson-{lessonSlug}/
          score-{scoreSlug}.musicxml
          score-{scoreSlug}.mxl
```

Notes:
- Support both `.musicxml` and `.mxl` input.
- Keep score files separate from `images/audio/video`.
- Use lowercase kebab-case for folder and file names.

### 2.2 Naming Convention

Pattern:

`score-{topicOrExercise}-{version}.musicxml`

Examples:
- `score-ii-v-i-v1.musicxml`
- `score-blues-turnaround-a-v1.musicxml`

Rules:
- Use semantic names, not timestamps.
- Add explicit version suffix when content changes.
- Do not overwrite old versions used by existing lessons.

### 2.3 Lesson Linking Strategy

Lessons should reference score files through block metadata only, never hardcoded in renderer code.

Primary path type (now):
- relative path from app root, example:
  `./assets/musicxml/course-modern-harmony/module-1/lesson-02/score-ii-v-i-v1.musicxml`

Future path type (Supabase):
- public signed URL or storage path mapped by adapter layer.

### 2.4 Future Supabase Compatibility

Keep `file` field renderer-agnostic:
- Can hold local path now.
- Can hold Supabase URL later.

Optional future metadata:
- `storageProvider`: `local` | `supabase`
- `bucket`: string
- `objectPath`: string

---

## 3) Canonical `musicxml` Block Schema

## 3.1 Minimum Schema (MVP)

```json
{
  "type": "musicxml",
  "title": "ii-V-I Progression",
  "file": "./assets/musicxml/course-modern-harmony/module-1/lesson-02/score-ii-v-i-v1.musicxml"
}
```

## 3.2 Extended Schema (Phase 7+ ready)

```json
{
  "type": "musicxml",
  "title": "ii-V-I Progression",
  "file": "./assets/musicxml/course-modern-harmony/module-1/lesson-02/score-ii-v-i-v1.musicxml",
  "composer": "ToneLab",
  "defaultTempo": 92,
  "defaultZoom": 1.0,
  "partOrder": ["Piano", "Bass"],
  "fallbackImage": "./assets/lessons/lesson-02/images/ii-v-i-static.svg",
  "description": "Guide-tone focused etude in C major."
}
```

## 3.3 Compatibility Rules

- Keep existing `notation` blocks unchanged for static images.
- Introduce `musicxml` as a separate block type.
- If a `musicxml` load fails, show fallback image if present.
- If neither score nor fallback can load, render explicit error state card.

---

## 4) Playback State Architecture (Renderer-Agnostic)

Define future state slices now so implementation can swap renderer backends safely.

```ts
type ScoreTransportState = {
  isReady: boolean;
  isPlaying: boolean;
  currentTimeSec: number;
  durationSec: number | null;
  tempoBpm: number;
};

type ScoreLoopState = {
  enabled: boolean;
  startMeasure: number | null;
  endMeasure: number | null;
};

type ScoreMixState = {
  mutedParts: string[];
  soloParts: string[];
};

type ScoreSyncState = {
  activeMeasure: number | null;
  highlightedMeasures: number[];
  playbackLatencyMs: number;
};
```

Architecture decisions:
- Separate transport/mix/loop/sync state.
- Keep state independent from concrete renderer internals.
- Use adapter interface to convert renderer events into shared state.

---

## 5) Notation Interaction Roadmap (Future Features)

Planned features (not implementation in Phase 6):
- highlighted measures
- synchronized playback cursor
- click-to-play measure
- loop region selection

Recommended rollout order:
1. measure highlighting from playback
2. loop region by measure range
3. click-to-seek measure
4. advanced per-part interaction

---

## 6) Implementation Guardrails for Phase 7

Before building runtime support:
- Renderer recommendation accepted.
- `musicxml` schema approved.
- File naming/path strategy approved.
- Fallback behavior confirmed.
- Phase 7 React plan includes adapter layer and typed block contracts.

---

## 7) Phase 7 Handoff Summary

Phase 7 should start with:
1. React/Vite migration scaffold.
2. `musicxml` block type in typed block union.
3. Renderer adapter abstraction:
   - `loadScore(file)`
   - `play()`, `pause()`, `setTempo(bpm)`
   - `setLoop(startMeasure, endMeasure)`
   - `mutePart(partId, muted)`
   - event hooks for measure/time updates
4. Fallback rendering path and error boundaries.

Renderer decision for planning baseline:
- Primary: Verovio
- Fallback: OSMD
- Detailed comparison: `instructions/PHASE-6-RENDERER-EVALUATION.md`

Project runtime bridge decision for next practical spike:
- Runtime stack target: VexFlow + Tone.js
- Reason: ecosystem consistency with existing music editor tooling in related project.
- Constraint: keep adapter abstraction so renderer/audio engine can be swapped later if needed.

Result:
- Low-risk path to add MusicXML without breaking current lessons or existing block UX.
