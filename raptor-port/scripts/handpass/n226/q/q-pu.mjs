// q-pu - PU-P, the plain-user round on the phone (walker Q, U4's walk, chat 226). Kestrel on 149's Admin -> Users.
// node scripts/handpass/n226/q/q-pu.mjs (from raptor-port/; served build on :4749; world from q-world.mjs)
import { resolve } from 'node:path'
import { world, signIn, users, tap, sleep, say, FACT, usersRead, openRow, close, closeAll, TMP, press, pressAt, shot, rowSel, foldSel, foldUnit, boxOf, order, scrollInfo, toTop, toFoot, findVal, pidOf, noteNow, pickDate, TAPMS } from './q-lib.mjs'
say('q-pu v1')
const w = await world({ state: resolve(TMP, 'world.json') })
const pics = []
const P = async (t, n, s = 800) => { const r = await press(w, t, n, s); pics.push(...r); return r }
const S = async n => { const f = await shot(w, n); pics.push(f); return f }
const O = async k => { const o = await order(w); FACT(k, o); return o }
try {
  await signIn(w, 'ad9'); await users(w)
  FACT('bar', await w.page.evaluate(() => document.querySelector('.topbar .mark')?.textContent.trim()))
  const u142 = await foldUnit(w, 142), u150 = await foldUnit(w, 150)
  /* 1 */
  await O('PU1.order'); await S('PU-1a-top'); await toFoot(w); await S('PU-1b-foot'); FACT('PU1.scroll', await scrollInfo(w))
  /* 2: the People heading, at its words and where an arrow would stand (its left edge) */
  await toTop(w)
  const hd = await boxOf(w, '#page-admin .od-head .adm-sub'); FACT('PU2.head', hd)
  await w.page.touchscreen.tap(hd.x + 3, hd.y + hd.h / 2); await sleep(30); await S('PU-2a-head-left-tap'); await sleep(700); await S('PU-2a-head-left')
  await O('PU2.afterLeft')
  await w.page.touchscreen.tap(hd.x + hd.w / 2, hd.y + hd.h / 2); await sleep(30); await S('PU-2b-head-mid-tap'); await sleep(700)
  await O('PU2.afterMid')
  /* 3 */
  await P(foldSel(u142), 'PU-3a-142-open'); FACT('PU3.142open', (await usersRead(w)).folds.map(f => f.words + ':' + f.open + ':' + f.rows.length))
  FACT('PU3.142firstRow', await w.page.evaluate(s => { const b = document.querySelector(s); const r = b.parentElement.querySelector('.acc-row')?.getBoundingClientRect(); return r ? { top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight } : null }, foldSel(u142)))
  await P(foldSel(u142), 'PU-3b-142-close'); FACT('PU3.142closed', (await usersRead(w)).folds.map(f => f.words + ':' + f.open))
  await P(foldSel(u150), 'PU-3c-150-open'); FACT('PU3.150open', (await usersRead(w)).folds.map(f => f.words + ':' + f.open + ':' + f.rows.map(r => r.name).join('/')))
  await P(foldSel(u150), 'PU-3d-150-close'); FACT('PU3.150closed', (await usersRead(w)).folds.map(f => f.words + ':' + f.open))
  /* 4: Filter by its button, by a press outside, by Escape */
  await toTop(w)
  await P('#accFilter', 'PU-4a-filter-open'); FACT('PU4.openBtn', { panel: await boxOf(w, '#accFilterPanel'), exp: await w.page.getAttribute('#accFilter', 'aria-expanded') })
  await P('#accFilter', 'PU-4b-filter-close-btn'); FACT('PU4.afterBtn', { panel: await boxOf(w, '#accFilterPanel'), focus: await w.page.evaluate(() => document.activeElement?.id) })
  await P('#accFilter', 'PU-4c-filter-open2')
  const pb = await boxOf(w, '#accFilterPanel'); const outY = Math.min(840, pb.y + pb.h + 40)
  await w.page.touchscreen.tap(20, outY); await sleep(30); await S('PU-4d-outside-tap'); await sleep(700); await S('PU-4d-outside')
  FACT('PU4.afterOutside', { tapAt: [20, outY], panel: await boxOf(w, '#accFilterPanel'), order: (await order(w)).slice(0, 4) })
  await P('#accFilter', 'PU-4e-filter-open3')
  await w.page.keyboard.press('Escape'); await sleep(500); await S('PU-4f-escape')
  FACT('PU4.afterEscape', { panel: await boxOf(w, '#accFilterPanel'), focus: await w.page.evaluate(() => document.activeElement?.id) })
  /* 5: Pilots ticked, the Showing line's Clear */
  await P('#accFilter', 'PU-5a-filter-open')
  await P('#accFilterPanel [data-ftick="seat:Pilots"]', 'PU-5b-tick-pilot')
  await w.page.touchscreen.tap(20, 840); await sleep(600)
  await toTop(w); await S('PU-5c-pilots')
  FACT('PU5.pilots', { btn: await w.page.textContent('#accFilter'), showing: (await usersRead(w)).showing, order: await order(w) })
  await P('#accShowingClear', 'PU-5d-clear')
  FACT('PU5.cleared', { btn: await w.page.textContent('#accFilter'), showing: (await usersRead(w)).showing })
  /* 6: Osprey */
  await toTop(w)
  await tap(w, '#accFind', 300); await w.page.keyboard.type('Osprey', { delay: 40 }); await sleep(600)
  await O('PU6.osprey'); await S('PU-6-osprey'); FACT('PU6.scroll', await scrollInfo(w))
  /* 7: the box's own clear mark */
  const fb = await boxOf(w, '#accFind'); FACT('PU7.box', fb)
  await w.page.touchscreen.tap(fb.x + fb.w - 12, fb.y + fb.h / 2); await sleep(30); await S('PU-7a-x-tap'); await sleep(700); await S('PU-7a-x')
  FACT('PU7.afterX', { find: await findVal(w) })
  if (await findVal(w)) {
    /* WebKit's own clear mark: try the box's right inner edge once more, then delete the letters */
    await tap(w, '#accFind', 200); await w.page.keyboard.press('End'); for (let i = 0; i < 6; i++) await w.page.keyboard.press('Backspace'); await sleep(600)
    FACT('PU7.byDelete', { find: await findVal(w) })
  }
  await O('PU7.order'); await S('PU-7b-whole')
  /* 8: Osprey's row, Cancel; Kestrel's own row */
  const osp = await pidOf(w, 'Osprey'), kes = await pidOf(w, 'Kestrel')
  await P(rowSel(osp), 'PU-8a-osprey-open'); FACT('PU8.open', await openRow(w))
  await P('#accEdCancel', 'PU-8b-cancel'); FACT('PU8.closed', await openRow(w))
  FACT('PU8.own', await w.page.evaluate(pid => { const r = document.querySelector(`[data-testid="acc-groups"] .acc-row[data-person="${pid}"]`); const b = r?.querySelector('.acc-tap'); return { text: r?.textContent.replace(/\s+/g, ' ').trim(), disabled: b?.disabled, title: b?.title || b?.getAttribute('aria-label') } }, kes))
  pics.push(...await pressAt(w, rowSel(kes), 'PU-8c-own-row')); FACT('PU8.ownAfter', await openRow(w))
  /* 9: + Add a person, Cancel */
  await toTop(w)
  await P('#accAddOpen', 'PU-9a-add-open'); FACT('PU9.open', { order: (await order(w)).slice(0, 3), opener: await boxOf(w, '#accAddOpen'), form: await boxOf(w, '#accAddBlock'), focus: await w.page.evaluate(() => document.activeElement?.id) })
  await P('#accAddCancel', 'PU-9b-add-cancel'); FACT('PU9.closed', { opener: await boxOf(w, '#accAddOpen'), form: await boxOf(w, '#accAddBlock') })
  /* 10: archive Merlin */
  const mer = await pidOf(w, 'Merlin')
  await P(rowSel(mer), 'PU-10a-merlin-open')
  await P('#accEdArchive', 'PU-10b-archive', 1000); FACT('PU10.note', await noteNow(w))
  await O('PU10.order'); await toFoot(w); await S('PU-10c-foot')
  await P('#accArchToggle', 'PU-10d-arch-open'); FACT('PU10.archOpen', (await usersRead(w)).arch)
  await P(`#accArchList .acc-row[data-person="${mer}"] .acc-tap`, 'PU-10e-merlin-arch-open'); FACT('PU10.archRow', await openRow(w))
  await P(`#accArchList .acc-row[data-person="${mer}"] .acc-tap`, 'PU-10f-merlin-arch-close'); FACT('PU10.archRowClosed', await openRow(w))
  await P('#accArchToggle', 'PU-10g-arch-fold'); FACT('PU10.archFolded', (await usersRead(w)).arch)
  /* 11: restore Merlin with a Post in date */
  await P('#accArchToggle', 'PU-11a-arch-open')
  await P(`#accArchList .acc-row[data-person="${mer}"] .acc-tap`, 'PU-11b-merlin-open')
  FACT('PU11.date', await pickDate(w, '#accArPostIn', '2026-12-01', 'PU-11c-calendar'))
  await S('PU-11d-date-picked')
  await P('#accArRestore', 'PU-11e-restore', 1000); FACT('PU11.note', await noteNow(w))
  await O('PU11.order'); await toFoot(w); await S('PU-11f-foot'); FACT('PU11.scroll', await scrollInfo(w))
} finally { say('errs', JSON.stringify(w.errs)); FACT('tapms', TAPMS); FACT('pics', pics.length); await close(w); await closeAll() }
