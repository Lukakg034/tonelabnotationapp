import { element } from "../lib/dom.js";
import { setInlineTokenContent } from "../lib/roman-inline-tokens.js";

function renderImageLikeBlock(block, className, context = {}) {
  const figure = element("figure", `lesson-block ${className}`);
  figure.id = block.anchorId || `section-${context.index ?? 0}`;
  const image = element("img");
  image.src = block.src || "";
  image.alt = block.alt || "";
  image.loading = "lazy";
  image.dataset.lightboxable = "true";
  image.dataset.lightboxCaption = block.caption || "";
  image.dataset.lightboxTitle = block.title || "";
  figure.appendChild(image);

  if (block.caption) {
    const caption = element("figcaption");
    setInlineTokenContent(caption, block.caption);
    figure.appendChild(caption);
  }
  return figure;
}

export function renderImageBlock(block, context = {}) {
  return renderImageLikeBlock(block, "image-block", context);
}

export function renderNotationBlock(block, context = {}) {
  return renderImageLikeBlock(block, "notation-block", context);
}

export function renderAudioBlock(block, context = {}) {
  const section = element("section", "lesson-block audio-block");
  section.id = block.anchorId || `section-${context.index ?? 0}`;
  const heading = element("h3");
  setInlineTokenContent(heading, block.title || "Audio example");
  section.appendChild(heading);

  const audio = element("audio");
  audio.controls = true;
  audio.src = block.url || "";
  audio.dataset.trackTitle = block.title || "Audio example";
  section.appendChild(audio);
  return section;
}

export function renderVideoBlock(block, context = {}) {
  const section = element("section", "lesson-block video-block");
  section.id = block.anchorId || `section-${context.index ?? 0}`;
  const heading = element("h3");
  setInlineTokenContent(heading, block.title || "Video example");
  section.appendChild(heading);

  const video = element("video");
  video.controls = true;
  if (block.poster) {
    video.poster = block.poster;
  }
  video.src = block.url || "";
  video.dataset.trackTitle = block.title || "Video example";
  section.appendChild(video);

  if (block.caption) {
    const caption = element("p");
    setInlineTokenContent(caption, block.caption);
    section.appendChild(caption);
  }
  return section;
}
