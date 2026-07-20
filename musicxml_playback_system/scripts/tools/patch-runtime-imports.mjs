import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const runtimePath = path.join(__dirname, "..", "musicxml", "runtime.js");
const lines = fs.readFileSync(runtimePath, "utf8").split(/\r?\n/);

const header = `import { createMeasureOverlayEngine } from "./overlay/MeasureOverlayEngine.js";
import { createOverlayRenderer } from "./overlay/OverlayRenderer.js";
import { parseTonelabRnaEvents, renderTonelabRnaOverlay } from "./overlay/RnaOverlayEngine.js";
import {
  controllers,
  activeBlockId,
  musicXmlInitGeneration,
  musicXmlVolumeUiSync,
  bumpMusicXmlInitGeneration,
  isMusicXmlInitGenerationActive,
  emitMusicXmlPlaybackState,
  setMusicXmlPlaybackObserver,
  setMusicXmlVolumeUiSync,
  MUSICXML_DEFAULT_VOLUME_PERCENT,
} from "./core/session.js";
import { loadTone, loadPianoSampler, loadOsmd } from "./playback/toneLoader.js";
import {
  parseMusicXmlEvents,
  parsePositiveBpm,
  clampMusicXmlTempoBpm,
  applyMusicXmlTempoUi,
} from "./parse/musicXmlParser.js";

export {
  MUSICXML_DEFAULT_VOLUME_PERCENT,
  setMusicXmlPlaybackObserver,
  setMusicXmlVolumeUiSync,
} from "./core/session.js";
`;

const body = lines.slice(829).join("\n");

// Remove duplicate exports now provided by session re-export block at bottom of old file
const cleanedBody = body
  .replace(/^export function setMusicXmlPlaybackObserver[\s\S]*?^}\n/m, "")
  .replace(/^export const MUSICXML_DEFAULT_VOLUME_PERCENT = 50;\n\n/m, "")
  .replace(/^export function setMusicXmlVolumeUiSync[\s\S]*?^}\n/m, "");

fs.writeFileSync(runtimePath, `${header}\n${cleanedBody}`);
console.log("Patched runtime.js", runtimePath);
