// Step 2: a phone, the crew list pulled out, a man picked in it and not; a line pressed. The list goes, the change shows, the list comes back, the man still pickable.
// usage: s2-crew <new|main> <chrome|webkit> <edit|board> <state>
import { start, show, hist, unbar, go1, row, pic, sleep } from './kit.mjs'
const [, , build, engine, pg, state] = process.argv
const p = await start({ build, engine, w: 402, h: 780, phone: true, state }), T = `s2-${build}-${engine}-${pg}`
await show(p, pg, 2); await hist(p)
const root = pg === 'board' ? '#schedBoard' : '#eWeek, .page'
const tab = p.locator(pg === 'board' ? '#schedBoard .ros-tab' : '#rosTab').first(), out = () => p.evaluate(() => document.body.classList.contains('ros-open'))
const men = pg === 'board' ? '#sbRoster' : '.eroster'
const picked = () => p.evaluate(() => [...document.querySelectorAll('.puck.sel, .rpuck.sel')].filter(e => e.offsetHeight).map(e => e.dataset.person).filter((x, i, a) => a.indexOf(x) === i).join(','))
const pull = async () => { if (await p.locator('.chgwin:not(.bar) .win-hide').count()) await p.locator('.chgwin .win-hide').tap().catch(() => {}); await sleep(150); if (!await out()) await tab.tap(); await sleep(450) }
let i = 0
for (const [re, pick] of [[/^fr:2/, false], [/^gr:2.*rmks/, true], [/^2[.].*[.]p$/, false], [/^it:2/, true], [/^dn:2/, false], [/^gr:0.*rmks/, true]]) {
  await pull(); const wasOut = await out(); let man = ''
  if (pick) { await p.locator(`${men} [data-person="chaps"]:visible`).first().tap(); await sleep(250); man = await picked() }
  if (i < 2) await pic(p, `${T}-${i}-before`)
  const stillOut = await out(); await unbar(p); if (i < 2) await pic(p, `${T}-${i}-window`)
  const r = await go1(p, re), after = await out()
  await row(p, `crew out ${wasOut}/${stillOut} picked "${man}" > after ${after}`, r, `${T}-${i}-after`, i < 4)
  // the list pulled out again; a man still pickable
  await pull(); const again = await out(); await p.locator(`${men} [data-person="slash"]:visible`).first().tap().catch(e => console.log('tap a man FAILED', String(e).slice(0, 90))); await sleep(250)
  console.log('  pulled out again', again, 'picked now', await picked()); if (i === 1) await pic(p, `${T}-${i}-again`)
  await p.locator(`${men} [data-person="slash"]:visible`).first().tap().catch(() => {}); await sleep(150); i++
}
console.log('# errors', p.errs.join(';')); await p.b.close()
