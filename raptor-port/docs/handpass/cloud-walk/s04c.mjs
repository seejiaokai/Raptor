import * as L from './lib.mjs'
const tag = process.argv[2] || 'now'
L.begin('s04c-' + tag)
await L.base()
const B = await L.base()
/* the week as it stands ON SCREEN the moment it is landed on, against how it always was */
const land = async (p, w) => L.diff(B[w], await L.snap(p))
const to6 = async p => { for (let i = 0; i < 9 && !(await p.evaluate(() => document.elementFromPoint(200, 150)?.closest('.day')?.dataset.day === '6')); i++) await L.swipe(p, 'on', { dx: 180 }) }
const cases = [
  ['callsign, 20 back to 13', '20', '13', 'ff:0.0.0.cs', 'UR'], ['title, 20 back to 13', '20', '13', 'wl:0.0', 'DAWN WAVE'], ['duty role, 20 back to 13', '20', '13', 'dr:0.0.0.role', 'SDX'],
  ['Sunday SDO start, 13 on to 20', '13', '20', 'dr:6.0.0.str', '0900'], ['Sunday note, 13 on to 20', '13', '20', 'dn:6.0', 'SUNDAY NOTE TYPED'],
]
for (const [name, from, dest, key, words] of cases) await L.one(name, async p => {
  L.log(`   both weeks hold: «${B[from][key]}» / «${B[dest][key]}»`)
  if (from === '20') await L.toDate(p, '2026-07-20'); else await to6(p)
  const sel = `#eWeek .day:not(.peek) [data-txt="${key}"]`
  await L.type(p, sel, words); await L.pic(p, key.split(':')[0] + '-held')
  await L.swipe(p, from === '20' ? 'back' : 'on'); const d = await land(p, dest)
  await L.at(p, sel).scrollIntoViewIfNeeded(); await p.waitForTimeout(400); await L.pic(p, key.split(':')[0] + '-landed-the-box')
  L.check(!d.length, 'on landing, the arriving week looks as it always did', d)
  /* then what it can do: tap that box, type nothing, leave it */
  await L.tapInto(p, sel); L.log('   tapped into it, caret', await L.caret(p)); await p.keyboard.press('Tab'); await p.waitForTimeout(500); await L.pic(p, key.split(':')[0] + '-touched')
  const h = L.histOf(await L.changes(p, key.split(':')[0] + '-touched-changes')); L.log('   changes of the arriving week after a touch:', h)
  const r = await L.both(p, key.split(':')[0], { weeks: [dest, from] })
  L.check(!r[dest].length && !r.r[dest].length, 'after a touch with nothing typed, the arriving week is unchanged', { seen: r[dest], reloaded: r.r[dest] })
})
await L.closeAll()
