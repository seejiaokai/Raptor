import { open, board, strip, heads, pic, log } from './cw-lib.mjs'
const { browser, page, errs } = await open()
try {
  log('app date', await page.evaluate(() => new Date().toString()), browser.version())
  await board(page, 3)
  await page.click('#sbBoard [data-wvadd="3"]'); await page.waitForTimeout(250)
  log(await page.locator('.wavemenu').innerText())
  await pic(page, '00-menu')
  await page.locator('.wavemenu .wm-row button', { hasText: 'AVALON' }).first().click(); await page.waitForTimeout(400)
  const s = await strip(page, '#schedBoard', 3); log(heads(s)); log(JSON.stringify(s).slice(0, 1500))
  log(await page.evaluate(() => [...document.querySelectorAll('#sbBoard [data-move]')].map(e => e.dataset.move).join(' ')))
  log(await page.evaluate(() => { const w = document.querySelector('#sbBoard [data-move="mv:w.3.2"]'); let e = w; while (e && !e.querySelector('[data-slot^="3.2.0.0"]')) e = e.parentElement; return e ? e.outerHTML.slice(0, 7500) : 'no wave 3.2' }))
  await pic(page, '00-strip', '#schedBoard [data-avtog="3"]')
  log('errs', errs.join('|'))
} finally { await browser.close() }
