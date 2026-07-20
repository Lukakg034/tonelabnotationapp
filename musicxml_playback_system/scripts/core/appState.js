import { STORAGE_KEY } from "./constants.js";

export const state = {
  manifest: null,
  selectedLessonId: null,
  tocEntries: [],
  activeAudio: null,
  activeVideo: null,
  miniPlayerMode: "audio",
  miniPlayerDock: {
    collapsed: false,
    fabX: null,
    fabY: null,
    fabAnchorRect: null,
  },
  memory: {
    lastLessonId: null,
    scrollByLesson: {},
    completedLessons: {},
  },
};

export function readMemory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return;
    }
    const parsed = JSON.parse(raw);
    state.memory = {
      lastLessonId: parsed.lastLessonId || null,
      scrollByLesson: parsed.scrollByLesson || {},
      completedLessons: parsed.completedLessons || {},
    };
  } catch {
    state.memory = { lastLessonId: null, scrollByLesson: {}, completedLessons: {} };
  }
}

export function saveMemory() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.memory));
  } catch {
    // Ignore quota/storage errors for MVP.
  }
}

export function toSlug(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
