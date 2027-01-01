// Can everybody read and use this screen? axe (by Deque) checks names for screen readers, colours that are too close, and more.
import type { Page } from '@playwright/test'

type Axe = { run: (where: Document, how: object) => Promise<{ violations: { id: string; nodes: { html: string; failureSummary?: string }[] }[] }> }
/** Everything that slides or fades in has arrived. Until then things look pale, and too wide for the screen */
export const arrived = (page: Page): Promise<unknown> => page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().endTime !== Infinity).map((a) => a.finished.then(() => null, () => null))))
export const barriers = async (page: Page): Promise<string[]> => {
  await arrived(page)
  if (!await page.evaluate(() => 'axe' in window)) await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
  return page.evaluate(async () => {
    // Off: our names say short words in full, "Sunday, Upper body" where the circle only fits "Sun, Up"
    const rules = { 'label-content-name-mismatch': { enabled: false } }
    const { violations } = await (window as unknown as { axe: Axe }).axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'], rules })
    return violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.html.slice(0, 160)} ${n.failureSummary?.split('\n')[1]?.trim().slice(0, 200) ?? ''}`))
  })
}
/** Every word on the screen and for screen readers. Words that belong to the other language on purpose carry lang themselves */
export const read = (page: Page, lang: string): Promise<string[]> => page.evaluate((mine) => {
  const said: string[] = []
  for (const x of document.querySelectorAll('body *')) {
    if (x.closest('noscript, script, style') || x.closest('[lang]')?.getAttribute('lang') !== mine) continue
    for (const n of x.childNodes) if (n.nodeType === 3 && n.textContent!.trim()) said.push(n.textContent!.trim())
    for (const a of ['aria-label', 'placeholder', 'title', 'alt']) if (x.getAttribute(a)) said.push(x.getAttribute(a)!)
  }
  return said
}, lang)
/** The way back for someone who can't read English */
export const ARABIC = /^(?!Language \(اللغة\)).*[\u0600-\u06FF]/
