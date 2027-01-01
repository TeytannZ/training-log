// The colours of the app. They belong to this phone, and stand on the page before the first screen is drawn, so nothing flashes.
// The colours themselves: src/ui/styles/base.css and themes.css, and src/stage/colours.ts for the 3D pictures.
import { useSyncExternalStore } from 'react'
import { COLOURS, type Colours } from './colour-names'

const KEY = 'colours'
const read = (): Colours => {
  // Private windows may refuse, and then the usual ones are used
  try { const kept = localStorage.getItem(KEY); return COLOURS.find((c) => c === kept) ?? COLOURS[0] } catch { return COLOURS[0] }
}
let colours = read()
let look: 'light' | 'dark' | null = null
const night = matchMedia('(prefers-color-scheme: dark)')
const watchers = new Set<() => void>()
const show = (): void => {
  const root = document.documentElement
  root.dataset.colours = colours
  root.dataset.theme = look ?? (night.matches ? 'dark' : 'light')
  const stage = getComputedStyle(root).getPropertyValue('--stage').trim()
  if (stage) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', stage)
  for (const w of watchers) w()
}
night.addEventListener('change', show)
show()

export const coloursNow = (): Colours => colours
export const setColours = (x: Colours): void => {
  colours = x
  try { localStorage.setItem(KEY, x) } catch { /* they stay until the app closes */ }
  show()
}
/** Light or dark. null: the phone decides */
export const setLook = (x: 'light' | 'dark' | null): void => { if (x !== look) { look = x; show() } }
const watch = (tell: () => void): (() => void) => { watchers.add(tell); return () => { watchers.delete(tell) } }
export const useColours = (): Colours => useSyncExternalStore(watch, coloursNow)
/** What is on the screen now */
export const useLight = (): 'light' | 'dark' => useSyncExternalStore(watch, () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'))
