// v2 — brief step 1: the window at its opening place and size; every pressable change of the week, pressed in turn by a real click.
// args: page(viewsched|editsched|board) width height [from the last place | start]
import { open, saber, nav, pic, say, SCR } from './lib.mjs'
import { openList, lines, press, tally } from './land.mjs'
const [on, w = '1229', h = '800', days = 'Mon,Tue,Wed,Thu,Fri,Sat,Sun'] = process.argv.slice(2)
const { browser, page } = await open({ w: +w, h: +h, state: SCR + '/state.json' }); page.setDefaultTimeout(6000)
const rows = []; const shot = new Set()
try {
  await saber(page); await nav(page, on === 'viewsched' ? 'viewsched' : 'editsched')
  await openList(page, on)
  const b = await page.locator('.chgwin').boundingBox(); say(on, w + 'x' + h, 'the window opens at', b)
  const all = (await lines(page)).filter(l => days.split(',').includes(l.day)); say(all.length, 'places to press')
  for (const l of all) {
    const r = await press(page, l.i)
    const bad = r.none || r.over.length || r.hit < 9 || !r.winStill; rows.push({ t: l.day + ' ' + l.words, r, bad })
    const kind = l.key.split(':')[0].replace(/^\d.*/, 'man')
    if (bad && rows.filter(x => x.bad).length < 7) await page.screenshot({ path: pic(`02-${on}-${w}-bad-${l.day}-${kind}-${l.i}`) })
    else if (!shot.has(kind + l.day) && ['Mon', 'Wed', 'Sun'].includes(l.day) && ['fr', 'it', 'dr', 'gr', 'man', 'dn'].includes(kind) && w === '1229' && !(shot.size % 3)) await page.screenshot({ path: pic(`02-${on}-${w}-${l.day}-${kind}`) })
    shot.add(kind + l.day)
    await page.waitForTimeout(20)
  }
  tally(on + ' ' + w, rows)
  if (on !== 'board') say('where the days came to rest (offset of the nearest day from the week edge):', [...new Set(rows.filter(x => x.r.dayLefts).map(x => Math.min(...x.r.dayLefts.filter(v => v > -300).map(v => v)) ))])
  say('notes raised:', [...new Set(rows.map(x => x.r.note).filter(Boolean))]); say('errors', page.errs)
} catch (e) { say('STOPPED', String(e).slice(0, 500)); tally('so far', rows); await page.screenshot({ path: SCR + '/stop-' + on + '.png' }) } finally { await browser.close() }
