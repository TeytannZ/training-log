// When a new version, already whole on the phone, may be mentioned. SPEC, "Updates".
const MINUTE = 60_000
/** Someone who has just opened the website gets the new version by itself next time */
const SOON = 10 * MINUTE
const DAY = 24 * 60 * MINUTE
export interface Moment {
  now: number
  /** When the app was opened, and when the person last said "later" */
  opened: number
  later: number | null
  /** A workout is open */
  training: boolean
  /** On one of the main screens, with nothing open over it */
  resting: boolean
  /** The website changes by itself at the next opening. The Android app doesn't */
  byItself: boolean
  /** The server no longer understands this version */
  syncWaits: boolean
}
export const mayTell = (m: Moment): boolean => {
  if (m.training || !m.resting) return false
  if (m.later !== null && m.now - m.later < DAY) return false
  return !m.byItself || m.syncWaits || m.now - m.opened >= SOON
}
