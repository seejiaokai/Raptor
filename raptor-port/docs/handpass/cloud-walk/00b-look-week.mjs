/* a look only: how the week draws a standby line, its strip, the plan menu and the signing boxes */
import { open, board, nav, strip, heads, log, pic, vis } from './cw-lib.mjs'
import { addWave, seat, type } from './cw-do.mjs'
const { browser, page } = await open()
try {
  await board(page, 3); const w = await addWave(page, 3, 'AVALON'); await seat(page, `${w}.0.0.p`, 'Vandal'); await type(page, `ff:${w}.0.br`, '15:00')
  await vis(page, '#schedBoard [data-planmenu="3"]').click(); await page.waitForTimeout(250); await pic(page, '00b-planmenu'); await page.mouse.click(700, 600); await page.waitForTimeout(200)
  log(await page.evaluate(() => [...document.querySelectorAll('#schedBoard [data-sign]')].map(e => e.outerHTML.slice(0, 500)).join('\n')))
  await page.click('#sbDone'); await page.waitForTimeout(500)
  log(await page.evaluate(w => { let e = document.querySelector(`#eWeek [data-txt="ff:${w}.0.br"]`); const o = e; while (e && !e.querySelector(`[data-slot="${w}.0.0.p"]`)) e = e.parentElement; return e ? o.outerHTML + '\n' + e.outerHTML.slice(0, 5000) : 'none: ' + [...document.querySelectorAll('#eWeek [data-txt^="ff:' + w + '"]')].map(x => x.dataset.txt).join(' ') }, w))
  log(heads(await strip(page, '#eWeek', 3)))
  await pic(page, '00b-week', `#eWeek [data-slot="${w}.0.0.p"]`); await pic(page, '00b-week-strip', '#eWeek [data-avtog="3"]')
  for (const d of [0, 1, 2, 3, 4, 5, 6]) log(d, heads(await strip(page, '#eWeek', d)))
} finally { await browser.close() }
