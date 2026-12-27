import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { t } from '../i18n'
import { Icon } from './icons'

/** Opens from the bottom. The browser keeps the focus inside, and Escape or a tap outside closes it */
export const Sheet = ({ title, children, foot, onClose }: { title: string; children: ReactNode; foot?: ReactNode; onClose: () => void }) => {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  /** Only a press that also began outside closes it. A finger or mouse that slides out of a field must not */
  const outside = useRef(false)
  const body = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.showModal()
    // A long text without a button could not be scrolled with a keyboard in every browser
    const b = body.current
    if (b && b.scrollHeight > b.clientHeight && !b.querySelector('button, input, a')) b.tabIndex = 0
  }, [])
  return (
    <dialog ref={ref} className="sheet" aria-labelledby={id} onClose={onClose} onPointerDown={(e) => { outside.current = e.target === ref.current }} onClick={(e) => { if (e.target === ref.current && outside.current) onClose() }}>
      <div>
        <h1 id={id} tabIndex={-1} style={{ outline: 0 }}>{title}</h1>
        <div ref={body} className="sheet-body">{children}</div>
        {foot}
      </div>
    </dialog>
  )
}

export const Bar = ({ title, onBack, after }: { title: string; onBack?: () => void; after?: ReactNode }) => (
  <header className="bar">{onBack ? <button type="button" aria-label={t.back} onClick={onBack}><Icon name="back" /></button> : <span />}<span>{title}</span>{after ?? <span />}</header>
)
export const Switch = ({ on, title, line, onChange }: { on: boolean; title: string; line: string; onChange: (on: boolean) => void }) => (
  <button type="button" role="switch" aria-checked={on} className="row switch" onClick={() => onChange(!on)}><span><b>{title}</b>{line ? <small>{line}</small> : null}</span><i /></button>
)

interface StepProps { value: string; unit: string; less: string; more: string; onLess: () => void; onMore: () => void; onType?: () => void; typeLabel?: string; tone?: string }
export const Stepper = ({ value, unit, less, more, onLess, onMore, onType, typeLabel, tone = '' }: StepProps) => {
  const inside = <><strong><bdi>{value}</bdi></strong> <span>{unit}</span></>
  return (
    <div className={`step ${tone}`}>
      <button type="button" aria-label={less} onClick={onLess}>−</button>
      {onType ? <button type="button" className="value" aria-label={`${typeLabel}: ${value} ${unit}`} onClick={onType}>{inside}</button> : <span className="value" role="status">{inside}</span>}
      <button type="button" aria-label={more} onClick={onMore}>+</button>
    </div>
  )
}

export const Pips = ({ done, all, label }: { done: number; all: number; label?: string }) => (
  <span className="pips" {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
    {Array.from({ length: Math.max(done, all) }, (_, i) => <i key={i} className={`${i < done ? 'full' : ''} ${i >= all ? 'extra' : ''}`} />)}
  </span>
)

export const Alert = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="alert"><Icon name="warning" /><span><b>{title}</b>{children}</span></div>
)
export const Said = ({ children, onUndo }: { children: ReactNode; onUndo: () => void }) => (
  <p className="said" role="status"><Icon name="check" /><span>{children}</span><button type="button" onClick={onUndo}>{t.undo}</button></p>
)

/** A number typed by hand. Accepts ٠١٢ and a comma too */
export const readNumber = (text: string): number | null => {
  const plain = text.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/[٫,]/g, '.').trim()
  return /^\d{1,4}(\.\d{1,2})?$/.test(plain) ? Number(plain) : null
}
export const NumberSheet = ({ title, start, onSave, onClose }: { title: string; start: string; onSave: (n: number) => void; onClose: () => void }) => {
  const [text, setText] = useState(start)
  const n = readNumber(text)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => { input.current?.focus(); input.current?.select() }, [])
  return (
    <Sheet title={title} onClose={onClose} foot={<button type="submit" form="number" className="go" disabled={n === null}>{t.save}</button>}>
      <form id="number" onSubmit={(e) => { e.preventDefault(); if (n !== null) onSave(n) }}>
        <input className="keypad-input" aria-label={title} inputMode="decimal" autoComplete="off" value={text} onChange={(e) => setText(e.target.value)} ref={input} />
      </form>
    </Sheet>
  )
}
export const TextSheet = ({ title, start, most, onSave, onClose }: { title: string; start: string; most: number; onSave: (text: string) => void; onClose: () => void }) => {
  const [text, setText] = useState(start)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => { input.current?.focus() }, [])
  return (
    <Sheet title={title} onClose={onClose} foot={<button type="submit" form="text" className="go">{t.save}</button>}>
      <form id="text" className="field" onSubmit={(e) => { e.preventDefault(); onSave(text) }}><input aria-label={title} autoComplete="off" maxLength={most} value={text} onChange={(e) => setText(e.target.value)} ref={input} /></form>
    </Sheet>
  )
}
