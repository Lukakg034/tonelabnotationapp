import { renderTextBlock } from "./text-block.js";
import { renderImageBlock, renderNotationBlock, renderAudioBlock, renderVideoBlock } from "./media-blocks.js";
import { renderCalloutBlock, renderDividerBlock, renderUnknownBlock } from "./misc-blocks.js";
import { renderTabsBlock } from "./tabs-block.js";
import { renderAccordionBlock } from "./accordion-block.js";
import { renderMusicXmlBlock } from "./musicxml-block.js";

export function renderBlock(block, context = {}) {
  switch (block.type) {
    case "text":
      return renderTextBlock(block, context);
    case "image":
      return renderImageBlock(block, context);
    case "notation":
      return renderNotationBlock(block, context);
    case "audio":
      return renderAudioBlock(block, context);
    case "video":
      return renderVideoBlock(block, context);
    case "callout":
      return renderCalloutBlock(block, context);
    case "tabs":
      return renderTabsBlock(block, context);
    case "accordion":
      return renderAccordionBlock(block, context);
    case "musicxml":
      return renderMusicXmlBlock(block, context);
    case "divider":
      return renderDividerBlock(block, context);
    default:
      return renderUnknownBlock(block, context);
  }
}
