export type WizardClef = 'treble' | 'bass'

export type KeyboardClefs =
  | ['treble', 'bass']
  | ['treble', 'treble']
  | ['bass', 'bass']

export type ScoreItemVoice = {
  id: string
  type: 'voice'
  name: string
  clef: WizardClef
}

export type ScoreItemKeyboard = {
  id: string
  type: 'keyboard'
  name: string
  clefs: KeyboardClefs
}

export type ScoreItem = ScoreItemVoice | ScoreItemKeyboard

export type KeySignature = {
  tonic: string
  mode: 'major' | 'minor'
}

export type TimeSignatureOption =
  | '2/4'
  | '3/4'
  | '4/4'
  | '5/8'
  | '6/8'
  | '7/8'
  | '9/8'
  | '11/8'
  | '2/2'
  | '4/2'

export const TIME_SIGNATURE_OPTIONS: TimeSignatureOption[] = [
  '2/4',
  '3/4',
  '4/4',
  '5/8',
  '6/8',
  '7/8',
  '9/8',
  '11/8',
  '2/2',
  '4/2',
]

/** Major key tonics (display order). */
export const MAJOR_TONICS = [
  'C',
  'G',
  'D',
  'A',
  'E',
  'B',
  'F',
  'Bb',
  'Eb',
  'Ab',
  'Db',
  'Gb',
  'F#',
  'Cb',
] as const

/** Minor key tonics (parallel naming; mode stored separately). */
export const MINOR_TONICS = [
  'A',
  'E',
  'B',
  'F#',
  'C#',
  'G#',
  'D',
  'G',
  'C',
  'F',
  'Bb',
  'Eb',
  'Ab',
  'Db',
  'Gb',
  'Cb',
] as const

export type ScoreMeta = {
  title: string
  composer?: string
  subtitle?: string
  description?: string
}

export type NewScoreDraft = {
  items: ScoreItem[]
  keySignature: KeySignature
  timeSignature: TimeSignatureOption
  tempo: number
  measures: number
  meta: ScoreMeta
}

export function newScoreItemId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`
}

export function sortScoreItems(items: ScoreItem[]): ScoreItem[] {
  const voices = items.filter((i): i is ScoreItemVoice => i.type === 'voice')
  const keyboards = items.filter((i): i is ScoreItemKeyboard => i.type === 'keyboard')
  return [...voices, ...keyboards]
}

export function createEmptyNewScoreDraft(): NewScoreDraft {
  return {
    items: [],
    keySignature: { tonic: 'C', mode: 'major' },
    timeSignature: '4/4',
    tempo: 120,
    measures: 16,
    meta: {
      title: '',
      composer: '',
      subtitle: '',
      description: '',
    },
  }
}

export function cloneNewScoreDraft(d: NewScoreDraft): NewScoreDraft {
  return {
    ...d,
    items: d.items.map((item) =>
      item.type === 'voice'
        ? { ...item }
        : { ...item, clefs: [...item.clefs] as KeyboardClefs },
    ),
    keySignature: { ...d.keySignature },
    meta: { ...d.meta },
  }
}
