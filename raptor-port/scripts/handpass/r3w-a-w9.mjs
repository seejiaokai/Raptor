/* Walker A — W9 (F24, A30): the Legend on an iPhone's width (402×874, touch), Edit Schedule and View-only Sched, opened by
   its own "Legend — colours & flags". "overlap sim debrief" must sit whole on one line, nothing cut, clear of the parked
   AIRCREW tab at the right; the Legend's height measured. Also (W8, phone): the week's headings on day 0. R3W_ENGINE=webkit
   runs it in WebKit. */
import { open, go, pic, freshOut, check, record, summary } from './r3w-a-lib.mjs'
import { openList, readList, sleep } from './r3w-a-lib.mjs'
const ENGINE = process.env.R3W_ENGINE || 'chromium'
console.log('r3w-a-w9 v1 —', ENGINE)
freshOut()
const VP = { width: 402, height: 874 }
const { browser, page, errors } = await open({ vp: VP, phone: true, engine: ENGINE })

async function measure(box, leg, tag) {
  const s = page.locator(`#${box} > summary`).first()
  /* the heading sits just under the sticky top bar: the page is put back at its top, and the tap is checked to land on it */
  await page.evaluate(() => window.scrollTo(0, 0)); await s.evaluate(e => e.scrollIntoView({ block: 'center' })); await sleep(300)
  const sb = await s.boundingBox()
  const hit = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.closest('summary') ? 'summary' : e.className || e.tagName) : null }, [sb.x + sb.width / 2, sb.y + sb.height / 2])
  await page.touchscreen.tap(sb.x + sb.width / 2, sb.y + sb.height / 2); await sleep(500)
  record(tag + ' tap', `the tap's point lands on: ${hit}; open after: ${await page.evaluate(b => document.getElementById(b).open, box)}`)
  const m = await page.evaluate(([b, l]) => {
    const d = document.getElementById(b), L = document.getElementById(l)
    const r = L.getBoundingClientRect(), rb = d.getBoundingClientRect()
    const sd = [...L.querySelectorAll(':scope > span')].find(e => /overlap sim debrief/.test(e.textContent))
    /* the words' own text node (the chip beside them is a box of another height — attempt 2 counted its rect as a line) */
    const tn = [...sd.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).pop()
    const range = document.createRange(); range.selectNodeContents(tn)
    const rects = [...range.getClientRects()].filter(x => x.width > 0)
    const lineTops = [...new Set(rects.map(x => Math.round(x.top)))]
    const sr = sd.getBoundingClientRect()
    /* the parked AIRCREW tab: the drawn element whose own words are AIRCREW at the right edge */
    const tabs = [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 && /^A\s*I\s*R\s*C\s*R\s*E\s*W$/i.test(e.textContent.trim()) && e.getBoundingClientRect().width > 0)
    const tab = tabs.map(e => { let x = e; for (let i = 0; i < 3 && x.parentElement && x.getBoundingClientRect().width < 20; i++) x = x.parentElement; const q = x.getBoundingClientRect(); const top = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2); return { shown: !!top && (x.contains(top) || top.contains(x)), cls: x.className, x: Math.round(q.x), y: Math.round(q.y), w: Math.round(q.width), h: Math.round(q.height) } })
    const vw = window.innerWidth
    return { open: d.open, legend: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }, details: { h: Math.round(rb.height) }, sd: { x: Math.round(sr.x), y: Math.round(sr.y), w: Math.round(sr.width), h: Math.round(sr.height), right: Math.round(sr.right), lines: lineTops.length, text: sd.textContent.trim() }, scrollW: document.documentElement.scrollWidth, vw, tab }
  }, [box, leg])
  /* only a tab actually on top at its own middle counts (attempt 3 measured View-only against Edit Schedule's tab, laid out but not shown there) */
  const tab = m.tab.find(t => t.x > m.vw / 2 && t.shown)
  record(tag + ' tab', `AIRCREW tab candidates ${JSON.stringify(m.tab)}`)
  const clear = !tab || m.sd.right <= tab.x || m.sd.y + m.sd.h <= tab.y || m.sd.y >= tab.y + tab.h
  check(tag + ' "overlap sim debrief" whole on one line', m.open && m.sd.lines === 1 && m.sd.right <= m.vw, `entry ${JSON.stringify(m.sd)} on a ${m.vw}-wide screen`)
  check(tag + ' clear of the AIRCREW tab', clear, `tab ${JSON.stringify(tab || null)}; entry right edge ${m.sd.right}`)
  check(tag + ' no sideways page scroll', m.scrollW <= m.vw, `page ${m.scrollW} wide`)
  record(tag + ' height', `the Legend's list is ${m.legend.h}px tall (the whole fold, heading included, ${m.details.h}px), ${m.legend.w}px wide at x ${m.legend.x}`)
  await pic(page, tag + '-legend', page.locator(`#${box}`).first(), 6)
  await pic(page, tag + '-legend-screen')
  await page.touchscreen.tap(sb.x + sb.width / 2, sb.y + sb.height / 2); await sleep(400)
  return m
}
await go(page, 'editsched')
await measure('eLegendBox', 'eLegend', 'w9-edit')
/* W8 on the phone: the week's headings for the brief lines on day 0 */
await openList(page, 0)
const L = await readList(page, 0)
const ov = L.lines.filter(l => /brief/i.test(l.code))
check('w8p-week d0 headings', ov.length && ov.every(l => /^Overlap (flight|sim) (de)?brief$/.test(l.code)), JSON.stringify([...new Set(ov.map(l => l.code))]))
await pic(page, 'w8p-week-heading', page.locator('#eWeek .day[data-day="0"] .witem', { hasText: 'Overlap sim brief' }).first(), 60)
await go(page, 'viewsched')
await measure('vLegendBox', 'vLegend', 'w9-view')
console.log('errors', JSON.stringify(errors))
summary()
await browser.close()
