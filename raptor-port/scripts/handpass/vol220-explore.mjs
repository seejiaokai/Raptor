/* Chat 220 — his D2617 look at View-only Sched: what the demo world holds (read only). WALK_DIR, R3W_OUT as r3w-lib. */
import { open, pic, freshOut } from './r3w-lib.mjs'
freshOut()
const h = await open({})
const p = h.page
const info = await p.evaluate(() => {
  const w = window
  const days = (w.DAYS || []).map((d, i) => ({ i, date: d.date || d.iso || d.d, approved: typeof w.dayApproved === 'function' ? w.dayApproved(i) : null, al: typeof w.alCount === 'function' ? null : null, keys: Object.keys(d).slice(0, 12).join(',') }))
  const ins = (w.INPUTS || []).filter(r => r).map(r => ({ iid: r.iid, type: r.type, person: r.person, from: r.from || r.date || r.start, to: r.to || r.end, mod: r.mod, late: w.isLateInput(r), due: w.inputOwnDueISO(r), wk: w.inputWeekStartISO(r) }))
  return { page: w.CURPAGE, days, pend: typeof w.pendCount === 'function' ? w.pendCount() : null, n: ins.length, ins: ins.slice(0, 60) }
})
console.log(JSON.stringify(info, null, 1))
await pic(p, 'start')
await h.browser.close()
