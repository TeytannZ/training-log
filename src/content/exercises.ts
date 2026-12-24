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
const BODY: Rest = { kind: 'body', ...ANYWHERE }

const LIST: Exercise[] = [
  make('benchPress', [8, 12], 3, 150, 20, 2.5, ['chest'], ['triceps', 'frontDelt', 'upperChest'], ['shoulderBlade', 'biceps', 'forearm'],
    ['dumbbellBench', 'chestMachine', 'pushUp'], { big: true, safety: 'helper' }),
  make('inclineBench', [8, 12], 3, 150, 20, 2.5, ['upperChest'], ['chest', 'frontDelt', 'triceps'], ['shoulderBlade', 'biceps', 'forearm'],
    ['inclineDumbbell', 'dumbbellBench', 'pushUp'], { big: true, safety: 'helper' }),
  make('chestMachine', [8, 12], 3, 120, 5, 5, ['chest'], ['triceps', 'frontDelt', 'upperChest'], ['shoulderBlade', 'biceps'],
    ['dumbbellBench', 'pushUp'], { big: true }),
  make('dumbbellBench', [8, 12], 3, 120, 5, 2.5, ['chest'], ['triceps', 'frontDelt', 'upperChest'], ['shoulderBlade', 'biceps', 'forearm'],
    ['pushUp', 'chestMachine'], { big: true, ...DUMBBELLS }),
  make('pushUp', [8, 15], 3, 90, 0, 0, ['chest'], ['triceps', 'frontDelt', 'upperChest', 'serratus'], ['abs', 'obliques', 'shoulderBlade', 'quads', 'glutes'],
    ['dumbbellBench', 'closePushUp'], BODY),
  make('legPress', [8, 12], 3, 120, 20, 10, ['quads'], ['glutes', 'innerThigh', 'hamstrings', 'calves'], [],
    ['gobletSquat', 'squat'], { big: true }),
  make('squat', [6, 10], 3, 150, 20, 2.5, ['quads', 'glutes'], ['innerThigh', 'lowerBack', 'calves'], ['hamstrings', 'abs', 'obliques', 'midBack'],
    ['legPress', 'gobletSquat'], { big: true, safety: 'learn' }),
  make('gobletSquat', [8, 12], 3, 120, 5, 2.5, ['quads', 'glutes'], ['innerThigh', 'lowerBack', 'calves'], ['hamstrings', 'abs', 'obliques', 'biceps', 'forearm'],
    ['legPress', 'bodySquat'], { big: true, ...DUMBBELLS }),
  make('legCurl', [8, 12], 3, 90, 5, 5, ['hamstrings'], ['calves', 'innerThigh'], [], ['dumbbellRomanian', 'longBridge', 'deadlift']),
  make('deadlift', [5, 8], 3, 180, 40, 5, ['lowerBack', 'glutes', 'hamstrings', 'quads'], ['innerThigh', 'traps', 'midBack', 'lats', 'forearm'], ['abs', 'obliques', 'calves'],
    ['dumbbellRomanian', 'legCurl'], { big: true, safety: 'learn' }),
  make('seatedRow', [10, 12], 3, 90, 5, 5, ['lats', 'midBack'], ['rearDelt', 'biceps', 'forearm', 'traps'], ['shoulderBlade', 'lowerBack', 'abs'],
    ['dumbbellRow'], { big: true }),
  make('dumbbellRow', [8, 12], 3, 90, 5, 2.5, ['lats', 'midBack'], ['rearDelt', 'biceps', 'forearm', 'traps'], ['shoulderBlade', 'lowerBack', 'glutes', 'hamstrings'],
    ['seatedRow', 'proneRaise'], { big: true, ...DUMBBELLS }),
  make('shoulderMachine', [8, 12], 2, 90, 5, 5, ['frontDelt', 'sideDelt'], ['triceps', 'traps', 'upperChest', 'serratus'], ['shoulderBlade', 'forearm'],
    ['dumbbellPress']),
  make('dumbbellPress', [8, 12], 2, 90, 5, 2.5, ['frontDelt', 'sideDelt'], ['triceps', 'traps', 'upperChest', 'serratus'], ['shoulderBlade', 'forearm', 'abs'],
    ['shoulderMachine', 'pikePushUp'], DUMBBELLS),
  make('ropeTriceps', [10, 15], 2, 90, 5, 2.5, ['triceps'], [], ['forearm', 'lats', 'abs'], ['dumbbellTriceps', 'closePushUp']),
  make('dumbbellTriceps', [10, 15], 2, 90, 5, 2.5, ['triceps'], [], ['frontDelt', 'sideDelt', 'forearm', 'abs'], ['ropeTriceps', 'closePushUp'], DUMBBELLS),

  make('inclineDumbbell', [8, 12], 3, 120, 5, 2.5, ['upperChest'], ['chest', 'frontDelt', 'triceps'], ['shoulderBlade', 'biceps', 'forearm'],
    ['dumbbellBench', 'inclineBench'], { big: true, ...DUMBBELLS }),
  make('latPulldown', [8, 12], 3, 90, 10, 5, ['lats'], ['biceps', 'midBack', 'rearDelt', 'forearm'], ['shoulderBlade', 'abs'],
    ['dumbbellRow', 'seatedRow'], { big: true }),
  make('dumbbellCurl', [8, 12], 2, 90, 2.5, 1, ['biceps'], ['forearm'], ['frontDelt', 'abs'], ['cableCurl'], DUMBBELLS),
  make('cableCurl', [8, 12], 2, 90, 5, 2.5, ['biceps'], ['forearm'], ['frontDelt', 'abs'], ['dumbbellCurl']),
  make('lateralRaise', [10, 15], 2, 60, 2.5, 1, ['sideDelt'], ['frontDelt', 'traps'], ['shoulderBlade', 'forearm', 'abs'], ['dumbbellPress', 'shoulderMachine'], DUMBBELLS),
  make('legExtension', [10, 15], 3, 90, 5, 5, ['quads'], [], [], ['splitSquat', 'legPress', 'gobletSquat']),
  make('dumbbellRomanian', [8, 12], 3, 120, 5, 2.5, ['hamstrings', 'glutes'], ['lowerBack', 'innerThigh'], ['midBack', 'forearm', 'abs', 'quads'],
    ['legCurl', 'longBridge'], { big: true, ...DUMBBELLS }),
  make('calfMachine', [8, 15], 3, 60, 10, 5, ['calves'], [], ['quads', 'abs'], ['calfRaise']),
  make('calfRaise', [10, 25], 3, 60, 0, 0, ['calves'], [], ['quads', 'abs'], ['calfMachine'], BODY),
  make('bodySquat', [10, 25], 3, 90, 0, 0, ['quads', 'glutes'], ['innerThigh', 'lowerBack', 'calves'], ['hamstrings', 'abs', 'obliques'],
    ['splitSquat', 'gobletSquat'], BODY),
  make('splitSquat', [8, 20], 3, 90, 0, 0, ['quads', 'glutes'], ['innerThigh', 'hamstrings'], ['calves', 'abs', 'obliques'],
    ['bodySquat', 'gobletSquat'], BODY),
  make('gluteBridge', [10, 25], 3, 60, 0, 0, ['glutes'], ['hamstrings'], ['lowerBack', 'abs', 'quads'], ['longBridge', 'dumbbellRomanian'], BODY),
  make('longBridge', [10, 20], 3, 60, 0, 0, ['hamstrings'], ['glutes', 'lowerBack'], ['abs', 'calves'], ['gluteBridge', 'dumbbellRomanian'], BODY),
  make('crunch', [10, 25], 3, 60, 0, 0, ['abs'], ['obliques'], [], ['plank'], BODY),
  make('plank', [20, 60], 3, 60, 0, 0, ['abs', 'obliques'], [], ['serratus', 'quads', 'glutes', 'lowerBack'], ['crunch'], { ...BODY, kind: 'timed' }),
  make('proneRaise', [10, 20], 3, 60, 0, 0, ['midBack'], ['rearDelt', 'traps'], ['shoulderBlade', 'lowerBack', 'triceps'], ['dumbbellRow', 'seatedRow'], BODY),
  make('closePushUp', [6, 15], 2, 90, 0, 0, ['triceps'], ['chest', 'frontDelt', 'upperChest', 'serratus'], ['abs', 'obliques', 'shoulderBlade', 'quads', 'glutes'],
    ['pushUp', 'dumbbellTriceps'], BODY),
  make('pikePushUp', [5, 12], 2, 90, 0, 0, ['frontDelt', 'sideDelt'], ['triceps', 'traps', 'upperChest', 'serratus'], ['shoulderBlade', 'abs', 'quads'],
    ['dumbbellPress', 'shoulderMachine'], BODY),
]
export const EXERCISES: Readonly<Record<string, Exercise>> = Object.fromEntries(LIST.map((e) => [e.id, e]))
export const exercise = (id: string): Exercise => {
  const e = EXERCISES[id]
  if (!e) throw new Error(`No exercise called ${id}`)
  return e
}

/** What fills each movement, best first. Without equipment nothing fills upperChest, pulldown and biceps: TRAINING, section 3 */
export const SLOTS: Slots = {
  squat: ['squat', 'legPress', 'gobletSquat', 'bodySquat'],
  quads: ['legExtension', 'splitSquat', 'legPress', 'gobletSquat'],
  hamstrings: ['legCurl', 'dumbbellRomanian', 'longBridge', 'deadlift'],
  calves: ['calfMachine', 'calfRaise'],
  chest: ['benchPress', 'chestMachine', 'dumbbellBench', 'pushUp'],
  upperChest: ['inclineBench', 'inclineDumbbell'],
  shoulders: ['shoulderMachine', 'dumbbellPress', 'pikePushUp'],
  triceps: ['ropeTriceps', 'dumbbellTriceps', 'closePushUp'],
  row: ['seatedRow', 'dumbbellRow', 'proneRaise'],
  pulldown: ['latPulldown'],
  biceps: ['dumbbellCurl', 'cableCurl'],
  core: ['crunch', 'plank'],
}
