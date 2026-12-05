// q-u29 - U29, Archive, rename, Restore, "Restore as", on the phone (walker Q, U4's walk, chat 226).
// Kestrel on 149 adds the disposable Walkar (Pilot, CAT B, walkar@mail, Member), archives, renames (Walkarr), restores
// with Post in 3 Dec 26; Walkar signs in (Check my quals); again with Later; archived once more, a new live Walkarr is
// added, the archived man restored as Walkas. Clean up: both deleted.
import { resolve } from 'node:path'
import { world, signIn, signOut, users, tap, sleep, say, FACT, usersRead, openRow, close, closeAll, TMP, press, shot, rowSel, noteNow, barSq, go, order, curPage, pidOf, boxOf, pickDate, toTop, TAPMS } from './q-lib.mjs'
say('q-u29 v1')
const w = await world({ state: resolve(TMP, 'world.json') })
const p = w.page
const P = (t, n, s = 900) => press(w, t, n, s)
const archRow = pid => `#accArchList .acc-row[data-person="${pid}"] .acc-tap`
const counts = async () => { const r = await usersRead(w); return { head: r.head, arch: r.arch?.words ?? null } }
const archDots = pid => p.evaluate(pid => { const r = document.querySelector(`.acc-row[data-person="${pid}"]`); return r ? { text: r.textContent.replace(/\s+/g, ' ').trim(), dots: [...r.querySelectorAll('[role=img]')].map(d => d.getAttribute('aria-label')) } : null }, pid)
const visibleText = () => p.evaluate(() => [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 && e.getBoundingClientRect().height > 0 && /welcome|quals|later/i.test(e.textContent)).map(e => (e.tagName + '#' + (e.id || '') + ':' + e.textContent.trim()).slice(0, 120)).slice(0, 12))
async function addMan(cs, ini, name) {
  await toTop(w); await tap(w, '#accAddOpen', 800)
  await p.fill('#accAddCs', cs); await p.fill('#accAddIni', ini)
  await p.selectOption('#accAddSeat', await p.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Pilot/.test(o.textContent))?.value)); await sleep(200)
  await p.selectOption('#accAddCat', 'B')
  if (name) { await p.fill('#accAddName', name); await sleep(300); await p.selectOption('#accAddRole', { label: 'Member' }) }
  await tap(w, '#accAdd', 1000); const n = await noteNow(w); await tap(w, '#accAddCancel', 500); return n
}
async function openArch(pid) { if (!(await p.locator('#accArchList:visible').count())) await tap(w, '#accArchToggle', 600); await tap(w, archRow(pid), 700) }
async function welcome(label, name) {
  await signOut(w); await signIn(w, 'walkar@mail', 'x'); await sleep(800)
  const t = await visibleText(); FACT(label + '.welcome', { note: await noteNow(w), page: await curPage(w), t })
  await shot(w, name)
  const b = p.getByRole('button', { name: label.endsWith('later') ? /^Later$/ : /Check my quals/ }).filter({ visible: true }).first()
  if (await b.count()) { await press(w, b, name + '-press', 1200); FACT(label + '.after', { page: await curPage(w), note: await noteNow(w), t: await visibleText() }) }
  else FACT(label + '.after', 'no button')
  await signOut(w); await signIn(w, 'ad9'); await users(w)
}
try {
  await signIn(w, 'ad9'); await users(w)
  FACT('U29.add', await addMan('Walkar', 'WR', 'walkar@mail'))
  const ar = await pidOf(w, 'Walkar'); FACT('U29.start', { pid: ar, ...(await counts()) })
  /* 1 */
  await P(rowSel(ar), 'U29-01a-open'); await P('#accEdArchive', 'U29-01b-archive', 1000)
  FACT('U29.1', { note: await noteNow(w), ...(await counts()) })
  /* 2 */
  await p.fill('#accFind', 'Walkar'); await sleep(700); FACT('U29.2', { order: await order(w), arch: (await usersRead(w)).arch }); await toTop(w); await shot(w, 'U29-02-search')
  FACT('U29.1.dots', await archDots(ar))
  /* 3 */
  await P(archRow(ar), 'U29-03-arch-open'); FACT('U29.3', await openRow(w))
  /* 4 rename */
  await p.fill('#accArCs', 'Walkarr'); await sleep(300); FACT('U29.4.btns', (await openRow(w))?.btns)
  await P('#accArSave', 'U29-04a-save-name', 1000); FACT('U29.4', { note: await noteNow(w), order: await order(w), row: await openRow(w) })
  await p.fill('#accFind', 'Walkarr'); await sleep(600); FACT('U29.4.search', await order(w)); await shot(w, 'U29-04b-search-new-name')
  /* 5 restore with a date */
  if (!(await openRow(w))) await openArch(ar)
  FACT('U29.5.date', await pickDate(w, '#accArPostIn', '2026-12-03', 'U29-05a-calendar'))
  await P('#accArRestore', 'U29-05b-restore', 1000); FACT('U29.5', { note: await noteNow(w), order: await order(w) })
  await p.fill('#accFind', ''); await sleep(500); FACT('U29.5.counts', await counts()); FACT('U29.5.row', await archDots(ar))
  await go(w, 'leavewar'); await sleep(1500); await shot(w, 'U29-05c-leavewar')
  await go(w, 'admin'); await users(w)
  /* 6 welcome back, Check my quals; then Later */
  await welcome('U29.6.check', 'U29-06a-welcome')
  await tap(w, rowSel(ar), 700); await tap(w, '#accEdArchive', 900); await openArch(ar); await tap(w, '#accArRestore', 1000); FACT('U29.6.again', await noteNow(w))
  await welcome('U29.6.later', 'U29-06b-welcome-later')
  /* 7 archive again; a new live Walkarr; the archived man's row */
  await tap(w, rowSel(ar), 700); await tap(w, '#accEdArchive', 900); FACT('U29.7.arch', await noteNow(w))
  FACT('U29.7.add', await addMan('Walkarr', 'WN', null))
  const nw = await pidOf(w, 'Walkarr'); FACT('U29.7.newPid', nw)
  await openArch(ar); FACT('U29.7.row', await openRow(w)); await shot(w, 'U29-07-taken', await boxOf(w, '#accArchList .acc-edit'))
  /* 8 restore as another name */
  await p.fill('#accArCs', 'Walkas'); await sleep(300); FACT('U29.8.btn', await p.textContent('#accArRestore'))
  await P('#accArRestore', 'U29-08a-restore-as', 1000); FACT('U29.8', { note: await noteNow(w), ...(await counts()) })
  const r = await usersRead(w); FACT('U29.8.rows', r.people.filter(x => /^Walk/.test(x.name)).map(x => x.pid + ':' + x.name + '/' + x.sub))
  await p.fill('#accFind', 'Walka'); await sleep(600); await shot(w, 'U29-08b-two-people'); await p.fill('#accFind', ''); await sleep(400)
  await go(w, 'leavewar'); await sleep(1500); await shot(w, 'U29-08c-leavewar')
  await go(w, 'quals'); await sleep(800); FACT('U29.8.quals', await p.evaluate(() => [...document.querySelectorAll('#page-quals tr')].filter(r => /Walka/.test(r.textContent)).map(r => r.textContent.replace(/\s+/g, ' ').trim().slice(0, 80))))
  await signOut(w); await signIn(w, 'walkar@mail', 'x'); FACT('U29.8.signin', { bar: await barSq(w), page: await curPage(w), t: await visibleText() }); await shot(w, 'U29-08d-walkas-signin')
  await signOut(w); await signIn(w, 'ad9'); await users(w)
  /* 9 clean up */
  for (const cs of ['Walkas', 'Walkarr']) { const pid = await pidOf(w, cs); if (!pid) { FACT('U29.del.' + cs, 'not found'); continue } await tap(w, rowSel(pid), 700); await tap(w, '#accEdDel', 500); await tap(w, '#accEdDel', 900); FACT('U29.del.' + cs, await noteNow(w)) }
  FACT('U29.end', await counts())
} finally { say('errs', JSON.stringify(w.errs)); FACT('tapms', TAPMS); await close(w); await closeAll() }
