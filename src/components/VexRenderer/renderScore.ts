import {
  BarlineType,
  Formatter,
  Renderer,
  Stave,
  StaveNote,
} from 'vexflow'
import {
  MEASURE_WIDTH,
  RENDER_HEIGHT,
  STAVE_TOP_Y,
  STAVE_X_START,
} from '../../music/staffGrid'
import { pitchToVexKey } from '../../music/noteUtils'
import type { DurationValue, Note, Score } from '../../types/musicTypes'

const REST_VEX_DURATION: Record<DurationValue, string> = {
  w: 'wr',
  h: 'hr',
  q: 'qr',
  '8': '8r',
  '16': '16r',
}

function noteToStaveNote(n: Note): StaveNote {
  if (n.type === 'rest') {
    return new StaveNote({
      keys: ['r/4'],
      duration: REST_VEX_DURATION[n.duration],
    })
  }
  return new StaveNote({
    keys: [pitchToVexKey(n.pitch)],
    duration: n.duration,
  })
}

export function renderScore(container: HTMLDivElement, score: Score): void {
  container.innerHTML = ''

  const staff = score.systems[0]?.staves[0]
  if (!staff) return

  const measures = staff.measures
  const totalWidth = Math.max(
    container.clientWidth || 900,
    STAVE_X_START + MEASURE_WIDTH * measures.length,
  )

  const renderer = new Renderer(container, Renderer.Backends.SVG)
  renderer.resize(totalWidth, RENDER_HEIGHT)
  const ctx = renderer.getContext()

  let x = STAVE_X_START
  for (let i = 0; i < measures.length; i++) {
    const measure = measures[i]
    const stave = new Stave(x, STAVE_TOP_Y, MEASURE_WIDTH)

    if (i === 0) {
      stave.addClef('treble').addTimeSignature('4/4')
    } else {
      stave.setBegBarType(BarlineType.SINGLE)
    }

    stave.setContext(ctx).draw()

    const tickables = measure.notes.map(noteToStaveNote)
    if (tickables.length > 0) {
      Formatter.FormatAndDraw(ctx, stave, tickables, { autoBeam: true })
    }

    x += MEASURE_WIDTH
  }
}
