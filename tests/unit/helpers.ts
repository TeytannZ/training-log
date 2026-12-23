import type { Exercise, Feel, SetRecord } from '../../src/domain/types'
import type { Session } from '../../src/domain/suggest'

export const KG = 1000
export const bench: Exercise = {
  id: 'bench', kind: 'weight', range: [8, 12], sets: 3, rest: 150, min: 20 * KG, step: 2.5 * KG, big: true, safety: 'helper',
  places: ['gym'], most: ['chest'], helps: ['triceps', 'frontDelt'], steady: ['forearm'], instead: ['machineChest'],
}
export const pushup: Exercise = { ...bench, id: 'pushup', kind: 'body', range: [8, 15], min: 0, step: 0, safety: 'alone', places: ['gym', 'dumbbells', 'none'] }
export const assisted: Exercise = { ...bench, id: 'assistedPullup', kind: 'assisted', min: 0, step: 5 * KG }
export const plank: Exercise = { ...bench, id: 'plank', kind: 'timed', range: [20, 60], min: 0, step: 0 }

export const set = (kg: number, count: number, feel?: Feel): SetRecord => ({ weight: kg * KG, count, at: 0, ...(feel ? { feel } : {}) })
export const session = (day: string, ...sets: SetRecord[]): Session => ({ day, planned: 3, sets })
