// The time of the reminder on training days, "18:30". It belongs to this phone alone, so it is not part of the person's data.
import { useSyncExternalStore } from 'react'

const KEY = 'training-log-reminder'
const watchers = new Set<() => void>()
const now = (): string | null => { try { return localStorage.getItem(KEY) } catch { return null } }
export const setClock = (clock: string | null): void => {
  try { if (clock) localStorage.setItem(KEY, clock); else localStorage.removeItem(KEY) } catch { return }
  for (const w of watchers) w()
}
/** null: no reminder. That is how it starts */
export const useClock = (): string | null => useSyncExternalStore((tell) => { watchers.add(tell); return () => { watchers.delete(tell) } }, now)
