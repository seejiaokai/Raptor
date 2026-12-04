/* [AL-LOOK] FULL walk, walker B — the read-only faces, framed by row: the two jets whose cockpit seat was emptied
   (wave 1 RU line 2, wave 2 RU line 2), on Edit Schedule (working), View-only Sched (issued / working), the week's look
   back at AL1 and the board's; and Traffic on View-only Sched (pressed: a read-only list?) and in the board's look back
   (a word or a button?). Reopens a saved store. ALW_STATE ALW_NAME ALW_SIZE ALW_LOOK=1 as alw-b-look.mjs */
import * as L from './alw-lib.mjs'
import path from 'node:path'
import { writeFileSync } from 'node:fs'
const SCR = process.env.ALW_SCR, STATE = process.env.ALW_STATE, NAME = process.env.ALW_NAME || 'x', SIZE = process.env.ALW_SIZE || 'D'
const DI = 2
const { b, p } = await L.world(SIZE, STATE)
await L.signIn(p)
L.log('alw-b-ro', NAME, SIZE, JSON.stringify(await L.dayState(p, DI)))
const out = {}
/* frame the jet line whose remark cell holds `text` together with the line under it (the whole width of the day) */
async function rowPic(root, text, name) {
  const r = await p.evaluate(([root, text]) => {
    const R = document.querySelector(root); if (!R) return null
    const cands = [...R.querySelectorAll('.rmkcell, .sb-rcell, td, div')].filter(e => e.getBoundingClientRect().width > 0 && e.children.length < 12 && (e.innerText || '').includes(text) || [...e.querySelectorAll('textarea')].some(t => t.value.includes(text)))
    const e = cands.sort((a, b) => a.getBoundingClientRect().height - b.getBoundingClientRect().height)[0]
    if (!e) return null
    e.scrollIntoView({ block: 'center' }); const rr = e.getBoundingClientRect(), dr = R.getBoundingClientRect()
    return { y: rr.y, h: rr.height, x: Math.max(0, dr.x), w: Math.min(dr.width, innerWidth) }
  }, [root, text])
  if (!r) { L.log('rowPic: no', text, 'in', root); return null }
  await L.wait(p, 150)
  const r2 = await p.evaluate(([root, text]) => { const R = document.querySelector(root); const cands = [...R.querySelectorAll('.rmkcell, .sb-rcell, td, div')].filter(e => e.getBoundingClientRect().width > 0 && e.children.length < 12 && (e.innerText || '').includes(text) || [...e.querySelectorAll('textarea')].some(t => t.value.includes(text))); const e = cands.sort((a, b) => a.getBoundingClientRect().height - b.getBoundingClientRect().height)[0]; const rr = e.getBoundingClientRect(), dr = R.getBoundingClientRect(); return { y: rr.y, h: rr.height, x: Math.max(0, dr.x), w: Math.min(dr.width, innerWidth - Math.max(0, dr.x)) } }, [root, text])
  const vw = p.viewportSize()
  const clip = { x: r2.x, y: Math.max(0, r2.y - 30), width: Math.min(r2.w, vw.width - r2.x), height: Math.min(vw.height - Math.max(0, r2.y - 30), r2.h * 2 + 90) }
  const f = `${L.TAG}-${NAME}-${SIZE}-${name}.png`
  await p.screenshot({ path: path.join(L.OUT, f), clip }); return f
}
/* the empty places drawn in the jet's line 2 FCP / RCP area: every element with an amendment mark or an empty seat */
const seatInfo = root => p.evaluate(root => {
  const R = document.querySelector(root); if (!R) return null
  return [...R.querySelectorAll('.seat, .algone, .sb-slot, .empty-slot')].filter(e => e.getBoundingClientRect().width > 0).length
}, root)
await L.weekDay(p, DI)
out.editA = await rowPic(L.daySel(DI), 'RED AIR CHECK FUEL', 'edit-w1RU')
out.editB = await rowPic(L.daySel(DI), 'CHECK FUEL', 'edit-w2RU')
await L.go(p, 'viewsched'); await L.weekDay(p, DI, 'viewsched')
const vsel = `#vWeek select[data-vwork="${DI}"]`
for (const v of ['issued', 'working']) {
  if (await p.locator(vsel).count()) { await p.selectOption(vsel, v); await L.wait(p, 600) }
  out['view-' + v + 'A'] = await rowPic(L.daySel(DI, 'v'), 'RED AIR CHECK FUEL', `view-${v}-w1RU`)
  out['view-' + v + 'B'] = await rowPic(L.daySel(DI, 'v'), 'CHECK FUEL', `view-${v}-w2RU`)
}
/* Traffic on View-only Sched: press wave 2's */
const vair = p.locator(`${L.daySel(DI, 'v')} [data-air="2|1"], ${L.daySel(DI, 'v')} .airbtn`).filter({ hasText: 'Traffic' })
out.viewAirCount = await vair.count()
if (out.viewAirCount) {
  const ab = vair.nth(Math.min(1, out.viewAirCount - 1))
  await ab.scrollIntoViewIfNeeded()
  out.viewAirStyle = await ab.evaluate(e => { const c = getComputedStyle(e); return { tag: e.tagName, st: e.getAttribute('data-alc') || e.getAttribute('data-aln'), color: c.color, deco: c.textDecorationLine + ' ' + c.textDecorationStyle, text: e.innerText } })
  out.viewAirPic0 = await L.pic(p, `${NAME}-${SIZE}-view-traffic-button`, `${L.daySel(DI, 'v')} [data-air="2|1"]`, 30)
  await ab.click(); await L.wait(p, 700)
  out.viewAirPop = await p.evaluate(() => { const e = document.getElementById('airpop'); if (!e || e.getBoundingClientRect().width === 0) return null; return { text: e.innerText.replace(/\s+/g, ' ').slice(0, 200), inputs: [...e.querySelectorAll('input,textarea')].map(i => ({ ro: i.readOnly, dis: i.disabled, v: i.value })), add: !!e.querySelector('#airAdd') && e.querySelector('#airAdd').getBoundingClientRect().width > 0 } })
  out.viewAirPic = await L.pic(p, `${NAME}-${SIZE}-view-traffic-window`)
  const x = p.locator('#airClose').filter({ visible: true }); if (await x.count()) { await x.click(); await L.wait(p, 400) }
}
await L.go(p, 'editsched')
if (process.env.ALW_LOOK === '1') {
  await L.weekDay(p, DI)
  await p.locator(`#eWeek [data-planmenu="${DI}"]`).filter({ visible: true }).first().click(); await L.wait(p, 500)
  await p.locator('.wavemenu [data-planpv]').filter({ hasText: /AL1/ }).filter({ visible: true }).first().click(); await L.wait(p, 900)
  out.lookA = await rowPic(L.daySel(DI), 'RED AIR CHECK FUEL', 'look1-edit-w1RU')
  out.lookB = await rowPic(L.daySel(DI), 'CHECK FUEL', 'look1-edit-w2RU')
  out.lookAir = await p.evaluate(di => [...document.querySelectorAll(`#eWeek section.day[data-day="${di}"] *`)].filter(e => e.getBoundingClientRect().width > 0 && e.children.length === 0 && /^Traffic$/.test((e.innerText || '').trim())).map(e => { const c = getComputedStyle(e); return { tag: e.tagName, cls: e.className, st: e.getAttribute('data-alc') || e.getAttribute('data-aln'), color: c.color, deco: c.textDecorationLine + ' ' + c.textDecorationStyle } }), DI)
  out.lookAirPic = await L.pic(p, `${NAME}-${SIZE}-look1-edit-traffic`, `${L.daySel(DI)} .airbtn`, 40)
  const back = p.locator(`#eWeek [data-golive="${DI}"]`).filter({ visible: true }).first(); if (await back.count()) { await back.click(); await L.wait(p, 600) }
  await L.openBoard(p, DI)
  await p.locator(`#schedBoard [data-planmenu="${DI}"]`).filter({ visible: true }).first().click(); await L.wait(p, 500)
  await p.locator('.wavemenu [data-planpv]').filter({ hasText: /AL1/ }).filter({ visible: true }).first().click(); await L.wait(p, 900)
  out.lbAir = await p.evaluate(() => [...document.querySelectorAll('#schedBoard *')].filter(e => e.getBoundingClientRect().width > 0 && e.children.length === 0 && /^Traffic$/.test((e.innerText || '').trim())).map(e => { const c = getComputedStyle(e); const r = e.getBoundingClientRect(); return { tag: e.tagName, cls: e.className, st: e.getAttribute('data-alc') || e.getAttribute('data-aln'), color: c.color, deco: c.textDecorationLine + ' ' + c.textDecorationStyle, border: c.borderTopStyle, cursor: c.cursor, y: Math.round(r.y) } }))
  const lb = p.locator('#schedBoard *').filter({ hasText: /^Traffic$/ }).filter({ visible: true })
  for (let i = 0; i < Math.min(2, await lb.count()); i++) { await lb.nth(i).scrollIntoViewIfNeeded(); const bb = await lb.nth(i).boundingBox(); const f = `${L.TAG}-${NAME}-${SIZE}-look1-board-traffic-${i}.png`; await p.screenshot({ path: path.join(L.OUT, f), clip: { x: Math.max(0, bb.x - 120), y: Math.max(0, bb.y - 30), width: 420, height: 80 } }); (out.lbAirPics ||= []).push(f) }
  out.lbA = await rowPic('#schedBoard', 'RED AIR CHECK FUEL', 'look1-board-w1RU')
  out.lbB = await rowPic('#schedBoard', 'CHECK FUEL', 'look1-board-w2RU')
  const bb = p.locator(`#schedBoard [data-golive="${DI}"]`).filter({ visible: true }).first(); if (await bb.count()) { await bb.click(); await L.wait(p, 500) }
  await L.closeBoard(p)
}
out.errs = p.errs
writeFileSync(path.join(SCR, `b-ro-${NAME}-${SIZE}.json`), JSON.stringify(out, null, 1))
L.log(JSON.stringify(out, null, 1))
await b.close()
