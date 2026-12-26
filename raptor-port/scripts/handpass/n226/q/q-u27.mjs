// q-u27 - U27, add people end to end from both doors, on the phone (walker Q, U4's walk, chat 226).
// Kestrel on 149: Users' "+ Add a person" (Walkpa, Pilot, CAT B, sign-in walkpa@mail, Member, Post in 7 Dec 26) and
// Quals' "+ Add person" (Walkwb, WSO, CAT C, no sign-in, added with "zzqq" typed); Saber on 150: Walkpc, Personnel, no
// sign-in, added with "Walkpc" typed. Then Quals, Leave War, Walkpa's own sign-in, and clean up (Delete twice each).
import { resolve } from 'node:path'
import { world, signIn, signOut, users, tap, sleep, say, FACT, usersRead, openRow, close, closeAll, TMP, press, shot, rowSel, noteNow, pick, barSq, go, order, findVal, curPage, pidOf, boxOf, inSight, pickDate, toTop, TAPMS } from './q-lib.mjs'
say('q-u27 v1')
const w = await world({ state: resolve(TMP, 'world.json') })
const p = w.page
const P = (t, n, s = 900) => press(w, t, n, s)
const form = () => p.evaluate(() => {
  const b = document.getElementById('accAddBlock'); if (!b) return null
  const v = id => document.getElementById(id)?.value ?? null
  const r = b.getBoundingClientRect(), c = document.getElementById('accAddCs')?.getBoundingClientRect()
  return { top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, csTop: c ? Math.round(c.top) : null, cs: v('accAddCs'), ini: v('accAddIni'), seat: v('accAddSeat'), cat: v('accAddCat'), name: v('accAddName'), role: v('accAddRole'), post: document.getElementById('accAddPostIn')?.textContent.trim(), btn: document.getElementById('accAdd')?.textContent.trim(), focus: document.activeElement?.id, sy: Math.round(scrollY) }
})
async function fill(cs, ini, seat, cat, name, role) {
  await p.fill('#accAddCs', cs); await p.fill('#accAddIni', ini)
  const sv = await p.evaluate(s => [...document.querySelector('#accAddSeat').options].find(o => o.textContent.trim().startsWith(s))?.value, seat)
  await p.selectOption('#accAddSeat', sv); await sleep(200)
  if (cat) { const cv = await p.evaluate(c => [...document.querySelector('#accAddCat')?.options || []].find(o => o.value === c || o.textContent.trim() === c)?.value, cat); if (cv) await p.selectOption('#accAddCat', cv) }
  if (name) { await p.fill('#accAddName', name); await sleep(300) }
  if (role) await p.selectOption('#accAddRole', { label: role })
  await sleep(300)
}
const qualsRow = cs => p.evaluate(cs => {
  const rows = [...document.querySelectorAll('#page-quals tr, #page-quals [data-pid], #page-quals .qrow')].filter(r => r.getBoundingClientRect().height > 1)
  const r = rows.find(r => r.textContent.includes(cs))
  return r ? r.textContent.replace(/\s+/g, ' ').trim().slice(0, 200) : null
}, cs)
try {
  await signIn(w, 'ad9'); await users(w)
  let r = await usersRead(w); FACT('U27.start149', { head: r.head, rows: r.people.length })
  /* door 1: Users' + Add a person */
  await toTop(w)
  await P('#accAddOpen', 'U27-01-users-door'); FACT('U27.door1', await form())
  await P('#accAddCancel', 'U27-02-cancel'); FACT('U27.door1.cancel', { opener: await boxOf(w, '#accAddOpen'), form: await form() })
  /* door 2: Quals' + Add person */
  await go(w, 'quals'); await shot(w, 'U27-03-quals')
  await P('#qAddToggle', 'U27-04-quals-door', 1500)
  FACT('U27.door2', { page: await curPage(w), form: await form(), order: (await order(w)).slice(0, 4) })
  await P('#accAddCancel', 'U27-05-quals-door-cancel')
  /* man 1: Walkpa, Pilot, sign-in, Member, Post in 7 Dec, no search */
  await toTop(w); await tap(w, '#accAddOpen', 800)
  await fill('Walkpa', 'WP', 'Pilot', 'B', 'walkpa@mail', 'Member')
  FACT('U27.m1.date', await pickDate(w, '#accAddPostIn', '2026-12-07', 'U27-06-m1-calendar'))
  FACT('U27.m1.filled', await form()); await shot(w, 'U27-07-m1-filled')
  await P('#accAdd', 'U27-08-m1-added', 1000)
  FACT('U27.m1.after', { note: await noteNow(w), form: await form(), order: await order(w) })
  r = await usersRead(w); FACT('U27.m1.count', r.head)
  /* C1: the form after the add (no search) */
  if (await p.locator('#accAddCancel:visible').count()) await P('#accAddCancel', 'U27-09-m1-cancel')
  await p.fill('#accFind', 'Walkpa'); await sleep(600); FACT('U27.m1.search', await order(w)); await shot(w, 'U27-10-m1-search')
  await p.fill('#accFind', ''); await sleep(500)
  /* man 2: Walkwb, WSO, no sign-in, through Quals' door, "zzqq" typed */
  await go(w, 'quals'); await tap(w, '#qAddToggle', 1500)
  await p.fill('#accFind', 'zzqq'); await sleep(600); FACT('U27.m2.zzqq', await order(w))
  await fill('Walkwb', 'WB', 'WSO', 'C', null, null)
  FACT('U27.m2.filled', await form()); await shot(w, 'U27-11-m2-filled-zzqq')
  await P('#accAdd', 'U27-12-m2-added-zzqq', 1000)
  FACT('U27.m2.after', { note: await noteNow(w), form: await form(), order: await order(w), find: await findVal(w) })
  await sleep(200); await shot(w, 'U27-13-m2-after')
  if (await p.locator('#accAddCancel:visible').count()) { await P('#accAddCancel', 'U27-14-m2-cancel'); FACT('U27.m2.cancel', { opener: await boxOf(w, '#accAddOpen'), order: await order(w) }) }
  await p.fill('#accFind', ''); await sleep(500)
  r = await usersRead(w); FACT('U27.m2.count', { head: r.head, rows: r.people.map(x => x.name) })
  const wb = await pidOf(w, 'Walkwb'), pa = await pidOf(w, 'Walkpa')
  FACT('U27.m2.row', await p.evaluate(pid => { const r = document.querySelector(`[data-testid="acc-groups"] .acc-row[data-person="${pid}"]`); const dots = [...r.querySelectorAll('[role=img]')].map(d => (d.getAttribute('aria-label') || '') + ':' + getComputedStyle(d.querySelector('*') || d).backgroundColor); return { text: r.textContent.replace(/\s+/g, ' ').trim(), dots } }, wb))
  await p.locator(`[data-testid="acc-groups"] .acc-row[data-person="${wb}"]`).scrollIntoViewIfNeeded(); await sleep(300)
  const wbBox = await boxOf(w, `[data-testid="acc-groups"] .acc-row[data-person="${wb}"]`); await shot(w, 'U27-15-m2-row-nosignin', wbBox)
  /* Quals on 149 */
  await go(w, 'quals'); await tap(w, '#qViewA', 800).catch(() => {})
  FACT('U27.quals149', { pa: await qualsRow('Walkpa'), wb: await qualsRow('Walkwb') })
  await shot(w, 'U27-16-quals149')
  /* Leave War */
  await go(w, 'leavewar'); await sleep(1500); await shot(w, 'U27-17-leavewar')
  FACT('U27.lw', await p.evaluate(() => { const t = document.querySelector('#page-leavewar')?.innerText || ''; const i = t.indexOf('Walkpa'); return { has: i >= 0, around: i >= 0 ? t.slice(Math.max(0, i - 80), i + 200).replace(/\s+/g, ' ') : t.slice(0, 300).replace(/\s+/g, ' ') } }))
  /* Saber on 150: Walkpc, Personnel, "Walkpc" typed */
  await signOut(w); await signIn(w, 'ad'); await pick(w, 150); await users(w)
  r = await usersRead(w); FACT('U27.start150', r.head)
  await toTop(w); await tap(w, '#accAddOpen', 800)
  await p.fill('#accFind', 'Walkpc'); await sleep(500)
  await fill('Walkpc', 'WC', 'Personnel', null, null, null)
  FACT('U27.m3.filled', await form()); await shot(w, 'U27-18-m3-filled')
  await P('#accAdd', 'U27-19-m3-added', 1000)
  FACT('U27.m3.after', { note: await noteNow(w), form: await form(), order: await order(w) })
  if (await p.locator('#accAddCancel:visible').count()) await P('#accAddCancel', 'U27-20-m3-cancel')
  await p.fill('#accFind', ''); await sleep(500)
  r = await usersRead(w); FACT('U27.m3.count', { head: r.head, rows: r.people.map(x => x.name + '/' + x.sub) })
  await go(w, 'quals'); await tap(w, '#qViewA', 800).catch(() => {})
  FACT('U27.quals150', await qualsRow('Walkpc')); await shot(w, 'U27-21-quals150')
  await signOut(w)
  /* Walkpa signs in */
  await signIn(w, 'walkpa@mail', 'x')
  FACT('U27.walkpa', { bar: await barSq(w), page: await curPage(w), who: await p.evaluate(() => document.querySelector('#drawerUser, .topbar .who, [data-testid="whoami"]')?.textContent.trim() ?? null), text: (await p.evaluate(() => document.body.innerText.slice(0, 300))).replace(/\s+/g, ' ') })
  await shot(w, 'U27-22-walkpa-signed-in')
  await signOut(w)
  /* clean up: Kestrel deletes Walkpa and Walkwb; Saber deletes Walkpc */
  await signIn(w, 'ad9'); await users(w)
  for (const cs of ['Walkpa', 'Walkwb']) { const pid = await pidOf(w, cs); await tap(w, rowSel(pid), 700); await tap(w, '#accEdDel', 500); await tap(w, '#accEdDel', 900); FACT('U27.del.' + cs, await noteNow(w)) }
  r = await usersRead(w); FACT('U27.end149', r.head)
  await signOut(w); await signIn(w, 'ad'); await pick(w, 150); await users(w)
  { const pid = await pidOf(w, 'Walkpc'); await tap(w, rowSel(pid), 700); await tap(w, '#accEdDel', 500); await tap(w, '#accEdDel', 900); FACT('U27.del.Walkpc', await noteNow(w)) }
  r = await usersRead(w); FACT('U27.end150', r.head)
} finally { say('errs', JSON.stringify(w.errs)); FACT('tapms', TAPMS); await close(w); await closeAll() }
