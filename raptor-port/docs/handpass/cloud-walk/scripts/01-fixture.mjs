// The week's changes, all made by the board's own boxes and crew list; kept in real storage for the later steps.
import { launch, open, go, pic, sleep, lines } from './lib.mjs'
const build = process.argv[2] || 'new', OUT = process.argv[3]
const b = await launch(); const p = await open(b, { build, w: 1536, h: 860 }); p.setDefaultTimeout(5000)
await go(p, 'editsched')
const board = async di => { await p.evaluate(d => window.openScheduler(d), di); await p.waitForSelector(`#sbBoard [data-bfld^="ap:${di}."], #sbBoard [data-bfld^="dn:${di}."]`); await sleep(300) }
const type = async (k, v) => { if (!k) return; const l = p.locator(`#sbBoard [data-bfld="${k}"]`).first(); await l.click(); await l.fill(v); await l.press('Tab'); await sleep(40) }
const seat = async (slot, person) => {
  // a filled seat takes another man by dragging him from the crew list
  const s = p.locator(`#sbBoard [data-slot="${slot}"]`).first(), c = p.locator(`#sbRoster [data-person="${person}"]:visible`).first()
  await s.scrollIntoViewIfNeeded(); await c.scrollIntoViewIfNeeded()
  const m = r => [r.x + r.width / 2, r.y + r.height / 2], [x, y] = m(await c.boundingBox()), [u, v] = m(await s.boundingBox())
  await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x - 20, y + 5, { steps: 3 }); await p.mouse.move(u, v, { steps: 8 }); await sleep(60); await p.mouse.up(); await sleep(150)
  const now = await p.evaluate(k => window.slotVal(k), slot); if (now !== person) console.log('seat not taken', slot, person, now)
}
const intime = async (di, g, txt) => {
  const l = p.locator(`#sbBoard [data-itline="${di}|${g}|0"]`)
  if (!await l.count()) return console.log('no intime', di, g)
  await l.click(); await p.keyboard.press('ControlOrMeta+a'); await p.keyboard.type(txt); await p.keyboard.press('Tab'); await sleep(100)
}
// Tuesday goes out first, then its changes wait on it
await board(1)
for (const s of ['cur', 'sked', 'plan', 'appr']) {
  const sel = p.locator(`#schedBoard [data-sign="${s}"]`).first()
  await sel.selectOption(await sel.evaluate((e, i) => e.options[i].value, 1 + ['cur', 'sked', 'plan', 'appr'].indexOf(s))); await sleep(100)
}
await p.click('#schedBoard [data-beak="1"]'); await sleep(500)
console.log('published:', await p.evaluate(() => document.querySelector('#schedBoard .verchip')?.textContent))
for (const di of [0, 1, 2, 3, 4]) {
  await board(di)
  const keys = await p.$$eval('#sbBoard [data-bfld]', es => [...new Set(es.map(e => e.dataset.bfld))])
  const last = re => keys.filter(k => re.test(k)).at(-1), first = re => keys.find(k => re.test(k)), day = 'ABCDE'[di]
  await type(first(/^dn:/), 'Orders to read before the first brief ' + day)
  await type(first(/^ap:.*rmks/), 'Main hall ' + day)
  await type(first(/^ap:.*str/), '06:4' + di)
  await type(first(/^ff:.*[.]to$/), '10:4' + di)
  await type(last(/^ff:.*[.]to$/), '13:1' + di)
  await type(first(/^fr:/), 'Lead brief early ' + day)
  await type(last(/^fr:/), 'Tail swap likely ' + day)
  await type(last(/^dr:.*rmks/), 'Covers the late slot ' + day)
  await type(last(/^dr:.*end/), '15:1' + di)
  await type(last(/^sr:.*rmks/), 'Check ride ' + day)
  await type(first(/^gr:.*rmks/), 'Bring the folder ' + day)
  await type(last(/^gr:.*rmks/), 'Room changed ' + day)
  await type(last(/^gn:/), 'Ground note at the foot of the day ' + day)
  if (di === 4) continue   // Friday flies nothing
  await intime(di, 0, `07:1${di} IN TIME FOR ALL CREWS + WEATHER`)
  const fp = (await p.$$eval('#sbBoard [data-slot]', es => es.map(e => e.dataset.slot))).filter(s => /^[0-9].*[.]p$/.test(s))
  await seat(fp[0], ['beams', 'boosh', 'dice', 'split'][di]); await seat(fp.at(-1), ['split', 'salsa', 'nact', 'chaps'][di])
}
await p.click('#sbHist'); await sleep(400)
await p.locator('.chgwin .win-tab', { hasText: 'All changes' }).click()
await p.locator('.chgwin .cw-day', { hasText: 'Week' }).click()
if (build === 'new') await p.locator('.chgwin .fchip', { hasText: 'Everything' }).click()
await sleep(300)
const ls = await lines(p); console.log(ls.length, 'lines\n' + ls.map(l => l.k + ' ' + l.t).join('\n'))
await pic(p, `01-lines-${build}`)
await sleep(600)
await p.context().storageState({ path: OUT, indexedDB: true })
console.log('errors', p.errs)
await b.close()
