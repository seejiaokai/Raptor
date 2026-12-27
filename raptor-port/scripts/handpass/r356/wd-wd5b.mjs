// wd-wd5b v1 — follow-up of WD5: the person window's tap outside on a first visit (no trip), and the Grades window's controls
import * as L from './rc-lib.mjs'
const { A, TT, sleep, say, press, shot, shown, row } = L
console.log('wd-wd5b v1')
const wins = s => s.page.evaluate(() => [...document.querySelectorAll('[data-testid="person-window"],[data-testid="grades-sheet"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid))
for (const [d, size] of [['d', { ...A.DESK }], ['p', A.PHONE]]) {
  A.lot(`wd5b-${d}`, 'wd-wd5b v1'); const s = await L.newRun(size); await A.signIn(s, 'ad')
  await L.toBal(s, null)
  const pid = await L.pidOf(s, 'Reaper')
  await press(s, TT(`bal-name-${pid}`), `${d}-b-01-pw`, 800)
  const box = await L.A.boxOf(s, TT('person-window')); say('  pw box', JSON.stringify(box))
  const vp = await s.page.evaluate(() => [innerWidth, innerHeight])
  // a point clearly outside the window box and on the dark page: left edge middle of the window's row of free space
  const pts = [{ n: 'beside', x: box.x > 40 ? box.x / 2 : box.x + box.w + 10, y: vp[1] * 0.6 }, { n: 'topleft', x: 6, y: vp[1] - 6 }]
  for (const p of pts) {
    if (!(await shown(s, TT('person-window')))) await press(s, TT(`bal-name-${pid}`), null, 700)
    await press(s, { x: p.x, y: p.y, w: 2, h: 2 }, `${d}-b-02-outside-${p.n}`, 700)
    row(`${d}-WD5b person window, tap outside (${p.n} ${Math.round(p.x)},${Math.round(p.y)}), first visit no trip`, 'RECORD', { still: await wins(s) })
  }
  if (await shown(s, TT('person-window'))) await press(s, TT('pw-close'), null, 600)
  await press(s, TT('bal-grades'), `${d}-b-03-grades`, 800)
  say('  grades ctrls', JSON.stringify(await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="grades-sheet"] button, [data-testid="grades-sheet"] [data-testid]')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.dataset.testid || '') + '|' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 16)).slice(0, 25))))
  await press(s, TT('grades-close'), `${d}-b-04-grades-x`, 700)
  row(`${d}-WD5b Grades window closed by its ✕`, (await wins(s)).length === 0 ? 'PASS' : 'FAIL', { still: await wins(s), tab: await L.tabSel(s) })
  await press(s, TT('bal-grades'), null, 800)
  await press(s, { x: 6, y: vp[1] - 6, w: 2, h: 2 }, `${d}-b-05-grades-outside`, 700)
  row(`${d}-WD5b Grades window, tap outside (bottom-left corner)`, 'RECORD', { still: await wins(s), tab: await L.tabSel(s) })
}
await A.finish()
