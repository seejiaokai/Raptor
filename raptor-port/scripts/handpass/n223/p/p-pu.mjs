// p-pu - PU-P, the plain-user round on the phone (Kestrel, then Hunter, on 149's Admin -> Users).
import { resolve } from 'node:path'
import { world, signIn, signOut, users, tap, sleep, say, FACT, usersRead, openRow, close, closeAll, TMP, press, shot, rowSel, lineBtn, noteNow, foldSel, foldUnit, pick, barSq, row, dump, inSight, PID, boxOf } from './p-lib.mjs'
say('p-pu v1')
const WORLD = resolve(TMP, 'world.json')
const w = await world({ state: WORLD })
const pics = []
const P = async (t, n, s = 800) => { const r = await press(w, t, n, s); pics.push(...r); return r }
const S = async n => { const f = await shot(w, n); pics.push(f); return f }
const vh = () => w.page.evaluate(() => ({ sy: Math.round(scrollY), sw: document.documentElement.scrollWidth, iw: innerWidth }))
try {
  await signIn(w, 'ad9'); await users(w)
  const u142 = await foldUnit(w, 142), u150 = await foldUnit(w, 150)
  FACT('units', { u142, u150 })
  /* 1. foot */
  await w.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(600)
  await S('PU-01-foot')
  /* 2. 142 open and closed */
  await P(foldSel(u142), 'PU-02a-142-open')
  let r = await usersRead(w); FACT('142open', { words: r.folds.map(f => f.words + ':' + f.open + ':' + f.rows.length), wide: r.wide })
  const sight = await inSight(w, foldSel(u142) + ' + .acc-list .acc-row')
  FACT('142.firstRowInSight', sight)
  await P(foldSel(u142), 'PU-02b-142-close')
  r = await usersRead(w); FACT('142closed', r.folds.map(f => f.words + ':' + f.open + ':' + f.rows.length))
  /* 3. 150 */
  await P(foldSel(u150), 'PU-03a-150-open')
  r = await usersRead(w); FACT('150open', r.folds.map(f => f.words + ':' + f.open + ':' + f.rows.length))
  await P(foldSel(u150), 'PU-03b-150-close')
  r = await usersRead(w); FACT('150closed', r.folds.map(f => f.words + ':' + f.open + ':' + f.rows.length))
  /* 4. Filter */
  await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(400)
  await P('#accFilter', 'PU-04a-filter-open')
  FACT('filterOpen', await boxOf(w, '#accFilterPanel'))
  await P('#accFilter', 'PU-04b-filter-close-btn')
  FACT('filterAfterBtn', await boxOf(w, '#accFilterPanel'))
  await P('#accFilter', 'PU-04c-filter-open2')
  const hd = await boxOf(w, '#page-admin .od-head .adm-sub')
  await w.page.touchscreen.tap(30, Math.min(800, (hd?.y ?? 600) + 4)); await sleep(40); await S('PU-04d-filter-close-outside-tap'); await sleep(700); await S('PU-04d-filter-close-outside')
  FACT('filterAfterOutside', await boxOf(w, '#accFilterPanel'))
  /* 5. search Ranger, clear by the search's own clear mark */
  await tap(w, '#accFind', 300); await w.page.keyboard.type('Ranger', { delay: 40 }); await sleep(600)
  r = await usersRead(w); FACT('searchRanger', { find: r.find, people: r.people.map(p => p.name), folds: r.folds.map(f => f.words + ':' + f.open + ':' + f.rows.map(x => x.name).join('/')) })
  await S('PU-05a-search-ranger')
  const fb = await boxOf(w, '#accFind')
  await w.page.touchscreen.tap(fb.x + fb.w - 10, fb.y + fb.h / 2); await sleep(40); await S('PU-05b-clear-x-tap'); await sleep(700); await S('PU-05b-clear-x')
  let find = await w.page.inputValue('#accFind')
  FACT('afterClearX', { find })
  if (find) { await w.page.fill('#accFind', ''); await sleep(500); FACT('clearedByDelete', true) }
  r = await usersRead(w); FACT('afterClear', r.folds.map(f => f.words + ':' + f.open))
  /* 6. Mako's short row under 150: View, Cancel; View, Save */
  const mako = (await usersRead(w)).folds
  await tap(w, foldSel(u150), 600)
  const makoPid = (await usersRead(w)).folds.find(f => f.unit === u150)?.rows[0]?.pid
  FACT('makoPid', makoPid)
  await P(rowSel(makoPid, u150), 'PU-06a-mako-open')
  FACT('makoRow', await openRow(w))
  await P(lineBtn(149, 'view'), 'PU-06b-pick-view')
  await P('#accEdCancel', 'PU-06c-cancel')
  FACT('afterCancel', { row: await openRow(w), folds: (await usersRead(w)).folds.map(f => f.words + ':' + f.open + ':' + f.rows.map(x => x.name + '/' + x.sub).join('|')) })
  await P(rowSel(makoPid, u150), 'PU-06d-mako-open2')
  FACT('reopen', await openRow(w))
  await P(lineBtn(149, 'view'), 'PU-06e-pick-view')
  await P('#accEdSave', 'PU-06f-save')
  FACT('afterSave', { note: await noteNow(w), row: await openRow(w), folds: (await usersRead(w)).folds.map(f => f.words + ':' + f.open + ':' + f.rows.map(x => x.name + '/' + x.sub).join('|')) })
  /* 7. Archived */
  const hasArch = await w.page.locator('#accArchToggle').count()
  FACT('archivedFold', hasArch)
  if (hasArch) { await P('#accArchToggle', 'PU-07a-arch-open'); await P('#accArchToggle', 'PU-07b-arch-close') }
  /* 8. + Add a person, Cancel */
  await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(400)
  await P('#accAddOpen', 'PU-08a-add-open')
  FACT('addOpen', await boxOf(w, '#accAddBlock'))
  await P('#accAddCancel', 'PU-08b-add-cancel')
  FACT('addClosed', { block: await boxOf(w, '#accAddBlock'), opener: await boxOf(w, '#accAddOpen') })
  FACT('scrollW', await vh())
  await signOut(w)
  /* Hunter: 9. Ranger's short row -> Edit on 142; 10. Cancel */
  await signIn(w, 'ad2'); await pick(w, 149); await users(w)
  await tap(w, foldSel(u142), 600)
  await P(rowSel(PID.us, u142), 'PU-09a-ranger-open')
  FACT('rangerRow', await openRow(w))
  const eo = await boxOf(w, '#accEdEditOn'); FACT('editOnBox', eo)
  await P('#accEdEditOn', 'PU-09b-edit-on', 1200)
  FACT('landed', { bar: await barSq(w), row: await openRow(w), ring: await w.page.evaluate(() => [...document.querySelectorAll('.acc-ring')].map(e => e.dataset.person)), sight: await inSight(w, '.acc-ring .acc-name') })
  await P('#accEdCancel', 'PU-10-cancel')
  FACT('afterCancel142', { row: await openRow(w), bar: await barSq(w), scroll: await vh() })
} finally { say('errs', JSON.stringify(w.errs)); FACT('pics', pics.length); await close(w); await closeAll() }
