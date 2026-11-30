// rp-d - re-walk item 3 (fault D): the Filter's CAT choices hold the page's own archived men, never another squadron's.
// No live man of 142, 149 or 150 holds CAT FI (rp-explore2). Kestrel on 149's page adds "Finch" (Pilot, CAT FI, no
// sign-in) through "+ Add a person", archives him from his whole row; the Filter offers FI; ticked, the Archived fold
// shows him. Saber on 142's page and on 150's page: FI not offered.
import { resolve } from 'node:path'
import { world, signIn, signOut, users, tap, sleep, say, FACT, usersRead, openRow, close, closeAll, TMP, press, shot, rowSel, pick, noteNow, pidOf, boxOf } from './rp-lib.mjs'
say('rp-d v1')
const WORLD = resolve(TMP, 'world.json')
const catChips = w => w.page.evaluate(() => [...document.querySelectorAll('[data-ftick^="cat:"]')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.dataset.ftick.slice(4) + (b.getAttribute('aria-pressed') === 'true' ? '(ticked)' : '')))
const panelPic = async (w, name) => { const b = await boxOf(w, '#accFilterPanel'); return shot(w, name, b ? { x: 0, y: Math.max(0, b.y - 60), w: 402, h: b.h + 70 } : null) }
const w = await world({ state: WORLD })
try {
  await signIn(w, 'ad9'); await users(w)
  await press(w, '#accFilter', 'D-0a-filter-before')
  FACT('D.0.cats149', await catChips(w))
  await panelPic(w, 'D-0b-filter-before-panel')
  await press(w, '#accFilter', 'D-0c-filter-close')
  /* + Add a person: Finch, Pilot, CAT FI, no sign-in */
  await press(w, '#accAddOpen', 'D-1a-add-open')
  await w.page.fill('#accAddCs', 'Finch'); await w.page.fill('#accAddIni', 'FN')
  await w.page.selectOption('#accAddSeat', 'FCP'); await sleep(300)
  await w.page.selectOption('#accAddCat', 'FI'); await sleep(300)
  FACT('D.1.form', await w.page.evaluate(() => ({ cs: document.querySelector('#accAddCs').value, seat: document.querySelector('#accAddSeat').value, cat: document.querySelector('#accAddCat').value, name: document.querySelector('#accAddName').value })))
  await shot(w, 'D-1b-form-filled')
  await press(w, '#accAdd', 'D-1c-added', 1000)
  const finch = await pidOf(w, 'Finch')
  FACT('D.1.added', { note: await noteNow(w), finch, row: (await usersRead(w)).people.find(p => p.pid === finch) })
  if (!finch) throw new Error('Finch not added')
  await press(w, '#accFilter', 'D-2a-filter-live')
  FACT('D.2.catsWithLiveFinch', await catChips(w))
  await press(w, '#accFilter', 'D-2b-filter-close')
  /* archive him from his whole row */
  await press(w, rowSel(finch, 'people'), 'D-3a-finch-open')
  FACT('D.3.row', (await openRow(w))?.btns)
  await press(w, '#accEdArchive', 'D-3b-archive', 1000)
  const r3 = await usersRead(w)
  FACT('D.3.after', { note: await noteNow(w), onPeople: !!r3.people.find(p => p.pid === finch), arch: r3.arch, row: await openRow(w) })
  /* the Filter now: FI offered for the archived man alone */
  await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
  await press(w, '#accFilter', 'D-4a-filter-archived')
  const c4 = await catChips(w); FACT('D.4.cats149', c4)
  await panelPic(w, 'D-4b-filter-archived-panel')
  if (c4.includes('FI')) {
    await press(w, '[data-ftick="cat:FI"]', 'D-5a-tick-FI')
    FACT('D.5.chips', await catChips(w))
    await press(w, '#accFilter', 'D-5b-filter-close')
    let r5 = await usersRead(w)
    FACT('D.5.list', { showing: r5.showing, people: r5.people.map(p => p.name), noMatch: r5.noMatch, folds: r5.folds.map(f => f.words + ':' + f.open + ':' + f.rows.map(x => x.name).join('/')), arch: r5.arch, btn: await w.page.evaluate(() => document.querySelector('#accFilter')?.textContent.trim()) })
    await shot(w, 'D-5c-filtered-top')
    if (r5.arch && !r5.arch.open) {
      await w.page.locator('#accArchToggle').scrollIntoViewIfNeeded()
      await press(w, '#accArchToggle', 'D-6a-archived-open')
      r5 = await usersRead(w)
    }
    FACT('D.6.arch', r5.arch)
    await w.page.evaluate(() => document.querySelector('#accArchived')?.scrollIntoView({ block: 'center' })); await sleep(300)
    await shot(w, 'D-6b-archived-shows-finch')
    /* clear the tick (Filter → Clear all) */
    await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
    await press(w, '#accFilter', 'D-7a-filter-open'); await press(w, '#accFilterClear', 'D-7b-clear-all'); await tap(w, '#accFilter', 400)
    FACT('D.7', { btn: await w.page.evaluate(() => document.querySelector('#accFilter')?.textContent.trim()), people: (await usersRead(w)).people.length })
  }
  await signOut(w)
  /* Saber: 142's page and 150's page - FI not offered */
  await signIn(w, 'ad'); await users(w)
  await press(w, '#accFilter', 'D-8a-sab-142-filter')
  FACT('D.8.cats142', await catChips(w)); await panelPic(w, 'D-8b-sab-142-filter-panel')
  const r8 = await usersRead(w); FACT('D.8.arch142', r8.arch?.words)
  await tap(w, '#accFilter', 400)
  await pick(w, 150); await users(w)
  await press(w, '#accFilter', 'D-9a-sab-150-filter')
  FACT('D.9.cats150', await catChips(w)); await panelPic(w, 'D-9b-sab-150-filter-panel')
  await tap(w, '#accFilter', 400)
  /* Saber on 149's page: FI offered there (his archived man is 149's) */
  await pick(w, 149); await users(w)
  await press(w, '#accFilter', 'D-10-sab-149-filter')
  FACT('D.10.cats149sab', await catChips(w))
  await tap(w, '#accFilter', 400)
  await signOut(w)
} finally { say('errs', JSON.stringify(w.errs)); await close(w); await closeAll() }
