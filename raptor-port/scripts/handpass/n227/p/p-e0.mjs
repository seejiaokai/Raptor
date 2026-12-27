// p-e0 - walker P, D3004 walk: explore the set-up routes (desktop Chromium, presses only). Reads the Filter's ticks, the
// 149 roster's seats, then tries Line O (Saber posts Osprey out from 149's Leave War, today, SANS) and reads Kestrel's and
// Hunter's bells. node scripts/handpass/n227/p/p-e0.mjs (from raptor-port/)
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, pick, tap, sleep, say, FACT, usersRead, close, closeAll, TMP, go, shot, noteNow } from './p-lib.mjs'
import { W, chips, filterOpen, filterClose } from './p-more.mjs'
say('p-e0 v1')
const TT = id => `[data-testid="${id}"]`
const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Singapore' })
FACT('today', today)
const bellLines = w => w.page.evaluate(() => [...document.querySelectorAll('[data-testid^="bell-line-"]')].filter(e => e.getBoundingClientRect().height > 0).map(e => ({ id: e.dataset.testid, t: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 200) })))
async function openBell(w) { if (!(await w.page.locator('[data-testid="bell-list"]').filter({ visible: true }).count())) await tap(w, '.bellbtn', 700) }
const w = await world({ phone: false, state: W('world') })
try {
  await signIn(w, 'ad'); await pick(w, 149); await users(w)
  await filterOpen(w); FACT('ticks', await chips(w)); await filterClose(w)
  const r = await usersRead(w)
  FACT('149.people', r.people.map(p => p.pid + ':' + p.name + '/' + p.sub))
  await go(w, 'leavewar'); await sleep(1500)
  if (await w.page.locator(TT('lw-tab-grid')).filter({ visible: true }).count()) await tap(w, TT('lw-tab-grid'), 800)
  const cell = TT(`cell-osp9-${today}`)
  const mon = today.slice(5, 7)
  const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][+mon - 1]
  for (let i = 0; i < 4 && !(await w.page.locator(cell).count()); i++) { await tap(w, TT('month-' + MON), 1200) }
  FACT('cell.found', await w.page.locator(cell).count())
  await shot(w, 'e0-lw')
  await tap(w, cell, 700)
  await shot(w, 'e0-cell')
  if (await w.page.locator(TT('bid-more')).filter({ visible: true }).count()) await tap(w, TT('bid-more'), 400)
  await tap(w, TT('bid-postout'), 600)
  FACT('po.chips', await w.page.evaluate(() => [...document.querySelectorAll('.po-outcomes button')].map(b => b.dataset.testid + ':' + b.textContent.trim() + ':' + b.className)))
  await tap(w, TT('po-sans'), 400)
  const d0 = await w.page.locator(TT('po-date')).getAttribute('data-value').catch(() => null)
  FACT('po.date0', d0)
  if (d0 !== today) { await tap(w, TT('po-date'), 600); await tap(w, TT('dcal-day-' + today), 600) }
  FACT('po.line', await w.page.locator(TT('po-line')).first().innerText().catch(() => ''))
  await shot(w, 'e0-sheet')
  await tap(w, TT('po-confirm'), 1500)
  FACT('po.said', await noteNow(w))
  await shot(w, 'e0-posted')
  await openBell(w); FACT('saber.bell', (await bellLines(w)).slice(0, 6)); await tap(w, '.bellbtn', 400)
  await signOut(w)
  for (const u of ['ad9', 'ad2']) { await signIn(w, u); await openBell(w); FACT(u + '.bell', (await bellLines(w)).slice(0, 6)); await shot(w, 'e0-bell-' + u); await tap(w, '.bellbtn', 400); await signOut(w) }
  writeFileSync(resolve(TMP, 'e0-lineO.json'), JSON.stringify(await w.ctx.storageState()))
  say('errs', JSON.stringify(w.errs))
} finally { await close(w); await closeAll() }
