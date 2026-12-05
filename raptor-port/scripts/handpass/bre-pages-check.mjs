/* [PLAN-BANNER-IN-USE] chat 263, 4 Dec 26 — the shared GitHub Pages preview (his "B ok": switched from 826's build to
   this branch's) checked before the link goes to him: signed in on the PREVIEW itself, Mon's day published with two
   amendments the walk's way (fixtureAL2), the look at AL1 opened from the plans selector, the version E banner
   pictured on the week and the board, on a desktop and a phone. Read-only on the app; each browser starts empty.
   Settings: ALW_URL (the preview, default https://seejiaokai.github.io/Raptor/), ALW_OUT (the picture folder). */
process.env.ALW_URL ||= 'https://seejiaokai.github.io/Raptor/'
import { chromium, webkit } from 'playwright'
import { mkdirSync } from 'node:fs'
import path from 'node:path'
const OUT = path.resolve(process.env.ALW_OUT || '.tmp/bre-pages')
mkdirSync(OUT, { recursive: true })
const T = await import('./tf-walk-B-lib.mjs')
const sleep = ms => new Promise(r => setTimeout(r, ms))
const res = []
for (const [size, engine, opts] of [
  ['D', chromium, { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1.25 }],
  ['P', webkit, { viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }],
]) {
  const b = await engine.launch()
  const ctx = await b.newContext(opts)
  const p = await ctx.newPage()
  const errs = []
  p.on('pageerror', e => errs.push('pageerror ' + e.message))
  p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()) })
  p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()) })
  p.on('dialog', d => d.accept())
  p.size = size; p._scen = 'pages'
  await p.goto(process.env.ALW_URL)
  await p.waitForSelector('#luser')
  await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a')
  await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#vWeek .day', { state: 'attached' }); await sleep(800)
  // the test bridge (window.go and the rest) loads only on this PC's own address, never on the Pages preview: there
  // the check is the sign-in and the week, pictured; the banner itself is checked on the same commit served here
  if (!/localhost|127\.0\.0\.1/.test(process.env.ALW_URL)) {
    await p.screenshot({ path: path.join(OUT, `pages-week-${size}.png`) })
    res.push(`${size} preview: signed in, the week up (${await p.locator('#vWeek .day').count()} days)`)
    res.push(`${size} errors: ${errs.length ? errs.join(' | ') : 'none'}`)
    await b.close(); continue
  }
  await T.L.go(p, 'editsched')
  const fx = await T.fixtureAL2(p, 0)
  const bad = fx.find(x => typeof x === 'string' && x.startsWith('FAILED'))
  if (bad) { res.push(size + ': amendments not made: ' + bad); await b.close(); continue }
  for (const where of ['week', 'board']) {
    if (where === 'board') { await T.L.backLive?.(p, 0); await T.L.openBoard(p, 0) }
    const r = await T.lookAt(p, 0, 'AL1')
    const sel = where === 'week' ? '#eWeek section.day[data-day="0"] .dprev-bar' : '#schedBoard .dprev-bar'
    const bar = p.locator(sel).filter({ visible: true }).first()
    const n = await bar.count()
    let txt = ''
    if (n) { await bar.scrollIntoViewIfNeeded(); await sleep(300); txt = (await bar.innerText()).replace(/\s+/g, ' ').trim(); await bar.screenshot({ path: path.join(OUT, `${where}-${size}.png`) }) }
    res.push(`${size} ${where}: look ${r}; banner ${n ? 'shown: "' + txt + '"' : 'MISSING'}`)
    if (where === 'board') await T.L.closeBoard(p)
    else await T.backLive(p, 0)
  }
  res.push(`${size} errors: ${errs.length ? errs.join(' | ') : 'none'}`)
  await b.close()
}
console.log(res.join('\n'))
