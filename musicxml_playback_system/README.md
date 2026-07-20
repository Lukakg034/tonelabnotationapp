# ToneLab — Lesson Page

Music-school lesson viewer and **content engine** for the ToneLab platform. Lessons are JSON-driven, block-based pages with embedded notation, media, and interactive MusicXML playback.

This repository is the prototype for the main lesson experience inside a larger LMS (React + Vite + Supabase). It can be embedded as plain JavaScript modules or integrated incrementally without a full rewrite.

## What this project is

- A **single-page lesson app** that loads course/lesson metadata and renders structured educational content.
- The **MusicXML runtime**: OSMD score rendering, Tone.js playback, measure highlight overlay, and custom Roman Numeral Analysis (RNA) overlays.
- A **reference implementation** for block schema, asset layout, and LMS handoff (see [`project.spec.md`](./project.spec.md)).

## Features

### Lesson experience
- Block-based content: text, images, notation figures, audio, video, callouts, tabs, accordions, dividers
- Sidebar lesson navigation and in-lesson table of contents
- Scroll-based reading progress bar
- Light / dark / system theme
- Local progress memory (last lesson, scroll position, completion)
- Image lightbox
- Sticky footer **mini player** for audio, video, and MusicXML score playback (unified controls)
- Collapsible mini player dock on mobile with draggable FAB

### MusicXML
- Score rendering via **OpenSheetMusicDisplay (OSMD)**
- Playback via **Tone.js** sampler
- Tempo from MusicXML (`<sound tempo>` / metronome) with inline + footer controls
- **Grace notes** and **dynamics** in sound playback (parser; OSMD already renders them)
- **Playback overlay** — blue measure highlight synced to playback
- **RNA overlay** — custom `<tonelab-rna>` elements in MusicXML (harmonic analysis labels)
- Inline Roman numeral tokens in lesson text (`[rn:…]`)
- Mobile portrait: scaled score viewport, internal scroll, tuned overlay placement

## Tech stack

| Layer | Technology |
|-------|------------|
| UI shell | HTML, CSS, vanilla JavaScript (ES modules) |
| Lesson data | JSON (`data/lessons-index.json`, `data/lesson-*.json`) |
| Notation render | [OpenSheetMusicDisplay](https://github.com/opensheetmusicdisplay/opensheetmusicdisplay) ^1.9.9 |
| Audio playback | [Tone.js](https://tonejs.github.io/) ^15.1.22 |
| Build | None required for local dev (static files + ES modules) |
| Backend | None in this repo (future: Supabase via LMS) |

## Quick start

1. Install dependencies (OSMD and Tone.js assets under `node_modules/`):

   ```bash
   npm install
   ```

2. Serve the project root with any static HTTP server (required for ES modules and fetches):

   ```bash
   npx serve .
   ```

   Or use VS Code Live Server, `python -m http.server`, etc.

3. Open the served URL (e.g. `http://localhost:3000`) in a browser.

4. Navigate lessons via the sidebar or URL hash (`#lesson-01`).

### LMS embed (React)

Import the embed API from this repo (or via npm `exports` once published):

```javascript
import {
  mountToneLabLessonContent,
  unmountToneLabLessonContent,
} from "./scripts/embed/lms-api.js";

// Inside a React useEffect:
await mountToneLabLessonContent({
  root: contentRef.current,
  lesson: lessonJsonFromSupabase,
  courseTitle: "Modern Harmony Essentials",
  onPlaybackSnapshot: (snapshot) => { /* sync LMS footer player */ },
});

return () => unmountToneLabLessonContent();
```

See [`LMS-INTEGRATION.md`](./LMS-INTEGRATION.md) for the full checklist (CSS, Vite, Supabase assets, Tone/OSMD loading).

> **Note:** Opening `index.html` directly from the filesystem (`file://`) may fail for module imports and JSON fetches.

## Project layout

```
├── index.html              # App shell
├── data/                   # Lesson index + lesson JSON
├── assets/
│   ├── icons/callout/      # Shared callout SVGs (see assets/icons/README.md)
│   ├── lessons/            # Per-lesson images, audio, video
│   └── musicxml/           # Score files (.musicxml)
├── scripts/
│   ├── app.js              # Thin bootstrap → lesson/initApp.js
│   ├── core/               # Constants, shared state, DOM refs (embed-aware)
│   ├── lesson/             # Course/lesson loading, TOC, scroll progress
│   ├── ui/                 # Theme, mini player, shell interactions
│   ├── embed/
│   │   └── lms-api.js      # mountToneLabLessonContent / unmount (React LMS)
│   ├── blocks/             # Block renderers (text, media, musicxml, …)
│   ├── lib/                # DOM helpers, Roman numeral tokens
│   └── musicxml/
│       ├── index.js        # Public MusicXML API
│       ├── runtime.js      # OSMD + Tone playback controller
│       ├── core/           # Session / controller registry
│       ├── parse/          # MusicXML event + tempo parsing
│       ├── playback/       # Tone.js / OSMD loaders
│       └── overlay/        # Measure, RNA, overlay renderer
├── styles/main.css
├── LMS-INTEGRATION.md      # Checklist for React LMS embed
├── project.spec.md
└── instructions/           # Roadmap, architecture, overlay docs
```

## Documentation

| Document | Purpose |
|----------|---------|
| [`LMS-INTEGRATION.md`](./LMS-INTEGRATION.md) | **LMS handoff checklist** — Vite, CSS, Supabase, embed API |
| [`assets/icons/README.md`](./assets/icons/README.md) | Callout icon pack + authoring rules |
| [`project.spec.md`](./project.spec.md) | Product + technical spec, APIs, block schema |
| [`instructions/LESSON-SYSTEM-ROADMAP.md`](./instructions/LESSON-SYSTEM-ROADMAP.md) | Development phases |
| [`instructions/PHASE-6-MUSICXML-ARCHITECTURE.md`](./instructions/PHASE-6-MUSICXML-ARCHITECTURE.md) | MusicXML file strategy and block schema |
| [`instructions/ROMAN_NUMERAL_ANALYSIS/RNA_OVERLAY.md`](./instructions/ROMAN_NUMERAL_ANALYSIS/RNA_OVERLAY.md) | `<tonelab-rna>` format and overlay rules |

## Branching

**`master`** is the stable baseline for LMS integration (includes `rna_overlay` work). Standalone demo: `npx serve .` → `#lesson-01`.

## License

ISC (see `package.json`).
