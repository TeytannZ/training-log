// Numbers with their words. Arabic has six forms, and the browser knows which one fits.
import { weekday } from '../../domain/days'
import type { Day, Grams, Kind, SetRecord } from '../../domain/types'
import { shown } from '../../domain/units'
import { choices } from '../../platform/choices'

type Forms = readonly [zero: string, one: string, two: string, few: string, many: string, other: string]
const RULES = new Intl.PluralRules('ar')
const ORDER = ['zero', 'one', 'two', 'few', 'many', 'other'] as const
/** The word alone, for a big number standing above it */
const word = (n: number, f: Forms): string => f[ORDER.indexOf(RULES.select(n))]!.replace('# ', '')
const count = (n: number, f: Forms): string => f[ORDER.indexOf(RULES.select(n))]!.replace('#', String(n))

const REPS: Forms = ['# تكرار', 'تكرار واحد', 'تكراران', '# تكرارات', '# تكراراً', '# تكرار']
const SETS: Forms = ['# مجموعة', 'مجموعة واحدة', 'مجموعتان', '# مجموعات', '# مجموعة', '# مجموعة']
const SECONDS: Forms = ['# ثانية', 'ثانية واحدة', 'ثانيتان', '# ثوانٍ', '# ثانية', '# ثانية']
const MINUTES: Forms = ['# دقيقة', 'دقيقة واحدة', 'دقيقتان', '# دقائق', '# دقيقة', '# دقيقة']
const DAYS: Forms = ['# يوم', 'يوم واحد', 'يومان', '# أيام', '# يوماً', '# يوم']
const EXERCISES: Forms = ['بدون تمارين', 'تمرين واحد', 'تمرينان', '# تمارين', '# تمريناً', '# تمرين']
const QUESTIONS: Forms = ['# سؤال', 'سؤال واحد', 'سؤالان', '# أسئلة', '# سؤالاً', '# سؤال']
export const questions = (n: number): string => count(n, QUESTIONS)
export const days = (n: number): string => count(n, DAYS)
export const exercises = (n: number): string => count(n, EXERCISES)
export const reps = (n: number): string => count(n, REPS)
export const sets = (n: number): string => count(n, SETS)
export const seconds = (n: number): string => count(n, SECONDS)
export const times = (minutes: number): string => count(minutes, MINUTES)

// After a verb, "you gained ..." and "you trained ...", two forms change
const GAINED_REPS: Forms = ['# تكرار', 'تكراراً واحداً', 'تكرارين', '# تكرارات', '# تكراراً', '# تكرار']
const GAINED_SECONDS: Forms = ['# ثانية', 'ثانية واحدة', 'ثانيتين', '# ثوانٍ', '# ثانية', '# ثانية']
const TRAINED_DAYS: Forms = ['# يوم', 'يوماً واحداً', 'يومين', '# أيام', '# يوماً', '# يوم']
const IN_DAYS: Forms = ['# يوم', 'يوم واحد', 'يومين', '# أيام', '# يوماً', '# يوم']
const IN_WEEKS: Forms = ['# أسبوع', 'أسبوع', 'أسبوعين', '# أسابيع', '# أسبوعاً', '# أسبوع']
const IN_MONTHS: Forms = ['# شهر', 'شهر', 'شهرين', '# أشهر', '# شهراً', '# شهر']
export const gained = (n: number, kind: Kind): string => count(n, kind === 'timed' ? GAINED_SECONDS : GAINED_REPS)
export const trainedDays = (n: number): string => count(n, TRAINED_DAYS)
/** After "خلال" */
export const during = (d: number): string =>
  d < 7 ? count(d, IN_DAYS) : d < 60 ? count(Math.round(d / 7), IN_WEEKS) : d < 345 ? count(Math.round(d / 30.4), IN_MONTHS) : 'سنة'

/** Under a big number: "2" then "تكرار" */
const under = (n: number, f: Forms): string => (n <= 2 ? f[0].replace('# ', '') : word(n, f))
export const repsWord = (n: number, kind: Kind): string => under(n, kind === 'timed' ? SECONDS : REPS)
export const setsWord = (n: number): string => under(n, SETS)

/** In the gym people say باوند, also where school says رطل */
export const UNIT: string = choices.unit === 'lb' ? 'باوند' : 'كيلو'
export const weight = (g: Grams): string => String(shown(g, choices.unit))
export const kilos = (g: Grams): string => `${weight(g)} ${UNIT}`
/** A number that stands alone. Written by a word file, so its digits follow the choice */
export const plain = (n: number): string => String(n)
export const list = (all: readonly string[]): string => all.join('، ')
export const clock = (s: number): string => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

const from = (d: number): string =>
  d === 2 ? 'قبل يومين' : d <= 10 ? `قبل ${d} أيام` : d < 14 ? `قبل ${d} يوماً` : d < 21 ? 'قبل أسبوعين'
    : d < 28 ? 'قبل 3 أسابيع' : d < 60 ? 'قبل شهر تقريباً' : 'قبل شهرين أو أكثر'
export const ago = (d: number): string => (d <= 0 ? 'اليوم' : d === 1 ? 'أمس' : from(d))
export const soon = (d: number): string => (d <= 0 ? 'اليوم' : d === 1 ? 'غداً' : 'بعد غد')

export const WEEKDAYS: readonly string[] = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
export const SHORT_DAYS: readonly string[] = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت']
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'] as const
export const date = (day: Day): { weekday: string; day: number; month: string } => ({
  weekday: WEEKDAYS[weekday(day)]!, day: Number(day.slice(8)), month: MONTHS[Number(day.slice(5, 7)) - 1]!,
})

/** "20 ديسمبر", with the year only when it is another one */
export const dayMonth = (day: Day, today: Day): string => {
  const d = date(day)
  return [d.day, d.month, ...(day.slice(0, 4) === today.slice(0, 4) ? [] : [day.slice(0, 4)])].join(' ')
}
export const monthYear = (day: Day): string => `${date(day).month} ${day.slice(0, 4)}`
/** "60 كيلو، 8 تكرارات" */
export const oneSet = (load: Grams, n: number, kind: Kind): string =>
  list([...(kind === 'weight' || kind === 'assisted' ? [kilos(load)] : []), (kind === 'timed' ? seconds : reps)(n)])

/** "3 مجموعات، 10 تكرارات، 60 كيلو" */
export const setsDone = (log: readonly SetRecord[], kind: Kind): string => {
  const n = log.map((s) => s.count)
  const same = n.every((x) => x === n[0])
  const how = same ? (kind === 'timed' ? seconds : reps)(n[0] ?? 0) : n.join(' ثم ')
  const last = log.at(-1)
  return list([sets(log.length), how, ...(last && (kind === 'weight' || kind === 'assisted') ? [kilos(last.weight)] : [])])
}
