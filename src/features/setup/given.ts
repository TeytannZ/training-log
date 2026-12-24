import type { Shared } from '../../domain/share'

/** The schedule that someone sent, kept while a new person answers the questions. Only in memory: a reload opens the link again */
let now: Shared | null = null
export const given = { get: (): Shared | null => now, set: (s: Shared | null): void => { now = s } }
