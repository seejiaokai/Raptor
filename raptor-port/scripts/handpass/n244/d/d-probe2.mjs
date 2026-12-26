// n244 d-probe2 v1 - walker D: the one-day sheet's Post out as drawn for Hunter on `cards` (Anvil, 4 Dec 26), and who
// on 142 has no sign-in (Admin -> Users rows)
import * as L from './d-lib.mjs'
import * as W from './d-lw.mjs'
const { say, sleep, TT } = L
say('d-probe2 v1')
const s = await L.open('cards')
try {
  await L.signIn(s, 'ad2')
  await W.toLW(s)
  const pid = await L.pidOf(s, 'Anvil')
  const items = await W.oneDay(s, pid, '2026-12-04')
  say('menu', items)
  say('sheet', W.sstr(await W.sheet(s, 'po')))
  await L.shot(s, 'p2-sheet')
  await L.pressAt(s, TT('po-date'), 700)
  say('cal', await s.page.evaluate(() => { const c = document.querySelector('.dcal-card'); return c ? [c.getBoundingClientRect().top, c.querySelectorAll('[data-iso]').length, c.querySelector('[data-iso]')?.dataset.iso, [...c.querySelectorAll('button[aria-label]')].map(b => b.getAttribute('aria-label')).slice(0, 6)] : null }))
  await L.shot(s, 'p2-cal')
  await s.page.keyboard.press('Escape'); await sleep(500)
  say('after esc: cal', await L.boxOf(s, '.dcal-card'), 'sheet', await L.shown(s, 'bid-picker'))
  await L.users(s)
  say('users map', L.compact(await L.map(s)))
  const rows = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1).map(r => r.textContent.replace(/\s+/g, ' ').trim().slice(0, 70)))
  say('rows', rows.length); for (const r of rows) say('  ', r)
  say('errs', s.errs)
} finally { await L.done(s); await L.closeAll() }
