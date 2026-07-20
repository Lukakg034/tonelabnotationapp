export const controllers = new Map();
export let activeBlockId = null;
export let musicXmlInitGeneration = 0;
export let musicXmlPlaybackObserver = null;
export let musicXmlVolumeUiSync = null;

export const MUSICXML_DEFAULT_VOLUME_PERCENT = 50;

export function setActiveBlockId(blockId) {
  activeBlockId = blockId;
}

export function bumpMusicXmlInitGeneration() {
  musicXmlInitGeneration += 1;
  return musicXmlInitGeneration;
}

export function isMusicXmlInitGenerationActive(generation) {
  return generation === musicXmlInitGeneration;
}

export function setMusicXmlPlaybackObserver(observer) {
  musicXmlPlaybackObserver = typeof observer === "function" ? observer : null;
}

export function setMusicXmlVolumeUiSync(handler) {
  musicXmlVolumeUiSync = typeof handler === "function" ? handler : null;
}

export function emitMusicXmlPlaybackState(payload) {
  if (typeof musicXmlPlaybackObserver === "function") {
    try {
      musicXmlPlaybackObserver(payload);
    } catch {
      // Ignore observer errors from external UI consumers.
    }
  }
}
