/**
 * LMS embed API — mount plain JS lesson content inside a React + Vite shell.
 *
 * React owns routing, auth, and course chrome. This module renders lesson JSON
 * and MusicXML runtime into a stable DOM container without converting to React.
 */
import { bindLessonPageDom, resolveLessonPageDom } from "../core/pageDom.js";
import { mountLessonDocument } from "../lesson/lessonPage.js";
import {
  stopAllMusicXmlPlayback,
  setMusicXmlPlaybackObserver,
  syncMusicXmlLayoutsIn,
  initializeMusicXmlRuntime,
  getActiveMusicXmlController,
  getPrimaryMusicXmlController,
  setMusicXmlMasterVolume,
  MUSICXML_DEFAULT_VOLUME_PERCENT,
  parseMusicXmlEvents,
  parseTonelabRnaEvents,
} from "../musicxml/index.js";

let activeMount = null;

/**
 * Mount a lesson document fetched by the LMS (e.g. from Supabase).
 *
 * @param {object} options
 * @param {HTMLElement} options.root — container for lesson blocks (required)
 * @param {object} options.lesson — parsed lesson JSON (required)
 * @param {string} [options.courseTitle]
 * @param {ParentNode|Document} [options.domScope=document] — host for optional chrome refs
 * @param {boolean} [options.wireBlockInteractions=true] — audio/video/lightbox/tabs/accordion
 * @param {boolean} [options.initMusicXml=true]
 * @param {(snapshot: object) => void} [options.onPlaybackSnapshot] — score playback state
 * @param {number} [options.scrollTop=0]
 * @returns {Promise<{ root: HTMLElement }>}
 */
export async function mountToneLabLessonContent(options = {}) {
  const {
    root,
    lesson,
    courseTitle,
    domScope = document,
    wireBlockInteractions = true,
    initMusicXml = true,
    onPlaybackSnapshot = null,
    scrollTop = 0,
  } = options;

  if (!root || !lesson) {
    throw new Error("mountToneLabLessonContent requires root and lesson");
  }

  unmountToneLabLessonContent();

  const refs = resolveLessonPageDom(domScope);
  refs.lessonContent = root;
  bindLessonPageDom(refs);

  setMusicXmlPlaybackObserver(typeof onPlaybackSnapshot === "function" ? onPlaybackSnapshot : null);

  await mountLessonDocument(lesson, {
    courseTitle,
    wireBlockInteractions,
    initMusicXml,
    scrollTop,
  });

  activeMount = { root };
  return activeMount;
}

/**
 * Tear down mounted lesson content and stop score playback.
 */
export function unmountToneLabLessonContent() {
  stopAllMusicXmlPlayback();
  setMusicXmlPlaybackObserver(null);
  if (activeMount?.root) {
    activeMount.root.innerHTML = "";
  }
  activeMount = null;
}

export {
  syncMusicXmlLayoutsIn,
  initializeMusicXmlRuntime,
  stopAllMusicXmlPlayback,
  getActiveMusicXmlController,
  getPrimaryMusicXmlController,
  setMusicXmlMasterVolume,
  setMusicXmlPlaybackObserver,
  MUSICXML_DEFAULT_VOLUME_PERCENT,
  parseMusicXmlEvents,
  parseTonelabRnaEvents,
};
