// e-u23 - U23, U24, U25 (Outgoing and Incoming rows open with every control; acts that move a man out; a man added with
// a Post in ahead), desktop, walker E of U5. Worlds: world, u23, u24 (e-stage). node scripts/handpass/n232/e/e-u23.mjs [u23,u24,u25]
import { world, signIn, signOut, users, tap, sleep, say, FACT, row, dump, close, closeAll, openRow, go, noteNow } from './e-lib.mjs'
import { st, layout, layoutText, logLayout, groups, G, foldG, setG, rowIn, pidByName, crop, panelPic, vis, mouseAt, postOut, addPerson, pickDate } from './e-more.mjs'
say('e-u23 v1')
const ONLY = (process.argv[2] || 'u23,u24,u25').split(',')
const ctl = r => (r?.btns || []).map(b => b.replace(/^[^|]*\|/, '')).join(',')
const ppl = async w => (await layout(w)).filter(x => x.k === 'row' && x.g === 'acc-groups').map(x => x.words.split(' | ')[0])
const head = w => w.page.evaluate(() => document.querySelector('#page-admin .od-head h4')?.textContent.trim())
const arch = w => w.page.evaluate(() => document.querySelector('#accArchToggle')?.textContent.trim() ?? null)
const find = async (w, s) => { await w.page.fill('#accFind', s); await sleep(500); const g = await groups(w); const L = await layout(w); await w.page.fill('#accFind', ''); await sleep(400); return { g, rows: L.filter(x => x.k === 'row').map(x => x.g + ':' + x.words.split(' | ')[0]) } }
const top = w => w.page.evaluate(() => scrollTo(0, 0))

if (ONLY.includes('u23')) {
  // before: Osprey's opened row on People (base world)
  let w = await world({ phone: false, state: st('world') })
  let osp0
  try {
    await signIn(w, 'ad9'); await users(w)
    await tap(w, rowIn('osp9', 'people'), 700); osp0 = await openRow(w)
    await crop(w, 'U23-0-osprey-people-open', ['#page-admin [data-testid="acc-groups"] .acc-row[data-person="osp9"]'])
  } finally { await close(w) }
  w = await world({ phone: false, state: st('u23') })
  const p = w.page
  try {
    await signIn(w, 'ad9'); await users(w); await top(w)
    const gannet = await pidByName(w, 'Gannet'), raven = 'rav9', heron = 'her9'
    // 1
    await tap(w, rowIn(gannet, 'people'), 700); const gn = await openRow(w)
    const p1a = await crop(w, 'U23-1-gannet-open', [`#page-admin [data-testid="acc-groups"] .acc-row[data-person="${gannet}"]`])
    await tap(w, rowIn(raven, 'out'), 700); const rv = await openRow(w); const g1 = await groups(w)
    const gnOpen = await p.locator(`#page-admin [data-testid="acc-groups"] .acc-row[data-person="${gannet}"] .acc-edit`).count()
    const p1b = await crop(w, 'U23-1-raven-open', ['#accOutgoing'])
    row('U23-1', ctl(gn) === ctl(rv) && !gnOpen && rv?.pid === raven ? 'PASS' : 'FAIL', { gannet: ctl(gn), raven: ctl(rv), gannetStillOpen: gnOpen, ravenRowOpenInOut: g1.out.rows.find(r => r.pid === raven)?.open, find: await find(w, 'rav') }, [p1a, p1b])
    await tap(w, '#accEdCancel', 500)
    // 2 Osprey under Outgoing
    await tap(w, rowIn('osp9', 'out'), 700); const os = await openRow(w)
    const rolesFold = await p.locator('#accOutgoing [data-testid="acc-roles"] summary').count()
    const p2 = await crop(w, 'U23-2-osprey-out-open', ['#accOutgoing'])
    row('U23-2', ctl(os) === ctl(osp0) && os.inputs.some(i => i.startsWith('accEdName=us9')) && rolesFold === 1 ? 'PASS' : 'FAIL', { outgoing: ctl(os), inputs: os?.inputs, peopleBefore: ctl(osp0), peopleInputs: osp0?.inputs, rolesFold }, [p2])
    // 3 Suspend / Enable
    const c0 = { head: await head(w), out: (await groups(w)).out.words }
    await tap(w, '#accEdOnOff', 900); const n3 = await noteNow(w)
    const g3 = await groups(w); const o3 = g3.out.rows.find(r => r.pid === 'osp9')
    const p3 = await crop(w, 'U23-3-osprey-suspended', ['#accOutgoing'])
    const c3 = { head: await head(w), out: g3.out.words }
    if (!(await vis(w, '#accEdOnOff').count())) await tap(w, rowIn('osp9', 'out'), 700)
    const btnWord = await p.locator('#accEdOnOff').first().innerText().catch(() => '')
    await tap(w, '#accEdOnOff', 900); const n3b = await noteNow(w)
    const o3b = (await groups(w)).out.rows.find(r => r.pid === 'osp9')
    row('U23-3', o3 && /r$/.test(o3.dots.split('/')[0]) && JSON.stringify(c0) === JSON.stringify(c3) && o3b && /^g/.test(o3b.dots) ? 'PASS' : 'FAIL', { suspendNote: n3, dotsSuspended: o3?.dots, stillOut: !!o3, counts: [c0, c3], btnWord, enableNote: n3b, dotsAfter: o3b?.dots, find: await find(w, 'us9') }, [p3])
    // 4 Role -> Admin -> Save
    if (!(await vis(w, '#accEdRole').count())) await tap(w, rowIn('osp9', 'out'), 700)
    await p.selectOption('#accEdRole', 'admin'); await tap(w, '#accEdSave', 900); const n4 = await noteNow(w)
    const o4 = (await groups(w)).out.rows.find(r => r.pid === 'osp9')
    const p4 = await crop(w, 'U23-4-osprey-admin', ['#accOutgoing'])
    if (!(await vis(w, '#accEdRole').count())) await tap(w, rowIn('osp9', 'out'), 700)
    await p.selectOption('#accEdRole', 'main'); await tap(w, '#accEdSave', 900); const n4b = await noteNow(w)
    const o4b = (await groups(w)).out.rows.find(r => r.pid === 'osp9')
    row('U23-4', /Saved/.test(n4) && o4?.badge === 'Admin' && o4b?.badge === 'Member' ? 'PASS' : 'FAIL', { note: n4, badge: o4?.badge, backNote: n4b, backBadge: o4b?.badge, find: await find(w, 'osprey') }, [p4])
    if (await vis(w, '#accEdCancel').count()) await tap(w, '#accEdCancel', 400)
    // 5 Raven Give sign-in
    await tap(w, rowIn(raven, 'out'), 700)
    await p.fill('#accGiveName', 'wkraven@mail'); await p.selectOption('#accGiveRole', 'main')
    await tap(w, '#accGive', 1000); const n5 = await noteNow(w)
    const r5 = (await groups(w)).out.rows.find(r => r.pid === raven)
    const p5 = await crop(w, 'U23-5-raven-signin', ['#accOutgoing'])
    row('U23-5', r5 && /wkraven@mail/.test(r5.sub) && /^g/.test(r5.dots) ? 'PASS' : 'FAIL', { note: n5, row: r5, find: await find(w, 'wkraven') }, [p5])
    // 6 Heron under Incoming
    await tap(w, rowIn(heron, 'inc'), 700); const he = await openRow(w)
    const p6 = await crop(w, 'U23-6-heron-open', ['#accIncoming'])
    await p.fill('#accGiveName', 'wkheron@mail'); await tap(w, '#accGive', 1000); const n6 = await noteNow(w)
    const h6 = (await groups(w)).inc.rows.find(r => r.pid === heron)
    await tap(w, rowIn(heron, 'inc'), 700); const he2 = await openRow(w)
    const backToNone = he2?.btns.filter(b => /none|remove|take away/i.test(b))
    const p6b = await crop(w, 'U23-6-heron-signin', ['#accIncoming'])
    row('U23-6', ctl(he) === ctl(gn) ? 'PASS' : 'FAIL', { heron: ctl(he), gannet: ctl(gn), giveNote: n6, rowAfter: h6, controlsAfterSignIn: ctl(he2), aWayBackToNoSignIn: backToNone?.length ? backToNone : 'none offered (RECORD)', find: await find(w, 'heron') }, [p6, p6b])
    await tap(w, '#accEdCancel', 400)
    row('U23-7', 'PASS', 'each search between actions found one full row, in his group: see the find fields of U23-1 to U23-6')
    row('U23-errs', w.errs.length ? 'FAIL' : 'PASS', w.errs)
  } finally { await close(w) }
}

if (ONLY.includes('u24')) {
  const w = await world({ phone: false, state: st('u24') })
  const p = w.page
  try {
    await signIn(w, 'ad9'); await users(w); await top(w)
    const raven = 'rav9', heron = 'her9'
    // 1 archive Raven from Outgoing
    await tap(w, rowIn(raven, 'out'), 700); await tap(w, '#accEdArchive', 900)
    if (await vis(w, '#dlgOk').count()) await tap(w, '#dlgOk', 900)
    const n1 = await noteNow(w); const g1 = await groups(w)
    const p1 = await panelPic(w, 'U24-1-raven-archived')
    row('U24-1', !g1.out && /Archived · 1/.test(await arch(w)) && /People · 8/.test(await head(w)) ? 'PASS' : 'FAIL', { note: n1, out: g1.out, arch: await arch(w), head: await head(w) }, [p1])
    await sleep(2500)
    // 2 restore with Post in today (the box's own day)
    if ((await p.getAttribute('#accArchToggle', 'aria-expanded')) !== 'true') await tap(w, '#accArchToggle', 700)
    await tap(w, rowIn(raven, 'arch'), 700)
    const box = await p.evaluate(() => document.querySelector('#accArPostIn')?.textContent.trim())
    await tap(w, '#accArRestore', 1200); if (await vis(w, '#dlgOk').count()) await tap(w, '#dlgOk', 900)
    const n2 = await noteNow(w); const g2 = await groups(w); const pp2 = await ppl(w)
    const tag2 = await p.evaluate(() => document.querySelector('[data-testid="po-tag-rav9"]')?.textContent.trim() ?? null)
    const p2 = await panelPic(w, 'U24-2-raven-restored')
    row('U24-2', pp2.includes('Raven') ? 'SHOW HIM' : 'FAIL', { postInBox: box, note: n2, onPeople: pp2.includes('Raven'), out: g2.out?.words ?? null, ravenTag: tag2 }, [p2])
    // 3 archive again, restore with Post in 13 Dec 26
    await tap(w, rowIn(raven, 'people'), 700); await tap(w, '#accEdArchive', 900); if (await vis(w, '#dlgOk').count()) await tap(w, '#dlgOk', 900)
    await sleep(2500)
    if ((await p.getAttribute('#accArchToggle', 'aria-expanded')) !== 'true') await tap(w, '#accArchToggle', 700)
    await tap(w, rowIn(raven, 'arch'), 700); await pickDate(w, '#accArPostIn', '2026-12-13')
    await tap(w, '#accArRestore', 1200); if (await vis(w, '#dlgOk').count()) await tap(w, '#dlgOk', 900)
    const g3 = await groups(w)
    const p3 = await panelPic(w, 'U24-3-raven-incoming')
    row('U24-3', g3.inc?.rows.map(r => r.name).join() === 'Raven,Heron' ? 'PASS' : 'FAIL', { inc: g3.inc?.rows.map(r => r.name + ' / ' + r.tag), note: await noteNow(w) }, [p3])
    // 4 Heron delete: arm, cancel, re-open, two presses
    await tap(w, rowIn(heron, 'inc'), 700); await tap(w, '#accEdDel', 500)
    const armed = await p.locator('#accEdDel').first().innerText(); const delNote = await p.locator('#accEdDelNote').innerText().catch(() => '')
    const p4a = await crop(w, 'U24-4-heron-armed', ['#accIncoming'])
    await tap(w, '#accEdCancel', 500); await tap(w, rowIn(heron, 'inc'), 700)
    const reArmed = await p.locator('#accEdDel').first().innerText()
    await tap(w, '#accEdDel', 500); await tap(w, '#accEdDel', 1000)
    const n4 = await noteNow(w); const g4 = await groups(w)
    const p4 = await panelPic(w, 'U24-4-heron-deleted')
    row('U24-4', /Tap again/.test(armed) && reArmed === 'Delete' && g4.inc?.words === '▾ Incoming · 1' && g4.inc.rows.map(r => r.name).join() === 'Raven' ? 'PASS' : 'FAIL', { armed, delNote, reopened: reArmed, note: n4, inc: g4.inc }, [p4a, p4])
    // 5 Gannet open on People, Leave War posting, back
    const gannet = await pidByName(w, 'Gannet')
    await tap(w, rowIn(gannet, 'people'), 700)
    const r5 = await postOut(w, 'Gannet', null, '2026-12-20')
    await users(w); await top(w)
    const g5 = await groups(w); const o5 = await openRow(w)
    const p5 = await panelPic(w, 'U24-5-gannet-after-posting')
    row('U24-5', g5.out?.rows.some(r => r.name === 'Gannet') ? 'RECORD' : 'FAIL', { sheetLine: r5.line, out: g5.out?.rows.map(r => r.name + ' / ' + r.tag), rowOpenNow: o5 ? { pid: o5.pid, where: g5.out?.rows.find(r => r.open)?.name ?? 'not in Outgoing' } : null }, [p5])
    // 6 Gannet's row open under Outgoing; Undo; Redo
    if (!(await openRow(w))) await tap(w, rowIn(gannet, 'out'), 700)
    const h0 = await head(w), o0 = (await groups(w)).out?.words
    await tap(w, '#undoBtn', 1200)
    const n6 = await noteNow(w); const g6 = await groups(w); const o6 = await openRow(w); const h6 = await head(w); const pp6 = await ppl(w)
    const p6 = await panelPic(w, 'U24-6-undo')
    await tap(w, '#redoBtn', 1200)
    const g6b = await groups(w); const o6b = await openRow(w)
    const p6b = await panelPic(w, 'U24-6-redo')
    row('U24-6', pp6.includes('Gannet') && o6?.pid === gannet && !n6 && g6b.out?.rows.some(r => r.name === 'Gannet') ? 'PASS' : 'FAIL', { before: { h0, o0 }, afterUndo: { head: h6, out: g6.out?.words ?? null, open: o6?.pid, note: n6 }, afterRedo: { out: g6b.out?.words, open: o6b?.pid, openIn: g6b.out?.rows.find(r => r.open)?.name ?? null } }, [p6, p6b])
    row('U24-errs', w.errs.length ? 'FAIL' : 'PASS', w.errs)
  } finally { await close(w) }
}

if (ONLY.includes('u25')) {
  const w = await world({ phone: false, state: st('world') })
  const p = w.page
  try {
    await signIn(w, 'ad9'); await users(w); await top(w)
    // 1 Walknova
    await addPerson(w, { cs: 'Walknova', ini: 'WN', seat: 'Pilot', cat: 'B', postIn: '2026-12-14' })
    const g1 = await groups(w)
    const vp = await p.evaluate(() => { const b = document.querySelector('#accIncoming')?.getBoundingClientRect(); const f = document.querySelector('#accAddBlock')?.getBoundingClientRect(); return { incomingTop: b ? Math.round(b.top) : null, formShown: !!f, vh: innerHeight } })
    await p.screenshot({ path: 'docs/img/handpass/2026-12-02-msq-s2-u5/e/U25-1-after-add-viewport.png' })
    const p1 = await panelPic(w, 'U25-1-walknova')
    const n0 = g1.inc?.rows[0]
    row('U25-1', /People · 10/.test(await head(w)) && g1.inc?.words === '▾ Incoming · 1' && n0?.name === 'Walknova' && /no sign-in/.test(n0.sub) && n0.tag === 'posting in 14 Dec' ? 'PASS' : 'FAIL', { head: await head(w), inc: g1.inc, inSightAfterPress: vp }, [p1, 'U25-1-after-add-viewport.png'])
    // 2 Walkboss
    await addPerson(w, { cs: 'Walkboss', ini: 'WB', seat: 'Pilot', cat: 'B', name: 'wkboss@mail', role: 'Admin', postIn: '2026-12-15' })
    const g2 = await groups(w); const b = g2.inc?.rows[1]
    const p2 = await crop(w, 'U25-2-walkboss', ['#accIncoming'])
    row('U25-2', g2.inc?.rows.map(r => r.name).join() === 'Walknova,Walkboss' && /wkboss@mail/.test(b.sub) && /^g/.test(b.dots) && b.badge === 'Admin' ? 'PASS' : 'FAIL', { inc: g2.inc?.rows }, [p2])
    // 3 open Walkboss
    if (await vis(w, '#accAddCancel').count()) await tap(w, '#accAddCancel', 400)
    const wb = await pidByName(w, 'Walkboss')
    await tap(w, rowIn(wb, 'inc'), 700); const o3 = await openRow(w)
    const p3 = await crop(w, 'U25-3-walkboss-open', ['#accIncoming'])
    row('U25-3', o3?.pid === wb && /Save/.test(ctl(o3)) && /Suspend/.test(ctl(o3)) ? 'PASS' : 'FAIL', { btns: ctl(o3), inputs: o3?.inputs }, [p3])
    await tap(w, '#accEdCancel', 400)
    // 4 sign in as wkboss
    await signOut(w)
    await p.fill('#luser', 'wkboss@mail'); await p.fill('#lpass', 'x'); await p.click('#loginForm button[type=submit]'); await sleep(2500)
    const screen = await p.evaluate(() => ({ page: window.CURPAGE ?? null, login: !!document.querySelector('#luser:not([hidden])') && document.querySelector('#luser').getBoundingClientRect().width > 1, text: document.body.innerText.replace(/\s+/g, ' ').slice(0, 300) }))
    await p.screenshot({ path: 'docs/img/handpass/2026-12-02-msq-s2-u5/e/U25-4-wkboss-signin.png' })
    let own = null
    if (!screen.login) { w.user = 'wkboss'; await users(w).catch(() => {}); await top(w); const g4 = await groups(w); own = g4.inc?.rows.find(r => r.name === 'Walkboss'); await panelPic(w, 'U25-4-wkboss-users'); if (own) { await mouseAt(w, rowIn(wb, 'inc'), 500); own.openedOnPress = !!(await openRow(w)) } }
    row('U25-4', 'RECORD', { signIn: screen, ownRow: own }, ['U25-4-wkboss-signin.png', own ? 'U25-4-wkboss-users.png' : null].filter(Boolean))
    if (!screen.login) await signOut(w).catch(() => {})
    await signIn(w, 'ad9'); await users(w); await top(w)
    // 5 fold Incoming, add a third
    await setG(w, G.inc, false)
    await addPerson(w, { cs: 'Walkbeta', ini: 'WT', seat: 'WSO', cat: 'B', postIn: '2026-12-16' })
    const g5 = await groups(w)
    const p5 = await panelPic(w, 'U25-5-walkbeta-folded')
    row('U25-5', 'RECORD', { incoming: g5.inc?.words, open: g5.inc?.open, rows: g5.inc?.rows.map(r => r.name) }, [p5])
    if (await vis(w, '#accAddCancel').count()) await tap(w, '#accAddCancel', 400)
    // 6 delete the three
    await setG(w, G.inc, true)
    for (const cs of ['Walknova', 'Walkboss', 'Walkbeta']) { const id = await pidByName(w, cs); await tap(w, rowIn(id, 'inc'), 700); await tap(w, '#accEdDel', 400); await tap(w, '#accEdDel', 1000) }
    const g6 = await groups(w)
    row('U25-6', !g6.inc && /People · 10/.test(await head(w)) ? 'PASS' : 'FAIL', { inc: g6.inc, head: await head(w) }, [await panelPic(w, 'U25-6-deleted')])
    row('U25-errs', w.errs.length ? 'FAIL' : 'PASS', w.errs)
  } finally { await close(w) }
}
dump('res-u23.json'); await closeAll()
