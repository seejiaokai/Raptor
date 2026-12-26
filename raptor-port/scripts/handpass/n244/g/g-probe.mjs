// g-probe v1 - walker G: read the Leave War grid on the OLD build (cards world) - who is where, ground crew rows; the
// one-day sheet as it opens on the old build. Reads only; no posting is made.
import * as G from './g-lib.mjs'
const { say, sleep } = G
say('g-probe v1')
const s = await G.open('cards', { old: true })
await G.signIn(s, 'ad')
await G.lw(s)
const rows = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="person-"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => {
  const grp = e.closest('[data-testid^="group-"]')?.dataset.testid || ''
  return e.dataset.testid.replace('person-', '') + '=' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 30) + (grp ? ' [' + grp + ']' : '')
}))
say('rows', rows.length, rows.join(' ; '))
const groups = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="group-"], [data-testid^="groupfold-"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid + ':' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 50)))
say('groups', groups.join(' ; '))
const months = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="month-"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid))
say('months', months.join(','))
await G.shot(s, '_probe-old-lw')
// the one-day sheet on a 142 aircrew man today
const pid = await G.pidOf(s, 'Outlaw'); say('Outlaw pid', pid)
const cell = await G.toCell(s, pid, '2026-12-04'); say('cell', cell)
if (cell) {
  await G.bring(s, cell, 800)
  await G.pressAt(s, G.TT('bid-more'), 500)
  await G.pressAt(s, G.TT('bid-postout'), 700)
  say('sheet', await G.sheet(s, 'one'))
  await G.shot(s, '_probe-old-sheet')
  await s.page.keyboard.press('Escape'); await sleep(500)
}
say('errs', s.errs)
await G.done(s); await G.closeAll()
