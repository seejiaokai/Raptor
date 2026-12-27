/* The page at 402, 375 and 1280 wide: no sideways scroll, every picture loads and enlarges, no page error; whole-page pictures to look at. */
import { start, stop, finishWalk, OUT } from './lib.mjs'
const b = await start(); let bad = 0
for (const [n, w, h] of [['402', 402, 874], ['375', 375, 700], ['1280', 1280, 900]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }), p = await c.newPage(), err = []
  p.on('pageerror', e => err.push(String(e))); p.on('requestfailed', q => err.push(q.url()))
  await p.goto('file:///' + OUT + 'index.html')
  const f = await p.evaluate(() => ({ wide: document.documentElement.scrollWidth - innerWidth, broken: [...document.images].filter(i => !i.naturalWidth).length, n: document.images.length, h: document.body.scrollHeight, hiddenDialog: !document.querySelector('dialog').open }))
  const opens = p.locator('.open'), k = await opens.count(); let shut = 0
  for (let i = 0; i < k; i++) { await opens.nth(i).click(); if (i === 2) await p.screenshot({ path: `${OUT}raw/look-${n}-zoom.png` }); await p.locator('.bar button').click(); if (await p.evaluate(() => !document.querySelector('dialog').open)) shut++ }
  await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: `${OUT}raw/look-${n}.png`, fullPage: true })
  console.log(n, JSON.stringify(f), `viewer opened and shut ${shut} of ${k}`, err); if (f.wide > 0 || f.broken || err.length || shut !== k || !f.hiddenDialog) bad = 1; await c.close()
}
await stop(); await finishWalk(bad)
