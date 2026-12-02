// d-s1 v1 - walker D, PU-D steps 1-8 (Hunter, jump142, his PC): the column, a slow wheel to the foot and back, each jump
// pressed from the top, a row opened and closed three ways, Filter, a search, "+ Add a person" mid-list, the top bar's
// menus over the band. Presses at each part's own place; empties the search by the keys.
import { open, signIn, users, go, jumps, jstr, lit, line, topRow, column, map, compact, shot, say, J, closeAll, done, toFoot, toTop, toY, settle, assertWhole, sleep, pressAt, bringAndPress, wheel, frames, recStart, recStop, recSum, rowSel, openRowInfo, clearFind, typeFind, row, dump, boxOf } from './d-lib.mjs'
say('d-s1 v2')
const s = await open('jump142')
const P = s.page
await signIn(s, 'ad2')
await users(s)
// 1. the column
let js = await assertWhole(s)
const col = await column(s)
await shot(s, 'PU-D-1-column', { x: col.x, y: col.y, w: col.w, h: col.h })
await shot(s, 'PU-D-1-page')
row('PU-D 1', js.length === 4 && js[0].on && /Users/.test(col.entries[0]) && col.entries[0].endsWith('*') ? 'PASS' : 'FAIL', { entries: col.entries, jumps: jstr(js), col: { y: col.y, h: col.h } }, ['PU-D-1-column.png', 'PU-D-1-page.png'])
// 2. a slow wheel to the foot and back: every 100px notch, the column's box, the top row, the lit jump
const seen = []; let colMoved = 0, last = null
const c0 = await column(s)
for (let dir of [1, -1]) {
  for (let i = 0; i < 120; i++) {
    const [y, m] = await P.evaluate(() => [scrollY, document.scrollingElement.scrollHeight - innerHeight])
    if ((dir > 0 && y >= m - 1) || (dir < 0 && y <= 0)) break
    await wheel(s, 100 * dir); await frames(s, 3)
    const c = await column(s); if (c.y !== c0.y || c.x !== c0.x) colMoved++
    const l = (await lit(s)).join('+'); const t = await topRow(s)
    if (l !== last) { seen.push({ y: await P.evaluate(() => Math.round(scrollY)), lit: l, top: t.top?.y, stuck: t.stuck, hair: t.hair }); last = l; await shot(s, `PU-D-2-${dir > 0 ? 'down' : 'up'}-${seen.length}-${l}`) }
  }
  await settle(s)
  if (dir > 0) { const t = await topRow(s); seen.push({ foot: true, ...t, lit: (await lit(s)).join('+') }); await shot(s, 'PU-D-2-foot') }
}
const tTop = await topRow(s)
seen.push({ backTop: true, stuck: tTop.stuck, hair: tTop.hair, top: tTop.top })
say('PU-D 2 seen', J(seen))
const downSeq = seen.filter(x => x.lit && !x.foot && !x.backTop).map(x => x.lit)
row('PU-D 2', colMoved === 0 ? 'PASS' : 'FAIL', { colMoved, litChanges: downSeq, seen: seen.slice(0, 12) }, ['PU-D-2-foot.png'])
// 3. each jump from the top: lit at once, the run, the white about a second, then grey
const r3 = []
for (const k of ['people', 'outgoing', 'incoming', 'others']) {
  await toTop(s)
  await recStart(s)
  await pressAt(s, `#page-admin .adm-jumps [data-jump="${k}"]`, 0)
  await frames(s, 2); await shot(s, `PU-D-3-${k}-press`)
  await settle(s)
  const l1 = await line(s); await shot(s, `PU-D-3-${k}-stop`)
  await sleep(1600)
  const r = recSum(await recStop(s)); const l2 = await line(s)
  r3.push({ k, ...r, head: l1.heads[k]?.top, lineY: l1.line, white: l1.heads[k]?.white, color1: l1.heads[k]?.color, color2: l2.heads[k]?.color, whiteAfter: l2.heads[k]?.white })
}
say('PU-D 3', J(r3))
row('PU-D 3', r3.every(x => x.litSeq.at(-1) === x.k && !x.twoLit && x.whiteSeq.includes(x.k) && !x.whiteAfter) ? 'PASS' : 'FAIL', r3.map(x => ({ k: x.k, litSeq: x.litSeq, whiteSeq: x.whiteSeq, head: x.head, line: x.lineY, c1: x.color1, c2: x.color2 })), r3.map(x => `PU-D-3-${x.k}-stop.png`))
// 4. a man's row mid-list: open, close by Cancel, by the row again, by Escape
await toTop(s); await toY(s, 1200)
const before4 = (await lit(s)).join('+')
const out4 = []
for (const how of ['cancel', 'row', 'escape']) {
  const sel = await rowSel(s, 'Outlaw')
  await bringAndPress(s, sel, 500)
  const o = await openRowInfo(s); await shot(s, `PU-D-4-open-${how}`)
  if (how === 'cancel' && await openRowInfo(s)) { const b = await P.evaluate(() => { const e = [...document.querySelectorAll('#page-admin .acc-edit button')].find(b => /^Cancel$/.test(b.textContent.trim())); if (!e) return null; e.setAttribute('data-dw', 'cancel'); return true }); if (b) await bringAndPress(s, '[data-dw="cancel"]', 500) }
  if (how === 'row') await bringAndPress(s, await rowSel(s, 'Outlaw'), 500)
  if (how === 'escape') { await P.keyboard.press('Escape'); await sleep(500) }
  const c = await openRowInfo(s); await shot(s, `PU-D-4-closed-${how}`)
  out4.push({ how, opened: !!o, openName: o?.name, closed: !c, lit: (await lit(s)).join('+') })
}
row('PU-D 4', out4.every(x => x.opened && x.closed) ? 'PASS' : 'FAIL', { before4, out4 }, out4.map(x => `PU-D-4-closed-${x.how}.png`))
// 5. Filter: open, tick Pilots, Clear all; close by Filter, a press outside, Escape (focus back on Filter); counts never change
const js5a = jstr(await jumps(s)); const out5 = []
for (const how of ['filter', 'outside', 'escape']) {
  await pressAt(s, '#accFilter', 400)
  const panel = await boxOf(s, '#accFilterPanel'); await shot(s, `PU-D-5-open-${how}`)
  const pil = await P.evaluate(() => { const l = [...document.querySelectorAll('#accFilterPanel button')].find(l => /^\s*Pilots\s*$/.test(l.textContent)); if (!l) return null; l.setAttribute('data-dw', 'pil'); return l.textContent.trim() })
  if (pil) await pressAt(s, '[data-dw="pil"]', 400)
  const ticked = jstr(await jumps(s)); const fl = await P.evaluate(() => document.querySelector('#accFilter').textContent.replace(/\s+/g, ' ').trim())
  await shot(s, `PU-D-5-ticked-${how}`)
  const ca = await P.evaluate(() => { const b = [...document.querySelectorAll('#accFilterPanel button')].find(b => /Clear all/.test(b.textContent)); if (!b) return null; b.setAttribute('data-dw', 'ca'); return true })
  if (ca) await pressAt(s, '[data-dw="ca"]', 400)
  const stillOpen = !!(await boxOf(s, '#accFilterPanel'))
  if (how === 'filter') await pressAt(s, '#accFilter', 400)
  if (how === 'outside') await P.mouse.click(1350, 600), await sleep(400)
  if (how === 'escape') { await P.keyboard.press('Escape'); await sleep(400) }
  const closed = !(await boxOf(s, '#accFilterPanel')); const foc = await P.evaluate(() => document.activeElement?.id || document.activeElement?.tagName)
  out5.push({ how, opened: !!panel, pil, ticked, fl, clearAllKeptOpen: stillOpen, closed, focus: foc, after: jstr(await jumps(s)) })
}
await shot(s, 'PU-D-5-closed')
row('PU-D 5', out5.every(x => x.opened && x.closed && x.after === js5a && x.ticked === js5a) && out5[2].focus === 'accFilter' ? 'PASS' : 'FAIL', { js5a, out5 }, ['PU-D-5-ticked-filter.png', 'PU-D-5-closed.png'])
// 6. type hun, clear by the keys
await typeFind(s, 'hun'); const j6a = jstr(await jumps(s)); const m6 = compact(await map(s)); await shot(s, 'PU-D-6-hun')
await clearFind(s); const j6b = jstr(await jumps(s)); await shot(s, 'PU-D-6-cleared')
row('PU-D 6', /people:People 59\*/.test(j6a) && /outgoing:Outgoing 1\(grey\)/.test(j6a) && !/grey/.test(j6b) ? 'PASS' : 'FAIL', { j6a, m6, j6b }, ['PU-D-6-hun.png', 'PU-D-6-cleared.png'])
// 7. "+ Add a person" mid-list
await toY(s, 1500)
const y7a = await P.evaluate(() => Math.round(scrollY))
await pressAt(s, '#accAddOpen', 0); await frames(s, 2); await shot(s, 'PU-D-7-press'); await settle(s)
const f7 = await P.evaluate(() => { const t = document.getElementById('accTop').getBoundingClientRect(), f = document.getElementById('accAddBlock')?.getBoundingClientRect(); return { y: Math.round(scrollY), topB: Math.round(t.bottom), formT: f ? Math.round(f.top) : null, active: document.activeElement?.id || document.activeElement?.getAttribute('aria-label') || document.activeElement?.tagName, addShown: (document.getElementById('accAddOpen')?.getBoundingClientRect().width || 0) > 1 } })
await shot(s, 'PU-D-7-form')
const cxl = await P.evaluate(() => { const b = [...document.querySelectorAll('#accAddBlock button')].find(b => /^Cancel$/.test(b.textContent.trim())); if (!b) return null; b.setAttribute('data-dw', 'acx'); return true })
if (cxl) await pressAt(s, '[data-dw="acx"]', 500)
const f7b = await P.evaluate(() => ({ addShown: (document.getElementById('accAddOpen')?.getBoundingClientRect().width || 0) > 1, form: !!document.getElementById('accAddBlock') }))
await shot(s, 'PU-D-7-cancel')
row('PU-D 7', f7.y === 0 && f7.formT - f7.topB >= 8 && f7.formT - f7.topB <= 12 && /callsign|accAddCs|Callsign/i.test(String(f7.active)) && f7b.addShown ? 'PASS' : 'FAIL', { y7a, f7, f7b }, ['PU-D-7-press.png', 'PU-D-7-form.png', 'PU-D-7-cancel.png'])
// 8. the bell, the Schedules menu, the name badge's menu, History - each opened mid-list
await toY(s, 1500)
const out8 = []
for (const [nm, sel] of [['bell', '#notifyBell'], ['schedules', '#sqnMenuBtn'], ['insights', '#insightBtn']]) {
  const b = await boxOf(s, sel); if (!b) { out8.push({ nm, none: true }); continue }
  await pressAt(s, b, 600)
  const pg = await P.evaluate(() => window.CURPAGE)
  await shot(s, `PU-D-8-${nm}`)
  const over = await P.evaluate(() => { const t = document.getElementById('accTop')?.getBoundingClientRect(); if (!t) return null; const at = document.elementFromPoint(t.left + 30, t.top + 18); return { at: at ? (at.id || at.className || at.tagName).toString().slice(0, 60) : null, inTop: !!at?.closest('#accTop') } })
  out8.push({ nm, page: pg, overTopRow: over })
  await P.keyboard.press('Escape'); await sleep(400)
  if (await P.evaluate(() => window.CURPAGE) !== 'admin') { await users(s); await toY(s, 1500) }
}
row('PU-D 8', 'RECORD', out8, out8.filter(x => !x.none).map(x => `PU-D-8-${x.nm}.png`))
say('errs', s.errs)
dump('s1.json')
await done(s); await closeAll()
