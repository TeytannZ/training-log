// All words of the screens. Written from the meaning, never translated. Rules: docs/DESIGN.md.
import type { Mode } from '../../domain/home'
import type { Grams } from '../../domain/types'
import type { Fit } from '../../domain/plans'
import type { Relation } from '../../features/workout/advice'
import { EXERCISE_WORDS, MUSCLE_NAMES, SCHEDULES, SHORT_WORKOUTS, WORKOUT_NAMES } from './names'
import * as n from './numbers'
import { FEEL, LESSON, MISTAKES, SAY } from './lessons'
import { LEARN } from './learn'
import { ACCOUNT, LIBRARY, PLAN, SHARE } from './plan'
import { BACKUP, PROGRESS, RECORD } from './progress'
import { PEOPLE } from './people'
import { INSTALL } from './install'

export interface TodayFacts { mode: Mode; name: string; last: string | null; gap: number; next: string; inDays: number; minutes: number; careful: boolean }

const today = (f: TodayFacts): { tag: string; title: string; say: string } => {
  const next = `التالي: ${f.next}، ${n.soon(Math.max(1, f.inDays))}.`
  const plan = `تمرين اليوم، ${n.times(f.minutes)} تقريباً`
  switch (f.mode) {
    case 'new': return { tag: 'أول تمرين لك', title: f.name, say: 'نبدأ بأوزان خفيفة، ونتعرّف على وزنك المناسب.' }
    case 'active': return { tag: 'بدأت تمرينك', title: f.name, say: 'كل ما أنهيته محفوظ. أكمل من حيث توقفت.' }
    case 'late': return { tag: plan, title: f.name, say: `آخر مرة تمرّنت ${n.ago(f.gap)}. لا مشكلة، نكمل من حيث توقفت.` }
    case 'back': return { tag: 'أهلاً بعودتك', title: f.name, say: `آخر مرة تمرّنت ${n.ago(f.gap)}. خفّفنا أوزانك 10%، ونزيدها معك.` }
    case 'full': return { tag: 'زيادة، وليس واجباً', title: f.name, say: 'أنهيت كل تمارين هذا الأسبوع. ارتح إن أردت.' }
    case 'rest': return { tag: 'اليوم', title: 'راحة', say: `مرّنت نفس العضلات ${n.ago(f.gap)}، فدعها ترتاح. ${next}` }
    case 'lazy': return { tag: 'اليوم', title: 'راحة', say: `ارتح جيداً. تمرينك ينتظرك متى رجعت: ${f.next}.` }
    case 'empty': return { tag: 'جدولك الخاص', title: 'اختر تمارينك', say: 'جدولك ما زال فارغاً. أضف إليه أول تمرين.' }
    case 'done': return { tag: 'اليوم', title: 'أنهيت تمرينك', say: f.next ? next : '' }
    case 'go': return {
      tag: plan, title: f.name,
      say: f.careful ? `مرّنت نفس العضلات ${n.ago(f.gap)}. خفّف إن أحسست بالتعب.` : `آخر مرة: ${f.last}، ${n.ago(f.gap)}.`,
    }
  }
}

const advice = (r: Relation, step: Grams): string => {
  switch (r) {
    case 'first': return 'ابدأ خفيفاً، ونضبط الوزن بعد أول مجموعة.'
    case 'same': return 'نفس وزن آخر مرة. حاول أن تزيد تكراراً.'
    case 'up': return `زدنا ${n.kilos(step)} لأنك أكملت كل التكرارات آخر مرة.`
    case 'top': return 'وصلت إلى أعلى رقم. حافظ عليه.'
    case 'missed': return 'خفّفنا الوزن لأنه كان ثقيلاً آخر مرتين.'
    case 'back': return 'أخف 10% بعد هذا الانقطاع.'
    case 'feltUp': return 'زدنا الوزن لأنه كان خفيفاً عليك.'
    case 'feltDown': return 'خفّفنا الوزن لأنه كان ثقيلاً عليك.'
    case 'feltRight': return 'هذا الوزن مناسب لك. ابقَ عليه.'
    case 'lightest': return 'هذا أخف وزن. العب ما تستطيع.'
    case 'lighter': return 'أخف من اقتراحنا، ولا بأس.'
    case 'littleMore': return 'زيادة صغيرة. جيد.'
    case 'jump': return `قفزة كبيرة. جرّب ${n.kilos(step)} أولاً.`
    case 'jumpNew': return 'ابدأ أخف. سنزيد الوزن معك.'
    case 'noWeight': return 'بدون أوزان. العب ما تقدر عليه.'
  }
}

const daysLine = (days: number, slow: boolean, much: boolean): string => {
  if (much) return slow ? 'تحتاج إلى راحة أطول بين التمارين.' : 'كثير على البداية. ابدأ بـ 3، وزد بعد شهرين.'
  return [
    'ستصير أقوى حتى بيوم واحد. ويومان أفضل إن قدرت.', 'يكفيان لتصير أقوى، إن داومت.', 'يوم تمرين، ويوم راحة.', 'تمرينك أقصر، وكل عضلة مرتين.',
  ][days - 1] ?? 'تمرينك أقصر، والنتيجة ليست أسرع.'
}

export const ar = {
  lang: 'ar', dir: 'rtl', asks: '؟',
  num: n,
  exercise: (id: string) => EXERCISE_WORDS[id] ?? { name: id },
  muscle: MUSCLE_NAMES,
  muscles: (list: readonly (keyof typeof MUSCLE_NAMES)[]) => n.list(list.map((m) => MUSCLE_NAMES[m])),
  workoutName: (key: string) => WORKOUT_NAMES[key] ?? key,
  workoutShort: (key: string) => SHORT_WORKOUTS[key] ?? key,
  tabs: { today: 'اليوم', plan: 'جدولي', learn: 'تعلّم', progress: 'تقدّمي' },
  learn: LEARN,
  back: 'رجوع', close: 'إغلاق', undo: 'تراجع', save: 'حفظ', done: 'تم',
  less: 'أقل', more: 'أكثر', kg: n.UNIT, kgEach: `${n.UNIT} لكل يد`, options: 'خيارات',
  front: 'من الأمام', behind: 'من الخلف',
  works: 'تعمل أكثر', helps: 'تساعد', steadies: 'تثبّت جسمك',
  install: INSTALL,
  reminder: {
    title: 'ذكّرني بيوم التمرين', line: 'مرة واحدة، في اليوم الذي يحين فيه تمرينك', when: 'متى؟', today: 'اليوم تمرينك',
    refused: 'الإشعارات مغلقة', refusedLine: 'لا نقدر أن نذكّرك قبل أن تسمح بالإشعارات من إعدادات الهاتف.', settings: 'افتح إعدادات الهاتف',
  },
  update: { title: 'التحديث جاهز', line: 'نزل كله على جهازك، ولن تحتاج إلى إنترنت. تمارينك وأوزانك تبقى كما هي.', use: 'شغّل النسخة الجديدة', later: 'لاحقاً',
    phoneLine: 'نزل كله على هاتفك. يُغلق التطبيق لحظة ليتحدّث، ثم افتحه من جديد. تمارينك وأوزانك تبقى كما هي.', phoneUse: 'حدّث الآن',
    big: 'يوجد تحديث', bigLine: (mb: string) => `لم ننزّله بعد لأنك لست على واي فاي. حجمه ${mb} ميغابايت.`, bigUse: 'نزّله الآن' },
  error: { title: 'حدثت مشكلة', text: 'تمارينك محفوظة على هاتفك. أعد فتح التطبيق.', again: 'أعد الفتح', noSpace: 'لم نستطع الحفظ على هاتفك. قد تكون الذاكرة ممتلئة، أو أنك في وضع التصفح الخفي.' },
  schedules: SCHEDULES,
  plan: PLAN, account: ACCOUNT, library: LIBRARY, share: SHARE, progress: PROGRESS, record: RECORD, backup: BACKUP, people: PEOPLE,
  lesson: { ...LESSON, say: SAY, mistakes: MISTAKES, feel: FEEL },
  setup: {
    film: ['ابدأ خفيفاً', 'تعلّم الحركة الصحيحة', 'ثم زد الوزن شيئاً فشيئاً'], filmSkip: 'تخطَّ', name: 'تمرينك خطوة بخطوة', begin: 'هيا نبدأ',
    progress: (at: number, all: number) => `السؤال ${at} من ${all}`, next: 'التالي', why: 'لماذا؟',
    experience: { ask: 'هل تمرّنت من قبل؟', answers: ['لا، هذه أول مرة', 'نعم، أقل من سنة', 'نعم، أكثر من سنة'] },
    recovery: { ask: 'بعد يوم راحة واحد، كيف يكون جسمك؟', answers: ['مرتاح، وأقدر أن أتمرّن', 'ما زال يؤلمني', 'لا أعرف'] },
    days: { ask: 'كم يوماً تقدر أن تتمرّن في الأسبوع؟', fit: { best: 'الأنسب', good: 'مناسب', enough: 'يكفي', possible: 'ممكن', tooMuch: 'كثير' } satisfies Record<Fit, string>, line: daysLine },
    place: { ask: 'أين ستتمرن؟', answers: ['في النادي', 'في البيت، عندي دمبل', 'في البيت، بدون معدات'] },
    health: {
      ask: 'هل عندك شيء من هذا؟', note: 'نسألك لسلامتك، ولا نحفظ جوابك.',
      list: ['مرض في القلب أو الكلى، أو سكري', 'ألم في الصدر، أو إغماء', 'ضيق نفس بدون سبب واضح'], answers: ['لا، ليس عندي', 'نعم، أو لست متأكداً'],
    },
    doctor: { title: 'اسأل طبيبك أولاً', text: 'غالباً التمرين مفيد لك، لكن طبيبك يعرف ما يناسب حالتك. اسأله قبل أن تبدأ.', go: 'سألته، أرِني جدولي' },
    whyOne: { title: 'هل يكفي يوم واحد؟', text: [
      'تابع باحثون سجلات 14,690 شخصاً تمرّنوا مرة في الأسبوع. زادت قوتهم 30 إلى 50% تقريباً في أول سنة، ثم صارت الزيادة بطيئة جداً.',
      'لكن منظمة الصحة العالمية تنصح بيومين على الأقل. فابدأ بما تقدر عليه، وزد يوماً حين تستطيع.'] },
    whyMany: { title: 'هل 6 أيام أفضل من 3؟', text: [
      'قارن باحثون بينهما بنفس كمية التمرين، فكانت النتيجة متقاربة.', 'اختر أياماً أكثر إذا كنت تحب النادي، أو تريد تمريناً أقصر.',
      'ونترك لك يوم راحة واحداً على الأقل. هذه نصيحة شائعة، وليست قاعدة علمية.'] },
    try: 'جرّبه أسبوعين، وغيّره متى أردت.', others: 'اعرض جداول أخرى', take: 'ابدأ بهذا الجدول', best: 'الأنسب لك', noKit: 'بدون معدات، يصعب تمرين الظهر ومقدمة الذراع.', much: 'كثير عليك الآن', choose: 'اختر جدولاً', own: 'عندي جدول جاهز',
  },
  today: {
    facts: today,
    count: (done: number, goal: number, training: boolean) =>
      !training ? `${done} من ${goal} هذا الأسبوع` : done >= goal ? `أنهيت ${done} من ${goal} هذا الأسبوع` : `التمرين ${done + 1} من ${goal} هذا الأسبوع`,
    fillPlan: 'أضف تمارينك', start: 'ابدأ التمرين', goOn: 'أكمل التمرين', change: 'غيّر تمرين اليوم',
    notLogged: 'تمرّنت ولم أسجّل', notLoggedAsk: 'تمرّنت ولم تسجّل؟', anyway: 'أريد أن أتمرّن اليوم',
    addForgotten: 'أضف تمريناً نسيته', finishRest: 'أكمل ما بقي من تمرينك', whyOnce: 'لماذا لا أتمرّن مرة ثانية اليوم؟',
    list: 'تمرين اليوم', showList: 'اعرض تمارين اليوم', warmup: 'الإحماء', warmupLine: '5 دقائق مشي، ثم وزن خفيف',
    range: (sets: number, low: number, high: number, timed: boolean) => `${n.sets(sets)}، من ${low} إلى ${timed ? n.seconds(high) : n.reps(high)}`,
    what: 'ماذا تريد اليوم؟', turn: 'دوره الآن', yesterday: 'مرّنتها أمس', never: 'لم تلعبه بعد', last: (d: number) => `آخر مرة ${n.ago(d)}`,
    tired: 'جسمي متعب', tiredLine: 'نفس التمرين، ومجموعة أقل من كل شيء', resting: 'سأرتاح اليوم', restingLine: 'تمرينك ينتظرك، ولا تخسر شيئاً',
    whichDay: 'في أي يوم تمرّنت؟', older: 'الأيام الأقدم لا تغيّر تمرينك القادم.', trained: 'تمرّنت',
    whatOn: (day: string) => `ماذا لعبت ${day}؟`, onlyDay: 'نسجّل اليوم فقط. أوزانك المقترحة تبقى كما هي.', otherDay: 'يوم آخر',
    onDay: (weekday: string, day: number, month: string) => `يوم ${weekday} ${day} ${month}`,
    logged: (what: string, day: string) => `سجّلنا ${what}، ${day}.`,
    whatElse: 'ماذا لعبت أيضاً اليوم؟', otherExercise: 'تمرين آخر', addIt: 'أضفه إلى تمرين اليوم', added: (what: string) => `أضفنا ${what} إلى تمرين اليوم.`,
    onceTitle: 'لماذا تمرين واحد في اليوم؟',
    onceText: [
      'في دراسة لـ 23 رجلاً، تمرّن بعضهم مرتين في اليوم 8 أسابيع. لم تكبر عضلاتهم أكثر من غيرهم، لكن أرجلهم صارت أقوى.',
      'وتمرين كامل ثانٍ في نفس اليوم تعب كثير على جسمك. لذلك نحسب تمريناً واحداً في اليوم. هذا اختيارنا، وليس قاعدة علمية.',
      'توقّفت قبل أن تنهي تمرينك؟ تقدر أن تكمله في أي وقت اليوم.',
    ],
    dayState: { done: 'تمرّنت', none: 'بدون تمرين', rest: 'راحة', next: 'متوقّع' },
  },
  warmup: {
    title: 'الإحماء', head: 'سخّن جسمك أولاً', walk: 'امشِ مشياً سريعاً 5 دقائق.', or: 'أو اركب الدراجة، أو أي جهاز تتحرك عليه.',
    dont: 'لا تتخطَّ الإحماء', why: 'من يسخّن قبل التمرين يكون أداؤه أفضل.', start: 'ابدأ الإحماء', skip: 'تخطَّ الإحماء',
    pace: 'امشِ حتى يسرع نفسك، وأنت ما زلت تقدر أن تتكلم.', finish: 'أنهيت، ابدأ التمرين', over: 'تم',
    cold: 'تبدأ وجسمك بارد؟', helps: 'الإحماء يفيدك فعلاً', study: 'في 32 دراسة، كان الأداء بعد الإحماء أفضل في 79% من القياسات.',
    injuries: 'وينصح به المدربون لتقليل الإصابات. لم يثبت هذا في رفع الأوزان بعد، لكنه لا يكلّفك إلا 5 دقائق.',
    short: 'وقتك قليل؟ العب المجموعات الخفيفة على الأقل.', skipWalk: 'تخطَّ المشي', will: 'سأسخّن',
  },
  workout: {
    bar: (at: number, all: number) => `التمرين ${at} من ${all}`,
    setsDone: (done: number, all: number) => `أنهيت ${done} من ${n.sets(all).replace('مجموعتان', 'مجموعتين')}`,
    musclesOf: (list: string) => `العضلات: ${list}`,
    notThere: 'الجهاز غير متاح؟', lessWeight: 'أنقص الوزن', moreWeight: 'زد الوزن', typeWeight: 'اكتب الوزن', advice,
    finished: (set: number) => `أنهيت المجموعة ${set}`, tapAfter: 'اضغط هنا بعد أن تنهيها', eachLeg: 'لكل ساق', count: 'ابدأ العد', goalIs: (s: number) => `هدفك ${n.seconds(s)}`,
    warmupSet: (i: number, all: number) => (all === 1 ? 'إحماء' : `إحماء ${i} من ${all}`), warmupWhy: (w: string) => `وزن خفيف، ليستعد جسمك لـ ${w}.`, warmupDone: 'أنهيت الإحماء',
    swap: 'بدّل التمرين', swapLine: 'الجهاز غير متاح، أو لا يناسبك', later: 'العبه لاحقاً', laterLine: (x: string) => `العب ${x} أولاً`,
    note: 'ملاحظتي', noteLine: 'مثل: الكرسي على الدرجة 4', warmupWas: 'آخر مجموعة كانت إحماء', warmupWasLine: 'لا نحسبها',
    addSet: 'أضف مجموعة', fix: 'صحّح مجموعة سابقة', skip: 'تخطَّ هذا التمرين', end: 'أنهِ التمرين الآن', endLine: 'ما أنهيته محفوظ',
    where: 'أين المشكلة؟', busy: 'الجهاز مشغول الآن', busyNext: (x: string) => `العب ${x} أولاً، ثم ارجع إليه`, busySame: 'العب تمريناً يشبهه',
    lost: 'لا أعرف أين هو', lostLine: 'نريك شكله واسمه', gone: 'غير موجود في ناديّ', goneLine: 'نعطيك بديلاً ثابتاً',
    look: 'ابحث عن هذا', signLine: 'هذا اسمه المكتوب على الجهاز. أرِه لأي موظف في النادي.', found: 'وجدته',
    instead: 'العب هذا بدلاً منه', sameMuscles: (m: string) => `يمرّن ${m} أيضاً.`, onlyDumbbell: 'وتحتاج إلى دمبل فقط.', nothingNeeded: 'ولا يحتاج إلى أي شيء.',
    forGood: 'سيبقى في جدولك بدلاً من الأول.', forToday: 'لتمرين اليوم فقط.', another: 'بديل آخر', use: 'العب هذا',
    noOther: 'لا يوجد بديل', noOtherText: 'تخطَّ هذا التمرين اليوم، وأكمل الباقي.', skipIt: 'تخطَّه',
  },
  rest: {
    title: 'استرح', over: 'انتهت الراحة', more: '30 ثانية أخرى', left: 'الوقت الباقي',
    how: 'كم تكراراً لعبت؟', howLong: 'كم ثانية ثبتّ؟', feel: 'كيف كان الوزن؟', feelWhy: 'نسألك في أول مرة فقط، لنعرف وزنك.',
    feels: { heavy: 'ثقيل', right: 'مناسب', light: 'خفيف', veryLight: 'خفيف جداً' },
    stay: 'نبقى على هذا الوزن', nextWeight: (w: string) => `المجموعة القادمة: ${w}`,
    next: (x: string) => `التالي: ${x}`, start: (set: number) => `ابدأ المجموعة ${set}`,
    skip: 'ابدأ الآن', nextSet: (x: string, set: number, sets: number) => `التالي: ${x}، المجموعة ${set} من ${sets}`, onlyOpen: 'نرنّ لك حين تنتهي الراحة، ما دام التطبيق مفتوحاً أمامك.',
  },
  finish: {
    title: 'أنهيت تمرين اليوم', nothing: 'لم تنهِ أي مجموعة اليوم', nothingLine: 'لا نحسب هذا تمريناً. جدولك يبقى كما هو.', fix: 'لعبت غير هذا؟ اضغط على التمرين وصحّحه.',
    week: (d: number, goal: number) => `${d} من ${goal} هذا الأسبوع`, next: (x: string, d: number) => `التالي: ${x}، ${n.soon(d)}.`,
    sore: 'قد يؤلمك جسمك قليلاً غداً، وهذا طبيعي. إذا كان الألم شديداً جداً أو صار بولك غامقاً، فاذهب إلى الطبيب فوراً.',
    set: (i: number) => `المجموعة ${i}`,
  },
}
