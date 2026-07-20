# ToneLab Lesson Page — Project Specification

Version: 1.1 (LMS-ready embed)  
Status: Ready for Phase 1 LMS integration as plain JS content engine  
Primary branch: **`master`** (merged from `rna_overlay`)

---

## 1. Purpose

The ToneLab Lesson Page is a **JSON-driven educational content viewer** focused on music theory and harmony instruction. It is designed to become the **main content carrier** inside a larger music-school LMS built with React, Vite, and Supabase.

### In scope (this repo)
- Render structured lesson pages from JSON
- Interactive MusicXML scores with playback and analysis overlays
- Multimedia blocks and reading UX (TOC, progress, theme)
- Local asset storage and static lesson files

### Out of scope (LMS / future)
- User authentication and roles
- CMS / lesson authoring UI
- Database-backed content (planned via Supabase in LMS)
- Course billing, assignments, grading

---

## 2. Architecture overview

```
┌─────────────────────────────────────────────────────────┐
│  index.html + app.js (thin bootstrap)                   │
│  └── lesson/initApp.js → ui/* + lesson/lessonPage.js    │
│       Navigation, TOC, theme, progress, mini player     │
│       renderBlock() → block renderers                     │
└──────────────────────────┬──────────────────────────────┘
                           │
         ┌─────────────────┼─────────────────┐
         ▼                 ▼                 ▼
   text/media blocks   tabs/accordion    musicxml block
                                           │
                                           ▼
                         scripts/musicxml/index.js (public API)
                                           │
                              initializeMusicXmlRuntime()
                                           │
                    ┌──────────────────────┼──────────────────────┐
                    ▼                      ▼                      ▼
              OSMD render            Tone.js playback      Overlay engines
              (runtime.js)           (runtime.js)          ├── Measure (blue bar)
                                                            └── RNA (tonelab-rna)

React LMS embed path:
  embed/lms-api.js → mountToneLabLessonContent(root, lessonJson)
```

**Design principle:** Lesson **content** (JSON blocks) is separate from **MusicXML runtime** (imperative DOM + audio). The LMS fetches JSON and calls `mountToneLabLessonContent()`; overlay engines stay plain JS.

### Module map (`scripts/`)

| Path | Role |
|------|------|
| `app.js` | Standalone entry — calls `bootStandaloneLessonApp()` |
| `core/` | `constants.js`, `appState.js`, `pageDom.js` (`bindLessonPageDom`) |
| `lesson/` | `initApp.js`, `lessonPage.js` (`mountLessonDocument`, `selectLesson`) |
| `ui/` | `theme.js`, `miniPlayer.js`, `shell.js` |
| `embed/lms-api.js` | **LMS integration surface** |
| `musicxml/index.js` | MusicXML public API |
| `blocks/` | Block renderers |

---

## 3. Content model

### 3.1 Course index

`data/lessons-index.json`:

```json
{
  "courseTitle": "…",
  "moduleTitle": "…",
  "lessons": [
    { "id": "lesson-01", "title": "…", "path": "./data/lesson-01.json", "completed": false }
  ]
}
```

### 3.2 Lesson document

Each `data/lesson-NN.json` includes metadata and a `blocks` array:

| Field | Description |
|-------|-------------|
| `courseTitle`, `number`, `title`, `subtitle` | Lesson header |
| `duration`, `difficulty`, `tags` | Meta display |
| `blocks` | Ordered list of content blocks |

### 3.3 Block types

| `type` | Renderer | Notes |
|--------|----------|-------|
| `text` | `text-block.js` | Paragraphs, bullets, steps; supports `[rn:…]` inline tokens |
| `image` | `media-blocks.js` | Lightbox-capable figure |
| `notation` | `media-blocks.js` | Static notation image |
| `audio` | `media-blocks.js` | HTML `<audio>` + mini player |
| `video` | `media-blocks.js` | HTML `<video>` + mini player |
| `callout` | `misc-blocks.js` | Tip / warning / important; optional `icon`; animated gradient border |
| `tabs` | `tabs-block.js` | Nested blocks per tab |
| `accordion` | `accordion-block.js` | Nested blocks per panel |
| `divider` | `misc-blocks.js` | Visual separator |
| `musicxml` | `musicxml-block.js` | Interactive score block |

Nested blocks in tabs/accordion allow: `musicxml`, `audio`, `video`, `notation`, `image`.

### 3.3.1 Callout block schema

```json
{
  "type": "callout",
  "calloutType": "Important",
  "icon": "./assets/icons/callout/warning.svg",
  "text": "Short instructional note."
}
```

| Field | Description |
|-------|-------------|
| `calloutType` | Display label; normalized to `tip`, `warning`, `important`, `listen`, or `practice` for styling |
| `icon` | Optional. Built-in keys (`tip`, `warning`, …) **or** asset path. See [`assets/icons/README.md`](./assets/icons/README.md) |
| `text` | Body copy; supports `[rn:…]` inline tokens |

**Icon catalog** (`assets/icons/callout/`):

| File / key | Use |
|------------|-----|
| `tip` | Hints, general guidance |
| `warning` | Caution, common mistakes |
| `important` | Must-read notes |
| `listen` | Listening / ear-training tasks |
| `practice` | Exercises, homework |

Built-in keys render immediately (embedded SVG). Asset paths are fetched, sanitized, and inlined so `currentColor` matches `--callout-icon`. On load failure, falls back to a matching built-in icon by filename.

Callouts use a **subtle animated gradient border** (CSS). Respects `prefers-reduced-motion`.

### 3.4 MusicXML block schema

```json
{
  "type": "musicxml",
  "title": "Score title",
  "description": "Optional description",
  "file": "./assets/musicxml/…/score.musicxml",
  "defaultTempo": 92,
  "fallbackImage": "./path/to/static.svg",
  "fallbackAlt": "…",
  "fallbackCaption": "…",
  "runtime": {
    "renderer": "osmd",
    "audioEngine": "tonejs",
    "status": "active"
  }
}
```

- **`file`**: Relative path today; future LMS uses Supabase Storage URL or signed URL (same field, adapter in LMS).
- **`defaultTempo`**: Fallback BPM when score has no tempo marking.
- **Tempo from score**: Parser reads `<sound tempo="N">` or `<metronome>` and updates UI + playback.
- **Playback sound (parser only, not overlays)**: Grace notes scheduled before main-note anchor; dynamics from named markings and `<sound dynamics="N">` (MuseScore MIDI 0–127). Overlay timing unchanged.

---

## 4. MusicXML runtime API

**Preferred import:** `scripts/musicxml/index.js` (re-exports runtime + parser helpers).

Standalone / legacy import: `scripts/musicxml/runtime.js`

### Initialization

```javascript
import {
  initializeMusicXmlRuntime,
  stopAllMusicXmlPlayback,
  setMusicXmlPlaybackObserver,
  syncMusicXmlLayoutsIn,
} from "./musicxml/index.js";

// root: HTMLElement containing [data-musicxml-block="true"] sections
await initializeMusicXmlRuntime(rootElement);
```

Call **`stopAllMusicXmlPlayback()`** before unmounting lesson DOM or switching lessons.

Call **`syncMusicXmlLayoutsIn(container)`** after tab/accordion visibility changes so overlays re-align.

### Playback observer

```javascript
setMusicXmlPlaybackObserver((snapshot) => {
  // snapshot: { blockId, title, isPlaying, isPaused, tempo, currentTick, totalTicks, reason, … }
});
```

Used by the footer mini player and inline control sync.

### Controller access

```javascript
getPrimaryMusicXmlController();  // active or first score
getActiveMusicXmlController();   // currently playing block
// controller.play({ startTick }), .pauseResume(), .stop(), .setTempo(bpm), .seekToRatio(r)
```

### Volume

```javascript
setMusicXmlMasterVolume(0.5);           // 0–1 normalized
setMusicXmlVolumeUiSync(handler);       // keep footer + inline sliders in sync
MUSICXML_DEFAULT_VOLUME_PERCENT;        // 50
```

---

## 5. Overlay systems (do not conflate)

Two **independent** overlay pipelines share measure geometry from `MeasureOverlayEngine.js` but must remain separately maintainable.

| System | Purpose | Module |
|--------|---------|--------|
| **Playback overlay** | Blue measure highlight during playback | `MeasureOverlayEngine.js` + `OverlayRenderer.js` |
| **RNA overlay** | Roman numeral analysis labels from `<tonelab-rna>` | `RnaOverlayEngine.js` |

### RNA custom XML (inside measures)

```xml
<tonelab-rna fn="T" fig="5,3" x="300.00" beat="1" staff="2" />
```

| Attribute | Meaning |
|-----------|---------|
| `fn` | Function label (e.g. `T`, `S`, `D`) |
| `fig` | Figure line(s), comma-separated |
| `x` | Horizontal position in layout tenths |
| `beat` | Beat index in measure |
| `staff` | `1` treble / `2` bass (default) |

RNA is **additive only** — it must not modify playback parsing or the blue bar overlay engine.

---

## 6. Mini player

Footer sticky player (`#miniPlayerShell`) controls whichever media was **last started**:

| Mode | Source |
|------|--------|
| `audio` | HTML `<audio>` elements in lesson |
| `video` | HTML `<video>` elements |
| `musicxml` | Active score controller (Play/Pause/Stop/Tempo) |

Mobile (≤764px): collapsible dock, draggable FAB when collapsed, back-to-top aligned above FAB in portrait.

---

## 7. Mobile behavior (portrait)

| Feature | Behavior |
|---------|----------|
| PDF mobile mode | `max-width: 700px` + portrait — OSMD scaled inside viewport |
| Viewport height | `50dvh` (scroll inside viewport) |
| RNA placement | Extra vertical offset toward staff on portrait |
| Mini player | Full-width bar or collapsed FAB |

---

## 8. Tech stack summary

| Component | Choice |
|-----------|--------|
| App | Vanilla JS ES modules, no framework |
| Styles | Single `styles/main.css`, CSS custom properties |
| Scores | OpenSheetMusicDisplay 1.9.x |
| Audio engine | Tone.js 15.x |
| Lesson storage | Static JSON (local) |
| Persistence | `localStorage` (theme, scroll, mini player dock) |

**Dependencies:** `npm install` → `opensheetmusicdisplay`, `tone`.

**No bundler** in this repo today; LMS may bundle this code via Vite as a library without converting runtime to React.

---

## 9. LMS integration guidance

**Step-by-step checklist:** [`LMS-INTEGRATION.md`](./LMS-INTEGRATION.md) (CSS, Vite, Supabase URLs, Tone/OSMD, regression tests).

### Embed API (recommended)

```javascript
import {
  mountToneLabLessonContent,
  unmountToneLabLessonContent,
  syncMusicXmlLayoutsIn,
} from "./scripts/embed/lms-api.js";

// React (simplified)
useEffect(() => {
  let cancelled = false;
  (async () => {
    await mountToneLabLessonContent({
      root: containerRef.current,
      lesson: lessonJson,           // same schema as data/lesson-*.json
      courseTitle: course.title,
      onPlaybackSnapshot: setScorePlayback,
    });
    if (cancelled) unmountToneLabLessonContent();
  })();
  return () => unmountToneLabLessonContent();
}, [lessonId]);
```

| Function | Purpose |
|----------|---------|
| `mountToneLabLessonContent({ root, lesson, … })` | Render blocks + init MusicXML in `root` |
| `unmountToneLabLessonContent()` | Clear DOM, stop playback, detach observer |
| `syncMusicXmlLayoutsIn(element)` | Re-measure OSMD when tabs/accordion reveal scores |

Optional DOM chrome (sidebar, mini player, TOC) can live in React or reuse `index.html` markup — pass `domScope` so `bindLessonPageDom()` resolves refs.

### Recommended approach (Phase 1)

1. LMS (React) fetches lesson JSON from Supabase.
2. Mount content with `mountToneLabLessonContent({ root, lesson })`.
3. Wire LMS footer player to `onPlaybackSnapshot` / `setMusicXmlPlaybackObserver`.
4. On route leave: `unmountToneLabLessonContent()`.
5. For simple blocks only, React may render equivalents later — **MusicXML blocks stay on this runtime**.

Plain JS runtime **does not require** React rewrite for correct behavior.

### Content adapter (Supabase)

Map storage paths to block `file`, `src`, `url` fields:

```javascript
// Pseudocode
block.file = await supabase.storage.from("scores").getPublicUrl(path);
```

Keep block schema unchanged.

### Lifecycle pitfalls

- React Strict Mode double mount → guard with stable block id + dispose on unmount
- Tabs/accordion hiding scores → call `syncMusicXmlLayoutsIn` or keep panels mounted but hidden
- Do not re-render OSMD container on unrelated React state updates

---

## 10. Asset layout

```
assets/
  icons/callout/          # Shared callout SVGs (see assets/icons/README.md)
  lessons/lesson-NN/
    images/   audio/   video/
  musicxml/
    course-…/module-…/lesson-…/score-….musicxml   # target layout
    musicxml-test-file/                            # current test scores
```

See `instructions/PHASE-6-MUSICXML-ARCHITECTURE.md` for naming conventions.

---

## 11. Local development

```bash
npm install
npx serve .
```

Open via HTTP (not `file://`). Use hash navigation: `#lesson-01`.

---

## 12. Related documentation

- [`LMS-INTEGRATION.md`](./LMS-INTEGRATION.md) — LMS embed checklist (Phase 1–3)
- `instructions/LESSON-SYSTEM-ROADMAP.md` — phases 4–8 (UX, MusicXML, React, CMS)
- `instructions/PHASE-6-MUSICXML-ARCHITECTURE.md` — file strategy, extended schema
- `instructions/PHASE-6-RENDERER-EVALUATION.md` — OSMD vs Verovio (future)
- `instructions/ROMAN_NUMERAL_ANALYSIS/RNA_OVERLAY.md` — RNA implementation rules
- `instructions/LESSON-PAGE-INSTRUCTION.md` — original lesson page design notes

---

## 13. Test scores

| File | Use |
|------|-----|
| `Clocks2.musicxml` | Large score, many RNA entries |
| `1233.musicxml` | Small score, layout tests |
| `melodija2_1.musicxml` | Tempo, grace notes, numeric `sound dynamics` |
| Course scores under `assets/musicxml/course-modern-harmony/` | Schema/path examples |

---

## 14. Changelog / branch notes

### Merged to `master` (from `rna_overlay`)

- Modular refactor: `core/`, `lesson/`, `ui/`, `embed/lms-api.js`, MusicXML `core/` / `parse/` / `playback/`
- LMS embed API: `mountToneLabLessonContent`, `unmountToneLabLessonContent`
- RNA overlay with mobile portrait placement tuning
- Lesson-switch persistence for RNA and layout sync
- MusicXML tempo from score file
- Unified mini player (audio / video / score)
- Mobile portrait: 50dvh viewport, dock / back-to-top alignment
- Inline MusicXML controls (volume, footer sync)
- Playback parser: grace notes + MuseScore `sound dynamics`
- Fix: `setActiveBlockId()` for session state during `stopAllMusicXmlPlayback`

Use [`LMS-INTEGRATION.md`](./LMS-INTEGRATION.md) when wiring this repo into the React LMS.
