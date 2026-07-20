const MEASURE_FRAGMENT_SELECTOR = "g.vf-measure, g[class*='vf-measure'], .vf-measure";

function getViewportTransformState(viewport) {
  const rawScale = Number(viewport?.dataset?.musicxmlViewportScale || "1");
  const rawOffsetY = Number(viewport?.dataset?.musicxmlViewportOffsetY || "0");
  const scale = Number.isFinite(rawScale) && rawScale > 0 ? rawScale : 1;
  const offsetY = Number.isFinite(rawOffsetY) ? rawOffsetY : 0;
  return {
    geometryScale: 1 / scale,
    offsetY: Math.abs(offsetY),
  };
}

function getElementContentBox(viewport, element) {
  if (!viewport || !element) {
    return null;
  }
  const viewportRect = viewport.getBoundingClientRect();
  const rect = element.getBoundingClientRect();
  if (!rect.width || !rect.height) {
    return null;
  }
  return {
    left: rect.left - viewportRect.left + viewport.scrollLeft,
    top: rect.top - viewportRect.top + viewport.scrollTop,
    right: rect.right - viewportRect.left + viewport.scrollLeft,
    bottom: rect.bottom - viewportRect.top + viewport.scrollTop,
    width: rect.width,
    height: rect.height,
  };
}

function isFiniteRect(rect) {
  return (
    rect &&
    [rect.left, rect.top, rect.right, rect.bottom, rect.width, rect.height].every(Number.isFinite)
  );
}

function unionRect(existing, incoming) {
  if (!isFiniteRect(incoming)) {
    return existing || null;
  }
  if (!existing) {
    return { ...incoming };
  }
  const left = Math.min(existing.left, incoming.left);
  const top = Math.min(existing.top, incoming.top);
  const right = Math.max(existing.right, incoming.right);
  const bottom = Math.max(existing.bottom, incoming.bottom);
  return {
    left,
    top,
    right,
    bottom,
    width: right - left,
    height: bottom - top,
  };
}

function parseMeasureIndexFromNode(node) {
  if (!(node instanceof Element)) {
    return null;
  }
  const directAttrs = [
    "data-measure-index",
    "data-measureindex",
    "data-measure",
    "measure-index",
    "measureindex",
  ];
  for (let index = 0; index < directAttrs.length; index += 1) {
    const raw = node.getAttribute(directAttrs[index]);
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed >= 0) {
      return Math.floor(parsed);
    }
  }

  const tokenSources = [node.getAttribute("id"), node.getAttribute("class")];
  for (let sourceIndex = 0; sourceIndex < tokenSources.length; sourceIndex += 1) {
    const source = tokenSources[sourceIndex] || "";
    const match = source.match(/(?:^|[^a-z])measure[_:-]?(\d+)(?:[^0-9]|$)/i)
      || source.match(/(?:^|[^a-z])vf-measure[_:-]?(\d+)(?:[^0-9]|$)/i)
      || source.match(/(?:^|[^a-z])osmd-measure[_:-]?(\d+)(?:[^0-9]|$)/i);
    if (match) {
      const parsed = Number(match[1]);
      if (Number.isFinite(parsed) && parsed >= 0) {
        return Math.floor(parsed);
      }
    }
  }

  return null;
}

function findParsedMeasureIndexByNumber(parsedData, measureNumber) {
  const parsedNumber = Number(measureNumber);
  if (!Number.isFinite(parsedNumber)) {
    return null;
  }
  const match = parsedData?.measureMap?.find((measure) => measure.number === parsedNumber);
  return Number.isFinite(match?.index) ? match.index : null;
}

function parseOsmdMeasureIndexFromNode(node, parsedData) {
  if (!(node instanceof Element)) {
    return null;
  }
  const maxMeasures = parsedData?.measureMap?.length || 0;
  const nodeChain = [node];
  let current = node.parentElement;
  while (current && nodeChain.length < 12) {
    nodeChain.push(current);
    current = current.parentElement;
  }

  for (let index = 0; index < nodeChain.length; index += 1) {
    const candidate = nodeChain[index];
    const directIndex = parseMeasureIndexFromNode(candidate);
    if (Number.isFinite(directIndex) && directIndex >= 0 && directIndex < maxMeasures) {
      return directIndex;
    }
  }

  for (let index = 0; index < nodeChain.length; index += 1) {
    const rawId = (nodeChain[index].getAttribute?.("id") || "").trim();
    if (/^\d+$/.test(rawId)) {
      const byMeasureNumber = findParsedMeasureIndexByNumber(parsedData, Number(rawId));
      if (Number.isFinite(byMeasureNumber)) {
        return byMeasureNumber;
      }
      const fallbackIndex = Number(rawId) - 1;
      if (Number.isFinite(fallbackIndex) && fallbackIndex >= 0 && fallbackIndex < maxMeasures) {
        return fallbackIndex;
      }
    }
  }

  return null;
}

function collectSequentialMeasureNodes(viewport, candidateNodes, maxMeasures) {
  if (!viewport || !candidateNodes.length || !maxMeasures) {
    return new Map();
  }
  const entries = candidateNodes
    .map((node) => ({ node, box: getElementContentBox(viewport, node) }))
    .filter((entry) => isFiniteRect(entry.box));
  if (!entries.length) {
    return new Map();
  }

  const { geometryScale } = getViewportTransformState(viewport);
  const rowThreshold = Math.max(180, Math.round((viewport.clientHeight || 0) * 0.28 * geometryScale));
  const rows = [];
  entries
    .sort((a, b) => {
      if (Math.abs(a.box.top - b.box.top) > 1) {
        return a.box.top - b.box.top;
      }
      return a.box.left - b.box.left;
    })
    .forEach((entry) => {
      const row = rows.find((candidate) => Math.abs(candidate.anchorTop - entry.box.top) <= rowThreshold);
      if (row) {
        row.entries.push(entry);
        row.anchorTop = Math.round((row.anchorTop + entry.box.top) / 2);
      } else {
        rows.push({ anchorTop: entry.box.top, entries: [entry] });
      }
    });

  const measureNodes = new Map();
  let nextMeasureIndex = 0;
  rows
    .sort((a, b) => a.anchorTop - b.anchorTop)
    .forEach((row) => {
      row.entries
        .sort((a, b) => a.box.left - b.box.left)
        .forEach((entry) => {
          if (nextMeasureIndex >= maxMeasures) {
            return;
          }
          const currentEntries = measureNodes.get(nextMeasureIndex) || [];
          currentEntries.push(entry.node);
          measureNodes.set(nextMeasureIndex, currentEntries);
          nextMeasureIndex += 1;
        });
    });
  return measureNodes;
}

function collectMeasureNodes(viewport, svg, parsedData) {
  if (!svg) {
    return new Map();
  }
  const maxMeasures = parsedData?.measureMap?.length || 0;
  const candidateNodes = [...svg.querySelectorAll(MEASURE_FRAGMENT_SELECTOR)].filter((node) => node instanceof Element);
  const measureNodes = new Map();
  candidateNodes.forEach((node) => {
    const measureIndex = parseOsmdMeasureIndexFromNode(node, parsedData);
    if (!Number.isFinite(measureIndex) || measureIndex < 0 || measureIndex >= maxMeasures) {
      return;
    }
    const bucket = measureNodes.get(measureIndex) || [];
    bucket.push(node);
    measureNodes.set(measureIndex, bucket);
  });

  // Secondary merge path: OSMD often emits duplicate vf-measure IDs per staff
  // (e.g. treble + bass for piano). Merge those into one measure bucket.
  const { geometryScale, offsetY } = getViewportTransformState(viewport);
  const localSystemTopTolerance = Math.max(120, Math.round((viewport?.clientHeight || 0) * 0.22 * geometryScale));
  const adjustedLocalTolerance = localSystemTopTolerance + offsetY;
  candidateNodes.forEach((node) => {
    const rawId = (node.getAttribute("id") || "").trim();
    if (!/^\d+$/.test(rawId)) {
      return;
    }
    const byMeasureNumber = findParsedMeasureIndexByNumber(parsedData, Number(rawId));
    if (!Number.isFinite(byMeasureNumber) || byMeasureNumber < 0 || byMeasureNumber >= maxMeasures) {
      return;
    }
    const nodeBox = getElementContentBox(viewport, node);
    if (!isFiniteRect(nodeBox)) {
      return;
    }
    const bucket = measureNodes.get(byMeasureNumber) || [];
    if (bucket.length) {
      const tops = bucket
        .map((entryNode) => getElementContentBox(viewport, entryNode)?.top)
        .filter((top) => Number.isFinite(top));
      if (tops.length) {
        const bucketTop = tops.reduce((sum, top) => sum + top, 0) / tops.length;
        if (Math.abs(nodeBox.top - bucketTop) > adjustedLocalTolerance) {
          return;
        }
      }
    }
    if (!bucket.includes(node)) {
      bucket.push(node);
      measureNodes.set(byMeasureNumber, bucket);
    }
  });

  // Avoid sequential fallback in runtime cache build; it can create
  // vertically merged outlier rectangles on complex multi-staff layouts.
  return measureNodes;
}

function buildOverlayCache(viewport, svg, parsedData) {
  const cache = new Map();
  if (!viewport || !svg || !parsedData?.measureMap?.length) {
    return cache;
  }
  const measureNodes = collectMeasureNodes(viewport, svg, parsedData);
  measureNodes.forEach((nodes, measureIndex) => {
    let union = null;
    nodes.forEach((node) => {
      const box = getElementContentBox(viewport, node);
      union = unionRect(union, box);
    });
    if (!isFiniteRect(union)) {
      return;
    }
    cache.set(measureIndex, union);
  });
  return cache;
}

function forceCacheStartToFirstVisualMeasure(cache, viewport) {
  if (!cache?.size) {
    return cache;
  }
  const entries = [...cache.entries()]
    .filter(([, rect]) => isFiniteRect(rect))
    .sort(([, rectA], [, rectB]) => {
      if (Math.abs(rectA.top - rectB.top) > 0.5) {
        return rectA.top - rectB.top;
      }
      return rectA.left - rectB.left;
    });
  const firstVisualRect = entries[0]?.[1];
  if (!firstVisualRect) {
    return cache;
  }

  const originalZero = cache.get(0);
  const widthSamples = entries
    .map(([, rect]) => rect?.width)
    .filter((width) => Number.isFinite(width) && width > 0)
    .sort((a, b) => a - b);
  const heightSamples = entries
    .map(([, rect]) => rect?.height)
    .filter((height) => Number.isFinite(height) && height > 0)
    .sort((a, b) => a - b);
  const medianWidth = widthSamples.length
    ? widthSamples[Math.floor(widthSamples.length / 2)]
    : null;
  const medianHeight = heightSamples.length
    ? heightSamples[Math.floor(heightSamples.length / 2)]
    : null;
  const isOutlierWide = Boolean(
    Number.isFinite(medianWidth)
    && firstVisualRect.width > medianWidth * 1.6,
  );
  const isOutlierTall = Boolean(
    Number.isFinite(medianHeight)
    && firstVisualRect.height > medianHeight * 1.8,
  );
  const viewportWidth = Math.max(0, viewport?.clientWidth || 0);
  const viewportHeight = Math.max(0, viewport?.clientHeight || 0);
  const isTooWideForViewport = viewportWidth > 0 && firstVisualRect.width > viewportWidth * 0.9;
  const isTooTallForViewport = viewportHeight > 0 && firstVisualRect.height > viewportHeight * 0.9;
  if ((isOutlierWide || isOutlierTall || isTooWideForViewport || isTooTallForViewport) && originalZero) {
    return cache;
  }

  cache.set(0, { ...firstVisualRect });
  return cache;
}

function lockFirstMeasureRectFromSvg(cache, viewport, svg) {
  if (!cache?.size || !viewport || !svg) {
    return cache;
  }
  const firstMeasureNodes = [...svg.querySelectorAll("g.vf-measure[id='1']")];
  if (!firstMeasureNodes.length) {
    return cache;
  }
  const boxes = firstMeasureNodes
    .map((node) => getElementContentBox(viewport, node))
    .filter((box) => isFiniteRect(box))
    .sort((a, b) => {
      if (Math.abs(a.top - b.top) > 0.5) {
        return a.top - b.top;
      }
      return a.left - b.left;
    });
  if (!boxes.length) {
    return cache;
  }
  const { geometryScale, offsetY } = getViewportTransformState(viewport);
  const topThreshold = boxes[0].top + Math.max(180, Math.round((viewport.clientHeight || 0) * 0.3 * geometryScale)) + offsetY;
  const firstSystemBoxes = boxes.filter((box) => box.top <= topThreshold);
  let union = null;
  firstSystemBoxes.forEach((box) => {
    union = unionRect(union, box);
  });
  if (!isFiniteRect(union)) {
    return cache;
  }
  const viewportWidth = Math.max(0, viewport.clientWidth || 0);
  const viewportHeight = Math.max(0, viewport.clientHeight || 0);
  const tooWide = viewportWidth > 0 && union.width > viewportWidth * 0.95;
  const tooTall = viewportHeight > 0 && union.height > viewportHeight * 0.95;
  if (tooWide || tooTall) {
    return cache;
  }
  cache.set(0, { ...union });
  return cache;
}

export function createMeasureOverlayEngine({ viewport, parsedData, getSvg, debounceMs = 200 }) {
  const state = {
    cache: new Map(),
    rebuildTimer: null,
  };

  function buildNow() {
    const svg = typeof getSvg === "function" ? getSvg() : viewport?.querySelector("svg");
    const baseCache = buildOverlayCache(viewport, svg, parsedData);
    const adjustedStartCache = forceCacheStartToFirstVisualMeasure(baseCache, viewport);
    state.cache = lockFirstMeasureRectFromSvg(adjustedStartCache, viewport, svg);
    return state.cache;
  }

  function getOverlayRect(measureIndex) {
    const parsed = Number(measureIndex);
    if (Number.isFinite(parsed) && state.cache.has(parsed)) {
      return { ...state.cache.get(parsed) };
    }
    if (!Number.isFinite(parsed)) {
      return null;
    }
    const offsets = [0, -1, 1, -2, 2, -3, 3];
    for (let index = 0; index < offsets.length; index += 1) {
      const candidateIndex = parsed + offsets[index];
      if (state.cache.has(candidateIndex)) {
        return { ...state.cache.get(candidateIndex) };
      }
    }
    return null;
  }

  function findMeasureIndexAtContentPoint(x, y) {
    const pointX = Number(x);
    const pointY = Number(y);
    if (!Number.isFinite(pointX) || !Number.isFinite(pointY) || !state.cache.size) {
      return null;
    }
    let best = null;
    state.cache.forEach((rect, measureIndex) => {
      if (!isFiniteRect(rect)) {
        return;
      }
      const inside = pointX >= rect.left && pointX <= rect.right && pointY >= rect.top && pointY <= rect.bottom;
      if (!inside) {
        return;
      }
      const area = rect.width * rect.height;
      if (!best || area < best.area) {
        best = { measureIndex, area };
      }
    });
    return Number.isFinite(best?.measureIndex) ? best.measureIndex : null;
  }

  function rebuildOnResize() {
    if (state.rebuildTimer) {
      window.clearTimeout(state.rebuildTimer);
    }
    state.rebuildTimer = window.setTimeout(() => {
      state.rebuildTimer = null;
      buildNow();
    }, debounceMs);
  }

  function invalidate() {
    if (state.rebuildTimer) {
      window.clearTimeout(state.rebuildTimer);
      state.rebuildTimer = null;
    }
    state.cache.clear();
  }

  return {
    buildOverlayCache: buildNow,
    getOverlayRect,
    findMeasureIndexAtContentPoint,
    rebuildOnResize,
    invalidate,
  };
}
