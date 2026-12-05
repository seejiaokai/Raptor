// u5-stage - the staged worlds for U5's questions 56-61, on top of u5-world's base, every step a press in the app
// (desktop Chromium, Kestrel - 149's admin - signed in). Postings by the Leave War's own posting sheet (the man's cell
// today -> more actions -> Post out -> the outcome chip -> the date picked on the sheet's own calendar -> Post out), as
// chat 227's d-stage did; Heron archived by his row's Archive and restored by the Archived row's Restore with a post-in
// date picked on its calendar; Mako given View of 149 by Kestrel on 149's page (150's fold, Mako's short row).
//   base2.json - world + Mako View of 149 (the block: Hunter, Saber named; Mako, Ranger under "View only")
//   out3.json  - base2 + Raven Overseas Sqn 4 Jan, Shrike SANS 11 Jan, Merlin auto delete 18 Jan; Heron restored, post-in 14 Dec
//   out2.json  - base2 + Raven Overseas Sqn 4 Jan, Shrike SANS 11 Jan
//   self.json  - base2 + Osprey SANS 11 Jan, Kestrel himself posting out 18 Jan (no outcome chosen)
// node docs/mock/2026-12-01-msq-s2-u5-questions/u5-stage.mjs [base2,out3,out2,self]   (from raptor-port/)
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, go, tap, sleep, say, FACT, usersRead, openRow, close, closeAll, TMP, noteNow, shot, foldUnit, foldSel, lineBtn, PID } from './u5-lib.mjs'
say('u5-stage v1')
const ONLY = (process.argv[2] || 'base2,out3,out2,self').split(',')
const st = n => JSON.parse(readFileSync(resolve(TMP, n + '.json'), 'utf8'))
const TT = id => `[data-testid="${id}"]`
const vis = (w, s) => w.page.locator(s).filter({ visible: true })
const TODAY = (() => { const sg = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' })); return `${sg.getFullYear()}-${String(sg.getMonth() + 1).padStart(2, '0')}-${String(sg.getDate()).padStart(2, '0')}` })()
let n = 0
const pic = (w, k) => shot(w, `../../../.tmp/u5-draw/stage-${String(++n).padStart(2, '0')}-${k}`)

/* a date on the app's one calendar, opened from its box: step months forward until the day shows, then tap it */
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
  if (!pid) return { ok: false, why: 'no person ' + cs }
  const cell = TT(`cell-${pid}-${TODAY}`)
  for (let i = 0; i < 3 && !(await vis(w, cell).count()); i++) await tap(w, TT('month-DEC'), 1200)
  if (!(await vis(w, cell).count())) { await pic(w, cs + '-nocell'); return { ok: false, why: 'no cell' } }
  await tap(w, cell, 800)
  await tap(w, TT('bid-more'), 500)
  await tap(w, TT('bid-postout'), 700)
  /* a chosen chip pressed again un-chooses it: press only to reach the wanted state */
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
  await tap(w, TT('po-confirm'), 900)
  if (outcome === 'delete' && await vis(w, TT('po-delete-go')).count()) await tap(w, TT('po-delete-go'), 1200)
  const note = await noteNow(w)
  await pic(w, cs + '-posted')
  if (await vis(w, '[data-testid="bid-cancel"]').count()) { await P.keyboard.press('Escape'); await sleep(400) }
  const r = { cs, outcome, d0, d1, ok: d1 === iso, line, note }
  FACT('posted', r)
  return r
}
const pidByName = (w, cs) => w.page.evaluate(cs => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === cs)?.dataset.person ?? null, cs)
async function archiveRestore(w, cs, iso) {
  await users(w)
  const pid = await pidByName(w, cs)
  await tap(w, `#page-admin [data-testid="acc-groups"] .acc-row[data-person="${pid}"] .acc-tap`, 700)
  await tap(w, '#accEdArchive', 900)
  if (await vis(w, '#dlgOk').count()) await tap(w, '#dlgOk', 900)
  FACT('archived', { cs, note: await noteNow(w) })
  await sleep(2500)
  if ((await w.page.getAttribute('#accArchToggle', 'aria-expanded')) !== 'true') await tap(w, '#accArchToggle', 700)
  await tap(w, `#accArchList .acc-row[data-person="${pid}"] .acc-tap`, 700)
  await pickDate(w, '#accArPostIn', iso)
  FACT('postin.box', await w.page.evaluate(() => document.querySelector('#accArPostIn')?.textContent?.trim() || document.querySelector('#accArPostIn')?.getAttribute('data-value')))
  await pic(w, cs + '-restore')
  await tap(w, '#accArRestore', 1200)
  if (await vis(w, '#dlgOk').count()) await tap(w, '#dlgOk', 900)
  FACT('restored', { cs, note: await noteNow(w) })
}
const read149 = async w => { await users(w); const r = await usersRead(w); return { head: r.head, people: r.people.map(p => p.name + ' / ' + p.sub), folds: r.folds.map(f => f.words), arch: r.arch?.words } }

async function stage(from, to, fn) {
  if (!ONLY.includes(to)) return
  const w = await world({ phone: false, state: st(from) })
  try {
    await signIn(w, 'ad9')
    await fn(w)
    FACT(to + '.149', await read149(w))
    await signOut(w)
    writeFileSync(resolve(TMP, to + '.json'), JSON.stringify(await w.ctx.storageState()))
    say('  saved', to, 'errs', JSON.stringify(w.errs))
  } finally { await close(w) }
}
await stage('world', 'base2', async w => {
  await users(w)
  const u = await foldUnit(w, 150); await tap(w, foldSel(u), 700)
  await tap(w, `#page-admin [data-testid="acc-folds"] [data-unit="${u}"] .acc-row .acc-tap`, 700)
  FACT('mako.open', await openRow(w))
  await tap(w, lineBtn(149, 'view'), 400)
  await tap(w, '#accEdSave', 1000)
  FACT('mako.saved', await noteNow(w))
})
await stage('base2', 'out3', async w => {
  await postOut(w, 'Raven', 'overseas', '2027-01-04')
  await postOut(w, 'Shrike', 'sans', '2027-01-11')
  await postOut(w, 'Merlin', 'delete', '2027-01-18')
  await archiveRestore(w, 'Heron', '2026-12-14')
})
await stage('base2', 'out2', async w => {
  await postOut(w, 'Raven', 'overseas', '2027-01-04')
  await postOut(w, 'Shrike', 'sans', '2027-01-11')
})
await stage('base2', 'self', async w => {
  await postOut(w, 'Osprey', 'sans', '2027-01-11')
  await postOut(w, 'Kestrel', null, '2027-01-18')
})
await closeAll()
