// Lot L1 — the sign-in line (his D2952 with D2251, D2319; D2730 Q8; D148; D2266). Chat A282's FULL check, 5 Dec 26.
// Scenarios C01–C15 of `docs/superpowers/briefs/2026-12-05-msq-b1-rest-282-scenarios-combined.md` (Astra's and Fable's
// lists combined). Assertions of the RIGHT behaviour: PASS = it behaves so; RECORD = an open reading, shown to him.
//   cd raptor-port && node scripts/handpass/a282/lot1-signin-line.mjs --out <folder> [--base http://localhost:4749] [--dist <built folder> | none] [--only C01,C04]
// World: the first-boot demo on a fresh profile (142, 149; Kestrel admin of 149 `ad9`; Merlin, Harrier … of 149 with no
// sign-in), every further person, sign-in and request made through Admin → Users / the sign-in card. Desktop 1536x864
// Chromium; C12 at the phone's 402x874 WebKit (an iPhone's engine and letters) in a profile of its own.
import * as L from './a282-lib.mjs'
const { say, row, check, J, sleep } = L
L.lot('L1-signin-line', 'a282 lot1-signin-line v2')

const p = await L.profile()
const s = await L.win(p)
await L.notesOn(s)
const accountLine = b => b && b.lines.find(l => /Made an admin/.test(l.words))
/* a tap on an own-account line: nothing opens, the page and squadron stay, the line goes read (as today) */
async function tapOpensNothing(s, re, name) {
  const before = await L.where(s)
  await L.lineTap(s, re, name)
  const after = await L.where(s)
  const b = await L.bellRead(s)
  const l = b && b.lines.find(x => re.test(x.words))
  return { before, after, read: l ? !l.unread : null, same: before.page === after.page && before.picked === after.picked && J(after.windows) === J(before.windows) }
}

/* ============================== C01 (F1 = A2): Give sign-in as an Admin to a man of the roster, then his bell */
if (L.want('C01')) {
  await L.signIn(s, 'ad9')
  const notes = await L.giveSignIn(s, 'Merlin', 'merlin@mail', 'admin', 'C01-give-sign-in-merlin')
  const undo = await L.undoTitle(s)
  await L.users(s); await L.openRow(s, 'Merlin'); const sub = await L.rowText(s, '.acc-row[data-person="mer9"]'); await L.shot(s, 'C01-merlin-row-after'); await L.press(s, '#accEdCancel', null, 300); await L.closeSearch(s)
  check('C01 note "Merlin can sign in now" (as today); Undo reads "Undo — giving a sign-in"; his row an admin', notes?.some(n => /Merlin can sign in now/.test(n)) && /giving a sign-in/.test(undo?.title || '') && /Admin/i.test(sub || ''), { notes, undo, sub })
  const k = await L.bellAs(s, 'ad9', undefined, 'C01-kestrel-bell')
  check('C01 Kestrel (who gave it) gains no line about it', !(k.b?.lines || []).some(l => /Merlin/.test(l.words)), { lines: k.b?.lines.map(l => l.words) })
  const o = await L.bellAs(s, 'us9', undefined, 'C01-osprey-bell')
  check('C01 Osprey (another of 149) gains no line about it', !(o.b?.lines || []).some(l => /Merlin/.test(l.words)), { lines: o.b?.lines.map(l => l.words) })
  const m = await L.bellAs(s, 'merlin@mail', 'x', 'C01-merlin-bell')
  const al = accountLine(m.b)
  check('C01 Merlin\'s bell lit before he presses it, ONE unread line telling him he was made an admin, naming Kestrel (D2952, D2251)', m.lit === true && m.b?.lines.filter(l => /Made an admin/.test(l.words)).length === 1 && al?.unread && /Kestrel/.test(al.words), { lit: m.lit, lines: m.b?.lines.map(l => [l.words, l.unread]) }, ['C01-merlin-bell-list.png'])
  row('C01 RECORD (reading (c), the reading\'s case — shown to him): the line\'s exact words — D2952 quotes "Made an admin · <who>"', 'RECORD', { words: al?.words }, ['C01-merlin-bell-list.png'])
  check('C01 one squadron: no Show row, no number, no column (D2624 "with one squadron shown, no numbers, as today")', m.b && !m.b.showRow && m.b.lines.every(l => !l.num && !l.col && !l.after), { show: m.b?.show, line: al })
  await L.bellOpen(s)
  const t = await tapOpensNothing(s, /Made an admin/, 'C01-tap-account-line')
  check('C01 a tap on his account line opens nothing — the page, the squadron and the windows as before; the line read (as today: an own-account tap)', t.same && t.read === true, t, ['C01-tap-account-line-0.png', 'C01-tap-account-line.png'])
  await L.bellClose(s)
  globalThis.C01line = al?.words
}

/* ============================== C02 (F2): the control — the Role box makes Osprey an admin; the two lines agree */
if (L.want('C02')) {
  await L.as(s, 'ad9')
  const n = await L.setRole(s, 'Osprey', 'admin', 'C02-role-osprey-admin')
  const o = await L.bellAs(s, 'us9', undefined, 'C02-osprey-bell')
  const ol = accountLine(o.b)
  check('C02 Osprey\'s bell: one line "Made an admin of 149 · Kestrel" (D2319\'s words, as today)', !!ol && /Made an admin of 149/.test(ol.words) && /Kestrel/.test(ol.words), { notes: n, lines: o.b?.lines.map(l => l.words) }, ['C02-osprey-bell-list.png'])
  if (globalThis.C01line) {
    const a = globalThis.C01line.replace(/^Merlin/, '<who>').replace(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun) \d+ \w+/, '<day>'), b = L.shape(ol, 'Osprey')
    check('C02 two places that must agree (D2952 "as a Role change tells him"): C01\'s line and this one, letter for letter but for the name and day', a === b, { C01: a, C02: b })
  } else row('C02 compare with C01', 'NOT WALKED', { why: 'C01 not run in this run' })
}

/* ============================== C03 (F3 = A4): the member twin — Give sign-in as a Member tells nothing; then Role → Admin, one line */
if (L.want('C03')) {
  await L.as(s, 'ad9')
  const n = await L.giveSignIn(s, 'Harrier', 'harrier@mail', 'main', 'C03-give-member-harrier')
  const h = await L.bellAs(s, 'harrier@mail', 'x', 'C03-harrier-bell-member')
  check('C03 given a MEMBER sign-in: his bell dark and "Nothing new" (D2952 says "as an admin"; D2251 lists no "given a sign-in")', h.lit === false && h.b?.empty === true, { notes: n, lit: h.lit, lines: h.b?.lines.map(l => l.words) }, ['C03-harrier-bell-member-list.png'])
  await L.as(s, 'ad9'); await L.setRole(s, 'Harrier', 'admin')
  const h2 = await L.bellAs(s, 'harrier@mail', 'x', 'C03-harrier-bell-admin')
  check('C03 then made an admin by the Role box: exactly ONE line, the Role change\'s — never two', h2.b?.lines.filter(l => /Made an admin/.test(l.words)).length === 1 && h2.b.lines.length === 1, { lines: h2.b?.lines.map(l => l.words) }, ['C03-harrier-bell-admin-list.png'])
}

/* ============================== C04 (F4 = A3): the request door — approved On the roster as an Admin; the member twin */
if (L.want('C04')) {
  if (s.who) await L.signOut(s)
  const pass = await L.requestAccess(s, 'falcon@mail', 'u149', 'Falcon', 'FA', 'RCP', 'C04-falcon-request')
  check('C04 the stranger\'s pass reads "Waiting for an admin" (as today)', /Waiting for an admin/.test(pass || ''), { pass })
  await L.leavePass(s)
  const pq = await L.requestAccess(s, 'quokka@mail', 'u149', 'Gannet', 'GN', 'RCP'); await L.leavePass(s)
  await L.signIn(s, 'ad9')
  const m0 = await L.notesMark(s)
  const lit = await L.bellLit(s)
  await L.press(s, await L.bellSel(s), 'C04-kestrel-presses-bell', 1200)
  const w = await L.where(s), nn = await L.notesSince(s, m0)
  const waitHead = await s.page.evaluate(() => (document.getElementById('accWaitHead')?.textContent || document.getElementById('admWaiting')?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 120))
  check('C04 Kestrel\'s bell lit; its press goes to Admin → Users, "Waiting for access" (as today — the access request takes the press)', lit === true && w.page === 'admin' && /waiting/i.test(waitHead + J(nn)), { lit, w, notes: nn, waitHead }, ['C04-kestrel-presses-bell.png'])
  const note = await L.approve(s, 'falcon@mail', { mode: 'roster', callsign: 'Falcon', role: 'admin', name: 'C04-give-access-falcon-admin' })
  check('C04 the note "falcon@mail can sign in now" (as today)', note?.some(x => /falcon@mail can sign in now/.test(x)), { note })
  const n2 = await L.approve(s, 'quokka@mail', { mode: 'roster', callsign: 'Gannet', role: 'main', name: 'C04-give-access-gannet-member' })
  const f = await L.bellAs(s, 'falcon@mail', 'x', 'C04-falcon-bell')
  const fl = accountLine(f.b)
  check('C04 Falcon lands in the app (not on the pass), his bell lit with ONE unread line "Made an admin …", naming Kestrel (D2952: "Built with the writers (… Approve a request)")', f.b && f.lit === true && f.b.lines.filter(l => /Made an admin/.test(l.words)).length === 1 && /Kestrel/.test(fl?.words || ''), { lit: f.lit, lines: f.b?.lines.map(l => l.words) }, ['C04-falcon-bell-list.png'])
  row('C04 RECORD (reading (c)): the approval\'s line\'s exact words, beside C01\'s', 'RECORD', { C04: fl?.words, C01: globalThis.C01line ?? null })
  const g = await L.bellAs(s, 'quokka@mail', 'x', 'C04-gannet-bell')
  check('C04 the member twin (Gannet approved On the roster as a Member): bell dark, "Nothing new"', g.lit === false && g.b?.empty === true, { notes: n2, lit: g.lit, lines: g.b?.lines.map(l => l.words) }, ['C04-gannet-bell-list.png'])
}

/* ============================== C05 (F5 = A6): Undo and Redo of "Give sign-in", the line never read */
if (L.want('C05')) {
  await L.as(s, 'ad9')
  await L.giveSignIn(s, 'Heron', 'heron@mail', 'admin')
  const m = await L.notesMark(s)
  await L.undo(s, 'C05-undo-give-sign-in')
  const undid = await L.notesSince(s, m)
  await L.users(s); await L.openRow(s, 'Heron'); const sub = await L.rowText(s, '.acc-row[data-person="her9"]'); await L.press(s, '#accEdCancel', null, 300); await L.closeSearch(s)
  check('C05 Undo: the note "Undid: giving a sign-in"; Heron\'s row back to "no sign-in"', undid.some(x => /Undid: giving a sign-in/.test(x)) && /no sign-in/.test(sub || ''), { undid, sub })
  const w2 = await L.win(p)
  await L.signIn(w2, 'heron@mail', 'x')
  const card = await L.shown(w2, '#accSqn'); await L.shot(w2, 'C05-heron-second-window-request-card')
  check('C05 two places that agree: between Undo and Redo heron@mail meets the "Request access" card (he has no sign-in)', card, { card }, ['C05-heron-second-window-request-card.png'])
  await w2.page.close(); w2.errs.length = 0
  await L.redo(s, 'C05-redo')
  const h = await L.bellAs(s, 'heron@mail', 'x', 'C05-heron-bell')
  check('C05 after Redo: his sign-in back and his bell holds EXACTLY one line, unread (data-model §11 Notice: "an Undo takes the step\'s line away by its verified replay"; D2952)', h.b?.lines.filter(l => /Made an admin/.test(l.words)).length === 1 && h.b.lines.find(l => /Made an admin/.test(l.words)).unread, { lines: h.b?.lines.map(l => [l.words, l.unread]) }, ['C05-heron-bell-list.png'])
}

/* ============================== C06 (F6 = A7): Undo AFTER he has read it — reading (d); two windows of one profile */
if (L.want('C06')) {
  await L.as(s, 'ad9')
  await L.giveSignIn(s, 'Raven', 'raven@mail', 'admin')
  const w2 = await L.win(p)
  await L.signIn(w2, 'raven@mail', 'x'); await L.bellOpen(w2); await L.lineTap(w2, /Made an admin/, 'C06-raven-reads-line'); await L.bellClose(w2); await L.signOut(w2)
  await L.undo(s, 'C06-undo-after-read'); await L.redo(s, 'C06-redo-after-read')
  await L.gotoApp(w2); const r = await L.bellAs(w2, 'raven@mail', 'x', 'C06-raven-bell-after-redo')
  row('C06 RECORD (reading (d), the reading\'s case — shown to him): Raven\'s bell after he read the line and Kestrel pressed Undo then Redo (between them Raven cannot sign in at all)', 'RECORD', { lines: r.b?.lines.map(l => [l.words, l.unread ? 'unread' : 'read']), signedIn: !!r.b }, ['C06-raven-bell-after-redo-list.png'])
  /* the other side: the Role-change control — Osprey made an admin, reads it, Kestrel undoes */
  await L.as(s, 'ad9'); await L.setRole(s, 'Osprey', 'main'); await L.setRole(s, 'Osprey', 'admin')
  await L.gotoApp(w2); await L.as(w2, 'us9'); await L.bellOpen(w2); await L.lineTap(w2, /Made an admin/, 'C06-osprey-reads'); await L.bellClose(w2); await L.signOut(w2)
  await L.undo(s, 'C06-undo-osprey-role')
  await L.gotoApp(w2); const o = await L.bellAs(w2, 'us9', undefined, 'C06-osprey-bell-after-undo')
  row('C06 RECORD (the other side — contract: "writes the opposite line inside the restore where he had read it"): Osprey\'s bell after reading "Made an admin" and Kestrel\'s Undo', 'RECORD', { lines: o.b?.lines.map(l => [l.words, l.unread ? 'unread' : 'read']) }, ['C06-osprey-bell-after-undo-list.png'])
  await w2.page.close()
}

/* ============================== C07 (F7 = A6): Undo and Redo of "Give access" */
if (L.want('C07')) {
  if (s.who) await L.signOut(s)
  await L.requestAccess(s, 'shrike@mail', 'u149', 'Shrike', 'SH', 'RCP'); await L.leavePass(s)
  await L.signIn(s, 'ad9')
  await L.approve(s, 'shrike@mail', { mode: 'roster', callsign: 'Shrike', role: 'admin' })
  const ut = await L.undoTitle(s)
  await L.undo(s, 'C07-undo-give-access')
  await L.users(s)
  const waiting = await s.page.evaluate(() => (document.getElementById('admWaiting')?.textContent || '').includes('shrike@mail'))
  await L.openRow(s, 'Shrike'); const sub = await L.rowText(s, '.acc-row[data-person="shr9"]'); await L.shot(s, 'C07-after-undo-row'); await L.press(s, '#accEdCancel', null, 300); await L.closeSearch(s)
  const lit = await L.bellLit(s)
  check('C07 Undo ("Undo — giving access"): the request waits again under "Waiting for access", Shrike\'s row has no sign-in (the contract\'s "the request waits again")', /giving access/.test(ut?.title || '') && waiting && /no sign-in/.test(sub || ''), { ut, waiting, sub })
  row('C07 RECORD: whether Kestrel\'s bell lights again for the request that waits again', 'RECORD', { lit })
  const w2 = await L.win(p); await L.signIn(w2, 'shrike@mail', 'x'); const card = await w2.page.evaluate(() => (document.querySelector('.login-card')?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 160)); await L.shot(w2, 'C07-shrike-between'); await w2.page.close()
  row('C07 RECORD: the card shrike@mail meets between Undo and Redo (a waiting request owes "Waiting for an admin")', 'RECORD', { card }, ['C07-shrike-between.png'])
  await L.redo(s, 'C07-redo')
  await L.users(s); const waiting2 = await s.page.evaluate(() => (document.getElementById('admWaiting')?.textContent || '').includes('shrike@mail'))
  const h = await L.bellAs(s, 'shrike@mail', 'x', 'C07-shrike-bell')
  check('C07 after Redo: the request gone, Shrike signs in, his bell holds exactly one line', !waiting2 && h.b?.lines.filter(l => /Made an admin/.test(l.words)).length === 1, { waiting2, lines: h.b?.lines.map(l => l.words) }, ['C07-shrike-bell-list.png'])
}

/* ============================== C08 (F8 = A8): a brand-new man made an admin in one step — reading (b) */
if (L.want('C08')) {
  await L.as(s, 'ad9')
  const n = await L.addPerson(s, { cs: 'Viper', ini: 'VP', seat: 'FCP', signin: 'viper@mail', role: 'admin' }, 'C08-add-viper-admin')
  const ut = await L.undoTitle(s)
  check('C08 note "Viper added — viper@mail can sign in now"; Undo greyed with its tooltip (as today)', n?.some(x => /viper@mail can sign in now/.test(x)) && ut?.disabled === true, { notes: n, undo: ut })
  const v = await L.bellAs(s, 'viper@mail', 'x', 'C08-viper-bell')
  row('C08 RECORD (reading (b), the reading\'s case — shown to him; the other side C01, a man already on the roster: told): Viper\'s bell, added as an admin in one step', 'RECORD', { lit: v.lit, lines: v.b?.lines.map(l => l.words) }, ['C08-viper-bell-list.png'])
  await L.signOut(s)
  await L.requestAccess(s, 'talon@mail', 'u149', 'Wombat', 'WB', 'RCP'); await L.leavePass(s)
  await L.signIn(s, 'ad9')
  const n2 = await L.approve(s, 'talon@mail', { mode: 'new', role: 'admin', name: 'C08-approve-new-person-admin' })
  const t = await L.bellAs(s, 'talon@mail', 'x', 'C08-wombat-bell')
  row('C08 RECORD (reading (b)): the request door\'s New person as an Admin — his bell', 'RECORD', { notes: n2, lit: t.lit, lines: t.b?.lines.map(l => l.words) }, ['C08-wombat-bell-list.png'])
}

/* ============================== C09 (F9 = A5): who may give the admin sign-in; whose name the line carries */
if (L.want('C09')) {
  await L.as(s, 'ad9'); await L.setAccess(s, 'Hunter', '149', 'plan')
  await L.as(s, 'ad2'); await L.pick(s, 149); await L.users(s); await L.openRow(s, 'Condor')
  const opt = await s.page.evaluate(() => { const o = document.querySelector('#accGiveRole option[value="admin"]'); const row = document.querySelector('.acc-row[data-person="con9"]')?.closest('.acc-row'); return { adminDisabled: o ? o.disabled : null, present: !!o, why: [...document.querySelectorAll('.acc-note, .adm-note, [id^="accEd"][id$="Note"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.trim()).join(' | ').slice(0, 300) } })
  await L.shot(s, 'C09-hunter-condor-role')
  check('C09 Hunter (Plan of 149): the Role box will not make Condor an admin of 149 (D2730 Q8: "only a squadron\'s own admins or a master admin make a man its admin, no Plan holder")', opt.present === false || opt.adminDisabled === true, opt, ['C09-hunter-condor-role.png'])
  row('C09 RECORD: the words that say why, if any', 'RECORD', opt)
  await L.press(s, '#accEdCancel', null, 300); await L.closeSearch(s)
  await L.as(s, 'ad', 'a'); await L.pick(s, 149)
  await L.giveSignIn(s, 'Condor', 'condor@mail', 'admin', 'C09-saber-gives-condor')
  const c = await L.bellAs(s, 'condor@mail', 'x', 'C09-condor-bell')
  const cl = accountLine(c.b)
  check('C09 Condor\'s line names 149 (his own squadron, not Saber\'s 142) and Saber', /149/.test(cl?.words || '') && /Saber/.test(cl?.words || '') && !/142/.test(cl?.words || ''), { words: cl?.words }, ['C09-condor-bell-list.png'])
}

/* ============================== C10 (F10): the new admin on a bell showing two squadrons — his lines wear no number */
if (L.want('C10')) {
  await L.as(s, 'ad', 'a'); await L.pick(s, 149)
  await L.setAccess(s, 'Merlin', '142', 'plan', 'C10-merlin-plan-142')
  await L.as(s, 'merlin@mail', 'x'); await L.bellOpen(s, 'C10-merlin-bell'); const b = await L.bellRead(s); await L.shot(s, 'C10-merlin-bell-list', '[data-testid="bell-list"]')
  const order = b?.show.map(x => x.t), acct = b ? b.lines.filter(l => /Made an admin|Given Plan of 142/.test(l.words)) : []
  check('C10 a Show row "149 142" (home first, D2730 Q1), both on', J(order) === J(['149', '142']) && b.show.every(x => x.on), { order, show: b?.show })
  check('C10 his own account\'s lines wear no number (D2624 "His own account\'s lines … still wear none"; D2319)', acct.length >= 1 && acct.every(l => !l.num && !l.after), { acct })
  row('C10 RECORD (the contract draws no column in a list of own-account lines only — unsourced in his words): is a column kept, and where do the names start', 'RECORD', { lines: b?.lines.map(l => ({ w: l.words, col: l.col, nameLeft: l.name?.left })) }, ['C10-merlin-bell-list.png'])
  await L.bellClose(s)
}

/* ============================== C11 (A9, F39 ii): typing a sign-in another man holds — no silent move (D2266); reading (a) */
if (L.want('C11')) {
  await L.as(s, 'ad9')
  await L.addPerson(s, { cs: 'Numbat', ini: 'NB', seat: 'RCP' })
  const n = await L.giveSignIn(s, 'Numbat', 'ad9', 'admin', 'C11-numbat-typed-ad9')
  await L.signOut(s); const ok = await L.signIn(s, 'ad9'); const me = await s.page.evaluate(() => (document.getElementById('roleBadge')?.textContent || '').trim())
  check('C11 no control moves Kestrel\'s sign-in to Numbat: "ad9" still signs in as Kestrel (D2266)', ok && /Kestrel/i.test(me), { notes: n, me })
  row('C11 RECORD: what the row said when a sign-in another man holds was typed (reading (a): a true re-link has no door on screen — not walkable)', 'RECORD', { notes: n }, ['C11-numbat-typed-ad9.png'])
}

/* ============================== C13 (F40 / A2): a double press on Give sign-in — one sign-in, one line */
if (L.want('C13')) {
  await L.as(s, 'ad9')
  await L.addPerson(s, { cs: 'Dingo', ini: 'DG', seat: 'FCP' })
  await L.users(s); await L.openRow(s, 'Dingo'); await L.typeIn(s, '#accGiveName', 'dingo@mail'); await L.selectIn(s, '#accGiveRole', 'admin')
  const b = await L.boxOf(s, '#accGive'); await s.page.mouse.dblclick(b.x + b.w / 2, b.y + b.h / 2); await sleep(900); await L.shot(s, 'C13-double-press'); await L.closeSearch(s)
  const d = await L.bellAs(s, 'dingo@mail', 'x', 'C13-dingo-bell')
  check('C13 after a double press on Give sign-in: one line on his bell — never two (D2952, told once)', d.b?.lines.filter(l => /Made an admin/.test(l.words)).length === 1, { lines: d.b?.lines.map(l => l.words) }, ['C13-dingo-bell-list.png'])
}

/* ============================== C14 (F39 iii): an admin sign-in Suspended before he ever signs in, then Enabled */
if (L.want('C14')) {
  await L.as(s, 'ad9')
  await L.addPerson(s, { cs: 'Possum', ini: 'PS', seat: 'FCP' })
  await L.giveSignIn(s, 'Possum', 'possum@mail', 'admin')
  for (const w of ['Suspend', 'Enable']) {
    await L.users(s); await L.openRow(s, 'Possum')
    const ok = await s.page.evaluate(w => { const b = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === w && b.getBoundingClientRect().width > 1); if (!b) return false; b.setAttribute('data-a282sus', w); return true }, w)
    if (ok) { await L.press(s, `[data-a282sus="${w}"]`, 'C14-' + w.toLowerCase(), 700); if (await L.shown(s, '#accEdSave')) await L.press(s, '#accEdSave', null, 700) } else say('  no', w)
    await L.closeSearch(s)
  }
  const ps = await L.bellAs(s, 'possum@mail', 'x', 'C14-possum-bell')
  row('C14 RECORD (D2251: "a suspended man reads it once enabled again"): the lines and their order when he first signs in', 'RECORD', { lines: ps.b?.lines.map(l => l.words) }, ['C14-possum-bell-list.png'])
}

/* ============================== C15 (F39 iv): "Master admin" on a no-sign-in row */
if (L.want('C15')) {
  await L.as(s, 'ad', 'a'); await L.pick(s, 149)
  await L.users(s); await L.openRow(s, 'Possum') || await L.openRow(s, 'Gannet')
  const o = await s.page.evaluate(() => { const o = document.querySelector('#accGiveRole option[value="master"]'); return { present: !!o, disabled: o ? o.disabled : null } })
  await L.users(s); await L.addPerson(s, { cs: 'Bilby', ini: 'BB', seat: 'FCP' }); await L.openRow(s, 'Bilby')
  const o2 = await s.page.evaluate(() => { const o = document.querySelector('#accGiveRole option[value="master"]'); return { present: !!o, disabled: o ? o.disabled : null, label: o?.textContent } })
  await L.shot(s, 'C15-bilby-role-box')
  check('C15 on a no-sign-in row "Master admin" is greyed (as today)', o2.present && o2.disabled === true, { o2, other: o }, ['C15-bilby-role-box.png'])
  await L.press(s, '#accEdCancel', null, 300); await L.closeSearch(s)
}

/* ============================== C12 (F1/F4 phone, A39): the new line at the phone's 402, WebKit */
if (L.want('C12')) {
  const pp = await L.profile({ size: L.PHONE })
  const f = await L.win(pp); await L.notesOn(f)
  await L.signIn(f, 'ad9')
  await L.giveSignIn(f, 'Merlin', 'merlin@mail', 'admin', 'C12-phone-give')
  const m = await L.bellAs(f, 'merlin@mail', 'x', 'C12-phone-merlin-bell')
  const fit = await (async () => { await L.bellOpen(f); const r = await f.page.evaluate(() => { const l = document.querySelector('[data-testid="bell-list"]'); const lr = l.getBoundingClientRect(); return { listLeft: lr.left, listRight: lr.right, vw: innerWidth, cut: [...l.querySelectorAll('.bl-what, .bl-name')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > innerWidth + 0.5).map(e => e.textContent) } }); await L.bellClose(f); return r })()
  /* (v2: the phone's panel spans the screen inside the app's own 8px gutter — today's look, seen on the dry run's picture) */
  check('C12 phone: one unread "Made an admin" line; the panel spans the screen (inside its 8px gutter, as today); no words cut or off the screen', m.b?.lines.filter(l => /Made an admin/.test(l.words)).length === 1 && fit.listLeft >= 0 && fit.listLeft <= 10 && fit.listRight <= fit.vw && fit.listRight >= fit.vw - 10 && !fit.cut.length, { fit, lines: m.b?.lines.map(l => l.words) }, ['C12-phone-merlin-bell-list.png'])
  await L.signOut(f)
  await L.requestAccess(f, 'falcon@mail', 'u149', 'Falcon', 'FA'); await L.leavePass(f)
  await L.signIn(f, 'ad9'); await L.approve(f, 'falcon@mail', { mode: 'roster', callsign: 'Falcon', role: 'admin', name: 'C12-phone-approve' })
  const fb = await L.bellAs(f, 'falcon@mail', 'x', 'C12-phone-falcon-bell')
  check('C12 phone: the request door\'s line on Falcon\'s bell', fb.b?.lines.filter(l => /Made an admin/.test(l.words)).length === 1, { lines: fb.b?.lines.map(l => l.words) }, ['C12-phone-falcon-bell-list.png'])
}

await L.finish()
