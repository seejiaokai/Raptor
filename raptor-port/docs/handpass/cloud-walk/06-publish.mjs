/* Walker A step 12: a published day, then B typed, then the amendment. View-only Sched draws no Available crew strip
   (attempt 1 found none), so there the AVALON line itself is read: its B and whether it says it flies. */
import { open, board, nav } from './cw-lib.mjs'
import { addWave, type, seat, press, expectAt, check, tally, log, strip, vis, pic } from './cw-do.mjs'
const phone = process.argv[2] === 'phone', T = phone ? 'p' : 'd', B = '#schedBoard'
const { browser, page, errs } = await open({ phone })
const chip = () => vis(page, `${B} .verchip`).innerText().catch(() => '?')
const signs = async () => { for (const k of ['cur', 'sked', 'plan', 'appr']) { await vis(page, `${B} [data-sign="${k}"]`).selectOption({ index: 1 }); await page.waitForTimeout(350) } log('  signed four; chip', await chip()) }
const member = async () => { if (phone) { await page.click('#burger'); await page.waitForTimeout(300); await page.click('#drawerRole'); await page.waitForTimeout(500); if (await page.locator('#drawer [data-page="viewsched"]').isVisible()) { await page.click('#drawer [data-page="viewsched"]'); await page.waitForTimeout(300) } } else await page.click('#roleBadge')
  await page.waitForTimeout(500); log('  the name badge pressed; Edit Schedule offered:', await page.evaluate(() => !!document.querySelector('#topnav [data-page="editsched"]'))) }
const view = async (id, flies) => {
  const r = await page.evaluate(() => { const day = document.querySelector('#vWeek .day[data-day="3"]'); const p = [...day.querySelectorAll('.form')].find(f => /Vandal/.test(f.textContent) && /Havoc/.test(f.textContent)); if (!p) return null
    p.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); return { txt: p.innerText.split(/\s+/).join(' '), strip: document.querySelectorAll('#vWeek .availpuck').length } })
  await page.waitForTimeout(400); await pic(page, id)
  check(id, !!r && (/15:00/.test(r.txt) === flies) && (/FLIES/.test(r.txt) === flies), `wanted ${flies ? 'B 15:00 and FLIES' : 'no B, not flying'}; the line reads "${r && r.txt}"; strips on the page ${r && r.strip}`)
}
try {
  log('app date', await page.evaluate(() => new Date().toString()), browser.version())
  await board(page, 3, phone); const w = await addWave(page, 3, 'AVALON'), Q = `ff:${w}.0.br`
  await seat(page, `${w}.0.0.p`, 'Vandal'); await seat(page, `${w}.0.2.p`, 'Havoc')
  await signs(); await press(page, `${B} [data-beak="3"]`, 'Publish day'); await page.waitForTimeout(400); log('  chip', await chip()); await pic(page, `${T}12-published`)
  await expectAt(page, `${T}12-board-published`, B, 3, { Vandal: 'ALL', Havoc: 'ALL' })
  await type(page, Q, '15:00')
  await expectAt(page, `${T}12-board-after-b`, B, 3, { Vandal: '1', Havoc: '1' })
  await page.click('#sbDone'); await page.waitForTimeout(500)
  await expectAt(page, `${T}12-week-after-b`, '#eWeek', 3, { Vandal: '1', Havoc: '1' })
  await nav(page, 'viewsched', phone); await view(`${T}12-view-as-published`, false)
  await member(); await view(`${T}12-member-as-published`, false); await member()
  await board(page, 3, phone); await signs(); await press(page, `${B} [data-alpub="3"]`, 'Publish AL1'); await page.waitForTimeout(400); log('  chip', await chip()); await pic(page, `${T}12-al1`)
  await expectAt(page, `${T}12-board-after-al1`, B, 3, { Vandal: '1', Havoc: '1' })
  await page.click('#sbDone'); await page.waitForTimeout(400)
  await nav(page, 'viewsched', phone); await view(`${T}12-view-after-al1`, true)
  await member(); await view(`${T}12-member-after-al1`, true)
} catch (e) { log('STOPPED', e.message.slice(0, 400)); await pic(page, `${T}06-stopped`) } finally { tally(); log('page errors:', errs.join('|') || 'none'); await browser.close() }
