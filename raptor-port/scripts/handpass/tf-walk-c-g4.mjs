/* [TRAFFIC-FROZEN] walker C, group 4 — Fable S41: the published day reached from the next-week peek and from the
   print / PDF. Does either show traffic, and if so which version? */
import { openWorld, go, picDir, readAir, press, resetLog, log } from './tf-walk-c-lib.mjs'
import { buildFixture } from './tf-walk-c-fix.mjs'
const VER = 'tf-walk-c-g4 v1'
const size = process.argv[2] || 'D'
const dir = picDir('g4-' + size)
const LOG = `${dir}/log.txt`
resetLog(LOG, VER + ' ' + size + ' ' + new Date().toISOString())
const w = await openWorld(size, 'a'); const { page, ctx } = w
await buildFixture(page, size, () => {})
let n = 0
const pic = async (name, p = page) => { const f = `${dir}/${String(++n).padStart(2, '0')}-${name}.png`; await p.screenshot({ path: f }); return f.split('/').pop() }

// print / PDF, from Edit Schedule's row
await go(page, 'editsched')
const pdf = page.locator('#exportPdf')
if (await pdf.isVisible()) {
  await press(page, pdf, size)
  await page.waitForTimeout(800)
  const doc = await page.evaluate(() => { const f = [...document.querySelectorAll('iframe')].pop(); return f ? (f.srcdoc || '') : null })
  if (doc) {
    const text = doc.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
    const p2 = await ctx.newPage(); await p2.setContent(doc); await p2.waitForTimeout(300)
    const pp = await pic('print-document', p2); await p2.close()
    log(LOG, `S41 print: the print document says "Traffic": ${/traffic/i.test(text)}; ORIG ONE ${/ORIG ONE/.test(text)}, AL1 ONE ${/AL1 ONE/.test(text)}, DRAFT ONE ${/DRAFT ONE/.test(text)}; Monday stamp: "${(text.match(/Monday[^|]{0,60}/) || [''])[0]}"; picture ${pp}`)
  } else log(LOG, 'S41 print: no print document found after the press')
} else log(LOG, 'S41 print: the PDF button is not shown at this size on Edit Schedule')
log(LOG, `  View-only Sched has a PDF button: ${await (async () => { await go(page, 'viewsched'); return page.locator('#exportPdf').isVisible() })()}`)

// the next-week peek: from the week before (Jul 06), the peek shows Jul 13
await go(page, 'viewsched')
const c06 = page.locator('button:visible, a:visible', { hasText: /^Jul 06$/ }).first()
await press(page, c06, size); await page.waitForTimeout(600)
let found = false
for (let i = 0; i < 12; i++) {
  found = await page.evaluate(() => { const e = [...document.querySelectorAll('#vWeek *')].find(x => x.children.length === 0 && /Next week/.test(x.textContent)); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.left < innerWidth && r.right > 0 })
  if (found) break
  const nx = page.locator('.wknav.next:visible, button[aria-label*="Next day"]:visible, .wkarrow.r:visible, [data-wkstep="1"]:visible').first()
  if (await nx.count()) await press(page, nx, size); else break
}
const peek = await page.evaluate(() => {
  const e = [...document.querySelectorAll('#vWeek *')].find(x => x.children.length === 0 && /Next week/.test(x.textContent))
  if (!e) return null
  let box = e; for (let i = 0; i < 6 && box.parentElement; i++) { box = box.parentElement; if (/peek/i.test(box.className)) break }
  return { cls: box.className, air: box.querySelectorAll('[data-air]').length, trafficWord: /Traffic/.test(box.innerText), text: box.innerText.replace(/\s+/g, ' ').slice(0, 300), shown: box.getBoundingClientRect().width > 0 }
})
log(LOG, `S41 peek: reached by the week's own arrow: ${found}; ${JSON.stringify(peek)} ${await pic('peek')}`)
log(LOG, 'errors: ' + JSON.stringify(w.errors))
await w.browser.close()
