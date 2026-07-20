The system must allow lesson text to contain harmonic symbols such as:

- T
- S
- D
- DD
- VII°
- Roman numeral analysis
- Figured bass notation
- Altered figures (#5, b3, n7, etc.)

These symbols must render visually as stacked vertical figures next to the harmonic function label.

---

# Example JSON Content

```json
{
  "type": "text",
  "title": "Dominantni septakord",
  "paragraphs": [
    "Dominantni septakord se obeležava kao [rn:fn=D;fig=7,5,3] i najčešće vodi ka tonici."
  ]
}
```
Expected Visual Result

The token:
```
[rn:fn=D;fig=7,5,3]
```
should render visually as:

D
7
5
3

where:

D is displayed normally
7 5 3 are stacked vertically
figures are aligned to the right side of the harmonic function label
Supported Syntax
Basic
```
[rn:fn=T;fig=5,3]
[rn:fn=S;fig=6]
[rn:fn=D;fig=7,5,3]
```
Altered Figures
```
[rn:fn=DD;fig=#5,3]
[rn:fn=D;fig=b5,#3]
[rn:fn=T;fig=n7]
```
Advanced Harmonic Symbols
```
[rn:fn=VIIo;fig=6,4,3]
[rn:fn=V/V;fig=7]
```
Internal Rules
IMPORTANT

The JSON content remains plain text.

Do NOT store HTML inside JSON.

BAD:
```
"<span class='roman'>...</span>"
```
GOOD:
```
[rn:fn=D;fig=7,5,3]
```

The renderer is responsible for converting semantic tokens into visual components.

Parser Requirements

Create a parser that:

Detects inline tokens using:
```
[rn: ... ]
```
Extracts token content
Parses key/value pairs separated by semicolons
Converts the token into a React component
Token Format
```
[rn:key=value;key=value]
```

Example:

```
[rn:fn=D;fig=7,5,3]
```

Parsed result:

```
{
  fn: "D",
  fig: ["7", "5", "3"]
}
```

React Architecture

Renderer Flow
```
Lesson JSON
    ↓
Paragraph renderer
    ↓
Inline token parser
    ↓
Semantic nodes
    ↓
React components
```

Required React Component

Create:
```
<RomanNumeral />
```
Props:
```
type RomanNumeralProps = {
  fn: string;
  figures: string[];
};
```
Example:
```
<RomanNumeral
  fn="D"
  figures={["7", "5", "3"]}
/>
```
Required Parser Function

Create:
```
parseInlineTokens(text: string)
```

The function should:

split normal text and RN tokens
return renderable React nodes

Example:

Input:
```
"Kadenca ide iz [rn:fn=S;fig=5,3] ka [rn:fn=D;fig=7]."
```
Output:
```
[
  "Kadenca ide iz ",
  <RomanNumeral fn="S" figures={["5","3"]} />,
  " ka ",
  <RomanNumeral fn="D" figures={["7"]} />,
  "."
]
```
Styling Requirements
Roman Numeral Wrapper
```
.rn {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  vertical-align: middle;
}
```
Figure Stack
```
.rn-figures {
  display: flex;
  flex-direction: column;
  line-height: 0.9;
  font-size: 0.7em;
}
```
Accidental Rendering Rules

Internally store accidentals as:
```
#
b
n
```
Renderer converts them visually:
```
Internal	Display

#5	♯5
b3	♭3
n7	♮7
```
Recommended Utility

Create:
```
formatFigureSymbol()
```
Example:
```
formatFigureSymbol("#5") // ♯5
formatFigureSymbol("b3") // ♭3
```
Important Constraints
DO NOT:
use dangerouslySetInnerHTML
inject HTML into JSON
rely on contentEditable
use a rich text editor for this feature
DO:
keep lesson content semantic
keep parser independent from editor
render tokens as React components
Future Extensibility

The system should be designed to support future extensions such as:

secondary dominants
modal interchange
jazz harmony
Nashville numbers
playback synchronization
harmonic analysis overlays
automatic MIDI generation
interactive harmony exercises

Therefore:

architecture must remain semantic
parser must be modular
token syntax must be extensible
Recommended Tech Approach
Suggested Regex

Use regex ONLY to locate tokens:
```
/\[rn:([^\]]+)\]/g
```
Then parse key/value pairs manually.

Avoid giant regex parsers.

Final Goal

Lesson authors should be able to write:
```
"Kadenca ide iz [rn:fn=S;fig=5,3] ka [rn:fn=D;fig=7] i završava se na [rn:fn=T;fig=5,3]."
```
while the frontend automatically renders professional harmonic analysis notation.