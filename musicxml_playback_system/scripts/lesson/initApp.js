import { element } from "../lib/dom.js";
import { LESSON_INDEX_PATH } from "../core/constants.js";
import { dom } from "../core/pageDom.js";
import { state, readMemory } from "../core/appState.js";
import {
  MUSICXML_DEFAULT_VOLUME_PERCENT,
  setMusicXmlPlaybackObserver,
  setMusicXmlVolumeUiSync,
} from "../musicxml/index.js";
import { readThemePreference } from "../ui/theme.js";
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
