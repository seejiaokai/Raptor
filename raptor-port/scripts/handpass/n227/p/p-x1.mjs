// p-x1 - walker P: a lead seen in S14(g)'s picture - with "zzqq" typed the Filter panel looks cut off at the page card's
// foot on the phone. Reads the panel's box, the card's box and clipping, and whether the Role ticks can be pressed; the same
// with no search (the control) and with a request waiting. Phone WebKit, world A / AW, Kestrel.
import { say, FACT, close, closeAll, sleep, shot, dump, tap } from './p-lib.mjs'
import { ck, rec, typeFind, filterOpen, filterClose } from './p-more.mjs'
import { openAs, pressV, tickOnly } from './p-wlib.mjs'
say('p-x1 v1')
const read = w => w.page.evaluate(() => {
  const p = document.querySelector('#accFilterPanel'); if (!p) return null
  const r = p.getBoundingClientRect()
  const clips = []; let e = p.parentElement
  while (e && e !== document.body) { const c = getComputedStyle(e); if (c.overflow !== 'visible' || c.overflowY !== 'visible') { const b = e.getBoundingClientRect(); clips.push({ el: (e.id || e.className).toString().slice(0, 40), overflow: c.overflow + '/' + c.overflowY, top: Math.round(b.top), bottom: Math.round(b.bottom) }) } e = e.parentElement }
  const chip = document.querySelector('#accFilterPanel [data-ftick="role:member"]'); const cr = chip?.getBoundingClientRect()
  const at = cr ? document.elementFromPoint(cr.left + cr.width / 2, cr.top + cr.height / 2) : null
  return { panel: { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height), pos: getComputedStyle(p).position }, clips, member: cr ? { x: Math.round(cr.left + cr.width / 2), top: Math.round(cr.top), bottom: Math.round(cr.bottom), hitSelf: !!(at && (at === chip || chip.contains(at))), hit: at ? (at.id || at.className || at.tagName).toString().slice(0, 50) : null } : null, docH: document.documentElement.scrollHeight, ih: innerHeight }
})
let w = await openAs('A', 'ad9')
try {
  const p0 = await pressV(w, '#accFilter', 'X1-0-panel-no-search', 600); const r0 = await read(w); await filterClose(w)
  rec('X1 control: the Filter panel opened with no search (the whole page under it)', r0, p0)
  await typeFind(w, 'zzqq')
  const p1 = await pressV(w, '#accFilter', 'X1-1-panel-zzqq', 600); const r1 = await read(w)
  /* try to press the Member tick where it is drawn */
  let pressed = null
  if (r1?.member) { await w.page.touchscreen.tap(r1.member.x, r1.member.top + 10); await sleep(500); pressed = await w.page.evaluate(() => document.querySelector('#accFilterPanel [data-ftick="role:member"]')?.getAttribute('aria-pressed')) }
  const p2 = await shot(w, 'X1-2-member-tick-pressed-where-drawn')
  ck('X1 "zzqq" typed, the Filter panel opened on the phone: the whole panel shows and its Role ticks can be pressed', r1 && r1.member && r1.member.hitSelf, { r1, memberAfterTapAtItsPlace: pressed }, [...p1, p2])
  await filterClose(w)
} finally { say('errs', JSON.stringify(w.errs)); await close(w) }
w = await openAs('A', 'ad9')
try {
  await tickOnly(w, ['role:member']); await typeFind(w, 'zzqq')
  const p3 = await pressV(w, '#accFilter', 'X1-3-panel-zzqq-member-ticked', 600); const r3 = await read(w)
  rec('X1 "zzqq" with Member ticked: can the Member tick be let go from the panel?', r3, p3)
} finally { say('errs', JSON.stringify(w.errs)); await close(w); await closeAll() }
dump('p-x1-results.json')
