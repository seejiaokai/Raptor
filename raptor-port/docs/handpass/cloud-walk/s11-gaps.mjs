// v1 — what the other scripts left: a Live Checks line's change (a hidden warning) on the Board and the week; ALL AVAIL on the other side; the foot bar dragged; the member. args: part
import { open, saber, ranger, nav, pic, say, SCR } from './lib.mjs'
import { openList, lines, press } from './land.mjs'
import { createRequire } from 'node:module'
const [part = 'checks', on = 'editsched'] = process.argv.slice(2), phone = part === 'memberphone' || part === 'checksphone'
const { browser, page } = await open({ state: SCR + (part.startsWith('checks') ? '/state5.json' : '/state4.json'), phone, engine: phone ? 'webkit' : 'chrome' }); page.setDefaultTimeout(6000)
const S = r => JSON.stringify({ t: r.text, over: r.over, seen: r.seen, best: r.best, box: r.box, moved: r.moved, none: r.none, still: r.winStill, note: r.note || undefined })
const bad = r => r.none || r.seen < Math.min(.99, r.best - .02) || r.over?.some(o => !/ [0-3]x| \d+x[0-3]$/.test(o))
const drag = async (x0, y0, x1, y1) => { await page.mouse.move(x0, y0); await page.mouse.down(); await page.mouse.move(x1, y1, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(200) }
try {
  if (part.startsWith('member')) { await ranger(page); await nav(page, 'viewsched') } else { await saber(page); await nav(page, on === 'viewsched' ? on : 'editsched') }
  if (part.startsWith('checks')) {
    await openList(page, on, 2); const all = await lines(page), l = all.find(x => x.key.startsWith('warnline') || /warning/i.test(x.words)); say(on, 'the hidden warning’s line', l?.words, l?.key.slice(0, 20))
    const go = async n => { const r = await press(page, l.i, { tap: phone }); say(n, S(r)); await page.screenshot({ path: pic(`11-${on}-${part}-${n.replace(/\W/g, '')}`) }); await page.waitForTimeout(1700) }
    await go('the window where it opens'); await go('pressed again')
    if (!phone) { let b = await page.locator('.chgwin').boundingBox(); await drag(b.x + b.width - 4, b.y + b.height - 4, b.x + b.width - 260, b.y + b.height - 400); await go('made small'); b = await page.locator('.chgwin').boundingBox(); await drag(b.x + 60, b.y + 15, 80, 300); await go('moved to the left'); b = await page.locator('.chgwin').boundingBox(); await drag(b.x + b.width - 4, b.y + b.height - 4, 780, 780); await go('large, on the left') }
  }
  if (part === 'avail') {
    const a = page.locator('#eWeek [data-fill="a:3.0.+"]').first(); await a.scrollIntoViewIfNeeded(); await a.click(); await page.waitForTimeout(250); await page.locator('.rpuck[data-person="allavail"]:visible').first().click(); await page.waitForTimeout(300); await page.keyboard.press('Escape')
    await openList(page, on); let b = await page.locator('.chgwin').boundingBox(); await drag(b.x + 60, b.y + 15, 80, 135)
    await page.evaluate(() => { const w = document.querySelector('#eWeek'), e = w.querySelector('.day[data-day="3"]'); w.scrollTo({ left: w.scrollLeft + e.getBoundingClientRect().left - 420, behavior: 'instant' }); scrollTo({ top: scrollY + e.querySelector('[data-oilsent]').getBoundingClientRect().top - 300, behavior: 'instant' }) }); await page.waitForTimeout(500); await page.locator('#eWeek .day[data-day="3"] [data-oilsent]').first().click(); await page.waitForSelector('.availwin:not([hidden])')
    say('windows', await page.locator('.chgwin').boundingBox(), await page.locator('.availwin').boundingBox()); const all = (await lines(page)).filter(l => ['Tue', 'Thu', 'Sun'].includes(l.day)); let n = 0
    for (const l of all) { const r = await press(page, l.i); if (bad(r)) { n++; if (n < 5) { say('  ?', l.day, l.words.slice(0, 44), S(r)); await page.screenshot({ path: pic(`11-avail-sides-${n}`) }) } } } say('one each side:', all.length, 'presses,', n, 'odd'); await page.screenshot({ path: pic('11-avail-sides') })
  }
  if (part.startsWith('member')) {
    await openList(page, 'viewsched'); const all = (await lines(page)).filter(l => ['Mon', 'Wed', 'Fri', 'Sun'].includes(l.day)); say('the member sees', all.length, 'places'); let n = 0
    for (const l of all) { const r = await press(page, l.i, { tap: phone }); if (bad(r)) { n++; if (n < 5) say('  ?', l.day, l.words.slice(0, 44), S(r)) } } say('member', phone ? 'phone' : 'desktop', n, 'odd'); await page.screenshot({ path: pic(`11-${part}`) })
  }
  say('errors', page.errs.slice(0, 3))
} catch (e) { say('STOPPED', String(e).slice(0, 300)); await page.screenshot({ path: SCR + '/stop11.png' }) } finally { await browser.close() }
if (part === 'avail') {   // the bar at the foot, dragged: the test browser hides scroll bars unless told not to
  const { chromium } = createRequire(process.cwd() + '/package.json')('playwright'), b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', ignoreDefaultArgs: ['--hide-scrollbars'] })
  try {
    const p = await (await b.newContext({ viewport: { width: 1229, height: 800 }, timezoneId: 'Etc/GMT-8', storageState: SCR + '/state4.json' })).newPage(); await p.clock.install({ time: new Date('2026-07-13T09:00:00+08:00') }); await p.goto('http://localhost:4610/'); await saber(p); await nav(p, 'viewsched'); await openList(p, 'viewsched')
    const l = (await lines(p)).find(x => x.day === 'Tue' && x.words.includes('LAST JET')); await press(p, l.i); const at = () => p.evaluate(() => [Math.round(document.querySelector('#vWeek').scrollLeft), document.querySelector('.hs-track').scrollLeft]), was = await at()
    const t = await p.locator('.hs-track').boundingBox(), d = await p.evaluate(() => { const e = document.querySelector('.hs-track'); return [e.scrollLeft, e.scrollWidth, e.clientWidth, e.offsetHeight - e.clientHeight] }), x = t.x + t.width * (d[0] + d[2] / 2) / d[1], y = t.y + t.height - 5
    await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 160, y, { steps: 12 }); await p.mouse.up(); await p.waitForTimeout(900); say('the foot bar dragged after a landing: bar height', d[3], 'the week', was, '→', await at()); await p.screenshot({ path: pic('11-footbar-dragged') })
  } catch (e) { say('foot bar STOPPED', String(e).slice(0, 200)) } finally { await b.close() }
}
