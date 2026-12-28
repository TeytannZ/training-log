// Small helpers to use the emulator like a person: tap, lock, look at what stands in the notifications.
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'

const run = (/** @type {string[]} */ args, options = {}) => execFileSync('adb', args, { encoding: 'utf8', maxBuffer: 64e6, ...options })
export const shell = (/** @type {string} */ line) => run(['shell', line])
export const adb = (/** @type {string[]} */ ...args) => run(args)
export const wait = (/** @type {number} */ ms) => new Promise((ok) => { setTimeout(ok, ms) })
/** Tries again until it holds, and says what was hoped for when it never does */
export const until = async (/** @type {string} */ hope, /** @type {() => unknown} */ check, seconds = 20) => {
  const end = Date.now() + seconds * 1000
  for (;;) {
    let last
    try { const x = await check(); if (x) return x } catch (e) { last = e }
    if (Date.now() > end) throw new Error(`Never happened: ${hope}${last ? ` (${last})` : ''}`)
    await wait(500)
  }
}
export const photo = (/** @type {string} */ name) => {
  mkdirSync('test-results', { recursive: true })
  writeFileSync(`test-results/${name}.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 64e6 }))
}
/** Empty when Android could not look. Its tool first waits for one second without any change on the screen, 10 seconds at most */
const screen = () => shell('rm -f /sdcard/screen.xml; uiautomator dump /sdcard/screen.xml >/dev/null 2>&1; cat /sdcard/screen.xml 2>/dev/null || true')
/** Where each word of the panel stood when it was last seen. Our page has the same words elsewhere, so only the panel counts @type {Map<string, string>} */
const places = new Map()
/** Once, on Android 14, no look worked in 200 seconds, though the panel stood there with both buttons. So these are their places,
    measured on the pictures of 28 December 2026. The made-up phone is always the same, and both Androids put them there */
const MEASURED = [['30 ثانية أخرى', '450 1045'], ['ابدأ الآن', '230 1045']]
const tapOn = (/** @type {string} */ seen, /** @type {RegExp} */ text, inPanel = false) => {
  let tapped = false
  for (const [node] of seen.matchAll(/<node [^>]*>/g)) {
    const words = [...node.matchAll(/ (?:text|content-desc)="([^"]*)"/g)].map((x) => x[1])
    const at = node.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/)
    if (!at) continue
    const [, a, b, c, d] = at.map(Number)
    const place = `${Math.round((a + c) / 2)} ${Math.round((b + d) / 2)}`
    for (const w of words) if (w && inPanel) places.set(w, place)
    if (tapped || !words.some((w) => text.test(w))) continue
    shell(`input tap ${place}`)
    tapped = true
  }
  return tapped
}
/** Taps something that isn't part of our page: Android's own questions, the buttons of a notification */
export const tapText = (/** @type {RegExp} */ text, seconds = 20) => until(`${text} to tap`, () => tapOn(screen(), text), seconds)
export const seesText = (/** @type {RegExp} */ text) => text.test(screen())
/** Our notifications, as Android lists them */
export const notices = (/** @type {string} */ app) => shell('dumpsys notification --noredact').split('NotificationRecord(').slice(1).filter((x) => x.includes(`pkg=${app} `) && x.includes('key='))
/** Presses a button of a notification, as a person does: from the home screen, in the panel that comes from the top.
    The countdown changes every second, so only about every second look works. Each one that works is used at once.
    After three looks that failed it taps where the button stood before, or after five where it was measured.
    A wrong place can't pass, because the caller checks what the tap did.
    The rest must last longer than the tries */
export const pressNotice = async (/** @type {RegExp} */ button, /** @type {string} */ picture) => {
  shell('input keyevent KEYCODE_HOME')
  await wait(1000)
  let looks = 0
  await until(`${button} in the panel`, () => {
    shell('cmd statusbar expand-notifications')
    const seen = screen()
    looks += 1
    if (seen) photo(picture)
    if (tapOn(seen, button, true)) return true
    const before = [...places, ...(looks >= 5 ? MEASURED : [])].find(([w]) => button.test(w))?.[1]
    if (looks >= 3 && before) { photo(picture); shell(`input tap ${before}`); return true }
    // A quiet notification may be folded
    tapOn(seen, /^Expand$/)
    return false
  }, 200)
  console.log(`     pressed after ${looks} looks`)
  await wait(500)
  shell('cmd statusbar collapse')
}
export const lock = () => shell('input keyevent KEYCODE_SLEEP')
export const unlock = () => shell('input keyevent KEYCODE_WAKEUP; wm dismiss-keyguard')
