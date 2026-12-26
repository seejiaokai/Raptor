// Step 7's one poor landing again, from a fresh browser: the Board, the window at the left edge under the bar, a day note pressed from the top and from the foot.
// usage: s7b-left <new|main> <state>
import { start, show, hist, go1, row, sleep } from './kit.mjs'
import { winBox } from './lib.mjs'
const [, , build, state] = process.argv
const p = await start({ build, w: 1229, h: 800, state }); await show(p, 'board', 2); await hist(p, 'Week')
const b = await p.locator('.chgwin .win-bar').boundingBox(); await p.mouse.move(b.x + 60, b.y + 8); await p.mouse.down(); await p.mouse.move(70, 120, { steps: 8 }); await p.mouse.up(); await sleep(200); console.log('window', await winBox(p) + '')
for (const [name, re, foot] of [['note from the top', /^dn:2/, 0], ['note from the foot', /^dn:2/, 1], ['note of another day', /^dn:1/, 1]]) {
  await p.evaluate(f => { const B = document.querySelector('#schedBoard .sb-boardwrap'); B.scrollTo({ top: f ? B.scrollHeight : 0, behavior: 'instant' }) }, foot); await sleep(120)
  const r = await go1(p, re); await row(p, name, r, `s7b-${build}-${name.replaceAll(' ', '-')}`, true)
  console.log('   whole box in sight:', r.whole.share, 'board scrolled to', await p.evaluate(() => Math.round(document.querySelector('#schedBoard .sb-boardwrap').scrollTop)))
}
await p.b.close()
