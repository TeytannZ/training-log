// The real Android app on an emulator, used from its first opening to its own update. Started by .github/workflows/ci.yml.
// The page is driven through the test build's debugging door, and Android itself as a person would.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { _android } from 'playwright'
import { adb, lock, notices, photo, pressNotice, seesText, shell, tapText, unlock, until, wait } from './phone.mjs'

const APP = 'io.github.teytannz.traininglog.test'
const [first, second] = ['first.apk', 'second.apk']
const step = async (/** @type {string} */ name, /** @type {() => Promise<void>} */ work) => {
  const from = Date.now()
  try { await work(); console.log(`ok   ${name} (${Math.round((Date.now() - from) / 1000)} s)`) } catch (e) {
    // The other steps still say something, so they go on
    failed.push(name)
    console.log(`FAIL ${name}\n${e}`)
    photo(`9-failed-${failed.length}`)
    console.log(notices(APP).map((x) => x.slice(0, 300)).join('\n'), store('rest'))
    console.log(shell(`logcat -d -t 5000 | grep -iE "AndroidRuntime|traininglog" | tail -40 | cut -c1-300 || true`))
    // A panel left open would cover the next steps
    shell('cmd statusbar collapse')
    await openApp().catch(() => {})
  }
}
/** @type {string[]} */
const failed = []

// ---- A made-up place for new versions. The first download breaks off in the middle
const body = readFileSync(second)
const codeOf = () => Number(shell(`dumpsys package ${APP}`).match(/versionCode=(\d+)/)[1])
/** The number of the offered version. 0: none. It stays the same after the update, as on the real place */
let offered = 0
const ranges = []
createServer((ask, answer) => {
  if (!offered) { answer.writeHead(404).end(); return }
  if (ask.url === '/update.json') { answer.end(JSON.stringify({ code: offered, sha256: createHash('sha256').update(body).digest('hex'), bytes: body.length, news: { ar: 'خبر جديد.' } })); return }
  const from = Number(ask.headers.range?.match(/\d+/)?.[0] ?? 0)
  ranges.push(from)
  // As GitHub does when there is nothing more to give
  if (from >= body.length) { answer.writeHead(416).end(); return }
  answer.writeHead(from ? 206 : 200, { 'content-length': body.length - from })
  if (ranges.length === 1) { answer.write(body.subarray(0, 1_000_000)); setTimeout(() => ask.socket.destroy(), 1500) } else answer.end(body.subarray(from))
}).listen(8099)

/** @type {import('playwright').Page} */
let page
let [device] = await _android.devices()
/** still: how long the page must stay. A phone that has just started settles for some seconds, and opens the screen of the app again meanwhile */
const openApp = async (still = 0) => {
  shell(`monkey -p ${APP} -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1`)
  // Not the window of a process that is gone
  page = await until('the page', async () => {
    const pid = Number(shell(`pidof ${APP}`))
    const view = device.webViews().find((v) => v.pkg() === APP && v.pid() === pid)
    const found = await view?.page()
    await wait(still)
    if (!found?.isClosed()) return found
    // The tool keeps the closed page for as long as the app runs, so it has to start anew
    await device.close().catch(() => {});
    [device] = await _android.devices()
  }, 60)
  page.setDefaultTimeout(20_000)
}
const tap = (/** @type {string | RegExp} */ name) => page.getByRole('button', { name }).last().click()
const store = (/** @type {string} */ name) => shell(`cat /data/data/${APP}/shared_prefs/${name}.xml 2>/dev/null || true`)
const ends = () => Number(store('rest').match(/name="ends" value="(\d+)"/)?.[1])
const phoneTime = () => Number(shell('date +%s%3N'))

/** Four minutes more, so the rest outlasts the tries to press its buttons */
const longRest = async () => {
  for (let i = 0; i < 8; i += 1) { const before = ends(); await tap('30 ثانية أخرى'); await until('a longer rest', () => ends() > before) }
}

await step('installs and opens', async () => {
  adb('install', '-r', first)
  await openApp(6000)
  await page.getByRole('button', { name: /تخطَّ|هيا نبدأ/ }).click()
  await page.getByRole('heading', { name: 'هل تمرّنت من قبل؟' }).waitFor()
  photo('1-opened')
})
await step('the first questions, up to the first set', async () => {
  for (const name of ['لا، هذه أول مرة', 'التالي', 'في النادي', 'لا، ليس عندي', 'ابدأ بهذا الجدول']) await tap(name)
  await until('the first workout', async () => { if (await page.getByRole('button', { name: 'ابدأ التمرين' }).isVisible()) return true; await page.goto('https://localhost/#/today'); return false })
  for (const name of ['ابدأ التمرين', 'تخطَّ الإحماء', 'تخطَّ المشي']) await tap(name)
  photo('2-workout')
})
await step('at the first rest Android asks for permission, and the countdown appears', async () => {
  await tap('أنهيت المجموعة 1')
  await tapText(/^Allow$/)
  await until('the countdown', () => notices(APP).some((x) => x.includes('channel=rest') && x.includes('استرح') && x.includes('المجموعة 2 من 3')))
  assert.match(shell('dumpsys alarm'), new RegExp(`${APP.replaceAll('.', '\\.')}.*`), 'an alarm is set')
})
await step('the buttons of the notification reach the page', async () => {
  await longRest()
  const before = ends()
  await pressNotice(/^30 ثانية أخرى$/, '3-countdown')
  await until('30 seconds more', () => ends() === before + 30_000)
  await openApp()
  // The page heard it, saved it, and set the same alarm again
  await until('the page knows', async () => (await page.evaluate(() => new Promise((ok) => {
    const r = indexedDB.open('training-log')
    r.addEventListener('success', () => { const q = r.result.transaction('workouts').objectStore('workouts').getAll(); q.addEventListener('success', () => { r.result.close(); ok(q.result.at(-1).rest?.ends) }) })
  }))) === before + 30_000)
})
await step('locked and in deep sleep, it rings at the exact second', async () => {
  shell('locksettings set-disabled false')
  lock()
  await wait(1000)
  shell('dumpsys battery unplug; dumpsys deviceidle enable; dumpsys deviceidle force-idle')
  // Nobody wants to wait two minutes, so the phone's clock jumps to 12 seconds before the end
  const goal = ends()
  shell(`settings put global auto_time 0; date @${Math.floor(goal / 1000) - 12} >/dev/null`)
  await wait(4000)
  assert.ok(!notices(APP).some((x) => x.includes('channel=over')), 'not before its time')
  await until('the ring', () => notices(APP).some((x) => x.includes('channel=over') && x.includes('انتهت الراحة')), 20)
  const late = phoneTime() - goal
  console.log(`     found ${late} ms after the end`)
  assert.ok(late > -200 && late < 3500, `it came ${late} ms after the end`)
  assert.ok(!notices(APP).some((x) => x.includes('channel=rest')), 'the countdown is gone')
  shell('input keyevent KEYCODE_WAKEUP')
  await wait(1500)
  photo('4-locked')
  shell('dumpsys deviceidle unforce; dumpsys battery reset')
  unlock()
})
await step('opened again: the page waits for the person, and the ring is taken away', async () => {
  await openApp()
  await page.getByText('انتهت الراحة').waitFor()
  await until('no ring left', () => notices(APP).length === 0)
  photo('5-over')
})
await step('"skip" while the app is closed for good', async () => {
  await tap('ابدأ المجموعة 2')
  await tap('أنهيت المجموعة 2')
  await until('the countdown', () => notices(APP).some((x) => x.includes('channel=rest')))
  await longRest()
  shell('input keyevent KEYCODE_HOME')
  await wait(1500)
  // As Android does when it needs the memory
  shell(`kill -9 $(pidof ${APP})`)
  await until('closed', () => shell(`pidof ${APP} || true`).trim() === '')
  assert.ok(notices(APP).some((x) => x.includes('channel=rest')), 'the countdown stays without the app')
  await pressNotice(/^ابدأ الآن$/, '5-skip')
  await until('no countdown', () => notices(APP).length === 0)
  await openApp()
  await page.getByRole('button', { name: 'أنهيت المجموعة 3' }).waitFor()
})
await step('the back button closes what lies on top, then goes back, and never loses the app', async () => {
  await page.goto('https://localhost/#/account/language')
  await tap(/^أول يوم/)
  await page.getByRole('dialog').waitFor()
  shell('input keyevent KEYCODE_BACK')
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  await page.getByRole('button', { name: /^أول يوم/ }).waitFor()
})
await step('the reminder is set, and survives a restart of the phone', async () => {
  await page.goto('https://localhost/#/account/training')
  await page.getByRole('switch', { name: /ذكّرني/ }).click()
  await page.getByLabel('متى؟').waitFor()
  assert.doesNotMatch(store('reminder'), /name="at" value="[1-9]/)
  // A workout is open now, so nothing is due. After it ends, the next one is
  await page.goto('https://localhost/#/workout')
  await tap('خيارات')
  await tap(/أنهِ التمرين الآن/)
  await until('the reminder of the next workout', () => Number(store('reminder').match(/name="at" value="(\d+)"/)?.[1]) > phoneTime())
  assert.ok(shell('dumpsys alarm').includes('.Reminder'))
  shell(`am broadcast -n ${APP}/io.github.teytannz.traininglog.Reminder -a android.intent.action.BOOT_COMPLETED`)
  assert.ok(shell('dumpsys alarm').includes('.Reminder'))
})
await step('a backup is saved where the person says', async () => {
  await page.goto('https://localhost/#/backup')
  await tap('احفظ نسخة')
  await tapText(/^SAVE$/i, 40)
  await page.getByText('حفظناها في المكان الذي اخترته.').waitFor()
  const file = shell('find /sdcard/ -name "training-log-*.txt" | head -1').trim()
  assert.match(shell(`cat "${file}"`), /workouts/)
})
await step('an update: cut in the middle, goes on, and replaces the app with everything still there', async () => {
  const old = codeOf()
  shell(`appops set ${APP} REQUEST_INSTALL_PACKAGES allow`)
  offered = old + 1
  await page.goto('https://localhost/#/today')
  const online = () => page.evaluate(() => { dispatchEvent(new Event('online')) })
  await online()
  await until('the cut download', () => ranges.length === 1)
  await wait(3000)
  assert.equal(await page.getByRole('dialog').count(), 0, 'nothing is said about it')
  await online()
  await page.getByRole('dialog', { name: 'التحديث جاهز' }).waitFor({ timeout: 40_000 })
  assert.ok(ranges[1] > 0, `it went on from ${ranges[1]}`)
  await page.getByText('خبر جديد.').waitFor()
  photo('6-update')
  // As if the app had been closed after the last byte, before the file was checked
  const folder = `/data/data/${APP}/files/update`
  shell(`mv ${folder}/${offered}.apk ${folder}/${offered}.part`)
  await online()
  await until('the whole file is found', () => shell(`ls ${folder}`).includes(`${offered}.apk`))
  assert.equal(ranges.length, 2, 'nothing was downloaded again')
  await tap('حدّث الآن')
  await until('the new version', () => codeOf() === old + 1, 60)
  assert.ok(!seesText(/Do you want to update/), 'Android asked nothing')
  await until('the message to open it', () => notices(APP).some((x) => x.includes('channel=update')))
  await openApp()
  await page.getByText('أنهيت تمرينك').first().waitFor()
  photo('7-updated')
})
await step('English in the app makes the words of Android English too', async () => {
  assert.equal(await page.getByRole('dialog').count(), 0, 'nothing newer is offered after the update')
  await page.goto('https://localhost/#/account/language')
  await tap(/^اللغة/)
  await tap('English')
  await page.getByRole('button', { name: /^First day of the week/ }).waitFor()
  await until('the choice reaches Android', () => store('words').includes('>en<'))
  shell(`am broadcast -n ${APP}/io.github.teytannz.traininglog.Reminder -a android.intent.action.MY_PACKAGE_REPLACED`)
  await until('the English message', () => notices(APP).some((x) => x.includes('The app was updated')))
  photo('8-english')
})
console.log(failed.length === 0 ? 'Everything worked.' : `${failed.length} failed`)
await device.close()
process.exit(failed.length)
