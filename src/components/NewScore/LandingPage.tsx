import { useRef } from 'react'

type Props = {
  onNewScore: () => void
  onLoadScoreFile: (file: File) => void
}

export function LandingPage({ onNewScore, onLoadScoreFile }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)

  const openPicker = () => {
    inputRef.current?.click()
  }

  const onChangeFile: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (file) onLoadScoreFile(file)
  }

  return (
    <div className="landing-page">
      <h1 className="landing-page__welcome">Welcome to Notation App</h1>
      <p className="landing-page__tagline">Create a new score or open an existing file.</p>
      <div className="landing-page__cards">
        <button type="button" className="landing-card" onClick={onNewScore}>
          <span className="landing-card__title">New Score</span>
          <span className="landing-card__desc">Set up instruments and score details</span>
        </button>
        <button type="button" className="landing-card" onClick={openPicker}>
          <span className="landing-card__title">Load Score</span>
          <span className="landing-card__desc">Open a MusicXML file</span>
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        className="landing-page__file-input"
        accept=".musicxml,application/xml,text/xml"
        aria-hidden
        tabIndex={-1}
        onChange={onChangeFile}
      />
    </div>
  )
}
