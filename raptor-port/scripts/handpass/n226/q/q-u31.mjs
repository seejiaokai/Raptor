// q-u31 - U31, short-row access: Save, Cancel and its limits, on the phone (walker Q, U4's walk, chat 226).
// World world.json. Saber adds on 142 a disposable admin Walkfa (walkfa@mail, Admin); Kestrel gives him Plan of 149.
import { resolve } from 'node:path'
import { world, signIn, signOut, users, tap, sleep, say, FACT, usersRead, openRow, close, closeAll, TMP, press, shot, rowSel, foldSel, foldUnit, lineBtn, noteNow, pick, barSq, curPage, pidOf, boxOf, toTop, openBurger, closeBurger, offered, PID, TAPMS } from './q-lib.mjs'
say('q-u31 v1')
const w = await world({ state: resolve(TMP, 'world.json') })
const p = w.page
const P = (t, n, s = 900) => press(w, t, n, s)
const sqns = async () => {
  await openBurger(w)
  if (await p.locator('#drawerSqnBtn:visible').count() && !(await p.locator('#drawerSqnList:visible').count())) await tap(w, '#drawerSqnBtn', 500)
  const o = await offered(w); await shot(w, 'U31-x-menu-' + w.user)
  await p.keyboard.press('Escape').catch(() => {}); await closeBurger(w); return o
}
const shortRow = () => p.evaluate(() => {
  const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 0); if (!ed) return null
  const row = ed.closest('.acc-row')
  return { short: ed.dataset.short === '1', unsaved: ed.dataset.unsaved || null, head: row.querySelector('.acc-main, .acc-tap')?.textContent.replace(/\s+/g, ' ').trim(), dots: row.querySelectorAll('[role=img]').length, inputs: [...ed.querySelectorAll('input,select')].map(i => i.id), lines: [...ed.querySelectorAll('[aria-label^="Access to "]')].map(g => g.getAttribute('aria-label') + '=' + [...g.querySelectorAll('button')].map(b => b.dataset.line + (b.getAttribute('aria-pressed') === 'true' ? '*' : '') + (b.disabled ? '(off)' : '')).join('/')), notes: [...ed.querySelectorAll('.adm-note, .acc-note, p')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.textContent.replace(/\s+/g, ' ').trim()), btns: [...ed.querySelectorAll('button')].filter(b => b.getBoundingClientRect().height > 0 && !b.dataset.line).map(b => b.textContent.trim()) }
})
async function openShort(pid, num, name) {
  const u = await foldUnit(w, num)
  if ((await p.getAttribute(foldSel(u), 'aria-expanded')) !== 'true') await tap(w, foldSel(u), 600)
  await P(rowSel(pid, u), name); return shortRow()
}
try {
  /* set-up: Saber adds Walkfa, admin of 142; finds a 142 man with no sign-in */
  await signIn(w, 'ad'); await users(w)
  await toTop(w); await tap(w, '#accAddOpen', 800)
  await p.fill('#accAddCs', 'Walkfa'); await p.fill('#accAddIni', 'WF')
  await p.selectOption('#accAddSeat', await p.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Pilot/.test(o.textContent))?.value)); await sleep(200)
  await p.selectOption('#accAddCat', 'B'); await p.fill('#accAddName', 'walkfa@mail'); await sleep(300); await p.selectOption('#accAddRole', { label: 'Admin' })
  await tap(w, '#accAdd', 1000); FACT('U31.add', await noteNow(w)); await tap(w, '#accAddCancel', 500)
  const fa = await pidOf(w, 'Walkfa')
  const r142 = await usersRead(w); const nos = r142.people.find(x => /^no sign-in/.test(x.sub)); FACT('U31.nosignin', nos)
  /* 1. Saber on 149: Ranger's short row */
  await pick(w, 149); await users(w)
  FACT('U31.1.saber149', await openShort(PID.us, 142, 'U31-01a-saber-ranger')); await tap(w, '#accEdCancel', 500)
  await pick(w, 150); await users(w)
  FACT('U31.1.saber150', await openShort(PID.us, 142, 'U31-01b-saber150-ranger')); await tap(w, '#accEdCancel', 500)
  await signOut(w)
  /* Kestrel on 149 */
  await signIn(w, 'ad9'); await users(w)
  FACT('U31.1.kestrel', await openShort(PID.us, 142, 'U31-01c-kestrel-ranger'))
  /* 2. None, Cancel */
  await P(lineBtn(149, 'none'), 'U31-02a-none'); FACT('U31.2.picked', await shortRow())
  /* 5. survives a search and a clear */
  await p.fill('#accFind', 'zzqq'); await sleep(600); await shot(w, 'U31-05a-zzqq'); await p.fill('#accFind', ''); await sleep(700); FACT('U31.5', await shortRow()); await shot(w, 'U31-05b-cleared')
  await P('#accEdCancel', 'U31-02b-cancel'); FACT('U31.2.cancel', (await usersRead(w)).folds.flatMap(f => f.rows.filter(x => x.pid === PID.us).map(x => x.sub)))
  await openShort(PID.us, 142, 'U31-02c-reopen'); FACT('U31.2.reopen', await shortRow())
  await tap(w, lineBtn(149, 'none'), 400); await P('#accEdSave', 'U31-02d-save', 1000); FACT('U31.2.save', { note: await noteNow(w), row: await shortRow(), sub: (await usersRead(w)).folds.flatMap(f => f.rows.filter(x => x.pid === PID.us).map(x => x.sub)) })
  await signOut(w); await signIn(w, 'us'); FACT('U31.2.rangerNone', { bar: await barSq(w), offered: await sqns() }); await signOut(w)
  await signIn(w, 'ad9'); await users(w)
  await openShort(PID.us, 142, 'U31-02e-reopen'); await tap(w, lineBtn(149, 'view'), 400); await tap(w, '#accEdSave', 1000); FACT('U31.2.viewBack', await noteNow(w))
  await signOut(w); await signIn(w, 'us'); FACT('U31.2.rangerView', { offered: await sqns() }); await signOut(w)
  /* 3. Kestrel gives Walkfa Plan of 149 */
  await signIn(w, 'ad9'); await users(w)
  FACT('U31.3.open', await openShort(fa, 142, 'U31-03a-walkfa'))
  await P(lineBtn(149, 'plan'), 'U31-03b-plan'); await P('#accEdSave', 'U31-03c-save', 1000); FACT('U31.3.save', { note: await noteNow(w), sub: (await usersRead(w)).people.filter(x => x.pid === fa).map(x => x.sub).concat((await usersRead(w)).folds.flatMap(f => f.rows.filter(x => x.pid === fa).map(x => f.unit + ':' + x.sub))) })
  /* 6, 7. foreign rows as Kestrel: member Ranger, admin Hunter (on People as Plan holder), master Saber, no-sign-in man */
  const u142 = await foldUnit(w, 142)
  const rowsTxt = await p.evaluate(u => [...document.querySelectorAll(`[data-testid="acc-folds"] .acc-list[data-unit="${u}"] .acc-row`)].filter(r => /^(Ranger|Saber|Blade|Ace)/.test(r.querySelector('.acc-name')?.textContent || '')).map(r => ({ text: r.textContent.replace(/\s+/g, ' ').trim(), dots: r.querySelectorAll('[role=img]').length })), u142)
  FACT('U31.6.rows', rowsTxt)
  for (const [k, pid] of [['member', PID.us], ['master', PID.ad], ['admin', 'pmxBLADE'], ['nosignin', nos?.pid]]) {
    let id = pid
    if (k === 'admin') id = await p.evaluate(u => [...document.querySelectorAll(`[data-testid="acc-folds"] .acc-list[data-unit="${u}"] .acc-row`)].find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === 'Walkfa')?.dataset.person ?? null, u142)
    if (!id) { FACT('U31.6.' + k, 'not in the fold'); continue }
    FACT('U31.6.' + k, await openShort(id, 142, 'U31-06-' + k))
    await shot(w, 'U31-06-' + k + '-crop', await boxOf(w, '#page-admin [data-testid="acc-folds"] .acc-edit'))
    await P('#accEdCancel', 'U31-06-' + k + '-cancel'); FACT('U31.6.' + k + '.closed', await shortRow())
  }
  await signOut(w)
  /* 3b. Walkfa reaches Users on 149 */
  await signIn(w, 'walkfa@mail', 'x'); FACT('U31.3.walkfaMenu', await sqns())
  const ok = await pick(w, 149); await users(w); FACT('U31.3.walkfaUsers', { picked: ok, bar: await barSq(w), page: await curPage(w), head: (await usersRead(w)).head }); await shot(w, 'U31-03d-walkfa-149-users')
  await signOut(w)
  /* 4. Hunter, a Plan holder, at Walkfa's line */
  await signIn(w, 'ad2'); await pick(w, 149); await users(w)
  const onPeople = (await usersRead(w)).people.some(x => x.pid === fa)
  if (onPeople) { await P(rowSel(fa), 'U31-04-hunter-walkfa'); FACT('U31.4', await shortRow()) } else FACT('U31.4', await openShort(fa, 142, 'U31-04-hunter-walkfa'))
  await shot(w, 'U31-04b-crop', await boxOf(w, '#page-admin .acc-edit'))
  await tap(w, '#accEdCancel', 500)
  FACT('U31.1.hunter', await openShort(PID.us, 142, 'U31-01d-hunter-ranger')); await tap(w, '#accEdCancel', 500)
  await signOut(w)
  /* Mako on 150 */
  await signIn(w, 'mako', 'x'); await users(w)
  FACT('U31.1.mako', await openShort(PID.us, 142, 'U31-01e-mako-ranger')); await tap(w, '#accEdCancel', 500)
  await signOut(w)
  /* clean up: Saber deletes Walkfa */
  await signIn(w, 'ad'); await users(w)
  await tap(w, rowSel(fa), 700); await tap(w, '#accEdDel', 500); await tap(w, '#accEdDel', 900); FACT('U31.del', await noteNow(w)); FACT('U31.end', (await usersRead(w)).head)
} finally { say('errs', JSON.stringify(w.errs)); FACT('tapms', TAPMS); await close(w); await closeAll() }
