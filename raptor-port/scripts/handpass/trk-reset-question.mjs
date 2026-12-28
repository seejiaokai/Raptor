/* [TRK-LINE-LOSES-LINK] (28 Dec 26) — what ↺ Reset layout does today, for the question put to him, and the real app standing in
   each state a choice could leave: the shipped 2026 chart, one line of his own drawn from ACG-05 to ACG-07 and saved.
     HP_SHOTS=<folder on D> WALK_PORT=auto node --import ./scripts/pc-browser.mjs scripts/handpass/trk-reset-question.mjs
   Each state is a fresh browser; the pictures are the chart alone, at twice the size. Prints what it read; it judges nothing. */
import { resolve } from 'node:path'
import { open, BASE, SHOTS, login, toTracker, dlgUp, dlgText, dlg, tool, arrangeOn, arrangeOff, arranging, saveLit, sleep, center, ball, reveal, tapBall, DESK, finishWalk } from './trk-w1-lib.mjs'

const P = 'ACG-05', K = 'ACG-07'
const say = (k, v) => console.log(k + ': ' + (typeof v === 'string' ? v : JSON.stringify(v)))
const seen = page => page.evaluate(([P, K]) => {
  const t = window.__coreForTests, saved = JSON.parse(t.lsRecord('v3:master:syls') || '{}')[t.curSylId()], def = saved || t.SYLLABI['2026']
  return { linesDrawn: document.querySelectorAll('#flowSvg path[id^="lp_"]').length, savedPrerequisites: def.reduce((n, e) => n + (e.prereqs || []).length, 0), [K + ' needs']: def.find(e => e.id === K).prereqs }
}, [P, K])
async function port(page, id, side) {
  const c = await center(ball(page, id)), k = await page.evaluate(() => document.getElementById('viewport').getBoundingClientRect().width / document.getElementById('viewport').getBBox().width)
  return { x: c.x + side * 29 * k, y: c.y }
}
/* the chart round one event: (dx, dy, w, h) from its middle, in screen points */
async function round(page, name, id, [dx, dy, w, h]) {
  await reveal(page, id); await sleep(250)
  const c = await center(ball(page, id)), b = await page.locator('#board').boundingBox()
  const x = Math.max(b.x, c.x + dx), y = Math.max(b.y, c.y + dy)
  await page.screenshot({ path: resolve(SHOTS, name + '.png'), clip: { x, y, width: Math.min(w, b.x + b.width - x), height: Math.min(h, b.y + b.height - y) } })
}
const TOP = [-360, -390, 480, 520], BFM = [-220, -330, 700, 560]
async function join(page, how) {
  await arrangeOn(page); await reveal(page, K); await sleep(300)
  if (how === 'line') {
    await tool(page, 'Line')
    const a = await port(page, P, 1), b = await port(page, K, -1)
    await page.mouse.click(a.x, a.y); await sleep(200)
    await page.mouse.move(b.x, b.y, { steps: 6 }); await page.mouse.click(b.x, b.y)
  } else {
    await tool(page, 'Connect')
    for (const id of [P, K]) { const c = await center(ball(page, id)); await page.mouse.click(c.x, c.y); await sleep(200) }
  }
  await sleep(300)
  if (await saveLit(page)) { await page.click('#saveChanges'); await sleep(400) }
}
async function reset(page, ask) {
  await arrangeOn(page)
  await page.locator('#arrTools button', { hasText: 'Reset layout' }).first().click()
  if (await dlgUp(page)) { if (ask) { say('asks', await dlgText(page)); await page.locator('#dlgModal').screenshot({ path: resolve(SHOTS, 'asks.png') }) } await dlg(page, {}) }
  await sleep(500)
}

const STATES = {
  'before': async page => { await join(page, 'line') },
  'today-after-reset': async page => { await join(page, 'line'); await reset(page, true) },
  'his-line-and-its-prerequisite-gone': async page => { await reset(page, false) },
  'as-shipped': async () => {},
  'as-shipped-his-prerequisite-kept': async page => { await join(page, 'connect') },
}
const only = process.env.ONLY ? process.env.ONLY.split(',') : Object.keys(STATES)
let code = 0
try {
  await Promise.all(only.map(async name => {
    const { browser, ctx, errors } = await open({ size: DESK, tracker: false })
    await ctx.close()   /* the pictures need twice the size, which a window is only given when it is made */
    const page = await (await browser.newContext({ viewport: DESK, deviceScaleFactor: 2 })).newPage()
    page.on('pageerror', e => errors.push('PAGEERROR ' + e.message))
    await page.goto(BASE + '/'); await login(page); await toTracker(page)
    await STATES[name](page)
    /* nothing left picked: a picked line keeps its blue on the ordinary chart ([TRK-PICKED-LINE-STAYS]) */
    if (await arranging(page)) await tool(page, 'Move')
    await arrangeOff(page); await sleep(300)
    await round(page, name + '--top', K, TOP)
    await round(page, name + '--bfm', 'BFM-3', BFM)
    if (/before|today/.test(name)) { await tapBall(page, K); await page.screenshot({ path: resolve(SHOTS, name + '--card.png') }) }
    say(name, { ...await seen(page), errors })
    await browser.close()
  }))
} catch (e) { console.error(e); code = 1 }
await finishWalk(code)
