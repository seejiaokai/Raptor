// h-stage2.mjs - copied whole 3 Dec 26 (chat 235, U6's FULL check) from docs/mock/2026-12-03-msq-s2-u6-cards/c-stage2.mjs, pointed at h-lib.mjs (the frozen build); no press changed.
// c-stage2 - the staged world for cards 71 and 72, on top of c-stage's jump142, every step a press in the app (desktop
// Chromium). Its two helpers are c-stage's (copied from u6-stage), copied whole: c-stage runs on import and exports nothing.
//   cards.json - jump142 + Heron (149) archived and restored by Kestrel with a post-in date of 14 Dec 26 (card 72: 149 has
//                a man arriving); Mako (150's admin and only man) posts himself out on the Leave War, Overseas Sqn,
//                4 Jan 27 (card 71: 150's People empty with nothing searched).
// node docs/mock/2026-12-03-msq-s2-u6-cards/c-stage2.mjs   (from raptor-port/, the build served on 4761)
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, go, tap, sleep, say, FACT, usersRead, close, closeAll, TMP, noteNow, shot } from './h-lib.mjs'
say('c-stage2 v1')
const st = n => JSON.parse(readFileSync(resolve(TMP, n + '.json'), 'utf8'))
const TT = id => `[data-testid="${id}"]`
const vis = (w, s) => w.page.locator(s).filter({ visible: true })
const TODAY = (() => { const sg = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' })); return `${sg.getFullYear()}-${String(sg.getMonth() + 1).padStart(2, '0')}-${String(sg.getDate()).padStart(2, '0')}` })()
let n = 0
const pic = (w, k) => shot(w, `h-stage2-${String(++n).padStart(2, '0')}-${k}`)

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
  await pic(w, cs + '-restore')
  await tap(w, '#accArRestore', 1200)
  if (await vis(w, '#dlgOk').count()) await tap(w, '#dlgOk', 900)
  FACT('restored', { cs, note: await noteNow(w) })
}
const heads = w => w.page.evaluate(() => [...document.querySelectorAll('#page-admin #admUsers h4.adm-sub, #page-admin [data-fold]')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()))

const w = await world({ phone: false, state: st('jump142') })
try {
  await signIn(w, 'ad9')
  await archiveRestore(w, 'Heron', '2026-12-14')
  await users(w); await sleep(1500)
  FACT('heads.149', await heads(w))
  await signOut(w)
  await signIn(w, 'mako')
  const r = await postOut(w, 'Mako', 'overseas', '2027-01-04')
  await users(w); await sleep(1500)
  FACT('heads.150', await heads(w))
  await signOut(w)
  await signIn(w, 'ad2'); await users(w); await sleep(1500)
  FACT('heads.142', await heads(w))
  await signOut(w)
  writeFileSync(resolve(TMP, 'cards.json'), JSON.stringify(await w.ctx.storageState()))
  say('  saved cards errs', JSON.stringify(w.errs), 'mako', JSON.stringify(r))
} finally { await close(w); await closeAll() }
