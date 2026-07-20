import { element } from "../lib/dom.js";
import { setInlineTokenContent } from "../lib/roman-inline-tokens.js";

export function renderMusicXmlBlock(block, context = {}) {
  const section = element("section", "lesson-block musicxml-block");
  const anchorId = block.anchorId || `section-${context.index ?? 0}`;
  section.id = anchorId;

  if (block.title) {
    const heading = element("h2", "block-title");
    setInlineTokenContent(heading, block.title);
    heading.id = `${anchorId}-heading`;
    section.appendChild(heading);
  }

  if (block.description) {
    const description = element("p", "musicxml-block__description");
    setInlineTokenContent(description, block.description);
    section.appendChild(description);
  }

  const fileLabel = element("p", "musicxml-block__meta");
  fileLabel.textContent = `Score file: ${block.file || "(missing file path)"}`;
  section.appendChild(fileLabel);

  const runtime = block.runtime || {};
  const renderer = runtime.renderer || "not-configured";
  const audioEngine = runtime.audioEngine || "not-configured";
  const status = runtime.status || "planned";
  const statusText = element(
    "p",
    "musicxml-block__status",
    `Runtime renderer: ${renderer} | audio: ${audioEngine} | status: ${status}`,
  );
  statusText.dataset.musicxmlStatus = "engine";
  section.appendChild(statusText);

  section.dataset.musicxmlBlock = "true";
  section.dataset.musicxmlFile = block.file || "";
  section.dataset.musicxmlRenderer = renderer;
  section.dataset.musicxmlAudioEngine = audioEngine;

  const runtimeRegion = element("div", "musicxml-runtime");
  runtimeRegion.dataset.musicxmlRuntime = "container";

  const viewport = element("div", "musicxml-runtime__viewport");
  viewport.dataset.musicxmlRuntime = "viewport";
  viewport.textContent = "Loading score renderer...";
  runtimeRegion.appendChild(viewport);

  const controls = element("div", "musicxml-runtime__controls");
  controls.dataset.musicxmlRuntime = "controls";

  const playButton = element("button", "ghost-button musicxml-runtime__button", "Play");
  playButton.type = "button";
  playButton.dataset.musicxmlRuntime = "play";
  controls.appendChild(playButton);

  const stopButton = element("button", "ghost-button musicxml-runtime__button", "Stop");
  stopButton.type = "button";
  stopButton.dataset.musicxmlRuntime = "stop";
  controls.appendChild(stopButton);

  const pauseResumeButton = element("button", "ghost-button musicxml-runtime__button", "Pause");
  pauseResumeButton.type = "button";
  pauseResumeButton.dataset.musicxmlRuntime = "pauseResume";
  controls.appendChild(pauseResumeButton);

  const tempoWrap = element("label", "musicxml-runtime__tempo");
  tempoWrap.textContent = "Tempo";
  const tempoInput = element("input", "musicxml-runtime__tempo-input");
  tempoInput.type = "range";
  tempoInput.min = "50";
  tempoInput.max = "180";
  tempoInput.step = "1";
  tempoInput.value = String(block.defaultTempo || 92);
  tempoInput.dataset.musicxmlRuntime = "tempo";
  tempoWrap.appendChild(tempoInput);

  const tempoValue = element("span", "musicxml-runtime__tempo-value", `${tempoInput.value} BPM`);
  tempoValue.dataset.musicxmlRuntime = "tempoValue";
  controls.appendChild(tempoWrap);
  controls.appendChild(tempoValue);

  const volumeWrap = element("label", "musicxml-runtime__volume");
  volumeWrap.textContent = "Volume";
  const volumeInput = element("input", "musicxml-runtime__volume-input");
  volumeInput.type = "range";
  volumeInput.min = "0";
  volumeInput.max = "100";
  volumeInput.step = "1";
  volumeInput.value = "50";
  volumeInput.dataset.musicxmlRuntime = "volume";
  volumeWrap.appendChild(volumeInput);

  const volumeValue = element("span", "musicxml-runtime__volume-value", `${volumeInput.value}%`);
  volumeValue.dataset.musicxmlRuntime = "volumeValue";
  controls.appendChild(volumeWrap);
  controls.appendChild(volumeValue);

  runtimeRegion.appendChild(controls);
  section.appendChild(runtimeRegion);

  const runtimeNote = element(
    "div",
    "state-card",
    "Runtime mode: OSMD rendering with Tone.js playback and takt overlay sync.",
  );
  runtimeNote.dataset.musicxmlStatus = "note";
  section.appendChild(runtimeNote);

  if (block.fallbackImage) {
    const fallbackFigure = element("figure", "musicxml-block__fallback");
    fallbackFigure.dataset.musicxmlRuntime = "fallback";
    const img = element("img");
    img.src = block.fallbackImage;
    img.alt = block.fallbackAlt || "MusicXML fallback notation preview";
    img.loading = "lazy";
    fallbackFigure.appendChild(img);

    if (block.fallbackCaption) {
      const caption = element("figcaption");
      setInlineTokenContent(caption, block.fallbackCaption);
      fallbackFigure.appendChild(caption);
    }
    section.appendChild(fallbackFigure);
  }

  return section;
}
