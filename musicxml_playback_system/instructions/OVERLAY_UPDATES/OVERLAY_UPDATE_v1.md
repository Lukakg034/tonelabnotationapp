Refactor MusicXML runtime overlay system to fully separate layout providers from renderer type.

Current issue:
- OSMD fallback renderer is active for many scores
- Overlay system still tries to use VexFlow DOM measure fragment annotation
- This causes incorrect measure bounding boxes and top-left overlay misalignment

Tasks:
1. Introduce a unified MeasureLayoutProvider abstraction:
   - getMeasureBox(measureIndex)
   - getTotalLayoutWidth()

2. Implement two adapters:
   A) VexFlowAdapter:
      - uses DOM measure fragments (vf-measure)
      - uses getBoundingClientRect()

   B) OSMDAdapter:
      - uses getOsmdSemanticEntries()
      - maps measureIndex → bounding box

3. Modify createPlaybackController:
   - replace collectMeasureBoxes logic with MeasureLayoutProvider

4. Disable annotateMeasureFragments for OSMD renderer type entirely

5. Ensure overlay rendering only depends on MeasureLayoutProvider output

Goal:
- Fix overlay offset bug (top-left issue)
- Ensure OSMD fallback produces correct measure highlighting
- Remove DOM-dependent assumptions from OSMD rendering path