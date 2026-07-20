import { element } from "../lib/dom.js";
import { setInlineTokenContent } from "../lib/roman-inline-tokens.js";
import { renderBlock } from "./render-block.js";

const ALLOWED_NESTED_TYPES = new Set(["musicxml", "audio", "video", "notation", "image"]);

function toSlug(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function renderTabsBlock(block, context = {}) {
  const section = element("section", "lesson-block tabs-block");
  const anchorId = block.anchorId || `section-${context.index ?? 0}`;
  section.id = anchorId;

  if (block.title) {
    const heading = element("h2", "block-title");
    setInlineTokenContent(heading, block.title);
    heading.id = `${anchorId}-heading`;
    section.appendChild(heading);
  }

  const tabs = Array.isArray(block.tabs) ? block.tabs : [];
  if (!tabs.length) {
    section.appendChild(element("p", "state-card", "Tabs block has no tab items."));
    return section;
  }

  const tablist = element("div", "tabs-block__list");
  tablist.setAttribute("role", "tablist");
  tablist.setAttribute("aria-label", block.title || "Lesson tabs");

  const panelsContainer = element("div", "tabs-block__panels");

  tabs.forEach((tab, tabIndex) => {
    const tabId = `${anchorId}-tab-${tabIndex + 1}-${toSlug(tab.label || "tab") || "tab"}`;
    const panelId = `${anchorId}-panel-${tabIndex + 1}`;
    const isActive = tabIndex === 0;

    const tabButton = element("button", "tabs-block__tab");
    setInlineTokenContent(tabButton, tab.label || `Tab ${tabIndex + 1}`);
    tabButton.type = "button";
    tabButton.id = tabId;
    tabButton.dataset.tabsControl = "tab";
    tabButton.setAttribute("role", "tab");
    tabButton.setAttribute("aria-controls", panelId);
    tabButton.setAttribute("aria-selected", isActive ? "true" : "false");
    tabButton.tabIndex = isActive ? 0 : -1;
    if (isActive) {
      tabButton.classList.add("tabs-block__tab--active");
    }
    tablist.appendChild(tabButton);

    const panel = element("div", "tabs-block__panel");
    panel.id = panelId;
    panel.dataset.tabsControl = "panel";
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tabId);
    panel.hidden = !isActive;

    const contentItems = Array.isArray(tab.content) ? tab.content : [];
    if (!contentItems.length) {
      panel.appendChild(element("p", "", "No content in this tab."));
    } else {
      contentItems.forEach((item, itemIndex) => {
        if (typeof item === "string") {
          const paragraph = element("p");
          setInlineTokenContent(paragraph, item);
          panel.appendChild(paragraph);
          return;
        }
        if (item && typeof item === "object") {
          const nestedType = String(item.type || "").toLowerCase();
          if (!ALLOWED_NESTED_TYPES.has(nestedType)) {
            panel.appendChild(element("p", "state-card", `Unsupported nested tab item type: ${nestedType || "unknown"}.`));
            return;
          }
          const nestedBlock = { ...item };
          if (!nestedBlock.anchorId) {
            nestedBlock.anchorId = `${panelId}-nested-${itemIndex + 1}`;
          }
          panel.appendChild(
            renderBlock(nestedBlock, {
              ...context,
              index: `${context.index ?? 0}-tab-${tabIndex + 1}-${itemIndex + 1}`,
              nested: true,
              parentAnchorId: anchorId,
            }),
          );
          return;
        }
        panel.appendChild(element("p", "state-card", "Unsupported tab content item."));
      });
    }

    panelsContainer.appendChild(panel);
  });

  section.appendChild(tablist);
  section.appendChild(panelsContainer);
  return section;
}
