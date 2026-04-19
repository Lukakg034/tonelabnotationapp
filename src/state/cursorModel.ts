import { INITIAL_CURSOR } from '../constants/defaults'
import type { Cursor } from '../types/musicTypes'

export function initialCursor(): Cursor {
  return { ...INITIAL_CURSOR }
}
