export const dom = {
  courseTitleTop: document.getElementById("courseTitle"),
  courseTitleSidebar: document.getElementById("sidebarCourseTitle"),
  moduleTitle: document.getElementById("moduleTitle"),
  lessonList: document.getElementById("lessonList"),
  sidebarToc: document.querySelector(".toc--sidebar"),
  lessonNumber: document.getElementById("lessonNumber"),
  lessonTitle: document.getElementById("lessonTitle"),
  lessonSubtitle: document.getElementById("lessonSubtitle"),
  lessonDuration: document.getElementById("lessonDuration"),
  lessonDifficulty: document.getElementById("lessonDifficulty"),
  lessonTags: document.getElementById("lessonTags"),
  lessonContent: document.getElementById("lessonContent"),
  lessonToc: document.getElementById("lessonToc"),
  progressText: document.getElementById("progressText"),
  themeSelect: document.getElementById("themeSelect"),
  readingProgressBar: document.getElementById("readingProgressBar"),
  menuButton: document.getElementById("menuButton"),
  sidebar: document.getElementById("lessonSidebar"),
  backButton: document.getElementById("backButton"),
  miniPlayer: document.getElementById("miniPlayer"),
  miniPlayerTitle: document.getElementById("miniPlayerTitle"),
  miniPlayerToggle: document.getElementById("miniPlayerToggle"),
  miniPlayerProgress: document.getElementById("miniPlayerProgress"),
  miniPlayerProgressBar: document.getElementById("miniPlayerProgressBar"),
  miniPlayerVolume: document.getElementById("miniPlayerVolume"),
  miniPlayerMusicXmlControls: document.getElementById("miniPlayerMusicXmlControls"),
  miniPlayerMusicXmlPlay: document.getElementById("miniPlayerMusicXmlPlay"),
  miniPlayerMusicXmlPauseResume: document.getElementById("miniPlayerMusicXmlPauseResume"),
  miniPlayerMusicXmlStop: document.getElementById("miniPlayerMusicXmlStop"),
  miniPlayerMusicXmlTempo: document.getElementById("miniPlayerMusicXmlTempo"),
  miniPlayerMusicXmlTempoValue: document.getElementById("miniPlayerMusicXmlTempoValue"),
  lightbox: document.getElementById("lightbox"),
  lightboxOverlay: document.getElementById("lightboxOverlay"),
  lightboxClose: document.getElementById("lightboxClose"),
  lightboxImage: document.getElementById("lightboxImage"),
  lightboxCaption: document.getElementById("lightboxCaption"),
  backToTop: document.getElementById("backToTop"),
  miniPlayerShell: document.getElementById("miniPlayerShell"),
  miniPlayerDockToggle: document.getElementById("miniPlayerDockToggle"),
  miniPlayerBody: document.getElementById("miniPlayerBody"),
};

/**
 * Resolve DOM refs when embedding lesson content inside a host root (LMS).
 * Standalone page uses document-level ids from index.html.
 */
export function resolveLessonPageDom(hostRoot = document) {
  const query = (selector) => hostRoot.querySelector(selector) || document.querySelector(selector);
  const byId = (id) => hostRoot.querySelector(`#${id}`) || document.getElementById(id);

  return {
    courseTitleTop: byId("courseTitle"),
    courseTitleSidebar: byId("sidebarCourseTitle"),
    moduleTitle: byId("moduleTitle"),
    lessonList: byId("lessonList"),
    sidebarToc: query(".toc--sidebar"),
    lessonNumber: byId("lessonNumber"),
    lessonTitle: byId("lessonTitle"),
    lessonSubtitle: byId("lessonSubtitle"),
    lessonDuration: byId("lessonDuration"),
    lessonDifficulty: byId("lessonDifficulty"),
    lessonTags: byId("lessonTags"),
    lessonContent: byId("lessonContent") || hostRoot,
    lessonToc: byId("lessonToc"),
    progressText: byId("progressText"),
    themeSelect: byId("themeSelect"),
    readingProgressBar: byId("readingProgressBar"),
    menuButton: byId("menuButton"),
    sidebar: byId("lessonSidebar"),
    backButton: byId("backButton"),
    miniPlayer: byId("miniPlayer"),
    miniPlayerTitle: byId("miniPlayerTitle"),
    miniPlayerToggle: byId("miniPlayerToggle"),
    miniPlayerProgress: byId("miniPlayerProgress"),
    miniPlayerProgressBar: byId("miniPlayerProgressBar"),
    miniPlayerVolume: byId("miniPlayerVolume"),
    miniPlayerMusicXmlControls: byId("miniPlayerMusicXmlControls"),
    miniPlayerMusicXmlPlay: byId("miniPlayerMusicXmlPlay"),
    miniPlayerMusicXmlPauseResume: byId("miniPlayerMusicXmlPauseResume"),
    miniPlayerMusicXmlStop: byId("miniPlayerMusicXmlStop"),
    miniPlayerMusicXmlTempo: byId("miniPlayerMusicXmlTempo"),
    miniPlayerMusicXmlTempoValue: byId("miniPlayerMusicXmlTempoValue"),
    lightbox: byId("lightbox"),
    lightboxOverlay: byId("lightboxOverlay"),
    lightboxClose: byId("lightboxClose"),
    lightboxImage: byId("lightboxImage"),
    lightboxCaption: byId("lightboxCaption"),
    backToTop: byId("backToTop"),
    miniPlayerShell: byId("miniPlayerShell"),
    miniPlayerDockToggle: byId("miniPlayerDockToggle"),
    miniPlayerBody: byId("miniPlayerBody"),
  };
}

/**
 * Rebind DOM refs when embedding inside an LMS host (partial or full shell).
 * Only overwrites keys whose values are non-null.
 */
export function bindLessonPageDom(refs = {}) {
  Object.entries(refs).forEach(([key, value]) => {
    if (value != null && key in dom) {
      dom[key] = value;
    }
  });
}
