// The same thing was changed on two phones: which one stays? SPEC, "Saving and sync".
import type { Time } from './types'

/** same: nothing new came. take: only the server changed. mine, theirs: both changed, and this one is later */
export type Verdict = 'same' | 'take' | 'mine' | 'theirs'
/** Each number is when that copy was changed. base: the one that phone and server had in common */
export const judge = (mine: Time | null, theirs: Time, base: Time | null): Verdict => {
  if (theirs === base) return 'same'
  if (mine === null || mine === base || mine === theirs) return 'take'
  return theirs > mine ? 'theirs' : 'mine'
}
/** The earlier change waits this long for someone who wants it back */
export const KEEP_DAYS = 30
