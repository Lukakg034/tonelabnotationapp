/**
 * Public MusicXML runtime API for LMS embedding.
 * Import from this module in React LMS or standalone lesson page.
 */
export {
  MUSICXML_DEFAULT_VOLUME_PERCENT,
  setMusicXmlVolumeUiSync,
  setMusicXmlPlaybackObserver,
  initializeMusicXmlRuntime,
  setMusicXmlMasterVolume,
  getActiveMusicXmlController,
  getPrimaryMusicXmlController,
  syncMusicXmlLayoutsIn,
  stopAllMusicXmlPlayback,
} from "./runtime.js";

export { parseTonelabRnaEvents } from "./overlay/RnaOverlayEngine.js";

export { parseMusicXmlEvents, clampMusicXmlTempoBpm } from "./parse/musicXmlParser.js";
