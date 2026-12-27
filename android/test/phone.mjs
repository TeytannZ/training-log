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
const OLD = 'rm -f /sdcard/screen.xml; '
const LOOK = 'uiautomator dump /sdcard/screen.xml >/dev/null 2>&1'
const FOUND = '; cat /sdcard/screen.xml 2>/dev/null || true'
/** What stands on the screen. Android's tool first waits for one second without any change, and our countdown changes every second.
    still: the notification bar stands still for that second, and goes on before the tool reads it */
const screen = (still = false) => shell(still
  ? `${OLD}P=$(pidof com.android.systemui); kill -STOP $P; ${LOOK} & sleep 3; kill -CONT $P; wait${FOUND}`
  : `${OLD}${LOOK}${FOUND}`)
/** Taps something that isn't part of our page: Android's own questions, the buttons of a notification */
export const tapText = (/** @type {RegExp} */ text, seconds = 20, still = false) => until(`${text} to tap`, () => {
  for (const [node] of screen(still).matchAll(/<node [^>]*>/g)) {
    const words = [...node.matchAll(/ (?:text|content-desc)="([^"]*)"/g)].map((x) => x[1])
    const at = node.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/)
    if (!at || !words.some((w) => text.test(w))) continue
    const [, a, b, c, d] = at.map(Number)
    shell(`input tap ${Math.round((a + c) / 2)} ${Math.round((b + d) / 2)}`)
    return true
  }
  return false
}, seconds)
export const seesText = (/** @type {RegExp} */ text, still = false) => text.test(screen(still))
/** Our notifications, as Android lists them */
export const notices = (/** @type {string} */ app) => shell('dumpsys notification --noredact').split('NotificationRecord(').slice(1).filter((x) => x.includes(`pkg=${app} `) && x.includes('key='))
/** Presses a button of a notification, as a person does: from the home screen, in the panel that comes from the top */
export const pressNotice = async (/** @type {RegExp} */ button, /** @type {string} */ picture) => {
  shell('input keyevent KEYCODE_HOME')
  await wait(1000)
  shell('cmd statusbar expand-notifications')
  // TEMPORARY: which way of looking works?
  for (const [name, line] of [
    ['plain', 'uiautomator dump /sdcard/try.xml 2>&1'],
    ['still 3', 'P=$(pidof com.android.systemui); echo pid $P; kill -STOP $P; uiautomator dump /sdcard/try.xml 2>&1 & sleep 3; kill -CONT $P; wait'],
    ['still 5', 'P=$(pidof com.android.systemui); kill -STOP $P; uiautomator dump /sdcard/try.xml 2>&1 & sleep 5; kill -CONT $P; wait'],
    ['plain again', 'uiautomator dump /sdcard/try.xml 2>&1'],
    ['events', 'timeout 4 uiautomator events 2>&1 | grep -oE "EventType: [A-Z_]+|PackageName: [a-z.]+" | sort | uniq -c | head -20'],
  ]) {
    const from = Date.now()
    let said = ''
    try { said = shell(`rm -f /sdcard/try.xml; ${line}`) } catch (e) { said = String(e).slice(0, 300) }
    const words = [...shell('cat /sdcard/try.xml 2>/dev/null || true').matchAll(/ (?:text|content-desc)="([^"]+)"/g)].map((x) => x[1])
    console.log(`TRY ${name}: ${Date.now() - from} ms, said ${JSON.stringify(said.trim())}, sees ${JSON.stringify(words.slice(0, 60))}`)
  }
  console.log('TRY focus', shell('dumpsys window | grep -E "mCurrentFocus|mFocusedApp" || true').trim())
  await until(`${button} in the panel`, async () => {
    if (seesText(new RegExp(`(text|content-desc)="${button.source.replace(/^\^|\$$/g, '')}"`), true)) return true
    // A quiet notification may be folded
    await tapText(/^Expand$/, 0, true).catch(() => shell('cmd statusbar expand-notifications'))
    return false
  }, 40)
  photo(picture)
  await tapText(button, 20, true)
  await wait(500)
  shell('cmd statusbar collapse')
}
export const lock = () => shell('input keyevent KEYCODE_SLEEP')
export const unlock = () => shell('input keyevent KEYCODE_WAKEUP; wm dismiss-keyguard')
