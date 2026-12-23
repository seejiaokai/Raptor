// d-s8 v1 - walker D, his PC: J42 (a bell line's landing) and J43 (landings through a search, a tick, a fold) on `world`,
// every bell line made through the app: Hunter posts Ace to SANS today and Anvil overseas today (the Leave War's posting
// sheet) -> Saber's lines; Saber restores Anvil with Post in 14 Dec, gives Kestrel Plan of 142, lowers it to View ->
// Hunter's lines. Set-up presses on parts that are not pinned use the driver's own press (scrolling them into view is
// what a person does); every press in the Users page under test is at the part's own place.
import { open, signIn, signOut, as, users, adminCat, go, pick, jumps, jstr, lit, line, topRow, shot, say, J, closeAll, done, toFoot, toTop, toY, settle, sleep, pressAt, wheel, frames, recStart, recStop, recSum, rowSel, openRowInfo, clearFind, typeFind, row, dump, boxOf, bringAndPress, noteNow, map, compact, vis } from './d-lib.mjs'
say('d-s8 v2')
const TT = id => `[data-testid="${id}"]`
const TODAY = (() => { const sg = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' })); return `${sg.getFullYear()}-${String(sg.getMonth() + 1).padStart(2, '0')}-${String(sg.getDate()).padStart(2, '0')}` })()
const s = await open('world'); const P = s.page
const tapD = async (sel, ms = 500) => { const l = vis(s, sel).first(); await l.scrollIntoViewIfNeeded().catch(() => {}); await l.click({ timeout: 8000 }); await sleep(ms) }
async function pickDate(boxSel, iso) {
  await tapD(boxSel, 600)
  for (let i = 0; i < 4; i++) { if (await vis(s, `.dcal-card [data-iso="${iso}"]`).count()) { await tapD(`.dcal-card [data-iso="${iso}"]`, 600); return true } if (!(await vis(s, '.dcal-card .dcal-nav[aria-label="Next month"]').count())) break; await tapD('.dcal-card .dcal-nav[aria-label="Next month"]', 400) }
  say('  pickDate: no day', iso); return false
}
async function postOut(cs, outcome, iso) {
  await go(s, 'leavewar'); await sleep(1500)
  if (await vis(s, TT('lw-tab-grid')).count()) await tapD(TT('lw-tab-grid'), 800)
  const pid = await P.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, cs)
  if (!pid) return { ok: false, why: 'no person ' + cs }
  const cell = TT(`cell-${pid}-${TODAY}`)
  for (let i = 0; i < 3 && !(await vis(s, cell).count()); i++) await tapD(TT('month-DEC'), 1200)
  await tapD(cell, 800); await tapD(TT('bid-more'), 500); await tapD(TT('bid-postout'), 700)
  for (const o of ['overseas', 'sans', 'delete']) { const chip = vis(s, TT('po-' + o)).first(); if (!(await chip.count())) continue; const on = (await chip.getAttribute('aria-pressed')) === 'true'; if (on !== (o === outcome)) { await chip.click(); await sleep(400) } }
  const d0 = await P.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  if (d0 !== iso) await pickDate(TT('po-date'), iso)
  const lineW = (await P.locator(TT('po-line')).first().innerText().catch(() => '')).replace(/\s+/g, ' ')
  await tapD(TT('po-confirm'), 900)
  const note = await noteNow(s)
  if (await vis(s, '[data-testid="bid-cancel"]').count()) { await P.keyboard.press('Escape'); await sleep(400) }
  say('  posted', cs, outcome, iso, lineW, note); return { cs, ok: true, line: lineW, note }
}
/* the bell: open it, read its lines; tap the line that matches */
const bellLines = () => P.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] button.bl-line')].filter(e => e.getBoundingClientRect().height > 1).map((e, i) => { e.setAttribute('data-dwbell', String(i)); return i + ': ' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 100) }))
async function openBell() { if (!(await bellLines()).length) { await pressAt(s, '#notifyBell', 600) } return bellLines() }
async function land(re, tag) {
  const lines = await openBell()
  const i = lines.findIndex(l => re.test(l))
  if (i < 0) { await shot(s, `J42-${tag}-noline`); return { tag, none: true, lines } }
  await shot(s, `J42-${tag}-0-bell`)
  const t0 = await P.evaluate(() => Math.round(scrollY))
  await recStart(s).catch(() => {})
  await pressAt(s, `[data-dwbell="${i}"]`, 0)
  await P.waitForFunction(() => window.CURPAGE === 'admin', null, { timeout: 5000 }).catch(() => {})
  await sleep(300); await settle(s); await sleep(400)
  const rec = await recStop(s).catch(() => null)
  const r = await P.evaluate(() => {
    const ring = document.querySelector('#page-admin .acc-row.acc-ring'); const t = document.getElementById('accTop')?.getBoundingClientRect()
    const rr = ring?.getBoundingClientRect()
    return { ring: ring ? (ring.querySelector('.acc-name')?.childNodes[0]?.textContent.trim()) : null, ringTop: rr ? Math.round(rr.top) : null, ringBottom: rr ? Math.round(rr.bottom) : null, bandFoot: t ? Math.round(t.bottom + 12) : null, vh: innerHeight, where: ring ? (ring.closest('#accOutList') ? 'Outgoing' : ring.closest('#accInList') ? 'Incoming' : ring.closest('#accOtherList, #accViewList') ? (ring.closest('#accViewList') ? 'View only' : 'block') : ring.closest('#accArchList') ? 'Archived' : ring.closest('[data-testid="acc-folds"]') ? 'fold' : 'People') : null, outline: ring ? getComputedStyle(ring).outlineColor + ' ' + getComputedStyle(ring).outlineStyle + ' / ' + getComputedStyle(ring).boxShadow.slice(0, 40) : null, keys: (document.activeElement?.closest('[id$="Head"]')?.id || document.activeElement?.id || document.activeElement?.tagName), heads: ['accPeopleHead', 'accOutHead', 'accInHead', 'accOtherHead'].filter(id => document.getElementById(id)?.hasAttribute('data-jumpwhite')) }
  })
  const res = { tag, line: lines[i], y0: t0, y: await P.evaluate(() => Math.round(scrollY)), lit: (await lit(s)).join('+'), whiteSeq: rec ? recSum(rec).whiteSeq.filter(Boolean) : null, ...r }
  await shot(s, `J42-${tag}-1-landed`)
  // a wheel after the landing: the place decides
  await wheel(s, -100); await settle(s); res.afterWheel = (await lit(s)).join('+')
  say('LAND', J(res)); return res
}
const out = {}
// --- the set-ups: Hunter posts Ace to SANS today, Anvil overseas today
await signIn(s, 'ad2')
out.ace = await postOut('Ace', 'sans', TODAY)
out.anvil = await postOut('Anvil', 'overseas', TODAY)
await signOut(s)
// --- Saber's lines: People (Ace) and Archived (Anvil); each from a different start
await signIn(s, 'ad')
say('Saber bell', J(await openBell())); await P.keyboard.press('Escape'); await sleep(300)
// People: from another page (View-only Sched)
await go(s, 'viewsched'); out.people = await land(/Ace/, 'people-from-viewsched')
// Archived: from Users at its foot
await users(s); await toFoot(s); out.archived = await land(/Anvil/, 'archived-from-users-foot')
// People again: from Admin -> Squadrons
await adminCat(s, 'Squadrons'); out.peopleFromSq = await land(/Ace/, 'people-from-squadrons')
// a landing during a run to People: press "From other squadrons" from the top... then the line inside the run
await users(s); await toTop(s); await pressAt(s, '#page-admin .adm-jumps [data-jump="others"]', 0); await sleep(250)
out.duringRun = await land(/Ace/, 'people-during-run')
// --- Saber restores Anvil with Post in 14 Dec; gives Kestrel Plan of 142; then lowers it to View
await users(s)
if ((await P.getAttribute('#accArchToggle', 'aria-expanded').catch(() => null)) !== 'true') await tapD('#accArchToggle', 700)
const anvil = await P.evaluate(() => [...document.querySelectorAll('#accArchList .acc-row[data-person]')].find(r => /Anvil/.test(r.textContent))?.dataset.person)
if (anvil) { await tapD(`#accArchList .acc-row[data-person="${anvil}"] .acc-tap`, 700); await pickDate('#accArPostIn', '2026-12-14'); await tapD('#accArRestore', 1200); if (await vis(s, '#dlgOk').count()) await tapD('#dlgOk', 900); out.restore = await noteNow(s) }
// Kestrel Plan of 142 from 149's fold on 142's page
const u149 = await P.evaluate(() => [...document.querySelectorAll('#page-admin [data-fold]')].find(b => /^[▸▾]\s*149\b/.test(b.textContent.trim()))?.dataset.fold)
if (u149) {
  if ((await P.getAttribute(`#page-admin [data-fold="${u149}"]`, 'aria-expanded')) !== 'true') await tapD(`#page-admin [data-fold="${u149}"]`, 600)
  await tapD(`#page-admin [data-testid="acc-folds"] [data-unit="${u149}"] .acc-row[data-person="kes9"] .acc-tap`, 700)
  await tapD('#page-admin .acc-edit [aria-label="Access to 142"] button[data-line="plan"]', 400); await tapD('#accEdSave', 1000); out.plan = await noteNow(s); await sleep(1500)
}
await signOut(s)
await signIn(s, 'ad2')
say('Hunter bell', J(await openBell())); await P.keyboard.press('Escape'); await sleep(300)
await go(s, 'viewsched'); out.incoming = await land(/Anvil/, 'incoming-from-viewsched')
await users(s); await toFoot(s); out.block = await land(/Plan of 142/, 'block-from-users-foot')
await signOut(s)
// lower to View: Saber
await signIn(s, 'ad'); await users(s)
const kesRow = await P.evaluate(() => { const r = [...document.querySelectorAll('#accOtherList .acc-row[data-person="kes9"], #page-admin .acc-row[data-person="kes9"]')].find(r => r.getBoundingClientRect().height > 1 && r.closest('#accOtherList')); return r ? true : false })
if (kesRow) { await tapD('#accOtherList .acc-row[data-person="kes9"] .acc-tap', 700); await tapD('#page-admin .acc-edit [aria-label="Access to 142"] button[data-line="view"]', 400); await tapD('#accEdSave', 1000); out.lower = await noteNow(s); await sleep(1500) }
await signOut(s); await signIn(s, 'ad2')
await adminCat(s, 'Squadrons'); out.viewOnly = await land(/ended/, 'viewonly-from-squadrons')
// J43: a landing through a search (the man hidden) and a tick
await users(s); await typeFind(s, 'zzqq'); out.j43search = await land(/Anvil/, 'j43-through-search'); out.j43search.find = await P.inputValue('#accFind').catch(() => null)
await clearFind(s)
await pressAt(s, '#accFilter', 300); await P.evaluate(() => { const b = [...document.querySelectorAll('#accFilterPanel button')].find(b => /^\s*Pilots\s*$/.test(b.textContent)); if (b) b.setAttribute('data-dw', 'pil'); const c = [...document.querySelectorAll('#accFilterPanel button')].find(b => /^\s*A\s*$/.test(b.textContent)); if (c) c.setAttribute('data-dw', 'ca') }); await pressAt(s, '[data-dw="pil"]', 300); await P.keyboard.press('Escape'); await sleep(200)
out.j43tick = await land(/Anvil/, 'j43-through-tick'); out.j43tick.filter = await P.evaluate(() => document.getElementById('accFilter').textContent.replace(/\s+/g, ' ').trim())
say('OUT', J(out)); say('errs', s.errs)
const L = (k, re) => out[k] && !out[k].none
row('J42', 'RECORD', out, Object.values(out).filter(x => x && x.tag).map(x => `J42-${x.tag}-1-landed.png`))
dump('s8.json')
await done(s); await closeAll()
