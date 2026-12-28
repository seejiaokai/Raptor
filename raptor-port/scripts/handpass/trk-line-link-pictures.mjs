/* [TRK-LINE-LOSES-LINK] (28 Dec 26) — the pictures of what a person newly meets once the line fix is built, before it is built (his
   D1625): Reset layout's question in its new words, the loop hint for a drawn line, and a line that goes with its prerequisite.
     HP_SHOTS=<folder on D> WALK_PORT=auto node --import ./scripts/pc-browser.mjs scripts/handpass/trk-line-link-pictures.mjs
   The real app throughout. Only two things are put in by hand, both words in the app's own boxes: the question's text and the hint's.
   Prints what it read; it judges nothing. */
import { resolve } from 'node:path'
import { open, BASE, SHOTS, login, toTracker, dlgUp, dlgText, dlg, tool, arrangeOn, arrangeOff, arranging, saveLit, sleep, center, ball, reveal, DESK, PHONE, finishWalk } from './trk-w1-lib.mjs'

const P = 'ACG-05', K = 'ACG-07'
const say = (k, v) => console.log(k + ': ' + (typeof v === 'string' ? v : JSON.stringify(v)))
const FIRST = 'Reset this syllabus back to the course-map layout?\n\n'
const ONE = FIRST + 'This puts every box back where the map has it AND deletes the 1 line added to this chart. Any prerequisites it created stay. The chart’s own lines come back as they were first drawn.'
const NONE = FIRST + 'This puts every box back where the map has it. The chart’s own lines come back as they were first drawn.'
const pic = (page, name) => page.screenshot({ path: resolve(SHOTS, name + '.png') })

async function port(page, id, side) {
  const c = await center(ball(page, id)), k = await page.evaluate(() => document.getElementById('viewport').getBoundingClientRect().width / document.getElementById('viewport').getBBox().width)
  return { x: c.x + side * 29 * k, y: c.y }
}
async function drawLine(page, from, to, save = true) {
  await arrangeOn(page); await reveal(page, to); await sleep(300)
  await tool(page, 'Line')
  const a = await port(page, from, 1), b = await port(page, to, -1)
  await page.mouse.click(a.x, a.y); await sleep(200)
  await page.mouse.move(b.x, b.y, { steps: 6 }); await page.mouse.click(b.x, b.y); await sleep(300)
  if (save && await saveLit(page)) { await page.click('#saveChanges'); await sleep(400) }
}
/* the chart round K, the size the last page showed */
async function round(page, name) {
  await reveal(page, K); await sleep(250)
  const c = await center(ball(page, K)), b = await page.locator('#board').boundingBox()
  const x = Math.max(b.x, c.x - 360), y = Math.max(b.y, c.y - 390)
  await page.screenshot({ path: resolve(SHOTS, name + '.png'), clip: { x, y, width: Math.min(480, b.x + b.width - x), height: Math.min(520, b.y + b.height - y) } })
}
async function question(page, name) {
  await arrangeOn(page)
  await page.locator('#arrTools button', { hasText: 'Reset layout' }).first().click()
  if (!await dlgUp(page)) throw Error('no question')
  say(name + ' asks today', await dlgText(page))
  await page.locator('#dlgModal').screenshot({ path: resolve(SHOTS, name + '--today.png') })
  for (const [k, words] of [['one', ONE], ['none', NONE]]) {
    await page.evaluate(w => { document.querySelector('#dlgMsg').textContent = w }, words); await sleep(150)
    await page.locator('#dlgModal').screenshot({ path: resolve(SHOTS, `${name}--${k}.png`) })
    if (k === 'one') await pic(page, name + '--one-whole')
  }
  await dlg(page, { ok: false })
}

const STATES = {
  'question-desktop': async page => { await drawLine(page, P, K); await question(page, 'question-desktop') },
  'question-phone': async page => { await arrangeOn(page); await question(page, 'question-phone') },
  /* ACG-07 needs ACG-06: a line back from ACG-07 to ACG-06 closes a circle. Today it is drawn, with no prerequisite and no word */
  'loop': async page => {
    await arrangeOn(page); await reveal(page, K); await sleep(300); await tool(page, 'Line'); await sleep(200)
    await page.evaluate(w => { document.querySelector('#arrhint').textContent = w }, 'That would create a loop.'); await sleep(100)
    await pic(page, 'loop--new')
    await tool(page, 'Move'); await tool(page, 'Line')
    await drawLine(page, K, 'ACG-06', false)
    say('hint today', await page.locator('#arrhint').innerText()); await pic(page, 'loop--today')
  },
  'line-goes': async page => {
    await drawLine(page, P, K)
    await tool(page, 'Move'); await arrangeOff(page); await sleep(300); await round(page, 'line-goes--before')
    await arrangeOn(page); await tool(page, 'Text'); await reveal(page, K); await sleep(200)
    const c = await center(ball(page, K)); await page.mouse.dblclick(c.x, c.y); await page.waitForSelector('#edLinks', { timeout: 4000 })
    say('Prereq links', await page.locator('#edLinks').inputValue()); await pic(page, 'line-goes--window')
    await page.fill('#edLinks', 'ACG-06'); await page.click('#edSave'); await sleep(400)
    if (await saveLit(page)) { await page.click('#saveChanges'); await sleep(400) }
    await tool(page, 'Move'); await arrangeOff(page); await sleep(300); await round(page, 'line-goes--today')
  },
  'line-goes-new': async page => { await round(page, 'line-goes--new') },
}
const only = process.env.ONLY ? process.env.ONLY.split(',') : Object.keys(STATES)
let code = 0
try {
  await Promise.all(only.map(async name => {
    const phone = /phone/.test(name), size = phone ? PHONE : DESK
    const { browser, ctx, errors } = await open({ size, tracker: false })
    await ctx.close()
    const page = await (await browser.newContext({ viewport: size, deviceScaleFactor: 2, hasTouch: phone, isMobile: phone })).newPage()
    page.on('pageerror', e => errors.push('PAGEERROR ' + e.message))
    await page.goto(BASE + '/'); await login(page); await toTracker(page)
    await STATES[name](page)
    if (!phone && await arranging(page)) say(name, 'still arranging')
    say(name + ' errors', errors)
    await browser.close()
  }))
} catch (e) { console.error(e); code = 1 }
await finishWalk(code)
