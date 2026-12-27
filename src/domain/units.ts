// Kilos and pounds. Everything is kept in whole grams. Only what a person reads and types has a unit.
import type { Grams, Unit } from './types'

/** The international pound. Exact by definition (1959) */
export const POUND = 453.59237
const one = (u: Unit): number => (u === 'lb' ? POUND : 1000)

/** Nothing in a gym is finer than a quarter, so 60 kilos read in pounds is 132.25 and not 132.277 */
export const shown = (g: Grams, u: Unit): number => Math.round((g / one(u)) * 4) / 4
export const toGrams = (n: number, u: Unit): Grams => Math.round((Math.round(n * 4) / 4) * one(u))
/** The exact weight of the quarter that is nearest */
export const tidy = (g: Grams, u: Unit): Grams => toGrams(g / one(u), u)
