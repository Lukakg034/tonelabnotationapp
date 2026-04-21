import { MEASURE_WIDTH, STAVE_X_START } from './staffGrid'

/**
 * Horizontal band for one measure in layer-local CSS pixels, aligned with VexFlow
 * `new Stave(STAVE_X_START + i * MEASURE_WIDTH, y, MEASURE_WIDTH)`.
 */
export function measureBandInLayerPx(
  measureIndex: number,
  svg: SVGSVGElement,
  layerEl: HTMLElement,
): { left: number; width: number } | null {
  const vb = svg.viewBox?.baseVal
  const W =
    vb && vb.width > 0 ? vb.width : svg.width.baseVal.value

  if (!Number.isFinite(W) || W <= 0) return null

  const svgRect = svg.getBoundingClientRect()
  const layerRect = layerEl.getBoundingClientRect()
  if (svgRect.width <= 0) return null

  const scaleX = svgRect.width / W
  const leftU = STAVE_X_START + measureIndex * MEASURE_WIDTH
  const left = svgRect.left - layerRect.left + leftU * scaleX
  const width = MEASURE_WIDTH * scaleX

  return { left, width }
}
