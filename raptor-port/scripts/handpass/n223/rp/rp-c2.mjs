// rp-c2 - re-walk item 2, the second road (extra): as rp-c to "Osp" (Kestrel, 149's page, Ranger's short row under 142
// changed to None), then clear the search by its ✕ WITHOUT pressing the heading. Does his row come back open with None?
import { resolve } from 'node:path'
import { world, signIn, users, sleep, say, FACT, usersRead, openRow, close, closeAll, TMP, press, shot, rowSel, lineBtn, foldUnit, PID, boxOf, noteNow } from './rp-lib.mjs'
say('rp-c2 v1')
const WORLD = resolve(TMP, 'world.json')
const fr = r => r.folds.map(f => f.words + ':' + (f.open ? 'OPEN' : 'closed') + ':' + f.rows.map(x => x.name + (x.open ? '(ROW OPEN)' : '')).join('/'))
const row = async w => { const r = await openRow(w); return r ? { pid: r.pid, inFold: r.inFold, fold: r.fold, unsaved: r.unsaved, lines: r.lines.map(l => l.sq + ':' + (l.btns.find(b => b.pressed === 'true')?.v)) } : null }
const w = await world({ state: WORLD })
try {
  await signIn(w, 'ad9'); await users(w)
  const u142 = await foldUnit(w, 142)
  await press(w, '#accFind', 'C2-0-search-tap')
  await w.page.keyboard.type('Ran', { delay: 60 }); await sleep(700)
  await press(w, rowSel(PID.us, u142), 'C2-1-open-ranger')
  await press(w, lineBtn(149, 'none'), 'C2-2-pick-none')
  await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
  await press(w, '#accFind', 'C2-3a-search-tap-again')
  await w.page.keyboard.press('End')
  for (let i = 0; i < 3; i++) { await w.page.keyboard.press('Backspace'); await sleep(120) }
  await w.page.keyboard.type('Osp', { delay: 60 }); await sleep(800)
  await shot(w, 'C2-3b-typed-Osp')
  FACT('C2.3', { folds: fr(await usersRead(w)), row: await row(w) })
  const fb = await boxOf(w, '#accFind')
  await w.page.touchscreen.tap(fb.x + fb.w - 10, fb.y + fb.h / 2); await sleep(40); await shot(w, 'C2-4-clear-x-tap'); await sleep(800); await shot(w, 'C2-4-clear-x')
  const r4 = await usersRead(w)
  const eb = await boxOf(w, '#page-admin .acc-edit')
  FACT('C2.4', { find: r4.find, folds: fr(r4), row: await row(w), note: await noteNow(w), rowY: eb?.y, scrollY: await w.page.evaluate(() => Math.round(scrollY)) })
  if (eb) { await w.page.evaluate(() => document.querySelector('#page-admin .acc-edit')?.closest('.acc-row')?.scrollIntoView({ block: 'center' })); await sleep(300); await shot(w, 'C2-5-row-after-clear') }
  if (await openRow(w)) { await press(w, '#accEdCancel', 'C2-6-cancel'); FACT('C2.6', { row: await row(w), note: await noteNow(w), sum: (await usersRead(w)).folds.find(f => f.unit === u142)?.rows.find(x => x.pid === PID.us)?.sub }) }
} finally { say('errs', JSON.stringify(w.errs)); await close(w); await closeAll() }
