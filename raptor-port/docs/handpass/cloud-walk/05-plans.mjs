/* Walker A step 11: a second plan */
import { open, board, sign, nav } from './cw-lib.mjs'
import { addWave, type, seat, expectAt, check, tally, log, strip, vis, pic } from './cw-do.mjs'
const phone = process.argv[2] === 'phone', T = phone ? 'p' : 'd', B = '#schedBoard'
const { browser, page, errs } = await open({ phone })
const name = () => vis(page, `${B} [data-planmenu="3"]`).innerText()
const menu = async () => { await vis(page, `${B} [data-planmenu="3"]`).click(); await page.waitForTimeout(250) }
const other = async say => { await menu(); const o = page.locator('[data-plansel]').first(); const t = (await o.innerText()).split('\n')[0]; await o.click(); await page.waitForTimeout(500); log(`  switched ${say}: pressed "${t}", the button now reads "${await name()}"`) }
try {
  log('app date', await page.evaluate(() => new Date().toString()), browser.version())
  await board(page, 3, phone); const w = await addWave(page, 3, 'AVALON'), Q = `ff:${w}.0.br`
  await seat(page, `${w}.0.0.p`, 'Vandal'); await seat(page, `${w}.0.2.p`, 'Havoc'); await type(page, Q, '15:00')
  await menu(); await pic(page, `${T}11-menu`); await page.locator('[data-plandup]').click(); await page.waitForTimeout(500); log('  new plan', await name())
  await expectAt(page, `${T}11-planB-copied`, B, 3, { Vandal: '1', Havoc: '1' })
  await type(page, Q, '21:00'); await expectAt(page, `${T}11-planB-b2100`, B, 3, { Vandal: '1+2', Havoc: '1+2' })
  await other('to the first plan'); const a = await expectAt(page, `${T}11-planA`, B, 3, { Vandal: '1', Havoc: '1' }); log('  A reads B', await vis(page, `${B} [data-bfld="${Q}"]`).inputValue())
  await other('to the second plan'); const b = await expectAt(page, `${T}11-planB-again`, B, 3, { Vandal: '1+2', Havoc: '1+2' })
  await page.waitForTimeout(700); await page.reload(); await page.waitForTimeout(700); if (await page.locator('#luser').count()) await sign(page)
  await board(page, 3, phone); log('  after a reload the button reads', await name())
  const b2 = await expectAt(page, `${T}11-reload-planB`, B, 3, { Vandal: '1+2', Havoc: '1+2' })
  await other('to the first plan'); const a2 = await expectAt(page, `${T}11-reload-planA`, B, 3, { Vandal: '1', Havoc: '1' }); await pic(page, `${T}11-reload-planA-line`, `${B} [data-bfld="${Q}"]`)
  check(`${T}11-same`, JSON.stringify([a.groups, b.groups]) === JSON.stringify([a2.groups, b2.groups]), 'both whole strips the same after the reload')
} catch (e) { log('STOPPED', e.message.slice(0, 400)); await pic(page, `${T}05-stopped`) } finally { tally(); log('page errors:', errs.join('|') || 'none'); await browser.close() }
