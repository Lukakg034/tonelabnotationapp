import { element } from "../lib/dom.js";
import { setInlineTokenContent } from "../lib/roman-inline-tokens.js";
import {
  getCalloutIconSvg,
  isCustomIconPath,
  loadCalloutIconSvg,
  normalizeCalloutType,
  resolveCalloutIconKey,
  resolveIconKeyFromAssetPath,
} from "../lib/callout-icons.js";

function mountInlineIcon(iconWrap, markup) {
  iconWrap.innerHTML = markup;
}

function mountFallbackIcon(iconWrap, fallbackKey) {
  mountInlineIcon(iconWrap, getCalloutIconSvg(fallbackKey));
}

function appendCalloutIcon(container, block, normalizedType) {
  const iconWrap = element("span", "callout-block__icon");
  const fallbackKey = isCustomIconPath(block.icon)
    ? resolveIconKeyFromAssetPath(block.icon)
    : resolveCalloutIconKey(block, normalizedType);

  mountFallbackIcon(iconWrap, fallbackKey);

  if (isCustomIconPath(block.icon)) {
    loadCalloutIconSvg(block.icon)
      .then((markup) => {
        mountInlineIcon(iconWrap, markup);
      })
      .catch(() => {
        mountFallbackIcon(iconWrap, fallbackKey);
      });
  }

  container.appendChild(iconWrap);
}

export function renderCalloutBlock(block, context = {}) {
  const normalizedType = normalizeCalloutType(block.calloutType);
  const section = element("section", `lesson-block callout-block callout-block--${normalizedType}`);
  section.id = block.anchorId || `section-${context.index ?? 0}`;
  section.dataset.calloutType = normalizedType;

  const inner = element("div", "callout-block__inner");
  const header = element("div", "callout-block__header");
  appendCalloutIcon(header, block, normalizedType);

  const label = element("p", "callout-label");
  setInlineTokenContent(label, block.calloutType || "Tip");
  header.appendChild(label);
  inner.appendChild(header);

  const text = element("p", "callout-block__text");
  setInlineTokenContent(text, block.text || "");
  inner.appendChild(text);

  section.appendChild(inner);
  return section;
}

export function renderDividerBlock(_block, context = {}) {
  const divider = element("hr", "lesson-block divider-block");
  divider.id = `section-${context.index ?? 0}`;
  return divider;
}

export function renderUnknownBlock(block, context = {}) {
  const section = element("section", "lesson-block state-card state-card--error");
  section.id = `section-${context.index ?? 0}`;
  section.textContent = `Unsupported block type: ${block.type || "unknown"}`;
  return section;
}
