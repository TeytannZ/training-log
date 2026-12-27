// Which screen is open lives in the address (#/workout), so the phone's back button and a reload both work.
import { useSyncExternalStore } from 'react'

export const TABS = ['today', 'plan', 'learn', 'progress'] as const
export type Tab = (typeof TABS)[number]
/** id: which workout, exercise, question, or the text of a shared schedule */
export interface Route { at: Tab | (typeof MORE)[number]; id?: string }
const MORE = ['warmup', 'workout', 'finish', 'setup', 'edit', 'library', 'exercise', 'own', 'share', 'get', 'account', 'gym', 'lesson', 'round', 'topic', 'question', 'bests', 'sets', 'past', 'record', 'backup', 'restore', 'me', 'people', 'kept', 'install'] as const

const NAMES: readonly string[] = [...TABS, ...MORE]
export const read = (hash: string): Route => {
  const [at = '', id] = hash.replace(/^#\/?/, '').split('/')
  return NAMES.includes(at) ? ({ at, ...(id ? { id } : {}) } as Route) : { at: 'today' }
}
const write = (r: Route): string => `#/${r.at}${r.id ? `/${r.id}` : ''}`

const watch = (changed: () => void): (() => void) => {
  addEventListener('popstate', changed)
  addEventListener('hashchange', changed)
  return () => { removeEventListener('popstate', changed); removeEventListener('hashchange', changed) }
}
const depth = (): number => (typeof history.state === 'number' ? history.state : 0)
/** To the screen before this one. A screen that was opened from a link has none, so it goes up instead */
export const back = (up: Route): void => { if (depth() > 0) history.back(); else go(up, true) }
/** instead: the screen left behind can't be reached with the back button */
export const go = (r: Route, instead = false): void => {
  if (write(r) === location.hash) return
  const deep = depth()
  history[instead ? 'replaceState' : 'pushState'](instead ? deep : deep + 1, '', write(r))
  dispatchEvent(new PopStateEvent('popstate'))
}
export const useRoute = (): Route => read(useSyncExternalStore(watch, () => location.hash))
