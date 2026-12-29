/* the finished page looked at: 390 wide with touch and 1280, light and dark; every picture opened and closed */
import { createRequire } from 'node:module'
const { chromium, webkit } = createRequire(process.cwd() + '/package.json')('playwright')
const O = 'D:/raptor-work/632/draw2/look-'
for (const [n, w, h, eng] of [['390', 390, 844, webkit], ['1280', 1280, 800, chromium]]) {
  const b = await eng.launch()
  for (const scheme of ['light', 'dark']) {
    const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, deviceScaleFactor: 1, ...(w < 500 ? { hasTouch: true, isMobile: true } : {}) })
    const p = await c.newPage(); p.on('pageerror', e => console.log('PAGEERROR', e.message)); p.on('request', r => { if (!/^(file|data):/.test(r.url())) console.log('OUTSIDE REQUEST', r.url()) })
    await p.goto('file:///D:/raptor-work/632/draw2/page/index.html'); await p.waitForTimeout(500)
    const m = await p.evaluate(() => ({ w: innerWidth, sw: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight, bad: [...document.images].filter(i => i.src && !i.naturalWidth).length, off: [...document.querySelectorAll('.pic img')].filter(i => +i.getAttribute('width') !== i.naturalWidth).map(i => i.alt.slice(0, 40) + i.naturalWidth), bg: getComputedStyle(document.body).backgroundColor }))
    console.log(n, scheme, JSON.stringify(m))
    const H = w < 500 ? 2400 : 2000
    for (let y = 0, i = 1; y < m.h; y += H, i++) await p.screenshot({ path: `${O}${n}-${scheme}-${i}.png`, fullPage: true, clip: { x: 0, y, width: w, height: Math.min(H, m.h - y) } })
    await p.locator('.top a').click(); await p.waitForTimeout(3000)
    console.log(' link lands', await p.evaluate(() => Math.round(document.getElementById('q1').getBoundingClientRect().top)))
    let k = 0, bad = 0
    for (const x of await p.locator('.pic').all()) {
      await x.scrollIntoViewIfNeeded(); await x.click(); await p.waitForTimeout(120)
      const o = await p.evaluate(() => { const g = document.getElementById('big'), i = g.querySelector('img'), s = g.querySelector('button').getBoundingClientRect(); return { open: !g.hidden, larger: i.clientWidth, close: s.right <= innerWidth && s.top >= 0 && s.height >= 44, side: document.documentElement.scrollWidth <= innerWidth } })
      if (scheme === 'dark' && (k === 0 || k === 12)) await p.screenshot({ path: `${O}${n}-big${k}.png` })
      await p.locator('#big button').click(); k++
      if (!(o.open && o.close && o.side && await p.evaluate(() => document.getElementById('big').hidden))) { bad++; console.log(' BAD', k, JSON.stringify(o)) }
    }
    console.log(' pictures opened and closed', k, 'bad', bad)
    await c.close()
  }
  await b.close()
}
