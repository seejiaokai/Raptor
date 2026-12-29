import { createRequire } from 'node:module'
const { chromium, webkit } = createRequire(process.cwd() + '/package.json')('playwright')
const O = 'D:/raptor-work/632/draw/look-'
for (const [n, w, h, eng] of [['402', 402, 874, webkit], ['1280', 1280, 800, chromium]]) {
  const b = await eng.launch()
  for (const scheme of ['light', 'dark']) {
    const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, deviceScaleFactor: 1, ...(w < 500 ? { hasTouch: true, isMobile: true } : {}) })
    const p = await c.newPage(); p.on('pageerror', e => console.log('PAGEERROR', e.message))
    await p.goto('file:///D:/raptor-work/632/draw/page/index.html'); await p.waitForTimeout(500)
    const m = await p.evaluate(() => ({ w: innerWidth, sw: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight, bad: [...document.images].filter(i => i.src && !i.naturalWidth).length, bg: getComputedStyle(document.body).backgroundColor }))
    console.log(n, scheme, JSON.stringify(m))
    const H = w < 500 ? 2500 : 1900
    for (let y = 0, i = 1; y < m.h; y += H, i++) await p.screenshot({ path: `${O}${n}-${scheme}-${i}.png`, fullPage: true, clip: { x: 0, y, width: w, height: Math.min(H, m.h - y) } })
    await p.locator('.top a').click(); await p.waitForTimeout(900)
    console.log(' link', await p.evaluate(() => Math.round(document.getElementById('q1').getBoundingClientRect().top)))
    let k = 0
    for (const x of await p.locator('.pic').all()) {
      await x.scrollIntoViewIfNeeded(); await x.click(); await p.waitForTimeout(150)
      const o = await p.evaluate(() => { const g = document.getElementById('big'), i = g.querySelector('img'), s = g.querySelector('button').getBoundingClientRect(); return { open: !g.hidden, w: i.clientWidth, from: 0, close: s.right <= innerWidth && s.top >= 0 && s.height >= 44, body: document.documentElement.scrollWidth } })
      if (scheme === 'dark' && (k === 0 || k === 9)) await p.screenshot({ path: `${O}${n}-big${k}.png` })
      await p.locator('#big button').click()
      console.log(' pic', ++k, JSON.stringify(o), 'closed', await p.evaluate(() => document.getElementById('big').hidden))
    }
    await c.close()
  }
  await b.close()
}
