import { XMLParser } from 'fast-xml-parser'
import type {
  Clef,
  Measure,
  Meter,
  Note,
  Score,
  ScoreKeySignature,
  Staff,
} from '../types/musicTypes'

function asArray<T>(x: T | T[] | undefined | null): T[] {
  if (x == null) return []
  return Array.isArray(x) ? x : [x]
}

function asRecordArray(x: unknown): Record<string, unknown>[] {
  return asArray(x) as Record<string, unknown>[]
}

function getText(v: unknown): string {
  if (v == null) return ''
  if (typeof v === 'string' || typeof v === 'number') return String(v)
  if (typeof v === 'object' && v !== null && '#text' in v) {
    return String((v as { '#text': unknown })['#text'])
  }
  return String(v)
}

function parseIntDef(s: unknown, d: number): number {
  const n = parseInt(String(s ?? ''), 10)
  return Number.isFinite(n) ? n : d
}

function fifthsToKey(fifths: number): ScoreKeySignature {
  if (fifths === 0) return { type: 'none', count: 0 }
  if (fifths > 0) return { type: 'sharp', count: Math.min(7, fifths) }
  return { type: 'flat', count: Math.min(7, -fifths) }
}

function musicXmlMeter(beats: string, beatType: string): Meter {
  const b = `${beats}/${beatType}`
  if (b === '2/4' || b === '3/4' || b === '4/4' || b === '6/8') return b
  return '4/4'
}

function extractTime(attrs: Record<string, unknown> | undefined): Meter | null {
  if (!attrs) return null
  const time = attrs.time as Record<string, unknown> | undefined
  if (!time) return null
  const beatsRaw = time.beats ?? (time as { beat?: unknown }).beat
  const beatTypeRaw =
    time['beat-type'] ?? (time as { 'beat-type'?: unknown })['beat-type']
  const beats = getText(asArray(beatsRaw)[0] ?? beatsRaw)
  const beatType = getText(asArray(beatTypeRaw)[0] ?? beatTypeRaw)
  if (!beats || !beatType) return null
  return musicXmlMeter(beats, beatType)
}

function extractKey(attrs: Record<string, unknown> | undefined): ScoreKeySignature | null {
  if (!attrs) return null
  const key = attrs.key as Record<string, unknown> | undefined
  if (!key) return null
  const fifths = parseIntDef(getText(key.fifths), 0)
  return fifthsToKey(fifths)
}

function extractClef(attrs: Record<string, unknown> | undefined): Clef | null {
  if (!attrs) return null
  const clef = attrs.clef as Record<string, unknown> | undefined
  if (!clef) return null
  const sign = getText(clef.sign).toUpperCase()
  if (sign === 'F') return 'bass'
  return 'treble'
}

function countDots(n: Record<string, unknown>): number {
  const d = n.dot
  if (d == null) return 0
  return asArray(d).length
}

function durationShape(
  divisions: number,
  durationXml: number,
  typeXml: string,
  dotCount: number,
): { duration: Note['duration']; dots?: number } {
  const t = typeXml.toLowerCase()
  let base: Note['duration'] = 'q'
  if (t.includes('whole')) base = 'w'
  else if (t.includes('half')) base = 'h'
  else if (t.includes('quarter')) base = 'q'
  else if (t.includes('eighth')) base = '8'
  else if (t.includes('16th') || t === '16') base = '16'
  else {
    const q = durationXml / Math.max(1, divisions)
    if (Math.abs(q - 4) < 0.02) base = 'w'
    else if (Math.abs(q - 2) < 0.02) base = 'h'
    else if (Math.abs(q - 1) < 0.02) base = 'q'
    else if (Math.abs(q - 0.5) < 0.02) base = '8'
    else if (Math.abs(q - 0.25) < 0.02) base = '16'
  }
  const dots = dotCount > 0 ? Math.min(2, dotCount) : undefined
  return dots ? { duration: base, dots } : { duration: base }
}

function pitchFromXml(step: string, octave: number, alter: number): string {
  const s = step.trim().toUpperCase().slice(0, 1)
  let acc = ''
  if (alter === 1) acc = '#'
  else if (alter === -1) acc = 'b'
  else if (alter === 2) acc = '##'
  else if (alter === -2) acc = 'bb'
  return `${s}${acc}${octave}`
}

function parseNoteEl(
  raw: Record<string, unknown>,
  divisions: number,
): Note | null {
  if (raw.chord != null || raw.grace != null) return null

  const durationXml = parseIntDef(raw.duration, divisions)
  const typeStr = getText(raw.type).toLowerCase()
  const dots = countDots(raw)
  const shape = durationShape(divisions, durationXml, typeStr, dots)
  const voiceNum = raw.voice != null ? parseIntDef(getText(raw.voice), 1) : 1

  if (raw.rest != null) {
    const n: Note = {
      pitch: 'B4',
      duration: shape.duration,
      type: 'rest',
      voice: voiceNum >= 1 ? voiceNum : 1,
    }
    if (shape.dots) n.dots = shape.dots
    return n
  }

  const pitch = raw.pitch as Record<string, unknown> | undefined
  if (!pitch) return null

  const step = getText(pitch.step) || 'C'
  const octave = parseIntDef(pitch.octave, 4)
  const alter = pitch.alter != null ? Number(getText(pitch.alter)) : 0
  const pitchStr = pitchFromXml(step, octave, alter)

  const n: Note = {
    pitch: pitchStr,
    duration: shape.duration,
    type: 'note',
    voice: voiceNum >= 1 ? voiceNum : 1,
  }
  if (shape.dots) n.dots = shape.dots
  return n
}

function parsePart(part: Record<string, unknown>): Staff | null {
  const measuresRaw = asRecordArray(part.measure)
  if (measuresRaw.length === 0) return null

  let divisions = 4
  let meter: Meter = '4/4'
  let clef: Clef = 'treble'
  const measures: Measure[] = []

  for (const meas of measuresRaw) {
    const attrs = meas.attributes as Record<string, unknown> | undefined
    if (attrs?.divisions != null) {
      divisions = parseIntDef(getText(attrs.divisions), divisions)
    }
    const mTime = extractTime(attrs)
    if (mTime) meter = mTime
    const mClef = extractClef(attrs)
    if (mClef) clef = mClef

    const noteEls = asRecordArray(meas.note)
    const notes: Note[] = []
    for (const ne of noteEls) {
      const pn = parseNoteEl(ne, divisions)
      if (pn) notes.push(pn)
    }

    measures.push({
      timeSignature: meter,
      notes,
    })
  }

  return { clef, measures }
}

/**
 * Best-effort MusicXML (score-partwise) → app `Score`. Unsupported layouts fall back to defaults.
 */
export function parseMusicXmlToScore(xml: string): Score | null {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    removeNSPrefix: true,
  })

  let doc: unknown
  try {
    doc = parser.parse(xml)
  } catch {
    return null
  }

  const root = doc as Record<string, unknown>
  const scorePartwise =
    (root.scorePartwise as Record<string, unknown> | undefined) ??
    (root['score-partwise'] as Record<string, unknown> | undefined)

  if (!scorePartwise) return null

  const parts = asRecordArray(scorePartwise.part)
  if (parts.length === 0) return null

  let keySignature: ScoreKeySignature = { type: 'none', count: 0 }
  const firstMeas = asRecordArray(parts[0]?.measure)[0]
  if (firstMeas) {
    const attrs = firstMeas.attributes as Record<string, unknown> | undefined
    const k = extractKey(attrs)
    if (k) keySignature = k
  }

  const staves: Staff[] = []
  for (const part of parts) {
    const staff = parsePart(part)
    if (staff) staves.push(staff)
  }

  if (staves.length === 0) return null

  return {
    keySignature,
    systems: [{ staves }],
  }
}
