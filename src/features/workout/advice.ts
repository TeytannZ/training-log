// What the line under the weight says, and its colour. Red is only a warning, it never blocks.
import { bigJump, hasWeight, oneStepUp } from '../../domain/weight'
import type { Exercise, GoalReason, Grams, Item } from '../../domain/types'

export type Relation = Exclude<GoalReason, 'felt'> | 'feltUp' | 'feltDown' | 'feltRight' | 'lightest' | 'lighter' | 'littleMore' | 'jump' | 'jumpNew' | 'noWeight'
export interface Advice { is: Relation; tone: 'good' | 'plain' | 'careful'; step: Grams }

/** known: their weight for this exercise is not being searched for any more */
export const relation = (e: Exercise, item: Item, known: boolean): Advice => {
  const { weight, goal } = item
  if (!hasWeight(e)) return { is: 'noWeight', tone: 'plain', step: 0 }
  if (bigJump(e, goal.weight, weight)) return { is: known ? 'jump' : 'jumpNew', tone: 'careful', step: oneStepUp(e, goal.weight) }
  if (weight !== goal.weight) {
    const more = weight > goal.weight === (e.kind !== 'assisted')
    return { is: more ? 'littleMore' : 'lighter', tone: more ? 'good' : 'plain', step: e.step }
  }
  if (goal.why !== 'felt') return { is: goal.why, tone: 'good', step: e.step }
  const last = item.log.at(-1)
  const by = weight - (last?.weight ?? weight)
  const is = by === 0 ? (last?.feel === 'right' ? 'feltRight' : weight === e.min ? 'lightest' : 'feltRight') : by > 0 === (e.kind !== 'assisted') ? 'feltUp' : 'feltDown'
  return { is, tone: 'good', step: e.step }
}
