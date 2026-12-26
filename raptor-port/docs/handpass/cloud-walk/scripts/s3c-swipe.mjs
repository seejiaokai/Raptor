// Step 3: a line at once after a sideways swipe of the week (a trackpad's), desktop; step 10: Show and Hide on the phone's Board, by where the change stands.
// usage: s3c-swipe <new|main> <edit|view|phone> <state>
import { start, show, hist, go1, row, pic, sleep } from './kit.mjs'
const [, , build, pg, state] = process.argv, phone = pg === 'phone'
const p = await start({ build, w: phone ? 402 : 1229, h: phone ? 780 : 800, phone, state }); await show(p, phone ? 'board' : pg, 2); await hist(p, 'Week')
if (phone) {
  await row(p, 'phone board', await go1(p, /^gr:2.*rmks/), 's3c-phone'); const at = () => p.evaluate(() => Math.round(window.__w.el.getBoundingClientRect().top)); const a = await at()
  await p.locator('.chgwin.bar .cw-barbtn').tap(); await sleep(400); const b = await at(); await p.locator('.chgwin .win-hide').tap(); await sleep(400); const c = await at()
  console.log('Show and Hide leave the change where it is |', a === b && b === c && a > 100 ? 'PASS' : 'FAIL', '|', a, b, c)
} else for (const [re, dx] of [[/^gr:2.*rmks/, 500], [/^dn:0/, -400], [/^fr:3/, 900], [/^it:1/, -700], [/^dr:4.*rmks/, 300], [/^ap:0.*rmks/, 250]]) {
  await p.mouse.move(400, 500); for (let i = 0; i < 4; i++) { await p.mouse.wheel(dx / 4, 0); await sleep(16) }
  await row(p, 'at once after a swipe of ' + dx, await go1(p, re, 2200), `s3c-${build}-${pg}-${dx}`)
}
console.log('# errors', p.errs.join(';')); await p.b.close()
