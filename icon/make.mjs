// Makes every size of the icon from icon.svg. Run it after changing the drawing: node icon/make.mjs
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const drawing = await readFile(new URL('icon.svg', import.meta.url), 'utf8')
/** Phones cut the corners themselves, in their own shape. So this one fills the square, with the drawing inside the safe circle */
const square = drawing.replace(' rx="112"', '').replace('<g transform="', '<g transform="translate(256 256) scale(0.98) translate(-256 -256) ')
const out = new URL('../public/', import.meta.url)
await mkdir(new URL('icons/', out), { recursive: true })
await copyFile(new URL('icon.svg', import.meta.url), new URL('favicon.svg', out))
const browser = await chromium.launch()
for (const [name, svg, size] of [['icon-192', drawing, 192], ['icon-512', drawing, 512], ['full-192', square, 192], ['full-512', square, 512], ['apple-180', square, 180]]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } })
  await page.setContent(`<style>body{margin:0}svg{display:block;width:100vw}</style>${svg}`)
  await writeFile(new URL(`icons/${name}.png`, out), await page.screenshot({ omitBackground: true }))
}
await browser.close()
