// a288-r-help v1 (the re-walk of BL3 / BL4, chat A288, 5 Dec 26) — R4: Help puts out the bell for what is on screen (fixed
// 1331cc2ef: Astra 2 / Opus F1 / Fable 1). World: a288-r-world.mjs laid into a fresh desktop profile, clock 13 Jul 07:30.
//   R4a  Saber (142's master admin): his bell made dark first through its own doors; Help by the bar's link; a category
//        and words, Send: the report under "Bug reports", the bell not lit (pictured: the bar and the bell).
//   R4d0 Kestrel (149's admin, not a master admin): his bell made dark first.
//   R4b  Osprey (149's member) sends a report, Logout; Kestrel signs in (R4d: bell not lit by it, no report line in his
//        list; Help: no "Bug reports", no "Your reports"); Saber signs in: bell lit; a press of the bell → Help, the
//        report NEW, the bell dark.
//   R4c  two pages of ONE profile (shared storage): Saber's Help open on page 1; Osprey files on page 2; page 1 read
//        without a reload.
// With --dist D:/wt/a283-dist-2002a7f94 only R4a runs (lot r4-before): as it was, the bell lit.
//   cd raptor-port && node scripts/handpass/a288/a288-r-help.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/r [--dist …]
import { readFileSync } from 'node:fs'
import * as L from './a288-r-lib.mjs'
const { say, row, check, J, sleep } = L
const OLD = /a283-dist/.test(L.DIST)
L.lot(OLD ? 'r4-before' : 'r4', 'a288-r-help v1')
const WORLD = JSON.parse(readFileSync('C:/Users/User/AppData/Local/Temp/claude/s/551298434042/scratchpad/r/world.json', 'utf8'))
const BAR = '.topbar, header'
const helpRead = s => s.page.evaluate(() => {
  const vis = e => !!e && e.getBoundingClientRect().width > 1
  const rows = sel => [...document.querySelectorAll(sel + ' .bugrow')].filter(vis).map(r => ({ id: r.dataset.bugid, t: r.textContent.replace(/\s+/g, ' ').trim().slice(0, 140), isNew: !!r.querySelector('.bugnew') && vis(r.querySelector('.bugnew')) }))
  return { page: window.CURPAGE ?? null, lead: document.querySelector('#bugFile .help-lead')?.textContent.trim() ?? null,
    mine: vis(document.getElementById('bugMine')) ? rows('#bugMine') : null,
    list: vis(document.getElementById('bugAdmin')) ? { head: document.querySelector('#bugAdmin .help-lead')?.textContent.trim(), rows: rows('#bugList') } : null,
    text: document.getElementById('bugText')?.value ?? null }
})
/* the bell made dark through its own doors: a press (it may go to a waiting thing or open its list), "Mark all read" where
   the list offers it, then closed; each step logged */
async function bellDark(s, tag) {
  const log = []
  for (let i = 0; i < 4 && (await L.bellLit(s)); i++) {
    const sel = await L.bellSel(s); if (!sel) { log.push('no bell in sight'); break }
    await L.press(s, sel, `${tag}-clear-${i}`, 700)
    const w = await L.where(s); const b = await L.bellRead(s)
    log.push({ press: i, page: w.page, listOpen: w.bellOpen, lines: b ? b.lines.map(l => [l.words.slice(0, 60), l.unread]) : null, markAll: b?.markAll })
    if (b?.markAll) await L.press(s, '[data-testid="bell-markall"]', null, 500)
    await L.bellClose(s)
    for (const x of ['[data-testid="win-oilday"] .win-x', '.floatwin .win-x']) if (await L.shown(s, x)) await L.press(s, x, null, 400)
  }
  return { lit: await L.bellLit(s), log }
}
async function send(s, words, tag) {
  await L.go(s, 'help'); await sleep(400)
  const cats = await s.page.evaluate(() => [...document.querySelectorAll('#bugCat option')].map(o => o.value))
  await L.selectIn(s, '#bugCat', cats[1] || cats[0]); await L.typeIn(s, '#bugText', words)
  const m = await L.notesMark(s); await L.press(s, '#bugSend', tag, 900)
  return { notes: await L.notesSince(s, m), cat: cats[1] || cats[0] }
}

const p = await L.profile({ state: WORLD }); const s = await L.win(p)
/* ============ R4a */
await L.signIn(s, 'ad')
const d0 = await bellDark(s, 'R4a-saber')
const pre = await L.shot(s, 'R4a-saber-bar-before', BAR)
if (d0.lit) row('R4a set-up: Saber\'s bell made dark before the report', 'NOT WALKED', d0, [pre])
const sa = await send(s, 'Walk R4a: Saber\'s own report from Help.', 'R4a-saber-send')
const h1 = await helpRead(s); const lit1 = await L.bellLit(s)
await sleep(1200); const lit1b = await L.bellLit(s)
const pb = await L.shot(s, 'R4a-saber-bar-after', BAR); const pbell = await L.shot(s, 'R4a-saber-bell-after', '#notifyBell')
await s.page.evaluate(() => document.getElementById('bugAdmin')?.scrollIntoView({ block: 'center' })); await sleep(300)
const pl = await L.shot(s, 'R4a-saber-bug-reports')
const listed = (h1.list?.rows || []).some(r => /Walk R4a/.test(r.t))
if (OLD) row('R4a AS IT WAS (build a283): Saber sends a report from Help — listed? the bell lit?', 'RECORD', { before: d0, send: sa, listed, lit: [lit1, lit1b], list: h1.list }, ['R4a-saber-send-0.png', 'R4a-saber-send.png', pb, pbell, pl])
else check('R4a Saber (master admin) sends a report from Help: "Report sent", listed under "Bug reports", and his bell stays dark', !d0.lit && sa.notes.some(t => /Report sent/.test(t)) && listed && lit1 === false && lit1b === false, { before: d0, send: sa, listed, lit: [lit1, lit1b], list: h1.list, mine: h1.mine }, ['R4a-saber-send-0.png', 'R4a-saber-send.png', pb, pbell, pl])
if (OLD) { await L.finish(); process.exit(0) }

/* ============ R4d0: Kestrel's bell dark first */
await L.as(s, 'ad9')
const k0 = await bellDark(s, 'R4d-kestrel')
row('R4d set-up: Kestrel\'s bell made dark before Osprey\'s report', k0.lit ? 'NOT WALKED' : 'RECORD', k0, [await L.shot(s, 'R4d-kestrel-bar-before', BAR)])

/* ============ R4b: Osprey files, Logout */
await L.as(s, 'us9')
const os1 = await send(s, 'Walk R4b: Osprey\'s report - the week did not scroll.', 'R4b-osprey-send')
const ho = await helpRead(s); await L.shot(s, 'R4b-osprey-your-reports')
check('R4b Osprey (149\'s member) sends a report: "Report sent", it stands under "Your reports", no "Bug reports" list', os1.notes.some(t => /Report sent/.test(t)) && (ho.mine || []).some(r => /Walk R4b/.test(r.t)) && !ho.list, { send: os1, mine: ho.mine, list: ho.list }, ['R4b-osprey-send-0.png', 'R4b-osprey-send.png'])
await L.signOut(s); await L.shot(s, 'R4b-osprey-logged-out')

/* ============ R4d: Kestrel — never lit by it; no list on Help */
await L.signIn(s, 'ad9')
const kl = await L.bellLit(s); const kpic = await L.shot(s, 'R4d-kestrel-bar-after-osprey', BAR)
await L.bellOpen(s, 'R4d-kestrel-bell'); const kb = await L.bellRead(s); const kbl = await L.shot(s, 'R4d-kestrel-bell-list', '[data-testid="bell-list"]'); await L.bellClose(s)
await L.go(s, 'help'); const kh = await helpRead(s); const khp = await L.shot(s, 'R4d-kestrel-help')
check('R4d Kestrel (149\'s admin, not a master admin): his bell not lit by Osprey\'s report and no report line in his list; Help shows no "Bug reports" and no "Your reports" (he has sent none)', kl === false && !(kb?.lines || []).some(l => /report|Walk R4b/i.test(l.words)) && !kh.list && !kh.mine, { lit: kl, lines: kb?.lines.map(l => l.words), help: kh }, [kpic, kbl, khp])
await L.signOut(s)

/* ============ R4b: Saber — lit; the bell → Help, NEW, dark */
await L.signIn(s, 'ad')
const sl = await L.bellLit(s); const sbar = await L.shot(s, 'R4b-saber-bar-lit', BAR); const sbell = await L.shot(s, 'R4b-saber-bell-lit', '#notifyBell')
const m = await L.notesMark(s)
await L.press(s, (await L.bellSel(s)) || '#notifyBell', 'R4b-saber-bell-press', 900)
const sn = await L.notesSince(s, m)
const sh = await helpRead(s); const sl2 = await L.bellLit(s)
await s.page.evaluate(() => document.getElementById('bugAdmin')?.scrollIntoView({ block: 'center' })); await sleep(300)
const shp = await L.shot(s, 'R4b-saber-help-new'); const sbar2 = await L.shot(s, 'R4b-saber-bar-dark', BAR)
const oRow = (sh.list?.rows || []).find(r => /Walk R4b/.test(r.t)), aRow = (sh.list?.rows || []).find(r => /Walk R4a/.test(r.t))
check('R4b Saber signs in: the bell lit; a press of it opens Help, Osprey\'s report marked NEW, and the bell is dark', sl === true && sh.page === 'help' && !!oRow && oRow.isNew && sl2 === false, { litBefore: sl, notes: sn, page: sh.page, osprey: oRow, saberOwn: aRow, litAfter: sl2 }, [sbar, sbell, 'R4b-saber-bell-press-0.png', 'R4b-saber-bell-press.png', shp, sbar2])
row('R4b RECORD: Saber\'s own report (R4a) in the list — marked NEW or not', 'RECORD', { saberOwn: aRow }, [shp])

/* ============ R4c: two pages of one profile */
await L.go(s, 'help'); await sleep(400)
const c0 = await helpRead(s); const cl0 = await L.bellLit(s)
const s2 = await L.win(p)
const p2card = await L.shown(s2, '#luser'); const p2who = await s2.page.evaluate(() => (document.getElementById('roleBadge')?.textContent || '').trim() || null)
say('  page 2 opened: sign-in card', p2card, 'badge', p2who)
let filed = null
if (p2card) { await L.signIn(s2, 'us9'); filed = await send(s2, 'Walk R4c: Osprey on page 2 while Saber\'s Help is open.', 'R4c-p2-osprey-send') }
else row('R4c page 2', 'RECORD', { why: 'page 2 opened already signed in', who: p2who })
await L.shot(s2, 'R4c-p2-after-send')
/* page 1, no reload: what it shows, over the slowest way it could come (a storage event, a poll) */
const reads = []
for (const ms of [500, 1500, 3000, 6000]) { await sleep(ms - (reads.length ? [500, 1500, 3000, 6000][reads.length - 1] : 0)); const h = await helpRead(s); reads.push({ at: ms, rows: (h.list?.rows || []).map(r => r.t.slice(0, 40)), who: await s.page.evaluate(() => (document.getElementById('roleBadge')?.textContent || '').trim()), lit: await L.bellLit(s) }) }
await s.page.bringToFront(); await sleep(400)
const c1 = await helpRead(s); const cl1 = await L.bellLit(s)
await s.page.evaluate(() => document.getElementById('bugAdmin')?.scrollIntoView({ block: 'center' })); await sleep(300)
const cp = await L.shot(s, 'R4c-p1-saber-help-no-reload'); const cb = await L.shot(s, 'R4c-p1-saber-bar', BAR)
const shownOnP1 = (c1.list?.rows || []).some(r => /Walk R4c/.test(r.t))
if (!shownOnP1) row('R4c a report arriving while Saber\'s Help is open', 'NOT WALKED', { why: 'page 1 does not show page 2\'s report without a reload — the app reads the stored records only when a page opens (walk-scripts.md §3); held by the unit test src/ui/msq-s3-reports.test.tsx, "a report arriving while Help is open"', filedOnP2: filed, p1Before: { rows: (c0.list?.rows || []).length, lit: cl0 }, p1After: { rows: (c1.list?.rows || []).map(r => r.t.slice(0, 40)), lit: cl1 }, reads }, [cp, cb])
else check('R4c the report arriving on page 1 while its Help is open is marked NEW and the bell stays dark', (c1.list.rows.find(r => /Walk R4c/.test(r.t)) || {}).isNew && cl1 === false, { reads, c1, cl1 }, [cp, cb])
/* page 1 after a reload: the report there; the bell's state */
await L.gotoApp(s); if (await L.shown(s, '#luser')) await L.signIn(s, 'ad')
const rl = await L.bellLit(s); const rw = await L.where(s)
const rp = await L.shot(s, 'R4c-p1-after-reload', BAR)
row('R4c RECORD: page 1 after a reload — who is signed in, the page, the bell', 'RECORD', { where: rw, lit: rl, badge: await s.page.evaluate(() => (document.getElementById('roleBadge')?.textContent || '').trim()) }, [rp])
await L.finish()
