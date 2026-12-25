import * as L from './lib.mjs'
L.begin('s01b')
const V = '#eWeek [data-itline="0|0|0"]'
await L.base()
// the swipe begun on the line itself: does the browser leave the app, and are the words kept?
for (const [name, on] of [['online', 1], ['online-again', 1], ['bare-again', 0]]) await L.one(name, async p => {
  await L.toDate(p, '2026-07-20'); await L.type(p, V, 'VL IN TIME 0500')
  const nav = []; p.on('framenavigated', f => nav.push(f.url()))
  if (!on) await L.swipe(p, 'back'); else { const b = await L.at(p, V).boundingBox(); L.log('   line at', b); await L.finger(p, L.across(80, 230, b.y + b.height / 2)) }
  await p.waitForTimeout(900); L.log('   navigated:', nav); await L.pic(p, name + '-landed')
  if (nav.length) { await p.goForward(); await p.waitForTimeout(1200); L.log('   forward to', p.url()); if (await p.locator('#luser').isVisible()) await L.login(p); await L.go(p, 'editsched') }
  const r = await L.both(p, name, { reloadToo: false })
  L.check(L.itOnly(r['20']).length === 1 && r['20'].length === 2 && !r['13'].length, 'words on Mon 20 only', { 20: r['20'], 13: r['13'] })
})
await L.closeAll()
