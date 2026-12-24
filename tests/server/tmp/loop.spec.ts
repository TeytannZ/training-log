import { test } from '@playwright/test'
import { letIn, phoneOf, questions, settled, signIn, someone } from '../people.ts'
test('loop', async ({ browser }) => {
  test.setTimeout(100_000)
  const a = await settled(browser, 'حلقة'); await a.phone.close()
  const end = Date.now() + 62_000; let n = 0; const slow: string[] = []; const times: number[] = []
  while (Date.now() < end) {
    const b = await phoneOf(browser, a.who); const log: string[] = []
    b.page.on('console', (m) => { if (m.type() !== 'log') log.push(m.text().slice(0, 300)) }); b.page.on('requestfailed', (r) => log.push(`FAILED ${r.url().slice(0, 120)} ${r.failure()?.errorText}`)); b.page.on('response', (r) => { if (r.status() >= 400) log.push(`${r.status()} ${r.url().slice(0, 140)}`) })
    const t = Date.now(); await signIn(b.page)
    try { await b.page.locator('.tabs').waitFor({ timeout: 12000 }) } catch { slow.push(`${(await b.page.locator('#root').innerText()).slice(0, 200).replace(/\n/g, ' / ')} || ${b.page.url()} || ${b.problems.join(';')} || ${log.join(' ; ')}`) }
    times.push(Date.now() - t); n++; await b.phone.close()
  }
  console.log(`LOOP n=${n} max=${Math.max(...times)} slow=${slow.length}\n${slow.slice(0, 3).join('\n')}`)
})

test('new', async ({ browser }) => {
  test.setTimeout(100_000)
  const end = Date.now() + 55_000; let n = 0; const slow: string[] = []; const times: number[] = []
  while (Date.now() < end) {
    const who = someone('جديد'); const b = await phoneOf(browser, who); const log: string[] = []
    b.page.on('console', (m) => { if (m.type() !== 'log') log.push(m.text().slice(0, 300)) }); b.page.on('response', (r) => { if (r.status() >= 400) log.push(`${r.status()} ${r.url().slice(0, 140)}`) })
    const t = Date.now()
    try { await signIn(b.page); await letIn(b.page, who); await questions(b.page) } catch (e) { slow.push(`${String(e).slice(0, 200)} || ${(await b.page.locator('#root').innerText()).slice(0, 200).replace(/\n/g, ' / ')} || ${b.page.url()} || ${b.problems.join(';')} || ${log.join(' ; ')}`) }
    times.push(Date.now() - t); n++; await b.phone.close()
  }
  console.log(`LOOP new n=${n} max=${Math.max(...times)} slow=${slow.length}\n${slow.slice(0, 3).join('\n')}`)
})
