import { element } from "../lib/dom.js";
import { parseInlineTokens, setInlineTokenContent } from "../lib/roman-inline-tokens.js";

function toSlug(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function renderTextBlock(block, context = {}) {
  const section = element("section", "lesson-block text-block");
  const fallbackId = `section-${context.index ?? 0}`;
  const anchorId = block.anchorId || (block.title ? toSlug(block.title) : fallbackId);
  section.id = anchorId;

  if (block.title) {
    const heading = element("h2", "block-title");
    setInlineTokenContent(heading, block.title);
    heading.id = `${anchorId}-heading`;
    section.appendChild(heading);
  }

  (block.paragraphs || []).forEach((paragraph) => {
    const paragraphNode = element("p");
    paragraphNode.appendChild(parseInlineTokens(paragraph));
    section.appendChild(paragraphNode);
  });

  if (Array.isArray(block.bullets) && block.bullets.length) {
    const list = element("ul");
    block.bullets.forEach((bullet) => {
      const item = element("li");
      setInlineTokenContent(item, bullet);
      list.appendChild(item);
    });
    section.appendChild(list);
  }

  if (Array.isArray(block.steps) && block.steps.length) {
    const list = element("ol");
    block.steps.forEach((step) => {
      const item = element("li");
      setInlineTokenContent(item, step);
      list.appendChild(item);
    });
    section.appendChild(list);
  }

  return section;
}
