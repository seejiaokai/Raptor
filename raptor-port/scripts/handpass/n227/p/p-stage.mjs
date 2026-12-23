// p-stage - walker P, D3004 walk: the staged worlds on top of p-world's base, every step a press (desktop Chromium):
//   A.json - Saber on 149's Leave War posts Osprey out today as SANS (line O) and Merlin today Overseas Sqn (line M);
//            adds "Walkdel" (WSO, CAT C, no sign-in) on 149 and posts him out today, Delete (line D); on 142 ends Hunter's
//            Plan of 149 (H-ended) and gives it again (H-given); gives Kestrel Plan of 142 (line K); gives Mako Plan of 149.
//   E.json - A + Saber ends Hunter's Plan of 149 once more (Hunter under "▾ 142" only).
//   AW.json - A + Nova (Pilot) presses "Request access" asking 149 on the sign-in screen.
//   EW.json - nothing more (not made).
// node scripts/handpass/n227/p/p-stage.mjs (from raptor-port/)
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, pick, tap, sleep, say, FACT, usersRead, openRow, rowSel, lineBtn, close, closeAll, TMP, ORIGIN, noteNow, go, shot } from './p-lib.mjs'
import { W, pidByName, pickDate } from './p-more.mjs'
say('p-stage v3')
const TT = id => `[data-testid="${id}"]`
const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Singapore' })
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][+today.slice(5, 7) - 1]
const bellLines = w => w.page.evaluate(() => [...document.querySelectorAll('[data-testid^="bell-line-"]')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 120)))
async function openBell(w) { if (!(await w.page.locator('[data-testid="bell-list"]').filter({ visible: true }).count())) await tap(w, '.bellbtn', 700) }

async function postOut(w, pid, outcome) {
  await go(w, 'leavewar'); await sleep(1500)
  if (await w.page.locator(TT('lw-tab-grid')).filter({ visible: true }).count()) await tap(w, TT('lw-tab-grid'), 800)
  const cell = TT(`cell-${pid}-${today}`)
  for (let i = 0; i < 4 && !(await w.page.locator(cell).count()); i++) await tap(w, TT('month-' + MON), 1200)
  if (!(await w.page.locator(cell).count())) { FACT('po.' + pid, 'NO CELL'); return false }
  await tap(w, cell, 700)
  if (await w.page.locator(TT('bid-more')).filter({ visible: true }).count()) await tap(w, TT('bid-more'), 400)
  await tap(w, TT('bid-postout'), 600)
  /* a chip toggles: Overseas Sqn is on when the sheet opens, so it is pressed only when off */
  const on = await w.page.locator(TT('po-' + outcome)).evaluate(b => b.classList.contains('on'))
  if (!on) await tap(w, TT('po-' + outcome), 400)
  const d0 = await w.page.locator(TT('po-date')).getAttribute('data-value').catch(() => null)
  if (d0 !== today) { await tap(w, TT('po-date'), 600); await tap(w, TT('dcal-day-' + today), 600) }
  const line = await w.page.locator(TT('po-line')).first().innerText().catch(() => '')
  await tap(w, TT('po-confirm'), 1200)
  if (outcome === 'delete' && await w.page.locator(TT('po-delete-go')).filter({ visible: true }).count()) await tap(w, TT('po-delete-go'), 1500)
  FACT('po.' + pid, { outcome, line, said: await noteNow(w) })
  await w.page.keyboard.press('Escape').catch(() => {}); await sleep(400)
  return true
}
async function setLines(w, pid, where, want) {
  await tap(w, rowSel(pid, where), 700)
  for (const [num, v] of Object.entries(want)) {
    const b = w.page.locator(lineBtn(num, v)).first()
    if (!(await b.count())) { say('  no line', num, v, 'for', pid); continue }
    if ((await b.getAttribute('aria-pressed')) !== 'true') await tap(w, b, 300)
  }
  await tap(w, '#accEdSave', 1000)
  FACT(`set.${pid}`, { want, note: await noteNow(w) })
}
async function request(w, mail, pass, sqn, cs, ini, seat) {
  const p = w.page
  await p.goto(ORIGIN + '/'); await p.waitForSelector('#luser')
  await p.fill('#luser', mail); await p.fill('#lpass', pass); await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#accForm', { timeout: 15000 })
  await p.selectOption('#accSqn', { label: sqn })
  await p.fill('#accCs', cs); await p.fill('#accIni', ini); await p.selectOption('#accSeat', { label: seat }); await sleep(200)
  const cats = await p.evaluate(() => [...document.querySelectorAll('#accCat option')].map(o => o.value).filter(v => v)); if (cats.length) await p.selectOption('#accCat', cats[0])
  await p.click('#accSend'); await sleep(900)
  await p.click('#accOut'); await p.waitForSelector('#luser', { timeout: 15000 }); await sleep(400)
  return { mail, cs, sqn, seat, cat: cats[0] ?? null }
}

let w = await world({ phone: false, state: W('world') })
try {
  await signIn(w, 'ad'); await pick(w, 149)
  await postOut(w, 'osp9', 'sans')
  await postOut(w, 'mer9', 'overseas')
  await users(w)
  await tap(w, '#accAddOpen', 700)
  await w.page.fill('#accAddCs', 'Walkdel'); await w.page.fill('#accAddIni', 'WD')
  const sv = await w.page.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^WSO/i.test(o.textContent))?.value)
  await w.page.selectOption('#accAddSeat', sv); await w.page.selectOption('#accAddCat', 'C').catch(() => {})
  /* posted in a week ago on the form's own calendar: a man posted in today cannot be posted out today (the sheet says so) */
  await tap(w, '#accAddPostIn', 600); await tap(w, '[data-testid="dcal-prev"]', 600); await tap(w, '.dcal-card [data-iso="2026-11-24"]', 600)
  FACT('walkdel.postin', await w.page.getAttribute('#accAddPostIn', 'data-value'))
  await tap(w, '#accAdd', 1200)
  FACT('walkdel.added', await noteNow(w))
  const wd = await pidByName(w, 'Walkdel'); FACT('walkdel.pid', wd)
  if (wd) await postOut(w, wd, 'delete')
  await pick(w, 142); await users(w)
  await setLines(w, 'prowler', 'people', { 149: 'none' })
  await setLines(w, 'prowler', 'people', { 149: 'plan' })
  await pick(w, 149); await users(w)
  await setLines(w, 'kes9', 'people', { 142: 'plan' })
  await pick(w, 150); await users(w)
  await setLines(w, await pidByName(w, 'Mako'), 'people', { 149: 'plan' })
  await pick(w, 149); await users(w)
  const r = await usersRead(w)
  FACT('A.149', { head: r.head, people: r.people.map(p => p.name + '/' + p.sub), folds: r.folds.map(f => f.words), arch: r.arch?.words })
  await shot(w, 'stage-A-149')
  await signOut(w)
  for (const u of ['ad9', 'ad2', 'mako']) { await signIn(w, u); await openBell(w); FACT(u + '.bell', await bellLines(w)); await tap(w, '.bellbtn', 400); await signOut(w) }
  writeFileSync(resolve(TMP, 'A.json'), JSON.stringify(await w.ctx.storageState()))
  say('  saved A.json errs', JSON.stringify(w.errs))
} finally { await close(w) }

w = await world({ phone: false, state: W('A') })
try {
  await signIn(w, 'ad'); await pick(w, 142); await users(w)
  await setLines(w, 'prowler', 'people', { 149: 'none' })
  await signOut(w); await signIn(w, 'ad9'); await openBell(w); FACT('E.ad9.bell', await bellLines(w)); await tap(w, '.bellbtn', 400); await signOut(w)
  writeFileSync(resolve(TMP, 'E.json'), JSON.stringify(await w.ctx.storageState()))
  say('  saved E.json errs', JSON.stringify(w.errs))
} finally { await close(w) }

w = await world({ phone: false, state: W('A') })
try {
  FACT('req.nova', await request(w, 'nova@mail', 'n1', '149', 'Nova', 'NV', 'Pilot'))
  await signIn(w, 'ad9'); await pick(w, 149); await users(w)
  FACT('AW.wait', await w.page.evaluate(() => [...document.querySelectorAll('#admWaiting .acc-row')].map(r => r.innerText.replace(/\s+/g, ' ').trim())))
  await signOut(w)
  writeFileSync(resolve(TMP, 'AW.json'), JSON.stringify(await w.ctx.storageState()))
  say('  saved AW.json errs', JSON.stringify(w.errs))
} finally { await close(w); await closeAll() }
