// p-s7 v1 - walker P (his iPhone): J42's phone branches (People, Archived, Incoming, the block) - each bell line made
// through the app (the Leave War's post-out sheet, Users' archived row and its Restore, a short row's Plan and Save), the
// set-up presses by the driver's tap on parts that are not pinned (the kit c-stage2's recipe, on the phone); each landing
// tapped from another page and from Users at its foot; and J54 (d) again with select-all by Control+A.
import { open, signIn, go, users, pick, jumps, jstr, lit, line, band, map, compact, shot, say, J, closeAll, done, settle, assertWhole, sleep, tapAt, bringAndTap, scrollBy, scrollToY, toTop, toFoot, frames, rowSel, openRowInfo, mark, boxOf, row, dump, at, typeFind, clearFind, noteNow, vis } from './p-lib.mjs'
say('p-s7 v1')
const ONLY = process.env.ONLY || ''
const want = k => !ONLY || ONLY.split(',').includes(k)
const TT = id => `[data-testid="${id}"]`
const TODAY = (() => { const sg = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' })); return `${sg.getFullYear()}-${String(sg.getMonth() + 1).padStart(2, '0')}-${String(sg.getDate()).padStart(2, '0')}` })()
let s, P, Y
async function fresh(world, who) { s = await open(world); P = s.page; Y = () => P.evaluate(() => Math.round(scrollY * 10) / 10); await signIn(s, who) }
const dtap = async (sel, ms = 600) => { const l = P.locator(sel).filter({ visible: true }).first(); await l.scrollIntoViewIfNeeded().catch(() => {}); await l.tap({ timeout: 8000 }); await sleep(ms) }
async function signOut() { await tapAt(s, '#burger', null, 700); if (await boxOf(s, '#drawerLogout')) await tapAt(s, '#drawerLogout', null, 900); else await dtap('#drawerLogout'); await P.waitForSelector('#luser:visible', { timeout: 15000 }); s.who = null }
async function as(who) { await signOut(); await signIn(s, who) }
async function pickDate(boxSel, iso) {
  await dtap(boxSel, 600)
  for (let i = 0; i < 4; i++) { const d = P.locator(`.dcal-card [data-iso="${iso}"]`).filter({ visible: true }); if (await d.count()) { await d.first().tap(); await sleep(600); return true } const nx = P.locator('.dcal-card .dcal-nav[aria-label="Next month"]').filter({ visible: true }); if (!(await nx.count())) break; await nx.first().tap(); await sleep(400) }
  return false
}
async function postOut(cs, outcome, iso) {
  await go(s, 'leavewar'); await sleep(1500)
  if (await P.locator(TT('lw-tab-grid')).filter({ visible: true }).count()) await dtap(TT('lw-tab-grid'), 800)
  const pid = await P.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, cs)
  if (!pid) { await shot(s, 'J42-setup-noperson-' + cs, null, 'css'); return { ok: false, why: 'no person ' + cs } }
  const cell = TT(`cell-${pid}-${TODAY}`)
  for (let i = 0; i < 3 && !(await P.locator(cell).filter({ visible: true }).count()); i++) await dtap(TT('month-DEC'), 1200)
  if (!(await P.locator(cell).count())) { await shot(s, 'J42-setup-nocell-' + cs, null, 'css'); return { ok: false, why: 'no cell' } }
  await dtap(cell, 800); await dtap(TT('bid-more'), 500); await dtap(TT('bid-postout'), 700)
  for (const o of ['overseas', 'sans', 'delete']) { const chip = P.locator(TT('po-' + o)).filter({ visible: true }).first(); if (!(await chip.count())) continue; const on = (await chip.getAttribute('aria-pressed')) === 'true'; if (on !== (o === outcome)) { await chip.tap(); await sleep(400) } }
  const d0 = await P.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  if (d0 !== iso) await pickDate(TT('po-date'), iso)
  const lineW = (await P.locator(TT('po-line')).first().innerText().catch(() => '')).replace(/\s+/g, ' ')
  await dtap(TT('po-confirm'), 900)
  const note = await noteNow(s)
  if (await P.locator('[data-testid="bid-cancel"]').filter({ visible: true }).count()) { await P.keyboard.press('Escape'); await sleep(400) }
  return { ok: true, cs, outcome, line: lineW, note }
}
/* the bell: open it at its place, read the lines, tap the newest that names `who` */
async function bellLand(who, tag) {
  await tapAt(s, '.bellbtn, #notifyBell', null, 700)
  const lines = await P.evaluate(() => [...document.querySelectorAll('.bl-line')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 90)))
  const sel = await mark(s, '.bl-line', who, 'bl')
  if (!sel) { await shot(s, `J42-${tag}-noline`, null, 'css'); await P.keyboard.press('Escape'); await sleep(300); return { lines, none: true } }
  const text = await P.evaluate(() => document.querySelector('[data-pw="bl"]').textContent.replace(/\s+/g, ' ').trim().slice(0, 90))
  const t = await tapAt(s, sel, `J42-${tag}`, 900)
  await settle(s); await sleep(500)
  const r = await P.evaluate(() => { const ring = [...document.querySelectorAll('#page-admin .acc-ring')].find(e => e.getBoundingClientRect().height > 1); const rr = ring?.getBoundingClientRect(); return { page: window.CURPAGE, ring: ring ? { name: ring.querySelector('.acc-name')?.childNodes[0]?.textContent.trim(), top: Math.round(rr.top), bottom: Math.round(rr.bottom), where: ring.closest('#accOutList') ? 'Outgoing' : ring.closest('#accInList') ? 'Incoming' : ring.closest('#accOtherList, #accViewList') ? 'block' : ring.closest('#accArchList') ? 'Archived' : ring.closest('[data-testid="acc-folds"]') ? 'fold' : 'People' } : null, white: [...document.querySelectorAll('[data-jumpwhite]')].map(e => e.id), focus: document.activeElement?.id || document.activeElement?.tagName, y: Math.round(scrollY) } })
  const b = await band(s)
  return { line: text, lines: lines.slice(0, 4), ...r, lit: (await lit(s)).join('+'), bandFoot: b.top?.b, clearOfBand: r.ring ? r.ring.top >= (b.top?.b ?? 0) : null, inSight: r.ring ? r.ring.bottom <= 874 && r.ring.top >= 0 : null, pics: t.pics }
}
async function landTwice(who, tag) {
  const a = await bellLand(who, tag + '-from-home')
  // from Users at its foot
  await toFoot(s); await sleep(400)
  const b = await bellLand(who, tag + '-from-users-foot')
  return { fromOtherPage: a, fromUsersFoot: b }
}
const res = {}
if (want('people')) {
  try {
    await fresh('world', 'ad2')
    const po = await postOut('Nomad', 'sans', TODAY); say('posted', J(po))
    await as('ad'); const L = await landTwice('Nomad', 'people'); res.people = { setup: po, ...L }
    // then a wheel-like scroll: the place decides
    await scrollBy(s, -200); res.people.afterScroll = (await lit(s)).join('+')
    say('errs', J(s.errs)); res.people.errs = s.errs; await done(s)
  } catch (e) { res.people = { error: String(e).slice(0, 200) }; await shot(s, 'J42-people-error', null, 'css').catch(() => {}); await done(s) }
}
if (want('arch')) {
  try {
    await fresh('world', 'ad2')
    const po = await postOut('Nomad', 'overseas', TODAY); say('posted', J(po))
    await as('ad'); const L = await landTwice('Nomad', 'archived'); res.archived = { setup: po, ...L }
    // Incoming: Hunter restores him with Post in 14 Dec
    await as('ad2'); await go(s, 'admin'); await users(s)
    await toFoot(s); if ((await P.getAttribute('#accArchToggle', 'aria-expanded')) !== 'true') await dtap('#accArchToggle', 700)
    const pid = await P.evaluate(() => [...document.querySelectorAll('#accArchList .acc-row[data-person]')].find(r => /Nomad/.test(r.textContent))?.dataset.person)
    await dtap(`#accArchList .acc-row[data-person="${pid}"] .acc-tap`, 700)
    const okd = await pickDate('#accArPostIn', '2026-12-14')
    await dtap('#accArRestore', 1200); if (await P.locator('#dlgOk').filter({ visible: true }).count()) await dtap('#dlgOk', 900)
    const rn = await noteNow(s)
    await as('ad'); const L2 = await landTwice('Nomad', 'incoming'); res.incoming = { setup: { pid, okd, note: rn }, ...L2 }
    say('errs', J(s.errs)); res.archived.errs = s.errs; await done(s)
  } catch (e) { res.archived = { ...(res.archived || {}), error: String(e).slice(0, 200) }; await shot(s, 'J42-arch-error', null, 'css').catch(() => {}); await done(s) }
}
if (want('block')) {
  try {
    await fresh('world', 'ad'); await go(s, 'admin'); await users(s)
    const f = await P.evaluate(() => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => /^[▸▾]\s*149\b/.test(b.textContent.trim())); b?.setAttribute('data-pwf', '149'); return b?.getAttribute('aria-expanded') })
    if (f !== 'true') await dtap('[data-pwf="149"]', 600)
    await bringAndTap(s, await rowSel(s, 'Kestrel', '[data-testid="acc-folds"]'), null, 700)
    const pb = '#page-admin .acc-edit [aria-label="Access to 142"] button[data-line="plan"]'
    await bringAndTap(s, pb, null, 400)
    const sv = await mark(s, '#page-admin .acc-edit button', '^Save$', 'sv'); await bringAndTap(s, sv, null, 900); const n1 = await noteNow(s)
    await as('ad2'); const L = await landTwice('Kestrel', 'block'); res.block = { setup: { note: n1 }, ...L }
    say('errs', J(s.errs)); res.block.errs = s.errs; await done(s)
  } catch (e) { res.block = { error: String(e).slice(0, 200) }; await shot(s, 'J42-block-error', null, 'css').catch(() => {}); await done(s) }
}
say('J42', J(res, null, 1))
for (const [k, v] of Object.entries(res)) {
  const lands = [v.fromOtherPage, v.fromUsersFoot].filter(Boolean)
  const ok = lands.length === 2 && lands.every(x => !x.none && x.page === 'admin' && x.ring && x.clearOfBand && x.inSight && !x.white.length)
  row(`J42 P (${k})`, v.error ? 'NOT WALKED' : ok ? 'SHOW HIM' : 'FAIL', v, lands.flatMap(x => x.pics || []))
}
if (want('j54d')) {
  await fresh('jump142', 'ad2'); await go(s, 'admin'); await users(s)
  const f = await P.evaluate(() => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => /^[▸▾]\s*149\b/.test(b.textContent.trim())); b?.setAttribute('data-pwf', '149'); return b?.getAttribute('aria-expanded') })
  if (f !== 'true') await bringAndTap(s, '[data-pwf="149"]', null, 600)
  await bringAndTap(s, await rowSel(s, 'Kestrel', '[data-testid="acc-folds"]'), null, 700)
  await bringAndTap(s, '#page-admin .acc-edit [aria-label="Access to 142"] button[data-line="view"]', null, 400)
  const p0 = (await openRowInfo(s))?.pressed
  await toTop(s); await typeFind(s, 'kes'); await P.keyboard.press('Control+A'); await P.keyboard.type(' '); await sleep(300)
  const v = await P.evaluate(() => JSON.stringify(document.querySelector('#accFind').value)); await settle(s); await sleep(300)
  const o = await openRowInfo(s); const foot = (await band(s)).top?.b; await shot(s, 'J54-1-space-b', null, 'css')
  row('J54 P (1d) select all, one space', o && o.top >= foot && o.top < 874 && J(o.pressed) === J(p0) ? 'PASS' : 'FAIL', { find: v, y: await Y(), row: o && { name: o.name, top: o.top, bottom: o.bottom, pressed: o.pressed }, bandFoot: foot, pickBefore: p0 }, ['J54-1-space-b.png'])
  await done(s)
}
dump('s7' + (ONLY ? '-' + ONLY.replace(/,/g, '_') : '') + '.json')
await closeAll()
