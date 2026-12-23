// Numbers with their words. Arabic has six forms, and the browser knows which one fits.
import { weekday } from '../../domain/days'
import type { Day, Grams, Kind, SetRecord } from '../../domain/types'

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
export const reps = (n: number): string => count(n, REPS)
export const sets = (n: number): string => count(n, SETS)
export const seconds = (n: number): string => count(n, SECONDS)
export const times = (minutes: number): string => count(minutes, MINUTES)

/** Under a big number: "2" then "تكرار" */
const under = (n: number, f: Forms): string => (n <= 2 ? f[0].replace('# ', '') : word(n, f))
export const repsWord = (n: number, kind: Kind): string => under(n, kind === 'timed' ? SECONDS : REPS)
export const setsWord = (n: number): string => under(n, SETS)

export const weight = (g: Grams): string => String(Math.round(g / 10) / 100)
export const kilos = (g: Grams): string => `${weight(g)} كيلو`
export const clock = (s: number): string => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

const from = (days: number): string =>
  days === 2 ? 'قبل يومين' : days <= 10 ? `قبل ${days} أيام` : days < 14 ? `قبل ${days} يوماً` : days < 21 ? 'قبل أسبوعين'
    : days < 28 ? 'قبل 3 أسابيع' : days < 60 ? 'قبل شهر تقريباً' : 'قبل شهرين أو أكثر'
export const ago = (days: number): string => (days <= 0 ? 'اليوم' : days === 1 ? 'أمس' : from(days))
export const soon = (days: number): string => (days <= 0 ? 'اليوم' : days === 1 ? 'غداً' : 'بعد غد')

export const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'] as const
export const SHORT_DAYS = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'] as const
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'] as const
export const date = (day: Day): { weekday: string; day: number; month: string } => ({
  weekday: WEEKDAYS[weekday(day)]!, day: Number(day.slice(8)), month: MONTHS[Number(day.slice(5, 7)) - 1]!,
})

/** "3 مجموعات، 10 تكرارات، 60 كيلو" */
export const setsDone = (log: readonly SetRecord[], kind: Kind): string => {
  const n = log.map((s) => s.count)
  const same = n.every((x) => x === n[0])
  const how = same ? (kind === 'timed' ? seconds : reps)(n[0] ?? 0) : n.join(' ثم ')
  const last = log.at(-1)
  return [sets(log.length), how, ...(last && (kind === 'weight' || kind === 'assisted') ? [kilos(last.weight)] : [])].join('، ')
}
