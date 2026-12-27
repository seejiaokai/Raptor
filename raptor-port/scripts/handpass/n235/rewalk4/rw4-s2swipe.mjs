// rw4-s2swipe v3 - U6 re-walk 4, step 2 on the phone with a REAL SWIPE: Playwright's WebKit takes no outside drag, so
// the swipe is made in Chromium's phone emulation (402x874 x3, a touch phone), by the browser's own touch scroll gesture
// (DevTools Input.synthesizeScrollGesture, touch: real touchstart / touchmove / touchend and the browser's own pan) -
// named: Chromium, not his iPhone's Safari. Hunter on jump142, walker P's helpers. "Incoming" tapped at the foot
// (nowhere to go), D ms later (200 / 350) a swipe that pulls the page down 400px. Expected: white at ~120ms, the swipe
// ends the hold at once, the place lit. Also: the same swipe during a run with somewhere to go (Outgoing from the top,
// a swipe at 150ms) ends the hold at once, no white (the plain hold, step 3).
import { serveDist, layWorld, LAUNCH, chromium } from '../../../drawcheck/lib.mjs'
import { DIST, BUNDLE, ORIGIN, WORLD, say, J, sleep, signIn, users, assertWhole, settle, toFoot, scrollBy, tapAt, lit, row, dump, shot, openRowInfo } from '../p/p-lib.mjs'
import { rec4Start, rec4Stop, rec4Sum, whiteOnAt, pressAtT, heads } from './rw4-rec.mjs'
const TAG = (process.env.RW_TAG || 'new') + '-S2-chphone'
say('rw4-s2swipe v3', TAG)
const browser = await chromium.launch({ ...LAUNCH })
const ctx = await browser.newContext({ timezoneId: 'Asia/Singapore', locale: 'en-GB', viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true })
await serveDist(ctx, ORIGIN, DIST)
say('  laid jump142', await layWorld(ctx, WORLD('jump142'), ORIGIN), 'keys')
const page = await ctx.newPage()
const s = { ctx, page, errs: [], who: null }
page.on('pageerror', e => s.errs.push('PAGEERROR ' + String(e).slice(0, 200)))
page.on('console', m => { if (m.type() === 'error') s.errs.push('CONSOLE ' + m.text().slice(0, 200)) })
page.on('requestfailed', r => s.errs.push('REQFAIL ' + r.url().slice(0, 120)))
await page.goto(ORIGIN + '/'); await page.waitForSelector('#luser', { timeout: 30000 })
const js = await page.evaluate(() => [...document.scripts].map(x => x.src).find(x => /index-/.test(x)) || '')
if (!js.includes(BUNDLE)) throw new Error('not the frozen bundle: ' + js)
say('  opened, bundle ok', await page.evaluate(() => [innerWidth, innerHeight, devicePixelRatio, navigator.maxTouchPoints]))
const cdp = await ctx.newCDPSession(page)
/* v2: the swipe as raw touch points (Input.dispatchTouchEvent: touchStart, ten touchMoves 16ms apart, touchEnd) - the
   browser pans the page by its own touch handling. v1 used Input.synthesizeScrollGesture, which moved nothing in this
   headless browser (no touch event, no scroll) - its six rows void. dy > 0: the finger moves down, the page toward its top */
const swipe = async (dy) => {
  const x = 200, y0 = dy > 0 ? 300 : 700
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] })
  for (let i = 1; i <= 10; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y0 + dy * i / 10 }] }); await sleep(16) }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
}
await signIn(s, 'ad2'); await users(s); await assertWhole(s)
const J1 = k => `.od-jumps > button.od-jump[data-jump="${k}"]`
/* v3: the running case starts mid-list (1200), not at the top (v2's tap on Outgoing at the top lit nothing in this
   browser - looked into apart, rw4-s2tap); and the lit jump is read 60ms after each tap */
const CASES = (process.env.RW_CASES || 'incoming:200,incoming:350,outgoing:150').split(',').map(x => x.split(':')).map(([k, d]) => [k, +d])
for (const [k, D] of CASES) {
  const id = `${TAG}-${k === 'incoming' ? 'nowhere' : 'running'}-${k}-swipe-${D}`
  try {
    await scrollBy(s, -300); if (k === 'incoming') await toFoot(s); else await page.evaluate(() => window.scrollTo({ top: 1200, behavior: 'instant' })); await settle(s); await sleep(1900)
    const before = await heads(page)
    await rec4Start(page)
    await tapAt(s, J1(k), null, 0)
    await sleep(60); say('  lit 60ms after the tap', (await lit(s)).join('+'))
    await sleep(Math.max(0, D - 60))
    const g = swipe(400) // positive: the page pulled down - the view moves toward the top
    await sleep(160)
    const litMid = (await lit(s)).join('+')
    await shot(s, id + '-during-swipe')
    await g
    await settle(s); await sleep(1500)
    const r = await rec4Stop(page)
    const t1 = pressAtT(r, k), wOn = whiteOnAt(r, k)
    const tm = r.ev.find(e => e[1] === 'touchmove')?.[0] ?? null
    const sc = r.ev.filter(e => e[1] === 'scroll' && tm != null && e[0] >= tm)
    const ts = sc[0]?.[0] ?? null
    const f1 = [...new Set(r.frames.filter(x => ts != null && x[0] >= ts + 20 && x[0] <= ts + 90).map(x => x[2]))]
    const endLit = (await lit(s)).join('+'), after = await heads(page)
    const rowOpen = await openRowInfo(s)
    let ok
    if (k === 'incoming') ok = wOn != null && wOn - t1 < 200 && (ts == null || wOn < ts) && !f1.includes('incoming') && endLit !== 'incoming' && !rowOpen
    else ok = wOn == null && endLit !== 'outgoing' && !f1.includes('outgoing') && !rowOpen
    row(id, ok ? 'PASS' : 'FAIL', { before: { y: before.y }, pressAt: t1, whiteOn: wOn, whiteAfterPress: wOn != null ? wOn - t1 : null, firstTouchmove: tm, firstSwipeScroll: ts, litJustAfterSwipe: f1, litMid, endLit, after: { y: after.y }, rowOpened: rowOpen, sum: rec4Sum(r) }, [id + '-during-swipe.png'])
  } catch (e) { say('ERROR', String(e.stack || e).slice(0, 400)); row(id, 'NOT REACHED', String(e).slice(0, 200)) }
}
say('errs', J(s.errs)); row(`${TAG} console`, s.errs.length ? 'FAIL' : 'PASS', s.errs)
dump(`rw4-${TAG}.json`); await ctx.close(); await browser.close()
