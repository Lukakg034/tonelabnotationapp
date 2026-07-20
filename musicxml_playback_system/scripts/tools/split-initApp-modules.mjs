import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const initPath = path.join(__dirname, "..", "lesson", "initApp.js");
const source = fs.readFileSync(initPath, "utf8");
const lines = source.split(/\r?\n/);

function slice(startLine, endLine) {
  return lines.slice(startLine - 1, endLine).join("\n");
}

const themeBody = slice(59, 91);
const miniPlayerBody = slice(93, 1017);
const shellBody = slice(1019, 1260);
const lessonBody = slice(408, 609) + "\n\n" + slice(1262, 1335);

const themeFile = `import { dom } from "../core/pageDom.js";
import { THEME_STORAGE_KEY } from "../core/constants.js";

${themeBody.replace(/^function /gm, "export function ")}
`;

const miniPlayerImports = `import { dom } from "../core/pageDom.js";
import { state } from "../core/appState.js";
import {
  MINI_PLAYER_STORAGE_KEY,
  MINI_PLAYER_MOBILE_BREAKPOINT,
  MINI_PLAYER_FAB_DRAG_THRESHOLD,
} from "../core/constants.js";
import {
  getPrimaryMusicXmlController,
  getActiveMusicXmlController,
  setMusicXmlMasterVolume,
  stopAllMusicXmlPlayback,
} from "../musicxml/index.js";

`;

const miniPlayerFile =
  miniPlayerImports +
  miniPlayerBody.replace(/^function /gm, "export function ");

const shellImports = `import { dom } from "../core/pageDom.js";
import { state } from "../core/appState.js";
import { applyThemeMode, normalizeThemeMode, saveThemePreference } from "./theme.js";
import { bindMiniPlayerDockToggle } from "./miniPlayer.js";

`;

const shellFile =
  shellImports +
  shellBody
    .replace(/^function /gm, "export function ")
    .replace(
      /export function setupInteractions\(\)/,
      "export function setupShellInteractions({ getHashLessonId, selectLesson, updateReadingProgressFromScroll, updateActiveTocOnScroll, updateBackToTopVisibility })"
    );

const lessonImports = `import { element } from "../lib/dom.js";
import { setInlineTokenContent } from "../lib/roman-inline-tokens.js";
import { renderBlock } from "../blocks/render-block.js";
import { dom } from "../core/pageDom.js";
import { state, saveMemory, toSlug } from "../core/appState.js";
import {
  getPrimaryMusicXmlController,
  initializeMusicXmlRuntime,
  stopAllMusicXmlPlayback,
} from "../musicxml/index.js";
import {
  bindMiniPlayer,
  bindLightbox,
  bindTabsInteractions,
  bindAccordionInteractions,
  resetMiniPlayerState,
  getMiniPlayerVolumePercent,
  setMusicXmlVolume,
} from "../ui/miniPlayer.js";
import { closeSidebar } from "../ui/shell.js";

`;

const lessonFile =
  lessonImports +
  lessonBody
    .replace(/^async function fetchJson/gm, "export async function fetchJson")
    .replace(/^function getLessonById/gm, "export function getLessonById")
    .replace(/^function getDefaultLessonId/gm, "export function getDefaultLessonId")
    .replace(/^async function selectLesson/gm, "export async function selectLesson");

const initHeader = `import { element } from "../lib/dom.js";
import { LESSON_INDEX_PATH } from "../core/constants.js";
import { dom } from "../core/pageDom.js";
import { state, readMemory } from "../core/appState.js";
import {
  MUSICXML_DEFAULT_VOLUME_PERCENT,
  setMusicXmlPlaybackObserver,
  setMusicXmlVolumeUiSync,
} from "../musicxml/index.js";
import { readThemePreference, applyThemeMode } from "../ui/theme.js";
import {
  readMiniPlayerDockPreference,
  applyMiniPlayerDockState,
  bindMusicXmlMiniPlayerControls,
  bindMiniPlayerProgressSeek,
  bindMiniPlayerVolume,
  setMusicXmlVolume,
  updateMusicXmlMiniPlayerState,
} from "../ui/miniPlayer.js";
import { setupShellInteractions } from "../ui/shell.js";
import {
  fetchJson,
  getLessonById,
  getDefaultLessonId,
  selectLesson,
  getHashLessonId,
  showState,
  renderSidebar,
  setProgress,
  updateReadingProgressFromScroll,
  updateActiveTocOnScroll,
  updateBackToTopVisibility,
} from "./lessonPage.js";

`;

const initBoot = `
export async function bootStandaloneLessonApp() {
  readThemePreference();
  readMiniPlayerDockPreference();
  applyMiniPlayerDockState();
  setupShellInteractions({
    getHashLessonId,
    selectLesson,
    updateReadingProgressFromScroll,
    updateActiveTocOnScroll,
    updateBackToTopVisibility,
  });
  bindMusicXmlMiniPlayerControls();
  bindMiniPlayerProgressSeek();
  bindMiniPlayerVolume();
  setMusicXmlVolume(MUSICXML_DEFAULT_VOLUME_PERCENT, "footer");
  setMusicXmlVolumeUiSync((percent, source) => {
    setMusicXmlVolume(percent, source);
  });
  setMusicXmlPlaybackObserver((snapshot) => {
    updateMusicXmlMiniPlayerState(snapshot);
  });
  readMemory();
  try {
    showState("Loading course...");
    state.manifest = await fetchJson(LESSON_INDEX_PATH);

    dom.courseTitleTop.textContent = state.manifest.courseTitle || "ToneLab Course";
    dom.courseTitleSidebar.textContent = state.manifest.courseTitle || "ToneLab Course";
    dom.moduleTitle.textContent = state.manifest.moduleTitle || "Module";

    const requestedLessonId = getHashLessonId();
    let initialLessonId = getLessonById(requestedLessonId) ? requestedLessonId : getDefaultLessonId();
    if (!requestedLessonId && state.memory.lastLessonId && getLessonById(state.memory.lastLessonId)) {
      initialLessonId = state.memory.lastLessonId;
    }

    if (!initialLessonId) {
      dom.lessonTitle.textContent = "No lessons configured";
      showState("Add at least one lesson record in data/lessons-index.json.");
      renderSidebar();
      setProgress(-1, 0);
      return;
    }

    await selectLesson(initialLessonId, { updateUrl: !requestedLessonId });
    updateBackToTopVisibility();
  } catch (error) {
    dom.lessonTitle.textContent = "Could not load course";
    showState("Course index failed to load. Check data/lessons-index.json and try again.", "error");
    dom.lessonList.innerHTML = "";
    dom.lessonList.appendChild(element("li", "lesson-list__item", "Navigation unavailable."));
    setProgress(-1, 0);
    console.error(error);
  }
}
`;

fs.mkdirSync(path.join(__dirname, "..", "ui"), { recursive: true });
fs.writeFileSync(path.join(__dirname, "..", "ui", "theme.js"), themeFile);
fs.writeFileSync(path.join(__dirname, "..", "ui", "miniPlayer.js"), miniPlayerFile);
fs.writeFileSync(path.join(__dirname, "..", "ui", "shell.js"), shellFile);
fs.writeFileSync(path.join(__dirname, "..", "lesson", "lessonPage.js"), lessonFile);
fs.writeFileSync(initPath, initHeader + initBoot);

console.log("Split initApp into ui/* and lesson/lessonPage.js");
