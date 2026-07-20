# Phase 6 Renderer Evaluation - OSMD vs Verovio vs VexFlow

## Purpose

Compare renderer options for future `musicxml` block implementation in Phase 7.

Evaluation criteria from roadmap:
- rendering quality
- mobile support
- playback compatibility
- React integration

---

## 1) Option Summary

### OpenSheetMusicDisplay (OSMD)

Strengths:
- Mature MusicXML rendering experience for web notation workflows.
- Popular ecosystem and direct MusicXML-oriented developer experience.
- Fits browser-based score display use cases quickly.

Weaknesses:
- Playback layer is not a strong stable baseline in open implementation.
- Mobile audio timing issues are reported in some environments.
- Deeper customization can become difficult at lower rendering layers.

Best fit:
- Fastest path for high-quality visual rendering when advanced playback can be phased.

### Verovio

Strengths:
- Strong engraving quality and robust notation toolkit heritage.
- Supports MusicXML and `.mxl` ingestion through conversion pipeline.
- ESM/WASM usage aligns with Vite/React direction.

Weaknesses:
- Requires slightly steeper integration effort than simple drop-in display use.
- Team will need adapter abstractions early for clean app integration.

Best fit:
- High-quality notation platform with long-term flexibility for serious music education.

### VexFlow

Strengths:
- Excellent low-level notation rendering control.
- Strong for custom handcrafted notation UIs.

Weaknesses:
- No first-class native MusicXML import in core.
- Requires third-party bridges or custom parsing stack.
- Highest integration complexity for this project goal.

Best fit:
- Custom notation engines where MusicXML is not the primary source format.

---

## 2) Comparative Matrix

| Criterion | OSMD | Verovio | VexFlow |
|---|---|---|---|
| MusicXML readiness | High | High | Low (indirect) |
| Rendering quality | High | High (often strongest engraving) | Medium-High (depends on custom work) |
| Mobile support | Medium | Medium-High | Medium |
| Playback compatibility | Medium-Low | Medium | Low-Medium |
| React/Vite integration | Medium-High | High | High (but heavy custom layer) |
| Integration complexity | Medium | Medium | High |
| Long-term LMS/CMS suitability | High | High | Medium |

---

## 3) Recommendation

Primary recommendation for Phase 7+: **Verovio**  
Fallback option: **OSMD**

Rationale:
- Verovio gives the strongest long-term notation quality + structured toolkit approach.
- Works well with React/Vite via ESM/WASM loading model.
- Better architecture fit for a private music school platform that will grow into CMS/LMS workflows.

Fallback strategy:
- If Verovio integration complexity blocks timeline, use OSMD first for initial `musicxml` display and keep playback interactions phased.

---

## 4) Risk Notes

### Technical risks
- WASM loading and lifecycle complexity in SPA navigation.
- Performance on low-power mobile devices with large scores.
- Sync precision if score playback and audio are coupled later.

### Product risks
- Scope creep from advanced interaction goals too early.
- Renderer lock-in if adapter abstraction is skipped.

### Mitigations
- Build a renderer adapter interface before implementation.
- Keep `musicxml` block fallback image support in schema.
- Pilot with 2-3 representative score files before broad rollout.

---

## 5) Phase 7 Implementation Gate

Proceed to Phase 7 only after:
1. Renderer choice accepted (Verovio primary, OSMD fallback).
2. Adapter interface spec approved.
3. Initial score performance benchmarks accepted for desktop and mobile.
4. Error/fallback UX behavior confirmed for missing or invalid score files.

---

## 6) Useful References

- OSMD repository: [https://github.com/opensheetmusicdisplay/opensheetmusicdisplay](https://github.com/opensheetmusicdisplay/opensheetmusicdisplay)
- Verovio repository: [https://github.com/rism-digital/verovio](https://github.com/rism-digital/verovio)
- Verovio JS/WASM notes: [https://book.verovio.org/installing-or-building-from-sources/javascript-and-webassembly.html](https://book.verovio.org/installing-or-building-from-sources/javascript-and-webassembly.html)
- VexFlow repository: [https://github.com/vexflow/vexflow](https://github.com/vexflow/vexflow)
