import type { ReactNode } from 'react'

/** A big clock, and light that drains out of the stage behind it */
export const Drain = ({ part, text, children, after }: { part: number; text: string; children?: ReactNode; after?: ReactNode }) => (
  <div className="drain">
    <i aria-hidden="true" style={{ transform: `scaleY(${Math.min(1, part).toFixed(4)})` }} />
    {children}
    <div className={`clock ${/\d/.test(text) ? '' : 'words'}`} role="timer">{text}</div>
    {after}
  </div>
)
