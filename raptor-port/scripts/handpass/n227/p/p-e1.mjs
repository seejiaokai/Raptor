// p-e1 - walker P: probe the Delete posting (Walkdel) step by step, pictures at each step (desktop Chromium, presses only)
import { world, signIn, signOut, users, pick, tap, sleep, say, FACT, usersRead, close, closeAll, go, shot, noteNow } from './p-lib.mjs'
import { W, pidByName } from './p-more.mjs'
say('p-e1 v1')
const TT = id => `[data-testid="${id}"]`
const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Singapore' })
const w = await world({ phone: false, state: W('world') })
try {
  await signIn(w, 'ad'); await pick(w, 149); await users(w)
  await tap(w, '#accAddOpen', 700)
  await w.page.fill('#accAddCs', 'Walkdel'); await w.page.fill('#accAddIni', 'WD')
  const sv = await w.page.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^WSO/i.test(o.textContent))?.value)
  await w.page.selectOption('#accAddSeat', sv); await w.page.selectOption('#accAddCat', 'C').catch(() => {})
  await tap(w, '#accAdd', 1200)
  const wd = await pidByName(w, 'Walkdel'); FACT('wd', wd)
  await go(w, 'leavewar'); await sleep(1500)
  if (await w.page.locator(TT('lw-tab-grid')).filter({ visible: true }).count()) await tap(w, TT('lw-tab-grid'), 800)
  const cell = TT(`cell-${wd}-${today}`)
  FACT('cell', await w.page.locator(cell).count())
  await tap(w, cell, 700); await shot(w, 'e1-1-cell')
  if (await w.page.locator(TT('bid-more')).filter({ visible: true }).count()) await tap(w, TT('bid-more'), 400)
  await tap(w, TT('bid-postout'), 600)
  await tap(w, TT('po-delete'), 400); await shot(w, 'e1-2-delete-chip')
  FACT('chips', await w.page.evaluate(() => [...document.querySelectorAll('.po-outcomes button')].map(b => b.dataset.testid + ':' + b.className)))
  await tap(w, TT('po-confirm'), 1000); await shot(w, 'e1-3-confirm')
  FACT('ask', await w.page.locator(TT('po-delete-go')).filter({ visible: true }).count())
  if (await w.page.locator(TT('po-delete-go')).filter({ visible: true }).count()) { await tap(w, TT('po-delete-go'), 1500) }
  await shot(w, 'e1-4-after'); FACT('said', await noteNow(w))
  FACT('visible text', await w.page.evaluate(() => document.querySelector('.bidsheet, [role=dialog]')?.innerText.replace(/\s+/g, ' ').slice(0, 300) ?? null))
  await users(w); const r = await usersRead(w); FACT('after', r.people.map(p => p.name + '/' + p.sub))
  await w.page.reload(); await sleep(2500)
  await users(w); const r2 = await usersRead(w); FACT('after.reload', r2.people.map(p => p.name + '/' + p.sub))
} finally { say('errs', JSON.stringify(w.errs)); await close(w); await closeAll() }
