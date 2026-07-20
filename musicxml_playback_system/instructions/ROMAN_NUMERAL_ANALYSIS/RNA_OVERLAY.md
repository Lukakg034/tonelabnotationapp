# ToneLab – RNA Overlay System (MusicXML Extension)

## Overview

Implement a custom Roman Numeral Analysis (RNA) overlay system for ToneLab that extends MusicXML `<measure>` elements with a custom namespace element:

```xml
<tonelab-rna
  fn="T"
  fig="5,3"
  x="300.00"
  beat="1"
  staff="2"
/>
```
This system is used ONLY for rendering harmonic analysis overlays in the UI and MUST NOT interfere with existing MusicXML parsing or playback overlay logic.

Critical Constraint (DO NOT BREAK THIS)

⚠️ The existing playback overlay system is stable and sensitive.

You MUST ensure:
```
No modification of existing <note>, <harmony>, or playback parsing logic
No changes to timing, measure iteration, or MusicXML structural parsing
No dependency between RNA rendering and playback rendering
RNA system must be completely additive (non-invasive extension)
```
If unsure, isolate RNA logic in a separate rendering pipeline.

Goal

Render harmonic analysis (Roman Numerals + figured bass) visually aligned under the correct measure/system without affecting playback or note positioning.

XML Extension Format (V2)

RNA elements are placed directly inside <measure>:
```
<measure number="1">


  <tonelab-rna
    fn="T"
    fig="5,3"
    x="300.00"
    beat="1"
    staff="2"
  />

</measure>
```
Attribute Definitions
fn (required)

Roman numeral / harmonic function:

Examples:

T
S
D
DD
VII°
V/V
fig (required)

Figured bass / chord extensions:

Format:

comma-separated string
supports accidentals

Examples:
```
5,3
7,5,3
#5,b3,n7
6,4
x (required)
```
Horizontal position in MusicXML coordinate space.

Used for aligning RNA under the correct beat/note grouping
Derived from existing default-x or layout calculations
beat (required in V2)

Musical beat reference inside measure:

1 = first beat
2 = second beat
supports fractional values if needed (e.g. 2.5)

Used for fallback alignment when x positioning is unreliable or rescaled.

staff (required in V2)

Target staff index:

1 = upper staff (treble)
2 = lower staff (bass)

Used to determine vertical placement (Y axis base reference).

If missing, default to:

staff = 2

(i.e. place RNA below system / bass staff)

Rendering Rules
Horizontal positioning (X)

Priority:

x attribute (primary positioning)
fallback: compute from beat if needed (future enhancement)
Vertical positioning (Y)

Rules:

RNA is always rendered BELOW the system
Base Y is determined from:
bottom staff position
Offset is applied per staff:

Example:

staff 1 → slightly higher
staff 2 → deeper baseline (default)
Parser Implementation
Step 1: XML Extraction

Extract RNA nodes per measure:

measure.querySelectorAll("tonelab-rna")
Step 2: Parse attributes
{
  fn: string,
  fig: string[] (split by ","),
  x: number,
  beat: number,
  staff: number (default 2)
}
Step 3: Normalize data
Convert fig string → array
Ensure numeric parsing of x and beat
Normalize accidentals:
# → sharp
b → flat
n → natural
Step 4: Render pipeline

RNA rendering must be part of a SEPARATE layer:
```
MusicXML Renderer
   ├── Notes Layer (existing, unchanged)
   ├── Playback Overlay (existing, unchanged)
   └── RNA Overlay Layer (NEW)
RNA Overlay Component
```
Create a dedicated renderer:

<RNAOverlay data={rnaElements} />

Each RNA element renders:

Roman numeral (fn)
Vertical stacked figures (fig)
Positioned absolutely using:
x → horizontal alignment
staff → vertical baseline
system bottom offset → global Y anchor
Styling Requirements
Roman numeral block
inline-flex container
centered alignment
Figures
vertical column layout
reduced font size
tight line spacing
Integration Rules (IMPORTANT)
DO NOT:
modify playback timing engine
modify note-to-cursor mapping
alter existing MusicXML parsing flow
inject RNA into <note> or <notations>
DO:
treat RNA as overlay-only metadata
render after MusicXML layout is computed
keep it visually independent from playback state
Fallback Behavior

If no RNA exists in a measure:

render nothing
DO NOT insert placeholder elements

If RNA exists but missing attributes:

ignore that RNA entry safely
do not break rendering pipeline
Future Extensions (DO NOT IMPLEMENT YET)

These are reserved for later versions:

color
placement (above/below)
id
duration-based alignment
measure scaling normalization
Summary

This system introduces a lightweight, non-intrusive harmonic analysis layer on top of MusicXML rendering.

Key principle:

MusicXML = sound + structure
ToneLab RNA = pedagogy + analysis overlay

The two systems MUST remain fully decoupled.