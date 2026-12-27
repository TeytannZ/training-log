// The Android app's own abilities. On the website this is null. The other side is android/app/src/main/java, one class for each part.
import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core'
import type { AlarmNow } from '../domain/phone'
import type { Time } from '../domain/types'

export interface RestAlarm { key: string; ends: Time
  /** While resting: the title, and the set that comes next */
  title: string; next: string
  over: string; skip: string; more: string }
/** ready: whole on the phone and checked. ask: it waits for Wi-Fi for days already, so the person decides. bytes: its size */
export interface UpdateState { state: 'none' | 'ready' | 'ask'; bytes?: number; news?: Record<string, string> }
export interface Phone {
  /** For the few words Android writes by itself */
  setLanguage: (x: { language: 'ar' | 'en' }) => Promise<void>
  setRest: (rest: RestAlarm) => Promise<void>
  clearRest: () => Promise<void>
  /** Empty when no rest is running */
  restNow: () => Promise<Partial<AlarmNow>>
  /** May we show notifications? ask: nobody asked yet */
  notifications: () => Promise<{ allowed: 'yes' | 'no' | 'ask' }>
  askNotifications: () => Promise<{ allowed: 'yes' | 'no' | 'ask' }>
  openSettings: () => Promise<void>
  /** at 0 takes the reminder away */
  remind: (x: { at: Time; title: string; text: string }) => Promise<void>
  /** Opens Android's own "save as". saved false: the person changed their mind */
  saveFile: (x: { name: string; text: string; type: string }) => Promise<{ saved: boolean }>
  shareFile: (x: { name: string; text: string }) => Promise<void>
  shareText: (x: { text: string }) => Promise<void>
  /** Google's window. Refuses with the codes of domain/trouble */
  signIn: (x: { client: string }) => Promise<{ token: string }>
  /** Looks for a new version and downloads it. Answers when that is finished */
  lookForUpdate: (x: { anyNetwork: boolean }) => Promise<UpdateState>
  installUpdate: () => Promise<void>
  addListener: (name: 'rest', hear: () => void) => Promise<PluginListenerHandle>
}
export const phone: Phone | null = Capacitor.isNativePlatform() ? registerPlugin<Phone>('Phone') : null
