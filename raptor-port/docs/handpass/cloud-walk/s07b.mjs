import * as L from './lib.mjs'
const w = process.argv[2]
L.begin('s07b-' + w)
await L.base()
const V = '#eWeek [data-itline="0|0|0"]', head = p => p.locator('#eWeek .day[data-day="0"] .day-head').innerText().then(t => t.split(String.fromCharCode(10)).join(' '))
/* D98 with words the app itself wrote: the line typed, the day published, changed and typed back */
if (w === 'd98') await L.one('typed back to what was published', async p => {
  await L.toDate(p, '2026-07-20'); await L.type(p, V, 'VL IN TIME 0530'); await p.keyboard.press('Tab'); await p.waitForTimeout(400); L.log('   published', await L.publish(p), await head(p))
  await L.type(p, V, 'VL IN TIME 0500'); await L.swipe(p, 'back'); await L.toDate(p, '2026-07-20'); L.log('   changed', await head(p)); await L.pic(p, 'pending'); L.check(/1\s?pending/.test(await head(p)), 'one pending', await head(p))
  await L.type(p, V, 'VL IN TIME 05:30'); await L.swipe(p, 'back'); await L.toDate(p, '2026-07-20'); L.log('   typed back', await head(p)); await L.pic(p, 'typed-back'); L.check(!/pending/.test(await head(p)), 'nothing pending', await head(p))
  const d = await (await L.toDate(p, '2026-07-13'), L.land(p, '13')); L.check(!d.length, '13 Jul as it was', d)
})
/* the demo's own line (stored 0540H) typed back as it is drawn, with no change of week: is it the swipe or the demo's words? */
if (w === 'demo') await L.one("the demo's own line typed back, no swipe", async p => {
  await L.toDate(p, '2026-07-20'); L.log('   published', await L.publish(p)); await L.type(p, V, 'VL IN TIME 0500'); await p.keyboard.press('Tab'); await p.waitForTimeout(400); await L.type(p, V, '05:40H: FIRST WAVE VL IN TIME + WX/NOTAMS'); await p.keyboard.press('Tab'); await p.waitForTimeout(400)
  L.log('   typed back, never swiped', await head(p)); await L.pic(p, 'demo-typed-back'); await L.toDate(p, '2026-07-13'); await L.toDate(p, '2026-07-20'); L.log('   and after going to 13 Jul and back by the calendar', await head(p)); await L.pic(p, 'demo-away-and-back')
})
if (w === 'cross') await L.one('two weeks in one breath', async p => {
  await L.toDate(p, '2026-07-27'); await L.at(p, '#eWeek [data-sbday="0"]').tap(); await p.waitForTimeout(600); await L.at(p, '#sbBoard [data-wvadd="0"]').tap(); await p.waitForTimeout(400); await p.locator('.wavemenu .wm-row button').first().tap(); await p.waitForTimeout(500); await L.at(p, '#sbDone').tap(); await p.waitForTimeout(500)
  await L.at(p, '#eWeek .day[data-day="0"] [data-itadd]').tap(); await p.waitForTimeout(500); await p.keyboard.press('Control+A'); await p.keyboard.type('IN TIME 0930'); await p.waitForTimeout(150); await L.pic(p, 'held')
  const y = await L.bareY(p), seen = []; for (let i = 0; i < 16 && !/Jul 13/.test(await L.mon(p)); i++) { await L.finger(p, L.across(80, 230, (await L.bareY(p)) || y, 6), { step: 14, rest: 50 }); await p.waitForTimeout(150); seen.push((await L.mon(p)).slice(7, 13)); }
  L.log('   Mondays seen', seen.join()); await L.still(p); await L.pic(p, 'landed'); const d13 = await L.land(p, '13'); L.check(/Jul 13/.test(await L.mon(p)) && await L.caret(p) === 'none' && !d13.length, 'two weeks crossed, no caret, 13 Jul as it was', [await L.mon(p), await L.caret(p), d13])
  const r = await L.both(p, 'x', { weeks: ['27', '20', '13'] }); L.check(!r['13'].length && !r['20'].length && L.itOnly(r['27']).length === 1 && r['27'].some(x => x.includes('IN TIME 09:30')) && r.kept, 'saved on 27 Jul once', L.itOnly(r['27'])); L.log('   errors', p.errs)
})
/* the finger's slide on the board's days with no caret anywhere, and with one: does a finger slide work here at all? */
if (w === 'finger') for (const caret of [0, 1]) await L.one('finger slide, caret ' + caret, async p => {
  await L.toDate(p, '2026-07-20'); await L.at(p, '#eWeek [data-sbday="0"]').click(); await p.waitForTimeout(600); if (caret) await L.type(p, '#schedBoard [data-itline="0|0|0"]', 'VL IN TIME 0500')
  await p.evaluate(() => { window.__ev = []; for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) window.addEventListener(t, e => window.__ev.push(t.slice(7) + ':' + Math.round(e.clientX)), true) })
  const bx = async d => { const b = await L.at(p, `#schedBoard [data-sbtab="${d}"]`).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }; const a = await bx(0), z = await bx(2)
  await L.finger(p, L.across(a[0], z[0] - a[0], a[1], 12), { step: 30, rest: 150 }); await p.waitForTimeout(700)
  L.log('   events', await p.evaluate(() => window.__ev.join(' ').slice(0, 300))); const b = await p.evaluate(() => ({ head: document.querySelector('#schedBoard .sbday.on').innerText, it: [...document.querySelectorAll('#schedBoard [data-itline]')].map(e => e.dataset.itline) })); L.log('   landed', b); await L.pic(p, 'finger' + caret)
  L.check(/Wed/.test(b.head) && b.it.every(x => x.startsWith('2|')), 'Wednesday over Wednesday', b)
}, { phone: false, touch: true })
await L.closeAll()
