// Which screen is open lives in the address (#/workout), so the phone's back button and a reload both work.
import { useSyncExternalStore } from 'react'

export const TABS = ['today', 'plan', 'learn', 'progress'] as const
export type Tab = (typeof TABS)[number]
export type Route = { at: Tab | 'warmup' | 'workout' } | { at: 'finish'; id: string } | { at: 'setup'; step: number }

const NAMES: readonly string[] = [...TABS, 'warmup', 'workout']
export const read = (hash: string): Route => {
  const [at = '', id] = hash.replace(/^#\/?/, '').split('/')
  if (at === 'finish' && id) return { at, id }
  if (at === 'setup') return { at, step: Number(id) || 0 }
  return NAMES.includes(at) ? ({ at } as Route) : { at: 'today' }
}
const write = (r: Route): string => (r.at === 'finish' ? `#/finish/${r.id}` : r.at === 'setup' ? `#/setup/${r.step}` : `#/${r.at}`)

const watch = (changed: () => void): (() => void) => {
  addEventListener('popstate', changed)
  addEventListener('hashchange', changed)
  return () => { removeEventListener('popstate', changed); removeEventListener('hashchange', changed) }
}
/** instead: the screen left behind can't be reached with the back button */
export const go = (r: Route, instead = false): void => {
  if (write(r) === location.hash) return
  history[instead ? 'replaceState' : 'pushState'](null, '', write(r))
  dispatchEvent(new PopStateEvent('popstate'))
}
export const useRoute = (): Route => read(useSyncExternalStore(watch, () => location.hash))
