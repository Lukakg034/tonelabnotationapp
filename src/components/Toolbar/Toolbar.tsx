import { useEffect, useRef, useState } from 'react'
import { EDITOR_METER_OPTIONS } from '../../music/meterUtils'
import type { Accidental, DurationValue, Meter } from '../../types/musicTypes'
import { DurationIconButton } from './DurationIconButton'
import { NoteButton } from './NoteButton'

type Props = {
  selectedDuration: DurationValue | null
  isRest: boolean
  activeMeter: Meter
  pendingAccidental: Accidental | null
  pendingDots: number
  toolVoice: number
  onSelectDuration: (d: DurationValue) => void
  onToggleRest: (isRest: boolean) => void
  onSetMeter: (meter: Meter) => void
  onAccidental: (accidental: Accidental) => void
  onAugmentDot: () => void
  onToolVoice: (voice: number) => void
  onAddInstrument: () => void
  onTuplet: () => void
  onExportImage: () => void
  onExportXml: () => void
  onOpenKey: () => void
  onOpenClef: () => void
}

const DURATIONS: { value: DurationValue; label: string }[] = [
  { value: 'w', label: 'Whole' },
  { value: 'h', label: 'Half' },
  { value: 'q', label: 'Quarter' },
  { value: '8', label: 'Eighth' },
  { value: '16', label: 'Sixteenth' },
]

const ACCIDENTALS: { value: Accidental; label: string }[] = [
  { value: 'bb', label: 'bb' },
  { value: 'b', label: 'b' },
  { value: 'n', label: 'n' },
  { value: '#', label: '#' },
  { value: '##', label: '##' },
]

function DotIcon() {
  return (
    <svg width={32} height={44} viewBox="0 0 32 44" aria-hidden className="toolbar__glyph">
      <circle cx="14" cy="30" r="3.2" fill="currentColor" />
      <circle cx="22" cy="30" r="3.2" fill="currentColor" opacity={0.45} />
    </svg>
  )
}

export function Toolbar({
  selectedDuration,
  isRest,
  activeMeter,
  pendingAccidental,
  pendingDots,
  toolVoice,
  onSelectDuration,
  onToggleRest,
  onSetMeter,
  onAccidental,
  onAugmentDot,
  onToolVoice,
  onAddInstrument,
  onTuplet,
  onExportImage,
  onExportXml,
  onOpenKey,
  onOpenClef,
}: Props) {
  const [canvasOverlap, setCanvasOverlap] = useState(false)
  const afterBarRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = afterBarRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        setCanvasOverlap(e ? !e.isIntersecting : false)
      },
      { threshold: 0, root: null, rootMargin: '0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <>
      <header
        className={`toolbar${canvasOverlap ? ' toolbar--over-canvas' : ''}`}
        role="toolbar"
        aria-label="Note input"
      >
        <div className="toolbar__group toolbar__group--meter">
          <label className="toolbar__meter-label" htmlFor="toolbar-time-sig">
            Time signature
          </label>
          <select
            id="toolbar-time-sig"
            className="toolbar__select"
            aria-label="Time signature from selected measure onward"
            value={activeMeter}
            onChange={(e) => onSetMeter(e.target.value as Meter)}
          >
            {EDITOR_METER_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
        <div className="toolbar__group toolbar__group--accidentals" role="group" aria-label="Accidentals">
          <span className="toolbar__meter-label">Accidentals</span>
          {ACCIDENTALS.map(({ value, label }) => (
            <NoteButton
              key={value}
              label={label}
              pressed={pendingAccidental === value}
              onClick={() => onAccidental(value)}
            />
          ))}
        </div>
        <div className="toolbar__group toolbar__group--durations" role="group" aria-label="Note durations">
          {DURATIONS.map(({ value, label }) => (
            <DurationIconButton
              key={value}
              duration={value}
              isRest={isRest}
              pressed={selectedDuration === value}
              label={label + (isRest ? ' rest' : ' note')}
              onClick={() => onSelectDuration(value)}
            />
          ))}
          <button
            type="button"
            className={`toolbar__dur-icon${pendingDots > 0 ? ' toolbar__dur-icon--active' : ''}`}
            aria-label="Augmentation dot for next note, or dot on note before cursor"
            aria-pressed={pendingDots > 0}
            title="Dot — next note or rest / note before cursor"
            onClick={onAugmentDot}
          >
            <DotIcon />
          </button>
        </div>
        <div className="toolbar__group">
          <NoteButton
            label="Rest mode"
            pressed={isRest}
            onClick={() => onToggleRest(!isRest)}
          />
        </div>
        <div className="toolbar__group" role="group" aria-label="Voices">
          <span className="toolbar__meter-label">Voice</span>
          <NoteButton
            label="V1"
            pressed={toolVoice === 1}
            onClick={() => onToolVoice(1)}
          />
          <NoteButton
            label="V2"
            pressed={toolVoice === 2}
            onClick={() => onToolVoice(2)}
          />
        </div>
        <div className="toolbar__group toolbar__group--actions" role="group" aria-label="Score actions">
          <button type="button" className="note-button" onClick={onTuplet} title="Tuplets (coming soon)">
            Tuplet
          </button>
          <button
            type="button"
            className="note-button"
            onClick={onExportImage}
            title="Export as image (coming soon)"
          >
            Image
          </button>
          <button
            type="button"
            className="note-button"
            onClick={onExportXml}
            title="Export MusicXML (coming soon)"
          >
            xml
          </button>
          <button type="button" className="note-button" onClick={onOpenKey}>
            Key
          </button>
          <button type="button" className="note-button" onClick={onOpenClef}>
            Clef
          </button>
        </div>
        <div className="toolbar__group">
          <button type="button" className="note-button" onClick={onAddInstrument}>
            Add instrument
          </button>
        </div>
      </header>
      <div ref={afterBarRef} className="toolbar__canvas-sentinel" aria-hidden />
    </>
  )
}
