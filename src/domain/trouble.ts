// Why the phone and the server are not the same yet. Each reason needs another answer from the person, or none.
/** offline: we try again by ourselves. full: today's free amount is used up, tomorrow again. signIn: Google wants a new sign-in.
 * newer: another phone has a later version of the app. refused: the server says no, though the person is approved */
export type Trouble = 'offline' | 'full' | 'signIn' | 'newer' | 'refused'

const SIGN_IN = ['unauthenticated', 'auth/user-token-expired', 'auth/invalid-user-token', 'auth/user-disabled', 'auth/user-not-found', 'auth/requires-recent-login']
export const troubleOf = (e: unknown): Trouble => {
  const code = String((e as { code?: unknown } | null)?.code ?? '')
  if (code === 'newer') return 'newer'
  if (code === 'resource-exhausted') return 'full'
  if (code === 'permission-denied' || code === 'invalid-argument') return 'refused'
  return SIGN_IN.includes(code) || code === 'other' ? 'signIn' : 'offline'
}
/** Seconds until the next try, longer each time */
export const pause = (failed: number): number => [5, 15, 60, 300][failed - 1] ?? 900

/** Why nobody is signed in after a tap. closed: the person closed the window. blocked: the browser didn't open it */
export type NotIn = 'closed' | 'blocked' | 'offline' | 'other' | 'failed'
export const notInOf = (e: unknown): NotIn => {
  const code = String((e as { code?: unknown } | null)?.code ?? '')
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request' || code === 'auth/user-cancelled') return 'closed'
  if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment' || code === 'auth/web-storage-unsupported') return 'blocked'
  if (code === 'auth/network-request-failed' || code === 'unavailable') return 'offline'
  return code === 'other' ? 'other' : 'failed'
}
