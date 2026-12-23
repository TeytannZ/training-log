// The exercises: numbers only. Their words are in src/i18n, their movements in src/stage.
// Muscles and sources: docs/TRAINING.md, section 11. Safety: section 5. Substitutes: section 8.
import type { Slots } from '../domain/plans'
import type { Exercise, Grams, Muscle, Place, Safety } from '../domain/types'

const kg = (n: number): Grams => n * 1000
type Rest = Partial<Pick<Exercise, 'kind' | 'big' | 'safety' | 'places'>>
const make = (
  id: string, range: readonly [number, number], sets: number, rest: number, min: number, step: number,
  most: Muscle[], helps: Muscle[], steady: Muscle[], instead: string[], more: Rest = {},
): Exercise => ({
  id, kind: 'weight', range, sets, rest, min: kg(min), step: kg(step), big: false, safety: 'alone' as Safety, places: ['gym'], most, helps, steady, instead, ...more,
})
const DUMBBELLS: { places: Place[] } = { places: ['gym', 'dumbbells'] }
const ANYWHERE: { places: Place[] } = { places: ['gym', 'dumbbells', 'none'] }

const LIST: Exercise[] = [
  make('benchPress', [8, 12], 3, 150, 20, 2.5, ['chest'], ['triceps', 'frontDelt', 'upperChest'], ['shoulderBlade', 'biceps', 'forearm'],
    ['dumbbellBench', 'chestMachine', 'pushUp'], { big: true, safety: 'helper' }),
  make('inclineBench', [8, 12], 3, 150, 20, 2.5, ['upperChest'], ['chest', 'frontDelt', 'triceps'], ['shoulderBlade', 'biceps', 'forearm'],
    ['dumbbellBench', 'pushUp'], { big: true, safety: 'helper' }),
  make('chestMachine', [8, 12], 3, 120, 5, 5, ['chest'], ['triceps', 'frontDelt', 'upperChest'], ['shoulderBlade', 'biceps'],
    ['dumbbellBench', 'pushUp'], { big: true }),
  make('dumbbellBench', [8, 12], 3, 120, 5, 2.5, ['chest'], ['triceps', 'frontDelt', 'upperChest'], ['shoulderBlade', 'biceps', 'forearm'],
    ['pushUp', 'chestMachine'], { big: true, ...DUMBBELLS }),
  make('pushUp', [8, 15], 3, 90, 0, 0, ['chest'], ['triceps', 'frontDelt', 'upperChest', 'serratus'], ['abs', 'obliques', 'shoulderBlade', 'quads', 'glutes'],
    ['dumbbellBench'], { kind: 'body', ...ANYWHERE }),
  make('legPress', [8, 12], 3, 120, 20, 10, ['quads'], ['glutes', 'innerThigh', 'hamstrings', 'calves'], [],
    ['gobletSquat', 'squat'], { big: true }),
  make('squat', [6, 10], 3, 150, 20, 2.5, ['quads', 'glutes'], ['innerThigh', 'lowerBack', 'calves'], ['hamstrings', 'abs', 'obliques', 'midBack'],
    ['legPress', 'gobletSquat'], { big: true, safety: 'learn' }),
  make('gobletSquat', [8, 12], 3, 120, 5, 2.5, ['quads', 'glutes'], ['innerThigh', 'lowerBack', 'calves'], ['hamstrings', 'abs', 'obliques', 'biceps', 'forearm'],
    ['legPress'], { big: true, ...DUMBBELLS }),
  make('legCurl', [8, 12], 3, 90, 5, 5, ['hamstrings'], ['calves', 'innerThigh'], [], ['deadlift']),
  make('deadlift', [5, 8], 3, 180, 40, 5, ['lowerBack', 'glutes', 'hamstrings', 'quads'], ['innerThigh', 'traps', 'midBack', 'lats', 'forearm'], ['abs', 'obliques', 'calves'],
    ['legCurl'], { big: true, safety: 'learn' }),
  make('seatedRow', [10, 12], 3, 90, 5, 5, ['lats', 'midBack'], ['rearDelt', 'biceps', 'forearm', 'traps'], ['shoulderBlade', 'lowerBack', 'abs'],
    ['dumbbellRow'], { big: true }),
  make('dumbbellRow', [8, 12], 3, 90, 5, 2.5, ['lats', 'midBack'], ['rearDelt', 'biceps', 'forearm', 'traps'], ['shoulderBlade', 'lowerBack', 'glutes', 'hamstrings'],
    ['seatedRow'], { big: true, ...DUMBBELLS }),
  make('shoulderMachine', [8, 12], 2, 90, 5, 5, ['frontDelt', 'sideDelt'], ['triceps', 'traps', 'upperChest', 'serratus'], ['shoulderBlade', 'forearm'],
    ['dumbbellPress']),
  make('dumbbellPress', [8, 12], 2, 90, 5, 2.5, ['frontDelt', 'sideDelt'], ['triceps', 'traps', 'upperChest', 'serratus'], ['shoulderBlade', 'forearm', 'abs'],
    ['shoulderMachine'], DUMBBELLS),
  make('ropeTriceps', [10, 15], 2, 90, 5, 2.5, ['triceps'], [], ['forearm', 'lats', 'abs'], ['dumbbellTriceps']),
  make('dumbbellTriceps', [10, 15], 2, 90, 5, 2.5, ['triceps'], [], ['frontDelt', 'sideDelt', 'forearm', 'abs'], ['ropeTriceps'], DUMBBELLS),
]
export const EXERCISES: Readonly<Record<string, Exercise>> = Object.fromEntries(LIST.map((e) => [e.id, e]))
export const exercise = (id: string): Exercise => {
  const e = EXERCISES[id]
  if (!e) throw new Error(`No exercise called ${id}`)
  return e
}

/** What fills each movement, best first. Empty ones wait for more exercises (step 4 of the spec) */
export const SLOTS: Slots = {
  squat: ['squat', 'legPress', 'gobletSquat'],
  quads: ['legPress', 'gobletSquat'],
  hamstrings: ['legCurl', 'deadlift'],
  calves: [],
  chest: ['benchPress', 'chestMachine', 'dumbbellBench', 'pushUp'],
  upperChest: ['inclineBench'],
  shoulders: ['shoulderMachine', 'dumbbellPress'],
  triceps: ['ropeTriceps', 'dumbbellTriceps'],
  row: ['seatedRow', 'dumbbellRow'],
  pulldown: [],
  biceps: [],
  core: [],
}
