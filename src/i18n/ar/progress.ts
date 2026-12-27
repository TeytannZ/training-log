// Words of My progress, past workouts and the backup.
import type { Problem } from '../../domain/backup'
import type { Part } from '../../domain/bodyParts'
import type { Progress } from '../../domain/progress'
import type { Grams, Kind } from '../../domain/types'
import * as n from './numbers'

type Facts = Pick<Progress, 'state' | 'of' | 'by' | 'now' | 'days'> & { kind: Kind; name: string; each: boolean }
const kg = (g: Grams, each: boolean): string => `${n.kilos(g)}${each ? ' لكل يد' : ''}`
const amount = (value: number, of: Progress['of'], kind: Kind): string => (of === 'weight' ? n.kilos(value) : (kind === 'timed' ? n.seconds : n.reps)(value))
const sentence = ({ state, of, by, now, days, kind, name, each }: Facts): string => {
  switch (state) {
    case 'start': return `بدأت ${name}`
    case 'more':
      if (kind === 'assisted') return `صرت تحتاج إلى مساعدة أقل في ${name}: ${kg(by, each)} أقل خلال ${n.during(days)}.`
      return `زدت ${of === 'weight' ? kg(by, each) : n.gained(by, kind)} في ${name} خلال ${n.during(days)}.`
    case 'reps': return `زدت ${n.gained(by, kind)} في ${name} بنفس الوزن، خلال ${n.during(days)}.`
    case 'same': return of === 'weight' ? `وزنك الآن في ${name}: ${kg(now, each)}` : `أفضل مجموعة لك الآن في ${name}: ${amount(now, of, kind)}`
  }
}
const under = (state: Progress['state'], of: Progress['of']): string | null =>
  state === 'start' ? 'بعد المرة القادمة، ترى الفرق هنا.' : state === 'same' ? (of === 'weight' ? 'حين تكمل كل التكرارات، نزيد الوزن.' : 'حاول أن تزيد قليلاً في كل مرة.') : null

export const PROGRESS = {
  empty: 'بعد أول تمرين، ترى هنا كم زادت أوزانك.', noSets: 'اكتب مجموعاتك وأنت تتمرّن، وترى هنا كم زادت أوزانك.',
  sentence, under, amount, chart: (from: string, to: string, days: number) => `من ${from} إلى ${to} خلال ${n.during(days)}`, point: (day: string, value: string) => `${day}: ${value}`, tapChart: 'اضغط على الرسم لترى كل يوم.',
  other: 'اختر تمريناً آخر', which: 'أي تمرين؟', now: 'اليوم',
  month: (days: number) => (days === 0 ? 'لم تتمرّن هذا الشهر بعد' : `تمرّنت ${n.trainedDays(days)} هذا الشهر`),
  bests: 'أفضل أرقامك', sets: 'مجموعات عضلاتك', past: 'تمارينك السابقة',
  best: {
    none: 'بعد أول تمرين، تجد هنا أفضل أرقامك.', heaviest: 'أثقل وزن', most: 'أكثر عدد', least: 'أقل مساعدة', on: (day: string) => `يوم ${day}`,
    estimate: (w: Grams, each: boolean) => `لو لعبت تكراراً واحداً فقط، فقد ترفع نحو ${kg(w, each)}.`, estimateLine: 'هذا حساب تقريبي من مجموعاتك، وقد يخطئ. لا تجرّبه وحدك.', show: 'شاهد الرسم',
  },
  week: {
    none: 'بعد أول تمرين، ترى هنا كم مجموعة تلعب لكل جزء من جسمك.',
    line: (weeks: number) => (weeks < 2 ? 'مجموعاتك في هذا الأسبوع.' : `مجموعاتك في الأسبوع، من آخر ${weeks === 2 ? 'أسبوعين' : `${weeks} أسابيع`}.`),
    number: (x: number) => String(Math.round(x * 2) / 2), tap: 'اضغط على أي جزء لترى عضلاته.', enough: 'كم مجموعة تكفي؟',
    part: (name: string, sets: string) => `${name}: ${sets}`, parts: { chest: 'صدر', back: 'ظهر', shoulders: 'كتف', arms: 'ذراع', legs: 'أرجل', core: 'بطن' } satisfies Record<Part, string>,
    why: ['نحو 10 مجموعات للعضلة في الأسبوع رقم شائع لمن يريد عضلات أكبر.', 'أقل من ذلك ينفعك أيضاً، خصوصاً في البداية. وكل مجموعة بعدها تفيدك أقل من التي قبلها.', 'نحسب مجموعة كاملة للعضلة التي تعمل أكثر، ونصف مجموعة للتي تساعد.'],
  },
}
export const RECORD = {
  none: 'لا توجد تمارين بعد.', fix: 'اضغط على أي تمرين لتصحّحه.', byHand: 'كتبت هذا اليوم بدون تفاصيل. تقدر أن تضيف ما لعبته.', noDetails: 'بدون تفاصيل', open: 'افتحه أو صحّحه',
  whatElse: 'ماذا لعبت أيضاً؟', addIt: 'أضفه', added: (what: string) => `أضفنا ${what}.`, add: 'أضف تمريناً نسيته', remembered: 'نكتبه في سجلّك فقط. اقتراحاتنا والرسم يعتمدان على ما تكتبه وقت التمرين.',
  remove: 'احذف هذا التمرين', removeAsk: 'هل تحذفه؟', removeLine: 'يخرج من سجلّك ومن الرسم، وقد تتغيّر الأوزان التي نقترحها.', yes: 'نعم، احذفه', no: 'لا، أبقه',
  sameWeight: 'وزن واحد لكل المجموعات', eachWeight: 'لم يكن الوزن نفسه في كل مجموعة', removeSet: (i: number) => `احذف المجموعة ${i}`, addSet: 'أضف مجموعة نسيتها',
}
const PROBLEMS: Record<Problem | 'unread', readonly [string, string]> = {
  notOurs: ['هذا الملف ليس نسخة من هذا التطبيق.', 'ابحث عن ملف يبدأ اسمه بـ training-log.'], broken: ['الملف ناقص أو تغيّر ما فيه.', 'جرّب نسخة أخرى. لم نغيّر شيئاً على هاتفك.'],
  newer: ['هذه النسخة من إصدار أحدث.', 'حدّث التطبيق أولاً، ثم أعد المحاولة.'], unread: ['لم نستطع قراءة الملف.', 'انقله إلى هاتفك أولاً، ثم أعد المحاولة.'],
}
export const BACKUP = {
  title: 'نسخة احتياطية', last: (days: number | null) => (days === null ? 'لم تحفظ نسخة بعد' : `آخر نسخة: ${n.ago(days)}`), have: 'عندي نسخة احتياطية',
  why: 'تمارينك محفوظة على هذا الهاتف فقط. إذا ضاع الهاتف أو مُسح المتصفح، ترجعها من هذه النسخة.', whyPhone: 'تمارينك محفوظة على هذا الهاتف فقط. إذا ضاع الهاتف أو حُذف التطبيق، ترجعها من هذه النسخة.', whySynced: 'تمارينك محفوظة في حسابك أيضاً. هذه نسخة زائدة تبقى عندك أنت.',
  save: 'احفظ نسخة', saved: 'حفظناها. تجدها في ملفات هاتفك، في «التنزيلات».', savedThere: 'حفظناها في المكان الذي اخترته.', notSaved: 'لم نستطع حفظها. جرّب مرة أخرى.', send: 'أرسل النسخة إلى مكان آخر', sendLine: 'مثل بريدك، حتى تبقى معك إن ضاع الهاتف', sent: 'أرسلنا النسخة.', failed: 'لم نستطع إرسالها. جرّب «احفظ نسخة».',
  restore: 'استرجع نسخة', restoreLine: 'أضف تمارينك من ملف حفظته', table: 'جدول لبرنامج إكسل', tableLine: 'كل مجموعاتك في ملف CSV', head: ['اليوم', 'التمرين', 'الحركة', 'المجموعة', n.UNIT, 'تكرارات', 'ثوانٍ'],
  pick: 'اختر الملف', pickLine: 'اختر الملف الذي حفظته من قبل. اسمه يبدأ بـ training-log.', adds: 'نضيف ما في الملف إلى هاتفك، ولا نحذف منه شيئاً.', problems: PROBLEMS, another: 'اختر ملفاً آخر',
  made: (day: string) => `نسخة يوم ${day}`,
  fresh: (x: number) => (x === 0 ? 'كل ما في هذه النسخة موجود على هاتفك.' : x === 1 ? 'فيها تمرين واحد ليس على هذا الهاتف.' : x === 2 ? 'فيها تمرينان ليسا على هذا الهاتف.' : `فيها ${n.exercises(x)} ليست على هذا الهاتف.`),
  empty: 'ليس فيها أي تمرين بعد، لكن فيها جدولك.', add: 'أضف ما فيها', done: 'أرجعنا تمارينك',
}
