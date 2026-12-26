// f360-measure v1 — today's day heading, measured: Edit Schedule, View-only Sched (admin and member), the board.
// usage (from raptor-port): node f360-measure.mjs D|P
import { chromium, newWorld, ORIGIN, asAd, asMember, logout, goPage, heads, mk } from './f360-lib.mjs'
const SIZE = process.argv[2] || 'D', phone = SIZE === 'P'
const OUT = mk('D:/raptor-work/360/fable/pics/today/')
const browser = await chromium.launch()
const { page, errors } = await newWorld(browser, { phone, storageState: 'D:/raptor-work/360/fable/world.json', scale: 1 })
await page.goto(ORIGIN + '/')
const DAYN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
async function showDay(root, di) {
  await page.evaluate(({ root, di }) => document.querySelector(`${root} .day[data-day="${di}"]`).scrollIntoView({ block: 'start', inline: 'start' }), { root, di })
  await page.waitForTimeout(400)
  await page.evaluate(() => window.scrollBy(0, -(innerWidth < 500 ? 150 : 200))); await page.waitForTimeout(250)
}
const partsOf = sel => page.evaluate(sel => {
  const h = document.querySelector(sel); if (!h) return null
  const R = h.getBoundingClientRect(), vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' }
  const leaf = [...h.querySelectorAll('*')].filter(e => vis(e) && (e.tagName === 'BUTTON' || e.tagName === 'SELECT' || ([...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && !e.closest('button'))))
  const parts = leaf.map(e => { const r = e.getBoundingClientRect(); return { c: (e.className + '').split(' ').slice(0, 2).join('.'), t: (e.tagName === 'SELECT' ? e.selectedOptions[0]?.textContent : e.textContent).trim().replace(/\s+/g, ' ').slice(0, 26) || (e.title || '').slice(0, 14), x: Math.round(r.left - R.left), y: Math.round(r.top - R.top), w: Math.round(r.width), h: Math.round(r.height), cy: Math.round((r.top + r.bottom) / 2 - R.top) } })
  // rows: cluster by centre line
  const rows = []; for (const p of [...parts].sort((a, b) => a.cy - b.cy)) { const row = rows.find(r => Math.abs(r.cy - p.cy) <= 7); if (row) row.parts.push(p); else rows.push({ cy: p.cy, parts: [p] }) }
  const s = getComputedStyle(h)
  return { H: Math.round(R.height), W: Math.round(R.width), pad: [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].join(' '), rows: rows.map(r => ({ cy: r.cy, top: Math.min(...r.parts.map(p => p.y)), bot: Math.max(...r.parts.map(p => p.y + p.h)), parts: r.parts.sort((a, b) => a.x - b.x) })) }
}, sel)
const fmt = (m) => m ? `H=${m.H} W=${m.W} pad=${m.pad}\n` + m.rows.map((r, i) => `   row${i + 1} y${r.top}-${r.bot}: ` + r.parts.map(p => `[${p.t}|x${p.x} w${p.w} h${p.h} cy${p.cy}]`).join(' ')).join('\n') : 'none'
async function week(root, who) {
  for (let di = 0; di < 7; di++) {
    await showDay(root, di)
    const sel = `${root} .day[data-day="${di}"] .day-head`
    console.log(`\n${SIZE} ${who} ${root} ${DAYN[di]}: ` + fmt(await partsOf(sel)))
    const day = page.locator(`${root} .day[data-day="${di}"]`)
    const b = await day.boundingBox(), vp = page.viewportSize()
    await page.screenshot({ path: OUT + `${SIZE}-${who}-${root.slice(1)}-${DAYN[di]}.png`, clip: { x: Math.max(0, b.x), y: Math.max(0, b.y - 4), width: Math.min(b.width, vp.width - Math.max(0, b.x)), height: Math.min(phone ? 230 : 190, vp.height - Math.max(0, b.y - 4)) } })
  }
}
await asAd(page); await goPage(page, 'editsched')
console.log('heads', JSON.stringify(await heads(page)))
await week('#eWeek', 'admin')
// the board, each day
for (const di of [0, 1, 2, 4, 5]) {
  await goPage(page, 'editsched'); await showDay('#eWeek', di)
  await page.locator(`#eWeek [data-sbday="${di}"]:visible`).first().click()
  await page.waitForSelector('#schedBoard'); await page.waitForTimeout(900)
  console.log(`\n${SIZE} board ${DAYN[di]} signbar: ` + fmt(await partsOf('#sbSignBar')))
  console.log(`${SIZE} board ${DAYN[di]} sb-pub: ` + fmt(await partsOf('#sbSignBar .sb-pub')))
  const tops = await page.evaluate(() => { const o = {}; for (const s of ['#sbSignBar', '#sbDays', '.sb-top', '.sb-bar', '.sb-head', '.sb-tools']) { const e = document.querySelector(s); if (e) { const r = e.getBoundingClientRect(); o[s] = [Math.round(r.top), Math.round(r.height)] } } const sb = document.querySelector('#schedBoard'); o.kids = [...sb.children].slice(0, 8).map(c => (c.id || c.className).slice(0, 30) + ':' + Math.round(c.getBoundingClientRect().top) + '+' + Math.round(c.getBoundingClientRect().height)); return o })
  console.log('   board boxes', JSON.stringify(tops))
  await page.screenshot({ path: OUT + `${SIZE}-board-${DAYN[di]}.png`, clip: { x: 0, y: 0, width: page.viewportSize().width, height: phone ? 420 : 300 } })
  await page.click('#sbDone').catch(() => {}); await page.waitForTimeout(500)
}
await goPage(page, 'viewsched'); await week('#vWeek', 'admin')
await logout(page); await asMember(page); await goPage(page, 'viewsched')
console.log('member heads', JSON.stringify(await heads(page, '#vWeek')))
await week('#vWeek', 'member')
console.log('errors', JSON.stringify(errors))
await browser.close()
