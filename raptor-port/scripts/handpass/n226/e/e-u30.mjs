// e-u30 v1 (walker E, chat 226, 1 Dec 26) - U30: Delete - the first press, backing out, the result (desktop 125%).
// World wait.json (Nova, Blaze waiting on 149; nobody archived). Kestrel adds Walkdl (Pilot CAT C, sign-in walkdl@mail)
// and Walkda (WSO CAT B, no sign-in), archives Walkda; then arms and disarms Delete every way on both rows, and deletes
// both. node scripts/handpass/n226/e/e-u30.mjs (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, go, tap, sleep, say, FACT, openRow, rowSel, noteNow, close, closeAll, TMP, PID, row, dump, order, pic, picEl, shot, retype, rowByCs, pidOf, addPerson } from './e-lib.mjs'
say('e-u30 v2 (the curly apostrophe; Walkdl with no sign-in so the roster picker can offer him; Quals read before too)')
const w = await world({ state: JSON.parse(readFileSync(resolve(TMP, 'wait.json'), 'utf8')) })
const p = w.page
const J = JSON.stringify
const GOES = 'Goes: his account, his Quals row, every day still to come. Days he flew keep his puck. Can’t be undone.'
const armed = (del, note) => p.evaluate(([d, n]) => { const b = document.querySelector(d); const t = document.querySelector(n); return { btn: b && b.getBoundingClientRect().width > 1 ? b.textContent.trim() : null, cls: b?.className ?? null, note: t && t.getBoundingClientRect().width > 1 ? t.textContent.trim() : null } }, [del, note])
const rosterChoices = async () => {
  /* Give access's "On the roster" picker on Nova's request: the roster men a request can be matched to */
  const b = p.locator('#admWaiting .acc-row.req').filter({ hasText: 'nova@mail' }).locator('[data-approve]')
  if (!(await b.count())) return null
  await tap(w, b, 700)
  const modeBtn = p.locator('#page-admin .acc-mode button').filter({ hasText: /On the roster/ }).first()
  if (await modeBtn.count()) await tap(w, modeBtn, 400)
  const opts = await p.evaluate(() => [...(document.querySelector('#apvPid')?.options || [])].map(o => o.textContent.trim()))
  await tap(w, '#apvCancel', 400)
  return opts
}
try {
  await signIn(w, 'ad9'); await users(w)
  /* (no sign-in: the request's "On the roster" picker offers only roster men with no sign-in - so he can be looked for there) */
  const n1 = await addPerson(w, { cs: 'Walkdl', ini: 'DL', seat: 'Pilot', cat: 'C' })
  const n2 = await addPerson(w, { cs: 'Walkda', ini: 'DA', seat: 'WSO', cat: 'B' })
  if (await p.locator('#accAddCancel:visible').count()) await tap(w, '#accAddCancel', 400)
  const dl = await pidOf(w, 'Walkdl'), da = await pidOf(w, 'Walkda')
  await tap(w, rowSel(da), 700); await tap(w, '#accEdArchive', 700)
  const o0 = await order(w); FACT('u30.setup', { n1, n2, dl, da, order: o0 })
  const rc0 = await rosterChoices(); FACT('u30.rc0', rc0)
  await go(w, 'quals'); await sleep(500); if (await p.locator('#qViewA').count()) await tap(w, '#qViewA', 400)
  const q0 = await p.evaluate(() => ['Walkdl', 'Walkda'].filter(cs => [...document.querySelectorAll('#qtbl td.qname')].some(t => t.textContent.trim() === cs)))
  await go(w, 'admin'); await users(w)
  // 1. the first press (live row)
  await tap(w, rowSel(dl), 700); await tap(w, '#accEdDel', 400)
  const a1 = await armed('#accEdDel', '#accEdDelNote')
  const s1 = await picEl(w, 'U30-1-armed-live', `#page-admin .acc-row[data-person="${dl}"]`, 10)
  row('U30-1 first press arms Delete with its words', a1.btn === 'Tap again to delete Walkdl' && a1.note === GOES ? 'PASS' : 'FAIL', a1, s1)
  // 2. disarmed by Cancel; by closing and reopening; by opening another row
  await tap(w, '#accEdCancel', 400); await tap(w, rowSel(dl), 700); const a2a = await armed('#accEdDel', '#accEdDelNote')
  await tap(w, '#accEdDel', 300); await tap(w, rowSel(dl), 500); await tap(w, rowSel(dl), 700); const a2b = await armed('#accEdDel', '#accEdDelNote')
  await tap(w, '#accEdDel', 300); await tap(w, rowSel(PID.us9), 600); await tap(w, rowSel(dl), 700); const a2c = await armed('#accEdDel', '#accEdDelNote')
  const s2 = await picEl(w, 'U30-2-disarmed', `#page-admin .acc-row[data-person="${dl}"]`, 10)
  row('U30-2 Cancel / close-reopen / another row: no longer armed', [a2a, a2b, a2c].every(a => a.btn === 'Delete' && !a.note) ? 'PASS' : 'FAIL', { afterCancel: a2a, afterCloseReopen: a2b, afterAnotherRow: a2c }, s2)
  // 3. arm, hide with the search, clear
  await tap(w, '#accEdDel', 300); const a3pre = await armed('#accEdDel', '#accEdDelNote')
  await retype(w, 'zzqq'); const o3 = await order(w); await retype(w, '')
  const a3 = await armed('#accEdDel', '#accEdDelNote'); const op3 = await openRow(w)
  const s3 = await picEl(w, 'U30-3-after-hide-and-clear', `#page-admin .acc-row[data-person="${dl}"]`, 10)
  row('U30-3 armed, hidden by the search, cleared: not still armed (RECORD if it is)', a3pre.btn === 'Tap again to delete Walkdl' && a3.btn !== 'Tap again to delete Walkdl' ? 'PASS' : 'RECORD', { armedBefore: a3pre, hidden: o3, afterClear: a3, rowOpenAfterClear: op3?.pid ?? null }, s3)
  if (op3) await tap(w, '#accEdCancel', 300)
  // 4. the same on the archived row
  await tap(w, '#accArchToggle', 500)
  const arow = `#accArchList .acc-row[data-person="${da}"] .acc-tap`
  await tap(w, arow, 700); await tap(w, '#accArDel', 400); const b1 = await armed('#accArDel', '#accArDelNote')
  const s4a = await picEl(w, 'U30-4-armed-archived', '#accArchived', 10)
  await tap(w, '#accArCancel', 400); await tap(w, arow, 700); const b2a = await armed('#accArDel', '#accArDelNote')
  await tap(w, '#accArDel', 300); await tap(w, arow, 500); await tap(w, arow, 700); const b2b = await armed('#accArDel', '#accArDelNote')
  await tap(w, '#accArDel', 300); await tap(w, rowSel(PID.us9), 600); if ((await p.locator('#accArchToggle').getAttribute('aria-expanded')) !== 'true') await tap(w, '#accArchToggle', 400); await tap(w, arow, 700); const b2c = await armed('#accArDel', '#accArDelNote')
  await tap(w, '#accArDel', 300); const b3pre = await armed('#accArDel', '#accArDelNote'); await retype(w, 'zzqq'); await retype(w, ''); const b3 = await armed('#accArDel', '#accArDelNote'); const op4 = await openRow(w)
  const s4b = await picEl(w, 'U30-4-archived-after-hide-and-clear', '#accArchived', 10)
  row('U30-4 the archived row: arms with its words; Cancel / close-reopen / another row disarm', b1.btn === 'Tap again to delete Walkda' && b1.note === GOES && [b2a, b2b, b2c].every(a => a.btn === 'Delete' && !a.note) ? 'PASS' : 'FAIL', { armed: b1, afterCancel: b2a, afterCloseReopen: b2b, afterAnotherRow: b2c }, [s4a])
  row('U30-4 archived: armed, hidden, cleared (RECORD if still armed)', b3.btn !== 'Tap again to delete Walkda' ? 'PASS' : 'RECORD', { armedBefore: b3pre, afterClear: b3, rowOpen: op4?.pid ?? null }, s4b)
  if (op4) await tap(w, '#accArCancel', 300)
  // 5. two presses: deleted (live, with his callsign typed - step 6)
  const h5 = (await order(w)).find(x => x.startsWith('H:People'))
  await retype(w, 'Walkdl')
  await tap(w, rowSel(dl), 700); await tap(w, '#accEdDel', 300); await tap(w, '#accEdDel', 500); const n5 = await noteNow(w); await sleep(300)
  const o6 = await order(w)
  const s5 = await pic(w, 'U30-5-deleted-callsign-typed', { maxH: 700 })
  row('U30-5/6 two presses: "Walkdl deleted"; his callsign typed -> one "Nobody matches."', n5 === 'Walkdl deleted' && o6.filter(x => x.startsWith('NOBODY')).length === 1 && !o6.some(x => x.startsWith('PEOPLE')) ? 'PASS' : 'FAIL', { note: n5, order: o6 }, s5)
  // archived one: two presses
  await retype(w, '')
  if ((await p.locator('#accArchToggle').getAttribute('aria-expanded')) !== 'true') await tap(w, '#accArchToggle', 400)
  await tap(w, arow, 700); await tap(w, '#accArDel', 300); await tap(w, '#accArDel', 500); const n5b = await noteNow(w); await sleep(300)
  const o7 = await order(w)
  const s7 = await pic(w, 'U30-7-cleared-counts', { maxH: 1300 })
  row('U30-7 cleared: whole counts show the deletions; the emptied Archived heading goes', n5b === 'Walkda deleted' && h5 === 'H:People · 11' && o7.includes('H:People · 10') && !o7.some(x => x.startsWith('ARCH')) ? 'PASS' : 'FAIL', { note: n5b, peopleBefore: h5, order: o7 }, s7)
  // 8. no Restore or Undo offered
  const u8 = await p.locator('#undoBtn').evaluate(b => ({ disabled: b.disabled, title: b.title, aria: b.getAttribute('aria-label') }))
  const s8 = await shot(w, 'U30-8-undo-after-delete', await (async () => { const b = await p.locator('#undoBtn').boundingBox(); return { x: b.x - 200, y: 0, w: 520, h: 90 } })())
  await p.locator('#undoBtn').hover(); await sleep(1200)
  row('U30-8 no Undo of a delete: greyed, saying why', u8.disabled && /delet/i.test(u8.title || u8.aria || '') ? 'PASS' : 'FAIL', u8, s8)
  // he leaves Quals and the roster choices
  const rc1 = await rosterChoices()
  await go(w, 'quals'); await sleep(500); if (await p.locator('#qViewA').count()) await tap(w, '#qViewA', 400)
  const q = await p.evaluate(() => ['Walkdl', 'Walkda'].filter(cs => [...document.querySelectorAll('#qtbl td.qname')].some(t => t.textContent.trim() === cs)))
  row('U30-5 he leaves Users, Quals and the roster choices', rc0 && rc0.some(x => /Walkdl/.test(x)) && rc1 && !rc1.some(x => /Walkdl|Walkda/.test(x)) && q0.length >= 1 && q.length === 0 ? 'PASS' : 'FAIL', { rosterChoicesBefore: rc0?.filter(x => /Walk/.test(x)), rosterChoicesAfter: rc1?.filter(x => /Walk/.test(x)), rosterChoicesAfterAll: rc1?.length, qualsBefore: q0, qualsAfter: q }, [])
  FACT('errs', w.errs)
  dump('u30.json')
} finally { await close(w); await closeAll() }
