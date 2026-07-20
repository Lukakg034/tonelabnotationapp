/** Quarter-note beats (4/4 = 4 beats per measure). */
export type DurationValue = 'w' | 'h' | 'q' | '8' | '16'

export type Clef = 'treble' | 'bass'

/** Editor-supported meters (see meterUtils.meterToBeatsPerMeasure). */
export type Meter = '2/4' | '3/4' | '4/4' | '6/8'

export type Accidental = 'bb' | 'b' | 'n' | '#' | '##'

export interface ScoreKeySignature {
  type: 'sharp' | 'flat' | 'none'
  count: number
}

export interface Note {
  pitch: string
  duration: DurationValue
  type: 'note' | 'rest'
  /** Manual accidental; overrides key-signature defaults when set. */
  accidental?: Accidental
  /** Augmentation dots (0–2 supported in editor). */
  dots?: number
  /** Voice within the staff (1-based). */
  voice?: number
}

export interface Measure {
  timeSignature: Meter
  notes: Note[]
}

export type GrandStaffRole = 'upper' | 'lower'

export interface Staff {
  clef: Clef
  measures: Measure[]
  /** Keyboard grand staff: paired staves share the same measure rows. */
  grandStaffRole?: GrandStaffRole
}

export interface System {
  staves: Staff[]
}

export interface Score {
  keySignature: ScoreKeySignature
  systems: System[]
}

export interface Cursor {
  systemIndex: number
  staffIndex: number
  measureIndex: number
  /** Insert position: 0 = before first note, length = append at end. */
  noteIndex: number
}
