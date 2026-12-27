// p-s3 v1 - walker P (n244, his iPhone: WebKit 402x874 x3, touch). P4 a squadron picked while Users is scrolled (F81,
// A25 phone; S5 - pictured on the first frame and at rest), P5 the phone's jumps after a search and another Admin page
// (F72), PU-P the plain-user round by taps (A1 / F96 phone parts) with P7's Users layers (A39 phone: Filter, an open row,
// the role explanation, the Add form - each closed by its own way). World `cards`. The flick's stand-in is the browser's
// own smooth scroll (WebKit takes no outside gesture). ONLY=pick,jumps,pu.
import { open, signIn, say, J, closeAll, done, sleep, tapAt, boxOf, row, dump, shot, vis, TT, lwOpen, pidOf, cellTap, sheetNow, users, adminCat, band, map, compact, jumps, jstr, lit, line, settle, scrollToY, scrollBy, toTop, toFoot, openRowInfo, rowSel, at, go, openBurger, recStart, recStop, recSum, typeFind, clearFind, mark, bringAndTap, noteNow } from './p-lib.mjs'
say('p-s3 v3 (v2: the squadron row found by its number element; v3: the PU access choice is the 149 line, parts below brought up first)')
const ONLY = process.env.ONLY || ''
const want = k => !ONLY || ONLY.split(',').includes(k)
let s, P
async function signOut() { await tapAt(s, '#burger', null, 700); await tapAt(s, '#drawerLogout', null, 900); await P.waitForSelector('#luser:visible', { timeout: 15000 }); s.who = null }
/* the squadron pick by a finger, its tap pictured on the lift and again at rest */
async function pickTap(num, name) {
  await openBurger(s)
  if (await boxOf(s, '#drawerSqnBtn') && !(await boxOf(s, '#drawerSqnList'))) await tapAt(s, '#drawerSqnBtn', null, 500)
  /* v2: the row found by its number's own element (.sqm-num), as the kits' pick does */
  const sel = await P.evaluate(num => { document.querySelectorAll('[data-pk]').forEach(e => e.removeAttribute('data-pk')); const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === String(num)); if (!r) return null; r.setAttribute('data-pk', '1'); return '.sqm-row[data-pk="1"]' }, num)
  if (!sel) { await shot(s, name + '-nopick', null, 'css'); return { none: true, rows: await P.evaluate(() => [...document.querySelectorAll('.sqm-row')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim())) } }
  await recStart(s)
  const t = await tapAt(s, sel, name, 0)
  await sleep(1200); await settle(s)
  if (await boxOf(s, '#drawerNav')) { await P.touchscreen.tap(395, 700); await sleep(600); await settle(s) }
  const rec = recSum(await recStop(s))
  await shot(s, name + '-rest')
  return { rec, pics: [...(t?.pics || []), name + '-rest.png'] }
}
const bandSolid = () => P.evaluate(() => { const w = document.querySelector('#accTop .od-topwrap') || document.querySelector('#accTop'); const j = document.querySelector('.od-jumps'); const bg = e => e ? getComputedStyle(e).backgroundColor : null; return { top: bg(w), jumps: bg(j), topOpacity: w ? getComputedStyle(w).opacity : null } })

if (want('pick')) {
  s = await open('cards'); P = s.page
  await signIn(s, 'ad'); await users(s)
  const m0 = await map(s); say('  Saber 142', compact(m0))
  await toFoot(s, true); await settle(s); await sleep(400)
  const before = { lit: (await lit(s)).join('+'), line: await line(s) }
  await shot(s, 'P4-01-saber-142-foot')
  const pk = await pickTap(149, 'P4-02-pick-149')
  const after = { lit: (await lit(s)).join('+'), js: jstr(await jumps(s)), line: await line(s), band: await bandSolid(), map: compact(await map(s)) }
  row('F81/A25/S5 phone: Users flicked to the foot (142), 149 picked -> 149 at its top, People lit, pinned rows solid (SHOW HIM: builder\'s call to open at the top)', 'SHOW HIM', { before, rec: pk.rec, after }, ['P4-01-saber-142-foot.png', ...(pk.pics || [])])
  await toFoot(s, true); await settle(s); await sleep(400)
  const foot2 = { lit: (await lit(s)).join('+'), line: await line(s), band: await bandSolid() }
  await shot(s, 'P4-03-149-flicked-to-foot')
  await toTop(s); await shot(s, 'P4-04-149-back-at-top')
  row('F81 phone: flicked to the foot again on 149 (L24) - the lit jump follows, the pinned rows solid', /others|incoming|outgoing/.test(foot2.lit) ? 'chk-PASS' : 'chk-FAIL', foot2, ['P4-03-149-flicked-to-foot.png', 'P4-04-149-back-at-top.png'])
  // A25: Hunter (Plan of 149, View of 150): 142 Users far down, a row open, then pick 149; then pick 150 (View only)
  await signOut(); await signIn(s, 'ad2'); await users(s)
  await toFoot(s); const sel = await rowSel(s, 'Basher', '#page-admin'); if (sel) await bringAndTap(s, sel, null, 800)
  const o0 = await openRowInfo(s)
  await shot(s, 'P4-05-hunter-142-row-open')
  const pk2 = await pickTap(149, 'P4-06-hunter-pick-149')
  const a2 = { lit: (await lit(s)).join('+'), js: jstr(await jumps(s)), open: await openRowInfo(s), line: await line(s), map: compact(await map(s)), note: await noteNow(s), page: await P.evaluate(() => window.CURPAGE) }
  row('A25 phone: Hunter, 142 Users far down with Basher\'s row open, picks 149 -> 149\'s own rows and counts, no 142 row carried', a2.open === null && /People/.test(a2.js) ? 'chk-RECORD' : 'chk-FAIL', { openBefore: o0 && { name: o0.name }, rec: pk2.rec, after: a2 }, ['P4-05-hunter-142-row-open.png', ...(pk2.pics || [])])
  const pk3 = await pickTap(150, 'P4-07-hunter-pick-150-viewonly')
  const a3 = { page: await P.evaluate(() => window.CURPAGE), map: compact(await map(s)), js: jstr(await jumps(s)), entries: await P.evaluate(() => [...document.querySelectorAll('#drawerNav a[data-page]')].map(a => a.dataset.page)) }
  row('A25 phone: Hunter picks 150 (View only) -> what Admin / Users shows', 'RECORD', { rec: pk3.rec, after: a3 }, pk3.pics)
  await pickTap(142, 'P4-08-hunter-back-142')
  say('errs', J(s.errs)); row('P4 errors', s.errs.length ? 'chk-FAIL' : 'chk-PASS', s.errs)
  await done(s); s = null
}

if (want('jumps')) {
  s = await open('cards'); P = s.page
  await signIn(s, 'ad2'); await users(s)
  await typeFind(s, 'cinc', 'P5-01-search-cinc'); await sleep(300)
  const j1 = jstr(await jumps(s)), m1 = compact(await map(s)); await shot(s, 'P5-02-search-cinc-jumps')
  // to another Admin page and back by the page's own back and the Users entry
  await tapAt(s, '.adm-back', 'P5-03-back', 700)
  const entries = await P.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)))
  const onCats = { jumpsShown: (await jumps(s)).length }
  await adminCat(s, 'Squadrons', 'P5-04-squadrons')
  const onSq = { jumpsShown: (await jumps(s)).length, jumps: jstr(await jumps(s)) }
  await shot(s, 'P5-05-squadrons-page')
  await users(s, 'P5-06-users-again')
  const back = { find: await P.evaluate(() => document.querySelector('#accFind')?.value), jumps: jstr(await jumps(s)), map: compact(await map(s)) }
  await shot(s, 'P5-07-users-after-return')
  row('F72 phone: a search on Users, another Admin page and back -> the search kept, the four jumps greyed as before, nothing cleared by returning; no jumps on the other pages', back.find === 'cinc' && back.jumps === j1 && onSq.jumpsShown === 0 ? 'chk-PASS' : 'chk-FAIL', { searching: { jumps: j1, map: m1 }, adminEntries: entries, onCategoryList: onCats, onSquadrons: onSq, back }, ['P5-01-search-cinc-tap.png', 'P5-02-search-cinc-jumps.png', 'P5-04-squadrons-tap.png', 'P5-05-squadrons-page.png', 'P5-07-users-after-return.png'])
  await clearFind(s)
  say('errs', J(s.errs)); row('P5 errors', s.errs.length ? 'chk-FAIL' : 'chk-PASS', s.errs)
  await done(s); s = null
}

if (want('pu')) {
  s = await open('cards'); P = s.page
  await signIn(s, 'ad2'); await users(s)
  const R = []
  await typeFind(s, 'outlaw', 'PU-01-search-outlaw'); const m1 = compact(await map(s))
  await clearFind(s, 'PU-02-clear'); const m2 = compact(await map(s))
  R.push(['search outlaw then cleared', /p\(Outlaw\)/.test(m1) && /People · 59/.test(m2), { m1, m2 }])
  const f1 = await tapAt(s, '#accFilter', 'PU-03-filter-open', 700); const fo = !!(await boxOf(s, '#accFilterPanel'))
  const f2 = await tapAt(s, '#accFilter', 'PU-04-filter-closed', 700); const fc = !(await boxOf(s, '#accFilterPanel'))
  R.push(['Filter opened then closed by its own button', fo && fc, { open: fo, closed: fc }])
  // the own row does not open
  const own = await rowSel(s, 'Hunter', '#accList'); if (own) await bringAndTap(s, own, 'PU-05-own-row', 700)
  const ownOpen = await openRowInfo(s)
  R.push(['own row (Hunter) cannot open', !ownOpen || ownOpen.name !== 'Hunter', { opened: ownOpen?.name ?? null }])
  // Outlaw's row: open, role changed, Cancel; reopen: unchanged; change, Save; reopen: saved
  let sel = await rowSel(s, 'Outlaw', '#accList'); await bringAndTap(s, sel, 'PU-06-outlaw-open', 800)
  const r0 = await openRowInfo(s)
  /* v3: the access choice is the row's own 149 line (None / View / Plan), pressed by a finger; a part below the screen is
     brought up by the browser's own scroll first (not pinned) */
  const into = async sel => { const b = await boxOf(s, sel); if (b && (b.y < 160 || b.y + b.h > 860)) await scrollBy(s, b.y - 420); return boxOf(s, sel) }
  const acc149 = () => P.evaluate(() => { const g = [...document.querySelectorAll('#page-admin .acc-edit [aria-label="Access to 149"]')].find(e => e.getBoundingClientRect().height > 1); return g ? [...g.querySelectorAll('button')].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.textContent.trim()).join('+') : null })
  const markView = () => P.evaluate(() => { document.querySelectorAll('[data-pv]').forEach(e => e.removeAttribute('data-pv')); const g = [...document.querySelectorAll('#page-admin .acc-edit [aria-label="Access to 149"]')].find(e => e.getBoundingClientRect().height > 1); const b = g && [...g.querySelectorAll('button')].find(b => b.textContent.trim() === 'View'); if (!b) return null; b.setAttribute('data-pv', '1'); return '[data-pv="1"]' })
  const role0 = await acc149()
  // the role explanation, opened and closed by its own line
  const rf = await mark(s, '[data-testid="acc-roles"] summary', 'What each role allows', 'rf')
  let rolesOpen = null, rolesClosed = null
  if (rf) { await into(rf); await tapAt(s, rf, 'PU-07-roles-open', 600); rolesOpen = await P.evaluate(() => document.querySelector('[data-testid="acc-roles"]')?.open); await into(rf); await tapAt(s, rf, 'PU-08-roles-closed', 600); rolesClosed = await P.evaluate(() => document.querySelector('[data-testid="acc-roles"]')?.open) }
  R.push(['the role explanation opened and closed by its own line', rolesOpen === true && rolesClosed === false, { rolesOpen, rolesClosed }])
  let mv = await markView(); if (mv) { await into(mv); await tapAt(s, mv, 'PU-09a-view-picked', 500) }
  const picked = await acc149()
  await into('#accEdCancel'); await tapAt(s, '#accEdCancel', 'PU-09-cancel', 700)
  sel = await rowSel(s, 'Outlaw', '#accList'); await bringAndTap(s, sel, null, 800)
  const roleAfterCancel = await acc149()
  mv = await markView(); if (mv) { await into(mv); await tapAt(s, mv, null, 500) }
  await into('#accEdSave'); await tapAt(s, '#accEdSave', 'PU-10-save', 900); const saveNote = await noteNow(s)
  sel = await rowSel(s, 'Outlaw', '#accList'); await bringAndTap(s, sel, 'PU-11-reopened', 800)
  const roleAfterSave = await acc149()
  R.push(['Outlaw: 149 access View picked then Cancel -> unchanged; picked then Save -> saved', picked === 'View' && roleAfterCancel === role0 && roleAfterSave === 'View', { before: role0, picked, roleAfterCancel, roleAfterSave, saveNote }])
  // put it back by the same road
  const none = await P.evaluate(() => { const g = [...document.querySelectorAll('#page-admin .acc-edit [aria-label="Access to 149"]')].find(e => e.getBoundingClientRect().height > 1); const b = g && [...g.querySelectorAll('button')].find(b => b.textContent.trim() === 'None'); if (!b) return null; b.setAttribute('data-pn', '1'); return '[data-pn="1"]' })
  if (none) { await into(none); await tapAt(s, none, null, 500); await into('#accEdSave'); await tapAt(s, '#accEdSave', null, 900) }
  // + Add a person: open, then its Cancel
  await toTop(s)
  await tapAt(s, '#accAddOpen', 'PU-12-add-open', 700); const addOpen = !!(await boxOf(s, '#accAddBlock'))
  if (await boxOf(s, '#accAddCancel')) await tapAt(s, '#accAddCancel', 'PU-13-add-cancel', 700)
  const addClosed = !(await boxOf(s, '#accAddBlock'))
  R.push(['+ Add a person opened, then Cancel', addOpen && addClosed, { addOpen, addClosed }])
  for (const [k, ok, v] of R) row('A1/PU-P/A39 phone Users: ' + k, ok ? 'chk-PASS' : 'chk-FAIL', v)
  // the Leave War: an ordinary leave placed on an empty day, reopened, closed
  await lwOpen(s)
  const pid = await pidOf(s, 'Vandal')
  await cellTap(s, pid, '2026-12-16', 'PU-14-lw-day')
  const leaves = await P.evaluate(() => [...document.querySelectorAll('[data-testid="bid-leave-grid"] button[data-testid]')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.dataset.testid))
  const ll = leaves.find(t => /-LL$/.test(t)) || leaves[0]
  await tapAt(s, TT(ll), 'PU-15-leave-placed', 900)
  const n1 = await sheetNow(s); const note1 = await noteNow(s)
  if (n1.sheet) await tapAt(s, TT('bid-cancel'), null, 600)
  const cellTxt = await P.evaluate(pid => document.querySelector(`[data-testid="cell-${pid}-2026-12-16"]`)?.textContent.trim(), pid)
  await cellTap(s, pid, '2026-12-16', 'PU-16-lw-reopened'); const n2 = await sheetNow(s)
  await tapAt(s, TT('bid-cancel'), 'PU-17-lw-closed', 600); const n3 = await sheetNow(s)
  row('A1/PU-P phone Leave War: an ordinary leave placed (' + ll + '), the day shows it, reopened, closed by its X', cellTxt && !n3.sheet ? 'chk-PASS' : 'chk-FAIL', { leaves, pressed: ll, afterPlace: { sheet: n1.sheet, note: note1 }, cell: cellTxt, reopened: n2.sheet, closed: !n3.sheet }, ['PU-14-lw-day-tap.png', 'PU-15-leave-placed.png', 'PU-16-lw-reopened.png', 'PU-17-lw-closed.png'])
  // F96 (phone part): the everyday move - the sheet a person meets (three chips, Overseas lit, nothing about a move)
  await cellTap(s, await pidOf(s, 'Ace'), '2026-12-10'); await tapAt(s, TT('bid-more'), null, 500); await tapAt(s, TT('bid-postout'), 'PU-18-F96-postout-sheet', 800)
  const sheetWords = await P.evaluate(() => [...document.querySelectorAll('[data-testid="bid-picker"] *')].filter(e => e.children.length === 0 && e.getBoundingClientRect().width > 1).map(e => e.textContent.trim()).filter(Boolean).join(' | '))
  row('F96 phone (SHOW HIM): the Post out sheet a person meets when he hears "he is going to 149" - its words', 'SHOW HIM', { words: sheetWords }, ['PU-18-F96-postout-sheet.png'])
  await tapAt(s, TT('bid-cancel'), null, 600)
  say('errs', J(s.errs)); row('PU-P errors', s.errs.length ? 'chk-FAIL' : 'chk-PASS', s.errs)
  await done(s); s = null
}
dump('p-s3-' + (ONLY || 'all') + '.json')
await closeAll()
