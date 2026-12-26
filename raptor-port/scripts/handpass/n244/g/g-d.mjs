// g-d v1 - walker G, G11: the day passing - DATE PAST MIDNIGHT by the test browser's clock (Playwright's clock installed at
// the real now, then moved with the page left open - a stand-in, named so). World `cards`, Saber.
//  mid    - A13, F45, H1: 149 postings for tomorrow (Harrier Overseas, Condor SANS, Merlin Delete) and Raven Overseas
//           TODAY (the boundary); 142's fold of 149, 149's own page, Admin -> Squadrons before; the day moved past
//           midnight with Users on screen (fold open), then to 14 Dec with the Leave War on screen (Users hidden), then to
//           5 Jan 27 - Cinch's and Mako's 4 Jan (Mako 150's only admin: held); H1 read from 142's fold of 150.
//  closed - A14: the same 149 postings saved, the store read out, the app closed; reopened on 5 Dec in a new context;
//           142 first, then 149; reload; sign out and in as Kestrel - the bell's lines counted.
//  sheet  - F34: Merlin's Delete posting (tomorrow) - his sheet left open across midnight, then a chip tapped; then
//           Raven's one-day sheet with Delete picked and the next day's date, left open across midnight, Post out.
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import * as G from './g-lib.mjs'
const { say, sleep, TT, J } = G
say('g-d v2 (fold pictures brought to the screen)')
const ONLY = process.env.ONLY || ''
const want = k => !ONLY || ONLY.split(',').includes(k)
async function postVia1(s, cs, outcome, iso) {
  const d = await G.oneDay(s, cs, '2026-12-04')
  if (!d || d.menu) return { cs, ok: false, why: d?.menu || 'no sheet' }
  if (outcome !== 'overseas') await G.pressAt(s, TT('po-' + outcome), 500)
  if ((await G.dateOf(s, 'po-date')) !== iso) await G.pickDate(s, TT('po-date'), iso)
  const before = await G.sheet(s, 'one')
  await G.pressAt(s, TT('po-confirm'), 900)
  let ask = null
  if (await G.boxOf(s, TT('po-delete-go'))) { ask = await G.textOf(s, 'po-delete-ask'); await G.pressAt(s, TT('po-delete-go'), 1000) }
  const after = { kind: await G.sheetOpen(s), note: await G.noteNow(s) }
  if (after.kind) { await s.page.keyboard.press('Escape'); await sleep(400) }
  const r = { cs, outcome, iso, before, ask, after }; say('  posted', J(r)); return r
}
const sq = async s => { await G.adminCat(s, 'Squadrons'); await sleep(700); return s.page.evaluate(() => [...document.querySelectorAll('#page-admin *')].filter(e => e.children.length === 0 && /\d+ (people|person)$/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 1).map(e => e.parentElement.textContent.replace(/\s+/g, ' ').trim().slice(0, 30))) }
const fold = async (s, from, num, pic) => {
  if (from) await G.pick(s, from)
  await G.users(s)
  const id = await G.openFold(s, num); await sleep(600)
  const r = id ? await G.foldRead(s, id) : null
  if (pic && id) { await s.page.locator(`#page-admin [data-fold="${id}"]`).evaluate(e => e.scrollIntoView({ block: 'center' })); await sleep(500); const b = await G.boxOf(s, `#page-admin [data-fold="${id}"]`); await G.shot(s, pic, { x: 0, y: Math.max(0, b.y - 6), w: 1536, h: 600 }) }
  return r
}
const own = async (s, num, pic) => { await G.pick(s, num); await G.users(s); const m = G.compact(await G.map(s)).slice(0, 600); if (pic) await G.shot(s, pic); return m }
const bellLines = async s => { if (!(await G.boxOf(s, '#notifyBell'))) return null; await G.pressAt(s, '#notifyBell', 800); const l = await s.page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 && /Posted out|Posted in|posting|held|waits|archived|deleted/i.test(e.textContent) && e.getBoundingClientRect().width > 1 && e.closest('[class*="bell"], [id*="bell"], [class*="notif"], [id*="notif"], [role="dialog"]')).map(e => e.textContent.replace(/\s+/g, ' ').trim())); await s.page.keyboard.press('Escape'); await sleep(300); return l }

if (want('mid')) {
  const s = await G.open('cards', { clock: new Date() }); await G.signIn(s, 'ad'); const o = {}
  await G.pick(s, 149)
  o.posts = []
  o.posts.push(await postVia1(s, 'Harrier', 'overseas', '2026-12-05'))
  o.posts.push(await postVia1(s, 'Condor', 'sans', '2026-12-05'))
  o.posts.push(await postVia1(s, 'Merlin', 'delete', '2026-12-05'))
  o.posts.push(await postVia1(s, 'Raven', 'overseas', '2026-12-04'))
  o.d4 = { own149: await own(s, 149, 'G11-1-d4-149-own'), sq: await sq(s), fold: await fold(s, 142, 149, 'G11-2-d4-142-fold149') }
  say('D4', J(o.d4))
  // midnight with Users on screen, the fold open
  await G.moveDay(s, '2026-12-05T00:01:00+08:00')
  const id = await G.openFold(s, 149); o.d5live = id ? await G.foldRead(s, id) : null; o.d5liveHeads = await G.heads(s)
  { await s.page.locator(`#page-admin [data-fold="${id}"]`).evaluate(e => e.scrollIntoView({ block: 'center' })); await sleep(500); const b = await G.boxOf(s, `#page-admin [data-fold="${id}"]`); if (b) await G.shot(s, 'G11-3-d5-fold149-no-reload', { x: 0, y: b.y - 6, w: 1536, h: 560 }) }
  o.d5 = { sq: await sq(s), own149: await own(s, 149, 'G11-4-d5-149-own'), fold: await fold(s, 142, 149, 'G11-5-d5-142-fold149-after-visits') }
  say('D5', J({ live: o.d5live, ...o.d5 }))
  // to the Leave War (Users hidden), then 14 Dec
  await G.lw(s)
  await G.moveDay(s, '2026-12-14T00:01:00+08:00')
  o.d14 = { fold: await fold(s, null, 149, 'G11-6-d14-142-fold149'), own142: G.compact(await G.map(s)).slice(0, 500), sq: await sq(s) }
  say('D14', J(o.d14))
  // 5 Jan 27, Users of 142 on screen
  await G.users(s)
  await G.moveDay(s, '2027-01-05T00:01:00+08:00')
  o.j5 = { own142live: G.compact(await G.map(s)).slice(0, 600) }
  o.j5.fold150 = await fold(s, null, 150, 'H1-1-j5-142-fold150')
  o.j5.sq = await sq(s); await G.shot(s, 'H1-2-j5-squadrons')
  o.j5.own150 = await own(s, 150, 'H1-3-j5-150-own')
  o.j5.makoTag = await G.tagOf(s, 'pmx6q5qunbpobbw')
  o.bell = await bellLines(s)
  say('J5', J(o.j5), 'bell', J(o.bell))
  G.row('G11 mid / A13 F45 H1', 'CHECK', { ...o, errs: s.errs }, [])
  await G.done(s)
}
if (want('closed')) {
  const s = await G.open('cards', { clock: new Date() }); await G.signIn(s, 'ad'); const o = {}
  await G.pick(s, 149)
  o.posts = [await postVia1(s, 'Harrier', 'overseas', '2026-12-05'), await postVia1(s, 'Condor', 'sans', '2026-12-05'), await postVia1(s, 'Merlin', 'delete', '2026-12-05')]
  await G.pick(s, 142)
  await sleep(1500)
  const st = await G.readStore(s); const file = resolve(G.TMP, 'worlds/closed-d4.json'); writeFileSync(file, JSON.stringify(st))
  await G.done(s)
  say('  app closed; store saved', st.origins[0].localStorage.length, 'keys')
  const t = await G.open(file, { clock: new Date('2026-12-05T08:30:00+08:00') }); await G.signIn(t, 'ad')
  o.reopen = { bell: await bellLines(t), fold: await fold(t, null, 149, 'G11-7-closed-reopen-142-fold149'), sq: await sq(t) }
  o.reopen.own149 = await own(t, 149, 'G11-8-closed-149-own')
  await t.page.reload(); await sleep(2500); if (await G.boxOf(t, '#luser')) await G.signIn(t, 'ad')
  o.reload = { bell: await bellLines(t), own: G.compact(await G.map(t)).slice(0, 400) }
  await G.as(t, 'ad9'); o.kestrel = { bell: await bellLines(t) }; await G.users(t); o.kestrel.own = G.compact(await G.map(t)).slice(0, 500); await G.shot(t, 'G11-9-closed-kestrel-149')
  await G.as(t, 'ad'); o.saberAgain = { bell: await bellLines(t) }
  G.row('G11 closed / A14', 'CHECK', { ...o, errs: t.errs }, ['G11-7-closed-reopen-142-fold149.png', 'G11-8-closed-149-own.png', 'G11-9-closed-kestrel-149.png'])
  await G.done(t)
}
if (want('sheet')) {
  const s = await G.open('cards', { clock: new Date() }); await G.signIn(s, 'ad'); const o = {}
  await G.pick(s, 149)
  o.post = await postVia1(s, 'Merlin', 'delete', '2026-12-05')
  await G.dayOf(s, 'Merlin', '2026-12-05')
  o.before = { kind: await G.sheetOpen(s), ...(await G.sheet(s, 'exist')) }; await G.shot(s, 'F34-1-merlin-sheet-before-midnight', await G.sheetBox(s))
  await G.moveDay(s, '2026-12-05T00:01:00+08:00')
  o.after = { kind: await G.sheetOpen(s), ...(await G.sheet(s, 'exist')) }; await G.shot(s, 'F34-2-merlin-sheet-after-midnight')
  if (o.after.kind === 'exist') { await G.pressAt(s, TT('postout-overseas'), 1000); o.tapped = { kind: await G.sheetOpen(s), note: await G.noteNow(s), ...(await G.sheet(s, 'exist')) }; await G.shot(s, 'F34-3-merlin-chip-tapped-after-midnight') }
  if (await G.sheetOpen(s)) { await s.page.keyboard.press('Escape'); await sleep(400) }
  await G.users(s); o.users149 = G.compact(await G.map(s)).slice(0, 500)
  // part 2: Raven's one-day sheet, Delete picked, the next day's date (6 Dec), left open across midnight
  const d = await G.oneDay(s, 'Raven', '2026-12-05')
  if (d && !d.menu) {
    await G.pressAt(s, TT('po-delete'), 500); await G.pickDate(s, TT('po-date'), '2026-12-06')
    o.raven = { before: await G.sheet(s, 'one') }; await G.shot(s, 'F34-4-raven-oneday-before-midnight', await G.sheetBox(s))
    await G.moveDay(s, '2026-12-06T00:01:00+08:00')
    o.raven.afterMidnight = await G.sheet(s, 'one')
    await G.pressAt(s, TT('po-confirm'), 900)
    o.raven.ask = await G.textOf(s, 'po-delete-ask'); await G.shot(s, 'F34-5-raven-card-after-midnight')
    await G.pressAt(s, TT('po-delete-cancel'), 600)
    o.raven.cancelled = { kind: await G.sheetOpen(s), ...(await G.sheet(s, 'one')) }
    if (await G.sheetOpen(s)) { await s.page.keyboard.press('Escape'); await sleep(400) }
  } else o.raven = d
  G.row('G11 sheet / F34', 'CHECK', { ...o, errs: s.errs }, ['F34-1-merlin-sheet-before-midnight.png', 'F34-2-merlin-sheet-after-midnight.png', 'F34-3-merlin-chip-tapped-after-midnight.png', 'F34-4-raven-oneday-before-midnight.png', 'F34-5-raven-card-after-midnight.png'])
  await G.done(s)
}
G.dump('g-d' + (ONLY ? '-' + ONLY.replace(/,/g, '') : '') + '.json')
await G.closeAll()
