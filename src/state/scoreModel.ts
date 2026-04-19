import type { Measure, Score, Staff, System } from '../types/musicTypes'

function emptyMeasure(): Measure {
  return { notes: [] }
}

function createStaff(): Staff {
  return {
    clef: 'treble',
    timeSignature: '4/4',
    measures: [emptyMeasure(), emptyMeasure(), emptyMeasure(), emptyMeasure()],
  }
}

export function createEmptyScore(): Score {
  const system: System = {
    staves: [createStaff()],
  }
  return { systems: [system] }
}
