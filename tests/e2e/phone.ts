// A made-up Android phone around the page. The page talks to it through Capacitor's real bridge, so only the Android side is invented.
import { readFileSync } from 'node:fs'
import type { Page } from '@playwright/test'

const BRIDGE = readFileSync('node_modules/@capacitor/android/capacitor/src/main/assets/native-bridge.js', 'utf8')
const METHODS = ['setLanguage', 'setRest', 'clearRest', 'restNow', 'notifications', 'askNotifications', 'openSettings', 'remind', 'saveFile', 'shareFile', 'shareText', 'signIn', 'lookForUpdate', 'installUpdate', 'addListener', 'removeListener']
type Answers = Record<string, unknown>
/** answers: what the phone says to each question. Without one it says nothing special */
export const onPhone = async (page: Page, answers: Answers = {}): Promise<void> => {
  await page.addInitScript(({ first, names }) => {
    const w = window as unknown as { calls: [string, unknown][]; answers: Answers; listeners: Record<string, string>; Capacitor: { fromNative: (x: unknown) => void; PluginHeaders: unknown }; androidBridge: unknown }
    w.calls = []
    w.answers = { notifications: { allowed: 'yes' }, askNotifications: { allowed: 'yes' }, saveFile: { saved: true }, lookForUpdate: { state: 'none' }, ...first }
    w.listeners = {}
    w.androidBridge = { postMessage: (text: string) => {
      const { callbackId, methodName, options } = JSON.parse(text) as { callbackId: string; methodName: string; options: { eventName?: string } }
      if (methodName === 'addListener') { w.listeners[options.eventName!] = callbackId; return }
      w.calls.push([methodName, options])
      const data = w.answers[methodName] ?? {}
      setTimeout(() => w.Capacitor.fromNative({ callbackId, pluginId: 'Phone', methodName, success: true, data }), 0)
    } }
    ;(window as unknown as { made: unknown }).made = names.map((name) => ({ name, rtype: name === 'addListener' ? 'callback' : 'promise' }))
  }, { first: answers, names: METHODS })
  await page.addInitScript({ content: `${BRIDGE};window.Capacitor.PluginHeaders=[{name:'Phone',methods:window.made}]` })
}
interface Made { calls: [string, never][]; answers: Answers; listeners: Record<string, string>; Capacitor: { fromNative: (x: unknown) => void } }
/** The last thing the page asked for by this name */
export const lastCall = (page: Page, name: string): Promise<unknown> => page.evaluate((n) => (window as unknown as Made).calls.findLast(([x]) => x === n)?.[1] ?? null, name)
export const answer = (page: Page, name: string, data: unknown): Promise<void> => page.evaluate(([n, d]) => { (window as unknown as Made).answers[n as string] = d }, [name, data])
export const tell = (page: Page, event: string, data: unknown = {}): Promise<void> => page.evaluate(([e, d]) => {
  const w = window as unknown as Made
  w.Capacitor.fromNative({ callbackId: w.listeners[e as string], pluginId: 'Phone', methodName: 'addListener', success: true, save: true, data: d })
}, [event, data])
