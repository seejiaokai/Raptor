// e-u29 v1 (walker E, chat 226, 1 Dec 26) - U29: Archive, rename, Restore, "Restore as" (desktop 125%). Base world.
// Kestrel on 149 adds Walkra (Pilot CAT C, sign-in walkra@mail, Member); archives him from his live row; searches him;
// renames him Walkrb ("Save name"); restores him with a chosen Post in; he signs in ("Welcome back" - Check my quals);
// archive and restore again ("Later"); archive again, a new live Walkrb added, the archived man "taken", "Restore as
// Walkrc". Clean up: both deleted. node scripts/handpass/n226/e/e-u29.mjs (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, go, tap, sleep, say, FACT, openRow, rowSel, noteNow, close, closeAll, TMP, row, dump, order, pic, picEl, shot, retype, rowByCs, pidOf, curPage, barSq, addPerson, pickDate, isoPlus, ORIGIN } from './e-lib.mjs'
say('e-u29 v2 (archive note words; open row kept open; the old name matches his sign-in)')
const w = await world({ state: JSON.parse(readFileSync(resolve(TMP, 'world.json'), 'utf8')) })
const p = w.page
const J = JSON.stringify
const heads = async () => { const o = await order(w); return { people: o.find(x => x.startsWith('H:People')) || null, arch: o.find(x => x.startsWith('ARCH[')) || null } }
async function trySignIn(u, pass = 'x') {
  if (w.user) await signOut(w)
  await p.waitForSelector('#luser', { timeout: 20000 })
  await p.fill('#luser', u); await p.fill('#lpass', pass); await p.click('#loginForm button[type=submit]'); await sleep(2200)
  const r = await p.evaluate(() => ({ badge: document.querySelector('#roleBadge')?.textContent.trim() ?? null, bar: [...document.querySelectorAll('.topbar .mark')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.trim()).join(''), welcome: (() => { const e = document.querySelector('#welcomeBack'); return e && e.getBoundingClientRect().width > 1 ? e.textContent.replace(/\s+/g, ' ').trim() : null })(), body: document.body.innerText.replace(/\s+/g, ' ').trim().slice(0, 160) }))
  w.user = r.badge ? u : null
  return r
}
async function outOfRefusal() {
  for (const s of ['#accOut']) if (await p.locator(s).filter({ visible: true }).count()) { await p.locator(s).filter({ visible: true }).first().click(); await sleep(800) }
  if (!(await p.locator('#luser:visible').count())) { await p.goto(ORIGIN + '/'); await p.waitForSelector('#luser', { timeout: 20000 }) }
  w.user = null
}
const archOpen = async pid => {
  if ((await p.locator('#accArchToggle').getAttribute('aria-expanded')) !== 'true') await tap(w, '#accArchToggle', 500)
  if (!(await p.locator(`#accArchList .acc-row[data-person="${pid}"] .acc-edit`).count())) await tap(w, `#accArchList .acc-row[data-person="${pid}"] .acc-tap`, 700)
}
try {
  await signIn(w, 'ad9'); await users(w)
  const nA = await addPerson(w, { cs: 'Walkra', ini: 'RA', seat: 'Pilot', cat: 'C', name: 'walkra@mail', role: 'Member' })
  if (await p.locator('#accAddCancel:visible').count()) await tap(w, '#accAddCancel', 400)
  const pid = await pidOf(w, 'Walkra'); const h0 = await heads(); FACT('u29.setup', { note: nA, pid, h0 })
  // 1. archive from his live row
  await tap(w, rowSel(pid), 700); await tap(w, '#accEdArchive', 700); const n1 = await noteNow(w); await sleep(300)
  const h1 = await heads()
  await tap(w, '#accArchToggle', 500); const r1 = await rowByCs(w, 'Walkra')
  const s1 = await picEl(w, 'U29-1-archived', '#accArchived', 10)
  await tap(w, '#accArchToggle', 400)
  const in1 = await trySignIn('walkra@mail'); const s1b = await shot(w, 'U29-1-his-signin-refused', { x: 0, y: 0, w: 1536, h: 400 })
  await outOfRefusal(); await signIn(w, 'ad9'); await users(w)
  row('U29-1 Archive: People -1, Archived +1, sign-in suspended', n1 === 'Walkra archived — his sign-in is suspended' && /Your access is suspended/.test(in1.body) && h0.people === 'H:People · 11' && h1.people === 'H:People · 10' && h1.arch === 'ARCH[▸ Archived · 1 rows=0]' && !in1.badge ? 'PASS' : 'FAIL', { note: n1, before: h0, after: h1, archivedRow: r1, signIn: in1 }, [s1, s1b])
  // 2. his exact callsign
  await retype(w, 'Walkra'); const o2 = await order(w); const s2 = await pic(w, 'U29-2-search-walkra', { maxH: 500 })
  row('U29-2 his callsign: Archived alone, open on him', J(o2) === J(['TOP[Find,Filter,AddOpen]', 'ARCH[▾ Archived · 1 rows=1]']) ? 'PASS' : 'FAIL', o2, s2)
  // 3. the archived row's controls
  await tap(w, `#accArchList .acc-row[data-person="${pid}"] .acc-tap`, 700)
  const ed3 = await openRow(w)
  const s3 = await picEl(w, 'U29-3-archived-row-open', '#accArchived', 10)
  const b3 = (ed3?.btns || []).map(b => b.split('|')[1])
  row('U29-3 archived row: Callsign/Name, Post in, Restore, Delete, Cancel; no Enable', ed3 && ed3.inputs.some(i => i.startsWith('accArCs=')) && b3.includes('Restore') && b3.includes('Delete') && b3.includes('Cancel') && !b3.includes('Enable') && (ed3.btns || []).some(b => b.startsWith('accArPostIn')) ? 'PASS' : 'FAIL', { inputs: ed3?.inputs, buttons: ed3?.btns }, s3)
  // 4. rename with Save name
  await p.fill('#accArCs', 'Walkrb'); await sleep(200)
  const btn4 = await p.evaluate(() => [...document.querySelectorAll('#accArRestore, #accArSave')].map(b => b.textContent.trim()))
  await tap(w, '#accArSave', 500); const n4 = await noteNow(w); await sleep(300)
  const o4a = await order(w); const open4 = !!(await openRow(w))
  await retype(w, 'Walkrb'); const o4b = await order(w); const r4 = await rowByCs(w, 'Walkrb')
  /* the old callsign typed alone: "Walkra" still finds him by his own sign-in walkra@mail (this page matches its own men by sign-in) */
  await retype(w, 'Walkra '); await retype(w, 'Walkra'); const o4c = await order(w)
  const s4 = await pic(w, 'U29-4-renamed-search', { maxH: 500 })
  row('U29-4 Save name: "Renamed Walkrb"; the search follows', n4 === 'Renamed Walkrb' && o4b.includes('ARCH[▾ Archived · 1 rows=1]') && r4.length === 1 ? 'PASS' : 'FAIL', { buttonsWhileTyped: btn4, note: n4, rowStillOpenAfterSaveName: open4, withWalkraTyped: o4a, newName: o4b, row: r4, walkraRetyped: o4c }, s4)
  // 5. pick a Post in and Restore
  await retype(w, '')
  await archOpen(pid)
  const post = isoPlus(2); const pk = await pickDate(w, '#accArPostIn', post)
  await tap(w, '#accArRestore', 600); const n5 = await noteNow(w); await sleep(300)
  const h5 = await heads(); const r5 = await rowByCs(w, 'Walkrb')
  const s5 = await pic(w, 'U29-5-restored', { maxH: 1200 })
  row('U29-5 Restore: People +1, Archived -1', h5.people === 'H:People · 11' && !h5.arch && r5.length === 1 && r5[0].where === 'people' ? 'PASS' : 'FAIL', { picked: post + ':' + pk, note: n5, heads: h5, row: r5 }, s5)
  // Leave War with that date (RECORD)
  await go(w, 'leavewar'); await sleep(1500)
  let s5b
  const lwFound = await p.locator('#page-leavewar *', { hasText: /^Walkrb$/ }).filter({ visible: true }).count()
  if (lwFound) { const l = p.locator('#page-leavewar *', { hasText: /^Walkrb$/ }).filter({ visible: true }).last(); await l.scrollIntoViewIfNeeded(); await sleep(300); const b = await l.boundingBox(); s5b = await shot(w, 'U29-5-leavewar-walkrb', { x: 0, y: Math.max(0, b.y - 160), w: 1536, h: 320 }) } else s5b = await shot(w, 'U29-5-leavewar')
  row('U29-5 Leave War uses the restore date (RECORD)', 'RECORD', { postIn: post, found: lwFound }, s5b)
  // 6. he signs in: Welcome back; Check my quals
  const in6 = await trySignIn('walkra@mail')
  const s6a = await shot(w, 'U29-6-welcome-back', { x: 0, y: 0, w: 1536, h: 420 })
  let chk = null
  if (in6.welcome) { await tap(w, '#welcomeCheck', 1200); chk = { page: await curPage(w), still: await p.locator('#welcomeBack:visible').count() } }
  const s6b = await shot(w, 'U29-6-check-my-quals', { x: 0, y: 0, w: 1536, h: 500 })
  await signOut(w)
  // again: archive + restore, then Later
  await signIn(w, 'ad9'); await users(w)
  await tap(w, rowSel(pid), 700); await tap(w, '#accEdArchive', 700); await archOpen(pid); await tap(w, '#accArRestore', 700)
  const in6b = await trySignIn('walkra@mail')
  let lat = null
  if (in6b.welcome) { await tap(w, '#welcomeLater', 800); lat = { page: await curPage(w), still: await p.locator('#welcomeBack:visible').count() } }
  const s6c = await shot(w, 'U29-6-later', { x: 0, y: 0, w: 1536, h: 420 })
  row('U29-6 "Welcome back" - Check my quals, then Later', /^Welcome back, Walkrb — check your quals and CAT\.\s*Check my quals\s*Later$/.test(in6.welcome || '') && chk?.page === 'quals' && chk.still === 0 && in6b.welcome && lat?.still === 0 ? 'PASS' : 'FAIL', { first: in6, check: chk, second: in6b, later: lat }, [s6a, s6b, s6c])
  await signOut(w)
  // 7. archive again; a new live Walkrb; the archived man says taken
  await signIn(w, 'ad9'); await users(w)
  await tap(w, rowSel(pid), 700); await tap(w, '#accEdArchive', 700)
  const nNew = await addPerson(w, { cs: 'Walkrb', ini: 'RB', seat: 'WSO', cat: 'B' })
  if (await p.locator('#accAddCancel:visible').count()) await tap(w, '#accAddCancel', 400)
  await archOpen(pid)
  const t7 = await p.evaluate(() => ({ taken: document.querySelector('#accArTaken')?.textContent.trim() ?? null, box: document.querySelector('#accArCs')?.value, restore: document.querySelector('#accArRestore')?.textContent.trim() }))
  const s7 = await picEl(w, 'U29-7-taken', '#accArchived', 10)
  row('U29-7 the archived man: callsign taken', /Walkrb is taken on the roster/.test(t7.taken || '') ? 'PASS' : 'FAIL', { newMan: nNew, ...t7 }, s7)
  // 8. Restore as Walkrc
  await p.fill('#accArCs', 'Walkrc'); await sleep(250)
  const b8 = await p.locator('#accArRestore').textContent()
  await tap(w, '#accArRestore', 600); const n8 = await noteNow(w); await sleep(300)
  const rb = await rowByCs(w, 'Walkrb'), rc = await rowByCs(w, 'Walkrc'), h8 = await heads()
  const s8 = await pic(w, 'U29-8-restored-as', { maxH: 1300 })
  const in8 = await trySignIn('walkra@mail')
  await signOut(w)
  row('U29-8 "Restore as Walkrc": two distinct people, sign-in with the restored one', b8 === 'Restore as Walkrc' && rb.length === 1 && rc.length === 1 && rb[0].pid !== rc[0].pid && /walkra@mail/.test(rc[0].sub) && /no sign-in/.test(rb[0].sub) && /Walkrc/.test(in8.badge || '') ? 'PASS' : 'FAIL', { button: b8, note: n8, walkrb: rb, walkrc: rc, heads: h8, signIn: in8 }, s8)
  // 9. clean up
  await signIn(w, 'ad9'); await users(w)
  const del = async cs => { const id = await pidOf(w, cs); if (!id) return cs + ': not found'; await tap(w, rowSel(id), 600); await tap(w, '#accEdDel', 300); await tap(w, '#accEdDel', 800); return noteNow(w) }
  const c = [await del('Walkrb'), await del('Walkrc')]
  row('U29 clean-up', (await heads()).people === 'H:People · 10' ? 'PASS' : 'FAIL', { deleted: c, heads: await heads() }, [])
  FACT('errs', w.errs)
  dump('u29.json')
} finally { await close(w); await closeAll() }
