import { dom } from "../core/pageDom.js";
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

export function isMiniPlayerMobileFabMode() {
  return window.matchMedia(`(max-width: ${MINI_PLAYER_MOBILE_BREAKPOINT}px)`).matches;
}

export function isMiniPlayerMobilePortraitMode() {
  return (
    isMiniPlayerMobileFabMode() && window.matchMedia("(orientation: portrait)").matches
  );
}

export function readMiniPlayerDockPreference() {
  try {
    const raw = localStorage.getItem(MINI_PLAYER_STORAGE_KEY);
    if (!raw) {
      return;
    }
    const parsed = JSON.parse(raw);
    state.miniPlayerDock.collapsed = Boolean(parsed?.collapsed);
    if (Number.isFinite(parsed?.fabX)) {
      state.miniPlayerDock.fabX = parsed.fabX;
    }
    if (Number.isFinite(parsed?.fabY)) {
      state.miniPlayerDock.fabY = parsed.fabY;
    }
  } catch {
    state.miniPlayerDock = { collapsed: false, fabX: null, fabY: null };
  }
}

export function saveMiniPlayerDockPreference() {
  try {
    localStorage.setItem(
      MINI_PLAYER_STORAGE_KEY,
      JSON.stringify({
        collapsed: state.miniPlayerDock.collapsed,
        fabX: state.miniPlayerDock.fabX,
        fabY: state.miniPlayerDock.fabY,
      }),
    );
  } catch {
    // Ignore quota/storage errors for mini player preference.
  }
}

export function clampMiniPlayerFabPosition() {
  if (!isMiniPlayerMobileFabMode() || !state.miniPlayerDock.collapsed) {
    return;
  }
  if (!Number.isFinite(state.miniPlayerDock.fabX) || !Number.isFinite(state.miniPlayerDock.fabY)) {
    return;
  }
  const toggle = dom.miniPlayerDockToggle;
  if (!toggle) {
    return;
  }
  const rect = toggle.getBoundingClientRect();
  const edgePad = 8;
  const maxX = Math.max(edgePad, window.innerWidth - rect.width - edgePad);
  const maxY = Math.max(edgePad, window.innerHeight - rect.height - edgePad);
  state.miniPlayerDock.fabX = Math.max(edgePad, Math.min(maxX, state.miniPlayerDock.fabX));
  state.miniPlayerDock.fabY = Math.max(edgePad, Math.min(maxY, state.miniPlayerDock.fabY));
  applyMiniPlayerFabPosition();
}

export function applyMiniPlayerFabPosition() {
  if (!dom.miniPlayerShell) {
    return;
  }
  const positioned = Number.isFinite(state.miniPlayerDock.fabX) && Number.isFinite(state.miniPlayerDock.fabY);
  dom.miniPlayerShell.dataset.fabPositioned = positioned ? "true" : "false";
  if (!isMiniPlayerMobileFabMode() || !state.miniPlayerDock.collapsed || !positioned) {
    dom.miniPlayerShell.style.removeProperty("--mini-player-fab-x");
    dom.miniPlayerShell.style.removeProperty("--mini-player-fab-y");
    return;
  }
  dom.miniPlayerShell.style.setProperty("--mini-player-fab-x", `${state.miniPlayerDock.fabX}px`);
  dom.miniPlayerShell.style.setProperty("--mini-player-fab-y", `${state.miniPlayerDock.fabY}px`);
}

export function applyMiniPlayerDockState() {
  if (!dom.miniPlayerShell || !dom.miniPlayerDockToggle) {
    return;
  }
  const collapsed = Boolean(state.miniPlayerDock.collapsed);
  dom.miniPlayerShell.classList.toggle("mini-player-shell--collapsed", collapsed);
  dom.miniPlayerDockToggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
  dom.miniPlayerDockToggle.setAttribute(
    "aria-label",
    collapsed ? "Show mini player" : "Hide mini player",
  );
  const icon = dom.miniPlayerDockToggle.querySelector(".mini-player-shell__toggle-icon");
  if (icon) {
    icon.textContent = collapsed ? "☰" : "×";
  }
  if (dom.miniPlayerBody) {
    dom.miniPlayerBody.hidden = collapsed;
  }
  document.documentElement.dataset.miniPlayerCollapsed = collapsed ? "true" : "false";
  applyMiniPlayerFabPosition();
  window.requestAnimationFrame(() => {
    updateBackToTopDockOffset();
  });
}

export function setMiniPlayerDockCollapsed(collapsed) {
  state.miniPlayerDock.collapsed = Boolean(collapsed);
  applyMiniPlayerDockState();
  saveMiniPlayerDockPreference();
}

export function measureMiniPlayerFabAnchorRect() {
  const toggle = dom.miniPlayerDockToggle;
  if (!toggle) {
    return null;
  }
  const rect = toggle.getBoundingClientRect();
  const width = rect.width || toggle.offsetWidth;
  const height = rect.height || toggle.offsetHeight;
  if (!width || !height) {
    return null;
  }
  return {
    left: rect.left,
    top: rect.top,
    width,
    height,
  };
}

export function computeDefaultMiniPlayerFabAnchorRect(toggle) {
  const width = toggle.offsetWidth || 48;
  const height = toggle.offsetHeight || 48;
  const rootFont = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const edgeInlinePx = 0.75 * rootFont;
  const viewport = window.visualViewport;
  const layoutBottom = viewport ? viewport.offsetTop + viewport.height : window.innerHeight;
  const left = window.innerWidth - edgeInlinePx - width;
  const top = layoutBottom - edgeInlinePx - height;
  return { left, top, width, height };
}

export function resolveMiniPlayerFabAnchorRect() {
  const toggle = dom.miniPlayerDockToggle;
  if (!toggle) {
    return null;
  }

  if (state.miniPlayerDock.collapsed) {
    const measured = measureMiniPlayerFabAnchorRect();
    if (measured) {
      state.miniPlayerDock.fabAnchorRect = measured;
    }
    return measured || state.miniPlayerDock.fabAnchorRect;
  }

  if (Number.isFinite(state.miniPlayerDock.fabX) && Number.isFinite(state.miniPlayerDock.fabY)) {
    const width = toggle.offsetWidth || 48;
    const height = toggle.offsetHeight || 48;
    const anchored = {
      left: state.miniPlayerDock.fabX,
      top: state.miniPlayerDock.fabY,
      width,
      height,
    };
    state.miniPlayerDock.fabAnchorRect = anchored;
    return anchored;
  }

  if (state.miniPlayerDock.fabAnchorRect) {
    return state.miniPlayerDock.fabAnchorRect;
  }

  const fallback = computeDefaultMiniPlayerFabAnchorRect(toggle);
  state.miniPlayerDock.fabAnchorRect = fallback;
  return fallback;
}

export function refreshMiniPlayerFabAnchorForViewport() {
  if (!isMiniPlayerMobilePortraitMode() || state.miniPlayerDock.collapsed) {
    return;
  }
  if (Number.isFinite(state.miniPlayerDock.fabX) && Number.isFinite(state.miniPlayerDock.fabY)) {
    return;
  }
  const toggle = dom.miniPlayerDockToggle;
  if (!toggle) {
    return;
  }
  state.miniPlayerDock.fabAnchorRect = computeDefaultMiniPlayerFabAnchorRect(toggle);
}

export function updateBackToTopDockOffset() {
  if (!dom.backToTop) {
    return;
  }
  if (!isMiniPlayerMobilePortraitMode()) {
    dom.backToTop.style.removeProperty("bottom");
    dom.backToTop.style.removeProperty("right");
    dom.backToTop.style.removeProperty("left");
    return;
  }

  const gapPx = 12;
  const edgePad = 8;
  const anchorRect = resolveMiniPlayerFabAnchorRect();

  if (!anchorRect) {
    return;
  }

  const backToTopWidth = dom.backToTop.offsetWidth || dom.backToTop.getBoundingClientRect().width || 42;
  const anchorCenterX = anchorRect.left + anchorRect.width / 2;
  const leftPx = Math.max(
    edgePad,
    Math.min(window.innerWidth - backToTopWidth - edgePad, anchorCenterX - backToTopWidth / 2),
  );

  dom.backToTop.style.left = `${Math.round(leftPx)}px`;
  dom.backToTop.style.right = "auto";

  const bottomPx = Math.max(edgePad, Math.round(window.innerHeight - anchorRect.top + gapPx));
  dom.backToTop.style.bottom = `calc(${bottomPx}px + env(safe-area-inset-bottom, 0px))`;
}

let miniPlayerFabDrag = null;
let suppressMiniPlayerDockToggleClick = false;

export function bindMiniPlayerDockToggle() {
  const toggle = dom.miniPlayerDockToggle;
  if (!toggle) {
    return;
  }

  toggle.addEventListener("click", (event) => {
    if (suppressMiniPlayerDockToggleClick) {
      suppressMiniPlayerDockToggleClick = false;
      event.preventDefault();
      return;
    }
    setMiniPlayerDockCollapsed(!state.miniPlayerDock.collapsed);
  });

  toggle.addEventListener("pointerdown", (event) => {
    if (!isMiniPlayerMobileFabMode() || !state.miniPlayerDock.collapsed) {
      return;
    }
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }
    const rect = toggle.getBoundingClientRect();
    miniPlayerFabDrag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: Number.isFinite(state.miniPlayerDock.fabX) ? state.miniPlayerDock.fabX : rect.left,
      originY: Number.isFinite(state.miniPlayerDock.fabY) ? state.miniPlayerDock.fabY : rect.top,
      moved: false,
      width: rect.width,
      height: rect.height,
    };
    toggle.setPointerCapture(event.pointerId);
  });

  toggle.addEventListener("pointermove", (event) => {
    if (!miniPlayerFabDrag || miniPlayerFabDrag.pointerId !== event.pointerId) {
      return;
    }
    const deltaX = event.clientX - miniPlayerFabDrag.startX;
    const deltaY = event.clientY - miniPlayerFabDrag.startY;
    if (!miniPlayerFabDrag.moved && Math.hypot(deltaX, deltaY) < MINI_PLAYER_FAB_DRAG_THRESHOLD) {
      return;
    }
    miniPlayerFabDrag.moved = true;
    const edgePad = 8;
    const maxX = Math.max(edgePad, window.innerWidth - miniPlayerFabDrag.width - edgePad);
    const maxY = Math.max(edgePad, window.innerHeight - miniPlayerFabDrag.height - edgePad);
    state.miniPlayerDock.fabX = Math.max(edgePad, Math.min(maxX, miniPlayerFabDrag.originX + deltaX));
    state.miniPlayerDock.fabY = Math.max(edgePad, Math.min(maxY, miniPlayerFabDrag.originY + deltaY));
    applyMiniPlayerFabPosition();
    updateBackToTopDockOffset();
  });

  const finishFabDrag = (event) => {
    if (!miniPlayerFabDrag || miniPlayerFabDrag.pointerId !== event.pointerId) {
      return;
    }
    if (miniPlayerFabDrag.moved) {
      suppressMiniPlayerDockToggleClick = true;
      saveMiniPlayerDockPreference();
      updateBackToTopDockOffset();
    }
    miniPlayerFabDrag = null;
  };

  toggle.addEventListener("pointerup", finishFabDrag);
  toggle.addEventListener("pointercancel", () => {
    miniPlayerFabDrag = null;
  });

  window.addEventListener("resize", () => {
    clampMiniPlayerFabPosition();
    applyMiniPlayerFabPosition();
    refreshMiniPlayerFabAnchorForViewport();
    updateBackToTopDockOffset();
  });
  window.addEventListener("orientationchange", () => {
    window.requestAnimationFrame(() => {
      clampMiniPlayerFabPosition();
      applyMiniPlayerFabPosition();
      refreshMiniPlayerFabAnchorForViewport();
      updateBackToTopDockOffset();
    });
  });
}

export function getHashLessonId() {
  return window.location.hash.replace(/^#/, "").trim() || null;
}

export function updateHash(lessonId) {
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

export function setReadingProgress(progress) {
  const normalized = Math.max(0, Math.min(1, progress));
  dom.readingProgressBar.style.width = `${Math.round(normalized * 100)}%`;
}

export function showState(message, variant = "info") {
  dom.lessonContent.innerHTML = "";
  const className = variant === "error" ? "state-card state-card--error" : "state-card";
  dom.lessonContent.appendChild(element("p", className, message));
}

export function renderLessonMeta(lesson, courseTitle) {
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

export function renderBlocks(blocks) {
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

export function buildToc() {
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

export function getMiniPlayerVolumePercent() {
  return Math.max(
    0,
    Math.min(100, Math.round(Number(dom.miniPlayerVolume?.value ?? MUSICXML_DEFAULT_VOLUME_PERCENT))),
  );
}

export function getMiniPlayerVolumeNormalized() {
  return getMiniPlayerVolumePercent() / 100;
}

export function setMusicXmlVolume(percent, source = "any") {
  const clamped = Math.max(0, Math.min(100, Math.round(Number(percent))));
  if (source !== "footer" && dom.miniPlayerVolume) {
    dom.miniPlayerVolume.value = String(clamped);
  }
  if (source !== "inline") {
    dom.lessonContent.querySelectorAll("[data-musicxml-runtime='volume']").forEach((input) => {
      input.value = String(clamped);
      const section = input.closest("[data-musicxml-block='true']");
      const volumeValue = section?.querySelector("[data-musicxml-runtime='volumeValue']");
      if (volumeValue) {
        volumeValue.textContent = `${clamped}%`;
      }
    });
  }
  void setMusicXmlMasterVolume(clamped / 100);
}

export function applyMusicXmlBlockControlState(section, snapshot) {
  if (!section) {
    return;
  }
  const isPlaying = Boolean(snapshot?.isPlaying);
  const isPaused = Boolean(snapshot?.isPaused);
  const playButton = section.querySelector("[data-musicxml-runtime='play']");
  const pauseResumeButton = section.querySelector("[data-musicxml-runtime='pauseResume']");
  const tempoInput = section.querySelector("[data-musicxml-runtime='tempo']");
  const tempoValue = section.querySelector("[data-musicxml-runtime='tempoValue']");

  if (playButton) {
    playButton.textContent = "Play";
  }
  if (pauseResumeButton) {
    pauseResumeButton.textContent = isPlaying ? "Pause" : isPaused ? "Resume" : "Pause";
  }
  if (tempoInput && Number.isFinite(Number(snapshot?.tempo))) {
    const tempo = Math.max(50, Math.min(180, Math.round(Number(snapshot.tempo))));
    tempoInput.value = String(tempo);
    if (tempoValue) {
      tempoValue.textContent = `${tempo} BPM`;
    }
  }
}

export function syncMusicXmlBlockControls(snapshot) {
  const blockId = snapshot?.blockId;
  const reason = String(snapshot?.reason || "");

  if (blockId) {
    applyMusicXmlBlockControlState(document.getElementById(blockId), snapshot);
    return;
  }

  if (reason === "all-stopped") {
    dom.lessonContent.querySelectorAll("[data-musicxml-block='true']").forEach((section) => {
      applyMusicXmlBlockControlState(section, {
        isPlaying: false,
        isPaused: false,
      });
    });
  }
}

export function getActiveHtmlMediaElement() {
  if (state.miniPlayerMode === "video") {
    return state.activeVideo;
  }
  if (state.miniPlayerMode === "audio") {
    return state.activeAudio;
  }
  return null;
}

export function pauseMusicXmlIfPlaying() {
  const controller = getActiveMusicXmlController() || getPrimaryMusicXmlController();
  if (controller?.isPlaying) {
    controller.pauseResume?.();
  }
}

export function pauseAllLessonHtmlMediaExcept(exceptElement = null) {
  dom.lessonContent.querySelectorAll("audio, video").forEach((element) => {
    if (element !== exceptElement) {
      element.pause();
    }
  });
}

export function updateMiniPlayerToggleForMediaElement(mediaElement) {
  if (!mediaElement) {
    return;
  }
  dom.miniPlayerToggle.disabled = false;
  dom.miniPlayerToggle.textContent = mediaElement.paused ? "Play" : "Pause";
}

export function syncMiniPlayerProgressForMediaElement(mediaElement) {
  if (!mediaElement || Number.isNaN(mediaElement.duration) || !mediaElement.duration) {
    setMiniPlayerProgress(0);
    return;
  }
  setMiniPlayerProgress(mediaElement.currentTime / mediaElement.duration);
}

export function restoreMiniPlayerFromHtmlMedia() {
  if (state.activeVideo) {
    setMiniPlayerMode("video");
    dom.miniPlayerTitle.textContent = state.activeVideo.dataset.trackTitle || "Video example";
    updateMiniPlayerToggleForMediaElement(state.activeVideo);
    syncMiniPlayerProgressForMediaElement(state.activeVideo);
    return true;
  }
  if (state.activeAudio) {
    setMiniPlayerMode("audio");
    dom.miniPlayerTitle.textContent = state.activeAudio.dataset.trackTitle || "Audio example";
    updateMiniPlayerToggleForMediaElement(state.activeAudio);
    syncMiniPlayerProgressForMediaElement(state.activeAudio);
    return true;
  }
  return false;
}

export function activateMiniPlayerMedia(type, source = {}) {
  if (type === "audio" && source.element) {
    pauseMusicXmlIfPlaying();
    pauseAllLessonHtmlMediaExcept(source.element);
    state.activeAudio = source.element;
    state.activeVideo = null;
    setMiniPlayerMode("audio");
    dom.miniPlayerTitle.textContent = source.element.dataset.trackTitle || source.title || "Audio example";
    source.element.volume = getMiniPlayerVolumeNormalized();
    updateMiniPlayerToggleForMediaElement(source.element);
    syncMiniPlayerProgressForMediaElement(source.element);
    applyMiniPlayerVolume();
    window.requestAnimationFrame(updateBackToTopDockOffset);
    return;
  }

  if (type === "video" && source.element) {
    pauseMusicXmlIfPlaying();
    pauseAllLessonHtmlMediaExcept(source.element);
    state.activeVideo = source.element;
    state.activeAudio = null;
    setMiniPlayerMode("video");
    dom.miniPlayerTitle.textContent = source.element.dataset.trackTitle || source.title || "Video example";
    source.element.volume = getMiniPlayerVolumeNormalized();
    updateMiniPlayerToggleForMediaElement(source.element);
    syncMiniPlayerProgressForMediaElement(source.element);
    applyMiniPlayerVolume();
    window.requestAnimationFrame(updateBackToTopDockOffset);
    return;
  }

  if (type === "musicxml") {
    pauseAllLessonHtmlMediaExcept(null);
    setMiniPlayerMode("musicxml");
  }
}

export function applyMiniPlayerVolume() {
  const normalized = getMiniPlayerVolumeNormalized();
  if (state.miniPlayerMode === "musicxml") {
    void setMusicXmlMasterVolume(normalized);
    return;
  }
  const mediaElement = getActiveHtmlMediaElement();
  if (mediaElement) {
    mediaElement.volume = normalized;
  }
}

export function setMiniPlayerProgress(ratio) {
  const clamped = Math.max(0, Math.min(1, ratio));
  const percent = Math.round(clamped * 100);
  dom.miniPlayerProgressBar.style.width = `${percent}%`;
  if (dom.miniPlayerProgress) {
    dom.miniPlayerProgress.setAttribute("aria-valuenow", String(percent));
  }
}

export function resetMiniPlayerState() {
  state.activeAudio = null;
  state.activeVideo = null;
  state.miniPlayerMode = "audio";
  dom.miniPlayer.dataset.mode = "audio";
  dom.miniPlayerTitle.textContent = "No active track";
  dom.miniPlayerToggle.disabled = true;
  dom.miniPlayerToggle.textContent = "Play";
  dom.miniPlayerMusicXmlControls.hidden = true;
  dom.miniPlayerMusicXmlPlay.disabled = true;
  dom.miniPlayerMusicXmlPauseResume.disabled = true;
  dom.miniPlayerMusicXmlStop.disabled = true;
  dom.miniPlayerMusicXmlPauseResume.textContent = "Pause";
  dom.miniPlayerMusicXmlTempo.disabled = true;
  dom.miniPlayerMusicXmlTempo.value = "92";
  dom.miniPlayerMusicXmlTempoValue.textContent = "92 BPM";
  setMiniPlayerProgress(0);
}

export function setMiniPlayerMode(mode) {
  state.miniPlayerMode = mode;
  dom.miniPlayer.dataset.mode = mode;
  dom.miniPlayerMusicXmlControls.hidden = mode !== "musicxml";
}

export function syncMiniPlayerMusicXmlTempo(snapshot) {
  if (!Number.isFinite(Number(snapshot?.tempo))) {
    return;
  }
  const tempo = Math.max(50, Math.min(180, Math.round(Number(snapshot.tempo))));
  dom.miniPlayerMusicXmlTempo.value = String(tempo);
  dom.miniPlayerMusicXmlTempoValue.textContent = `${tempo} BPM`;
}

export function updateMusicXmlMiniPlayerState(snapshot) {
  syncMusicXmlBlockControls(snapshot);

  const isPlaying = Boolean(snapshot?.isPlaying);
  const isPaused = Boolean(snapshot?.isPaused);
  const reason = String(snapshot?.reason || "");

  if (isPlaying || isPaused) {
    activateMiniPlayerMedia("musicxml");
    dom.miniPlayerTitle.textContent = snapshot?.title || "MusicXML score";
    dom.miniPlayerToggle.disabled = true;
    dom.miniPlayerMusicXmlPlay.disabled = false;
    dom.miniPlayerMusicXmlPauseResume.disabled = false;
    dom.miniPlayerMusicXmlStop.disabled = false;
    dom.miniPlayerMusicXmlTempo.disabled = false;
    dom.miniPlayerMusicXmlPauseResume.textContent = isPlaying ? "Pause" : "Resume";
    const tempo = Math.round(Number(snapshot?.tempo || dom.miniPlayerMusicXmlTempo.value || 92));
    dom.miniPlayerMusicXmlTempo.value = String(Math.max(50, Math.min(180, tempo)));
    dom.miniPlayerMusicXmlTempoValue.textContent = `${dom.miniPlayerMusicXmlTempo.value} BPM`;
    const total = Number(snapshot?.totalTicks || 0);
    const current = Number(snapshot?.currentTick || 0);
    const ratio = total > 0 ? Math.max(0, Math.min(1, current / total)) : 0;
    setMiniPlayerProgress(ratio);
    applyMiniPlayerVolume();
    window.requestAnimationFrame(updateBackToTopDockOffset);
    return;
  }

  if (reason === "ready" || reason === "progress" || reason === "tempo" || reason === "update") {
    if (reason === "ready" || reason === "tempo") {
      syncMiniPlayerMusicXmlTempo(snapshot);
    }
    return;
  }

  if (restoreMiniPlayerFromHtmlMedia()) {
    window.requestAnimationFrame(updateBackToTopDockOffset);
    return;
  }

  resetMiniPlayerState();
  window.requestAnimationFrame(updateBackToTopDockOffset);
}

export function bindHtmlMediaMiniPlayerEvents(mediaElement, type) {
  mediaElement.addEventListener("play", () => {
    activateMiniPlayerMedia(type, { element: mediaElement });
  });
  mediaElement.addEventListener("pause", () => {
    const isActive =
      (type === "audio" && state.activeAudio === mediaElement && state.miniPlayerMode === "audio") ||
      (type === "video" && state.activeVideo === mediaElement && state.miniPlayerMode === "video");
    if (isActive) {
      dom.miniPlayerToggle.textContent = "Play";
    }
  });
  mediaElement.addEventListener("timeupdate", () => {
    const isActive =
      (type === "audio" && state.activeAudio === mediaElement && state.miniPlayerMode === "audio") ||
      (type === "video" && state.activeVideo === mediaElement && state.miniPlayerMode === "video");
    if (isActive) {
      syncMiniPlayerProgressForMediaElement(mediaElement);
    }
  });
  mediaElement.addEventListener("ended", () => {
    const isActive =
      (type === "audio" && state.activeAudio === mediaElement && state.miniPlayerMode === "audio") ||
      (type === "video" && state.activeVideo === mediaElement && state.miniPlayerMode === "video");
    if (isActive) {
      dom.miniPlayerToggle.textContent = "Play";
    }
  });
}

export function bindMiniPlayer() {
  const audios = [...dom.lessonContent.querySelectorAll("audio")];
  const videos = [...dom.lessonContent.querySelectorAll("video")];
  resetMiniPlayerState();
  if (!audios.length && !videos.length) {
    return;
  }

  audios.forEach((audio) => {
    bindHtmlMediaMiniPlayerEvents(audio, "audio");
  });
  videos.forEach((video) => {
    bindHtmlMediaMiniPlayerEvents(video, "video");
  });

  dom.miniPlayerToggle.onclick = () => {
    if (state.miniPlayerMode !== "audio" && state.miniPlayerMode !== "video") {
      return;
    }
    const mediaElement = getActiveHtmlMediaElement();
    if (!mediaElement) {
      return;
    }
    if (mediaElement.paused) {
      void mediaElement.play();
      dom.miniPlayerToggle.textContent = "Pause";
    } else {
      mediaElement.pause();
      dom.miniPlayerToggle.textContent = "Play";
    }
  };
}

export function bindMusicXmlMiniPlayerControls() {
  dom.miniPlayerMusicXmlPlay.onclick = async () => {
    const controller = getPrimaryMusicXmlController();
    if (!controller) {
      return;
    }
    await controller.play({ startTick: 0 });
  };
  dom.miniPlayerMusicXmlPauseResume.onclick = () => {
    const controller = getPrimaryMusicXmlController();
    if (!controller) {
      return;
    }
    controller.pauseResume?.();
  };
  dom.miniPlayerMusicXmlStop.onclick = () => {
    const controller = getPrimaryMusicXmlController();
    if (!controller) {
      return;
    }
    controller.stop?.();
  };
  dom.miniPlayerMusicXmlTempo.oninput = () => {
    const controller = getPrimaryMusicXmlController();
    const nextTempo = dom.miniPlayerMusicXmlTempo.value;
    dom.miniPlayerMusicXmlTempoValue.textContent = `${nextTempo} BPM`;
    if (!controller) {
      return;
    }
    controller.setTempo?.(nextTempo);
  };
}

export function bindMiniPlayerProgressSeek() {
  if (!dom.miniPlayerProgress) {
    return;
  }
  dom.miniPlayerProgress.addEventListener("click", (event) => {
    const rect = dom.miniPlayerProgress.getBoundingClientRect();
    if (!rect.width) {
      return;
    }
    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));

    if (state.miniPlayerMode === "musicxml") {
      const controller = getPrimaryMusicXmlController();
      if (!controller?.totalTicks) {
        return;
      }
      controller.seekToRatio?.(ratio);
      return;
    }

    const mediaElement = getActiveHtmlMediaElement();
    if (!mediaElement || Number.isNaN(mediaElement.duration) || !mediaElement.duration) {
      return;
    }
    mediaElement.currentTime = ratio * mediaElement.duration;
    setMiniPlayerProgress(ratio);
  });
}

export function bindMiniPlayerVolume() {
  if (!dom.miniPlayerVolume) {
    return;
  }
  dom.miniPlayerVolume.addEventListener("input", () => {
    setMusicXmlVolume(getMiniPlayerVolumePercent(), "footer");
    if (state.miniPlayerMode !== "musicxml") {
      const mediaElement = getActiveHtmlMediaElement();
      if (mediaElement) {
        mediaElement.volume = getMiniPlayerVolumeNormalized();
      }
    }
  });
}