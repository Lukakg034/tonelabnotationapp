import type { NewScoreDraft, ScoreItem } from '../types/newScoreWizard'
import { sortScoreItems } from '../types/newScoreWizard'
import { draftTimeSignatureToMeter } from '../music/meterUtils'
import { keySignatureFromWizard } from '../music/keySignatureFromWizard'
import type { Measure, Meter, Score, Staff, System } from '../types/musicTypes'

function emptyMeasure(): Measure {
  return { notes: [], timeSignature: '4/4' }
}

function createStaff(): Staff {
  return {
    clef: 'treble',
    measures: [emptyMeasure(), emptyMeasure(), emptyMeasure(), emptyMeasure()],
  }
}

export function createEmptyScore(): Score {
  const system: System = {
    staves: [createStaff()],
  }
  return {
    keySignature: { type: 'none', count: 0 },
    systems: [system],
  }
}

export function measuresTemplate(measureCount: number, meter: Meter): Measure[] {
  return Array.from({ length: measureCount }, () => ({
    notes: [],
    timeSignature: meter,
  }))
}

/** Append new staves from wizard items; matches existing measure count and meters. */
export function appendScoreItems(score: Score, items: ScoreItem[]): Score | null {
  const staves = score.systems[0]?.staves
  if (!staves || staves.length === 0) return null
  const ref = staves[0]
  const measureCount = ref.measures.length
  const meter = ref.measures[0]?.timeSignature ?? '4/4'
  const sorted = sortScoreItems(items)
  if (sorted.length === 0) return null

  const next = structuredClone(score)
  const out = next.systems[0].staves
  for (const item of sorted) {
    if (item.type === 'voice') {
      out.push({
        clef: item.clef,
        measures: measuresTemplate(measureCount, meter),
      })
    } else {
      out.push({
        clef: item.clefs[0],
        measures: measuresTemplate(measureCount, meter),
        grandStaffRole: 'upper',
      })
      out.push({
        clef: item.clefs[1],
        measures: measuresTemplate(measureCount, meter),
        grandStaffRole: 'lower',
      })
    }
  }
  return next
}

export function scoreFromNewScoreDraft(draft: NewScoreDraft): Score {
  const meter = draftTimeSignatureToMeter(draft.timeSignature)
  const keySignature = keySignatureFromWizard(draft.keySignature)
  const measureCount = Math.max(1, Math.min(200, draft.measures))
  const staves: Staff[] = []
  const sorted = sortScoreItems(draft.items)
  if (sorted.length === 0) {
    staves.push({ clef: 'treble', measures: measuresTemplate(measureCount, meter) })
  } else {
    for (const item of sorted) {
      if (item.type === 'voice') {
        staves.push({
          clef: item.clef,
          measures: measuresTemplate(measureCount, meter),
        })
      } else {
        staves.push({
          clef: item.clefs[0],
          measures: measuresTemplate(measureCount, meter),
          grandStaffRole: 'upper',
        })
        staves.push({
          clef: item.clefs[1],
          measures: measuresTemplate(measureCount, meter),
          grandStaffRole: 'lower',
        })
      }
    }
  }
  return {
    keySignature,
    systems: [{ staves }],
  }
}
