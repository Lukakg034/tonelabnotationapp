import { dom } from "../core/pageDom.js";
import { THEME_STORAGE_KEY } from "../core/constants.js";

export function normalizeThemeMode(value) {
  return value === "light" || value === "dark" ? value : "system";
}

export function applyThemeMode(mode) {
  const normalizedMode = normalizeThemeMode(mode);
  const root = document.documentElement;
  if (normalizedMode === "system") {
    delete root.dataset.theme;
  } else {
    root.dataset.theme = normalizedMode;
  }
  if (dom.themeSelect) {
    dom.themeSelect.value = normalizedMode;
  }
}

export function readThemePreference() {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    applyThemeMode(stored || "system");
  } catch {
    applyThemeMode("system");
  }
}

export function saveThemePreference(mode) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, normalizeThemeMode(mode));
  } catch {
    // Ignore quota/storage errors for theme preference.
  }
}
