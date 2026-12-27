// The next weight after a set. The percentages are our careful choice, not one study: SPEC, section 6.
import type { Exercise, Feel, Grams, Unit } from './types'
import { tidy, toGrams } from './units'

type Weighted = Pick<Exercise, 'kind' | 'min' | 'step' | 'range' | 'unit'>
const unitOf = (e: Pick<Exercise, 'unit'>): Unit => e.unit ?? 'kg'

export const hasWeight = (e: Pick<Exercise, 'kind'>): boolean => e.kind === 'weight' || e.kind === 'assisted'
/** On a machine that helps you, a smaller number is harder */
const harder = (e: Weighted): 1 | -1 => (e.kind === 'assisted' ? -1 : 1)

/** The nearest weight that exists in the gym */
export const snap = (e: Weighted, weight: Grams): Grams =>
  e.step ? Math.max(e.min, tidy(e.min + Math.round((weight - e.min) / e.step) * e.step, unitOf(e))) : Math.max(e.min, weight)

/** A weight from before the unit was changed doesn't exist in this gym, so the nearest one is taken */
export const ours = (e: Weighted, weight: Grams): Grams => (hasWeight(e) && Math.abs(tidy(weight, unitOf(e)) - weight) > 1 ? snap(e, weight) : weight)
/** One tap on + or -. Never lighter than the lightest */
export const plus = (e: Weighted, weight: Grams, steps: number): Grams => Math.max(e.min, tidy(ours(e, weight) + steps * e.step, unitOf(e)))
/** A number typed by hand, in the unit of the exercise */
export const typed = (e: Weighted, n: number): Grams => Math.max(e.min, toGrams(n, unitOf(e)))

/** dir 1 is harder, -1 is easier. Moves by the given part of the weight, but at least by some steps */
const move = (e: Weighted, weight: Grams, dir: 1 | -1, part: number, steps: number): Grams => {
  const sign = dir * harder(e)
  const by = Math.max(weight * part, e.step * steps)
  const near = snap(e, weight + sign * by)
  const least = plus(e, weight, sign * steps)
  return sign > 0 ? Math.max(near, least) : Math.min(near, least)
}

export const easier = (e: Weighted, weight: Grams): Grams => move(e, weight, -1, 0.1, 1)
export const oneStepUp = (e: Weighted, weight: Grams): Grams => move(e, weight, 1, 0, 1)

export const nextAfter = (e: Weighted, weight: Grams, count: number, feel: Feel): Grams => {
  if (!hasWeight(e)) return weight
  if (feel === 'heavy' || count < e.range[0]) return easier(e, weight)
  if (feel === 'light') return move(e, weight, 1, 0.05, 1)
  if (feel === 'veryLight') return move(e, weight, 1, 0.2, 2)
  return weight
}

/** Is this much more than we suggested? Shown in red, never blocked */
export const bigJump = (e: Weighted, suggested: Grams, chosen: Grams): boolean => {
  const more = (chosen - suggested) * harder(e)
  return hasWeight(e) && more > suggested * 0.1 && more >= e.step * 2
}
