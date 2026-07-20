import { Formatter, Renderer, Stave, StaveNote, Voice } from 'vexflow'
import { pitchToVexKey, vexDurationForNote } from '../../music/noteUtils'
import type { DurationValue, Note } from '../../types/musicTypes'

const TOOLBAR_TIME = '4/4'

export function buildToolbarStaveNote(
  duration: DurationValue,
  isRest: boolean,
): StaveNote {
  const n: Note = isRest
    ? { type: 'rest', duration, pitch: 'B4' }
    : { type: 'note', duration, pitch: 'B4' }
  const dur = vexDurationForNote(n)
  if (isRest) {
    return new StaveNote({
      keys: ['r/4'],
      duration: dur,
      clef: 'treble',
    })
  }
  return new StaveNote({
    keys: [pitchToVexKey('B4')],
    duration: dur,
    clef: 'treble',
  })
}

/** Client-only: render one note/rest with VexFlow and return the root SVG element. */
export function renderVexToolbarGlyphSvg(
  duration: DurationValue,
  isRest: boolean,
): SVGSVGElement | null {
  if (typeof document === 'undefined') return null
  const container = document.createElement('div')
  const renderer = new Renderer(container, Renderer.Backends.SVG)
  renderer.resize(100, 72)
  const ctx = renderer.getContext()
  const stave = new Stave(10, 8, 80)
  stave.setContext(ctx).draw()

  const tick = buildToolbarStaveNote(duration, isRest)
  const voice = new Voice(TOOLBAR_TIME)
    .setMode(Voice.Mode.SOFT)
    .addTickables([tick])
  new Formatter()
    .joinVoices([voice])
    .formatToStave([voice], stave, { alignRests: false, stave })

  voice.setContext(ctx).setStave(stave).draw()

  const svg = container.querySelector('svg')
  return svg instanceof SVGSVGElement ? svg : null
}
