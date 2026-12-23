import type { Muscle } from '../../domain/types'

export interface ExerciseWords {
  name: string
  /** What is written on it in the gym */
  sign?: string
  /** The weight is for one hand */
  eachHand?: boolean
  /** Always shown in red */
  help?: string
}
export const EXERCISE_WORDS: Readonly<Record<string, ExerciseWords>> = {
  benchPress: { name: 'بنش برس', sign: 'Bench Press', help: 'اطلب من أحد أن يقف عند رأسك.' },
  inclineBench: { name: 'بنش مائل', sign: 'Incline Bench Press', help: 'اطلب من أحد أن يقف عند رأسك.' },
  chestMachine: { name: 'جهاز الصدر', sign: 'Chest Press' },
  dumbbellBench: { name: 'بنش بالدمبل', sign: 'Dumbbells', eachHand: true },
  pushUp: { name: 'ضغط' },
  legPress: { name: 'ليج برس', sign: 'Leg Press' },
  squat: { name: 'سكوات', sign: 'Squat Rack', help: 'ارفع حواجز الأمان، أو اطلب من أحد أن يقف معك.' },
  gobletSquat: { name: 'سكوات بالدمبل', sign: 'Dumbbells' },
  legCurl: { name: 'جهاز الفخذ الخلفي', sign: 'Leg Curl' },
  deadlift: { name: 'ديدلفت', sign: 'Barbell' },
  seatedRow: { name: 'سحب أرضي', sign: 'Seated Row' },
  dumbbellRow: { name: 'سحب بالدمبل', sign: 'Dumbbells', eachHand: true },
  shoulderMachine: { name: 'جهاز الكتف', sign: 'Shoulder Press' },
  dumbbellPress: { name: 'كتف بالدمبل', sign: 'Dumbbells', eachHand: true },
  ropeTriceps: { name: 'ترايسبس بالحبل', sign: 'Cable Machine' },
  dumbbellTriceps: { name: 'ترايسبس بالدمبل', sign: 'Dumbbells' },
}
export const MUSCLE_NAMES: Readonly<Record<Muscle, string>> = {
  chest: 'الصدر', upperChest: 'أعلى الصدر', lats: 'جانبا الظهر', midBack: 'وسط الظهر', traps: 'بين الرقبة والكتف', lowerBack: 'أسفل الظهر',
  shoulderBlade: 'لوح الكتف', frontDelt: 'مقدمة الكتف', sideDelt: 'جانب الكتف', rearDelt: 'خلف الكتف', biceps: 'مقدمة الذراع', triceps: 'خلف الذراع',
  forearm: 'الساعد', abs: 'البطن', obliques: 'جانبا البطن', serratus: 'جانب الصدر', quads: 'مقدمة الفخذ', hamstrings: 'خلف الفخذ',
  glutes: 'المؤخرة', innerThigh: 'داخل الفخذ', calves: 'خلف الساق',
}
export const WORKOUT_NAMES: Readonly<Record<string, string>> = {
  full: 'جسم كامل', upper: 'علوي', lower: 'سفلي', push: 'دفع', pull: 'سحب', legs: 'أرجل',
}
/** Short enough for a small circle */
export const SHORT_WORKOUTS: Readonly<Record<string, string>> = { ...WORKOUT_NAMES, full: 'كامل' }
