function applyOverlayRect(overlayMeta, measureBox) {
  if (!overlayMeta?.overlay || !measureBox) {
    return;
  }
  const viewport = overlayMeta.viewport;
  const maskRect = overlayMeta.mask?.getBoundingClientRect();
  const viewportRect = viewport?.getBoundingClientRect();
  const viewportOffsetLeft = maskRect && viewportRect ? viewportRect.left - maskRect.left : 0;
  const viewportOffsetTop = maskRect && viewportRect ? viewportRect.top - maskRect.top : 0;
  const scrollLeft = viewport?.scrollLeft || 0;
  const scrollTop = viewport?.scrollTop || 0;
  const viewportScaleRaw = Number(viewport?.dataset?.musicxmlViewportScale || "1");
  const viewportOffsetYRaw = Number(viewport?.dataset?.musicxmlViewportOffsetY || "0");
  const viewportScale = Number.isFinite(viewportScaleRaw) && viewportScaleRaw > 0
    ? viewportScaleRaw
    : 1;
  const viewportOffsetY = Number.isFinite(viewportOffsetYRaw) ? viewportOffsetYRaw : 0;
  const minOverlayWidth = Math.max(2, 6 * viewportScale);
  const minOverlayHeight = Math.max(8, 12 * viewportScale);
  overlayMeta.overlay.style.display = "block";
  overlayMeta.overlay.style.opacity = "1";
  overlayMeta.overlay.style.setProperty("--musicxml-stage-offset-y", `${Math.round(viewportOffsetY * 100) / 100}px`);
  overlayMeta.overlay.style.top = `${Math.round((viewportOffsetTop + measureBox.top - scrollTop) * 10) / 10}px`;
  overlayMeta.overlay.style.left = `${Math.round((viewportOffsetLeft + measureBox.left - scrollLeft) * 10) / 10}px`;
  overlayMeta.overlay.style.width = `${Math.round(Math.max(minOverlayWidth, measureBox.width) * 10) / 10}px`;
  overlayMeta.overlay.style.height = `${Math.round(Math.max(minOverlayHeight, measureBox.height) * 10) / 10}px`;
}

function hideOverlayRect(overlayMeta) {
  if (!overlayMeta?.overlay) {
    return;
  }
  overlayMeta.overlay.style.display = "none";
  overlayMeta.overlay.style.opacity = "0";
  overlayMeta.overlay.style.left = "0px";
  overlayMeta.overlay.style.top = "0px";
  overlayMeta.overlay.style.width = "0px";
  overlayMeta.overlay.style.height = "0px";
}

export function createOverlayRenderer(overlayMeta) {
  return {
    applyOverlay(rect) {
      applyOverlayRect(overlayMeta, rect);
    },
    hideOverlay() {
      hideOverlayRect(overlayMeta);
    },
    syncOverlayPosition(rect) {
      applyOverlayRect(overlayMeta, rect);
    },
  };
}
