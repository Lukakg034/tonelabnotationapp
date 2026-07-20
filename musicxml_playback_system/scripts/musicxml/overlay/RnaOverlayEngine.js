import { formatFigureSymbol } from "../../lib/roman-inline-tokens.js";

function clamp01(value) {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.max(0, Math.min(1, value));
}

function parseRequiredNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function parseTonelabRnaEvents(xmlText) {
  const doc = new DOMParser().parseFromString(xmlText, "application/xml");
  const parserError = doc.querySelector("parsererror");
  if (parserError) {
    return [];
  }

  const part = doc.querySelector("part");
  const measures = part ? [...part.querySelectorAll("measure")] : [];
  const entries = [];
  let activeBeatsPerMeasure = 4;

  measures.forEach((measureNode, measureIndex) => {
    const measureNumberRaw = Number(measureNode.getAttribute("number") || "");
    const measureNumber = Number.isFinite(measureNumberRaw) && measureNumberRaw > 0
      ? measureNumberRaw
      : measureIndex + 1;

    const measureBeatsRaw = Number(
      measureNode.querySelector(":scope > attributes > time > beats")?.textContent || "",
    );
    if (Number.isFinite(measureBeatsRaw) && measureBeatsRaw > 0) {
      activeBeatsPerMeasure = measureBeatsRaw;
    }

    const rnaNodes = [...measureNode.children].filter(
      (child) => String(child.tagName || "").toLowerCase() === "tonelab-rna",
    );
    rnaNodes.forEach((rnaNode) => {
      const fn = (rnaNode.getAttribute("fn") || "").trim();
      const figRaw = (rnaNode.getAttribute("fig") || "").trim();
      const x = parseRequiredNumber(rnaNode.getAttribute("x"));
      const beat = parseRequiredNumber(rnaNode.getAttribute("beat"));
      const staffRaw = Number(rnaNode.getAttribute("staff") || "2");
      const staff = Number.isFinite(staffRaw) && staffRaw > 0 ? Math.round(staffRaw) : 2;

      if (!fn || !figRaw || x === null || beat === null) {
        return;
      }

      const figures = figRaw
        .split(",")
        .map((part) => part.trim())
        .filter(Boolean);
      if (!figures.length) {
        return;
      }

      entries.push({
        measureIndex,
        measureNumber,
        fn,
        figures,
        x,
        beat,
        beatsInMeasure: activeBeatsPerMeasure,
        staff,
      });
    });
  });

  return entries;
}

function removeExistingLayer(viewport) {
  viewport?.querySelectorAll(".musicxml-runtime__rna-layer").forEach((layer) => {
    layer.remove();
  });
  viewport?.classList?.remove("musicxml-runtime__viewport--with-rna");
}

function resolveLocalRatio(event, layoutEntry) {
  const widthTenths = Number(layoutEntry?.widthTenths || 0);
  if (widthTenths > 0 && Number.isFinite(Number(event.x))) {
    return clamp01(Number(event.x) / widthTenths);
  }

  const beatValue = Number(event.beat);
  const beatsInMeasure = Number(event.beatsInMeasure);
  if (Number.isFinite(beatValue) && beatValue > 0 && Number.isFinite(beatsInMeasure) && beatsInMeasure > 0) {
    return clamp01((beatValue - 1) / beatsInMeasure);
  }

  return 0.5;
}

function measureBoxToViewportPoint(measureBox, localRatio, verticalOffset) {
  return {
    left: measureBox.left + (measureBox.width * localRatio),
    top: measureBox.bottom + verticalOffset,
  };
}

function isRnaMobilePortraitMode() {
  return window.matchMedia("(max-width: 700px) and (orientation: portrait)").matches;
}

function resolveRnaVerticalOffset(staff) {
  const base = Number(staff) === 1 ? 16 : 40;
  const mobileNudge = isRnaMobilePortraitMode() ? 20 : 0;
  return Math.max(0, base - mobileNudge);
}

export function renderTonelabRnaOverlay({
  viewport,
  rnaEvents,
  measureLayout,
  getMeasureRect,
}) {
  if (!viewport || typeof getMeasureRect !== "function") {
    return 0;
  }

  if (!Array.isArray(rnaEvents) || !rnaEvents.length) {
    removeExistingLayer(viewport);
    return 0;
  }

  const layer = document.createElement("div");
  layer.className = "musicxml-runtime__rna-layer";
  let renderedCount = 0;

  rnaEvents.forEach((event) => {
    const measureIndex = Number(event?.measureIndex);
    if (!Number.isFinite(measureIndex) || measureIndex < 0) {
      return;
    }

    const measureBox = getMeasureRect(measureIndex);
    if (!measureBox || !Number.isFinite(measureBox.width) || measureBox.width <= 0) {
      return;
    }

    const layoutEntry = Array.isArray(measureLayout) ? measureLayout[measureIndex] : null;
    const localRatio = resolveLocalRatio(event, layoutEntry);
    const verticalOffset = resolveRnaVerticalOffset(event.staff);
    const point = measureBoxToViewportPoint(measureBox, localRatio, verticalOffset);

    const node = document.createElement("span");
    node.className = "musicxml-runtime__rna";
    node.style.left = `${Math.round(point.left * 100) / 100}px`;
    node.style.top = `${Math.round(point.top * 100) / 100}px`;

    const label = document.createElement("span");
    label.className = "musicxml-runtime__rna-label";
    label.textContent = event.fn;
    node.appendChild(label);

    const stack = document.createElement("span");
    stack.className = "musicxml-runtime__rna-stack";
    event.figures.forEach((line) => {
      const lineNode = document.createElement("span");
      lineNode.className = "musicxml-runtime__rna-stack-line";
      lineNode.textContent = formatFigureSymbol(line);
      stack.appendChild(lineNode);
    });
    node.appendChild(stack);

    layer.appendChild(node);
    renderedCount += 1;
  });

  if (!renderedCount) {
    return 0;
  }

  removeExistingLayer(viewport);
  viewport.classList.add("musicxml-runtime__viewport--with-rna");
  viewport.appendChild(layer);
  return renderedCount;
}
