// p-stage - walker P (chat 232, U5): the set-ups the phone scenarios start from, every step a press in the app. The
// postings go through the Leave War's posting sheet (copied from the kit's u5-stage.mjs: his cell today -> more -> Post
// out -> the outcome chip -> the date on the sheet's own calendar -> Post out), pressed in a desktop Chromium context on
// the same origin; the stored world is then opened in each phone (WebKit) context, as the kit did. Every posting's sheet
// line is written down (FACT posted).
//   base2    - world + Kestrel gives Mako View of 149
//   four     - world + Harrier (no outcome) 20 Dec 26, Raven Overseas Sqn 4 Jan 27, Shrike SANS 11 Jan 27, Merlin Delete 18 Jan 27; Heron archived and restored, Post in 14 Dec 26
//   fourc    - four + Condor archived
//   four29   - four + Osprey SANS 11 Jan 27 + Condor archived
//   u28      - world + Raven Overseas Sqn 4 Jan 27, Osprey SANS 11 Jan 27, Heron restored Post in 14 Dec 26
//   u34      - world + Saber posts Hunter out of 142, Overseas Sqn, 4 Jan 27
//   u36      - world + Raven Overseas Sqn 4 Jan 27, Heron restored Post in 14 Dec 26
// node scripts/handpass/n232/p/p-stage.mjs [names]   (from raptor-port/)
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, go, tap, sleep, say, FACT, usersRead, openRow, close, closeAll, TMP, noteNow, shot, foldUnit, foldSel, lineBtn, pick } from './p-lib.mjs'
say('p-stage v1')
const ONLY = (process.argv[2] || 'base2,four,fourc,four29,u28,u34,u36').split(',')
const st = n => JSON.parse(readFileSync(resolve(TMP, n + '.json'), 'utf8'))
const TT = id => `[data-testid="${id}"]`
const vis = (w, s) => w.page.locator(s).filter({ visible: true })
export const TODAY = (() => { const sg = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' })); return `${sg.getFullYear()}-${String(sg.getMonth() + 1).padStart(2, '0')}-${String(sg.getDate()).padStart(2, '0')}` })()
say('  today (Singapore)', TODAY)
let n = 0
const pic = (w, k) => shot(w, `../../../../../.tmp/n232-p/stage-pics/stage-${String(++n).padStart(2, '0')}-${k}`)
async function pickDate(w, boxSel, iso) {
  await tap(w, boxSel, 600)
  for (let i = 0; i < 4; i++) {
    const d = vis(w, `.dcal-card [data-iso="${iso}"]`)
    if (await d.count()) { await tap(w, d.first(), 600); return true }
    const nx = vis(w, '.dcal-card .dcal-nav[aria-label="Next month"]')
    if (!(await nx.count())) break
    await tap(w, nx.first(), 400)
  }
  say('  pickDate: no day', iso); await pic(w, 'nodate-' + iso); return false
}
async function postOut(w, cs, outcome, iso) {
  const P = w.page
  await go(w, 'leavewar'); await sleep(1500)
  if (await vis(w, TT('lw-tab-grid')).count()) await tap(w, TT('lw-tab-grid'), 800)
  const pid = await P.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, cs)
  if (!pid) throw new Error('no person ' + cs)
  const cell = TT(`cell-${pid}-${TODAY}`)
  for (let i = 0; i < 3 && !(await vis(w, cell).count()); i++) await tap(w, TT('month-DEC'), 1200)
  if (!(await vis(w, cell).count())) { await pic(w, cs + '-nocell'); throw new Error('no cell ' + cs) }
  await tap(w, cell, 800)
  await tap(w, TT('bid-more'), 500)
  await tap(w, TT('bid-postout'), 700)
  for (const o of ['overseas', 'sans', 'delete']) {
    const chip = vis(w, TT('po-' + o)).first()
    if (!(await chip.count())) continue
    const on = (await chip.getAttribute('aria-pressed')) === 'true'
    if (on !== (o === outcome)) await tap(w, chip, 400)
  }
  const d0 = await P.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  if (d0 !== iso) await pickDate(w, TT('po-date'), iso)
  const d1 = await P.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  const line = (await P.locator(TT('po-line')).first().innerText().catch(() => '')).replace(/\s+/g, ' ')
  await pic(w, cs + '-sheet')
  if (d1 !== iso) throw new Error(`${cs}'s date reads ${d1}`)
  await tap(w, TT('po-confirm'), 900)
  if (outcome === 'delete' && await vis(w, TT('po-delete-go')).count()) await tap(w, TT('po-delete-go'), 1200)
  const note = await noteNow(w)
  if (await vis(w, '[data-testid="bid-cancel"]').count()) { await P.keyboard.press('Escape'); await sleep(400) }
  const r = { cs, outcome, iso, line, note }
  FACT('posted', r)
  return r
}
const pidByName = (w, cs) => w.page.evaluate(cs => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === cs)?.dataset.person ?? null, cs)
async function archive(w, cs) {
  await users(w)
  const pid = await pidByName(w, cs)
  await tap(w, `#page-admin .acc-row[data-person="${pid}"] .acc-tap`, 700)
  await tap(w, '#accEdArchive', 900)
  if (await vis(w, '#dlgOk').count()) await tap(w, '#dlgOk', 900)
  FACT('archived', { cs, note: await noteNow(w) })
  await sleep(2500)
  return pid
}
async function archiveRestore(w, cs, iso) {
  const pid = await archive(w, cs)
  if ((await w.page.getAttribute('#accArchToggle', 'aria-expanded')) !== 'true') await tap(w, '#accArchToggle', 700)
  await tap(w, `#accArchList .acc-row[data-person="${pid}"] .acc-tap`, 700)
  await pickDate(w, '#accArPostIn', iso)
  await tap(w, '#accArRestore', 1200)
  if (await vis(w, '#dlgOk').count()) await tap(w, '#dlgOk', 900)
  FACT('restored', { cs, iso, note: await noteNow(w) })
  await sleep(2500)
}
const read149 = async w => { await users(w); const r = await usersRead(w); return { head: r.head, people: r.people.map(p => p.name + ' / ' + p.sub), folds: r.folds.map(f => f.words), arch: r.arch?.words, other: await w.page.evaluate(() => [...document.querySelectorAll('#admUsers h4')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim())) } }
async function stage(from, to, who, fn) {
  if (!ONLY.includes(to)) return
  const w = await world({ phone: false, state: st(from) })
  try {
    await signIn(w, who)
    await fn(w)
    FACT(to + '.read', await read149(w))
    await signOut(w)
    writeFileSync(resolve(TMP, to + '.json'), JSON.stringify(await w.ctx.storageState()))
    say('  saved', to, 'errs', JSON.stringify(w.errs))
  } finally { await close(w) }
}
const FOUR = async w => {
  await postOut(w, 'Harrier', null, '2026-12-20')
  await postOut(w, 'Raven', 'overseas', '2027-01-04')
  await postOut(w, 'Shrike', 'sans', '2027-01-11')
  await postOut(w, 'Merlin', 'delete', '2027-01-18')
  await archiveRestore(w, 'Heron', '2026-12-14')
}
await stage('world', 'base2', 'ad9', async w => {
  await users(w)
  const u = await foldUnit(w, 150); await tap(w, foldSel(u), 700)
  await tap(w, `#page-admin [data-testid="acc-folds"] [data-unit="${u}"] .acc-row .acc-tap`, 700)
  await tap(w, lineBtn(149, 'view'), 400)
  await tap(w, '#accEdSave', 1000)
  FACT('mako.saved', await noteNow(w))
})
await stage('world', 'four', 'ad9', FOUR)
await stage('four', 'fourc', 'ad9', async w => { await archive(w, 'Condor') })
await stage('four', 'four29', 'ad9', async w => { await postOut(w, 'Osprey', 'sans', '2027-01-11'); await archive(w, 'Condor') })
await stage('world', 'u28', 'ad9', async w => {
  await postOut(w, 'Raven', 'overseas', '2027-01-04')
  await postOut(w, 'Osprey', 'sans', '2027-01-11')
  await archiveRestore(w, 'Heron', '2026-12-14')
})
await stage('world', 'u34', 'ad', async w => {
  await pick(w, 142)
  await postOut(w, 'Hunter', 'overseas', '2027-01-04')
})
await stage('world', 'u36', 'ad9', async w => {
  await postOut(w, 'Raven', 'overseas', '2027-01-04')
  await archiveRestore(w, 'Heron', '2026-12-14')
})
await closeAll()
