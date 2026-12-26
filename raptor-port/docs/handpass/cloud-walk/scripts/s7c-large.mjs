// Step 7, the large window (about 640 by 675) over the Board's remarks, from a fresh browser. usage: s7c-large <new|main> <w> <h> <state>
import { start, show, hist, go1, row, sleep } from './kit.mjs'
import { winBox } from './lib.mjs'
const [, , build, w, h, state] = process.argv
const p = await start({ build, w: +w, h: +h, state }); await show(p, 'board', 2); await hist(p, 'Week')
const drag = async (a, b, c, d) => { await p.mouse.move(a, b); await p.mouse.down(); await p.mouse.move(c, d, { steps: 8 }); await p.mouse.up(); await sleep(150) }
let q = await winBox(p); await drag(q[0] + 60, q[1] + 8, 620, 120); q = await winBox(p); await drag(q[0] + q[2] - 4, q[1] + q[3] - 4, q[0] + 636, q[1] + 671); console.log('window', await winBox(p) + '', 'screen', w, h)
for (const [name, re] of [['ground remark', /^gr:2.*rmks/], ['flying remark', /^fr:2/], ['programme remark', /^ap:2.*rmks/], ['duty remark', /^dr:3.*rmks/]]) {
  const r = await go1(p, re); await row(p, name, r, `s7c-${build}-${w}-${name.replaceAll(' ', '-')}`, true)
  console.log('   whole box in sight', r.whole.share, 'how much of its row, left of the window, is on screen:', await p.evaluate(() => { const b = window.__w.el.getBoundingClientRect(); return Math.max(0, Math.min(b.bottom, innerHeight) - b.top) + ' of ' + Math.round(b.height) + 'px high' }))
}
await p.b.close()
