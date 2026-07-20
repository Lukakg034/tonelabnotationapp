import { createMeasureOverlayEngine } from "./overlay/MeasureOverlayEngine.js";
import { createOverlayRenderer } from "./overlay/OverlayRenderer.js";
import { parseTonelabRnaEvents, renderTonelabRnaOverlay } from "./overlay/RnaOverlayEngine.js";
import {
  controllers,
  activeBlockId,
  musicXmlInitGeneration,
  musicXmlVolumeUiSync,
  bumpMusicXmlInitGeneration,
  isMusicXmlInitGenerationActive,
  emitMusicXmlPlaybackState,
  setActiveBlockId,
  setMusicXmlPlaybackObserver,
  setMusicXmlVolumeUiSync,
  MUSICXML_DEFAULT_VOLUME_PERCENT,
} from "./core/session.js";
import { loadTone, loadPianoSampler, loadOsmd } from "./playback/toneLoader.js";
import {
  parseMusicXmlEvents,
  parsePositiveBpm,
  clampMusicXmlTempoBpm,
  applyMusicXmlTempoUi,
} from "./parse/musicXmlParser.js";

export {
  MUSICXML_DEFAULT_VOLUME_PERCENT,
  setMusicXmlPlaybackObserver,
  setMusicXmlVolumeUiSync,
} from "./core/session.js";

function ensureViewportMask(viewport) {
  if (!viewport) {
    return null;
  }
  const existingMask = viewport.closest(".musicxml-runtime__viewport-mask");
  if (existingMask) {
    return existingMask;
  }

  const parent = viewport.parentElement;
  if (!parent) {
    return null;
  }
  const mask = document.createElement("div");
  mask.className = "musicxml-runtime__viewport-mask";
  parent.insertBefore(mask, viewport);
  mask.appendChild(viewport);
  return mask;
}

function createBarOverlayElement(viewport) {
  if (!viewport) {
    return null;
  }

  const mask = ensureViewportMask(viewport);
  if (!mask) {
    return null;
  }

  let overlayLayer = mask.querySelector(":scope > .musicxml-runtime__overlay-layer");
  if (!overlayLayer) {
    overlayLayer = document.createElement("div");
    overlayLayer.className = "musicxml-runtime__overlay-layer";
    mask.appendChild(overlayLayer);
  }

  const overlay = document.createElement("div");
  overlay.className = "musicxml-runtime__bar-overlay";
  overlay.style.display = "none";
  overlay.style.opacity = "0";
  overlay.style.left = "0px";
  overlay.style.top = "0px";
  overlay.style.width = "0px";
  overlay.style.height = "0px";
  overlayLayer.appendChild(overlay);
  return {
    overlay,
    overlayLayer,
    mask,
    viewport,
  };
}

function ensureOsmdRenderContainer(viewport) {
  const initialStage = isPdfMobileMode() ? ensurePdfScaleStage(viewport)?.stage : null;
  if (initialStage) {
    return initialStage;
  }
  let host = viewport?.querySelector(":scope > .musicxml-runtime__content-host");
  if (!host && viewport) {
    host = document.createElement("div");
    host.className = "musicxml-runtime__content-host";
    viewport.appendChild(host);
  }
  return host || viewport;
}

async function renderWithOsmd(viewport, xmlText) {
  const OpenSheetMusicDisplay = await loadOsmd();
  viewport.innerHTML = "";
  const osmdContainer = ensureOsmdRenderContainer(viewport);
  const initialStage = osmdContainer?.classList?.contains("musicxml-runtime__scale-stage")
    ? osmdContainer
    : null;
  const osmd = new OpenSheetMusicDisplay(osmdContainer, {
    drawTitle: false,
    autoResize: true,
    disableCursor: false,
    followCursor: false,
    cursorsOptions: [
      {
        type: 3,
        color: "#2563eb",
        alpha: 0.28,
        follow: false,
      },
    ],
  });
  await osmd.load(xmlText);
  await osmd.render();
  if (initialStage) {
    viewport.classList.add("musicxml-runtime__viewport--pdf-mobile");
    viewport.dataset.musicxmlViewportScale = "1";
    viewport.dataset.musicxmlViewportOffsetY = "0";
  }
  const cursor = osmd.cursor || osmd.Cursor || null;
  if (cursor) {
    try {
      cursor.reset?.();
      cursor.hide?.();
      if (cursor.cursorElement) {
        cursor.cursorElement.classList?.add("musicxml-runtime__osmd-cursor");
        cursor.cursorElement.style.display = "block";
        cursor.cursorElement.style.opacity = "1";
      }
    } catch {
      // Keep rendering stable even if cursor init fails.
    }
  }
  const barOverlay = createBarOverlayElement(viewport);
  return { type: "osmd", cursor, osmd, barOverlay, viewport, layoutProvider: null };
}

function normalizePlaybackEvents(parsedData) {
  if (parsedData?.playbackEvents?.length) {
    return parsedData.playbackEvents;
  }
  return [
    { onsetTicks: 0, notes: [{ pitch: "C4", durationTicks: 1 }], durationTicks: 1, velocity: 0.8 },
    { onsetTicks: 1, notes: [{ pitch: "E4", durationTicks: 1 }, { pitch: "G4", durationTicks: 1 }], durationTicks: 1, velocity: 0.8 },
    { onsetTicks: 2, notes: [{ pitch: "C5", durationTicks: 1 }], durationTicks: 1, velocity: 0.8 },
  ];
}

function renderRomanNumerals(viewport, romanEvents, totalTicks) {
  const existing = viewport.querySelector(".musicxml-runtime__roman-layer");
  if (existing) {
    existing.remove();
  }
  viewport.classList.remove("musicxml-runtime__viewport--with-roman");

  if (!Array.isArray(romanEvents) || !romanEvents.length || !totalTicks) {
    return;
  }

  const layer = document.createElement("div");
  layer.className = "musicxml-runtime__roman-layer";

  romanEvents.forEach((event) => {
    if (!event?.label) {
      return;
    }
    const note = document.createElement("span");
    note.className = "musicxml-runtime__roman";
    const label = document.createElement("span");
    label.className = "musicxml-runtime__roman-label";
    label.textContent = event.label;
    note.appendChild(label);

    if (Array.isArray(event.figures) && event.figures.length) {
      const stack = document.createElement("span");
      stack.className = "musicxml-runtime__roman-stack";
      event.figures.forEach((line) => {
        const lineNode = document.createElement("span");
        lineNode.className = "musicxml-runtime__roman-stack-line";
        lineNode.textContent = line;
        stack.appendChild(lineNode);
      });
      note.appendChild(stack);
    }

    const ratio = Math.max(0, Math.min(1, event.onsetTicks / totalTicks));
    note.style.left = `${Math.round(ratio * 1000) / 10}%`;
    layer.appendChild(note);
  });

  if (layer.childElementCount) {
    viewport.classList.add("musicxml-runtime__viewport--with-roman");
    viewport.appendChild(layer);
  }
}

function readRootCssPixelVar(name, fallback) {
  const raw = window.getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function readRootCssRatioVar(name, fallback) {
  const raw = window.getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function isPdfMobileMode() {
  return window.matchMedia("(max-width: 700px) and (orientation: portrait)").matches;
}

function ensurePdfScaleStage(viewport) {
  if (!viewport) {
    return { shell: null, stage: null };
  }
  let shell = viewport.querySelector(":scope > .musicxml-runtime__scale-shell");
  let stage = shell?.querySelector(":scope > .musicxml-runtime__scale-stage");
  if (!shell || !stage) {
    shell = document.createElement("div");
    shell.className = "musicxml-runtime__scale-shell";
    stage = document.createElement("div");
    stage.className = "musicxml-runtime__scale-stage";
    shell.appendChild(stage);
    const existingChildren = [...viewport.childNodes];
    existingChildren.forEach((node) => {
      stage.appendChild(node);
    });
    viewport.appendChild(shell);
  }
  return { shell, stage };
}

function disablePdfScaleStage(viewport) {
  if (!viewport) {
    return;
  }
  viewport.classList.remove("musicxml-runtime__viewport--pdf-mobile");
  viewport.dataset.musicxmlViewportScale = "1";
  viewport.dataset.musicxmlViewportOffsetY = "0";
  const stage = viewport.querySelector(":scope > .musicxml-runtime__scale-shell > .musicxml-runtime__scale-stage");
  const shell = viewport.querySelector(":scope > .musicxml-runtime__scale-shell");
  if (shell) {
    shell.style.width = "";
    shell.style.height = "";
  }
  if (stage) {
    stage.style.width = "";
    stage.style.height = "";
    stage.style.transform = "";
  }
}

function resolveFirstMeasureNode(stage) {
  if (!stage) {
    return null;
  }
  const byId = stage.querySelector("g.vf-measure[id='1'], g[class*='vf-measure'][id='1'], .vf-measure[id='1']");
  if (byId) {
    return byId;
  }
  const candidates = [...stage.querySelectorAll("g.vf-measure, g[class*='vf-measure'], .vf-measure")];
  if (!candidates.length) {
    return null;
  }
  let topmost = candidates[0];
  let top = topmost.getBoundingClientRect()?.top;
  candidates.forEach((node) => {
    const rectTop = node.getBoundingClientRect()?.top;
    if (!Number.isFinite(rectTop)) {
      return;
    }
    if (!Number.isFinite(top) || rectTop < top) {
      top = rectTop;
      topmost = node;
    }
  });
  return topmost;
}

function resetViewportScrollTop(viewport) {
  if (!viewport) {
    return;
  }
  viewport.scrollTop = 0;
  viewport.scrollLeft = 0;
}

function applyPdfScaleStageForViewport(viewport, maskElement) {
  if (!viewport) {
    return;
  }
  if (!isPdfMobileMode()) {
    disablePdfScaleStage(viewport);
    return;
  }
  const { shell, stage } = ensurePdfScaleStage(viewport);
  if (!shell || !stage) {
    return;
  }
  const svg = stage.querySelector("svg");
  if (!(svg instanceof SVGElement)) {
    disablePdfScaleStage(viewport);
    return;
  }
  const previousTransform = stage.style.transform;
  stage.style.transform = "none";
  const svgRect = svg.getBoundingClientRect();
  const stageRect = stage.getBoundingClientRect();
  const viewBoxWidth = Number(svg.viewBox?.baseVal?.width || 0);
  const viewBoxHeight = Number(svg.viewBox?.baseVal?.height || 0);
  const stageWidth = Math.max(1, viewBoxWidth || svgRect.width || stageRect.width || 0);
  const stageHeight = Math.max(1, viewBoxHeight || stageRect.height || svgRect.height || 0);
  const firstMeasureNode = resolveFirstMeasureNode(stage);
  const firstMeasureRect = firstMeasureNode?.getBoundingClientRect?.() || null;
  const topGapUnscaled = firstMeasureRect
    ? Math.max(0, firstMeasureRect.top - stageRect.top)
    : 0;
  const availableWidth = Math.max(
    1,
    Math.round((maskElement?.clientWidth || viewport.clientWidth || stageWidth) * 100) / 100,
  );
  const scale = Math.max(0.22, Math.min(1, availableWidth / stageWidth));
  const desiredTopGapRatio = Math.max(0, Math.min(0.1, readRootCssRatioVar("--musicxml-mobile-top-gap-ratio", 0.05)));
  const desiredTopGapPx = Math.max(6, Math.min(36, (viewport.clientHeight || 0) * desiredTopGapRatio));
  const currentTopGapPx = topGapUnscaled * scale;
  const offsetY = Math.max(0, desiredTopGapPx - currentTopGapPx);
  shell.style.width = `${Math.round(stageWidth * scale * 100) / 100}px`;
  shell.style.height = `${Math.round(Math.max(1, stageHeight * scale + offsetY) * 100) / 100}px`;
  stage.style.width = `${Math.round(stageWidth * 100) / 100}px`;
  stage.style.height = `${Math.round(stageHeight * 100) / 100}px`;
  stage.style.transform = `translateY(${Math.round(offsetY * 100) / 100}px) scale(${Math.round(scale * 1000) / 1000})`;
  if (!stage.style.transform) {
    stage.style.transform = previousTransform;
  }
  viewport.classList.add("musicxml-runtime__viewport--pdf-mobile");
  viewport.dataset.musicxmlViewportScale = String(scale);
  viewport.dataset.musicxmlViewportOffsetY = String(offsetY);
}

function createRnaGeometryEngine(viewport, parsedData) {
  return createMeasureOverlayEngine({
    viewport,
    parsedData,
    getSvg: () => viewport?.querySelector("svg") || null,
    debounceMs: 200,
  });
}

function clearPdfScaleStageDimensions(viewport) {
  const shell = viewport?.querySelector(":scope > .musicxml-runtime__scale-shell");
  const stage = shell?.querySelector(":scope > .musicxml-runtime__scale-stage");
  if (shell) {
    shell.style.width = "";
    shell.style.height = "";
  }
  if (stage) {
    stage.style.width = "";
    stage.style.height = "";
    stage.style.transform = "";
  }
}

function refreshRnaOverlayLayout({
  viewport,
  parsedData,
  rnaGeometryEngine,
}) {
  if (!viewport || !rnaGeometryEngine) {
    return 0;
  }
  rnaGeometryEngine.buildOverlayCache();
  return renderTonelabRnaOverlay({
    viewport,
    rnaEvents: parsedData?.rnaEvents,
    measureLayout: parsedData?.measureLayout,
    getMeasureRect: (measureIndex) => rnaGeometryEngine.getOverlayRect(measureIndex),
  });
}

function scheduleRnaOverlayRetry({
  viewport,
  parsedData,
  rnaGeometryEngine,
  isActive = () => true,
}) {
  const rnaEvents = parsedData?.rnaEvents;
  if (!viewport || !rnaGeometryEngine || !Array.isArray(rnaEvents) || !rnaEvents.length) {
    return;
  }

  const attemptRefresh = () => {
    if (!isActive() || !viewport.isConnected) {
      return 0;
    }
    return refreshRnaOverlayLayout({ viewport, parsedData, rnaGeometryEngine });
  };

  const delaysMs = [0, 0, 220, 480];
  let attemptIndex = 0;

  const runNextAttempt = () => {
    if (attemptIndex >= delaysMs.length) {
      return;
    }
    const delayMs = delaysMs[attemptIndex];
    attemptIndex += 1;
    const execute = () => {
      if (attemptRefresh() > 0) {
        return;
      }
      runNextAttempt();
    };
    if (delayMs <= 0) {
      window.requestAnimationFrame(execute);
      return;
    }
    window.setTimeout(execute, delayMs);
  };

  runNextAttempt();
}

function setCursorPosition(cursor, ratio) {
  if (!cursor) {
    return;
  }
  const clamped = Math.max(0, Math.min(1, ratio));
  cursor.style.left = `${Math.round(clamped * 1000) / 10}%`;
}

function hideCursor(cursor) {
  if (!cursor) {
    return;
  }
  cursor.hidden = true;
  setCursorPosition(cursor, 0);
}

function showCursor(cursor) {
  if (!cursor) {
    return;
  }
  cursor.hidden = false;
}

async function createPlaybackController(blockId, parsedData, tempoValue, rendererMeta, options = {}) {
  const Tone = await loadTone();
  const sampler = await loadPianoSampler();
  const playbackEvents = normalizePlaybackEvents(parsedData);
  const divisions = parsedData?.divisions || 1;
  const playbackMeasures = parsedData?.playbackMeasures || [];
  const blockTitle = String(options?.title || "MusicXML score");
  const osmdCursor = rendererMeta?.type === "osmd" ? rendererMeta.cursor || rendererMeta.osmd?.cursor : null;
  const osmdInstance = rendererMeta?.type === "osmd" ? rendererMeta.osmd || null : null;
  const barOverlayMeta = rendererMeta?.barOverlay || null;
  const viewportRef = rendererMeta?.viewport || null;
  const overlayEngine = createMeasureOverlayEngine({
    viewport: viewportRef,
    parsedData,
    getSvg: () => viewportRef?.querySelector("svg") || null,
    debounceMs: 200,
  });
  const overlayRenderer = createOverlayRenderer(barOverlayMeta);
  rendererMeta.overlayEngine = overlayEngine;
  overlayEngine.buildOverlayCache();
  let lastActiveTick = 0;
  let layoutSyncTimer = null;
  let layoutSyncInFlight = false;
  let layoutSyncQueued = false;
  let resizeObserver = null;
  let isDisposed = false;
  let lastObservedSizeKey = "";
  let layoutBaselineWidth = 0;
  let currentStartTick = 0;
  let pausedAtTick = 0;
  let isPaused = false;
  let lastStateEmitMs = 0;
  let pointerDownEvent = null;
  let lastTouchTap = null;

  function getViewportSizeKey() {
    if (!viewportRef) {
      return "0x0x0x0";
    }
    const width = Math.round(viewportRef.clientWidth || 0);
    const height = Math.round(viewportRef.clientHeight || 0);
    const scrollWidth = Math.round(viewportRef.scrollWidth || 0);
    const scrollHeight = Math.round(viewportRef.scrollHeight || 0);
    return `${width}x${height}x${scrollWidth}x${scrollHeight}`;
  }

  function resolveBaselineWidth() {
    const viewportWidth = Math.max(0, viewportRef?.clientWidth || 0);
    const cssMeasureWidth = readRootCssPixelVar("--measure-width", 780);
    if (!layoutBaselineWidth) {
      layoutBaselineWidth = Math.max(cssMeasureWidth, viewportWidth, 760);
    } else {
      layoutBaselineWidth = Math.max(layoutBaselineWidth, cssMeasureWidth, 760);
    }
    return layoutBaselineWidth;
  }

  function applyPdfScaleStage() {
    applyPdfScaleStageForViewport(viewportRef, barOverlayMeta?.mask);
  }

  async function syncNotationAndOverlayLayout() {
    if (isDisposed) {
      return;
    }
    if (layoutSyncInFlight) {
      layoutSyncQueued = true;
      return;
    }
    layoutSyncInFlight = true;
    do {
      layoutSyncQueued = false;
      const isPdfMobile = isPdfMobileMode();
      const baselineWidth = resolveBaselineWidth();
      const previousInlineWidth = viewportRef?.style?.width || "";
      try {
        if (viewportRef && isPdfMobile) {
          clearPdfScaleStageDimensions(viewportRef);
        }
        if (viewportRef && isPdfMobile && baselineWidth > 0) {
          viewportRef.style.width = `${Math.round(baselineWidth)}px`;
        }
        if (osmdInstance?.render) {
          await osmdInstance.render();
        } else if (osmdInstance?.resize) {
          osmdInstance.resize();
        }
      } catch {
        // Keep playback responsive even if OSMD reflow fails for a specific viewport size.
      } finally {
        if (viewportRef) {
          viewportRef.style.width = previousInlineWidth;
        }
      }
      if (isDisposed) {
        break;
      }
      renderRomanNumerals(viewportRef, parsedData?.romanEvents, parsedData?.totalTicks);
      applyPdfScaleStage();
      resetViewportScrollTop(viewportRef);
      const rnaRenderedCount = refreshRnaOverlayLayout({
        viewport: viewportRef,
        parsedData,
        rnaGeometryEngine: rendererMeta?.rnaGeometryEngine,
      });
      if (rnaRenderedCount === 0 && parsedData?.rnaEvents?.length) {
        scheduleRnaOverlayRetry({
          viewport: viewportRef,
          parsedData,
          rnaGeometryEngine: rendererMeta?.rnaGeometryEngine,
          isActive: () => !isDisposed && Boolean(viewportRef?.isConnected),
        });
      }
      overlayEngine.buildOverlayCache();
      lastObservedSizeKey = getViewportSizeKey();
      if (controller.isPlaying) {
        showBarOverlayAtTick(lastActiveTick, parsedData?.totalTicks || 0);
      }
    } while (layoutSyncQueued && !isDisposed);
    layoutSyncInFlight = false;
  }

  function scheduleLayoutSync() {
    if (isDisposed) {
      return;
    }
    if (layoutSyncTimer) {
      window.clearTimeout(layoutSyncTimer);
    }
    layoutSyncTimer = window.setTimeout(() => {
      layoutSyncTimer = null;
      void syncNotationAndOverlayLayout();
    }, 220);
  }

  function clampTick(value) {
    const parsed = Number(value);
    const maxTick = Math.max(0, Number(parsedData?.totalTicks || 0));
    if (!Number.isFinite(parsed)) {
      return 0;
    }
    return Math.max(0, Math.min(maxTick, parsed));
  }

  function findPlaybackStartTickForMeasure(sourceMeasureIndex) {
    const sourceIndex = Number(sourceMeasureIndex);
    if (!Number.isFinite(sourceIndex)) {
      return 0;
    }
    const hit = playbackMeasures.find((measure) => measure.sourceMeasureIndex === sourceIndex);
    return clampTick(hit?.startTick || 0);
  }

  function getCurrentPlaybackTick() {
    if (isPaused) {
      return clampTick(pausedAtTick);
    }
    if (!controller?.isPlaying) {
      return clampTick(lastActiveTick || currentStartTick || 0);
    }
    const elapsedMs = Math.max(0, performance.now() - (controller.playbackStartMs || performance.now()));
    const elapsedSec = elapsedMs / 1000;
    const liveTick = currentStartTick + elapsedSec * divisions * (controller.tempo / 60);
    return clampTick(liveTick);
  }

  function emitState(reason = "update", force = false) {
    if (isDisposed) {
      return;
    }
    const now = performance.now();
    if (!force && now - lastStateEmitMs < 90) {
      return;
    }
    lastStateEmitMs = now;
    emitMusicXmlPlaybackState({
      reason,
      blockId,
      title: blockTitle,
      isPlaying: Boolean(controller?.isPlaying),
      isPaused: Boolean(isPaused),
      tempo: Number(controller?.tempo || tempoValue || 92),
      currentTick: getCurrentPlaybackTick(),
      totalTicks: Number(parsedData?.totalTicks || 0),
      hasAudio: true,
    });
  }

  function seekPlaybackFromMeasure(sourceMeasureIndex) {
    const startTick = findPlaybackStartTickForMeasure(sourceMeasureIndex);
    return controller.play({ startTick });
  }

  function hideBarOverlay() {
    overlayRenderer.hideOverlay();
  }

  function showBarOverlayAtTick(activeTick, totalTicks) {
    if (!barOverlayMeta?.overlay || !viewportRef) {
      return;
    }
    lastActiveTick = activeTick;

    if (!totalTicks || !playbackMeasures.length) {
      const fallbackRect = overlayEngine.getOverlayRect(0);
      if (fallbackRect) {
        overlayRenderer.applyOverlay(fallbackRect);
      } else {
        hideBarOverlay();
      }
      return;
    }

    const current = playbackMeasures.find(
      (measure) => activeTick >= measure.startTick && activeTick < measure.endTick,
    );
    const fallbackMeasure = activeTick <= 0
      ? playbackMeasures[0] || null
      : playbackMeasures[playbackMeasures.length - 1] || null;
    const activeMeasure = current || fallbackMeasure;
    if (!activeMeasure) {
      const fallbackRect = overlayEngine.getOverlayRect(0);
      if (fallbackRect) {
        overlayRenderer.applyOverlay(fallbackRect);
      } else {
        hideBarOverlay();
      }
      return;
    }

    const overlayRect = overlayEngine.getOverlayRect(activeMeasure.sourceMeasureIndex);
    if (overlayRect) {
      overlayRenderer.applyOverlay(overlayRect);
    } else {
      hideBarOverlay();
    }
  }

  function resetOsmdCursor() {
    if (!osmdCursor) {
      return;
    }
    try {
      osmdCursor.reset?.();
      osmdCursor.update?.();
      osmdCursor.hide?.();
    } catch {
      // Ignore cursor API errors and keep playback running.
    }
  }

  function showOsmdCursorAtStart() {
    if (!osmdCursor) {
      return;
    }
    try {
      osmdCursor.reset?.();
      osmdCursor.show?.();
      osmdCursor.update?.();
      if (osmdCursor.cursorElement) {
        osmdCursor.cursorElement.classList?.add("musicxml-runtime__osmd-cursor");
        osmdCursor.cursorElement.style.display = "block";
        osmdCursor.cursorElement.style.opacity = "1";
      }
    } catch {
      // Ignore cursor API errors and keep playback running.
    }
  }

  function alignOsmdCursorToTick(startTick) {
    if (!osmdCursor) {
      return [];
    }
    const boundaryTicks = [...new Set(playbackEvents.map((event) => Number(event.onsetTicks) || 0))]
      .filter((tick) => Number.isFinite(tick))
      .sort((a, b) => a - b);
    try {
      osmdCursor.reset?.();
      osmdCursor.show?.();
      osmdCursor.update?.();
      for (let index = 0; index < boundaryTicks.length; index += 1) {
        if (boundaryTicks[index] >= startTick) {
          break;
        }
        osmdCursor.next?.();
        osmdCursor.update?.();
      }
      if (osmdCursor.cursorElement) {
        osmdCursor.cursorElement.classList?.add("musicxml-runtime__osmd-cursor");
        osmdCursor.cursorElement.style.display = "block";
        osmdCursor.cursorElement.style.opacity = "1";
      }
    } catch {
      // Keep playback running even if cursor stepping fails.
    }
    return boundaryTicks;
  }

  function resolveContentPoint(event) {
    if (!viewportRef) {
      return null;
    }
    const viewportRect = viewportRef.getBoundingClientRect();
    return {
      x: event.clientX - viewportRect.left + viewportRef.scrollLeft,
      y: event.clientY - viewportRect.top + viewportRef.scrollTop,
    };
  }

  function isTapLike(pointerStart, pointerEnd) {
    if (!pointerStart || !pointerEnd) {
      return false;
    }
    const dx = pointerEnd.clientX - pointerStart.clientX;
    const dy = pointerEnd.clientY - pointerStart.clientY;
    return Math.hypot(dx, dy) <= 14;
  }

  const controller = {
    isPlaying: false,
    tempo: Number(tempoValue || 92),
    totalTicks: Number(parsedData?.totalTicks || 0),
    animationFrame: 0,
    playbackStartMs: 0,
    totalDurationSec: 0,
    osmdStepIndex: 0,
    osmdBoundariesSec: [],
    resizeHandler: null,
    scrollHandler: null,
    pointerDownHandler: null,
    pointerUpHandler: null,
    doubleClickHandler: null,
    stop() {
      Tone.Transport.stop();
      Tone.Transport.cancel();
      this.isPlaying = false;
      isPaused = false;
      pausedAtTick = 0;
      currentStartTick = 0;
      if (this.animationFrame) {
        cancelAnimationFrame(this.animationFrame);
        this.animationFrame = 0;
      }
      this.osmdStepIndex = 0;
      this.osmdBoundariesSec = [];
      this.playbackStartMs = 0;
      this.totalDurationSec = 0;
      resetOsmdCursor();
      hideBarOverlay();
      emitState("stopped", true);
    },
    tickCursor() {
      if (!this.isPlaying || !this.totalDurationSec) {
        return;
      }
      const elapsedMs = performance.now() - this.playbackStartMs;
      const elapsedSec = elapsedMs / 1000;
      const elapsedTick = currentStartTick + elapsedSec * divisions * (this.tempo / 60);
      pausedAtTick = clampTick(elapsedTick);
      showBarOverlayAtTick(elapsedTick, parsedData?.totalTicks || 0);

      if (osmdCursor && this.osmdBoundariesSec.length) {
        while (this.osmdStepIndex < this.osmdBoundariesSec.length && elapsedSec >= this.osmdBoundariesSec[this.osmdStepIndex]) {
          try {
            osmdCursor.next?.();
            osmdCursor.update?.();
          } catch {
            break;
          }
          this.osmdStepIndex += 1;
        }
      }
      emitState("progress");
      this.animationFrame = requestAnimationFrame(() => this.tickCursor());
    },
    async play(config = {}) {
      if (activeBlockId && activeBlockId !== blockId) {
        const activeController = controllers.get(activeBlockId);
        activeController?.stop();
      }
      setActiveBlockId(blockId);
      Tone.Transport.stop();
      Tone.Transport.cancel();
      if (this.animationFrame) {
        cancelAnimationFrame(this.animationFrame);
        this.animationFrame = 0;
      }
      await Tone.start();

      const requestedStartTick = clampTick(config?.startTick ?? (isPaused ? pausedAtTick : 0));
      currentStartTick = requestedStartTick;
      pausedAtTick = requestedStartTick;
      isPaused = false;
      const quarterSec = 60 / this.tempo;
      let playbackEndTick = requestedStartTick;
      this.osmdBoundariesSec = [];
      this.osmdStepIndex = 0;
      const boundaryTicks = alignOsmdCursorToTick(requestedStartTick);
      const cursorFutureTicks = boundaryTicks.filter((tick) => tick > requestedStartTick);
      this.osmdBoundariesSec = cursorFutureTicks.map((tick) => (tick - requestedStartTick) / divisions * quarterSec);
      playbackEvents.forEach((event) => {
        if ((event.onsetTicks || 0) < requestedStartTick) {
          return;
        }
        const onsetSec = ((event.onsetTicks - requestedStartTick) / divisions) * quarterSec;
        const velocity = typeof event.velocity === "number" ? event.velocity : 0.85;
        if (Array.isArray(event.notes) && event.notes.length) {
          event.notes.forEach((note) => {
            const durationSec = (note.durationTicks / divisions) * quarterSec;
            Tone.Transport.schedule((time) => {
              sampler.triggerAttackRelease(note.pitch, durationSec, time, velocity);
            }, onsetSec);
            playbackEndTick = Math.max(playbackEndTick, event.onsetTicks + note.durationTicks);
          });
        }
      });

      this.totalDurationSec = Math.max(0, (playbackEndTick - requestedStartTick) / divisions * quarterSec);
      Tone.Transport.schedule(() => {
        this.isPlaying = false;
        isPaused = false;
        pausedAtTick = 0;
        currentStartTick = 0;
        if (this.animationFrame) {
          cancelAnimationFrame(this.animationFrame);
          this.animationFrame = 0;
        }
        resetOsmdCursor();
        hideBarOverlay();
        emitState("ended", true);
      }, this.totalDurationSec + 0.02);

      this.playbackStartMs = performance.now() + 30;
      showBarOverlayAtTick(requestedStartTick, parsedData?.totalTicks || 0);
      this.animationFrame = requestAnimationFrame(() => this.tickCursor());
      Tone.Transport.start("+0.03");
      this.isPlaying = true;
      emitState("playing", true);
    },
    pauseResume() {
      if (this.isPlaying) {
        pausedAtTick = getCurrentPlaybackTick();
        this.isPlaying = false;
        isPaused = true;
        if (this.animationFrame) {
          cancelAnimationFrame(this.animationFrame);
          this.animationFrame = 0;
        }
        Tone.Transport.stop();
        Tone.Transport.cancel();
        showBarOverlayAtTick(pausedAtTick, parsedData?.totalTicks || 0);
        emitState("paused", true);
        return;
      }
      if (isPaused) {
        void this.play({ startTick: pausedAtTick });
      }
    },
    setTempo(nextTempo) {
      this.tempo = Number(nextTempo || 92);
      const resumeTick = getCurrentPlaybackTick();
      if (this.isPlaying || isPaused) {
        void this.play({ startTick: resumeTick });
      } else {
        emitState("tempo", true);
      }
    },
    seekToRatio(ratio) {
      const total = parsedData?.totalTicks || 0;
      if (!total) {
        return;
      }
      const clamped = Math.max(0, Math.min(1, Number(ratio) || 0));
      const tick = clampTick(Math.round(clamped * total));
      if (this.isPlaying) {
        void this.play({ startTick: tick });
        return;
      }
      pausedAtTick = tick;
      isPaused = true;
      showBarOverlayAtTick(tick, total);
      emitState("seek", true);
    },
    dispose() {
      isDisposed = true;
      layoutSyncQueued = false;
      layoutSyncInFlight = false;
      if (layoutSyncTimer) {
        window.clearTimeout(layoutSyncTimer);
        layoutSyncTimer = null;
      }
      if (this.resizeHandler) {
        window.removeEventListener("resize", this.resizeHandler);
        this.resizeHandler = null;
      }
      if (this.scrollHandler && viewportRef) {
        viewportRef.removeEventListener("scroll", this.scrollHandler);
        this.scrollHandler = null;
      }
      if (this.doubleClickHandler && viewportRef) {
        viewportRef.removeEventListener("dblclick", this.doubleClickHandler);
        this.doubleClickHandler = null;
      }
      if (this.pointerDownHandler && viewportRef) {
        viewportRef.removeEventListener("pointerdown", this.pointerDownHandler);
        this.pointerDownHandler = null;
      }
      if (this.pointerUpHandler && viewportRef) {
        viewportRef.removeEventListener("pointerup", this.pointerUpHandler);
        this.pointerUpHandler = null;
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      }
      overlayEngine.invalidate();
    },
  };

  controller.resizeHandler = () => {
    scheduleLayoutSync();
  };
  window.addEventListener("resize", controller.resizeHandler);
  controller.scrollHandler = () => {
    // Scroll only changes viewport offsets, not measure geometry.
    if (controller.isPlaying || isPaused) {
      showBarOverlayAtTick(lastActiveTick, parsedData?.totalTicks || 0);
    }
  };
  viewportRef?.addEventListener("scroll", controller.scrollHandler);
  controller.doubleClickHandler = (event) => {
    if (!viewportRef) {
      return;
    }
    const point = resolveContentPoint(event);
    const measureIndex = overlayEngine.findMeasureIndexAtContentPoint(point?.x, point?.y);
    if (!Number.isFinite(measureIndex)) {
      return;
    }
    event.preventDefault();
    void seekPlaybackFromMeasure(measureIndex);
  };
  controller.pointerDownHandler = (event) => {
    if (event.pointerType === "touch" || event.pointerType === "pen") {
      pointerDownEvent = {
        clientX: event.clientX,
        clientY: event.clientY,
        pointerType: event.pointerType,
        stamp: Date.now(),
      };
    }
  };
  controller.pointerUpHandler = (event) => {
    if (!pointerDownEvent || !isTapLike(pointerDownEvent, event)) {
      pointerDownEvent = null;
      return;
    }
    const now = Date.now();
    if (
      lastTouchTap
      && now - lastTouchTap.stamp <= 360
      && lastTouchTap.pointerType === pointerDownEvent.pointerType
      && Math.hypot(event.clientX - lastTouchTap.clientX, event.clientY - lastTouchTap.clientY) <= 22
    ) {
      const point = resolveContentPoint(event);
      const measureIndex = overlayEngine.findMeasureIndexAtContentPoint(point?.x, point?.y);
      if (Number.isFinite(measureIndex)) {
        event.preventDefault();
        void seekPlaybackFromMeasure(measureIndex);
      }
      lastTouchTap = null;
    } else {
      lastTouchTap = {
        clientX: event.clientX,
        clientY: event.clientY,
        pointerType: pointerDownEvent.pointerType,
        stamp: now,
      };
    }
    pointerDownEvent = null;
  };
  viewportRef?.addEventListener("dblclick", controller.doubleClickHandler);
  viewportRef?.addEventListener("pointerdown", controller.pointerDownHandler);
  viewportRef?.addEventListener("pointerup", controller.pointerUpHandler);
  lastObservedSizeKey = getViewportSizeKey();
  if (typeof ResizeObserver !== "undefined" && viewportRef) {
    resizeObserver = new ResizeObserver(() => {
      const nextSizeKey = getViewportSizeKey();
      if (nextSizeKey === lastObservedSizeKey) {
        return;
      }
      lastObservedSizeKey = nextSizeKey;
      scheduleLayoutSync();
    });
    resizeObserver.observe(viewportRef);
    if (barOverlayMeta?.mask) {
      resizeObserver.observe(barOverlayMeta.mask);
    }
  }
  await syncNotationAndOverlayLayout();
  emitState("ready", true);

  return controller;
}

function setEngineStatus(section, message) {
  const statusNode = section.querySelector("[data-musicxml-status='engine']");
  if (statusNode) {
    statusNode.textContent = message;
  }
}

function setInfoStatus(section, message, isError = false) {
  const noteNode = section.querySelector("[data-musicxml-status='note']");
  if (noteNode) {
    noteNode.textContent = message;
    noteNode.classList.toggle("state-card--error", isError);
  }
}

function setControlsEnabled(section, enabled) {
  const playButton = section.querySelector("[data-musicxml-runtime='play']");
  const stopButton = section.querySelector("[data-musicxml-runtime='stop']");
  const pauseResumeButton = section.querySelector("[data-musicxml-runtime='pauseResume']");
  const tempoInput = section.querySelector("[data-musicxml-runtime='tempo']");
  const volumeInput = section.querySelector("[data-musicxml-runtime='volume']");
  if (playButton) {
    playButton.disabled = !enabled;
  }
  if (stopButton) {
    stopButton.disabled = !enabled;
  }
  if (pauseResumeButton) {
    pauseResumeButton.disabled = !enabled;
  }
  if (tempoInput) {
    tempoInput.disabled = !enabled;
  }
  if (volumeInput) {
    volumeInput.disabled = !enabled;
  }
}

function bindMusicXmlVolumeControl(section) {
  const volumeInput = section.querySelector("[data-musicxml-runtime='volume']");
  const volumeValue = section.querySelector("[data-musicxml-runtime='volumeValue']");
  if (!volumeInput) {
    return;
  }

  const applyVolume = (rawPercent) => {
    const percent = Math.max(0, Math.min(100, Math.round(Number(rawPercent))));
    volumeInput.value = String(percent);
    if (volumeValue) {
      volumeValue.textContent = `${percent}%`;
    }
    void setMusicXmlMasterVolume(percent / 100);
    musicXmlVolumeUiSync?.(percent, "inline");
  };

  if (!volumeInput.dataset.musicxmlVolumeBound) {
    volumeInput.dataset.musicxmlVolumeBound = "true";
    volumeInput.addEventListener("input", () => {
      applyVolume(volumeInput.value);
    });
  }

  applyVolume(volumeInput.value || MUSICXML_DEFAULT_VOLUME_PERCENT);
}

export async function initializeMusicXmlRuntime(root = document) {
  const initGeneration = musicXmlInitGeneration;
  const blocks = [...root.querySelectorAll("[data-musicxml-block='true']")];

  for (let index = 0; index < blocks.length; index += 1) {
    if (!isMusicXmlInitGenerationActive(initGeneration)) {
      return;
    }

    const section = blocks[index];
    const blockId = section.id || `musicxml-block-${index + 1}`;
    const existingController = controllers.get(blockId);
    if (existingController) {
      existingController.stop?.();
      existingController.dispose?.();
      controllers.delete(blockId);
      if (activeBlockId === blockId) {
        setActiveBlockId(null);
      }
    }
    const filePath = section.dataset.musicxmlFile;
    const viewport = section.querySelector("[data-musicxml-runtime='viewport']");
    const playButton = section.querySelector("[data-musicxml-runtime='play']");
    const stopButton = section.querySelector("[data-musicxml-runtime='stop']");
    const pauseResumeButton = section.querySelector("[data-musicxml-runtime='pauseResume']");
    const tempoInput = section.querySelector("[data-musicxml-runtime='tempo']");
    const tempoValue = section.querySelector("[data-musicxml-runtime='tempoValue']");
    const fallbackFigure = section.querySelector("[data-musicxml-runtime='fallback']");

    if (!filePath || !viewport || !playButton || !stopButton || !pauseResumeButton || !tempoInput || !tempoValue) {
      setEngineStatus(section, "MusicXML runtime: invalid block configuration.");
      setInfoStatus(section, "Missing required runtime configuration fields.", true);
      continue;
    }

    try {
      const xmlResponse = await fetch(filePath);
      if (!isMusicXmlInitGenerationActive(initGeneration)) {
        return;
      }
      if (!xmlResponse.ok) {
        throw new Error(`Failed to fetch score (${xmlResponse.status}).`);
      }
      const xmlText = await xmlResponse.text();
      if (!isMusicXmlInitGenerationActive(initGeneration)) {
        return;
      }
      const parsedData = parseMusicXmlEvents(xmlText);
      parsedData.rnaEvents = parseTonelabRnaEvents(xmlText);
      const scoreTempo = parsePositiveBpm(parsedData?.defaultTempoBpm);
      const resolvedTempo = scoreTempo
        ? applyMusicXmlTempoUi(section, scoreTempo)
        : clampMusicXmlTempoBpm(tempoInput.value);
      const usedEngine = "osmd";
      const rendererMeta = await renderWithOsmd(viewport, xmlText);
      if (!isMusicXmlInitGenerationActive(initGeneration)) {
        return;
      }
      const rnaGeometryEngine = createRnaGeometryEngine(viewport, parsedData);
      rendererMeta.rnaGeometryEngine = rnaGeometryEngine;

      const isLargeScore =
        (parsedData?.meta?.measureCount || 0) >= 14 || (parsedData?.meta?.noteCount || 0) >= 180;
      viewport.classList.toggle("musicxml-runtime__viewport--large", isLargeScore);
      renderRomanNumerals(viewport, parsedData?.romanEvents, parsedData?.totalTicks);
      const initialRnaRenderedCount = refreshRnaOverlayLayout({
        viewport,
        parsedData,
        rnaGeometryEngine,
      });
      if (initialRnaRenderedCount === 0 && parsedData?.rnaEvents?.length) {
        scheduleRnaOverlayRetry({
          viewport,
          parsedData,
          rnaGeometryEngine,
          isActive: () => isMusicXmlInitGenerationActive(initGeneration) && viewport.isConnected,
        });
      }

      if (fallbackFigure) {
        fallbackFigure.hidden = true;
      }
      setEngineStatus(section, `Runtime renderer: ${usedEngine} | audio: tone-sampler | status: test`);
      setInfoStatus(section, "MusicXML rendered with OSMD runtime.");

      try {
        const scoreTitle = section.querySelector(".block-title")?.textContent?.trim() || "MusicXML score";
        const controller = await createPlaybackController(
          blockId,
          parsedData,
          resolvedTempo,
          rendererMeta,
          { title: scoreTitle },
        );
        if (!isMusicXmlInitGenerationActive(initGeneration)) {
          controller.dispose?.();
          return;
        }
        controllers.set(blockId, controller);
        setControlsEnabled(section, true);
        bindMusicXmlVolumeControl(section);
        pauseResumeButton.textContent = "Pause";

        playButton.onclick = async () => {
          await controller.play({ startTick: 0 });
        };
        stopButton.onclick = () => {
          controller.stop();
        };
        pauseResumeButton.onclick = () => {
          controller.pauseResume();
        };
        tempoInput.oninput = () => {
          tempoValue.textContent = `${tempoInput.value} BPM`;
          controller.setTempo(tempoInput.value);
        };
      } catch (playbackError) {
        if (isMusicXmlInitGenerationActive(initGeneration)) {
          refreshRnaOverlayLayout({
            viewport,
            parsedData,
            rnaGeometryEngine: rendererMeta.rnaGeometryEngine,
          });
          scheduleRnaOverlayRetry({
            viewport,
            parsedData,
            rnaGeometryEngine: rendererMeta.rnaGeometryEngine,
            isActive: () => isMusicXmlInitGenerationActive(initGeneration) && viewport.isConnected,
          });
        }
        setControlsEnabled(section, false);
        setEngineStatus(section, `Runtime renderer: ${usedEngine} | audio: unavailable | status: partial`);
        setInfoStatus(
          section,
          `Score rendered, but playback is unavailable. ${
            playbackError instanceof Error ? playbackError.message : "Unknown audio error."
          }`,
          true,
        );
      }
    } catch (error) {
      if (!isMusicXmlInitGenerationActive(initGeneration) || !section.isConnected) {
        return;
      }
      if (fallbackFigure) {
        fallbackFigure.hidden = false;
      }
      renderRomanNumerals(viewport, [], 0);
      renderTonelabRnaOverlay({
        viewport,
        rnaEvents: [],
        measureLayout: [],
        getMeasureRect: () => null,
      });
      setControlsEnabled(section, false);
      viewport.textContent = "Score rendering failed for this file.";
      setEngineStatus(section, "Runtime renderer: failed | audio: tone-sampler | status: error");
      setInfoStatus(
        section,
        `MusicXML failed to load. ${error instanceof Error ? error.message : "Unknown error."}`,
        true,
      );
    }
  }
}


export async function setMusicXmlMasterVolume(normalized) {
  const Tone = await loadTone();
  const clamped = Math.max(0, Math.min(1, Number(normalized) || 0));
  if (clamped <= 0) {
    Tone.getDestination().volume.value = -Infinity;
    return;
  }
  Tone.getDestination().volume.value = 20 * Math.log10(clamped);
}

export function getActiveMusicXmlController() {
  if (!activeBlockId) {
    return null;
  }
  return controllers.get(activeBlockId) || null;
}

export function getPrimaryMusicXmlController() {
  return getActiveMusicXmlController() || controllers.values().next().value || null;
}

export function syncMusicXmlLayoutsIn(root = document) {
  const blocks = [...root.querySelectorAll?.("[data-musicxml-block='true']") || []];
  blocks.forEach((section) => {
    const blockId = section.id || "";
    if (!blockId) {
      return;
    }
    const controller = controllers.get(blockId);
    controller?.resizeHandler?.();
  });
}

export function stopAllMusicXmlPlayback() {
  bumpMusicXmlInitGeneration();
  controllers.forEach((controller) => {
    controller.stop();
    controller.dispose?.();
  });
  controllers.clear();
  setActiveBlockId(null);
  emitMusicXmlPlaybackState({
    reason: "all-stopped",
    blockId: null,
    title: "",
    isPlaying: false,
    isPaused: false,
    tempo: 0,
    currentTick: 0,
    totalTicks: 0,
    hasAudio: false,
  });
}
