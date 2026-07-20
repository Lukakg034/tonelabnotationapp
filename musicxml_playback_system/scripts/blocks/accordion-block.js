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

export function renderAccordionBlock(block, context = {}) {
  const section = element("section", "lesson-block accordion-block");
  const anchorId = block.anchorId || `section-${context.index ?? 0}`;
  section.id = anchorId;

  if (block.title) {
    const heading = element("h2", "block-title");
    setInlineTokenContent(heading, block.title);
    heading.id = `${anchorId}-heading`;
    section.appendChild(heading);
  }

  const items = Array.isArray(block.items) ? block.items : [];
  if (!items.length) {
    section.appendChild(element("p", "state-card", "Accordion block has no items."));
    return section;
  }

  const container = element("div", "accordion-block__items");
  container.dataset.accordionMode = "single";

  items.forEach((item, itemIndex) => {
    const itemWrapper = element("article", "accordion-block__item");
    const itemSlug = toSlug(item.label || `item-${itemIndex + 1}`) || `item-${itemIndex + 1}`;

    const buttonId = `${anchorId}-accordion-button-${itemSlug}-${itemIndex + 1}`;
    const panelId = `${anchorId}-accordion-panel-${itemSlug}-${itemIndex + 1}`;
    const isOpen = false;

    const headerButton = element("button", `accordion-block__trigger${isOpen ? " accordion-block__trigger--open" : ""}`);
    setInlineTokenContent(headerButton, item.label || `Section ${itemIndex + 1}`);
    headerButton.type = "button";
    headerButton.id = buttonId;
    headerButton.dataset.accordionControl = "trigger";
    headerButton.setAttribute("aria-expanded", isOpen ? "true" : "false");
    headerButton.setAttribute("aria-controls", panelId);
    headerButton.tabIndex = 0;

    const panel = element("div", "accordion-block__panel");
    panel.id = panelId;
    panel.dataset.accordionControl = "panel";
    panel.setAttribute("role", "region");
    panel.setAttribute("aria-labelledby", buttonId);
    panel.hidden = !isOpen;

    const contentItems = Array.isArray(item.content) ? item.content : [];
    if (!contentItems.length) {
      panel.appendChild(element("p", "", "No content in this section."));
    } else {
      contentItems.forEach((contentItem, contentIndex) => {
        if (typeof contentItem === "string") {
          const paragraph = element("p");
          setInlineTokenContent(paragraph, contentItem);
          panel.appendChild(paragraph);
          return;
        }
        if (contentItem && typeof contentItem === "object") {
          const nestedType = String(contentItem.type || "").toLowerCase();
          if (!ALLOWED_NESTED_TYPES.has(nestedType)) {
            panel.appendChild(
              element("p", "state-card", `Unsupported nested accordion item type: ${nestedType || "unknown"}.`),
            );
            return;
          }
          const nestedBlock = { ...contentItem };
          if (!nestedBlock.anchorId) {
            nestedBlock.anchorId = `${panelId}-nested-${contentIndex + 1}`;
          }
          panel.appendChild(
            renderBlock(nestedBlock, {
              ...context,
              index: `${context.index ?? 0}-accordion-${itemIndex + 1}-${contentIndex + 1}`,
              nested: true,
              parentAnchorId: anchorId,
            }),
          );
          return;
        }
        panel.appendChild(element("p", "state-card", "Unsupported accordion content item."));
      });
    }

    itemWrapper.appendChild(headerButton);
    itemWrapper.appendChild(panel);
    container.appendChild(itemWrapper);
  });

  section.appendChild(container);
  return section;
}
