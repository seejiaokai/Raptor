// Two leads from the long runs, each replayed on this build and on main.
// A: the phone's board: a remark typed and held, then a tap straight into another box of the same row: does the caret arrive and stay?
// B: a refused time (99) on the board: how the box reads once it is left.
import * as L from './lib.mjs'
const S = process.env.STATE, vis = (p, s) => p.locator(s).filter({ visible: true }).first(), D6 = '#eWeek .day[data-day="6"]:not(.peek) '
const F = k => `#schedBoard [data-bfld="${k}"]`
const pairs = [['sr:6.oft.0.rmks', 'CHARLIE', 'sr:6.oft.0.str', '0610'], ['dr:6.0.0.rmks', 'CHARLIE', 'dr:6.0.0.str', '0610'], ['gr:6.0.rmks', 'CHARLIE', 'gr:6.0.prog', 'DRILL'], ['sr:6.oft.0.str', '0610', 'sr:6.oft.0.rmks', 'DELTA'], ['dr:6.0.0.str', '0610', 'dr:6.0.0.end', '1910'], ['dn:6.0', 'ALPHA', 'dn:6.1', 'BRAVO']]
async function a(w, onBoard) {
  const c = await L.open({ w, phone: w < 600, state: S }), { p } = c, bad = []; let n = 0, shot = ''
  const press = async s => { const b = vis(p, s); await b.scrollIntoViewIfNeeded(); await p.waitForTimeout(60); if (c.phone) await b.tap(); else await b.click() }
  try {
    await L.park(p, 6); if (onBoard) { await press(D6 + '[data-sbday="6"]'); await p.waitForTimeout(500) }
    const sel = k => onBoard ? F(k) : `${D6}[data-txt="${k}"]`
    for (let round = 0; round < 4; round++) for (const [k1, v1, k2, v2] of pairs) {
      const x = round % 2 ? ['0805', 'X' + round] : ['0815', 'Y' + round], g = (k, v) => /str|end/.test(k) ? (/end/.test(k) ? '19' + x[0].slice(2) : (k.startsWith('dr') ? '07' : '08') + x[0].slice(2)) : v + x[1]
      const w1 = g(k1, v1), w2 = g(k2, v2)
      await press(sel(k1)); await p.waitForTimeout(100); await p.keyboard.press('ControlOrMeta+A'); await p.keyboard.type(w1)
      await press(sel(k2)); await p.waitForTimeout(100); await p.keyboard.press('ControlOrMeta+A'); await p.keyboard.type(w2); await p.waitForTimeout(260); n++
      const h = await L.held(p); if (h !== k2) { bad.push(`${k1} then ${k2}, round ${round}: the caret is in ${h || 'nothing'}`); if (!shot) shot = await L.pic(p, `leadA-${onBoard ? 'board' : 'week'}-${w}`) }
      await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(260)
      const got = await L.saved(p, k2); if ((got || '').replace(':', '') !== w2) bad.push(`${k2} saved "${got}", typed "${w2}"`)
    }
    L.say(`leadA-${onBoard ? 'board' : 'week'}-${w}`, !bad.length, `${n} pairs: ${bad.slice(0, 5).join('; ') || 'the caret arrived and stayed each time, every word saved'}`, shot)
  } catch (e) { L.say('leadA-' + w, null, 'NOT WALKED: ' + String(e).slice(0, 200)) } finally { await c.b.close() }
}
async function b(w) {
  const c = await L.open({ w, phone: w < 600, state: S }), { p } = c, out = []
  try {
    await L.park(p, 6); await vis(p, D6 + '[data-sbday="6"]').click(); await p.waitForTimeout(500)
    for (const k of ['dr:6.0.0.end', 'dr:6.0.0.str', 'ff:6.0.0.to']) {
      const e = p.locator(F(k)).first(), was = await e.inputValue(); await e.click(); await p.keyboard.press('ControlOrMeta+A'); await p.keyboard.type('99'); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(400)
      out.push(`${k} "${was}" then "${await p.locator(F(k)).first().inputValue()}"`)
    }
    const pc = await L.pic(p, 'leadB-' + w); await p.locator('#sbDone').click(); await p.waitForTimeout(300); await L.park(p, 6)
    L.say('leadB-' + w, null, `a refused 99 on the board: ${out.join('; ')}; Edit Schedule then reads "${await L.seen(p, '[data-txt="dr:6.0.0.end"]', 6)}"`, pc)
  } finally { await c.b.close() }
}
await Promise.all([a(402, true), a(402, false), a(1536, true), b(1536)])
