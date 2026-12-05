// n244 d-probe v1 - walker D: what the Leave War shows Hunter on `cards` (people, groups, today's cell, the ⋯ menu)
import * as L from './d-lib.mjs'
const { say, sleep, TT } = L
say('d-probe v1')
const s = await L.open('cards')
try {
  await L.signIn(s, 'ad2')
  await L.go(s, 'leavewar'); await sleep(1800)
  say('tabs', await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="lw-tab-"]')].map(e => e.dataset.testid + (e.getAttribute('aria-selected') === 'true' || e.classList.contains('on') ? '*' : ''))))
  if (await L.vis(s, TT('lw-tab-grid')).count()) await L.pressAt(s, TT('lw-tab-grid'), 900)
  const groups = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="group-"], .grp-head, [data-testid^="lw-group"], .lw-group, th.grp')].filter(e => e.getBoundingClientRect().height > 1).map(e => (e.dataset.testid || e.className) + ':' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 50)))
  say('groups', groups)
  const ppl = await L.lwPeople(s)
  say('people', ppl.length, ppl.map(p => p.pid + '=' + p.t).join(' | '))
  say('months', await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="month-"]')].map(e => e.dataset.testid + (e.classList.contains('on') || e.getAttribute('aria-pressed') === 'true' ? '*' : ''))))
  const cells = await s.page.evaluate(() => { const c = [...document.querySelectorAll('[data-testid^="cell-"]')].filter(e => e.getBoundingClientRect().width > 1); return [c.length, c.slice(0, 3).map(e => e.dataset.testid), c.slice(-2).map(e => e.dataset.testid)] })
  say('cells', cells)
  await L.shot(s, 'probe-lw')
  say('today', L.sgToday())
  say('errs', s.errs)
} finally { await L.done(s); await L.closeAll() }
