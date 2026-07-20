import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const runtimePath = path.join(root, "musicxml", "runtime.js");
const lines = fs.readFileSync(runtimePath, "utf8").split(/\r?\n/);

function slice(startLine, endLine) {
  return lines.slice(startLine - 1, endLine).join("\n");
}

const sessionJs = `export const controllers = new Map();
export let activeBlockId = null;
export let musicXmlInitGeneration = 0;
export let musicXmlPlaybackObserver = null;
export let musicXmlVolumeUiSync = null;

export const MUSICXML_DEFAULT_VOLUME_PERCENT = 50;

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
`;

const toneLoaderJs = `${slice(5, 6)}
${slice(24, 56)}

let tonePromise;
let osmdPromise;
let pianoSamplerPromise;

${slice(93, 151).replace(/^async function /gm, "export async function ").replace(/^function loadScriptGlobal/gm, "export function loadScriptGlobal")}

${slice(153, 192).replace(/^async function /gm, "export async function ")}
`;

const parserBody = slice(194, 828)
  .replace(/^function parseMusicXmlEvents/m, "export function parseMusicXmlEvents")
  .replace(/^function parsePositiveBpm/m, "export function parsePositiveBpm")
  .replace(/^function clampMusicXmlTempoBpm/m, "export function clampMusicXmlTempoBpm")
  .replace(/^function applyMusicXmlTempoUi/m, "export function applyMusicXmlTempoUi");

const parserJs = `${slice(8, 22)}

${parserBody}
`;

const dirs = [
  path.join(root, "musicxml", "core"),
  path.join(root, "musicxml", "parse"),
  path.join(root, "musicxml", "playback"),
  path.join(root, "embed"),
  path.join(root, "core"),
  path.join(root, "ui", "miniPlayer"),
  path.join(root, "lesson"),
];

dirs.forEach((dir) => fs.mkdirSync(dir, { recursive: true }));

fs.writeFileSync(path.join(root, "musicxml", "core", "session.js"), sessionJs);
fs.writeFileSync(path.join(root, "musicxml", "playback", "toneLoader.js"), toneLoaderJs);
fs.writeFileSync(path.join(root, "musicxml", "parse", "musicXmlParser.js"), parserJs);

console.log("Wrote session.js, toneLoader.js, musicXmlParser.js");
