// g-g0-make v1 - walker G, G0: the OLD store made the honest way. On the OLD build (index-BiAznLCM.js, before the guard),
// world `cards`, Saber posts four men out through the Leave War's one-day sheet and TAPS THE LIT CHIP to un-pick it (the
// old "off the manpower, nothing else"): Outlaw (142 aircrew, sign-in) 20 Jan 27; Comet (142 aircrew, no sign-in) 1 Dec 26
// (a date already passed); Widget (142 ground crew, no sign-in) 22 Jan 27; then 149 picked, Falcon (149 aircrew) 25 Jan 27.
// The store is then READ by the page's own storage (no write) and saved as .tmp/n244-g/worlds/oldnone.json.
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import * as G from './g-lib.mjs'
const { say, sleep, TT } = G
say('g-g0-make v1')
const s = await G.open('cards', { old: true })
await G.signIn(s, 'ad')
const TODAY = '2026-12-04'
const made = []
async function postNone(cs, iso, pic) {
  await G.lw(s)
  const pid = await G.pidOf(s, cs)
  if (!pid) { say('  no row for', cs); return null }
  const cell = await G.toCell(s, pid, TODAY)
  await G.bring(s, cell, 800)
  await G.pressAt(s, TT('bid-more'), 500)
  await G.pressAt(s, TT('bid-postout'), 800)
  const a = await G.sheet(s, 'one')
  // the lit chip tapped: on the old build this un-picks it
  const lit = a.chips.find(c => c.includes('*'))
  if (lit) await G.pressAt(s, TT('po-' + lit.split('*')[0]), 500)
  if ((await G.dateOf(s, 'po-date')) !== iso) await G.pickDate(s, TT('po-date'), iso)
  const b = await G.sheet(s, 'one')
  await G.shot(s, pic, await G.sheetBox(s))
  await G.pressAt(s, TT('po-confirm'), 1000)
  const note = await G.noteNow(s)
  if (await G.boxOf(s, TT('bid-cancel'))) { await s.page.keyboard.press('Escape'); await sleep(400) }
  const r = { cs, pid, iso, opened: a, beforePost: b, note }
  say('  made', G.J(r)); made.push(r); return r
}
await postNone('Outlaw', '2027-01-20', 'G0-1-old-outlaw-none')
await postNone('Comet', '2026-12-01', 'G0-2-old-comet-none-past')
await postNone('Widget', '2027-01-22', 'G0-3-old-widget-none')
await G.pick(s, 149)
await postNone('Falcon', '2027-01-25', 'G0-4-old-falcon-none')
await sleep(1500)
// what each man's saved posting holds (a READ of the store)
const profs = await s.page.evaluate(() => Object.keys(localStorage).filter(k => /@profile:(casper|beams|gizmo|fal9)$/.test(k)).map(k => k + ' ' + localStorage.getItem(k)))
say('profiles', profs.join('\n'))
const st = await G.readStore(s)
writeFileSync(resolve(G.TMP, 'worlds/oldnone.json'), JSON.stringify(st))
say('saved', st.origins[0].localStorage.length, 'keys to worlds/oldnone.json; errs', s.errs)
writeFileSync(resolve(G.TMP, 'g0-made.json'), JSON.stringify({ made, profs }, null, 1))
await G.done(s); await G.closeAll()
