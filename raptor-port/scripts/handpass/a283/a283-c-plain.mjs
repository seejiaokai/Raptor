// a283-c-plain v1 (walker C, chat A283, 5 Dec 26) — the plain-user round (bug-check order §7.0a, his D1557) for BL3 and
// BL4: the everyday tasks start to finish as a person does them, every control that opens or closes pressed, and every
// other place that should show the result looked at. Desktop Chromium 1536x864 and phone WebKit 402x874 @3x.
//  P1  Ranger (142's member): Help → Report a problem — Send with nothing typed, then a category and words, Send; "Your
//      reports"; a reload and sign-in again; on the phone the ☰ menu opened and closed each way (Escape, a tap on its
//      shade, a page link), Logout from it.
//  P2  Saber (142's master admin): his bell after Ranger's report; a press on it; Help's "Bug reports" list; the bell after.
//  P3  Kestrel (149's admin), 149's Monday 13 Jul on Edit Schedule: the four sign-off boxes signed (PLANNED BY "Hunter ·
//      142"), Publish day; the Signed line on Edit Schedule, View-only Sched and the Scheduler Board (opened, ✓ Done);
//      Osprey (149's member) on the phone reads it. Phone: Kestrel signs and publishes 149's Tuesday the same way.
//   cd raptor-port && node scripts/handpass/a283/a283-c-plain.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/c [--only P1,P2,P3]
import { readFileSync } from 'node:fs'
import * as L from './a283-c-lib.mjs'
const { say, row, check, J, sleep } = L
L.lot(L.ONLY.length ? 'plain' : 'plain', 'a283-c-plain v2')
const WORLD = JSON.parse(readFileSync('C:/Users/User/AppData/Local/Temp/claude/s/215878684019/scratchpad/walk-c/world.json', 'utf8'))
const helpRead = s => s.page.evaluate(() => {
  const vis = e => !!e && e.getBoundingClientRect().width > 1
  const rows = sel => [...document.querySelectorAll(sel + ' .bugrow')].filter(vis).map(r => r.textContent.replace(/\s+/g, ' ').trim())
  return { lead: document.querySelector('#bugFile .help-lead')?.textContent.trim() ?? null, mine: vis(document.getElementById('bugMine')) ? rows('#bugMine') : null, list: vis(document.getElementById('bugAdmin')) ? { head: document.querySelector('#bugAdmin .help-lead')?.textContent.trim(), rows: rows('#bugList'), nums: [...document.querySelectorAll('#bugList .bl-sqn')].map(e => [e.textContent.trim(), getComputedStyle(e).color]), fresh: document.querySelectorAll('#bugList .bugnew').length } : null, text: document.getElementById('bugText')?.value ?? null }
})
const windowsOpen = s => s.page.evaluate(() => [...document.querySelectorAll('.floatwin, [role="dialog"], .oil-list, #oilList')].filter(w => w.getBoundingClientRect().width > 1).map(w => w.textContent.replace(/\s+/g, ' ').trim().slice(0, 120)))

/* ============================== P1 + P2, desktop then phone */
for (const size of [L.DESK, L.PHONE]) {
  if (!L.want('P1') && !L.want('P2')) break
  const tg = size.touch ? 'p' : 'd'
  const p = await L.profile({ size, state: WORLD }); const s = await L.win(p)
  await L.signIn(s, 'us')
  if (size.touch) {
    /* the ☰ menu, each way it closes */
    await L.menuOpen(s, `P1${tg}-menu-open`); const esc0 = await L.drawerOpenNow(s)
    await s.page.keyboard.press('Escape'); await sleep(400); const escClosed = !(await L.drawerOpenNow(s)); await L.shot(s, `P1${tg}-menu-escape`)
    await L.menuOpen(s); const w = await s.page.evaluate(() => innerWidth)
    await s.page.touchscreen.tap(w - 8, 500); await sleep(450); const shadeClosed = !(await L.drawerOpenNow(s)); await L.shot(s, `P1${tg}-menu-shade-tap`)
    await L.menuOpen(s); await L.press(s, '#drawerNav a[data-page="help"]', `P1${tg}-menu-help-link`, 900)
    const linkClosed = !(await L.drawerOpenNow(s)), onHelp = await L.curPage(s) === 'help'
    check(`P1 (${tg}) the ☰ menu opens, and closes by Escape, by a tap on its shade, and by a page link (which opens Help)`, esc0 && escClosed && shadeClosed && linkClosed && onHelp, { esc0, escClosed, shadeClosed, linkClosed, onHelp }, [`P1${tg}-menu-open.png`, `P1${tg}-menu-escape.png`, `P1${tg}-menu-shade-tap.png`, `P1${tg}-menu-help-link.png`])
  } else await L.go(s, 'help')
  const h0 = await helpRead(s); await L.shot(s, `P1${tg}-help-open`)
  row(`P1 (${tg}) RECORD: Help's lead sentence under "Report a problem" (known word question — the brief)`, 'RECORD', { lead: h0.lead }, [`P1${tg}-help-open.png`])
  const u0 = await L.undoTitle(s)
  let m = await L.notesMark(s); await L.press(s, '#bugSend', `P1${tg}-send-empty`, 700); const n0 = await L.notesSince(s, m)
  check(`P1 (${tg}) Send with nothing typed is refused with a note and files nothing`, n0.some(t => /Describe the problem first/.test(t)) && (await helpRead(s)).mine === null, { notes: n0 }, [`P1${tg}-send-empty-0.png`, `P1${tg}-send-empty.png`])
  const cats = await s.page.evaluate(() => [...document.querySelectorAll('#bugCat option')].map(o => o.value))
  await L.selectIn(s, '#bugCat', cats[1] || cats[0]); await L.typeIn(s, '#bugText', `Walk C ${tg}: the week did not scroll after Jump to a date.`)
  m = await L.notesMark(s); await L.press(s, '#bugSend', `P1${tg}-send`, 900); const n1 = await L.notesSince(s, m)
  const h1 = await helpRead(s); const u1 = await L.undoTitle(s)
  await s.page.evaluate(() => document.getElementById('bugMine')?.scrollIntoView({ block: 'center' })); await sleep(300); const pm = await L.shot(s, `P1${tg}-your-reports`)
  check(`P1 (${tg}) a category and words, Send: "Report sent — thank you", the box emptied, the report under "Your reports" (its category and words); no Undo step`, n1.some(t => /Report sent/.test(t)) && h1.text === '' && (h1.mine || []).some(r => /Walk C/.test(r) && r.includes(cats[1] || cats[0])) && J(u0) === J(u1), { notes: n1, mine: h1.mine, undo: [u0, u1] }, [`P1${tg}-send-0.png`, `P1${tg}-send.png`, pm])
  await L.gotoApp(s); if (await L.shown(s, '#luser')) await L.signIn(s, 'us')
  await L.go(s, 'help'); const h2 = await helpRead(s); const pr = await L.shot(s, `P1${tg}-after-reload`)
  check(`P1 (${tg}) after a reload and signing in again, "Your reports" still holds it`, (h2.mine || []).some(r => /Walk C/.test(r)), { mine: h2.mine }, [pr])
  /* Logout — from the ☰ on the phone */
  if (size.touch) { await L.menuOpen(s); await L.press(s, '#drawerLogout', `P1${tg}-menu-logout`, 900) } else await L.press(s, '#logout', `P1${tg}-logout`, 900)
  const out = await L.shown(s, '#luser'); s.who = null
  check(`P1 (${tg}) Logout signs him out to the sign-in card`, out, {}, [size.touch ? `P1${tg}-menu-logout.png` : `P1${tg}-logout.png`])
  /* P2: Saber */
  await L.signIn(s, 'ad')
  const lit = await L.bellLit(s); const sel = await L.bellSel(s)
  await L.press(s, sel || '#notifyBell', `P2${tg}-bell-press`, 900)
  const w1 = await L.where(s); const hs = await helpRead(s)
  const listOpen = await L.bellOpenNow(s)
  if (listOpen) await L.bellClose(s)
  if (w1.page !== 'help') await L.go(s, 'help')
  const hs2 = await helpRead(s); await s.page.evaluate(() => document.getElementById('bugAdmin')?.scrollIntoView({ block: 'center' })); await sleep(300); const pl = await L.shot(s, `P2${tg}-help-list`)
  const lit2 = await L.bellLit(s)
  check(`P2 (${tg}) Saber: the bell lit by Ranger's report; a press takes him to it (Help) or opens the list; Help's "Bug reports" lists it NEW with its squadron "142"; the bell dark after`, lit === true && (w1.page === 'help' || listOpen) && (hs2.list?.rows || []).some(r => /Walk C/.test(r)) && (hs2.list?.nums || []).some(n => n[0] === '142') && lit2 === false, { lit, pressedTo: w1.page, listOpen, list: hs2.list, lit2 }, [`P2${tg}-bell-press-0.png`, `P2${tg}-bell-press.png`, pl])
  row(`P2 (${tg}) RECORD: where a press on his lit bell took him, and the list's head`, 'RECORD', { where: w1, head: hs2.list?.head, fresh: hs2.list?.fresh }, [`P2${tg}-bell-press.png`, pl])
  await p.ctx.close()
}

/* ============================== P3: sign and publish, the Signed line in every place it is drawn */
async function signDay(s, day, tg) {
  const out = []
  for (const [k, who] of [['cur', 'Kestrel'], ['sked', 'Kestrel'], ['plan', 'Hunter · 142'], ['appr', 'Kestrel']]) {
    const sel = `select[data-sign="${k}"][data-signday="${day}"]`
    await s.page.evaluate(sel => [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width > 0)?.closest('label')?.scrollIntoView({ block: 'center' }), sel); await sleep(300)
    const ok = await L.selectIn(s, sel, { label: who }); await sleep(700)
    const win = await windowsOpen(s)
    const shown = await s.page.evaluate(sel => [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width > 0)?.closest('label')?.querySelector('.v')?.textContent.trim() ?? null, sel)
    out.push({ k, who, ok, shown, win })
    if (win.length) { await L.shot(s, `P3${tg}-a-window-at-${k}`); const later = await s.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 0 && /^Later$/.test(b.textContent.trim())); if (!b) return false; b.setAttribute('data-a283clater', '1'); return true }); if (later) await L.press(s, '[data-a283clater="1"]', null, 600) }
  }
  await s.page.evaluate(sel => [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width > 0)?.closest('label')?.scrollIntoView({ block: 'center' }), `select[data-sign="appr"][data-signday="${day}"]`); await sleep(300)
  await L.shot(s, `P3${tg}-boxes-signed`)
  return out
}
const signedLine = s => s.page.evaluate(() => [...document.querySelectorAll('.signedln')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()))
async function publish(s, day, tg) {
  const at = await L.press(s, `.dbeak[data-beak="${day}"]`, `P3${tg}-publish`, 1200)
  let confirmed = null
  for (const sl of ['[data-testid="confirm-yes"]', '.cfm-yes']) if (await L.shown(s, sl)) { await L.press(s, sl, `P3${tg}-publish-confirm`, 1200); confirmed = sl; break }
  return { at, confirmed, win: await windowsOpen(s) }
}
/* (v2: the first run signed the demo week's Monday 13 Jul — Hunter's Plan of 149 begins today, 5 Dec, so July's boxes
   rightly do not offer him; the round goes to the week of Mon 7 Dec, as the approved drawings did, by "Jump to a date") */
async function toWeekOf7Dec(s) {
  const btn = await s.page.evaluate(() => { const b = [...document.querySelectorAll('button.wk-cal, button.filt-cal')].find(e => e.getBoundingClientRect().width > 0); if (!b) return false; b.setAttribute('data-a283cjump', '1'); return true })
  if (!btn) return false
  await L.press(s, '[data-a283cjump="1"]', null, 700)
  for (let i = 0; i < 8; i++) { const t = await s.page.evaluate(() => document.querySelector('#weekCal')?.innerText.slice(0, 40) || ''); if (/December 2026/.test(t)) break; await L.press(s, '#weekCal button[aria-label="Next month"]', null, 250) }
  const ok = await s.page.evaluate(() => { const b = [...document.querySelectorAll('#weekCal button')].find(b => b.getBoundingClientRect().width > 0 && b.textContent.trim() === '7'); if (!b) return false; b.setAttribute('data-a283c7', '1'); return true })
  if (ok) await L.press(s, '[data-a283c7="1"]', null, 1200)
  return ok
}
if (L.want('P3')) {
  const p = await L.profile({ state: WORLD }); const s = await L.win(p)
  await L.signIn(s, 'ad9'); await L.go(s, 'editsched'); await sleep(900)
  const j = await toWeekOf7Dec(s); say('  jumped to the week of 7 Dec', j)
  const signed = await signDay(s, 0, 'd')
  check('P3 (d) Kestrel signs 149\'s Monday: each box shows the name chosen, PLANNED BY "Hunter · 142"', signed.every(x => x.ok && x.shown === x.who), { signed }, ['P3d-boxes-signed.png'])
  const pub = await publish(s, 0, 'd')
  const sl = await signedLine(s); await s.page.evaluate(() => [...document.querySelectorAll('.signedln')].find(e => e.getBoundingClientRect().width > 1)?.scrollIntoView({ block: 'center' })); await sleep(300); const pe = await L.shot(s, 'P3d-edit-signed-line')
  check('P3 (d) Publish day: the Signed line on Edit Schedule reads "… PLANNED Hunter · 142 …"', sl.some(t => /PLANNED\s*Hunter · 142/.test(t)), { pub, sl }, ['P3d-publish-0.png', 'P3d-publish.png', pe])
  await L.go(s, 'viewsched'); await sleep(900)
  const sv = await signedLine(s); await s.page.evaluate(() => [...document.querySelectorAll('.signedln')].find(e => e.getBoundingClientRect().width > 1)?.scrollIntoView({ block: 'center' })); await sleep(300); const pv = await L.shot(s, 'P3d-view-signed-line')
  check('P3 (d) View-only Sched draws the same Signed line', sv.some(t => /PLANNED\s*Hunter · 142/.test(t)), { sv }, [pv])
  /* the Scheduler Board: opened from the week's day head, read, closed by ✓ Done */
  await L.go(s, 'editsched'); await sleep(800)
  let onBoard = false
  for (let i = 0; i < 3 && !onBoard; i++) { await L.press(s, '#eWeek .sb-open[data-sbday="0"], #eWeek .sb-open[data-sbday]', i ? null : 'P3d-board-open', 300); onBoard = await s.page.waitForSelector('#schedBoard', { state: 'visible', timeout: 4000 }).then(() => true, () => false) }
  if (!onBoard) row('P3 (d) the Scheduler Board', 'NOT WALKED', { why: 'the board did not open from the week\'s day head' })
  else {
    await sleep(800); const sb = await s.page.evaluate(() => [...document.querySelectorAll('#schedBoard .signedln, #schedBoard [class*="signed"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()))
    const pb = await L.shot(s, 'P3d-board-signed-line')
    const done = await s.page.locator('#schedBoard').getByRole('button', { name: /Done/ }).first().click().then(() => true, () => false); await sleep(700)
    const closed = !(await L.shown(s, '#schedBoard')); await L.shot(s, 'P3d-board-done')
    check('P3 (d) the Scheduler Board draws the same Signed line, and ✓ Done closes it', sb.some(t => /Hunter · 142/.test(t)) && done && closed, { sb, done, closed }, ['P3d-board-open.png', pb, 'P3d-board-done.png'])
  }
  /* Osprey (149's member) on the phone reads it — the same world */
  const st = await p.ctx.storageState(); await p.ctx.close()
  const q = await L.profile({ size: L.PHONE, state: st }); const t = await L.win(q)
  await L.signIn(t, 'us9'); await L.go(t, 'viewsched'); await sleep(900); await toWeekOf7Dec(t)
  const so = await signedLine(t); await t.page.evaluate(() => [...document.querySelectorAll('.signedln')].find(e => e.getBoundingClientRect().width > 1)?.scrollIntoView({ block: 'center' })); await sleep(300); const po = await L.shot(t, 'P3p-osprey-view-signed-line')
  check('P3 (p) Osprey (149\'s member) on his phone: View-only Sched\'s Signed line names "Hunter · 142" (names only on a phone)', so.some(t => /Hunter · 142/.test(t)), { so }, [po])
  /* the phone's own signing: Kestrel signs and publishes the Tuesday */
  await L.as(t, 'ad9'); await L.go(t, 'editsched'); await sleep(900); await toWeekOf7Dec(t)
  const sp = await signDay(t, 1, 'p')
  const pubp = await publish(t, 1, 'p')
  const slp = await signedLine(t); const pp = await L.shot(t, 'P3p-edit-signed-line')
  check('P3 (p) Kestrel on the phone signs 149\'s Tuesday (PLANNED BY "Hunter · 142") and publishes it; the Signed line names him', sp.every(x => x.ok && x.shown === x.who) && slp.some(x => /Hunter · 142/.test(x)), { sp, pubp, slp }, ['P3p-boxes-signed.png', 'P3p-publish-0.png', 'P3p-publish.png', pp])
}
await L.finish()
