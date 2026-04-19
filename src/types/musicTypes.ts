/** Quarter-note beats (4/4 = 4 beats per measure). */
export type DurationValue = 'w' | 'h' | 'q' | '8' | '16'

export type Clef = 'treble' | 'bass'

export type TimeSignature = '4/4'

export interface Note {
  pitch: string
  duration: DurationValue
  type: 'note' | 'rest'
}

export interface Measure {
  notes: Note[]
}

export interface Staff {
  clef: Clef
  timeSignature: TimeSignature
  measures: Measure[]
}

export interface System {
  staves: Staff[]
}

export interface Score {
  systems: System[]
}

export interface Cursor {
  systemIndex: number
  staffIndex: number
  measureIndex: number
  /** Insert position: 0 = before first note, length = append at end. */
  noteIndex: number
}
