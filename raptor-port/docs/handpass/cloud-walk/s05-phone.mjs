// v3 — brief step 5: a phone (402 by 874), the window down to its bar; the ring cropped close; the day before and after.
// args: page  days  engine(webkit|chrome)
import { open, saber, nav, pic, say, SCR } from './lib.mjs'
import { openList, lines, press } from './land.mjs'
const [on, days = 'Mon,Wed,Sun', engine = 'webkit', name = ''] = process.argv.slice(2)
const { browser, page } = await open({ phone: true, engine, state: SCR + '/state4.json' }); page.setDefaultTimeout(6000)
const rows = [], shots = new Set(); let bads = 0
try {
  say(engine, browser.version()); await saber(page); await nav(page, on === 'viewsched' ? 'viewsched' : 'editsched'); await openList(page, on)
  await page.screenshot({ path: pic(`05${name}-${on}-panel`) })
  const all = (await lines(page)).filter(l => days.split(',').includes(l.day)); say(all.length, 'places')
  for (const l of all) {
    const r = await press(page, l.i, { tap: true }), t = l.day + ' ' + l.words, kind = l.key.split(':')[0].replace(/^[\d x].*/, 'man'); rows.push({ t, r })
    const bad = r.none || r.seen < Math.min(r.best, .999) - .02 || r.over?.some(o => !/ [0-3]x| \d+x[0-3]$/.test(o))
    if (bad) say('  ?', t, '#' + l.i, JSON.stringify({ over: r.over, seen: r.seen, best: r.best, bs: r.bs, moved: r.moved, none: r.none, note: r.note, box: r.box }))
    if ((bad && bads++ < 6) || (!shots.has(kind) && !r.none)) {
      shots.add(kind); await page.screenshot({ path: pic(`05${name}-${on}-${bad ? 'odd' : 'ok'}-${l.day}-${kind}-${l.i}`) })
      if (r.box && r.box[1] < 840 && r.box[1] > -10) { const [x, y, w, h] = r.box, X = Math.max(0, x - 14), Y = Math.max(0, y - 14); await page.screenshot({ path: pic(`05${name}-${on}-ring-${l.day}-${kind}-${l.i}`), clip: { x: X, y: Y, width: Math.min(402 - X, w + 28), height: Math.min(874 - Y, h + 28) } }) }
    }
  }
  const v = rows.map(x => x.r)
  say(`== phone ${on}: ${rows.length} presses; whole and clear ${v.filter(r => r.seen > .995).length}; partly ${v.filter(r => r.seen <= .995).length}; nothing lit ${v.filter(r => r.none).length}; needless ${v.filter(r => r.needless).length}; stayed put ${v.filter(r => r.moved && !r.moved[0] && !r.moved[1]).length}; worse than best ${v.filter(r => r.seen < r.best - .02).length}`)
  say('the shown day off its rest place:', v.filter(r => r.dayLefts && !r.dayLefts.some(d => Math.abs(d) <= 1)).length, 'notes', [...new Set(v.map(r => r.note).filter(Boolean))], 'errors', page.errs.slice(0, 4))
} catch (e) { say('STOPPED after', rows.length, String(e).slice(0, 500)); await page.screenshot({ path: SCR + '/stop-phone.png' }) } finally { await browser.close() }
