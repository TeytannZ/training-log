// Putting the website on the home screen. The browser offers its question early, so it is caught as soon as the app opens.
import { useSyncExternalStore } from 'react'
import { askNow, wayOf, type Way } from '../domain/install'
import { phone } from './phone'

interface Offer extends Event { prompt: () => Promise<{ outcome: 'accepted' | 'dismissed' }> }
const KEY = 'training-log-install'
/** How many times we asked. Kept apart from the person's data, because it belongs to this browser alone */
const times = (): number => { try { return Number(localStorage.getItem(KEY)) || 0 } catch { return 9 } }
const setTimes = (x: number): void => { try { localStorage.setItem(KEY, String(x)) } catch { /* A private window: it may ask again */ } }

let offer: Offer | null = null
const watchers = new Set<() => void>()
const changed = (): void => { for (const w of watchers) w() }
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e as Offer; changed() })
addEventListener('appinstalled', () => { offer = null; setTimes(9); changed() })

const asApp = (): boolean => phone !== null || matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
const now = (): Way => wayOf({ agent: navigator.userAgent, touch: navigator.maxTouchPoints, installed: asApp() || times() >= 9, canAsk: offer !== null })
const watch = (tell: () => void): (() => void) => { watchers.add(tell); return () => { watchers.delete(tell) } }
export const useWay = (): Way => useSyncExternalStore(watch, now)
export const shouldAsk = (when: 'first' | 'workout'): boolean => askNow(now(), times(), when)
export const asked = (): void => setTimes(times() + 1)
/** The website, open on an Android phone */
export const androidWebsite = phone === null && navigator.userAgent.includes('Android')
/** Shows the browser's own question. It can be shown once, and the browser gives a new one later */
export const askToInstall = async (): Promise<void> => {
  const it = offer
  if (!it) return
  await it.prompt()
  offer = null
  changed()
}
/** The same page in Chrome, from inside another Android app */
export const inChrome = (): string => `intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;end`
