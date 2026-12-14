// e-u28 v1 (walker E, chat 226, 1 Dec 26) - U28: whole-row tasks - Give sign-in, sign-in + access together, the roles
// table, Suspend, Enable, Hunter's greyed boxes, own rows (desktop 125%). Base world. A disposable Walkdx (Pilot CAT C, no
// sign-in) added by Kestrel through "+ Add a person"; deleted at the end.
// node scripts/handpass/n226/e/e-u28.mjs (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, pick, tap, sleep, say, FACT, openRow, rowSel, noteNow, close, closeAll, TMP, PID, row, dump, order, pic, picEl, shot, retype, rowByCs, pidOf, curPage, barSq, focusNow, addPerson, ORIGIN, lineBtn } from './e-lib.mjs'
say('e-u28 v2 (the refusal read from the suspended screen\'s own words)')
const w = await world({ state: JSON.parse(readFileSync(resolve(TMP, 'world.json'), 'utf8')) })
const p = w.page
const J = JSON.stringify
/* a sign-in attempt that may be refused: what the screen says */
async function trySignIn(u, pass = 'x') {
  if (w.user) await signOut(w)
  await p.waitForSelector('#luser', { timeout: 20000 })
  await p.fill('#luser', u); await p.fill('#lpass', pass); await p.click('#loginForm button[type=submit]'); await sleep(2200)
  const r = await p.evaluate(() => {
    const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
    return { login: shown(document.querySelector('#luser')), says: [...document.querySelectorAll('#loginForm .err, #loginForm [role="alert"], .login-err, #lerr, #loginErr, #accessOff, #accessWaiting, #accForm')].filter(shown).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 240)), bar: [...document.querySelectorAll('.topbar .mark')].filter(shown).map(e => e.textContent.trim()).join(''), badge: document.querySelector('#roleBadge')?.textContent.trim() ?? null, body: document.body.innerText.replace(/\s+/g, ' ').trim().slice(0, 300), welcome: document.querySelector('#welcomeBack')?.textContent.trim() ?? null }
  })
  w.user = r.badge ? u : null
  return r
}
async function outOfRefusal() {
  /* back to the sign-in screen from a refused or waiting screen */
  for (const s of ['#accOut', '#logout:visible']) if (await p.locator(s).filter({ visible: true }).count()) { await p.locator(s).filter({ visible: true }).first().click(); await sleep(800) }
  if (!(await p.locator('#luser:visible').count())) { await p.goto(ORIGIN + '/'); await p.waitForSelector('#luser', { timeout: 20000 }) }
  w.user = null
}
try {
  await signIn(w, 'ad9'); await users(w)
  const n0 = await addPerson(w, { cs: 'Walkdx', ini: 'WX', seat: 'Pilot', cat: 'C' })
  if (await p.locator('#accAddCancel:visible').count()) await tap(w, '#accAddCancel', 400)
  const pid = await pidOf(w, 'Walkdx'); FACT('walkdx', { note: n0, pid })
  // 1. Give sign-in
  await tap(w, rowSel(pid), 700)
  const ed1 = await openRow(w)
  await p.fill('#accGiveName', 'walkdx@mail')
  const giveRole = await p.locator('#accGiveRole').evaluate(s => ({ value: s.value, options: [...s.options].map(o => o.textContent + (o.disabled ? '/off' : '')) }))
  await p.selectOption('#accGiveRole', 'main').catch(() => {})
  const s1a = await picEl(w, 'U28-1-give-signin', `#page-admin .acc-row[data-person="${pid}"]`, 10)
  await tap(w, '#accGive', 500); const n1 = await noteNow(w); await sleep(400)
  const r1 = await rowByCs(w, 'Walkdx')
  const in1 = await trySignIn('walkdx@mail')
  const s1b = await shot(w, 'U28-1-walkdx-signed-in', { x: 0, y: 0, w: 1536, h: 220 })
  row('U28-1 Give sign-in, then he signs in', n1 === 'Walkdx can sign in now' && /Walkdx/.test(in1.badge || '') && /^149/.test(in1.bar) ? 'PASS' : 'FAIL', { editorBtns: ed1?.btns, roleBox: giveRole, note: n1, row: r1, signIn: in1 }, [s1a, s1b])
  // 2. Hunter: his sign-in + a permitted access line together; Save; then Cancel and Escape variants
  await signOut(w).catch(() => {}); w.user = null
  await signIn(w, 'ad2'); await pick(w, 149); await users(w)
  await tap(w, rowSel(pid), 700)
  const ed2 = await openRow(w); FACT('u28.hunter.lines', ed2?.lines)
  await p.fill('#accEdName', 'walkdy@mail'); await tap(w, lineBtn(142, 'view'), 300)
  const s2a = await picEl(w, 'U28-2-hunter-two-changes', `#page-admin .acc-row[data-person="${pid}"]`, 10)
  await tap(w, '#accEdSave', 500); const n2 = await noteNow(w); await sleep(400)
  await tap(w, rowSel(pid), 700); const re2 = await openRow(w)
  const v2 = { name: await p.inputValue('#accEdName'), lines: re2?.lines }
  const s2b = await picEl(w, 'U28-2-reopened', `#page-admin .acc-row[data-person="${pid}"]`, 10)
  // Cancel variant
  await p.fill('#accEdName', 'walkdz@mail'); await tap(w, lineBtn(142, 'none'), 300); await tap(w, '#accEdCancel', 500)
  await tap(w, rowSel(pid), 700); const vc = { name: await p.inputValue('#accEdName'), lines: (await openRow(w))?.lines }
  // Escape variant (keys in the sign-in box)
  await p.fill('#accEdName', 'walkdz@mail'); await tap(w, lineBtn(142, 'none'), 300); await p.locator('#accEdName').focus(); await p.keyboard.press('Escape'); await sleep(500)
  const escClosed = !(await openRow(w)); const fEsc = await focusNow(w)
  await tap(w, rowSel(pid), 700); const ve = { name: await p.inputValue('#accEdName'), lines: (await openRow(w))?.lines }
  const s2c = await picEl(w, 'U28-2-after-cancel-and-escape', `#page-admin .acc-row[data-person="${pid}"]`, 10)
  const lv = ls => (ls || []).find(l => l.sq === '142')?.btns.find(b => b.pressed === 'true')?.v
  row('U28-2 sign-in and access saved together; Cancel and Escape save neither', n2 === 'Saved' && v2.name === 'walkdy@mail' && lv(v2.lines) === 'view' && vc.name === 'walkdy@mail' && lv(vc.lines) === 'view' && escClosed && ve.name === 'walkdy@mail' && lv(ve.lines) === 'view' ? 'PASS' : 'FAIL', { note: n2, saved: v2, afterCancel: vc, escClosedRow: escClosed, focusAfterEsc: fEsc, afterEscape: ve }, [s2a, s2b, s2c])
  // 3. the roles table: open, close, reopen; the editor's typed value kept
  await p.fill('#accEdName', 'walkdq@mail')
  const sum = p.locator('#page-admin .acc-edit [data-testid="acc-roles"] > summary').first()
  const st = async () => p.evaluate(() => { const d = document.querySelector('#page-admin .acc-edit [data-testid="acc-roles"]'); const t = d?.querySelector('table'); return { open: d?.open, tableShown: !!t && t.getBoundingClientRect().height > 1, rows: t ? [...t.querySelectorAll('tr')].length : 0, head: t ? [...t.querySelectorAll('thead th')].map(x => x.textContent.trim()) : [] } })
  await sum.click(); await sleep(400); const t1 = await st()
  const s3a = await picEl(w, 'U28-3-roles-table', '#page-admin .acc-edit [data-testid="acc-roles"]', 12)
  await sum.click(); await sleep(400); const t2 = await st()
  await sum.click(); await sleep(400); const t3 = await st()
  const kept = await p.inputValue('#accEdName')
  row('U28-3 "What each role allows" opens, closes, reopens; typing kept', t1.open && t1.tableShown && !t2.open && t3.open && kept === 'walkdq@mail' ? 'PASS' : 'FAIL', { t1, t2, t3, typedKept: kept }, s3a)
  await tap(w, '#accEdCancel', 400)
  // 4. Suspend (Kestrel)
  await signOut(w); await signIn(w, 'ad9'); await users(w)
  await tap(w, rowSel(pid), 700); await tap(w, '#accEdOnOff', 500); const n4 = await noteNow(w); await sleep(400)
  const r4 = await rowByCs(w, 'Walkdx')
  await retype(w, 'Walkdx'); const o4 = await order(w)
  const s4 = await pic(w, 'U28-4-suspended-searched', { maxH: 400 })
  await retype(w, '')
  row('U28-4 Suspend; still searchable (dots RECORD)', n4 === 'Walkdx suspended' && o4.includes('PEOPLE-LIST(1 rows,cols)') ? 'PASS' : 'FAIL', { note: n4, row: r4, search: o4 }, s4)
  // 5. he is refused; Enable; he signs in
  const in5 = await trySignIn('walkdy@mail')
  const s5a = await shot(w, 'U28-5-refused')
  await outOfRefusal()
  await signIn(w, 'ad9'); await users(w)
  await tap(w, rowSel(pid), 700); const btn5 = await p.locator('#accEdOnOff').textContent(); await tap(w, '#accEdOnOff', 500); const n5 = await noteNow(w); await sleep(300)
  const in5b = await trySignIn('walkdy@mail')
  const s5b = await shot(w, 'U28-5-enabled-signed-in', { x: 0, y: 0, w: 1536, h: 300 })
  row('U28-5 refused while suspended; Enable; signs in (note RECORD)', !in5.badge && /Your access is suspended/.test(in5.body) && btn5 === 'Enable' && n5 === 'Walkdx can sign in again' && /Walkdx/.test(in5b.badge || '') ? 'PASS' : 'FAIL', { refused: in5, button: btn5, note: n5, after: in5b }, [s5a, s5b])
  // 6. Hunter opens Kestrel's row
  await signOut(w); await signIn(w, 'ad2'); await pick(w, 149); await users(w)
  await tap(w, rowSel(PID.ad9), 700)
  const k6 = await p.evaluate(() => { const i = document.querySelector('#accEdName'); const n = document.querySelector('#accEdNameNote'); const rb = document.querySelector('#accEdRole'); return { readOnly: i?.readOnly, disabled: i?.disabled, opacity: i ? getComputedStyle(i).opacity : null, note: n?.textContent.trim() ?? null, role: rb ? { value: rb.value, disabled: rb.disabled, options: [...rb.options].map(o => o.textContent + (o.disabled ? '/off' : '')) } : null } })
  const s6 = await picEl(w, 'U28-6-hunter-on-kestrel', `#page-admin .acc-row[data-person="${PID.ad9}"]`, 10)
  row('U28-6 Hunter: Kestrel\'s sign-in greyed with its sentence', k6.readOnly && k6.note === 'Only 149\'s own admins or a master admin can change a 149 admin\'s sign-in.' ? 'PASS' : 'FAIL', k6, s6)
  // 7. Hunter opens a 149 member
  await tap(w, '#accEdCancel', 300); await tap(w, rowSel(PID.us9), 700)
  const m7 = await p.evaluate(() => { const rb = document.querySelector('#accEdRole'); const n = document.querySelector('#accEdRoleNote'); return { role: rb ? { value: rb.value, disabled: rb.disabled, options: [...rb.options].map(o => o.textContent + (o.disabled ? '/off' : '')) } : null, note: n?.textContent.trim() ?? null } })
  const s7 = await picEl(w, 'U28-7-hunter-on-osprey', `#page-admin .acc-row[data-person="${PID.us9}"]`, 10)
  row('U28-7 Hunter: Admin cannot be newly chosen for a 149 member', m7.role && m7.role.options.includes('Admin/off') ? 'PASS' : 'FAIL', { osprey: m7, kestrelRoleBox: k6.role }, s7)
  await tap(w, '#accEdCancel', 300)
  // 8. own rows
  const own = async (who, pidOwn) => { const l = p.locator(`#page-admin [data-testid="acc-groups"] .acc-row[data-person="${pidOwn}"]`).first(); if (!(await l.count())) return { who, found: false }; const i = await l.evaluate(r => ({ text: r.textContent.replace(/\s+/g, ' ').trim().slice(0, 80), disabled: r.querySelector('.acc-tap').disabled })); await l.locator('.acc-tap').click({ force: true }).catch(() => {}); await sleep(400); return { who, ...i, opened: !!(await openRow(w)) } }
  const o8 = [await own('Hunter on 149', PID.ad2)]
  const s8a = await picEl(w, 'U28-8-hunter-own-row', `#page-admin [data-testid="acc-groups"] .acc-row[data-person="${PID.ad2}"]`, 8)
  await pick(w, 142); await users(w); o8.push(await own('Hunter on 142', PID.ad2))
  await signOut(w); await signIn(w, 'ad'); await pick(w, 142); await users(w); o8.push(await own('Saber on 142', PID.ad))
  const s8b = await picEl(w, 'U28-8-saber-own-row', `#page-admin [data-testid="acc-groups"] .acc-row[data-person="${PID.ad}"]`, 8)
  await signOut(w); await signIn(w, 'ad9'); await users(w); o8.push(await own('Kestrel on 149', PID.ad9))
  row('U28-8 own rows: "you", not openable', o8.every(x => x.found !== false && /you/i.test(x.text) && x.disabled && !x.opened) ? 'PASS' : 'FAIL', o8, [s8a, s8b])
  // clean up
  await tap(w, rowSel(pid), 700); await tap(w, '#accEdDel', 300); await tap(w, '#accEdDel', 700)
  row('U28 clean-up', 'PASS', { note: await noteNow(w), head: (await order(w)).find(x => x.startsWith('H:People')) }, [])
  FACT('errs', w.errs)
  dump('u28.json')
} finally { await close(w); await closeAll() }
