import * as W from './wg-lib2.mjs'
const { say, sleep, pressAt } = W
const run = process.argv[2]
const s = await W.open('base'); const { page } = s
await W.openTracker(s)
if (run === 'reorder') { await pressAt(s, '#ordCrew', 900); await W.shot(s, 'w31-reorder-1') }
else if (run === 'addname') {
  await W.makeChartEdit(s, 'WGT31A')
  await W.pressText(s, /^\+ Sim$/, 'button', 900)
  say('name prompt up', await page.evaluate(() => (document.getElementById('dlgModal')?.textContent || '').replace(/\s+/g, ' ').slice(0, 80)))
  await W.shot(s, 'w31-addname-1')
}
const b = await W.boxOf(s, '#sqnMenuBtn')
say('sqn btn top element', await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 24) : null }, [b.x + b.w / 2, b.y + b.h / 2]))
await W.pick(s, 149); await sleep(1300)
await W.shot(s, 'w31-' + run + '-2-after')
await W.state(s, 'after pick')
say('Q', JSON.stringify(await W.qBox(s)), 'name prompt', await page.evaluate(() => (document.getElementById('dlgModal')?.textContent || '').replace(/\s+/g, ' ').slice(0, 60)))
say('errs', JSON.stringify(s.errs))
await W.done(s); await W.closeAll()
