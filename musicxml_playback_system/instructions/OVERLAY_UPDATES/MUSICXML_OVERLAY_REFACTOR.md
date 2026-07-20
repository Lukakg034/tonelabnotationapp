# MusicXML Overlay Engine Refactor Specification (Cursor Instruction)

## 🎯 Goal

Refactor the current MusicXML overlay system from a **DOM-heuristic based approach** into a **deterministic, cache-driven overlay engine**.

The system must clearly separate:

- MusicXML parsing (musical/time model)
- OSMD rendering (visual SVG layer)
- Overlay positioning (mapping layer)
- Playback (time-based engine)

---

# 🧱 Target Architecture

## 1. Music Model Layer (existing parsedData)

Do not fundamentally change parsing logic.

Ensure it provides at least:

```ts
measureMap: {
  index: number
  number: number
  startTick: number
  endTick: number
  systemIndex?: number
}
```

This is the musical truth layer (time-based).

2. Render Layer (OSMD)

OSMD is responsible ONLY for:

Rendering MusicXML into SVG
Displaying notation
Optional cursor visualization

❗ OSMD must NOT be used for runtime layout computation.

3. NEW: Overlay Engine (CORE CHANGE)

Create a dedicated module:

overlay/MeasureOverlayEngine.js
🧠 Core Concept

Replace all runtime DOM inference with:

A deterministic overlay cache built once after rendering.

❌ Remove / Avoid

During playback or runtime:

DOM querying (querySelector, getBoundingClientRect)
measure detection heuristics
grouping fragments via DOM traversal
union-based box reconstruction
sequential fallback layout guessing

These are considered legacy fallback logic and must not be used in playback path.

✅ Introduce
Overlay Cache (Single Source of Truth)
Map<measureIndex, OverlayRect>
OverlayRect = {
  left: number,
  top: number,
  width: number,
  height: number,
  right: number,
  bottom: number
}
⚙️ BUILD PHASE (RUNS ONCE PER RENDER)
Function
buildOverlayCache(viewport, svg, parsedData)
Execution time:

Must run ONLY AFTER:

await osmd.render()
Steps
1. Extract Measure DOM Elements (ONE TIME ONLY)

Prefer:

[data-measure-index]
OSMD internal mapping (if available)
fallback DOM scan ONLY in build phase
2. Map Measures → Rectangles

Create stable mapping:

measureIndex → DOM bounding box
3. Normalize Geometry

Apply:

invalid rect filtering
height sanitization
staff/system normalization
overflow clamping
4. Output
return Map<measureIndex, OverlayRect>

This becomes immutable until next layout invalidation.

⚡ RUNTIME (PLAYBACK PHASE)
STRICT RULE

During playback:

❌ NEVER:
query DOM
recompute layout
rebuild grouping
perform geometry inference
re-run OSMD traversal
✅ ONLY:
const rect = overlayCache.get(activeMeasureIndex)

Then render overlay directly.

Fallback Strategy (allowed)

If measureIndex is missing:

nearestIndex ± [1..3]

This must use ONLY cache, not DOM.

🎵 PLAYBACK FLOW
Tone.js tick
   ↓
activeMeasureIndex (from parsedData)
   ↓
overlayCache.get(index)
   ↓
renderOverlay(rect)
🧩 MODULES
1. MeasureOverlayEngine.js

Must include:

buildOverlayCache()
getOverlayRect(measureIndex)
invalidate()
rebuildOnResize()
2. OverlayRenderer.js

Responsible only for DOM updates:

applyOverlay(rect)
hideOverlay()
syncOverlayPosition()

No layout logic allowed here.

3. (Optional) OsmdLayoutAdapter.js

If needed:

extracts DOM rects once after render
provides raw snapshot for cache builder
MUST NOT be used during playback
🔥 CRITICAL RULES
❌ Forbidden in playback path:
DOM measurement
SVG traversal
heuristic grouping
real-time layout inference
union/reduction of boxes
sequential fallback scanning
✅ Allowed:
cache lookup
precomputed layout usage
debounce-based rebuild on resize
🧪 RESIZE STRATEGY

On viewport resize:

debounce (150–300ms)
   ↓
rebuildOverlayCache()

❗ Must NOT happen during playback frame loop.

🎯 PLAYBACK CONTROLLER CHANGE

Replace all logic like:

layoutProvider.getMeasureOverlayRect()

With:

overlayEngine.getOverlayRect(measureIndex)
🚀 MIGRATION PLAN
Phase 1 — Introduce New Engine
Implement OverlayEngine alongside existing system
Log differences vs legacy output
No removal yet
Phase 2 — Switch Playback
Playback uses OverlayEngine exclusively
Legacy system kept as fallback/debug only
Phase 3 — Remove Legacy Logic

Delete:

sequential DOM fallback detection
unionMeasureBox runtime chains
collectSequentialOsmdMeasureNodes
DOM-based measure inference logic
🧠 DESIGN PRINCIPLE

Layout is computed once. Playback is lookup-only.

💡 EXPECTED IMPROVEMENTS

This refactor resolves:

overlay offset drift (top-left bug)
inconsistent scaling across zoom levels
multi-system alignment issues
OSMD DOM instability
performance spikes during playback
unpredictable fallback behavior
🧭 FINAL NOTE

This is not a micro-optimization refactor.

It is an architectural correction:
from DOM-driven inference system → to data-driven playback system.