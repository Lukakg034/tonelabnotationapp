# LMS Integration Checklist

This document lists everything required to embed the ToneLab Lesson Page (plain JS) inside the **React + Vite + Supabase** LMS. Use it as the handoff checklist when copying, submoduling, or npm-linking this repo.

**Primary integration surface:** `scripts/embed/lms-api.js`  
**Full spec:** [`project.spec.md`](./project.spec.md)  
**Standalone reference:** run `npx serve .` and open `index.html`

---

## Phase 1 — Minimum viable embed

### 1. Bring this repo into the LMS monorepo

- [ ] Copy tree, git submodule, or workspace package (e.g. `packages/lesson-engine/`)
- [ ] Run `npm install` in this package (OSMD + Tone.js dependencies)
- [ ] Pin branch **`master`** (or tagged release) after merge from `rna_overlay`

### 2. Load styles

- [ ] Import **`styles/main.css`** in the LMS Vite entry (or lesson route layout)
- [ ] Confirm block layout, MusicXML viewport, mini player, and mobile portrait rules apply

### 3. Mount lesson content (React)

```javascript
import {
  mountToneLabLessonContent,
  unmountToneLabLessonContent,
  syncMusicXmlLayoutsIn,
} from "@tonelab/lessonpage"; // or relative path to scripts/embed/lms-api.js

useEffect(() => {
  if (!containerRef.current || !lessonJson) return undefined;

  let cancelled = false;
  (async () => {
    await mountToneLabLessonContent({
      root: containerRef.current,
      lesson: lessonJson,
      courseTitle: course.title,
      onPlaybackSnapshot: setScorePlayback,
    });
    if (cancelled) unmountToneLabLessonContent();
  })();

  return () => unmountToneLabLessonContent();
}, [lessonId]);
```

- [ ] Stable `ref` container — do not recreate DOM on unrelated React state updates
- [ ] Always **`unmountToneLabLessonContent()`** on route leave (React Strict Mode: mount → unmount → mount in dev)
- [ ] Handle mount errors (network, invalid JSON, missing score file)

### 4. Supabase content + assets

Lesson JSON schema stays the same as `data/lesson-*.json`. The LMS adapter only changes **URLs**:

- [ ] Fetch lesson document from Supabase (table or storage metadata)
- [ ] Rewrite **`block.file`** (MusicXML) to public or signed Storage URLs
- [ ] Rewrite **`src` / `url`** on audio, video, image blocks similarly
- [ ] Rewrite **`icon`** on callout blocks when using `./assets/icons/callout/…` paths (see [`assets/icons/README.md`](./assets/icons/README.md))
- [ ] Keep relative paths during local dev; absolute URLs in production

```javascript
// Pseudocode — run before mountToneLabLessonContent
function resolveAssetUrl(relativePath) {
  if (relativePath.startsWith("http")) return relativePath;
  return supabase.storage.from("lesson-assets").getPublicUrl(stripLeadingDot(relativePath)).data.publicUrl;
}

function adaptLessonBlocks(blocks) {
  return blocks.map((block) => {
    const next = { ...block };
    if (next.type === "callout" && next.icon?.startsWith("./")) {
      next.icon = resolveAssetUrl(next.icon);
    }
    // …same for block.file, image src, audio src, etc.
    return next;
  });
}
```

### 5. Tone.js + OSMD in Vite (critical)

Today `scripts/musicxml/playback/toneLoader.js` injects scripts from:

- `./node_modules/tone/build/Tone.js`
- `./node_modules/opensheetmusicdisplay/build/opensheetmusicdisplay.min.js`

These paths work with **`npx serve .`** at repo root but **break when bundled** unless you:

- [ ] **Option A:** Copy both builds to LMS `public/vendor/` and update paths (or env-based base URL), **or**
- [ ] **Option B:** Import Tone + OSMD as npm modules in Vite and set globals (`window.Tone`, `window.opensheetmusicdisplay`) before `initializeMusicXmlRuntime`, **or**
- [ ] **Option C:** Preload scripts in LMS `index.html` before the lesson route loads

Piano samples load from `https://tonejs.github.io/audio/salamander/` — ensure LMS CSP and network allow this URL.

### 6. Playback lifecycle

- [ ] Wire LMS footer / transport to **`onPlaybackSnapshot`** from embed API
- [ ] Call **`stopAllMusicXmlPlayback()`** or **`unmountToneLabLessonContent()`** when leaving the lesson
- [ ] On tab/accordion panel open: **`syncMusicXmlLayoutsIn(panelElement)`** so OSMD + overlays re-measure

---

## Phase 2 — UX parity (optional)

### Full shell vs content-only

| Mode | DOM | Notes |
|------|-----|--------|
| **Content-only** | Single `<div ref={…} />` | Minimal; React owns chrome. Some helpers expect optional ids (`#lessonToc`, `#readingProgressBar`) — may no-op or need guards. |
| **Full shell** | Reuse markup from `index.html` | Pass `domScope`; `bindLessonPageDom()` wires refs. Closer to standalone behavior. |

- [ ] Decide LMS chrome (sidebar, TOC, progress) — React vs reused HTML ids
- [ ] If reusing footer mini player: wire **`bindMusicXmlMiniPlayerControls`** pattern from `scripts/lesson/initApp.js`, or build React equivalent using `onPlaybackSnapshot`

### Package exports

`package.json` exports (for workspace import):

| Export | Path |
|--------|------|
| `.` / `./embed` | `scripts/embed/lms-api.js` |
| `./musicxml` | `scripts/musicxml/index.js` |
| `./lesson` | `scripts/lesson/lessonPage.js` |
| `./standalone` | `scripts/lesson/initApp.js` |

- [ ] Configure Vite alias or workspace name (e.g. `@tonelab/lessonpage`)
- [ ] Document CSS import path for consumers

---

## Phase 3 — Deferred (post-merge)

Not required for first LMS lesson view:

- [ ] Hairpin / wedge dynamics in playback parser
- [ ] Advanced grace steal-time rules
- [ ] Automated E2E tests
- [ ] CMS / authoring UI in Supabase
- [ ] React reimplementation of simple text blocks
- [ ] Auth, roles, billing (LMS-only)

---

## Regression checklist (before go-live)

Run on **desktop** and **mobile portrait**:

| Test | Score / lesson |
|------|----------------|
| Lesson load + block render | Any lesson JSON |
| MusicXML play / pause / tempo | `Clocks2.musicxml` (lesson-01) |
| RNA overlay alignment | `Clocks2.musicxml` |
| Measure highlight overlay | Any score with playback |
| Grace + dynamics playback | `melodija2_1.musicxml` (lesson-03) |
| Tabs / accordion scores | Lesson with nested MusicXML |
| Route leave stops audio | Navigate away mid-playback |
| Strict Mode (dev) | No duplicate controllers / stuck audio |

---

## Known limitations

1. **Global singleton state** — `dom`, `state`, MusicXML controller map are module singletons; one active lesson mount at a time is assumed.
2. **Overlay vs grace timing** — Grace notes may sound slightly before the measure overlay step; intentional (sound-only upgrade).
3. **No bundler in this repo** — LMS owns Vite configuration for Tone/OSMD.
4. **localStorage** — Standalone app persists theme, scroll, mini player dock; LMS may replace with Supabase user progress later.

---

## Quick links

| Resource | Location |
|----------|----------|
| Embed API | `scripts/embed/lms-api.js` |
| Mount lesson JSON | `scripts/lesson/lessonPage.js` → `mountLessonDocument` |
| MusicXML public API | `scripts/musicxml/index.js` |
| Block renderers | `scripts/blocks/` |
| Styles | `styles/main.css` |
