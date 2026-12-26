// e-u26b v1 (walker E, chat 226, 1 Dec 26) - U26's firm lines and its unchanged-row RECORD (desktop 125%), world u26.json.
// Hunter on 149: (1) a changed whole row, then another row opened - no blocking question, the draft not saved;
// (2) a changed Give access, then the other request's Give access - the same; (3) an opened but UNCHANGED row, in view and
// hidden by "zzqq", then the squadron pick to 142 - RECORD. node scripts/handpass/n226/e/e-u26b.mjs (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, pick, tap, sleep, say, FACT, openRow, rowSel, noteNow, close, closeAll, TMP, PID, row, dump, order, picEl, pic, shot, retype, pidOf, barSq } from './e-lib.mjs'
say('e-u26b v1')
const STATE = JSON.parse(readFileSync(resolve(TMP, 'u26.json'), 'utf8'))
const J = JSON.stringify
const dialogs = p => p.evaluate(() => [...document.querySelectorAll('[role="dialog"], [role="alertdialog"], dialog[open]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.trim().slice(0, 120)))
const w = await world({ state: STATE })
const p = w.page
try {
  await signIn(w, 'ad2'); await pick(w, 149); await users(w)
  // 1
  await tap(w, rowSel(PID.us9), 700); await p.fill('#accEdName', 'walk9@mail')
  const condor = await pidOf(w, 'Condor')
  await tap(w, rowSel(condor), 700); const n1 = await noteNow(w); const d1 = await dialogs(p); const o1 = (await openRow(w))?.pid
  const s1 = await picEl(w, 'U26-firm-1-another-row-opened', `#page-admin .acc-row[data-person="${condor}"]`, 10)
  await tap(w, '#accEdCancel', 300); await tap(w, rowSel(PID.us9), 700); const v1 = await p.inputValue('#accEdName'); await tap(w, '#accEdCancel', 300)
  row('U26 firm: another row opened over a changed row - no question; the draft not saved', o1 === condor && !d1.length && v1 === 'us9' ? 'PASS' : 'FAIL', { opened: o1, note: n1, dialogs: d1, ospreyReopened: v1 }, s1)
  // 2
  const give = name => p.locator('#admWaiting .acc-row.req').filter({ hasText: name }).locator('[data-approve]')
  await tap(w, give('nova@mail'), 700); await p.fill('#apvIni', 'NX')
  await tap(w, give('blaze@mail'), 700); const n2 = await noteNow(w); const d2 = await dialogs(p)
  const g2 = await p.evaluate(() => [...document.querySelectorAll('#admWaiting .acc-row.req')].filter(r => r.querySelector('#apvGo')).map(r => r.querySelector('.acc-name')?.textContent.trim() + ':' + r.querySelector('#apvIni')?.value))
  const s2 = await picEl(w, 'U26-firm-2-other-request-opened', '#admWaiting', 8)
  await tap(w, '#apvCancel', 300); await tap(w, give('nova@mail'), 700); const v2 = await p.inputValue('#apvIni'); await tap(w, '#apvCancel', 300)
  row('U26 firm: the other request\'s Give access over a changed one - no question; the draft not saved', J(g2) === J(['blaze@mail:BZ']) && !d2.length && v2 === 'NV' ? 'PASS' : 'FAIL', { openNow: g2, note: n2, dialogs: d2, novaReopened: v2 }, s2)
  // 3 unchanged opened row, in view, then pick 142
  await tap(w, rowSel(PID.us9), 700)
  await pick(w, 142); const n3 = await noteNow(w); const at3 = await barSq(w)
  const s3 = await shot(w, 'U26-unchanged-row-in-view-pick', { x: 0, y: 0, w: 1536, h: 300 })
  row('U26 RECORD: an opened but unchanged row in view, then a squadron pick', 'RECORD', { note: n3, squadronAfter: at3 }, s3)
  if (!at3?.startsWith('149')) { await pick(w, 149) }
  await users(w)
  const r3b = (await openRow(w))?.pid ?? null
  // hidden
  if (!r3b) await tap(w, rowSel(PID.us9), 700)
  await retype(w, 'zzqq'); await sleep(2500)
  await pick(w, 142); const n4 = await noteNow(w); const at4 = await barSq(w)
  const s4 = await shot(w, 'U26-unchanged-row-hidden-pick', { x: 0, y: 0, w: 1536, h: 300 })
  let back4 = null
  if (!at4?.startsWith('149')) { await pick(w, 149) }
  await users(w); back4 = { find: await p.inputValue('#accFind'), open: (await openRow(w))?.pid ?? null }
  await retype(w, ''); const cl4 = (await openRow(w))?.pid ?? null
  row('U26 RECORD: an opened but unchanged row hidden by "zzqq", then a squadron pick', 'RECORD', { note: n4, squadronAfter: at4, backOn149: back4, afterClear: cl4, inViewCase_rowOpenAfterReturn: r3b }, s4)
  FACT('errs', w.errs)
  dump('u26b.json')
} finally { await close(w); await closeAll() }
