/* walker C, a lead outside the list: does pressing into a line of the LIVE editor and closing it, nothing typed, leave
   an Undo step or a pending mark? (seen in g2: an Undo pressed after such a press said "Undid: a change to the schedule"
   and nothing on screen changed) */
import { openWorld, go, picDir, readAir, press, resetLog, log } from './tf-walk-c-lib.mjs'
import { airBtn, setTraffic, closeAir, signAndPublish } from './tf-walk-c-fix.mjs'
const size = process.argv[2] || 'D'
const dir = picDir('probe7-' + size)
const LOG = `${dir}/log.txt`
resetLog(LOG, 'tf-walk-c-probe7 v1 ' + size)
const w = await openWorld(size, 'a'); const { page } = w
await go(page, 'editsched')
await press(page, await airBtn(page, 0, 0), size)
await setTraffic(page, size, ['P7 ONE'])
await closeAir(page, size, 'done')
log(LOG, 'publish: ' + JSON.stringify(await signAndPublish(page, 0)))
const st = () => page.evaluate(() => ({ undo: (document.getElementById('undoBtn') || {}).title, undoDis: (document.getElementById('undoBtn') || {}).disabled, pend: [...document.querySelectorAll('#eWeek section.day')][0].querySelector('.dpend')?.textContent || 'none', signed: [...document.querySelectorAll('#eWeek select[data-signday="0"]')].map(s => s.value).join(',') }))
log(LOG, 'before: ' + JSON.stringify(await st()) + ' ' + (await page.screenshot({ path: dir + '/1-before.png' }), '1-before.png'))
await press(page, await airBtn(page, 0, 0), size)
await press(page, page.locator('#airBody [data-airi="0"]'), size)
log(LOG, 'pressed into the line, typed nothing; focus ' + await page.evaluate(() => document.activeElement.tagName))
await press(page, page.locator('#airClose'), size)
log(LOG, 'after ✕: ' + JSON.stringify(await st()) + ' ' + (await page.screenshot({ path: dir + '/2-after.png' }), '2-after.png'))
await press(page, page.locator('#undoBtn'), size)
log(LOG, 'Undo pressed: toast ' + await page.evaluate(() => (document.getElementById('toastEl') || {}).textContent) + ' → ' + JSON.stringify(await st()) + ' ' + (await page.screenshot({ path: dir + '/3-after-undo.png' }), '3-after-undo.png'))
log(LOG, 'errors: ' + JSON.stringify(w.errors))
await w.browser.close()
