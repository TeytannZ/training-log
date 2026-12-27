// The language, the unit and the digits of this phone. They are read before anything else, because every word and every weight
// needs them, also before signing in. So they stay on the phone, and choosing opens the app again.
import type { Unit } from '../domain/types'

export interface Choices { language: 'ar' | 'en'; unit: Unit; /** Only in Arabic. English always has 123 */ digits: '123' | '١٢٣' }
const KEY = 'choices'
const oneOf = <T>(x: unknown, all: readonly [T, ...T[]]): T => all.find((a) => a === x) ?? all[0]
const read = (): Choices => {
  let kept: Partial<Record<keyof Choices, unknown>> = {}
  // Private windows may refuse, and then the usual ones are used
  try { kept = (JSON.parse(localStorage.getItem(KEY) ?? '{}') as typeof kept | null) ?? {} } catch { /* the usual ones */ }
  return { language: oneOf(kept.language, ['ar', 'en']), unit: oneOf(kept.unit, ['kg', 'lb']), digits: oneOf(kept.digits, ['123', '١٢٣']) }
}
export const choices: Readonly<Choices> = read()
export const choose = (x: Partial<Choices>): void => {
  try { localStorage.setItem(KEY, JSON.stringify({ ...choices, ...x })) } catch { return }
  location.reload()
}
