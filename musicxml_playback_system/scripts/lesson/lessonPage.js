import { element } from "../lib/dom.js";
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
  resetMiniPlayerState,
  getMiniPlayerVolumePercent,
  setMusicXmlVolume,
} from "../ui/miniPlayer.js";
import {
  bindLightbox,
  bindTabsInteractions,
  bindAccordionInteractions,
  closeSidebar,
} from "../ui/shell.js";

export function getHashLessonId() {
  return window.location.hash.replace(/^#/, "").trim() || null;
}

function updateHash(lessonId) {
  if (lessonId && getHashLessonId() !== lessonId) {
    window.location.hash = lessonId;
  }
}

export function setProgress(currentIndex, totalCount) {
  if (!totalCount || currentIndex < 0) {
    dom.progressText.textContent = "0%";
    return;
  }
  const percentage = Math.round(((currentIndex + 1) / totalCount) * 100);
  dom.progressText.textContent = `${percentage}% (${currentIndex + 1}/${totalCount})`;
}

function setReadingProgress(progress) {
  const normalized = Math.max(0, Math.min(1, progress));
  dom.readingProgressBar.style.width = `${Math.round(normalized * 100)}%`;
}

export function showState(message, variant = "info") {
  dom.lessonContent.innerHTML = "";
  const className = variant === "error" ? "state-card state-card--error" : "state-card";
  dom.lessonContent.appendChild(element("p", className, message));
}

function renderLessonMeta(lesson, courseTitle) {
  const resolvedCourseTitle = courseTitle || lesson.courseTitle || "ToneLab Course";
  dom.courseTitleTop.textContent = resolvedCourseTitle;
  dom.courseTitleSidebar.textContent = resolvedCourseTitle;
  dom.lessonNumber.textContent = lesson.number || "Lesson";
  setInlineTokenContent(dom.lessonTitle, lesson.title || "Untitled lesson");
  setInlineTokenContent(dom.lessonSubtitle, lesson.subtitle || "");
  dom.lessonDuration.textContent = lesson.duration || "-";
  dom.lessonDifficulty.textContent = lesson.difficulty || "-";

  dom.lessonTags.innerHTML = "";
  (lesson.tags || []).forEach((tag) => {
    const item = element("li");
    setInlineTokenContent(item, tag);
    dom.lessonTags.appendChild(item);
  });
}

export function renderSidebar() {
  const lessons = state.manifest?.lessons || [];
  dom.lessonList.innerHTML = "";
  const sidebarSection = dom.lessonList.closest(".sidebar__section");
  const activeItems = [];

  if (!lessons.length) {
    dom.lessonList.appendChild(element("li", "lesson-list__item", "No lessons available."));
    if (dom.sidebarToc && sidebarSection) {
      sidebarSection.appendChild(dom.sidebarToc);
    }
    return;
  }

  lessons.forEach((lesson) => {
    const item = element("li", "lesson-list__item");
    const lessonButton = element("button", "lesson-nav-button");
    lessonButton.type = "button";
    lessonButton.dataset.lessonId = lesson.id;
    setInlineTokenContent(lessonButton, `${lesson.number}: ${lesson.title}`);
    lessonButton.setAttribute("aria-current", lesson.id === state.selectedLessonId ? "page" : "false");

    if (lesson.completed || state.memory.completedLessons[lesson.id]) {
      item.classList.add("lesson-list__item--done");
    }
    if (lesson.id === state.selectedLessonId) {
      item.classList.add("lesson-list__item--active");
      activeItems.push(item);
    }

    lessonButton.addEventListener("click", () => {
      selectLesson(lesson.id, { updateUrl: true });
      closeSidebar();
    });

    item.appendChild(lessonButton);

    dom.lessonList.appendChild(item);
  });

  if (dom.sidebarToc && sidebarSection) {
    const activeItem = activeItems[0];
    if (activeItem) {
      activeItem.appendChild(dom.sidebarToc);
    } else {
      sidebarSection.appendChild(dom.sidebarToc);
    }
  }
}

function renderBlocks(blocks) {
  dom.lessonContent.innerHTML = "";
  dom.lessonToc.innerHTML = "";

  if (!Array.isArray(blocks) || blocks.length === 0) {
    showState("No lesson blocks available.");
    dom.lessonToc.appendChild(element("li", "toc__empty", "No section outline for this lesson."));
    return;
  }

  blocks.forEach((block, index) => {
    const normalizedBlock = typeof block === "object" && block ? { ...block } : { type: "invalid", value: block };
    const fallbackAnchor = `section-${index + 1}`;
    if (!normalizedBlock.anchorId) {
      if (normalizedBlock.title) {
        normalizedBlock.anchorId = `${toSlug(normalizedBlock.title)}-${index + 1}`;
      } else {
        normalizedBlock.anchorId = fallbackAnchor;
      }
    }
    if (!normalizedBlock.type) {
      normalizedBlock.type = "invalid";
    }
    dom.lessonContent.appendChild(renderBlock(normalizedBlock, { index }));
  });
}

function buildToc() {
  state.tocEntries = [];
  dom.lessonToc.innerHTML = "";

  const sections = [...dom.lessonContent.querySelectorAll(":scope > .lesson-block[id]")];
  sections.forEach((section) => {
    const heading = section.querySelector(".block-title, h3");
    if (!heading || !section.id) {
      return;
    }
    const label = heading.textContent?.trim();
    if (!label) {
      return;
    }
    state.tocEntries.push({ id: section.id, label });
  });

  if (!state.tocEntries.length) {
    dom.lessonToc.appendChild(element("li", "toc__empty", "No section headings available."));
    return;
  }

  state.tocEntries.forEach((entry, index) => {
    const item = element("li", "toc__item");
    const link = element("a", "toc__item-link", entry.label);
    link.href = `#${entry.id}`;
    link.dataset.sectionId = entry.id;
    if (index === 0) {
      link.classList.add("toc__item-link--active");
    }
    item.appendChild(link);
    dom.lessonToc.appendChild(item);
  });
}

export function updateActiveTocOnScroll() {
  if (!state.tocEntries.length) {
    return;
  }
  const marker = window.scrollY + 130;
  let activeId = state.tocEntries[0].id;
  state.tocEntries.forEach((entry) => {
    const section = document.getElementById(entry.id);
    if (section && section.offsetTop <= marker) {
      activeId = entry.id;
    }
  });

  dom.lessonToc.querySelectorAll(".toc__item-link").forEach((link) => {
    link.classList.toggle("toc__item-link--active", link.dataset.sectionId === activeId);
  });
}

export function updateReadingProgressFromScroll() {
  const lessonRect = dom.lessonContent.getBoundingClientRect();
  const viewportHeight = window.innerHeight;
  const lessonTop = lessonRect.top + window.scrollY;
  const lessonHeight = Math.max(dom.lessonContent.scrollHeight, 1);
  const maxScrollable = Math.max(lessonHeight - viewportHeight * 0.55, 1);
  const consumed = window.scrollY - lessonTop + viewportHeight * 0.25;
  const progress = consumed / maxScrollable;
  setReadingProgress(progress);

  if (state.selectedLessonId) {
    state.memory.scrollByLesson[state.selectedLessonId] = Math.max(0, window.scrollY);
    if (progress >= 0.92) {
      state.memory.completedLessons[state.selectedLessonId] = true;
    }
    saveMemory();
  }
}

export function updateBackToTopVisibility() {
  const visible = window.scrollY > 360;
  dom.backToTop.classList.toggle("back-to-top--visible", visible);
}


export async function fetchJson(path) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Failed to load ${path} (${response.status})`);
  }
  return response.json();
}

export function getLessonById(lessonId) {
  return state.manifest?.lessons?.find((lesson) => lesson.id === lessonId) || null;
}

export function getDefaultLessonId() {
  return state.manifest?.lessons?.[0]?.id || null;
}

export async function mountLessonDocument(lesson, options = {}) {
  const {
    courseTitle = lesson.courseTitle || "ToneLab Course",
    wireBlockInteractions = true,
    initMusicXml = true,
    scrollTop = null,
  } = options;

  renderLessonMeta(lesson, courseTitle);
  stopAllMusicXmlPlayback();
  renderBlocks(lesson.blocks);
  buildToc();

  if (wireBlockInteractions) {
    bindMiniPlayer();
    bindLightbox();
    bindTabsInteractions();
    bindAccordionInteractions();
  }

  if (initMusicXml) {
    await initializeMusicXmlRuntime(dom.lessonContent);
    setMusicXmlVolume(getMiniPlayerVolumePercent(), "footer");
  }

  const primaryMusicXmlController = getPrimaryMusicXmlController();
  if (!primaryMusicXmlController && !state.activeAudio && !state.activeVideo) {
    resetMiniPlayerState();
  }

  if (typeof scrollTop === "number" && scrollTop > 0) {
    requestAnimationFrame(() => {
      window.scrollTo({ top: scrollTop, behavior: "auto" });
      updateReadingProgressFromScroll();
      updateActiveTocOnScroll();
      updateBackToTopVisibility();
    });
  } else {
    window.scrollTo({ top: 0, behavior: "auto" });
    setReadingProgress(0);
    updateActiveTocOnScroll();
    updateBackToTopVisibility();
  }
}

export async function selectLesson(lessonId, options = { updateUrl: false }) {
  const lessonRecord = getLessonById(lessonId);
  if (!lessonRecord) {
    dom.lessonTitle.textContent = "Lesson not found";
    showState(`Unknown lesson id: ${lessonId}`, "error");
    return;
  }

  try {
    showState("Loading lesson...");
    const lesson = await fetchJson(lessonRecord.path);
    state.selectedLessonId = lessonRecord.id;
    state.memory.lastLessonId = lessonRecord.id;
    saveMemory();
    if (options.updateUrl) {
      updateHash(lessonRecord.id);
    }

    const rememberedScroll = state.memory.scrollByLesson[lessonRecord.id];
    const scrollTop =
      typeof rememberedScroll === "number" && rememberedScroll > 0 ? rememberedScroll : null;

    await mountLessonDocument(lesson, {
      courseTitle: state.manifest.courseTitle,
      scrollTop,
    });
    renderSidebar();

    const lessonIndex = state.manifest.lessons.findIndex((item) => item.id === lessonRecord.id);
    setProgress(lessonIndex, state.manifest.lessons.length);
  } catch (error) {
    dom.lessonTitle.textContent = "Could not load lesson";
    showState(`Lesson data failed to load from ${lessonRecord.path}.`, "error");
    console.error(error);
  }
}