/* two small extras. member = on a phone, proof that the member view is on when step 12 reads it.
   live = the same presses as step 1 on whatever address CW_URL names, only written down, never judged. */
import { open, board, nav } from './cw-lib.mjs'
import { addWave, type, seat, tally, log, strip, heads, where, pic } from './cw-do.mjs'
const what = process.argv[2]
const { browser, page, errs } = await open({ phone: what === 'member' })
try {
  if (what === 'member') {
    await page.click('#burger'); await page.waitForTimeout(300); await page.click('#drawerRole'); await page.waitForTimeout(500)
    if (!await page.locator('#drawer [data-page="viewsched"]').isVisible()) { await page.click('#burger'); await page.waitForTimeout(400) }
    log('the menu reads', (await page.locator('#drawerAcct').innerText()).split('\n').join(' '), '; Edit Schedule shown:', await page.locator('#drawer [data-page="editsched"]').isVisible()); await pic(page, 'p12-member-menu')
  } else {
    log('address', page.url(), 'bundle', await page.evaluate(() => [...document.scripts].map(s => s.src.split('/').pop()).join(' ')), 'date', await page.evaluate(() => new Date().toString()))
    await board(page, 3); const w = await addWave(page, 3, 'AVALON'); await seat(page, `${w}.0.0.p`, 'Vandal'); await seat(page, `${w}.0.2.p`, 'Havoc')
    const say = async t => { const s = await strip(page, '#schedBoard', 3); log(`${t}: Vandal ${where(s, 'Vandal')}, Havoc ${where(s, 'Havoc')}; ${heads(s)}`) }
    await say('nothing typed'); await type(page, `ff:${w}.0.br`, '15:00'); await say('B 15:00'); await pic(page, `${what}-b1500`, '#schedBoard [data-avtog="3"]')
    await nav(page, 'viewsched').catch(() => {}); await page.click('#sbDone').catch(() => {}); await nav(page, 'viewsched'); log('strips on View-only Sched:', await page.evaluate(() => document.querySelectorAll('#vWeek .availpuck').length))
  }
} catch (e) { log('STOPPED', e.message.slice(0, 300)) } finally { log('page errors:', errs.join('|') || 'none'); await browser.close() }
