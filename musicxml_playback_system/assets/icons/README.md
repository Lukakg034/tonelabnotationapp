# Lesson icons

Shared SVG assets for lesson UI blocks. Paths are referenced from lesson JSON (same pattern as images and MusicXML files).

## Callout icons (`callout/`)

Used by `callout` blocks via the `icon` field:

```json
{
  "type": "callout",
  "calloutType": "Important",
  "icon": "./assets/icons/callout/warning.svg",
  "text": "…"
}
```

### Catalog

| File | Built-in key | Typical use |
|------|--------------|-------------|
| `callout/tip.svg` | `tip` | Hints, general guidance |
| `callout/warning.svg` | `warning` | Common mistakes, caution |
| `callout/important.svg` | `important` | Must-read notes |
| `callout/listen.svg` | `listen` | Listening tasks, ear training |
| `callout/practice.svg` | `practice` | Exercises, homework |

You may use either:

- **Built-in key** in JSON: `"icon": "warning"` (no HTTP request)
- **Asset path**: `"icon": "./assets/icons/callout/warning.svg"` (fetched and inlined; inherits `--callout-icon` color)

`calloutType` controls the **animated border** palette. `icon` controls the **glyph** (they can differ).

### Authoring rules for new SVGs

- **24×24 `viewBox`**, stroke icons preferred
- Use `stroke="currentColor"` / `fill="currentColor"` so icons follow theme and callout type color
- No scripts, embedded fonts, or external references
- Keep file size small (under ~2 KB)

### LMS / Supabase

Rewrite `icon` paths to storage URLs before mount (same adapter as `block.file`):

```javascript
if (block.type === "callout" && block.icon?.startsWith("./")) {
  block.icon = resolveAssetUrl(block.icon);
}
```

Suggested storage layout: `lesson-assets/icons/callout/{name}.svg`
