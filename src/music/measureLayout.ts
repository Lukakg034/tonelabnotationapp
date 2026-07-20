import type { Staff } from '../types/musicTypes'
import { MEASURE_WIDTH, STAVE_X_START, STAFF_VERTICAL_GAP } from './staffGrid'
import { measureRowCol, staveConstructorY } from './scoreSystemLayout'

export type MeasureCellLayerPx = {
  left: number
  top: number
  width: number
  height: number
}

/**
 * Hit target for one measure: spans all staves in that measure row (system height).
 */
export function measureCellInLayerPx(
  measureIndex: number,
  svg: SVGSVGElement,
  layerEl: HTMLElement,
  staves: Staff[],
): MeasureCellLayerPx | null {
  if (staves.length === 0) return null

  const vb = svg.viewBox?.baseVal
  const W =
    vb && vb.width > 0 ? vb.width : svg.width.baseVal.value
  const H =
    vb && vb.height > 0 ? vb.height : svg.height.baseVal.value

  if (!Number.isFinite(W) || W <= 0 || !Number.isFinite(H) || H <= 0) return null

  const svgRect = svg.getBoundingClientRect()
  const layerRect = layerEl.getBoundingClientRect()
  if (svgRect.width <= 0 || svgRect.height <= 0) return null

  const scaleX = svgRect.width / W
  const scaleY = svgRect.height / H

  const { row, col } = measureRowCol(measureIndex)
  const leftU = STAVE_X_START + col * MEASURE_WIDTH
  const ys = staves.map((_, si) => staveConstructorY(si, row, staves))
  const topU = Math.min(...ys)
  const bottomU = Math.max(...ys) + STAFF_VERTICAL_GAP

  const left = svgRect.left - layerRect.left + leftU * scaleX
  const width = MEASURE_WIDTH * scaleX
  const top = svgRect.top - layerRect.top + topU * scaleY
  const height = (bottomU - topU) * scaleY

  return { left, top, width, height }
}
