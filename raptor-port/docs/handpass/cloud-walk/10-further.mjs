/* further in: the rear seat, a figure typed without its colon, TBC in an empty box on the week, and (written down only)
   what the strip says of a flying standby line with its END or START missing */
import { open, board, nav } from './cw-lib.mjs'
import { addWave, type, seat, expectAt, tally, log, strip, heads, where, vis, pic } from './cw-do.mjs'
const phone = process.argv[2] === 'phone', T = phone ? 'p' : 'd', B = '#schedBoard', W = '#eWeek'
const { browser, page, errs } = await open({ phone })
const note = async id => { const s = await strip(page, B, 3); log(`NOTED ${id}: Vandal ${where(s, 'Vandal')}, Relay ${where(s, 'Relay')}; ${heads(s)}`); await pic(page, id, `${B} [data-avtog="3"]`) }
try {
  log('app date', await page.evaluate(() => new Date().toString()), browser.version())
  await board(page, 3, phone); const w = await addWave(page, 3, 'AVALON'), Q = `ff:${w}.0.br`
  await seat(page, `${w}.0.0.p`, 'Vandal'); await seat(page, `${w}.0.0.w`, 'Relay')
  await page.click('#sbDone'); await page.waitForTimeout(500)
  const l = page.locator(`${W} [data-txt="${Q}"]`).first(); await l.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' })); await l.click({ force: true }); await page.keyboard.type('TBC'); await l.evaluate(e => e.blur()); await page.waitForTimeout(400)
  log(`  week: TBC in the empty B; it reads "${await l.innerText()}"`); await pic(page, `${T}2w-tbc-empty-line`, `${W} [data-txt="${Q}"]`); await expectAt(page, `${T}2w-tbc-empty`, W, 3, { Vandal: 'ALL', Relay: 'ALL' })
  await vis(page, `${W} [data-sbday="3"]`).click(); await page.waitForSelector('#sbBoard'); await page.waitForTimeout(350)
  await type(page, Q, '1500'); await expectAt(page, `${T}1x-rear-seat`, B, 3, { Vandal: '1', Relay: '1' })
  await type(page, `ff:${w}.0.ld`, ''); await note(`${T}x-end-missing`)
  await type(page, `ff:${w}.0.ld`, '07:00'); await type(page, `ff:${w}.0.to`, ''); await note(`${T}x-start-missing`); await pic(page, `${T}x-start-missing-line`, `${B} [data-bfld="${Q}"]`)
  await type(page, `ff:${w}.0.to`, '19:00'); await expectAt(page, `${T}1x-times-back`, B, 3, { Vandal: '1', Relay: '1' })
} catch (e) { log('STOPPED', e.message.slice(0, 400)); await pic(page, `${T}10-stopped`) } finally { tally(); log('page errors:', errs.join('|') || 'none'); await browser.close() }
