// a288-r-plain v1 (the re-walk of BL3 / BL4, chat A288, 5 Dec 26) — R5: the plain-user round (bug-check order §7.0a, his
// D1557) over what the fixes touched. World: a288-r-world.mjs, clock 13 Jul 2026 07:30 running. Desktop Chromium 1536x864,
// phone WebKit 402x874 @3x. (P1 and P3 copied from a283-c-plain v2, changed: the world, Hunter the signer, the demo week.)
//  P1  Ranger (142's member), desktop then phone: Help opened from the bar (desktop) / the ☰ menu (phone, which also
//      closes by Escape, a tap on its shade, a page link); Send with nothing typed refused with its words; a category
//      and words, Send; "Your reports"; a reload and sign-in again; Logout (the ☰ on the phone).
//  P3  Hunter (142's admin, Plan of 149, Scheduler tick) on 149's Edit Schedule, Mon 13 Jul: the four sign-off boxes
//      chosen; Publish day; the Signed line on Edit Schedule, View-only Sched and the Scheduler Board (opened from the
//      day's date, closed by ✓ Done); on the phone Osprey (149's member) reads the same day on View-only Sched.
//   cd raptor-port && node scripts/handpass/a288/a288-r-plain.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/r [--only P1,P3]
import { readFileSync } from 'node:fs'
import * as L from './a288-r-lib.mjs'
const { say, row, check, J, sleep } = L
L.lot('r5', 'a288-r-plain v1')
const WORLD = JSON.parse(readFileSync('C:/Users/User/AppData/Local/Temp/claude/s/551298434042/scratchpad/r/world.json', 'utf8'))
const helpRead = s => s.page.evaluate(() => {
  const vis = e => !!e && e.getBoundingClientRect().width > 1
  const rows = sel => [...document.querySelectorAll(sel + ' .bugrow')].filter(vis).map(r => r.textContent.replace(/\s+/g, ' ').trim())
  return { lead: document.querySelector('#bugFile .help-lead')?.textContent.trim() ?? null, mine: vis(document.getElementById('bugMine')) ? rows('#bugMine') : null, list: vis(document.getElementById('bugAdmin')) ? rows('#bugList') : null, text: document.getElementById('bugText')?.value ?? null }
})
const windowsOpen = s => s.page.evaluate(() => [...document.querySelectorAll('.floatwin, [role="dialog"], [data-testid="win-oilday"]')].filter(w => w.getBoundingClientRect().width > 1).map(w => w.textContent.replace(/\s+/g, ' ').trim().slice(0, 120)))

/* ============================== P1, desktop then phone */
for (const size of [L.DESK, L.PHONE]) {
  if (!L.want('P1')) break
  const tg = size.touch ? 'p' : 'd'
  const p = await L.profile({ size, state: WORLD }); const s = await L.win(p)
  await L.signIn(s, 'us')
  if (size.touch) {
    await L.menuOpen(s, `P1${tg}-menu-open`); const esc0 = await L.drawerOpenNow(s)
    await s.page.keyboard.press('Escape'); await sleep(400); const escClosed = !(await L.drawerOpenNow(s)); await L.shot(s, `P1${tg}-menu-escape`)
    await L.menuOpen(s); const w = await s.page.evaluate(() => innerWidth)
    await s.page.touchscreen.tap(w - 8, 500); await L.shot(s, `P1${tg}-menu-shade-tap-0`); await sleep(450); const shadeClosed = !(await L.drawerOpenNow(s)); await L.shot(s, `P1${tg}-menu-shade-tap`)
    await L.menuOpen(s); await L.press(s, '#drawerNav a[data-page="help"]', `P1${tg}-menu-help-link`, 900)
    const linkClosed = !(await L.drawerOpenNow(s)), onHelp = await L.curPage(s) === 'help'
    check(`P1 (${tg}) the ☰ menu opens, and closes by Escape, by a tap on its shade, and by a page link (which opens Help)`, esc0 && escClosed && shadeClosed && linkClosed && onHelp, { esc0, escClosed, shadeClosed, linkClosed, onHelp })
  } else {
    await L.press(s, '#topnav a[data-page="help"]', `P1${tg}-bar-help-link`, 700)
    check(`P1 (${tg}) Help opens from the bar's link`, await L.curPage(s) === 'help', { page: await L.curPage(s) })
  }
  const h0 = await helpRead(s); await L.shot(s, `P1${tg}-help-open`)
  const u0 = await L.undoTitle(s)
  let m = await L.notesMark(s); await L.press(s, '#bugSend', `P1${tg}-send-empty`, 700); const n0 = await L.notesSince(s, m)
  check(`P1 (${tg}) Send with nothing typed is refused with its words, "Describe the problem first — a sentence is plenty", and files nothing`, n0.some(t => /Describe the problem first — a sentence is plenty/.test(t)) && (await helpRead(s)).mine === null && h0.mine === null, { notes: n0, mineBefore: h0.mine })
  const cats = await s.page.evaluate(() => [...document.querySelectorAll('#bugCat option')].map(o => o.value))
  await L.selectIn(s, '#bugCat', cats[1] || cats[0]); await L.typeIn(s, '#bugText', `Walk R5 ${tg}: the week did not scroll after Jump to a date.`)
  m = await L.notesMark(s); await L.press(s, '#bugSend', `P1${tg}-send`, 900); const n1 = await L.notesSince(s, m)
  const h1 = await helpRead(s); const u1 = await L.undoTitle(s)
  await s.page.evaluate(() => document.getElementById('bugMine')?.scrollIntoView({ block: 'center' })); await sleep(300); await L.shot(s, `P1${tg}-your-reports`)
  check(`P1 (${tg}) a category and words, Send: "Report sent — thank you", the box emptied, the report under "Your reports" (its category and words); no Undo step`, n1.some(t => /Report sent/.test(t)) && h1.text === '' && (h1.mine || []).some(r => /Walk R5/.test(r) && r.includes(cats[1] || cats[0])) && J(u0) === J(u1) && !h1.list, { notes: n1, mine: h1.mine, list: h1.list, undo: [u0, u1] })
  await L.gotoApp(s); if (await L.shown(s, '#luser')) await L.signIn(s, 'us')
  await L.go(s, 'help'); const h2 = await helpRead(s); await L.shot(s, `P1${tg}-after-reload`)
  check(`P1 (${tg}) after a reload and signing in again, "Your reports" still holds it`, (h2.mine || []).some(r => /Walk R5/.test(r)), { mine: h2.mine })
  if (size.touch) { await L.menuOpen(s); await L.press(s, '#drawerLogout', `P1${tg}-menu-logout`, 900) } else await L.press(s, '#logout', `P1${tg}-logout`, 900)
  const out = await L.shown(s, '#luser'); s.who = null
  const helpLeft = await s.page.evaluate(() => ({ bugrows: [...document.querySelectorAll('.bugrow')].filter(e => e.getBoundingClientRect().width > 1).length }))
  check(`P1 (${tg}) Logout signs him out to the sign-in card; no report drawn there`, out && helpLeft.bugrows === 0, { out, helpLeft })
  await p.ctx.close()
}

/* ============================== P3: Hunter signs 149's Monday and publishes it */
async function signDay(s, day, tg, picks) {
  const out = []
  for (const [k, who] of picks) {
    const sel = `select[data-sign="${k}"][data-signday="${day}"]`
    await s.page.evaluate(sel => [...document.querySelectorAll(sel)].find(e => e.closest('label')?.getBoundingClientRect().width > 0)?.closest('label')?.scrollIntoView({ block: 'center', inline: 'center' }), sel); await sleep(300)
    const offered = await s.page.evaluate(sel => { const x = [...document.querySelectorAll(sel)].find(e => e.closest('label')?.getBoundingClientRect().width > 0); return x ? [...x.options].map(o => o.textContent.trim()) : null }, sel)
    const ok = await L.selectIn(s, sel, { label: who }); await L.shot(s, `P3${tg}-sign-${k}-0`); await sleep(700)
    const win = await windowsOpen(s)
    const shown = await s.page.evaluate(sel => [...document.querySelectorAll(sel)].find(e => e.closest('label')?.getBoundingClientRect().width > 0)?.closest('label')?.querySelector('.v')?.textContent.trim() ?? null, sel)
    await L.shot(s, `P3${tg}-sign-${k}`)
    out.push({ k, who, ok, shown, win, offered })
  }
  await L.shot(s, `P3${tg}-boxes-signed`)
  return out
}
const signedLine = s => s.page.evaluate(() => [...document.querySelectorAll('.signedln')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()))
async function publish(s, day, tg) {
  await s.page.evaluate(d => [...document.querySelectorAll(`.dbeak[data-beak="${d}"]`)].find(e => e.getBoundingClientRect().width > 0)?.scrollIntoView({ block: 'center', inline: 'center' }), day); await sleep(300)
  const at = await L.press(s, `.dbeak[data-beak="${day}"]`, `P3${tg}-publish`, 1200)
  let confirmed = null
  for (const sl of ['[data-testid="confirm-yes"]', '.cfm-yes']) if (await L.shown(s, sl)) { await L.press(s, sl, `P3${tg}-publish-confirm`, 1200); confirmed = sl; break }
  return { at, confirmed, win: await windowsOpen(s), notes: await L.notesSince(s, 0) }
}
const PICKS = [['cur', 'Kestrel'], ['sked', 'Kestrel'], ['plan', 'Hunter · 142'], ['appr', 'Kestrel']]
if (L.want('P3')) {
  const p = await L.profile({ state: WORLD }); const s = await L.win(p)
  await L.signIn(s, 'ad2'); await L.pick(s, '149'); await L.go(s, 'editsched'); await sleep(1000)
  say('  in view', await L.inView(s))
  const signed = await signDay(s, 0, 'd', PICKS)
  check('P3 (d) Hunter on 149\'s Monday 13 Jul: the four boxes chosen, each shows the name chosen (PLANNED BY "Hunter · 142"), no OIL list on this working day', signed.every(x => x.ok && x.shown === x.who && !x.win.length), { signed })
  const m0 = await L.notesMark(s)
  const pub = await publish(s, 0, 'd'); const pn = await L.notesSince(s, m0)
  const sl = await signedLine(s); await s.page.evaluate(() => [...document.querySelectorAll('.signedln')].find(e => e.getBoundingClientRect().width > 1)?.scrollIntoView({ block: 'center' })); await sleep(300); await L.shot(s, 'P3d-edit-signed-line'); await L.shot(s, 'P3d-edit-signed-line-crop', '.signedln')
  check('P3 (d) Publish day: the Signed line on Edit Schedule names the four, "PLANNED Hunter · 142"', sl.some(t => /PLANNED\s*Hunter · 142/.test(t)), { pub: { ...pub, notes: undefined }, notes: pn, sl })
  await L.go(s, 'viewsched'); await sleep(900)
  const sv = await signedLine(s); await s.page.evaluate(() => [...document.querySelectorAll('.signedln')].find(e => e.getBoundingClientRect().width > 1)?.scrollIntoView({ block: 'center' })); await sleep(300); await L.shot(s, 'P3d-view-signed-line'); await L.shot(s, 'P3d-view-signed-line-crop', '.signedln')
  check('P3 (d) View-only Sched draws the same Signed line', sv.some(t => /PLANNED\s*Hunter · 142/.test(t)) && J(sv[0]) === J(sl[0]), { sv, sl })
  await L.go(s, 'editsched'); await sleep(800)
  let onBoard = false
  for (let i = 0; i < 3 && !onBoard; i++) { await s.page.evaluate(() => document.querySelector('#eWeek .sb-open[data-sbday="0"]')?.scrollIntoView({ block: 'center', inline: 'center' })); await sleep(300); await L.press(s, '#eWeek .sb-open[data-sbday="0"]', i ? null : 'P3d-board-open', 300); onBoard = await s.page.waitForSelector('#schedBoard', { state: 'visible', timeout: 4000 }).then(() => true, () => false) }
  if (!onBoard) row('P3 (d) the Scheduler Board', 'NOT WALKED', { why: 'the board did not open from the Monday\'s date' })
  else {
    await sleep(800); const sb = await s.page.evaluate(() => [...document.querySelectorAll('#schedBoard .signedln, #schedBoard [class*="signed"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()))
    await L.shot(s, 'P3d-board-signed-line')
    const done = await s.page.locator('#schedBoard').getByRole('button', { name: /Done/ }).first().click().then(() => true, () => false); await L.shot(s, 'P3d-board-done-0'); await sleep(700)
    const closed = !(await L.shown(s, '#schedBoard')); await L.shot(s, 'P3d-board-done')
    check('P3 (d) the Scheduler Board (opened from the Monday\'s date) draws the same Signed line, and ✓ Done closes it', sb.some(t => /Hunter · 142/.test(t)) && done && closed, { sb, done, closed })
  }
  const st = await p.ctx.storageState(); await p.ctx.close()
  const q = await L.profile({ size: L.PHONE, state: st }); const t = await L.win(q)
  await L.signIn(t, 'us9'); await L.go(t, 'viewsched'); await sleep(900)
  const so = await signedLine(t); await t.page.evaluate(() => [...document.querySelectorAll('.signedln')].find(e => e.getBoundingClientRect().width > 1)?.scrollIntoView({ block: 'center' })); await sleep(300); await L.shot(t, 'P3p-osprey-view-signed-line'); await L.shot(t, 'P3p-osprey-view-signed-line-crop', '.signedln')
  const head = await t.page.evaluate(() => { const l = [...document.querySelectorAll('.signedln')].find(e => e.getBoundingClientRect().width > 1); const d = l?.closest('.day'); return d ? (d.querySelector('.dow, h2, h3, .dname')?.textContent || '').replace(/\s+/g, ' ').trim() : null })
  check('P3 (p) Osprey (149\'s member) on his phone: View-only Sched\'s Signed line for the Monday names "Hunter · 142"', so.some(x => /Hunter · 142/.test(x)), { so, head })
}
await L.finish()
