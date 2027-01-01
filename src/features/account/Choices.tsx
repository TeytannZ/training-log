// Language, kilos or pounds, and digits. They belong to this phone, and the app opens again with them (platform/choices.ts).
import type { ReactNode } from 'react'
import { t } from '../../i18n'
import { choices, choose, type Choices } from '../../platform/choices'
import { Sheet } from '../../ui/parts'

const a = t.account
export type Asked = keyof Choices
/** Each language is written in itself, so nobody gets lost in one they can't read */
const NAMES = { ar: 'العربية', en: 'English' } as const
const DIGITS = { '123': '1 2 3', '١٢٣': '١ ٢ ٣' } as const

export const choiceRows = (row: (name: string, line: string, tap: () => void) => ReactNode, open: (x: Asked) => void): ReactNode => (
  <>
    {row(`${a.language} (${a.twoLanguages})`, NAMES[choices.language], () => open('language'))}
    {row(a.unit, a.units[choices.unit], () => open('unit'))}
    {choices.language === 'ar' ? row(a.digits, DIGITS[choices.digits], () => open('digits')) : null}
  </>
)
/** What is chosen now, in one line */
export const chosen = (): string => t.num.list([NAMES[choices.language], a.units[choices.unit], ...(choices.language === 'ar' ? [DIGITS[choices.digits]] : [])])
const Options = <K extends Asked>({ of, names }: { of: K; names: Readonly<Record<string, string>> }) => Object.entries(names).map(([x, name]) => (
  <button key={x} type="button" className="option" {...(of === 'language' ? { lang: x } : {})} aria-pressed={x === choices[of]} onClick={() => choose({ [of]: x })}>{name}</button>
))
export const ChoiceSheet = ({ of, onClose }: { of: Asked; onClose: () => void }) => (
  <Sheet title={a[of]} onClose={onClose}>
    <Options of={of} names={of === 'language' ? NAMES : of === 'unit' ? a.units : DIGITS} />
    {of === 'unit' ? <p className="soft" style={{ marginTop: 12 }}>{a.unitLine}</p> : null}
  </Sheet>
)
/** Before signing in there are no settings yet */
export const OtherLanguage = ({ className = '' }: { className?: string }) => {
  const other = choices.language === 'ar' ? 'en' : 'ar'
  return <button type="button" lang={other} className={`other-language ${className}`} onClick={() => choose({ language: other })}>{NAMES[other]}</button>
}
