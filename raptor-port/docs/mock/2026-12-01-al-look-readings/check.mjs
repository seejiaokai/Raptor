// Checks the questions page at his iPhone's width, light and dark: no sideways scroll, every picture loads,
// a tap on a picture opens the overlay with Close; saves a full-page picture of each scheme to the scratch folder
// named on the command line (never into the repo).
import { chromium } from 'playwright'
import { existsSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath, pathToFileURL } from 'url'

const HERE = dirname(fileURLToPath(import.meta.url))
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const launchOptions = existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}
const out = process.argv[2]
const browser = await chromium.launch(launchOptions)
for (const scheme of ['light', 'dark']) {
  const page = await browser.newPage({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, colorScheme: scheme })
  await page.goto(pathToFileURL(join(HERE, 'index.html')).href)
  await page.waitForLoadState('load')
  const r = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
    broken: [...document.querySelectorAll('.q img')].filter(i => !i.complete || i.naturalWidth === 0).map(i => i.getAttribute('src')),
    imgs: document.querySelectorAll('.q img').length,
  }))
  await page.locator('#q4 img').click()
  const zoomOn = await page.locator('#zoom.on').isVisible()
  const closeVisible = await page.locator('#zclose').isVisible()
  await page.locator('#zclose').click()
  const zoomOff = !(await page.locator('#zoom.on').count())
  console.log(scheme, JSON.stringify({ ...r, zoomOn, closeVisible, zoomOff }))
  if (out) await page.screenshot({ path: join(out, `page-${scheme}.png`), fullPage: true })
  await page.close()
}
await browser.close()
