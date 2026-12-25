// v3 — brief steps 1 to 4: the window at its opening place, dragged left, dragged to the top middle, made large, made small.
// args: page  window-place  width height  days
import { open, saber, nav, pic, say, SCR } from './lib.mjs'
import { openList, lines, press } from './land.mjs'
const [on, place = 'open', w = '1229', h = '800', days = 'Mon,Wed,Fri,Sun'] = process.argv.slice(2)
const { browser, page } = await open({ w: +w, h: +h, state: SCR + '/state4.json' }); page.setDefaultTimeout(6000)
const rows = [], tag = `03-${on}-${place}-${w}`; let bads = 0
const box = () => page.locator('.chgwin').boundingBox()
const drag = async (x0, y0, x1, y1) => { await page.mouse.move(x0, y0); await page.mouse.down(); await page.mouse.move((x0 + x1) / 2, (y0 + y1) / 2, { steps: 4 }); await page.mouse.move(x1, y1, { steps: 4 }); await page.mouse.up(); await page.waitForTimeout(150) }
const size = async (dw, dh) => { const b = await box(); await drag(b.x + b.width - 4, b.y + b.height - 4, b.x + b.width - 4 + dw, b.y + b.height - 4 + dh) }
const move = async (x, y) => { const b = await box(); await drag(b.x + 60, b.y + 15, x + 60, y + 15) }
try {
  await saber(page); await nav(page, on === 'viewsched' ? 'viewsched' : 'editsched'); await openList(page, on)
  if (place === 'left') await move(6, 200)
  if (place === 'top') { await move(420, 2) }
  if (place === 'large') { await move(330, 120); await size(260, 200) }
  if (place === 'small') { await size(-260, -400) }
  if (place === 'middle') { await move(280, 260) }
  const b = await box(); say(on, place, w + 'x' + h, 'window', b)
  const all = (await lines(page)).filter(l => days.split(',').includes(l.day))
  for (const [n, l] of all.entries()) {
    const r = await press(page, l.i), t = l.day + ' ' + l.words; rows.push({ t, r })
    if (on === 'board' && all[n - 1]?.day !== l.day) r.needless = false   // another day was drawn: what stood there before says nothing
    const bad = r.none || !r.winStill || r.needless || r.seen < Math.min(r.best, .999) - .02 || r.over?.some(o => !/ [0-3]x| \d+x[0-3]$/.test(o))
    if ((bad && bads++ < 5) || (!bad && n % 23 === 5)) await page.screenshot({ path: pic(`${tag}-${bad ? 'odd' : 'ok'}-${l.day}-${l.i}`) })
    if (bad) say('  ?', t, '#' + l.i, JSON.stringify({ over: r.over, seen: r.seen, best: r.best, bs: r.bs, moved: r.moved, needless: r.needless, none: r.none, note: r.note, box: r.box, still: r.winStill }))
  }
  const v = rows.map(x => x.r)
  say(`== ${on} ${place} ${w}: ${rows.length} presses; whole and clear ${v.filter(r => r.seen > .995).length}; partly covered ${v.filter(r => r.seen <= .995).length}; nothing lit ${v.filter(r => r.none).length}; moved needlessly ${v.filter(r => r.needless).length}; stayed put as in sight ${v.filter(r => r.moved && !r.moved[0] && !r.moved[1]).length}; worse than the best place ${v.filter(r => r.seen < r.best - .02).length}`)
  const offs = v.filter(r => r.dayLefts).map(r => Math.min(...r.dayLefts.map(Math.abs).map((a, i) => Math.abs(r.dayLefts[i] - 20))))
  if (offs.length) say('days resting off the 20 mark:', offs.filter(o => o > 1).length); say('notes', [...new Set(v.map(r => r.note).filter(Boolean))], 'errors', page.errs)
} catch (e) { say('STOPPED after', rows.length, String(e).slice(0, 500)); await page.screenshot({ path: SCR + '/stop.png' }) } finally { await browser.close() }
