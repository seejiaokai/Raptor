// v2 — brief step 8 on a desktop: pressed twice fast; pressed and scrolled at once; ALL AVAIL's window open too; the last day; a part-day rest, then the arrows. args: page  part
import { open, saber, nav, pic, say, SCR } from './lib.mjs'
import { openList, lines, press } from './land.mjs'
const [on = 'editsched', part = 'fast'] = process.argv.slice(2), id = on === 'viewsched' ? '#vWeek' : '#eWeek'
const { browser, page } = await open({ state: SCR + '/state4.json' }); page.setDefaultTimeout(6000)
const S = r => JSON.stringify({ t: r.text, over: r.over, seen: r.seen, best: r.best, box: r.box, pan: r.pan, moved: r.moved, none: r.none, note: r.note || undefined })
const week = () => page.evaluate(async id => { const w = document.querySelector(id); let l = NaN, n = 0; for (let i = 0; i < 80 && n < 5; i++) { n = w.scrollLeft === l ? n + 1 : 0; l = w.scrollLeft; await new Promise(r => setTimeout(r, 60)) } return Math.round(l) }, id)
try {
  await saber(page); await nav(page, on === 'viewsched' ? on : 'editsched')
  if (part === 'avail') {
    // ALL AVAIL dropped on Thursday's programme from the crew list, then its count pressed
    const a = page.locator('#eWeek [data-fill="a:3.0.+"]').first(); await a.scrollIntoViewIfNeeded(); await a.click(); await page.waitForTimeout(250)
    await page.locator('.rpuck[data-person="allavail"]:visible').first().click(); await page.waitForTimeout(300); await page.keyboard.press('Escape')
    await page.locator('#eWeek .day[data-day="3"] [data-oilsent]').first().click(); await page.waitForSelector('.availwin:not([hidden])')
    say('ALL AVAIL window', await page.locator('.availwin').boundingBox())
  }
  await openList(page, on); const all = await lines(page), f = (d, w) => all.find(l => l.day === d && l.words.includes(w))
  if (part === 'fast') {
    const L = [f('Mon', 'LAST JET'), f('Wed', 'KEYS WITH'), f('Sun', 'KEYS WITH'), f('Tue', 'Wave · WAVE 1')]
    for (const l of L) { await page.locator('.chgwin .cw-l').nth(l.i).scrollIntoViewIfNeeded(); await page.locator('.chgwin .cw-l').nth(l.i).dblclick({ position: { x: 60, y: 8 } }); const r = await press(page, l.i); say('double press', l.words.slice(0, 40), S(r), 'rings', await page.locator('.chgflash').count()) }
    // two different lines, 40 ms apart, by the page's own clicks
    for (const [a, b] of [[L[0], L[2]], [L[2], L[0]], [L[1], L[3]]]) {
      const at = await page.evaluate(async ([a, b]) => { const B = document.querySelectorAll('.chgwin .cw-l'), w = ms => new Promise(r => setTimeout(r, ms)); B[a].click(); await w(40); window.__lit = null; B[b].click(); await w(1100); const e = document.querySelectorAll('.chgflash'), q = e[0]?.getBoundingClientRect(), c = document.querySelector('.chgwin').getBoundingClientRect(); return { rings: e.length, text: (e[0]?.value ?? e[0]?.innerText ?? '').slice(0, 24), box: q && [q.left, q.top, q.width, q.height].map(Math.round), under: !!q && q.right + 3 > c.left && q.left - 3 < c.right && q.bottom + 3 > c.top && q.top - 3 < c.bottom, off: !!q && (q.top < 100 || q.bottom > innerHeight - 35) } }, [a.i, b.i])
      say('two lines 40 ms apart', a.words.slice(0, 30), '|', b.words.slice(0, 30), at); await page.waitForTimeout(1500)
    }
    // a press, and the wheel turned at the same moment
    for (const l of L) { const b = page.locator('.chgwin .cw-l').nth(l.i); await b.scrollIntoViewIfNeeded(); await b.click({ position: { x: 60, y: 8 } }); await page.mouse.move(300, 450); for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, 120); await page.waitForTimeout(25) } await page.waitForTimeout(1200)
      const s = await page.evaluate(() => { const q = window.__lit?.getBoundingClientRect(); return { y: Math.round(scrollY), box: q && [q.left, q.top].map(Math.round), rings: document.querySelectorAll('.chgflash').length } }); await page.waitForTimeout(700); const r = await press(page, l.i); say('pressed and scrolled', l.words.slice(0, 36), s, 'then pressed again', S(r)) }
  }
  if (part === 'last') {
    const sun = all.filter(l => l.day === 'Sun'); let bad = 0
    for (const l of [...sun, ...sun.slice().reverse()]) { const r = await press(page, l.i); if (r.over?.length || r.seen < .99) { bad++; say('  ?', l.words.slice(0, 50), S(r)) } } say('last day:', sun.length * 2, 'presses,', bad, 'not clear; the week rests at', await week()); await page.screenshot({ path: pic(`08-${on}-lastday`) })
    // the very long day: Monday's first and last, one after the other
    const mon = all.filter(l => l.day === 'Mon'); for (const l of [f('Mon', 'Day note'), f('Mon', 'Grit'), f('Mon', 'Day note'), f('Mon', 'Grit')]) { const r = await press(page, l.i); say('long day', l.words.slice(0, 24), S(r)) } await page.screenshot({ path: pic(`08-${on}-longday`) })
  }
  if (part === 'part') {
    // the window large in the middle: the week may rest part of a day; the arrows, the foot buttons and a page switch after it
    const box = async () => page.locator('.chgwin').boundingBox(), drag = async (x0, y0, x1, y1) => { await page.mouse.move(x0, y0); await page.mouse.down(); await page.mouse.move(x1, y1, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(150) }
    let b = await box(); await drag(b.x + 60, b.y + 15, 390, 135); b = await box(); await drag(b.x + b.width - 4, b.y + b.height - 4, b.x + b.width + 256, b.y + b.height + 196)
    for (const k of ['next', 'prev', 'foot next', 'foot prev']) {
      const r = await press(page, f('Wed', 'CX DUE').i); const p = await week(); if (k === 'next') await page.screenshot({ path: pic(`08-${on}-partday`) })
      if (k === 'next') { const e = await page.evaluate(() => { const n = document.querySelector('#weekPrev').getBoundingClientRect(), q = window.__lit.getBoundingClientRect(); return { arrow: [n.left, n.top, n.width, n.height].map(Math.round), box: [q.left, q.top, q.width, q.height].map(Math.round) } }); say('the arrow over the box', e) }
      if (k.startsWith('foot')) await page.locator('.hscroll.on button').nth(k.endsWith('next') ? 1 : 0).click(); else { const q = await page.locator(k === 'next' ? '#weekNext' : '#weekPrev').boundingBox(); await page.mouse.click(k === 'next' ? q.x + q.width - 4 : q.x + 4, q.y + 40) }
      const to = await week(); say(k, 'from', p, 'to', to, 'whole day?', to % 564 === 0, S(r)); await page.mouse.move(700, 60)
    }
  }
  if (part === 'avail') {
    const a = await page.locator('.availwin').boundingBox(), c = await page.locator('.chgwin').boundingBox(); say('both windows', a, c); let bad = 0, n = 0
    const run = async name => { for (const l of all.filter(l => ['Tue', 'Thu', 'Sun'].includes(l.day))) { const r = await press(page, l.i); n++; if (r.over?.some(o => !/ [0-3]x| \d+x[0-3]$/.test(o)) || r.seen < Math.min(.99, r.best - .02)) { bad++; if (bad < 7) { say('  ?', name, l.day, l.words.slice(0, 40), S(r)); await page.screenshot({ path: pic(`08-${on}-avail-${bad}`) }) } } } say(name, n, 'presses', bad, 'odd') }
    await run('both at the right'); const b = await page.locator('.availwin .win-bar, .availwin .win-grip').first().boundingBox(); await page.mouse.move(b.x + 30, b.y + 10); await page.mouse.down(); await page.mouse.move(60, 260, { steps: 6 }); await page.mouse.up(); say('ALL AVAIL moved left', await page.locator('.availwin').boundingBox()); await run('one each side'); await page.screenshot({ path: pic(`08-${on}-avail-sides`) })
  }
  say('errors', page.errs.slice(0, 3))
} catch (e) { say('STOPPED', String(e).slice(0, 400)); await page.screenshot({ path: SCR + '/stop8.png' }) } finally { await browser.close() }
