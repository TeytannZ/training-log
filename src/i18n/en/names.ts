import type { Muscle, TemplateId } from '../../domain/types'
import type { ExerciseWords } from '../ar/names'

export const EXERCISE_WORDS: Readonly<Record<string, ExerciseWords>> = {
  benchPress: { name: 'Bench press', sign: 'Bench Press', help: 'Ask someone to stand by your head.' },
  inclineBench: { name: 'Incline bench press', sign: 'Incline Bench Press', help: 'Ask someone to stand by your head.' },
  chestMachine: { name: 'Chest press machine', sign: 'Chest Press' },
  dumbbellBench: { name: 'Dumbbell bench press', sign: 'Dumbbells', eachHand: true },
  pushUp: { name: 'Push-up', also: 'press up pushup' },
  legPress: { name: 'Leg press', sign: 'Leg Press' },
  squat: { name: 'Squat', sign: 'Squat Rack', help: 'Set the safety bars, or ask someone to stand with you.' },
  gobletSquat: { name: 'Goblet squat', also: 'dumbbell squat', sign: 'Dumbbells' },
  legCurl: { name: 'Leg curl machine', also: 'hamstring curl', sign: 'Leg Curl' },
  deadlift: { name: 'Deadlift', sign: 'Barbell' },
  seatedRow: { name: 'Seated row', also: 'cable row', sign: 'Seated Row' },
  dumbbellRow: { name: 'Dumbbell row', sign: 'Dumbbells', eachHand: true },
  shoulderMachine: { name: 'Shoulder press machine', sign: 'Shoulder Press' },
  dumbbellPress: { name: 'Dumbbell shoulder press', also: 'overhead press', sign: 'Dumbbells', eachHand: true },
  ropeTriceps: { name: 'Rope triceps pushdown', also: 'cable', sign: 'Cable Machine' },
  dumbbellTriceps: { name: 'Dumbbell triceps extension', also: 'overhead', sign: 'Dumbbells' },
  inclineDumbbell: { name: 'Incline dumbbell press', also: 'upper chest', sign: 'Dumbbells', eachHand: true },
  latPulldown: { name: 'Lat pulldown', also: 'back', sign: 'Lat Pulldown' },
  dumbbellCurl: { name: 'Dumbbell curl', also: 'biceps', sign: 'Dumbbells', eachHand: true },
  cableCurl: { name: 'Cable curl', also: 'biceps', sign: 'Cable Machine' },
  lateralRaise: { name: 'Lateral raise', also: 'side raise shoulder', sign: 'Dumbbells', eachHand: true },
  legExtension: { name: 'Leg extension machine', also: 'quads', sign: 'Leg Extension' },
  dumbbellRomanian: { name: 'Dumbbell Romanian deadlift', also: 'rdl', sign: 'Dumbbells', eachHand: true },
  calfMachine: { name: 'Calf raise machine', sign: 'Calf Raise' },
  calfRaise: { name: 'Calf raise', also: 'heel raise' },
  bodySquat: { name: 'Squat without weights', also: 'bodyweight air squat' },
  splitSquat: { name: 'Split squat', also: 'lunge', eachLeg: true },
  gluteBridge: { name: 'Glute bridge', also: 'hip raise' },
  longBridge: { name: 'Glute bridge, feet far', also: 'hamstring bridge' },
  crunch: { name: 'Crunch', also: 'abs' },
  plank: { name: 'Plank', also: 'abs core' },
  proneRaise: { name: 'Lying arm raise', also: 'back prone reverse fly' },
  closePushUp: { name: 'Narrow push-up', also: 'close triceps pushup' },
  pikePushUp: { name: 'Pike push-up', also: 'shoulder pushup' },
}
export const MUSCLE_NAMES: Readonly<Record<Muscle, string>> = {
  chest: 'Chest', upperChest: 'Upper chest', lats: 'Sides of the back', midBack: 'Middle back', traps: 'Neck to shoulder', lowerBack: 'Lower back',
  shoulderBlade: 'Shoulder blades', frontDelt: 'Front shoulder', sideDelt: 'Side shoulder', rearDelt: 'Back shoulder', biceps: 'Biceps', triceps: 'Triceps',
  forearm: 'Forearms', abs: 'Abs', obliques: 'Side abs', serratus: 'Side of the chest', quads: 'Front thighs', hamstrings: 'Back thighs',
  glutes: 'Glutes', innerThigh: 'Inner thighs', calves: 'Calves',
}
const OWN_NUMBERS = Object.fromEntries([...'abcdefg'].map((k, i) => [k, String(i + 1)]))
export const WORKOUT_NAMES: Readonly<Record<string, string>> = {
  ...Object.fromEntries(Object.entries(OWN_NUMBERS).map(([k, n]) => [k, `Workout ${n}`])),
  full: 'Full body', upper: 'Upper body', lower: 'Lower body', push: 'Push', pull: 'Pull', legs: 'Legs',
}
/** Short enough for a small circle */
export const SHORT_WORKOUTS: Readonly<Record<string, string>> = { ...WORKOUT_NAMES, full: 'Full', upper: 'Up', lower: 'Low', ...OWN_NUMBERS }
export const SCHEDULES: Readonly<Record<TemplateId, { name: string; days: string; why: string }>> = {
  full1: { name: 'Full body', days: '1 day', why: 'Much better than nothing.' },
  full2: { name: 'Full body', days: '2 days', why: 'The easiest one to stick to.' },
  full3: { name: 'Full body', days: '3 days', why: 'You repeat each exercise 3 times a week, so you learn it faster.' },
  fullUpperLower: { name: 'Full, upper and lower', days: '3 days', why: 'Every muscle rests for at least 3 days.' },
  upperLower: { name: 'Upper and lower', days: '4 days', why: 'Shorter workouts, and every muscle twice a week.' },
  five: { name: 'Upper, lower, push, pull, legs', days: '5 days', why: 'Shorter workouts, because they are spread over more days.' },
  pushPullLegs: { name: 'Push, pull, legs', days: '6 days', why: 'Short workouts for people who love the gym every day.' },
}
