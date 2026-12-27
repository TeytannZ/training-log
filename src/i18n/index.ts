// The words the screens use, in the language of this phone. English has exactly the shape of the Arabic, and TypeScript checks it.
// Many screens read their words once while the app opens, so another language opens the app again (platform/choices.ts).
import { choices } from '../platform/choices'
import { ar } from './ar/app'
import { withArabicDigits } from './digits'
import { en } from './en/app'

export type Words = typeof ar
export const t: Words = choices.language === 'en' ? en : choices.digits === '123' ? ar : withArabicDigits(ar)
