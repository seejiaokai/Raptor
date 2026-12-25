import * as L from './lib.mjs'
L.begin('s09')
const V = '#eWeek [data-itline="0|0|0"]'
await L.base()
const want = {
  two: ['VL IN TIME 0900 RU IN TIME 1000', r => L.itOnly(r['20']).length === 3 && r['20'].some(x => x.includes('it 0|0|1') && x.includes('RU IN TIME 10:00'))],
  empty: ['', r => L.itOnly(r['20']).length === 2],
  back: [null, r => !r['20'].length && /No changes/.test(r.h['20'])],
  half: ['VL IN TIME 10:0', r => L.itOnly(r['20']).length === 1 && r['20'][0].includes('10:0»')],
}
for (const [name, [words, ok]] of Object.entries(want)) await L.one(name, async p => {
  await L.toDate(p, '2026-07-20')
  if (words === null) { await L.type(p, V, 'VL IN TIME 0900'); await L.pic(p, name + '-typed'); const old = '05:40H: FIRST WAVE VL IN TIME + WX/NOTAMS'; await p.keyboard.press('Control+A'); await p.keyboard.type(old); await p.waitForTimeout(150) } else await L.type(p, V, words)
  L.log('   caret', await L.caret(p)); await L.pic(p, name + '-held')
  await L.swipe(p, 'back'); L.log('   on', await L.mon(p)); await L.pic(p, name + '-landed')
  const r = await L.both(p, name)
  const red = w => p.evaluate(() => [...document.querySelectorAll('#eWeek .day[data-day="0"] *')].filter(e => !e.children.length && /time/i.test(e.textContent) && e.getClientRects().length && /rgb\(2\d\d, \d{1,2}, \d{1,2}\)|rgb\(2\d\d, 1[0-4]\d, 1[0-4]\d\)/.test(getComputedStyle(e).color)).map(e => e.className + ': ' + e.textContent).slice(0, 6))
  await L.toDate(p, '2026-07-20'); await L.at(p, '#eWeek .day[data-day="0"] [data-txt="wl:0.0"]').scrollIntoViewIfNeeded(); await p.waitForTimeout(300); L.log('   red words on 20:', await red()); await L.pic(p, name + '-wave20')
  await L.toDate(p, '2026-07-13'); L.log('   red words on 13:', await red())
  L.check(ok(r) && !r['13'].length && /No changes/.test(r.h['13']) && r.kept, name + ' on 20 Jul only', { 20: r['20'], 13: r['13'], h: r.h['20'] })
})
await L.closeAll()
