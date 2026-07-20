import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appPath = path.join(__dirname, "..", "app.js");
const lines = fs.readFileSync(appPath, "utf8").split(/\r?\n/);

const header = `import { element } from "../lib/dom.js";
import { setInlineTokenContent } from "../lib/roman-inline-tokens.js";
import { renderBlock } from "../blocks/render-block.js";
import {
  getPrimaryMusicXmlController,
  getActiveMusicXmlController,
  initializeMusicXmlRuntime,
  syncMusicXmlLayoutsIn,
  setMusicXmlPlaybackObserver,
  setMusicXmlMasterVolume,
  setMusicXmlVolumeUiSync,
  MUSICXML_DEFAULT_VOLUME_PERCENT,
  stopAllMusicXmlPlayback,
} from "../musicxml/index.js";
import {
  LESSON_INDEX_PATH,
  THEME_STORAGE_KEY,
  MINI_PLAYER_STORAGE_KEY,
  MINI_PLAYER_MOBILE_BREAKPOINT,
  MINI_PLAYER_FAB_DRAG_THRESHOLD,
} from "../core/constants.js";
import { dom } from "../core/pageDom.js";
import { state, readMemory, saveMemory, toSlug } from "../core/appState.js";

`;

const body = lines.slice(85).join("\n").replace(/^async function init\(\)/m, "export async function bootStandaloneLessonApp()");
const initAppPath = path.join(__dirname, "..", "lesson", "initApp.js");
fs.mkdirSync(path.dirname(initAppPath), { recursive: true });
fs.writeFileSync(initAppPath, header + body.replace(/\ninit\(\);\s*$/, "\n"));

const thinApp = `import { bootStandaloneLessonApp } from "./lesson/initApp.js";

bootStandaloneLessonApp();
`;
fs.writeFileSync(appPath, thinApp);
console.log("Split app.js -> lesson/initApp.js");
