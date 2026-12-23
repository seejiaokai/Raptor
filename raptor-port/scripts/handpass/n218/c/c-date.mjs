// c-date v1 - walker C, chat 218 (29 Nov 26): NO MOVE - the Post in box across a plain midnight, and the press in the gap.
// F-S10, F-S10b, F-S11, F-S11b, F-S12, F-S12b, F-S12c; A-S14, A-S15, A-S16, A-S17, A-S18, A-S23.
// Each scenario a fresh browser on the base world (150 made, Hunter's Plan of 149 - Saber's presses), the clock
// installed at the scenario's evening and left RUNNING; the midnight crossed by the page clock (timers firing);
// the gap by Playwright's page.clock.pauseAt (the host's call 2). Run: node scripts/handpass/n218/c/c-date.mjs  (ONLY=id,id)
import { resolve } from 'node:path'
import { mkdirSync } from 'node:fs'
import * as L from './c-lib.mjs'
const { world, signIn, adminCat, openAdd, form, fillPerson, typeCs, setSeat, shot, say, sleep, tap, close, closeAll, noteNow, noteDrawn, noteMark, saidSince, clockTo, pickPostIn, row, dump, whereIs, pressPic, pick, go, curPage, roster, T } = L
say('c-date v1')
const TMP = resolve(L.ROOT, '.tmp/n218c'); mkdirSync(TMP, { recursive: true })
const BASE = await L.baseWorld(resolve(TMP, 'world.json'))
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const want = k => !ONLY.length || ONLY.some(o => k === o || k.startsWith(o + ':'))
const ADDED = cs => `${cs} added to the roster — set flight and quals on the Quals page`
const R = cs => `${cs}’s row changed while it was open, so nothing was saved. Open it again.`
const EVE = '2026-07-15T23:40:00', PAST = '2026-07-16T00:00:05'

async function scn(id, opts, fn) {
  if (!want(id)) return
  say('=== ' + id, JSON.stringify(opts))
  let w
  try { w = await world({ state: BASE, now: EVE, ...opts }); await fn(w) }
  catch (e) { say('  ERROR', String(e).split('\n')[0]); row(id, opts.phone ? 'p' : 'd', 'NOT EXERCISED', 'script stopped: ' + String(e).split('\n')[0]); if (w) await shot(w, id.replace(/:/g, '-') + '-error').catch(() => {}) }
  finally { if (w) { if (w.errs.length) say('  errs', w.errs); w.errsSeen = w.errs.slice(); L.results.push({ id, errs: w.errs }); await close(w) } }
}
const P = (w, id, n) => `${id.replace(/:/g, '-')}-${n}`
async function toUsers(w, user = 'ad', num = null) { await signIn(w, user); if (num) await pick(w, num); await adminCat(w, 'Users') }
const drawnTxt = async w => { const d = await noteDrawn(w); return d ? `${d.text} [op ${d.opacity}, inside ${d.inside}]` : '(no note element)' }

/* ---- F-S10 / A-S15 (Saber, 142): untouched date, callsign typed, plain midnight; then Add ---- */
for (const phone of [false, true]) await scn('F-S10', { phone }, async w => {
  const id = 'F-S10', dev = w.P
  await toUsers(w)
  if ((await whereIs(w, 'Bandit')).length) throw new Error('premise: Bandit already exists')
  await openAdd(w)
  await fillPerson(w, { cs: 'Bandit' })
  const f0 = await form(w); const m = await noteMark(w)
  const p0 = await shot(w, P(w, id, 'before'))
  await clockTo(w, PAST, { focus: false })
  const f1 = await form(w); const s1 = await saidSince(w, m)
  const p1 = await shot(w, P(w, id, 'after-midnight'))
  await w.page.evaluate(() => window.dispatchEvent(new Event('focus'))); await sleep(6000)
  const s2 = await saidSince(w, m)
  const ok1 = f1.open && f1.cs === 'Bandit' && f1.seat === f0.seat && f1.cat === f0.cat && f1.postIn === '2026-07-16' && /Thu 16 Jul 26/.test(f1.postInText) && !s2.length
  row(id + ' (midnight)', dev, ok1 ? 'PASS' : 'FAIL', `before: ${f0.postInText} cs=${f0.cs}; after: open=${f1.open} cs=${f1.cs} seat=${f1.seat} cat=${f1.cat} box=${f1.postInText} (${f1.postIn}); said across midnight+focus+6s: ${JSON.stringify(s2)}`, [p0, p1])
  const m2 = await noteMark(w)
  const [pa, pb] = await pressPic(w, '#accAdd', P(w, id, 'add'))
  const said = await saidSince(w, m2); const where = await whereIs(w, 'Bandit'); const f2 = await form(w)
  const ok2 = said.length === 1 && said[0] === ADDED('Bandit') && where.length === 1 && where[0].unit === 'u142' && where[0].from === '2026-07-16' && f2.open && f2.cs === '' && f2.postIn === '2026-07-16'
  row(id + ' (Add) / A-S15 Saber 142', dev, ok2 ? 'PASS' : 'FAIL', `said ${JSON.stringify(said)}; saved ${JSON.stringify(where)}; form after: open=${f2.open} cs='${f2.cs}' box=${f2.postInText}`, [pa, pb])
  await sleep(4500)
  const onList = (await roster(w)).some(r => r.name === 'Bandit')
  await go(w, 'quals'); await sleep(800)
  const qrow = await L.drawnWord(w, 'Bandit')
  const pq = await shot(w, P(w, id, 'quals'))
  row('A-S15 Saber 142 (Users, Quals)', dev, onList && qrow >= 1 ? 'PASS' : 'FAIL', `on Users list: ${onList}; Quals rows naming Bandit: ${qrow}`, [pq])
})

/* ---- F-S10b: seat only, plain midnight: kept, box follows the day, nothing said ---- */
for (const phone of [false, true]) await scn('F-S10b', { phone }, async w => {
  const id = 'F-S10b'
  await toUsers(w); await openAdd(w); await setSeat(w, /^WSO/i)
  const f0 = await form(w); const m = await noteMark(w)
  await clockTo(w, PAST); await sleep(5000)
  const f1 = await form(w); const s = await saidSince(w, m)
  const p = await shot(w, P(w, id, 'after-midnight'))
  row(id, w.P, f1.open && f1.seat === f0.seat && f1.cs === '' && f1.postIn === '2026-07-16' && !s.length ? 'PASS' : 'FAIL', `seat before ${f0.seat} after ${f1.seat}; open ${f1.open}; box ${f1.postInText}; said ${JSON.stringify(s)}`, [p])
})

/* ---- A-S14: untouched form across a plain midnight, Saber and Hunter: stays open, box -> 16 Jul, nothing said; Cancel + reopen: 16 Jul ---- */
for (const phone of [false, true]) for (const user of ['ad', 'ad2']) await scn(`A-S14:${user}`, { phone }, async w => {
  const id = `A-S14-${user === 'ad' ? 'saber' : 'hunter'}`
  await toUsers(w, user); await openAdd(w)
  const f0 = await form(w); const m = await noteMark(w)
  const p0 = await shot(w, P(w, id, 'before'))
  await clockTo(w, PAST, { focus: false })
  const f1 = await form(w); const p1 = await shot(w, P(w, id, 'after-midnight'))
  await w.page.evaluate(() => window.dispatchEvent(new Event('focus'))); await sleep(5000)
  const s = await saidSince(w, m)
  await tap(w, '#accAddCancel', 500); const fc = await form(w)
  await openAdd(w); const f2 = await form(w); const p2 = await shot(w, P(w, id, 'reopened'))
  const ok = f1.open && f1.postIn === '2026-07-16' && !s.length && !fc.open && fc.opener && f2.open && f2.postIn === '2026-07-16' && f2.cs === '' && f2.seat === '' && f2.cat === ''
  row(`A-S14 (${L.CS[user]})`, w.P, ok ? 'PASS' : 'FAIL', `before ${f0.postInText}; after midnight open=${f1.open} ${f1.postInText}; said ${JSON.stringify(s)}; Cancel: closed=${!fc.open} opener=${fc.opener}; reopened ${f2.postInText} cs='${f2.cs}' seat='${f2.seat}' cat='${f2.cat}'`, [p0, p1, p2])
})

/* ---- A-S15: Hunter 142; Saber on 149 (pick); Hunter on 149 (his Plan) ---- */
for (const [k, user, num, phone] of [['h142', 'ad2', null, false], ['h142', 'ad2', null, true], ['s149', 'ad', '149', false], ['h149', 'ad2', '149', false]]) await scn(`A-S15:${k}`, { phone }, async w => {
  const id = `A-S15-${k}`, unit = num ? 'u' + num : 'u142'
  await toUsers(w, user, num)
  const bar = await L.barSq(w)
  await openAdd(w); await fillPerson(w, { cs: 'Bandit' })
  await clockTo(w, PAST); await sleep(1000)
  const f1 = await form(w)
  const m = await noteMark(w)
  const [pa, pb] = await pressPic(w, '#accAdd', P(w, id, 'add'))
  const said = await saidSince(w, m); const where = await whereIs(w, 'Bandit')
  const ok = f1.open && f1.postIn === '2026-07-16' && said[0] === ADDED('Bandit') && where.length === 1 && where[0].unit === unit && where[0].from === '2026-07-16'
  row(`A-S15 (${L.CS[user]} on ${num || 142})`, w.P, ok ? 'PASS' : 'FAIL', `bar ${bar}; box after midnight ${f1.postInText}; said ${JSON.stringify(said)}; saved ${JSON.stringify(where)}`, [pa, pb])
})

/* ---- F-S11 / A-S16 / F-S11b: a picked day stays picked across midnight and is sent as picked ---- */
const PICKS = [['F-S11', '2026-07-15', [false, true], 'ad'], ['F-S11b', '2026-07-20', [false], 'ad'], ['A-S16-18', '2026-07-18', [false], 'ad'], ['A-S16-18to15', ['2026-07-18', '2026-07-15'], [false, true], 'ad'], ['A-S16-16', '2026-07-16', [false, true], 'ad'], ['A-S16-h18', '2026-07-18', [false], 'ad2'], ['A-S16-h16', '2026-07-16', [true], 'ad2']]
for (const [id, days, devs, user] of PICKS) for (const phone of devs) await scn(id, { phone }, async w => {
  await toUsers(w, user); await openAdd(w)
  const seq = [].concat(days); const pics = []
  for (let i = 0; i < seq.length; i++) await pickPostIn(w, seq[i], { pressPic: w.phone ? P(w, id, 'calpick' + i + '-tap') : null })
  if (w.phone) pics.push(P(w, id, 'calpick0-tap') + '-p.png')
  const want = seq[seq.length - 1]
  await fillPerson(w, { cs: 'Bandit' })
  const f0 = await form(w); pics.push(await shot(w, P(w, id, 'before')))
  const m = await noteMark(w)
  await clockTo(w, PAST); await sleep(1000)
  const f1 = await form(w); pics.push(await shot(w, P(w, id, 'after-midnight')))
  const s0 = await saidSince(w, m)
  const m2 = await noteMark(w)
  await tap(w, '#accAdd', 500)
  const said = await saidSince(w, m2); const where = await whereIs(w, 'Bandit')
  pics.push(await shot(w, P(w, id, 'added')))
  const ok = f0.postIn === want && f1.postIn === want && !s0.length && said[0] === ADDED('Bandit') && where.length === 1 && where[0].from === want
  row(`${id} (${L.CS[user]}, picked ${seq.join('→')})`, w.P, ok ? 'PASS' : 'FAIL', `box before ${f0.postInText} (${f0.postIn}); after midnight ${f1.postInText} (${f1.postIn}); said at midnight ${JSON.stringify(s0)}; Add said ${JSON.stringify(said)}; saved ${JSON.stringify(where)}`, pics)
})

/* ---- F-S12 / A-S18: the press in the gap (past midnight, before the app's wake), date untouched ---- */
async function gap(w) {
  await w.page.clock.pauseAt(T('2026-07-16T00:00:00.300'))
  await sleep(300)
  return w.page.evaluate(() => new Date().toString().slice(0, 24) + ' +' + (Date.now() % 1000) + 'ms')
}
for (const phone of [false, true]) await scn('F-S12', { phone }, async w => {
  const id = 'F-S12'
  await toUsers(w); await openAdd(w); await fillPerson(w, { cs: 'Bandit' })
  const m = await noteMark(w)
  const clk = await gap(w)
  const fg = await form(w)
  const pg = await shot(w, P(w, id, 'gap-before-press'))
  const [pa, pb] = await pressPic(w, '#accAdd', P(w, id, 'press'), 200)
  const said = await saidSince(w, m); const dr = await drawnTxt(w); const fa = await form(w); const where = await whereIs(w, 'Bandit')
  const reached = fg.postIn === '2026-07-15'
  await w.page.clock.resume(); await sleep(2500)
  await w.page.evaluate(() => window.dispatchEvent(new Event('focus'))); await sleep(4000)
  const said2 = await saidSince(w, m)
  if (!reached) row('F-S12 / A-S18 (gap, untouched)', w.P, 'NOT EXERCISED', `the box already read ${fg.postInText} at the press (clock ${clk}) - the pre-redraw branch was not reached`, [pg])
  else row('F-S12 / A-S18 (gap, untouched)', w.P, (said.length === 1 && said[0] === R('Bandit') && !fa.open && !where.length && said2.length === 1) ? 'PASS' : 'FAIL',
    `clock at press ${clk}; box at press ${fg.postInText}; said ${JSON.stringify(said)}; drawn ${dr}; form after open=${fa.open} opener=${fa.opener}; saved ${JSON.stringify(where)}; said after resume+focus ${JSON.stringify(said2)} - RECORD: R names "Bandit’s row" where no row exists (Fable M3), for his look`, [pg, pa, pb])
  /* lesson 16: open afresh, type the same again */
  await openAdd(w); const fr = await form(w)
  await fillPerson(w, { cs: 'Bandit' })
  const m3 = await noteMark(w); await tap(w, '#accAdd', 500)
  const s3 = await saidSince(w, m3); const wh = await whereIs(w, 'Bandit'); const pr = await shot(w, P(w, id, 'again-added'))
  row('F-S12 (after: open afresh, add again)', w.P, fr.open && fr.cs === '' && fr.postIn === '2026-07-16' && s3[0] === ADDED('Bandit') && wh.length === 1 && wh[0].from === '2026-07-16' ? 'PASS' : 'FAIL', `reopened: cs='${fr.cs}' box ${fr.postInText}; Add said ${JSON.stringify(s3)}; saved ${JSON.stringify(wh)}`, [pr])
})
/* F-S12b: the gap, no callsign (seat only) */
await scn('F-S12b', { phone: false }, async w => {
  const id = 'F-S12b'
  await toUsers(w); await openAdd(w); await setSeat(w, /^Pilot/i); await L.setCat(w, 'C')
  const m = await noteMark(w); const clk = await gap(w); const fg = await form(w)
  await tap(w, '#accAdd', 300)
  const said = await saidSince(w, m); const fa = await form(w); const pp = await shot(w, P(w, id, 'press'))
  const where = await whereIs(w, '')
  await w.page.clock.resume(); await sleep(2500)
  const fb = await form(w)
  row('F-S12b (gap, no callsign)', 'd', fg.postIn === '2026-07-15' ? (said.length >= 1 && fa.open && fa.seat === fg.seat ? 'PASS' : 'FAIL') : 'NOT EXERCISED', `clock ${clk}; box at press ${fg.postInText}; said ${JSON.stringify(said)}; form after open=${fa.open} seat=${fa.seat} cat=${fa.cat}; after resume box ${fb.postInText}`, [pp])
  await typeCs(w, 'Bandit'); const m2 = await noteMark(w); await tap(w, '#accAdd', 500)
  const s2 = await saidSince(w, m2); const wh = await whereIs(w, 'Bandit'); const p2 = await shot(w, P(w, id, 'then-added'))
  row('F-S12b (then Bandit typed, Add)', 'd', s2[0] === ADDED('Bandit') && wh.length === 1 && wh[0].from === '2026-07-16' ? 'PASS' : 'FAIL', `said ${JSON.stringify(s2)}; saved ${JSON.stringify(wh)}`, [p2])
})
/* F-S12c / A-S18 picked: the gap with the shown day picked: adds, no R, sent as picked */
for (const phone of [false, true]) await scn('F-S12c', { phone }, async w => {
  const id = 'F-S12c'
  await toUsers(w); await openAdd(w); await pickPostIn(w, '2026-07-15'); await fillPerson(w, { cs: 'Bandit' })
  const m = await noteMark(w); const clk = await gap(w); const fg = await form(w)
  const [pa, pb] = await pressPic(w, '#accAdd', P(w, id, 'press'), 300)
  const said = await saidSince(w, m); const where = await whereIs(w, 'Bandit')
  await w.page.clock.resume(); await sleep(2000)
  row('F-S12c / A-S18 (gap, day picked)', w.P, said.length === 1 && said[0] === ADDED('Bandit') && where.length === 1 && where[0].from === '2026-07-15' ? 'PASS' : 'FAIL', `clock ${clk}; box ${fg.postInText}; said ${JSON.stringify(said)}; saved ${JSON.stringify(where)}`, [pa, pb])
})

/* ---- A-S17: month and year ends ---- */
for (const [k, eve, past, nextIso, nextTxt, phones] of [['jul', '2026-07-31T23:40:00', '2026-08-01T00:00:05', '2026-08-01', /Sat 1 Aug 26/, [false]], ['dec', '2026-12-31T23:40:00', '2027-01-01T00:00:05', '2027-01-01', /Fri 1 Jan 27/, [false, true]]]) for (const phone of phones) await scn(`A-S17:${k}`, { phone, now: eve }, async w => {
  const id = `A-S17-${k}`, today = eve.slice(0, 10)
  await toUsers(w); await openAdd(w)
  const f0 = await form(w)
  await clockTo(w, past); await sleep(1000)
  const f1 = await form(w); const p1 = await shot(w, P(w, id, 'untouched-after'))
  await tap(w, '#accAddCancel', 400); await openAdd(w)
  await tap(w, '#accAddPostIn', 600)
  const head = await w.page.evaluate(() => { const c = document.querySelector('[data-testid="dcal"]'); const t = document.querySelector('[data-testid="dcal-title"]'); return { month: c?.getAttribute('data-month'), title: t?.textContent.trim() } })
  const pc = await shot(w, P(w, id, 'reopened-cal'))
  await w.page.keyboard.press('Escape'); await sleep(400)
  row(`A-S17 untouched (${k})`, w.P, f0.postIn === today && f1.postIn === nextIso && nextTxt.test(f1.postInText) && head.month === nextIso.slice(0, 7) ? 'PASS' : 'FAIL', `before ${f0.postInText}; after ${f1.postInText}; reopened calendar on ${JSON.stringify(head)}`, [p1, pc])
})
for (const [k, eve, past, pickIso] of [['jul', '2026-07-31T23:40:00', '2026-08-01T00:00:05', '2026-07-31'], ['dec', '2026-12-31T23:40:00', '2027-01-01T00:00:05', '2026-12-31']]) await scn(`A-S17:${k}-picked`, { now: eve }, async w => {
  const id = `A-S17-${k}-picked`
  await toUsers(w); await openAdd(w); await pickPostIn(w, pickIso)
  await clockTo(w, past); await sleep(800)
  const f1 = await form(w); const p = await shot(w, P(w, id, 'after'))
  row(`A-S17 picked (${k})`, 'd', f1.postIn === pickIso ? 'PASS' : 'FAIL', `picked ${pickIso}; after midnight ${f1.postInText} (${f1.postIn})`, [p])
})

/* ---- A-S23: plain midnight while Users is hidden ---- */
const HID = [['untouched', null, 'Squadrons', false, 'ad'], ['callsign', 'cs', 'Squadrons', false, 'ad'], ['seat', 'seat', 'Data', false, 'ad'], ['picked', 'pick', 'Squadron config', false, 'ad'], ['callsign-cats', 'cs', 'cats', true, 'ad'], ['callsign-quals', 'cs', 'quals', false, 'ad'], ['callsign-quals', 'cs', 'quals', true, 'ad'], ['h-callsign', 'cs', 'Squadron config', false, 'ad2']]
for (const [k, what, hideBy, phone, user] of HID) await scn(`A-S23:${k}`, { phone }, async w => {
  const id = `A-S23-${k}`
  await toUsers(w, user); await openAdd(w)
  if (what === 'cs') await typeCs(w, 'Bandit')
  if (what === 'seat') await setSeat(w, /^WSO/i)
  if (what === 'pick') await pickPostIn(w, '2026-07-18')
  const f0 = await form(w)
  if (hideBy === 'cats') await tap(w, '.adm-back', 600)
  else if (hideBy === 'quals') await go(w, 'quals')
  else await adminCat(w, hideBy)
  const ph = await shot(w, P(w, id, 'hidden'))
  const m = await noteMark(w)
  await clockTo(w, PAST); await sleep(2500)
  const s = await saidSince(w, m); const ph2 = await shot(w, P(w, id, 'hidden-after'))
  if (hideBy === 'quals') await tap(w, '#qAddToggle', 900)
  else await adminCat(w, 'Users')
  await sleep(200)
  const f1 = await form(w); const pr = await shot(w, P(w, id, 'returned'))
  const wantDay = what === 'pick' ? '2026-07-18' : '2026-07-16'
  const ok = f1.open && f1.cs === f0.cs && f1.seat === f0.seat && f1.postIn === wantDay && !s.length
  row(`A-S23 (${L.CS[user]}, ${k}, hidden by ${hideBy})`, w.P, ok ? 'PASS' : 'FAIL', `before: cs='${f0.cs}' seat='${f0.seat}' box ${f0.postInText}; said while hidden ${JSON.stringify(s)}; returned: open=${f1.open} cs='${f1.cs}' seat='${f1.seat}' box ${f1.postInText}`, [ph, ph2, pr])
})

dump('c-date-results.json')
await closeAll()
say('c-date done')
