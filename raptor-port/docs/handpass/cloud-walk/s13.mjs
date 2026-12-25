import * as L from './lib.mjs'
const [w, by] = process.argv.slice(2)
L.begin(`s13-${w}-${by}`)
await L.base()
const act = p => p.evaluate(() => { const a = document.activeElement; return (a.dataset?.testid || a.dataset?.itline || a.dataset?.txt || a.dataset?.bfld || a.id || a.className || a.tagName) + (a.closest('[data-testid="wcal"]') ? ' (in the calendar)' : a.closest('#eWeek,#schedBoard') ? ' (schedule behind)' : '') })
const box = w === 'board' ? '#schedBoard [data-itline="0|0|0"]' : '#eWeek [data-itline="0|0|0"]', cal = w === 'board' ? 'sbCal' : 'wk-cal'
const isBox = s => /^(it |\d\|\d|dn:|ap:|ff:|fr:|dr:|dl:|wl:|sr:|gr:|pn:|dtn:|sn:|gn:)/.test(s)
const toDay = async (p, iso) => { for (let i = 0; i < 12 && !/wcal-day/.test(await act(p)); i++) await p.keyboard.press('Tab'); let c = (await act(p)).slice(9, 19); L.log('   on the day', c); const n = Math.round((Date.parse(iso) - Date.parse(c)) / 864e5); for (let i = 0; i < Math.abs(n); i++) await p.keyboard.press(n < 0 ? 'ArrowLeft' : 'ArrowRight'); L.log('   arrows to', await act(p)); await p.keyboard.press('Enter'); await p.waitForTimeout(700) }
await L.one(w + ' ' + by, async p => {
  await L.toDate(p, '2026-07-20'); if (w === 'board') { await L.at(p, '#eWeek [data-sbday="0"]').click(); await p.waitForTimeout(600) }
  await L.type(p, box, 'VL IN TIME 0500'); await L.pic(p, 'held')
  let n = 0; for (; n < 90 && !(await act(p)).includes(cal); n++) await p.keyboard.press('Shift+Tab'); L.log(`   Shift+Tab ×${n}:`, await act(p))
  await p.keyboard.press('Enter'); await p.waitForTimeout(500); L.log('   calendar open, on', await act(p)); await L.pic(p, 'calendar')
  let typed = null
  if (by !== 'keys') { /* out of the calendar by Tab: does a schedule box behind take the caret? */
    for (const k of ['Tab', 'Shift+Tab']) { if (typed) break; const seen = []; for (let i = 0; i < 60; i++) { await p.keyboard.press(k); const a = await act(p); if (!a.includes('calendar')) seen.push(a); if (a.includes('schedule behind') && isBox(a)) { typed = a; break } if (!(await p.locator('[data-testid="wcal"]').count())) { L.log('   the calendar closed'); break } } L.log(`   ${k} out of it:`, seen.slice(0, 8), seen.length) }
    if (typed) { await p.keyboard.press('Control+A'); await p.keyboard.type('BEHIND'); L.log('   typed BEHIND in', typed); await L.pic(p, 'typed-behind') }
    const c = p.locator('[data-testid="wcal-day-2026-07-13"]').first(); L.log('   calendar still up', await c.count()); if (by === 'mouse') await c.click(); if (by === 'touch') await c.tap(); if (by === 'keysafter') { let k = 0; for (; k < 90 && !(await act(p)).includes('calendar'); k++) await p.keyboard.press('Shift+Tab'); L.log(`   back into it by Shift+Tab ×${k}`, await act(p)); await toDay(p, '2026-07-13') }
  } else await toDay(p, '2026-07-13')
  await p.waitForTimeout(700); L.log('   caret', await L.caret(p)); await L.pic(p, 'landed')
  if (w === 'board') { L.log('   board on', await p.evaluate(() => document.querySelector('#schedBoard .sbday.on')?.innerText)); await L.at(p, '#sbDone').click(); await p.waitForTimeout(500) }
  L.check(/Jul 13/.test(await L.mon(p)), 'the week of 13 Jul opened', await L.mon(p)); const d = await L.land(p, '13'); L.check(!d.length, '13 Jul on landing as it was', d)
  const r = await L.both(p, 'x', { reloadToo: by === 'keys' })
  L.check(!r['13'].length && r['20'][0].includes('VL IN TIME 05:00') || (typed && !r['13'].length), 'every word on the week of 20 Jul', { typed, 20: r['20'], 13: r['13'] })
}, { phone: false, touch: by === 'touch' })
await L.closeAll()
