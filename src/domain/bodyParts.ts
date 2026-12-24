import type { Exercise, Muscle } from './types'

export const PARTS = {
  chest: ['chest', 'upperChest', 'serratus'], back: ['lats', 'midBack', 'traps', 'lowerBack'], shoulders: ['frontDelt', 'sideDelt', 'rearDelt', 'shoulderBlade'],
  arms: ['biceps', 'triceps', 'forearm'], legs: ['quads', 'hamstrings', 'glutes', 'innerThigh', 'calves'], core: ['abs', 'obliques'],
} as const satisfies Record<string, readonly Muscle[]>
export type Part = keyof typeof PARTS
export const isFor = (e: Exercise, part: Part): boolean => e.most.some((m) => (PARTS[part] as readonly Muscle[]).includes(m))
