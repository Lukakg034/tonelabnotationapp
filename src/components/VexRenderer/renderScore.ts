import {
  Accidental,
  BarlineType,
  Beam,
  Formatter,
  Renderer,
  RenderContext,
  Stave,
  StaveNote,
  Voice,
  isAccidental,
} from 'vexflow'
import {
  MEASURE_WIDTH,
  STAVE_X_START,
} from '../../music/staffGrid'
import { vexKeySpecFromScoreKey } from '../../music/keySignatureFromWizard'
import { pitchToVexKey, vexDurationForNote } from '../../music/noteUtils'
import { durationToBeats } from '../../music/durationUtils'
import {
  measureBeatsCapacity,
} from '../../music/measureUtils'
import {
  grandStaffBarlineSpanY,
  isSystemTopStaff,
  MEASURES_PER_ROW,
  measureRowCol,
  rowsForMeasureCount,
  scoreSystemRows,
  scoreSvgHeight,
  scoreSvgWidth,
  staveConstructorY,
  systemRowSpanY,
} from '../../music/scoreSystemLayout'
import type { Clef, Measure, Note, Score, Staff } from '../../types/musicTypes'

function isGrandStaffPairedStave(staves: Staff[], staffIndex: number): boolean {
  const s = staves[staffIndex]
  if (!s) return false
  if (
    s.grandStaffRole === 'upper' &&
    staves[staffIndex + 1]?.grandStaffRole === 'lower'
  ) {
    return true
  }
  if (
    s.grandStaffRole === 'lower' &&
    staves[staffIndex - 1]?.grandStaffRole === 'upper'
  ) {
    return true
  }
  return false
}

/** Gap between thin and thick strokes of a final double bar (SVG user units). */
const GRAND_DOUBLE_BAR_GAP = 5
const GRAND_BAR_STROKE_THIN = 1
const GRAND_BAR_STROKE_THICK = 2.35

function drawGrandStaffVerticalBar(
  ctx: RenderContext,
  x: number,
  yTop: number,
  yBottom: number,
  lineWidth: number,
): void {
  ctx.setLineWidth(lineWidth)
  ctx.beginPath()
  ctx.moveTo(x, yTop)
  ctx.lineTo(x, yBottom)
  ctx.stroke()
}

/** Thin line left, thicker line right (final measure). */
function drawGrandStaffDoubleEndBar(
  ctx: RenderContext,
  xRight: number,
  yTop: number,
  yBottom: number,
): void {
  ctx.setStrokeStyle('#111111')
  const xThin = xRight - GRAND_DOUBLE_BAR_GAP
  drawGrandStaffVerticalBar(ctx, xThin, yTop, yBottom, GRAND_BAR_STROKE_THIN)
  drawGrandStaffVerticalBar(ctx, xRight, yTop, yBottom, GRAND_BAR_STROKE_THICK)
}

function isSingleFullMeasureRest(measure: Measure): boolean {
  if (measure.notes.length !== 1) return false
  const n = measure.notes[0]
  if (!n || n.type !== 'rest') return false
  const cap = measureBeatsCapacity(measure)
  const beats = durationToBeats(n.duration, n.dots ?? 0)
  return Math.abs(beats - cap) < 1e-6
}

function noteToStaveNote(n: Note, clef: Clef): StaveNote {
  if (n.type === 'rest') {
    return new StaveNote({
      keys: ['r/4'],
      duration: vexDurationForNote(n),
      clef,
    })
  }
  return new StaveNote({
    keys: [pitchToVexKey(n.pitch)],
    duration: vexDurationForNote(n),
    clef,
  })
}

function stripAutoAccidentals(staveNote: StaveNote): void {
  const mods = staveNote.getModifiers()
  for (let i = mods.length - 1; i >= 0; i--) {
    if (isAccidental(mods[i])) mods.splice(i, 1)
  }
}

function drawMeasureNotes(
  ctx: RenderContext,
  stave: Stave,
  measure: Measure,
  vexKey: string,
  clef: Clef,
): void {
  const measureNotes = measure.notes
  const tickables = measureNotes.map((n) => noteToStaveNote(n, clef))
  if (tickables.length === 0) return

  const alignRests = isSingleFullMeasureRest(measure)

  const time = measure.timeSignature
  const byVoice = new Map<number, StaveNote[]>()
  measureNotes.forEach((n, i) => {
    const v = n.voice ?? 1
    if (!byVoice.has(v)) byVoice.set(v, [])
    byVoice.get(v)!.push(tickables[i]!)
  })

  const voiceNums = [...byVoice.keys()].sort((a, b) => a - b)
  const voices = voiceNums.map((vn) =>
    new Voice(time).setMode(Voice.Mode.SOFT).addTickables(byVoice.get(vn)!),
  )
  const beams = voices.flatMap((v) => Beam.applyAndGetBeams(v))
  new Formatter()
    .joinVoices(voices)
    .formatToStave(voices, stave, { alignRests, stave })

  voices.forEach((v) => {
    Accidental.applyAccidentals([v], vexKey)
  })

  tickables.forEach((staveNote, ti) => {
    const n = measureNotes[ti]
    if (n.type !== 'note' || !n.accidental) return
    stripAutoAccidentals(staveNote)
    staveNote.addModifier(new Accidental(n.accidental), 0)
  })

  // Accidentals are attached after the first format; run the formatter again so
  // modifier layout (GetModifierStartXY) is valid before draw.
  new Formatter()
    .joinVoices(voices)
    .formatToStave(voices, stave, { alignRests, stave })

  voices.forEach((v) => v.setContext(ctx).setStave(stave).drawWithStyle())
  beams.forEach((beam) => beam.setContext(ctx).drawWithStyle())
}

export function renderScore(container: HTMLDivElement, score: Score): void {
  container.innerHTML = ''

  const staves = score.systems[0]?.staves
  if (!staves || staves.length === 0) return

  // Content-sized width (not stretched to full container) so the score centers;
  // narrow viewports still scale via `.vex-renderer svg { max-width: 100% }`.
  const totalWidth = Math.max(1, scoreSvgWidth(staves))
  const totalHeight = scoreSvgHeight(staves)

  const renderer = new Renderer(container, Renderer.Backends.SVG)
  renderer.resize(totalWidth, totalHeight)
  const ctx = renderer.getContext()
  const vexKey = vexKeySpecFromScoreKey(score.keySignature)

  for (let si = 0; si < staves.length; si++) {
    const staff = staves[si]
    const staffMeasures = staff.measures

    for (let i = 0; i < staffMeasures.length; i++) {
      const measure = staffMeasures[i]
      const { row, col } = measureRowCol(i)
      const x = STAVE_X_START + col * MEASURE_WIDTH
      const y = staveConstructorY(si, row, staves)
      const stave = new Stave(x, y, MEASURE_WIDTH)

      const systemStart = col === 0
      const topStaff = isSystemTopStaff(staves, si)

      if (isGrandStaffPairedStave(staves, si)) {
        stave.setEndBarType(BarlineType.NONE)
      }

      if (systemStart) {
        // System-start left connector is drawn in the custom pass as one span
        // across all staves in the row; suppress per-staff begin bars here.
        stave.setBegBarType(BarlineType.NONE)
        stave.addClef(staff.clef).addKeySignature(vexKey)
        const timeChanged =
          i === 0 ||
          measure.timeSignature !== staffMeasures[i - 1].timeSignature
        const showTime =
          timeChanged && (topStaff || i === 0)
        if (showTime) {
          stave.addTimeSignature(measure.timeSignature)
        }
      } else {
        if (isGrandStaffPairedStave(staves, si)) {
          stave.setBegBarType(BarlineType.NONE)
        } else {
          stave.setBegBarType(BarlineType.SINGLE)
        }
        if (measure.timeSignature !== staffMeasures[i - 1].timeSignature) {
          stave.addTimeSignature(measure.timeSignature)
        }
      }

      stave.setContext(ctx).draw()
      drawMeasureNotes(ctx, stave, measure, vexKey, staff.clef)
    }
  }

  const lastMeasureIndex =
    Math.max(0, Math.max(...staves.map((s) => s.measures.length)) - 1)
  const totalRows = scoreSystemRows(staves)

  ctx.openGroup('score-grand-barlines')
  ctx.setStrokeStyle('#111111')
  for (let row = 0; row < totalRows; row++) {
    const rowStart = row * MEASURES_PER_ROW
    const nInRow = staves.reduce(
      (maxN, s) =>
        Math.max(
          maxN,
          Math.max(
            0,
            Math.min(MEASURES_PER_ROW, s.measures.length - rowStart),
          ),
        ),
      0,
    )
    if (nInRow <= 0) continue
    const span = systemRowSpanY(staves, row)
    if (!span) continue

    drawGrandStaffVerticalBar(
      ctx,
      STAVE_X_START,
      span.yTop,
      span.yBottom,
      GRAND_BAR_STROKE_THIN,
    )

    const xRight = STAVE_X_START + nInRow * MEASURE_WIDTH
    const lastIdxInRow = rowStart + nInRow - 1
    const isFinalMeasureOfScore = lastIdxInRow === lastMeasureIndex
    if (isFinalMeasureOfScore) {
      drawGrandStaffDoubleEndBar(ctx, xRight, span.yTop, span.yBottom)
    } else {
      drawGrandStaffVerticalBar(
        ctx,
        xRight,
        span.yTop,
        span.yBottom,
        GRAND_BAR_STROKE_THIN,
      )
    }
  }

  for (let gi = 0; gi < staves.length; ) {
    const pair =
      staves[gi]?.grandStaffRole === 'upper' &&
      staves[gi + 1]?.grandStaffRole === 'lower'
    if (pair) {
      const upper = gi
      const rows = rowsForMeasureCount(staves[upper]!.measures.length)
      for (let row = 0; row < rows; row++) {
        const { yTop, yBottom } = grandStaffBarlineSpanY(staves, upper, row)
        const rowStart = row * MEASURES_PER_ROW
        const nInRow = Math.max(
          0,
          Math.min(
            MEASURES_PER_ROW,
            staves[upper]!.measures.length - rowStart,
          ),
        )
        if (nInRow <= 0) continue

        for (let col = 1; col < nInRow; col++) {
          const xBar = STAVE_X_START + col * MEASURE_WIDTH
          drawGrandStaffVerticalBar(
            ctx,
            xBar,
            yTop,
            yBottom,
            GRAND_BAR_STROKE_THIN,
          )
        }

        // Row-end connector bars (including final double bar) are drawn once
        // across all staves in the row above. Keep only interior barlines here.
      }
      gi += 2
    } else {
      gi += 1
    }
  }
  ctx.closeGroup()
}
