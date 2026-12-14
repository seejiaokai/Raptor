// n232 d-world v1 (chat 232, walker D, 2 Dec 26) - U5's worlds, every step a press in the app (desktop Chromium at 1.25).
// The base world: the kit's u5-world.mjs presses (docs/mock/2026-12-01-msq-s2-u5-questions/), with U5's one change
// (the drawing check's press, scripts/drawcheck/specs/msq-s2-u5.mjs): on 150's page Kestrel's Plan of 150 is ended from
// his row in "From other squadrons". The postings and the archive-restore are the kit's u5-stage.mjs presses (copied).
// Saved worlds go to .tmp/n232-d/<name>.json (a context's storage state, laid in by Playwright as a new context's start -
// the same as the kit's; never written by hand into a running page).
// node scripts/handpass/n232/d/d-world.mjs [world,base2,four,...]   (from raptor-port/)
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, signOut, as, users, adminCat, go, pick, hit, vis, say, sleep, J, map, compact, TMP, pShot, noteNow, waitNote, openRow, lineBtn, rowAt, tapRow, gTap, gSet } from './d-lib.mjs'
export const PID = { ad: 'stiff', us: 'bane', ad2: 'prowler', ad9: 'kes9', us9: 'osp9' }
export const ST = n => resolve(TMP, n + '.json')
export const load = n => JSON.parse(readFileSync(ST(n), 'utf8'))
export const TT = id => `[data-testid="${id}"]`
export const TODAY = (() => { const sg = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' })); return `${sg.getFullYear()}-${String(sg.getMonth() + 1).padStart(2, '0')}-${String(sg.getDate()).padStart(2, '0')}` })()

/* the app's one calendar, opened from its box: months stepped forward until the day shows (read from the calendar), then pressed */
export async function calPick(s, boxSel, iso) {
  await hit(s, boxSel, 600)
  for (let i = 0; i < 5; i++) {
    const d = vis(s, `.dcal-card [data-iso="${iso}"]`)
    if (await d.count()) { await hit(s, d.first(), 600); return true }
    const nx = vis(s, '.dcal-card .dcal-nav[aria-label="Next month"]')
    if (!(await nx.count())) break
    await hit(s, nx.first(), 400)
  }
  say('  calPick: no day', iso); await s.page.keyboard.press('Escape').catch(() => {}); return false
}
/* a man's access lines set on his opened row (wherever the page stands him), then Save */
export async function setLines(s, cs, where, want) {
  const pid = await tapRow(s, cs, where, 700)
  if (!pid || pid === 'disabled') return { ok: false, why: 'no row ' + cs + ' at ' + where }
  for (const [num, v] of Object.entries(want)) {
    const b = s.page.locator(lineBtn(num, v)).first()
    if (!(await b.count())) { say('  setLines: no line', num, v, cs); return { ok: false, why: 'no line ' + num + ':' + v } }
    if ((await b.getAttribute('aria-pressed')) !== 'true') await hit(s, b, 300)
  }
  await hit(s, '#accEdSave', 300)
  const note = await waitNote(s, 2500); await sleep(500)
  return { ok: true, note }
}
/* the Leave War's posting sheet: his cell today -> more -> Post out -> outcome chip -> date on the sheet's calendar -> Post out */
export async function postOut(s, cs, outcome, iso) {
  const P = s.page
  await go(s, 'leavewar'); await sleep(1500)
  if (await vis(s, TT('lw-tab-grid')).count()) await hit(s, TT('lw-tab-grid'), 800)
  const pid = await P.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, cs)
  if (!pid) return { ok: false, why: 'no person ' + cs }
  const cell = TT(`cell-${pid}-${TODAY}`)
  for (let i = 0; i < 3 && !(await vis(s, cell).count()); i++) await hit(s, TT('month-DEC'), 1200)
  if (!(await vis(s, cell).count())) return { ok: false, why: 'no cell today for ' + cs }
  await hit(s, cell, 800)
  await hit(s, TT('bid-more'), 500)
  await hit(s, TT('bid-postout'), 700)
  for (const o of ['overseas', 'sans', 'delete']) {
    const chip = vis(s, TT('po-' + o)).first()
    if (!(await chip.count())) continue
    const on = (await chip.getAttribute('aria-pressed')) === 'true'
    if (on !== (o === outcome)) await hit(s, chip, 400)
  }
  const d0 = await P.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  if (d0 !== iso) await calPick(s, TT('po-date'), iso)
  const d1 = await P.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  await sleep(300)
  const line = (await P.locator(TT('po-line')).first().innerText().catch(() => '')).replace(/\s+/g, ' ').trim()
  const warn = (await P.evaluate(() => [...document.querySelectorAll('.po-warn, [data-testid="po-held"], [data-testid="po-warn"]')].map(e => e.textContent.replace(/\s+/g, ' ').trim()).join(' | ')).catch(() => ''))
  await hit(s, TT('po-confirm'), 900)
  let card = null
  if (outcome === 'delete' && await vis(s, TT('po-delete-go')).count()) { card = await P.evaluate(() => document.querySelector('[data-testid="po-delete-go"]')?.closest('[role="dialog"], .card, div')?.textContent.replace(/\s+/g, ' ').trim().slice(0, 200)); await hit(s, TT('po-delete-go'), 1200) }
  const note = await noteNow(s)
  if (await vis(s, '[data-testid="bid-cancel"]').count()) { await P.keyboard.press('Escape'); await sleep(400) }
  const r = { cs, outcome, d1, ok: d1 === iso, line, warn, card, note }
  say('  posted', J(r))
  return r
}
/* archived by his row's Archive (People), restored from "Archived" with a Post in picked on its calendar (null: today) */
export async function archive(s, cs, where = 'p') {
  await users(s)
  const pid = await tapRow(s, cs, where, 700)
  if (!pid || pid === 'disabled') return { ok: false, why: 'no row' }
  await hit(s, '#accEdArchive', 900)
  if (await vis(s, '#dlgOk').count()) await hit(s, '#dlgOk', 900)
  const note = await waitNote(s, 2500)
  await sleep(1500)
  return { ok: true, pid, note }
}
export async function restore(s, cs, iso) {
  await users(s)
  if ((await s.page.getAttribute('#accArchToggle', 'aria-expanded').catch(() => null)) !== 'true') await hit(s, '#accArchToggle', 700)
  const pid = await tapRow(s, cs, 'a', 700)
  if (!pid) return { ok: false, why: 'not in Archived' }
  if (iso) await calPick(s, '#accArPostIn', iso)
  const box = await s.page.evaluate(() => document.querySelector('#accArPostIn')?.textContent?.replace(/\s+/g, ' ').trim())
  await hit(s, '#accArRestore', 1200)
  if (await vis(s, '#dlgOk').count()) await hit(s, '#dlgOk', 900)
  const note = await waitNote(s, 2500)
  return { ok: true, box, note }
}
/* the base world (Rules 1-4), Saber's presses; the step-3 block before and after read on 150 */
export async function baseWorld() {
  const s = await mk()
  const facts = {}
  try {
    await signIn(s, 'ad')
    await adminCat(s, 'Squadrons')
    await hit(s, '#sqNew', 600)
    await s.page.fill('#sqNewNum', '150')
    await s.page.selectOption('#sqNewPlace', 'p1').catch(() => {})
    await s.page.selectOption('#sqNewAdmin', { label: 'Kestrel · 149' })
    await hit(s, '#sqNewSave', 1200)
    await pick(s, 150); await users(s)
    await hit(s, '#accAddOpen', 700)
    await s.page.fill('#accAddCs', 'Mako'); await s.page.fill('#accAddIni', 'MK')
    const sv = await s.page.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Pilot/i.test(o.textContent))?.value)
    await s.page.selectOption('#accAddSeat', sv); await s.page.selectOption('#accAddCat', 'B')
    await s.page.fill('#accAddName', 'mako'); await sleep(300)
    await s.page.selectOption('#accAddRole', { label: 'Admin' })
    await hit(s, '#accAdd', 1200)
    facts.makoNote = await noteNow(s)
    await sleep(1500)
    facts.p150before = compact(await map(s))
    facts.pic150before = await pShot(s, 'U01-1-150-block-before-kestrel-none')
    facts.kestrelAt = (await rowAt(s, 'Kestrel', 'x')) ? 'x' : (await rowAt(s, 'Kestrel', 'p')) ? 'p' : 'none'
    facts.kestrelNone = await setLines(s, 'Kestrel', facts.kestrelAt === 'none' ? 'p' : facts.kestrelAt, { 150: 'none' })
    facts.p150after = compact(await map(s))
    facts.pic150after = await pShot(s, 'U01-2-150-block-after-kestrel-none')
    await pick(s, 142); await users(s)
    facts.hunter = await setLines(s, 'Hunter', 'p', { 149: 'plan', 150: 'view' })
    facts.ranger = await setLines(s, 'Ranger', 'p', { 149: 'view', 150: 'view' })
    await signOut(s)
    writeFileSync(ST('world'), JSON.stringify(await s.ctx.storageState()))
    facts.errs = s.errs
    say('WORLD', J(facts))
    return facts
  } finally { await done(s) }
}
/* a staged world from another, Kestrel's presses (or `who`) */
export async function stage(from, to, fn, who = 'ad9') {
  const s = await mk({ state: load(from) })
  try {
    await signIn(s, who)
    const r = await fn(s)
    await users(s)
    const m = compact(await map(s))
    await signOut(s)
    writeFileSync(ST(to), JSON.stringify(await s.ctx.storageState()))
    say('STAGE', to, J({ r, m, errs: s.errs }))
    return { r, m }
  } finally { await done(s) }
}
export const STAGES = {
  four: ['world', async s => [
    await postOut(s, 'Harrier', null, '2026-12-20'),
    await postOut(s, 'Raven', 'overseas', '2027-01-04'),
    await postOut(s, 'Shrike', 'sans', '2027-01-11'),
    await postOut(s, 'Merlin', 'delete', '2027-01-18'),
    await archive(s, 'Heron'), await restore(s, 'Heron', '2026-12-14')]],
  out3: ['base2', async s => [
    await postOut(s, 'Raven', 'overseas', '2027-01-04'),
    await postOut(s, 'Shrike', 'sans', '2027-01-11'),
    await postOut(s, 'Merlin', 'delete', '2027-01-18'),
    await archive(s, 'Heron'), await restore(s, 'Heron', '2026-12-14')]],
  out2: ['base2', async s => [
    await postOut(s, 'Raven', 'overseas', '2027-01-04'),
    await postOut(s, 'Shrike', 'sans', '2027-01-11')]],
  base2: ['world', async s => { await users(s); const u = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin [data-fold]')].find(b => /150/.test(b.textContent))?.dataset.fold); await hit(s, `[data-fold="${u}"]`, 600); return setLines(s, 'Mako', 150, { 149: 'view' }) }],
}
export async function ensure(name) {
  if (existsSync(ST(name))) return
  if (name === 'world') { await baseWorld(); return }
  const [from, fn, who] = STAGES[name]
  await ensure(from)
  await stage(from, name, fn, who || 'ad9')
}
if (process.argv[1] && process.argv[1].endsWith('d-world.mjs')) {
  for (const n of (process.argv[2] || 'world').split(',')) await ensure(n)
  await closeAll()
}
