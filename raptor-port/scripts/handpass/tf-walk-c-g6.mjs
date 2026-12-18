/* [TRAFFIC-FROZEN] walker C, group 6 — Astra 16: the ALL AVAIL window when its version goes away under it (Undo of the
   publication), and on the board's look (closing it leaves the board on the same day and look); a page change with a
   frozen count window open. */
import { openWorld, go, picDir, press, floaters, newFloaters, resetLog, log } from './tf-walk-c-lib.mjs'
import { buildFixture, signAndPublish } from './tf-walk-c-fix.mjs'
const VER = 'tf-walk-c-g6 v1'
const size = process.argv[2] || 'D'
const dir = picDir('g6-' + size)
const LOG = `${dir}/log.txt`
resetLog(LOG, VER + ' ' + size + ' ' + new Date().toISOString())
const w = await openWorld(size, 'a'); const { page } = w
await buildFixture(page, size, () => {})
let n = 0
const pic = async (name) => { const f = `${dir}/${String(++n).padStart(2, '0')}-${name}.png`; await page.screenshot({ path: f }); return f.split('/').pop() }
const qpath = (name) => size === 'P' ? `${dir}/${String(++n).padStart(2, '0')}-${name}-tap.png` : null
const avail = () => page.evaluate(() => { const a = [...document.querySelectorAll('.availwin')].find(e => e.getBoundingClientRect().width > 0); return a ? a.innerText.replace(/\s+/g, ' ').slice(0, 110) : 'closed' })
const head = () => page.evaluate(() => { const pm = [...document.querySelectorAll('[data-planmenu="0"]')].find(e => e.getBoundingClientRect().width > 0); const d = [...document.querySelectorAll('#eWeek section.day, #vWeek section.day')].find(e => e.getBoundingClientRect().width > 0); return (pm ? 'selector "' + pm.textContent.replace(/\s+/g, ' ').trim() + '" · ' : '') + (d ? d.innerText.split('\n').slice(0, 5).join(' | ') : '') + ' · undo "' + ((document.getElementById('undoBtn') || {}).title || '') + '"' })

log(LOG, 'publish AL2 (the last change is a publication): ' + JSON.stringify(await signAndPublish(page, 0)))
await press(page, page.locator('#eWeek [data-planmenu="0"]').first(), size)
const items = await page.locator('button:visible').evaluateAll(bs => bs.map(b => b.textContent.replace(/\s+/g, ' ').trim()).filter(t => /^(Original|AL\d)/.test(t)))
log(LOG, '  plans menu: ' + JSON.stringify(items))
const al2 = page.locator('button:visible', { hasText: /^AL2/ }).first()
if (await al2.count()) {
  await press(page, al2, size)
  log(LOG, `  Edit Schedule look at AL2: ${await head()} ${await pic('look-al2')}`)
  const q = qpath('count-open')
  await press(page, page.locator('#eWeek .oilcount[data-oilday="0"]:visible').first(), size, { shotAfter: q })
  log(LOG, `  SODB count pressed → ${await avail()} ${await pic('look-al2-count')}`)
  const q2 = qpath('undo')
  await press(page, page.locator('#undoBtn'), size, { shotAfter: q2 })
  await page.waitForTimeout(400)
  log(LOG, `  top bar Undo (takes back AL2's publication) → count window: ${await avail()}; page: ${await head()} ${await pic('after-undo')}`)
  await press(page, page.locator('#redoBtn'), size)
  await page.waitForTimeout(400)
  log(LOG, `  Redo → count window: ${await avail()}; page: ${await head()} ${await pic('after-redo')}`)
  const c = page.locator('#eWeek .oilcount[data-oilday="0"]:visible').first()
  if (await c.count()) { await press(page, c, size); log(LOG, `  a fresh press of the count → ${await avail()} ${await pic('fresh-count')}`) }
  await page.keyboard.press('Escape'); await page.waitForTimeout(300)
} else { log(LOG, '  AL2 not offered in the plans menu'); await page.keyboard.press('Escape') }
const back = page.locator('#eWeek [data-golive="0"]').first(); if (await back.isVisible()) await press(page, back, size)

// the board's look: close the count window, the board stays on the same day and look
await press(page, page.locator('#eWeek [data-sbday="0"]:visible').first(), size)
await page.waitForSelector('#schedBoard'); await page.waitForTimeout(600)
await press(page, page.locator('#schedBoard [data-planmenu="0"]:visible').first(), size)
await press(page, page.locator('button:visible', { hasText: /^Original/ }).first(), size)
const bstate = () => page.evaluate(() => ({ sbday: window.SBDAY, plan: ([...document.querySelectorAll('#schedBoard [data-planmenu]')].find(e => e.getBoundingClientRect().width > 0) || {}).textContent?.replace(/\s+/g, ' ').trim(), top: Math.round((document.querySelector('#schedBoard .sb-scroll, #sbBoard') || document.querySelector('#schedBoard')).scrollTop) }))
const b0 = await bstate()
await press(page, page.locator('#schedBoard .oilcount:visible').first(), size)
log(LOG, `  board look at the Original, SODB count → ${await avail()} ${await pic('board-look-count')}`)
const x = page.locator('.availwin button.x:visible, .availwin [aria-label="Close"]:visible').first()
const q3 = qpath('board-count-close')
await press(page, x, size, { shotAfter: q3 })
const b1 = await bstate()
log(LOG, `  closed by its ✕ → window ${await avail()}; board before ${JSON.stringify(b0)} after ${JSON.stringify(b1)} — ${JSON.stringify(b0) === JSON.stringify(b1) ? 'the same day, look and place' : 'CHANGED'} ${await pic('board-after-close')}`)
await press(page, page.locator('#schedBoard .oilcount:visible').first(), size)
await page.keyboard.press('Escape'); await page.waitForTimeout(400)
log(LOG, `  opened again, Escape → window ${await avail()}; board ${JSON.stringify(await bstate())} (board still open: ${await page.evaluate(() => window.SBDAY != null)})`)
await press(page, page.locator('#sbDone'), size)
// a page change with a frozen count window open (View-only issued → the top bar's Edit Schedule tab)
await go(page, 'viewsched')
await press(page, page.locator('#vWeek .oilcount[data-oilday="0"]:visible').first(), size)
log(LOG, `  View-only issued count → ${await avail()}`)
const tab = page.locator('#topnav a[data-page="editsched"]')
if (await tab.isVisible()) { await press(page, tab, size); log(LOG, `  pressed the Edit Schedule tab → window ${await avail()}; on ${await page.evaluate(() => window.CURPAGE)} ${await pic('after-page-change')}`) }
else { await press(page, page.locator('#burger'), size); await press(page, page.locator('a[data-page="editsched"]:visible').first(), size); log(LOG, `  side menu → Edit Schedule → window ${await avail()}; on ${await page.evaluate(() => window.CURPAGE)} ${await pic('after-page-change')}`) }
log(LOG, '  Unpublish is drawn only on the live working copy (a look draws "Back to live copy" and "Load onto working copy"): a frozen count window cannot be open beside it on Edit Schedule — see g1 face dumps')
log(LOG, 'errors: ' + JSON.stringify(w.errors))
await w.browser.close()
