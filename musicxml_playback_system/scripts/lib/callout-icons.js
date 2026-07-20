const CALLOUT_ICON_SVGS = {
  tip: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>`,
  warning: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`,
  important: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>`,
  listen: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 14v-4a2 2 0 0 1 2-2h1"/><path d="M21 14v-4a2 2 0 0 0-2-2h-1"/><path d="M12 6v12"/><path d="M8 10v4"/><path d="M16 10v4"/></svg>`,
  practice: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
};

const CALLOUT_TYPE_ALIASES = {
  tip: "tip",
  savet: "tip",
  hint: "tip",
  warning: "warning",
  upozorenje: "warning",
  caution: "warning",
  important: "important",
  vazno: "important",
  važno: "important",
  note: "important",
  listen: "listen",
  listening: "listen",
  practice: "practice",
  exercise: "practice",
};

const DEFAULT_ICON_BY_TYPE = {
  tip: "tip",
  warning: "warning",
  important: "important",
  listen: "listen",
  practice: "practice",
};

const iconMarkupCache = new Map();

export const CALLOUT_ICON_KEYS = Object.keys(CALLOUT_ICON_SVGS);

export function normalizeCalloutType(value) {
  const raw = String(value || "tip").trim().toLowerCase();
  return CALLOUT_TYPE_ALIASES[raw] || "tip";
}

export function isCustomIconPath(value) {
  const raw = String(value || "").trim();
  if (!raw) {
    return false;
  }
  return (
    raw.startsWith("./") ||
    raw.startsWith("/") ||
    raw.startsWith("http://") ||
    raw.startsWith("https://") ||
    raw.endsWith(".svg") ||
    raw.endsWith(".png") ||
    raw.endsWith(".webp")
  );
}

export function getStandardCalloutIconPath(iconKey) {
  const key = String(iconKey || "tip").trim().toLowerCase();
  return `./assets/icons/callout/${key}.svg`;
}

export function resolveIconKeyFromAssetPath(path) {
  const filename = String(path || "")
    .split(/[/?#]/)
    .pop()
    ?.replace(/\.[^.]+$/, "")
    .trim()
    .toLowerCase();
  if (!filename) {
    return "tip";
  }
  return CALLOUT_TYPE_ALIASES[filename] || (CALLOUT_ICON_SVGS[filename] ? filename : "tip");
}

export function resolveCalloutIconKey(block, normalizedType) {
  const explicit = String(block?.icon || "").trim().toLowerCase();
  if (explicit && !isCustomIconPath(block.icon)) {
    return CALLOUT_TYPE_ALIASES[explicit] || explicit;
  }
  return DEFAULT_ICON_BY_TYPE[normalizedType] || "tip";
}

export function getCalloutIconSvg(iconKey) {
  return CALLOUT_ICON_SVGS[iconKey] || CALLOUT_ICON_SVGS.tip;
}

function sanitizeSvgMarkup(svgText) {
  const parsed = new DOMParser().parseFromString(svgText, "image/svg+xml");
  const svg = parsed.documentElement;
  if (!svg || svg.tagName.toLowerCase() !== "svg") {
    throw new Error("Invalid SVG icon.");
  }

  svg.querySelectorAll("script, foreignObject").forEach((node) => node.remove());
  svg.setAttribute("aria-hidden", "true");
  svg.removeAttribute("width");
  svg.removeAttribute("height");

  if (!svg.getAttribute("viewBox")) {
    svg.setAttribute("viewBox", "0 0 24 24");
  }

  return svg.outerHTML;
}

export async function loadCalloutIconSvg(iconPath) {
  const source = String(iconPath || "").trim();
  if (!source) {
    throw new Error("Missing icon path.");
  }

  if (iconMarkupCache.has(source)) {
    return iconMarkupCache.get(source);
  }

  const response = await fetch(source);
  if (!response.ok) {
    throw new Error(`Failed to load icon (${response.status})`);
  }

  const contentType = response.headers.get("content-type") || "";
  const rawText = await response.text();
  if (source.endsWith(".svg") || contentType.includes("svg")) {
    const markup = sanitizeSvgMarkup(rawText);
    iconMarkupCache.set(source, markup);
    return markup;
  }

  throw new Error("Only SVG callout icons support inline theming.");
}
