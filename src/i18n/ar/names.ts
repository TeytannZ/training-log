import type { Muscle, TemplateId } from '../../domain/types'

export interface ExerciseWords {
  name: string
  /** Other names people use, for the search */
  also?: string
  /** What is written on it in the gym */
  sign?: string
  /** The weight is for one hand */
  eachHand?: boolean
  /** The count is for one leg, then the other */
  eachLeg?: boolean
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
  inclineDumbbell: { name: 'بنش مائل بالدمبل', also: 'صدر علوي', sign: 'Dumbbells', eachHand: true },
  latPulldown: { name: 'سحب علوي', also: 'ظهر لات', sign: 'Lat Pulldown' },
  dumbbellCurl: { name: 'بايسبس بالدمبل', sign: 'Dumbbells', eachHand: true },
  cableCurl: { name: 'بايسبس بالكيبل', sign: 'Cable Machine' },
  lateralRaise: { name: 'رفع جانبي للكتف', sign: 'Dumbbells', eachHand: true },
  legExtension: { name: 'جهاز الفخذ الأمامي', sign: 'Leg Extension' },
  dumbbellRomanian: { name: 'ديدلفت روماني بالدمبل', sign: 'Dumbbells', eachHand: true },
  calfMachine: { name: 'جهاز السمانة', also: 'بطة الساق', sign: 'Calf Raise' },
  calfRaise: { name: 'رفع الكعبين', also: 'سمانة بطة الساق' },
  bodySquat: { name: 'سكوات بدون وزن' },
  splitSquat: { name: 'لانجز في مكانك', also: 'طعن سبليت سكوات', eachLeg: true },
  gluteBridge: { name: 'رفع الحوض', also: 'جسر المؤخرة' },
  longBridge: { name: 'رفع الحوض بقدمين بعيدتين', also: 'جسر فخذ خلفي' },
  crunch: { name: 'كرنش', also: 'بطن' },
  plank: { name: 'بلانك', also: 'بطن' },
  proneRaise: { name: 'رفع الذراعين على البطن', also: 'ظهر' },
  closePushUp: { name: 'ضغط ضيّق', also: 'ترايسبس' },
  pikePushUp: { name: 'ضغط الكتف', also: 'بايك' },
}
export const MUSCLE_NAMES: Readonly<Record<Muscle, string>> = {
  chest: 'الصدر', upperChest: 'أعلى الصدر', lats: 'جانبا الظهر', midBack: 'وسط الظهر', traps: 'بين الرقبة والكتف', lowerBack: 'أسفل الظهر',
  shoulderBlade: 'لوح الكتف', frontDelt: 'مقدمة الكتف', sideDelt: 'جانب الكتف', rearDelt: 'خلف الكتف', biceps: 'مقدمة الذراع', triceps: 'خلف الذراع',
  forearm: 'الساعد', abs: 'البطن', obliques: 'جانبا البطن', serratus: 'جانب الصدر', quads: 'مقدمة الفخذ', hamstrings: 'خلف الفخذ',
  glutes: 'المؤخرة', innerThigh: 'داخل الفخذ', calves: 'خلف الساق',
}
/** a, b, c: workouts of a schedule made by hand */
const OWN_NUMBERS = Object.fromEntries([...'abcdefg'].map((k, i) => [k, String(i + 1)]))
export const WORKOUT_NAMES: Readonly<Record<string, string>> = {
  ...Object.fromEntries(Object.entries(OWN_NUMBERS).map(([k, n]) => [k, `تمرين ${n}`])),
  full: 'جسم كامل', upper: 'علوي', lower: 'سفلي', push: 'دفع', pull: 'سحب', legs: 'أرجل',
}
/** Short enough for a small circle */
export const SHORT_WORKOUTS: Readonly<Record<string, string>> = { ...WORKOUT_NAMES, full: 'كامل', ...OWN_NUMBERS }
/** The ready schedules: what is in them, how many days, and one honest sentence */
export const SCHEDULES: Readonly<Record<TemplateId, { name: string; days: string; why: string }>> = {
  full1: { name: 'جسم كامل', days: 'يوم واحد', why: 'أفضل بكثير من لا شيء.' },
  full2: { name: 'جسم كامل', days: 'يومان', why: 'أسهل جدول تلتزم به.' },
  full3: { name: 'جسم كامل', days: '3 أيام', why: 'تعيد التمرين 3 مرات في الأسبوع، فتتعلّمه أسرع.' },
  fullUpperLower: { name: 'كامل وعلوي وسفلي', days: '3 أيام', why: 'كل عضلة ترتاح 3 أيام على الأقل.' },
  upperLower: { name: 'علوي وسفلي', days: '4 أيام', why: 'تمرين أقصر، وكل عضلة مرتين في الأسبوع.' },
  five: { name: 'علوي وسفلي ودفع وسحب وأرجل', days: '5 أيام', why: 'تمرينك أقصر لأنه موزّع على أيام أكثر.' },
  pushPullLegs: { name: 'دفع وسحب وأرجل', days: '6 أيام', why: 'تمارين قصيرة لمن يحب النادي كل يوم.' },
}
