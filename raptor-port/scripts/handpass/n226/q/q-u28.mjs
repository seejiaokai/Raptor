// q-u28 - U28, whole-row tasks: Give sign-in, sign-in + access line together, the roles fold, Suspend, Enable, the
// greyed rights, own rows; on the phone (walker Q, U4's walk, chat 226). Kestrel adds the disposable Walkgs (Pilot, CAT B,
// no sign-in); Hunter (Plan of 149, admin of 142) changes his sign-in and 142 line together; Saber for the own-row check.
import { resolve } from 'node:path'
import { world, signIn, signOut, users, tap, sleep, say, FACT, usersRead, openRow, close, closeAll, TMP, press, pressAt, shot, rowSel, noteNow, pick, barSq, go, order, curPage, pidOf, boxOf, lineBtn, toTop, foldSel, foldUnit, PID, TAPMS } from './q-lib.mjs'
say('q-u28 v1')
const w = await world({ state: resolve(TMP, 'world.json') })
const p = w.page
const P = (t, n, s = 900) => press(w, t, n, s)
const rowText = pid => p.evaluate(pid => { const r = document.querySelector(`[data-testid="acc-groups"] .acc-row[data-person="${pid}"]`); if (!r) return null; return { text: r.textContent.replace(/\s+/g, ' ').trim(), dots: [...r.querySelectorAll('[role=img]')].map(d => (d.getAttribute('aria-label') || '') + ':' + getComputedStyle(d.firstElementChild || d).backgroundColor), tap: r.querySelector('.acc-tap')?.disabled, title: r.querySelector('.acc-tap')?.title } }, pid)
const ed = () => p.evaluate(() => {
  const v = id => { const e = document.getElementById(id); return e ? { v: e.value, dis: e.disabled, ro: e.readOnly } : null }
  const role = document.querySelector('#accEdRole, #accGiveRole')
  return { name: v('accEdName') || v('accGiveName'), role: role ? { v: role.value, dis: role.disabled, opts: [...role.options].map(o => o.textContent.trim() + (o.disabled ? '(off)' : '')) } : null, notes: [...document.querySelectorAll('#page-admin .acc-edit .adm-note, #page-admin .acc-edit .acc-note, #accEdNameNote, [id$="Note"]')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.textContent.replace(/\s+/g, ' ').trim()), lines: [...document.querySelectorAll('#page-admin .acc-edit [aria-label^="Access to "]')].map(g => g.getAttribute('aria-label') + '=' + ([...g.querySelectorAll('button[aria-pressed="true"]')].map(b => b.dataset.line).join(',')) + ([...g.querySelectorAll('button')].every(b => b.disabled) ? '(off)' : '')) }
})
const loginWords = () => p.evaluate(() => [...document.querySelectorAll('#loginForm *, .login *, #page-login *')].filter(e => e.children.length === 0 && e.getBoundingClientRect().height > 0 && /\S/.test(e.textContent)).map(e => e.textContent.trim()).join(' | ').slice(0, 400))
const rolesFold = () => p.locator('#page-admin .acc-edit [data-testid="acc-roles"] summary').first()
try {
  await signIn(w, 'ad9'); await users(w)
  await toTop(w); await tap(w, '#accAddOpen', 800)
  await p.fill('#accAddCs', 'Walkgs'); await p.fill('#accAddIni', 'WG')
  await p.selectOption('#accAddSeat', await p.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Pilot/.test(o.textContent))?.value)); await sleep(200)
  await p.selectOption('#accAddCat', 'B'); await tap(w, '#accAdd', 1000); FACT('U28.add', await noteNow(w)); await tap(w, '#accAddCancel', 500)
  const gs = await pidOf(w, 'Walkgs'); FACT('U28.pid', gs)
  /* 1. Give sign-in */
  await P(rowSel(gs), 'U28-01a-open-nosignin'); FACT('U28.1.open', { row: await openRow(w), ed: await ed() })
  await p.fill('#accGiveName', 'walkgs@mail'); await sleep(200)
  await p.selectOption('#accGiveRole', { label: 'Member' }); await shot(w, 'U28-01b-typed')
  await P('#accGive', 'U28-01c-give', 1000); FACT('U28.1.note', await noteNow(w)); FACT('U28.1.row', await rowText(gs))
  await signOut(w); await signIn(w, 'walkgs@mail', 'x'); FACT('U28.1.signin', { bar: await barSq(w), page: await curPage(w) }); await shot(w, 'U28-01d-walkgs-in'); await signOut(w)
  /* 2. Hunter: sign-in and 142 line together; Save / Cancel / Escape */
  await signIn(w, 'ad2'); await pick(w, 149); await users(w)
  await P(rowSel(gs), 'U28-02a-hunter-open'); FACT('U28.2.open', await ed())
  await p.fill('#accEdName', 'walkgs2@mail'); await tap(w, lineBtn(142, 'view'), 400); await shot(w, 'U28-02b-both-changed')
  await P('#accEdCancel', 'U28-02c-cancel'); await tap(w, rowSel(gs), 700); FACT('U28.2.afterCancel', await ed())
  await p.fill('#accEdName', 'walkgs2@mail'); await tap(w, lineBtn(142, 'view'), 400)
  await p.keyboard.press('Escape'); await sleep(600); await shot(w, 'U28-02d-escape'); FACT('U28.2.afterEscape', { open: await openRow(w) })
  if (await openRow(w)) await tap(w, '#accEdCancel', 500)
  await tap(w, rowSel(gs), 700); FACT('U28.2.reopenAfterEscape', await ed())
  /* 3. the roles fold, with the typing held */
  await p.fill('#accEdName', 'walkgs2@mail'); await tap(w, lineBtn(142, 'view'), 400)
  const rf = rolesFold(); FACT('U28.3.fold', await rf.textContent())
  await P(rf, 'U28-03a-roles-open'); FACT('U28.3.open', { box: await boxOf(w, '#page-admin .acc-edit .acc-rt'), det: await p.getAttribute('#page-admin .acc-edit [data-testid="acc-roles"]', 'open'), ed: await ed(), wide: await p.evaluate(() => document.documentElement.scrollWidth) })
  await P(rf, 'U28-03b-roles-close'); await P(rf, 'U28-03c-roles-reopen'); FACT('U28.3.reopen', await ed())
  await P(rf, 'U28-03d-roles-close2')
  await P('#accEdSave', 'U28-02e-save', 1000); FACT('U28.2.saveNote', await noteNow(w))
  await tap(w, rowSel(gs), 700); FACT('U28.2.reopenAfterSave', await ed()); await shot(w, 'U28-02f-reopen-saved'); await tap(w, '#accEdCancel', 500)
  FACT('U28.2.row', await rowText(gs))
  /* 4. Suspend (Hunter) */
  await tap(w, rowSel(gs), 700)
  await P('#accEdOnOff', 'U28-04a-suspend', 1000); FACT('U28.4.note', await noteNow(w)); FACT('U28.4.row', await rowText(gs))
  const gb = await boxOf(w, `[data-testid="acc-groups"] .acc-row[data-person="${gs}"]`); await shot(w, 'U28-04b-suspended-row', gb)
  await p.fill('#accFind', 'Walkgs'); await sleep(600); FACT('U28.4.search', await order(w)); await shot(w, 'U28-04c-search'); await p.fill('#accFind', ''); await sleep(400)
  await signOut(w)
  /* 5. he is refused; Enable; he signs in */
  await signIn(w, 'walkgs2@mail', 'x'); await sleep(800); FACT('U28.5.refused', { page: await curPage(w), words: await loginWords(), luser: await p.locator('#luser:visible').count() }); await shot(w, 'U28-05a-refused')
  if (!(await p.locator('#luser:visible').count())) await signOut(w).catch(() => {})
  await signIn(w, 'ad9'); await users(w)
  await tap(w, rowSel(gs), 700); FACT('U28.5.btn', await p.textContent('#accEdOnOff'))
  await P('#accEdOnOff', 'U28-05b-enable', 1000); FACT('U28.5.note', await noteNow(w)); FACT('U28.5.row', await rowText(gs))
  await signOut(w); await signIn(w, 'walkgs2@mail', 'x'); await sleep(500)
  FACT('U28.5.in', { bar: await barSq(w), page: await curPage(w), note: await noteNow(w) }); await shot(w, 'U28-05c-walkgs-back')
  await signOut(w)
  /* 6, 7. Hunter: Kestrel's row; Osprey's row */
  await signIn(w, 'ad2'); await pick(w, 149); await users(w)
  await P(rowSel(PID.ad9), 'U28-06-hunter-kestrel'); FACT('U28.6', await ed())
  const nb = await boxOf(w, '#page-admin .acc-edit'); await shot(w, 'U28-06b-kestrel-box', nb)
  await tap(w, '#accEdCancel', 500)
  await P(rowSel(PID.us9), 'U28-07-hunter-osprey'); FACT('U28.7', await ed())
  await shot(w, 'U28-07b-osprey-box', await boxOf(w, '#page-admin .acc-edit'))
  await tap(w, '#accEdCancel', 500)
  /* 8. own rows: Hunter on 149 */
  FACT('U28.8.hunter', await rowText(PID.ad2))
  await pressAt(w, rowSel(PID.ad2), 'U28-08a-hunter-own'); FACT('U28.8.hunterOpen', await openRow(w))
  await signOut(w)
  await signIn(w, 'ad9'); await users(w)
  FACT('U28.8.kestrel', await rowText(PID.ad9)); await pressAt(w, rowSel(PID.ad9), 'U28-08b-kestrel-own'); FACT('U28.8.kestrelOpen', await openRow(w))
  /* clean up: delete Walkgs */
  await tap(w, rowSel(gs), 700); await tap(w, '#accEdDel', 500); await tap(w, '#accEdDel', 900); FACT('U28.del', await noteNow(w)); FACT('U28.end', (await usersRead(w)).head)
  await signOut(w)
  await signIn(w, 'ad'); await users(w)
  FACT('U28.8.saber', await rowText(PID.ad)); await pressAt(w, rowSel(PID.ad), 'U28-08c-saber-own'); FACT('U28.8.saberOpen', await openRow(w))
} finally { say('errs', JSON.stringify(w.errs)); FACT('tapms', TAPMS); await close(w); await closeAll() }
