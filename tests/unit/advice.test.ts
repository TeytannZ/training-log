import { expect, test } from 'vitest'
import { EXERCISES } from '../../src/content/exercises'
import { begin } from './make'
import { relation } from '../../src/features/workout/advice'
import { answer, changeWeight, finishSet } from '../../src/domain/session'
import type { Goal, Workout } from '../../src/domain/types'

const KG = 1000
const machine = EXERCISES.chestMachine!
const w0 = (goal: Goal, weight = goal.weight): Workout => {
  const w = begin(['chestMachine'])
  return { ...w, items: [{ ...w.items[0]!, goal, weight }] }
}
const say = (w: Workout, known = true) => relation(machine, w.items[0]!, known)
const same: Goal = { weight: 50 * KG, count: 9, why: 'same' }

test('at the suggested weight it says why it was suggested', () => {
  expect(say(w0(same))).toEqual({ is: 'same', tone: 'good', step: 5 * KG })
  expect(say(w0({ ...same, why: 'first' }), false).is).toBe('first')
})
test('lighter is fine, a small step more is fine, a jump is red and names a better weight', () => {
  expect(say(w0(same, 45 * KG))).toMatchObject({ is: 'lighter', tone: 'plain' })
  expect(say(w0(same, 55 * KG))).toMatchObject({ is: 'littleMore', tone: 'good' })
  expect(say(w0(same, 70 * KG))).toEqual({ is: 'jump', tone: 'careful', step: 55 * KG })
  expect(say(w0({ ...same, why: 'first' }, 70 * KG), false)).toMatchObject({ is: 'jumpNew', tone: 'careful' })
})
test('after the answer it says what changed', () => {
  const lifted = finishSet(changeWeight(w0(same), 50 * KG, 0), EXERCISES, 0)
  expect(say(answer(lifted, EXERCISES, 'light', 0)).is).toBe('feltUp')
  expect(say(answer(lifted, EXERCISES, 'heavy', 0)).is).toBe('feltDown')
  expect(say(answer(lifted, EXERCISES, 'right', 0)).is).toBe('feltRight')
  const lightest = finishSet(changeWeight(w0(same), 5 * KG, 0), EXERCISES, 0)
  expect(say(answer(lightest, EXERCISES, 'heavy', 0)).is).toBe('lightest')
})
test('body weight has no weight to talk about', () => {
  expect(relation(EXERCISES.pushUp!, begin(['pushUp']).items[0]!, false).is).toBe('noWeight')
})
