// f-s2b v1 - walker F: F61's second half again (f-s2 v1 assumed Admin could open on Squadrons; it opens on Users, so the
// road is Admin -> Squadrons -> the jump), and F64 taken apart: an open row (+/- an unsaved sign-in name, +/- a search)
// then away to Squadron config, then the Incoming jump - the lit jump at rest read each time. Hunter, his PC.
import * as L from './f-lib.mjs'
import { toPage, search, jumpFrom, brief } from './f-jump.mjs'
import { postOut, sgToday } from './f-post.mjs'
const { say, J } = L
say('f-s2b v1')
const ONLY = process.env.ONLY || ''
const want = k => !ONLY || ONLY.split(',').includes(k)
if (want('f61')) {
  const s = await L.open('world')
  try {
    await L.signIn(s, 'ad2'); await L.users(s); await L.assertWhole(s, { people: 'People · 61', n: 2 })
    await toPage(s, 'Squadrons')
    const r = await postOut(s, 'Outlaw', 'overseas', '2027-03-01', sgToday())
    await L.go(s, 'admin'); await L.sleep(300)
    const opensOn = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1 && (b.classList.contains('on') || b.getAttribute('aria-current'))).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 20)))
    await toPage(s, 'Squadrons')
    const jp = L.jstr(await L.jumps(s))
    const c = await L.column(s); await L.shot(s, 'F61-5-after-post-squadrons-column', { x: c.x, y: c.y, w: c.w + 10, h: c.h })
    const o = await jumpFrom(s, 'outgoing', { pic: 'F61-6-outgoing', wantWhole: 'People · 60' })
    say('F61b', J({ posted: r, adminOpensOn: opensOn, jumpsOnSquadrons: jp, jump: brief(o), map: L.compact(await L.map(s)) }))
    L.row('F61 (second half)', /outgoing:Outgoing 1/.test(jp) && o.ok ? 'PASS' : 'FAIL', { posted: r.line, adminOpensOn: opensOn, jumpsOnSquadrons: jp, jump: brief(o) }, ['F61-5-after-post-squadrons-column.png', 'F61-6-outgoing-stop.png'])
    say('ERRS', J(s.errs))
  } finally { await L.done(s) }
}
if (want('f64')) {
  const s = await L.open('cards')
  try {
    await L.signIn(s, 'ad2'); await L.users(s); await L.assertWhole(s)
    const variants = [['V4 no row, "run" typed', false, false, 'run'], ['V1 Rune open, no search', true, false, ''], ['V2 Rune open + "run"', true, false, 'run'], ['V3 Rune open + unsaved sign-in name + "run" (F64 itself)', true, true, 'run']]
    const out = []
    for (const [name, open, unsaved, str] of variants) {
      await search(s, ''); await L.toTop(s)
      if (open) {
        await L.bringAndPress(s, await L.rowSel(s, 'Rune'), 600)
        if (unsaved) { await L.bringAndPress(s, '#accGiveName', 200); await s.page.keyboard.type('wkrune@mail', { delay: 25 }); await L.sleep(300) }
      }
      const r1 = await L.openRowInfo(s)
      if (str) await L.typeFind(s, str)
      await toPage(s, 'Squadron config')
      const note = await L.noteNow(s)
      const tag = name.slice(0, 2)
      const o = await jumpFrom(s, 'incoming', { pic: `F64-${tag}-incoming` })
      const r2 = await L.openRowInfo(s)
      const lAfter = await L.line(s)
      // wait out a further 2 s: does the lit jump change once more?
      await L.sleep(2000); const litLate = await L.lit(s)
      const row = { name, rowBefore: r1 && { name: r1.name, unsaved: r1.unsaved, vals: r1.vals }, note: note || '(none)', jump: brief(o), lit: o.lit, litLate, rowAfter: r2 && { name: r2.name, top: r2.top, unsaved: r2.unsaved, vals: r2.vals }, heads: Object.fromEntries(Object.entries(lAfter.heads).map(([k, v]) => [k, v.top])), y: lAfter.y, max: lAfter.max }
      out.push(row); say('  F64', J(row))
      // close the row (Cancel) for the next variant
      const cb = await s.page.evaluate(() => { const e = [...document.querySelectorAll('#page-admin .acc-edit button')].find(b => /^Cancel$/.test(b.textContent.trim())); if (!e) return false; e.setAttribute('data-fw', 'cancel'); return true })
      if (cb) await L.bringAndPress(s, '[data-fw="cancel"]', 500)
    }
    L.row('F64 parts (lit jump at rest after pressing Incoming)', out.every(o => o.lit.join() === 'incoming' && o.litLate.join() === 'incoming') ? 'PASS' : 'FAIL', out.map(o => ({ name: o.name, lit: o.lit, litLate: o.litLate, y: o.y, max: o.max, heads: o.heads, rowAfter: o.rowAfter, note: o.note })), out.map(o => `F64-${o.name.slice(0, 2)}-incoming-stop.png`))
    say('ERRS', J(s.errs))
  } finally { await L.done(s) }
}
await L.closeAll()
L.dump('f-s2b-rows.json')
