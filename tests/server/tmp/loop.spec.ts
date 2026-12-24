import { test } from '@playwright/test'
import { phoneOf, settled, tap } from '../people.ts'
test('stages', async ({ browser }) => {
  test.setTimeout(100_000)
  const a = await settled(browser, 'حلقة'); await a.phone.close()
  for (let n = 0; n < 2; n++) {
    const b = await phoneOf(browser, a.who); const t = Date.now(); const log: string[] = []
    const mark = (x: string): void => { log.push(`${Date.now() - t} ${x}`) }
    await b.page.addInitScript(() => { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.duration > 300) console.log(`LONG ${Math.round(e.startTime)} for ${Math.round(e.duration)}`) }).observe({ entryTypes: ['longtask'] }) })
    b.page.on('console', (m) => mark(`console ${m.text().slice(0, 200)}`))
    const short = (u: string): string => u.replace(/^http:\/\/(127.0.0.1|localhost):/, '').split('?')[0]!.slice(0, 70)
    b.page.on('request', (r) => { if (/:(9099|8080)/.test(r.url())) mark(`> ${r.method()} ${short(r.url())}`) })
    b.page.on('response', (r) => { if (/:(9099|8080)/.test(r.url())) mark(`< ${r.status()} ${short(r.url())}`) })
    await b.page.goto('/'); mark('page loaded')
    await tap(b.page, 'تخطَّ'); mark('film skipped')
    await tap(b.page, 'ادخل بحساب Google'); mark('sign in tapped')
    await b.page.locator('.tabs').waitFor({ timeout: 60_000 }); mark('OPEN')
    console.log(`STAGES ${n}\n${log.join('\n')}\nEND`)
    await b.phone.close()
  }
})
