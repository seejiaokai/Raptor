/* [AL-LOOK] answers' walk, round 2c (1 Dec 26, the fixed build 34c87301b) — the board's OIL view and the ALL AVAIL
   placeholder. From <scratch>/r2c-sat.json (alw-r2c-stage.mjs: a published Saturday, its Common Programme row a:5.0
   MASS BRIEF 09:00–11:00, Original AMMO / SPACEMAN / FREAK; AL1 FREAK off, ALL AVAIL on by "+ add" at a:5.0.2,
   AMMO off a:5.0.0 — ALL AVAIL at a later place, an emptied place beside it).
   Steps: Edit Schedule → the board for Saturday (its day chip); read the ALL AVAIL seat; Tab onto its puck and read the
   focused element's name (ariaSnapshot; Chromium: the browser's own accessibility node); OIL Earn pressed on — read every
   seat and placeholder for a mark and words, the count chip and the OIL bar; Tab onto the puck again; OIL Earn pressed
   off — read again. ALW_SIZE=D|P ALW_SCR=<scratch> node scripts/handpass/alw-r2c-walk.mjs */
import * as L from './alw-lib.mjs'
const SIZE = process.env.ALW_SIZE || 'D', SCR = process.env.ALW_SCR
const DI = 5, ROW = "#schedBoard .sb-panel.prog .sb-arow:has([data-person=\"allavail\"])"
const { b, p } = await L.world(SIZE, `${SCR}/r2c-sat.json`)
await L.signIn(p); await L.go(p, 'editsched'); await L.weekDay(p, DI)
L.log('state', await L.dayState(p, DI))
L.log('board up', await L.openBoard(p, DI))

/* everything a reader could be told of an amendment on the board, and every corner mark drawn on a seat or place */
const read = () => p.evaluate(() => {
  const B = document.querySelector('#schedBoard')
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
  const seats = [...B.querySelectorAll('.seat, .algone, .empty-slot, .sb-slot')].filter(vis)
  const marked = seats.filter(e => e.hasAttribute('data-alc') || e.hasAttribute('data-aln')).map(e => (e.getAttribute('data-slot') || e.className) + ':' + (e.getAttribute('data-aln') ? 'wait' + e.getAttribute('data-aln') : 'alc' + e.getAttribute('data-alc')))
  const corners = seats.map(e => [e, getComputedStyle(e, '::after').content]).filter(([e, c]) => c && c !== 'none' && c !== 'normal' && c !== '""').map(([e, c]) => (e.getAttribute('data-slot') || e.className) + ' ' + c)
  const alsr = [...B.querySelectorAll('.alsr')].map(e => e.textContent + ' @' + ((e.closest('.seat') || e.parentElement).getAttribute('data-slot') || (e.parentElement.className + '').slice(0, 20)))
  /* any words "changed in AL…" / "changed, waiting" in the board outside the key line and the version chips */
  const words = []
  const tw = document.createTreeWalker(B, NodeFilter.SHOW_TEXT)
  for (let n; (n = tw.nextNode());) { const t = n.textContent; if (/changed in AL|changed, waiting|Empty, changed/i.test(t) && !n.parentElement.closest('.alkey, .verchip')) words.push(t.trim() + ' @' + (n.parentElement.className + '').slice(0, 20)) }
  const gone = [...B.querySelectorAll('.algone')].filter(vis).length
  const aa = [...B.querySelectorAll('.seat [data-person="allavail"]')].filter(vis).map(pk => {
    const s = pk.closest('.seat'), a = getComputedStyle(s, '::after'), r = s.getBoundingClientRect()
    /* every child that is not the name: the count chip, the OIL bar (a green edge / box) */
    const kids = [...pk.querySelectorAll('*')].concat([...s.children].filter(c => c !== pk)).map(c => { const cs = getComputedStyle(c); return { cls: (c.className + '').slice(0, 30), t: (c.textContent || '').trim().slice(0, 20), bg: cs.backgroundColor, bd: cs.borderTopWidth + ' ' + cs.borderTopColor, bl: cs.borderLeftWidth + ' ' + cs.borderLeftColor } })
    const ps = getComputedStyle(pk)
    return { slot: s.getAttribute('data-slot'), alc: s.getAttribute('data-alc'), aln: s.getAttribute('data-aln'), after: a.content, text: pk.innerText.replace(/\s+/g, ' ').trim(), pkCls: pk.className, pkBorder: ps.borderLeftWidth + ' ' + ps.borderLeftColor + ' / ' + ps.borderBottomWidth + ' ' + ps.borderBottomColor, pkBox: ps.boxShadow.slice(0, 80), box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], kids, tabindex: pk.getAttribute('tabindex') }
  })
  const rowPucks = [...B.querySelectorAll('.sb-panel.prog .sb-arow:has([data-person="allavail"]) [data-person]')].filter(vis).map(e => e.getAttribute('data-person') + '=' + e.innerText.replace(/\s+/g, ' ').trim())
  const keyLine = [...B.querySelectorAll('.alkey')].filter(vis).map(e => e.innerText.replace(/\s+/g, ' ').trim())
  const oilBtn = [...B.querySelectorAll('[data-oilmode]')].filter(vis).map(e => e.innerText.trim())
  return { marked, corners, alsr, words, gone, aa, rowPucks, keyLine, oilBtn }
})

/* Tab onto the ALL AVAIL puck from the row's End box; read the focused element's name */
let cdp = null
if (p.size === 'D') { cdp = await p.context().newCDPSession(p); await cdp.send('Accessibility.enable'); await cdp.send('DOM.enable') }
async function tabTo(tag) {
  /* the board's own Tab from a row's End box goes to its Remarks, past the pucks (seen in the probe), so the walk starts
     on the puck BEFORE ALL AVAIL (Dash), put there by the script, and presses Tab; Shift+Tab from Remarks is tried too */
  const back = p.locator(`${ROW} [data-bfld="ap:5.0.rmks"]`).filter({ visible: true }).first()
  let shiftTab = null
  if (await back.count()) { await back.focus(); await p.keyboard.press('Shift+Tab'); await L.wait(p, 60); shiftTab = await p.evaluate(() => { const e = document.activeElement; return e.getAttribute('data-person') || e.getAttribute('data-bfld') || e.tagName }) }
  const start = p.locator(`${ROW} [data-person="spaceman"]`).filter({ visible: true }).first()
  let how = 'Tab from Dash (the puck before)'
  if (await start.count()) { await start.scrollIntoViewIfNeeded(); await start.focus() } else how = 'Dash not on the row'
  let stops = ['shift+tab from Remarks lands on ' + shiftTab], hit = false
  for (let i = 0; i < 3 && !hit; i++) {
    await p.keyboard.press('Tab'); await L.wait(p, 60)
    const f = await p.evaluate(() => { const e = document.activeElement; return { person: e && e.getAttribute('data-person'), tag: e && e.tagName, cls: e && (e.className + '').slice(0, 20), fld: e && e.getAttribute('data-bfld') } })
    stops.push(f.person || f.fld || (f.tag + '.' + f.cls)); if (f.person === 'allavail') hit = true
  }
  if (!hit) { how = 'NOT REACHED by Tab — focused by script'; await p.locator('#schedBoard .seat [data-person="allavail"]').filter({ visible: true }).first().focus() }
  const snap = await p.locator(':focus').ariaSnapshot().catch(e => 'ERR ' + e.message)
  let ax = null
  if (cdp) {
    await p.evaluate(() => document.activeElement.setAttribute('data-r2cfoc', '1'))
    const { root } = await cdp.send('DOM.getDocument', { depth: -1 })
    const q = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '[data-r2cfoc="1"]' })
    const d = await cdp.send('DOM.describeNode', { nodeId: q.nodeId })
    await p.evaluate(() => document.activeElement.removeAttribute('data-r2cfoc'))
    const { nodes } = await cdp.send('Accessibility.getPartialAXTree', { backendNodeId: d.node.backendNodeId, fetchRelatives: false })
    const n = nodes[0]; ax = n ? { role: n.role && n.role.value, name: n.name && n.name.value, desc: n.description && n.description.value } : 'no node'
  }
  const pc = await L.pic(p, `${SIZE}-${tag}-focused`, ROW, 24)
  L.log(tag, 'tab stops', stops.join(' > '))
  return { how, stops, snap, ax, pic: pc }
}
const oilPress = async () => {
  /* the desktop draws OIL Earn on the board's own top bar (no data attribute); the phone on the day bar (data-oilmode) */
  let o = p.locator(`#schedBoard [data-oilmode="${DI}"]`).filter({ visible: true }).first()
  if (!(await o.count())) o = p.locator('#schedBoard button').filter({ hasText: /OIL Earn|OIL done/ }).filter({ visible: true }).first()
  if (!(await o.count())) return false
  L.log('pressing', (await o.innerText()).trim())
  await o.scrollIntoViewIfNeeded()
  if (p.size === 'D') await o.click(); else await o.tap()
  await L.wait(p, 900); return true
}

/* 1. the normal view */
const n0 = await read(); L.log('normal', JSON.stringify(n0, null, 1))
const pic0 = await L.pic(p, `${SIZE}-normal-row`, ROW, 24)
const aa0 = n0.aa[0] || {}
L.check(`R2C-1-${SIZE}`, !!aa0.alc && /AL1|"1"/.test(String(aa0.after) + aa0.alc) && n0.alsr.some(s => /^, changed in AL1 @a:5\.0\./.test(s)) && n0.gone === 1,
  'normal view: ALL AVAIL wears its AL1 corner number and, inside its puck, ", changed in AL1"; the emptied place its own words',
  { allavail: { slot: aa0.slot, alc: aa0.alc, after: aa0.after, text: aa0.text }, alsr: n0.alsr, gone: n0.gone, marked: n0.marked, corners: n0.corners }, pic0)
const t0 = await tabTo('normal')
L.check(`R2C-2-${SIZE}`, /ALL AVAIL\s*,\s*changed in AL1/.test(t0.snap + ' ' + (t0.ax && t0.ax.name || '')) && (!cdp || /ALL AVAIL.*, changed in AL1/.test(t0.ax && t0.ax.name || '')),
  'Tab onto the marked ALL AVAIL puck (normal view): its name carries ", changed in AL1"', { how: t0.how, stops: t0.stops, ariaSnapshot: t0.snap, chromiumAXnode: t0.ax }, t0.pic)

/* 2. OIL Earn on */
const okOn = await oilPress()
const n1 = await read(); L.log('oil on', JSON.stringify(n1, null, 1))
const pic1 = await L.pic(p, `${SIZE}-oil-on-row`, ROW, 24)
const aa1 = n1.aa[0] || {}
L.check(`R2C-3-${SIZE}`, okOn && /OIL done/.test(n1.oilBtn.join()) && n1.marked.length === 0 && n1.corners.length === 0 && n1.alsr.length === 0 && n1.words.length === 0 && n1.gone === 0,
  'OIL Earn on: no amendment corner on any name or placeholder, no hidden "changed in" words anywhere on the board, no emptied place',
  { button: n1.oilBtn, marked: n1.marked, corners: n1.corners, alsr: n1.alsr, words: n1.words, gone: n1.gone, keyLine: n1.keyLine }, pic1)
L.check(`R2C-4-${SIZE}`, !!aa1.slot || n1.aa.length > 0 ? 'READING' : false,
  'OIL Earn on: the ALL AVAIL count chip and its OIL bar still there (see the picture and the measured children)',
  { allavail: n1.aa, rowPucks: n1.rowPucks }, pic1)
const t1 = await tabTo('oil-on')
L.check(`R2C-5-${SIZE}`, !/changed/.test(t1.snap + ' ' + JSON.stringify(t1.ax)),
  'Tab onto ALL AVAIL in the OIL view: its name carries no amendment words', { how: t1.how, stops: t1.stops, ariaSnapshot: t1.snap, chromiumAXnode: t1.ax }, t1.pic)

/* 3. OIL Earn off */
const okOff = await oilPress()
const n2 = await read(); L.log('oil off', JSON.stringify(n2, null, 1))
const pic2 = await L.pic(p, `${SIZE}-oil-off-row`, ROW, 24)
L.check(`R2C-6-${SIZE}`, okOff && JSON.stringify([n2.marked, n2.corners, n2.alsr, n2.gone]) === JSON.stringify([n0.marked, n0.corners, n0.alsr, n0.gone]),
  'OIL Earn off: every mark and its words back as before', { before: { marked: n0.marked, corners: n0.corners, alsr: n0.alsr, gone: n0.gone }, after: { marked: n2.marked, corners: n2.corners, alsr: n2.alsr, gone: n2.gone } }, pic2)
const t2 = await tabTo('oil-off')
L.check(`R2C-7-${SIZE}`, /ALL AVAIL\s*,\s*changed in AL1/.test(t2.snap + ' ' + (t2.ax && t2.ax.name || '')),
  'Tab onto ALL AVAIL after OIL Earn off: ", changed in AL1" back in its name', { how: t2.how, ariaSnapshot: t2.snap, chromiumAXnode: t2.ax }, t2.pic)
L.log('errors', JSON.stringify(p.errs))
L.saveResults(`${SCR}/r2c-walk-${SIZE}.json`)
await b.close()
