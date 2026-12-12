// Lot L6 — the plain-user rounds (his D1557; the order's §7.0a) and the break tests: the bell opened from every page and
// from the Scheduler Board's own bell; an ordinary morning on the bell (Hunter on the phone, Saber on the desktop); the
// sign-in rows of Admin → Users as an admin uses them, each man's bell read after; the keyboard; the clock past
// midnight with the bell open; double presses and Back / Forward. Chat A282's FULL check, 5 Dec 26. Scenarios C55–C60.
//   cd raptor-port && node scripts/handpass/a282/lot6-plain-round.mjs --out <folder> [--base …] [--dist …] [--only C55,C56]
import * as L from './a282-lib.mjs'
const { say, row, check, J, sleep } = L
L.lot('L6-plain-round', 'a282 lot6-plain-round v3')

const summary = b => b ? J({ show: b.show.map(x => [x.t, x.on, x.color]), lines: b.lines.map(l => [l.words, l.num?.t, l.num?.color, l.after?.t, l.unread]) }) : null
async function hunterWorld(s) {
  await L.signIn(s, 'ad', 'a')
  await L.setAccess(s, 'Hunter', '149', 'plan')
  await L.addPerson(s, { cs: 'Kite', ini: 'KT', seat: 'FCP', signin: 'kite@mail', role: 'admin' })
  await L.setAccess(s, 'Kite', '149', 'plan')
  await L.as(s, 'ad9'); await L.setAccess(s, 'Kite', '149', 'none')
}
const closed = s => L.bellOpenNow(s).then(v => !v)

/* ============================== C55 (F35 = A34): the bell from every page, and from the board's own bell — desktop and phone */
for (const [tag, size] of [['d', L.DESK], ['p', L.PHONE]]) {
  if (!L.want('C55')) break
  const p = await L.profile({ size }); const s = await L.win(p)
  await hunterWorld(s); await L.as(s, 'ad2')
  const seen = {}, closes = {}
  for (const pg of ['viewsched', 'editsched', 'inputs', 'quals', 'logic', 'leavewar', 'tracker', 'help', 'admin']) {
    await L.go(s, pg); await sleep(500)
    if (await L.curPage(s) !== pg) { closes[pg] = { reached: false }; row(`C55${tag} ${pg}`, 'NOT WALKED', { why: 'the page was not reached by its nav link', at: await L.curPage(s) }); continue }
    const ok = await L.bellOpen(s, `C55${tag}-${pg}`)
    if (!ok) { closes[pg] = { opened: false }; row(`C55${tag} the bell on ${pg}`, 'FAIL', { why: 'the bell\'s list did not open on a press', bell: await L.bellSel(s) }); continue }
    const b = await L.bellRead(s); seen[pg] = summary(b)
    /* where it hangs: under the bell pressed (desktop) or a panel under the bar (phone) */
    const at = await s.page.evaluate(() => { const l = document.querySelector('[data-testid="bell-list"]').getBoundingClientRect(); const bb = [...document.querySelectorAll('#notifyBell, #sbBell')].find(b => b.getBoundingClientRect().width > 0)?.getBoundingClientRect(); return { listTop: Math.round(l.top), bellBottom: bb ? Math.round(bb.bottom) : null, listRight: Math.round(l.right), bellRight: bb ? Math.round(bb.right) : null } })
    await s.page.keyboard.press('Escape'); await sleep(300); const esc = await closed(s)
    /* (v3: "a press outside" lands on the bar's own blank between TALON and the page names — it can change nothing) */
    await L.bellOpen(s); const blank = await s.page.evaluate(() => { const t = document.querySelector('.topbar, header'); const r = t ? t.getBoundingClientRect() : { top: 0, height: 56 }; return { x: Math.round(innerWidth * 0.45), y: Math.round(r.top + r.height / 2) } })
    const hitBlank = await s.page.evaluate(({ x, y }) => { const h = document.elementFromPoint(x, y); return h ? (h.closest('button, a, input, select, [role="button"]') ? 'control' : 'blank') : null }, blank)
    if (hitBlank === 'control') blank.y = (await s.page.evaluate(() => innerHeight)) - 4
    await s.page.mouse.click(blank.x, blank.y); await sleep(400); const out = await closed(s)
    if (!out) await L.bellClose(s)
    closes[pg] = { esc, out, at }
  }
  /* the board's own bell (it covers the top bar) */
  /* (v2: the day head's own opener, `.sb-open`, waited for; the board's bell found under the board's bar) */
  await L.go(s, 'editsched'); await sleep(800)
  let onBoard = false
  for (let i = 0; i < 3 && !onBoard; i++) {
    await L.press(s, '#eWeek .sb-open[data-sbday]', null, 300)
    onBoard = await s.page.waitForSelector('#schedBoard', { state: 'visible', timeout: 4000 }).then(() => true, () => false)
  }
  if (!onBoard) await L.shot(s, `C55${tag}-board-did-not-open`)
  await sleep(800)
  const boardBell = onBoard ? await L.bellOpen(s, `C55${tag}-board-own-bell`) : false
  if (onBoard && !boardBell) row(`C55${tag} the board's own bell`, 'NOT WALKED', { why: 'the board opened but no bell in sight answered a press', bell: await L.bellSel(s) })
  if (onBoard && boardBell) {
    const bs = await L.bellSel(s); seen.board = summary(await L.bellRead(s))
    const hit = await s.page.evaluate(() => { const l = document.querySelector('[data-testid="bell-list"]').getBoundingClientRect(); const h = document.elementFromPoint(l.left + l.width / 2, l.top + Math.min(40, l.height / 2)); return !!h && !!h.closest('[data-testid="bell-list"]') })
    await s.page.keyboard.press('Escape'); await sleep(300); closes.board = { bell: bs, esc: await closed(s), listOnTop: hit }
    await s.page.locator('#schedBoard').getByRole('button', { name: /Done/ }).first().click().catch(() => say('  no Done')); await sleep(600)
  } else if (!onBoard) row(`C55${tag} the board`, 'NOT WALKED', { why: 'the board did not open from the week\'s day head' })
  const vals = Object.values(seen).filter(Boolean)
  check(`C55${tag} the same list, numbers, colours and foot from every page and from the board's own bell (two places that must agree; the shared-bell contract)`, vals.length >= 9 && new Set(vals).size === 1, { pages: Object.keys(seen), differ: new Set(vals).size })
  check(`C55${tag} Escape and a press outside close it on every page; on the board the list stands on top (not behind the board)`, Object.values(closes).filter(c => 'esc' in c).length >= 9 && Object.values(closes).filter(c => 'esc' in c).every(c => c.esc && (c.out ?? true)) && (closes.board?.listOnTop ?? true), closes)
  await p.ctx.close()
}

/* ============================== C56 (F37 = A40): an ordinary morning on the bell — Hunter on the phone, Saber on the desktop */
for (const [tag, size, who] of [['p', L.PHONE, 'ad2'], ['d', L.DESK, 'ad']]) {
  if (!L.want('C56')) break
  const p = await L.profile({ size }); const s = await L.win(p)
  await hunterWorld(s)
  await L.as(s, who, who === 'ad' ? 'a' : undefined)
  if (who === 'ad') { await L.bellOpen(s); await L.showSet(s, { '149': true }); await L.bellClose(s) }
  const lit = await L.bellLit(s)
  await L.bellOpen(s, `C56${tag}-open`); const b0 = await L.bellRead(s)
  await L.showPress(s, '149', `C56${tag}-149-off`); const off = await L.bellRead(s)
  await L.showPress(s, '149', `C56${tag}-149-on`); const on = await L.bellRead(s)
  check(`C56${tag} lit on arrival; 149 off and on again brings back the same list (the Show contract: kept, back as he left it)`, lit === true && summary(on) === summary(b0) && off.lines.length < b0.lines.length, { lit, n0: b0.lines.length, off: off.lines.length })
  await L.lineTap(s, /Kite.*Plan of 149/, `C56${tag}-tap-plan-line`)
  const w = await L.where(s)
  check(`C56${tag} a tap on the Plan line opens 149's Admin → Users (D2730 Q4) — proved on screen before anything in it is pressed`, w.page === 'admin' && w.picked === '149', w, [`C56${tag}-tap-plan-line-0.png`])
  await L.pick(s, 142); await L.go(s, 'viewsched')
  await L.bellOpen(s); const b1 = await L.bellRead(s)
  if (b1.markAll) await L.press(s, '[data-testid="bell-markall"]', `C56${tag}-mark-all`, 600)
  const lit2 = await L.bellLit(s), b2 = await L.bellRead(s)
  check(`C56${tag} Mark all read: the bell dark, every line read, the Show row still there`, lit2 === false && b2.lines.every(l => !l.unread) && !!b2.showRow, { lit2, show: !!b2.showRow })
  const sel = await L.bellSel(s); await L.press(s, sel, `C56${tag}-close-by-bell`, 400); const byBell = await closed(s)
  await L.bellOpen(s); await s.page.keyboard.press('Escape'); await sleep(300); const byEsc = await closed(s)
  check(`C56${tag} the bell closes by its own button and by Escape`, byBell && byEsc, { byBell, byEsc })
  await L.signOut(s); await L.signIn(s, 'us', 'us'); await L.bellOpen(s, `C56${tag}-ranger-same-tab`); const r = await L.bellRead(s); await L.bellClose(s)
  check(`C56${tag} signed out; Ranger on the same tab: nothing of ${who === 'ad' ? 'Saber' : 'Hunter'}'s shows — no Show row, no Plan lines`, !r.showRow && !r.lines.some(l => /Plan of 149/.test(l.words)), { lines: r.lines.map(l => l.words) }, [`C56${tag}-ranger-same-tab.png`])
  await p.ctx.close()
}

/* ============================== C57 (F38 = A39): the sign-in rows of Admin → Users, as an admin uses them — each man's bell after */
if (L.want('C57')) {
  const p = await L.profile(); const s = await L.win(p)
  await L.signIn(s, 'ad9'); await L.users(s)
  await L.typeIn(s, '#accFind', 'Mer'); await sleep(400); const found = await s.page.evaluate(() => [...document.querySelectorAll('.acc-row[data-person] .acc-name')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.textContent.trim()))
  await L.openRow(s, 'Merlin'); await L.press(s, '#accEdCancel', 'C57-open-and-cancel', 400); const stillOpen = await s.page.evaluate(() => !!document.querySelector('[data-testid="acc-sq"]'))
  check('C57 "Find a callsign or sign-in" finds Merlin; his row opens and Cancel closes it', found.includes('Merlin') && !stillOpen, { found, stillOpen })
  await L.openRow(s, 'Merlin')
  const fold = await s.page.evaluate(() => { const b = [...document.querySelectorAll('button, summary')].find(b => /What each role allows/.test(b.textContent) && b.getBoundingClientRect().width > 0); if (!b) return null; b.setAttribute('data-a282fold', '1'); return true })
  if (fold) { await L.press(s, '[data-a282fold="1"]', 'C57-roles-fold-open', 400); await L.press(s, '[data-a282fold="1"]', 'C57-roles-fold-closed', 400) }
  row('C57 RECORD: "What each role allows" opened and closed', fold ? 'RECORD' : 'NOT WALKED', { fold }, ['C57-roles-fold-open.png', 'C57-roles-fold-closed.png'])
  await L.press(s, '#accEdCancel', null, 300); await L.closeSearch(s)
  const steps = {}
  steps.member = await L.giveSignIn(s, 'Gannet', 'gannet@mail', 'main', 'C57-give-member')
  steps.admin = await L.giveSignIn(s, 'Merlin', 'merlin@mail', 'admin', 'C57-give-admin')
  await L.users(s); await L.openRow(s, 'Merlin'); await L.typeIn(s, '#accEdName', 'merlin2@mail'); steps.rename = await (async () => { const m = await L.notesMark(s); await L.press(s, '#accEdSave', 'C57-rename', 800); return L.notesSince(s, m) })(); await L.closeSearch(s)
  steps.roleOut = await L.setRole(s, 'Osprey', 'admin'); steps.roleBack = await L.setRole(s, 'Osprey', 'main')
  steps.addNoSign = await L.addPerson(s, { cs: 'Quoll', ini: 'QL', seat: 'RCP' }, 'C57-add-no-sign-in')
  steps.addSign = await L.addPerson(s, { cs: 'Echidna', ini: 'EC', seat: 'RCP', signin: 'echidna@mail', role: 'main' }, 'C57-add-with-sign-in')
  row('C57 RECORD: each door\'s note (as today)', 'RECORD', steps)
  const bells = {}
  for (const [u, pw] of [['gannet@mail', 'x'], ['merlin2@mail', 'x'], ['us9', 'us9'], ['echidna@mail', 'x']]) { const b = await L.bellAs(s, u, pw, `C57-bell-${u.replace(/@.*/, '')}`); bells[u] = b.b ? b.b.lines.map(l => l.words) : '(no app)' }
  check('C57 each man\'s own bell says what D2251 lists and nothing twice: Gannet (member sign-in) nothing; Merlin one "Made an admin" (a rename adds nothing); Osprey "Made an admin" then "Made a member"; Echidna (added with a member sign-in) nothing', bells['gannet@mail']?.length === 0 && bells['merlin2@mail']?.filter(w => /Made an admin/.test(w)).length === 1 && bells['merlin2@mail']?.length === 1 && bells['us9']?.some(w => /Made a member/.test(w)) && bells['echidna@mail']?.length === 0, bells)
  /* requests: On the roster, New person, Refuse */
  await L.signOut(s)
  for (const [sg, cs] of [['r1@mail', 'Heron'], ['r2@mail', 'Wallaby'], ['r3@mail', 'Bandicoot']]) { await L.requestAccess(s, sg, 'u149', cs, cs.slice(0, 2).toUpperCase()); await L.leavePass(s) }
  await L.signIn(s, 'ad9')
  const a1 = await L.approve(s, 'r1@mail', { mode: 'roster', callsign: 'Heron', role: 'main' })
  const a2 = await L.approve(s, 'r2@mail', { mode: 'new', role: 'main' })
  await L.users(s)
  const ref = await s.page.evaluate(() => { const w = document.getElementById('admWaiting'); const r = w && [...w.querySelectorAll('*')].filter(e => e.textContent.includes('r3@mail') && [...e.querySelectorAll('button')].some(b => b.textContent.trim() === 'Refuse')).pop(); const b = r && [...r.querySelectorAll('button')].find(b => b.textContent.trim() === 'Refuse'); if (!b) return false; b.setAttribute('data-a282ref', '1'); return true })
  if (ref) { await L.press(s, '[data-a282ref="1"]', 'C57-refuse', 600); const conf = await s.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => /^Refuse/.test(b.textContent.trim()) && b.getBoundingClientRect().width > 0 && !b.hasAttribute('data-a282ref')); if (!b) return false; b.setAttribute('data-a282ref2', '1'); return true }); if (conf) await L.press(s, '[data-a282ref2="1"]', 'C57-refuse-confirm', 600) }
  const waitLeft = await s.page.evaluate(() => (document.getElementById('admWaiting')?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 200))
  row('C57 RECORD: each request answered (On the roster, New person, Refuse) — the notes and what is left waiting', 'RECORD', { a1, a2, refused: ref, waitLeft })
  const r1 = await L.bellAs(s, 'r1@mail', 'x', 'C57-bell-r1'), r2 = await L.bellAs(s, 'r2@mail', 'x', 'C57-bell-r2')
  check('C57 the two approved as members: no line about a sign-in on either bell (D2952 is "as an admin")', r1.b?.lines.length === 0 && r2.b?.lines.length === 0, { r1: r1.b?.lines.map(l => l.words), r2: r2.b?.lines.map(l => l.words) })
  await p.ctx.close()
}

/* ============================== C58 (F40, SHOULD): double press on Give access; Back / Forward after a note */
if (L.want('C58')) {
  const p = await L.profile(); const s = await L.win(p)
  await L.requestAccess(s, 'dbl@mail', 'u149', 'Raven', 'RV'); await L.leavePass(s)
  await L.signIn(s, 'ad9'); await L.users(s)
  const ok = await s.page.evaluate(() => { const w = document.getElementById('admWaiting'); const b = w && [...w.querySelectorAll('button')].find(b => b.textContent.trim() === 'Give access'); if (!b) return false; b.setAttribute('data-a282apv', '1'); return true })
  if (ok) {
    await L.press(s, '[data-a282apv="1"]', null, 400); await s.page.locator('#apvPid').selectOption({ label: 'Raven' }).catch(() => {}); await L.selectIn(s, '#apvRole', 'admin')
    const b = await L.boxOf(s, '#apvGo'); await s.page.mouse.dblclick(b.x + b.w / 2, b.y + b.h / 2); await sleep(900); await L.shot(s, 'C58-give-access-double')
    await s.page.goBack().catch(() => {}); await sleep(800); await L.shot(s, 'C58-back'); await s.page.goForward().catch(() => {}); await sleep(800); await L.shot(s, 'C58-forward')
    const r = await L.bellAs(s, 'dbl@mail', 'x', 'C58-raven-bell')
    check('C58 a double press on Give access: one sign-in, ONE line on his bell — never two (D2952)', r.b?.lines.filter(l => /Made an admin/.test(l.words)).length === 1, { lines: r.b?.lines.map(l => l.words) }, ['C58-give-access-double.png'])
    row('C58 RECORD: browser Back and Forward after the note — what the page shows', 'RECORD', {}, ['C58-back.png', 'C58-forward.png'])
  } else row('C58', 'NOT WALKED', { why: 'no waiting request found' })
  await p.ctx.close()
}

/* ============================== C59 (A41 = F43, SHOULD): the keyboard — the bell, the Show buttons, the cyan ring, Space */
if (L.want('C59')) {
  const p = await L.profile(); const s = await L.win(p)
  await hunterWorld(s); await L.as(s, 'ad2')
  await s.page.focus('#notifyBell'); await s.page.keyboard.press('Enter'); await sleep(500)
  const opened = await L.bellOpenNow(s)
  // v4: a Show button the Tab key never reaches is RECORDED, not failed — the control run on the base build decides whether the gap predates this build (Astra's brief)
  let ring = null, toggled = null
  const trace = []
  const btns = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-show"] button')].length)
  for (let i = 0; i < 200 && opened; i++) {
    await s.page.keyboard.press('Tab'); await sleep(40)
    const f = await s.page.evaluate(() => { const a = document.activeElement; if (!a) return { none: true }; const cs = getComputedStyle(a); return { id: a.id, tag: a.tagName, t: (a.textContent || '').trim().slice(0, 18), inShow: !!a.closest('[data-testid="bell-show"]'), outline: cs.outlineStyle + ' ' + cs.outlineColor + ' ' + cs.outlineWidth, shadow: cs.boxShadow, pressed: a.getAttribute('aria-pressed') } })
    if (trace.length < 10) trace.push(`${f.tag || ''}#${f.id || ''} ${f.t || ''}`)
    if (f.inShow) { ring = f; await L.shot(s, 'C59-keyboard-on-show-button', '[data-testid="bell-list"]'); await s.page.keyboard.press('Space'); await sleep(300); toggled = await s.page.evaluate(() => document.activeElement?.getAttribute('aria-pressed')); await s.page.keyboard.press('Space'); await sleep(200); break }
  }
  check('C59 Enter on the bell opens the list (the guide\'s keyboard rules)', opened, { opened })
  if (ring) {
    check('C59 Tab reaches a Show button; Space toggles it', toggled !== null && toggled !== ring.pressed, { btns, ring, toggled })
    check('C59 the keyboard\'s ring on a coloured Show button is PAINTED in the app\'s cyan (D1646 — BL0\'s pin)', /59, 198, 232/.test(ring.outline) || /59, 198, 232/.test(ring.shadow), { ring }, ['C59-keyboard-on-show-button.png'])
  } else {
    if (opened) await L.shot(s, 'C59-keyboard-no-route', '[data-testid="bell-list"]')
    row('C59 RECORD: the Tab key never reached a Show button in the open list (200 presses) — a missing keyboard route; the control run on the base build decides whether it predates this build', 'RECORD', { btns, trace }, ['C59-keyboard-no-route.png'])
    row('C59 the cyan ring on a keyboard-reached Show button', 'NOT WALKED', { why: 'no Show button reachable by Tab' })
  }
  await s.page.keyboard.press('Escape'); await sleep(300)
  const back = await s.page.evaluate(() => document.activeElement?.id)
  row('C59 RECORD: after Escape, where the keys are — closed: ' + !(await L.bellOpenNow(s)) + ', focus on: ' + (back || '(nothing)'), 'RECORD', { back })
  await p.ctx.close()
}

/* ============================== C60 (F44 = A38, SHOULD): the clock past midnight with the bell open — reading (i) */
if (L.want('C60')) {
  const p = await L.profile({ clock: new Date('2026-12-05T23:58:30+08:00') }); const s = await L.win(p)
  await hunterWorld(s); await L.as(s, 'ad', 'a'); await L.bellOpen(s); await L.showSet(s, { '149': true })
  const before = await L.bellRead(s); await L.shot(s, 'C60-before-midnight', '[data-testid="bell-list"]')
  await p.ctx.clock.fastForward('03:00'); await sleep(1500)
  const open = await L.bellRead(s); await L.shot(s, 'C60-after-midnight-open', '[data-testid="bell-list"]')
  await L.bellClose(s); await L.bellOpen(s); const re = await L.bellRead(s); await L.shot(s, 'C60-after-midnight-reopened', '[data-testid="bell-list"]'); await L.bellClose(s)
  const t = b => b?.lines.map(l => [l.words.replace(/\s+/g, ' '), l.num?.t, l.after?.t, l.ago])
  check('C60 across midnight no line changes the squadron it wears, nor its home number (a line\'s own day)', J(t(before).map(x => [x[0], x[1], x[2]])) === J(t(re).map(x => [x[0], x[1], x[2]])), { before: t(before), open: t(open), re: t(re) })
  row('C60 RECORD (reading (i)): the ages before and after midnight, open and reopened; a man moving home after the line\'s day is NOT WALKABLE here (Transfer to Sqn not built — Post out "To squadron" not tried by script)', 'RECORD', { before: t(before)?.map(x => x[3]), open: t(open)?.map(x => x[3]), re: t(re)?.map(x => x[3]) }, ['C60-before-midnight.png', 'C60-after-midnight-reopened.png'])
  await p.ctx.close()
}

await L.finish()
