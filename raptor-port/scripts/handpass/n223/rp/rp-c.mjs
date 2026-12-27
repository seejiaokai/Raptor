// rp-c - re-walk item 2 (fault C): U10 step 4 as Kestrel on 149's page. Search "Ran", open Ranger's short row under
// 142, pick None (no Save); replace "Ran" by "Osp" (three back-spaces, then typed). EXPECTED: "▾ 142" stays drawn open
// with Ranger's row open and None picked (decision 3). Then press "▾ 142": the row closes as Cancel, no note; clear the
// search by its ✕: Ranger still reads View. A picture after each press (the tap picture and the settled one).
import { resolve } from 'node:path'
import { world, signIn, users, tap, sleep, say, FACT, usersRead, openRow, close, closeAll, TMP, press, shot, rowSel, lineBtn, foldSel, foldUnit, PID, boxOf, noteNow } from './rp-lib.mjs'
say('rp-c v1')
const WORLD = resolve(TMP, 'world.json')
const fr = r => r.folds.map(f => f.words + ':' + (f.open ? 'OPEN' : 'closed') + ':' + f.rows.map(x => x.name + (x.open ? '(ROW OPEN)' : '')).join('/'))
const row = async w => { const r = await openRow(w); return r ? { pid: r.pid, inFold: r.inFold, fold: r.fold, unsaved: r.unsaved, lines: r.lines.map(l => l.sq + ':' + (l.btns.find(b => b.pressed === 'true')?.v)) } : null }
const drawn = (w, sel) => w.page.evaluate(sel => { const e = document.querySelector(sel); if (!e) return 'not in page'; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 ? { y: Math.round(r.top), h: Math.round(r.height) } : 'in page, not drawn' }, sel)
/* bring the fold's heading (and below it) into sight, then a cropped picture of the fold area */
async function foldPic(w, unit, name) {
  await w.page.evaluate(sel => document.querySelector(sel)?.scrollIntoView({ block: 'start' }), `#page-admin [data-fold="${unit}"]`)
  await w.page.evaluate(() => window.scrollBy(0, -120)); await sleep(300)
  return shot(w, name)
}
const w = await world({ state: WORLD })
try {
  await signIn(w, 'ad9'); await users(w)
  const u142 = await foldUnit(w, 142)
  FACT('C.0', fr(await usersRead(w)))
  await press(w, '#accFind', 'C-0-search-tap')
  await w.page.keyboard.type('Ran', { delay: 60 }); await sleep(700)
  await shot(w, 'C-1-typed-Ran')
  FACT('C.1', { find: await w.page.inputValue('#accFind'), folds: fr(await usersRead(w)) })
  await press(w, rowSel(PID.us, u142), 'C-2-open-ranger')
  FACT('C.2', await row(w))
  await press(w, lineBtn(149, 'none'), 'C-3-pick-none')
  FACT('C.3', await row(w))
  /* "Osp" in place of "Ran" */
  await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
  await press(w, '#accFind', 'C-4a-search-tap-again')
  await w.page.keyboard.press('End')
  for (let i = 0; i < 3; i++) { await w.page.keyboard.press('Backspace'); await sleep(120) }
  await w.page.keyboard.type('Osp', { delay: 60 }); await sleep(800)
  const r4 = await usersRead(w)
  await shot(w, 'C-4b-typed-Osp-top')
  FACT('C.4', { find: r4.find, people: r4.people.map(p => p.name), folds: fr(r4), row: await row(w), rangerRow: await drawn(w, `#page-admin [data-testid="acc-folds"] .acc-row[data-person="${PID.us}"]`), heading: await drawn(w, `#page-admin [data-fold="${u142}"]`), note: await noteNow(w), noMatch: r4.noMatch, docH: await w.page.evaluate(() => document.documentElement.scrollHeight) })
  await foldPic(w, u142, 'C-4c-typed-Osp-fold')
  /* press "▾ 142" over the open, changed row */
  await w.page.locator(foldSel(u142)).first().scrollIntoViewIfNeeded(); await sleep(200)
  await press(w, foldSel(u142), 'C-5-press-142')
  const r5 = await usersRead(w)
  FACT('C.5', { find: r5.find, folds: fr(r5), row: await row(w), note: await noteNow(w), anyEdit: await w.page.evaluate(() => document.querySelectorAll('#page-admin .acc-edit').length) })
  await sleep(1500); FACT('C.5later', { note: await noteNow(w), folds: fr(await usersRead(w)) })
  /* clear the search by its ✕ */
  await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
  const fb = await boxOf(w, '#accFind')
  await w.page.touchscreen.tap(fb.x + fb.w - 10, fb.y + fb.h / 2); await sleep(40); await shot(w, 'C-6-clear-x-tap'); await sleep(800); await shot(w, 'C-6-clear-x')
  const r6 = await usersRead(w)
  FACT('C.6', { find: r6.find, folds: fr(r6), row: await row(w), note: await noteNow(w) })
  await foldPic(w, u142, 'C-6b-after-clear-fold')
  /* Ranger reads View: his summary, then his row opened */
  if (!(await usersRead(w)).folds.find(f => f.unit === u142)?.open) await press(w, foldSel(u142), 'C-7a-open-142')
  const r7 = await usersRead(w)
  FACT('C.7sum', r7.folds.find(f => f.unit === u142)?.rows.find(x => x.pid === PID.us))
  await w.page.evaluate(sel => document.querySelector(sel)?.scrollIntoView({ block: 'center' }), `#page-admin [data-testid="acc-folds"] .acc-row[data-person="${PID.us}"]`); await sleep(300)
  await shot(w, 'C-7b-ranger-summary')
  await press(w, rowSel(PID.us, u142), 'C-7c-ranger-reopen')
  FACT('C.7', await row(w))
  await press(w, '#accEdCancel', 'C-7d-cancel')
  FACT('C.end', { row: await row(w), note: await noteNow(w) })
} finally { say('errs', JSON.stringify(w.errs)); await close(w); await closeAll() }
