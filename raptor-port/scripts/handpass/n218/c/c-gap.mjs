// c-gap v1 - walker C: the press in the gap again (F-S12 desktop, F-S12b, F-S12c, A-S18). In c-date's first run
// Chromium's page.clock.pauseAt(00:00:00.300) found the box already redrawn (16 Jul); here the clock is paused at
// 23:59:59.500 and the browser's system time set to 00:00:00.300 with page.clock.setSystemTime, which fires no timer
// (the host's call 2: the browser's clock only, no app routine). Saved data is read AFTER the clock resumes, since the
// app's saving runs on its own timers (c-date read F-S12c's saved data with the clock still paused: saved [] - the
// script's read, not the app).
import { resolve } from 'node:path'
import * as L from './c-lib.mjs'
const { world, signIn, adminCat, openAdd, form, fillPerson, setSeat, setCat, typeCs, shot, say, sleep, tap, close, closeAll, noteDrawn, noteMark, saidSince, pickPostIn, row, dump, whereIs, pressPic, T } = L
say('c-gap v1')
const BASE = await L.baseWorld(resolve(L.ROOT, '.tmp/n218c/world.json'))
const ADDED = cs => `${cs} added to the roster — set flight and quals on the Quals page`
const R = cs => `${cs}’s row changed while it was open, so nothing was saved. Open it again.`
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const want = k => !ONLY.length || ONLY.includes(k)
async function gap(w) {
  await w.page.clock.pauseAt(T('2026-07-15T23:59:59.500')); await sleep(300)
  await w.page.clock.setSystemTime(T('2026-07-16T00:00:00.300')); await sleep(200)
  return w.page.evaluate(() => new Date().toString().slice(0, 24) + ' +' + (Date.now() % 1000) + 'ms')
}
async function resume(w) { await w.page.clock.resume(); await sleep(2500); await w.page.evaluate(() => window.dispatchEvent(new Event('focus'))); await sleep(3500) }
async function scn(id, phone, fn) {
  if (!want(id)) return
  say('=== ' + id, phone ? 'p' : 'd')
  const w = await world({ state: BASE, now: '2026-07-15T23:40:00', phone })
  try { await signIn(w, 'ad'); await adminCat(w, 'Users'); await openAdd(w); await fn(w) }
  catch (e) { say('  ERROR', String(e).split('\n')[0]); row(id, w.P, 'NOT EXERCISED', 'script stopped: ' + String(e).split('\n')[0].slice(0, 200)); await shot(w, `gap-${id}-error`).catch(() => {}) }
  finally { if (w.errs.length) say('  errs', w.errs); L.results.push({ id, dev: w.P, errs: w.errs }); await close(w) }
}
for (const phone of [false, true]) await scn('F-S12', phone, async w => {
  await fillPerson(w, { cs: 'Bandit' })
  const m = await noteMark(w); const clk = await gap(w); const fg = await form(w)
  const pg = await shot(w, 'gap-F-S12-at-press')
  if (fg.postIn !== '2026-07-15') { row('F-S12 / A-S18 (gap, untouched) - setSystemTime', w.P, 'NOT EXERCISED', `box already ${fg.postInText} at ${clk}`, [pg]); return }
  const [a, b] = await pressPic(w, '#accAdd', 'gap-F-S12-press', 250)
  const said = await saidSince(w, m); const d = await noteDrawn(w); const fa = await form(w)
  await resume(w)
  const said2 = await saidSince(w, m); const where = await whereIs(w, 'Bandit'); const fb = await form(w)
  row('F-S12 / A-S18 (gap, untouched) - setSystemTime', w.P, said.length === 1 && said[0] === R('Bandit') && !fa.open && !where.length && said2.length === 1 ? 'PASS' : 'FAIL', `clock ${clk}; box at press ${fg.postInText}; said ${JSON.stringify(said)}; drawn ${JSON.stringify(d)}; form closed ${!fa.open}, opener ${fa.opener}; after resume+focus said ${JSON.stringify(said2)}; saved ${JSON.stringify(where)}; form ${fb.open}`, [pg, a, b])
  await openAdd(w); const fr = await form(w); await fillPerson(w, { cs: 'Bandit' })
  const m3 = await noteMark(w); await tap(w, '#accAdd', 600); await sleep(1500)
  const s3 = await saidSince(w, m3); const wh = await whereIs(w, 'Bandit'); const pr = await shot(w, 'gap-F-S12-again')
  row('F-S12 (then open afresh, type the same, Add)', w.P, fr.cs === '' && fr.postIn === '2026-07-16' && s3[0] === ADDED('Bandit') && wh.length === 1 && wh[0].from === '2026-07-16' ? 'PASS' : 'FAIL', `reopened cs='${fr.cs}' box ${fr.postInText}; said ${JSON.stringify(s3)}; saved ${JSON.stringify(wh)}`, [pr])
})
await scn('F-S12b', false, async w => {
  await setSeat(w, /^Pilot/i); await setCat(w, 'C')
  const m = await noteMark(w); const clk = await gap(w); const fg = await form(w)
  if (fg.postIn !== '2026-07-15') { row('F-S12b (gap, no callsign) - setSystemTime', 'd', 'NOT EXERCISED', `box already ${fg.postInText} at ${clk}`); return }
  await tap(w, '#accAdd', 300)
  const said = await saidSince(w, m); const fa = await form(w); const p = await shot(w, 'gap-F-S12b-press')
  await resume(w); const fb = await form(w)
  row('F-S12b (gap, no callsign) - setSystemTime', 'd', said.length === 1 && said[0] === 'Type the callsign or name' && fa.open && fa.seat === fg.seat && fa.cat === fg.cat ? 'PASS' : 'FAIL', `clock ${clk}; box at press ${fg.postInText}; said ${JSON.stringify(said)}; form kept open=${fa.open} seat=${fa.seat} cat=${fa.cat}; after resume box ${fb.postInText}`, [p])
  await typeCs(w, 'Bandit'); const m2 = await noteMark(w); await tap(w, '#accAdd', 600); await sleep(1500)
  const s2 = await saidSince(w, m2); const wh = await whereIs(w, 'Bandit')
  row('F-S12b (then Bandit typed, Add: goes with 16 Jul)', 'd', s2[0] === ADDED('Bandit') && wh.length === 1 && wh[0].from === '2026-07-16' ? 'PASS' : 'FAIL', `said ${JSON.stringify(s2)}; saved ${JSON.stringify(wh)}`, [await shot(w, 'gap-F-S12b-then')])
})
for (const phone of [false, true]) await scn('F-S12c', phone, async w => {
  await pickPostIn(w, '2026-07-15'); await fillPerson(w, { cs: 'Bandit' })
  const m = await noteMark(w); const clk = await gap(w); const fg = await form(w)
  const [a, b] = await pressPic(w, '#accAdd', 'gap-F-S12c-press', 250)
  const said = await saidSince(w, m)
  await resume(w)
  const where = await whereIs(w, 'Bandit'); const said2 = await saidSince(w, m)
  row('F-S12c / A-S18 picked (gap, the shown day picked)', w.P, said.length === 1 && said[0] === ADDED('Bandit') && said2.length === 1 && where.length === 1 && where[0].from === '2026-07-15' ? 'PASS' : 'FAIL', `clock ${clk}; box ${fg.postInText}; said ${JSON.stringify(said)}; after resume said ${JSON.stringify(said2)}; saved ${JSON.stringify(where)}`, [a, b])
})
dump('c-gap-results.json'); await closeAll(); say('c-gap done')
