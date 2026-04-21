import type { NewScoreDraft } from '../types/newScoreWizard'
import { cloneNewScoreDraft } from '../types/newScoreWizard'

/** Last wizard completion; used when the score model can consume full setup. */
export let lastCompletedNewScoreDraft: NewScoreDraft | null = null

export function setLastCompletedNewScoreDraft(draft: NewScoreDraft): void {
  lastCompletedNewScoreDraft = cloneNewScoreDraft(draft)
}
