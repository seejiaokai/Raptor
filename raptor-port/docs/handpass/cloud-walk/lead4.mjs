// Lead A, proved: the phone, two taps a set time apart. Tap a wave's empty B box (its suggested brief is placed), then another box
// GAP ms later: does the caret arrive there, and are keys typed at once kept? The tap is timed inside the page's own input queue by CDP.
import * as L from './lib.mjs'
const D6 = '#eWeek .day[data-day="6"]:not(.peek) '
async function run(gap, onBoard) {
  const c = await L.open({ state: process.env.STATE }), { p } = c
  try {
    await L.park(p, 6); const s = k => onBoard ? `#schedBoard [data-bfld="${k}"]` : `${D6}[data-txt="${k}"]`
    if (onBoard) { await p.locator(D6 + '[data-sbday="6"]').tap(); await p.waitForTimeout(500) }
    await p.locator(s('ff:6.0.0.br')).first().scrollIntoViewIfNeeded(); await p.waitForTimeout(700)
    const mid = async k => { const b = await p.locator(s(k)).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, id: 1 } }
    const a = await mid('ff:6.0.0.br'), b = await mid('ff:6.0.0.ld')
    const tap = async pt => { await c.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt] }); await c.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) }
    await p.evaluate(() => { window.__t = []; window.addEventListener('pointerdown', () => window.__t.push(performance.now()), true) })
    const t0 = Date.now(); await tap(a); await new Promise(r => setTimeout(r, Math.max(0, gap - (Date.now() - t0)))); await tap(b); await p.waitForTimeout(400)
    const h = await L.held(p), real = await p.evaluate(() => Math.round(window.__t[1] - window.__t[0]))
    await p.keyboard.press('ControlOrMeta+A'); await p.keyboard.type('1430'); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(400)
    const sv = await L.saved(p, 'ff:6.0.0.ld'); if (!h && onBoard) await L.pic(p, `lead4-board-${gap}`)
    return `${real}ms ${h === 'ff:6.0.0.ld' && /14:?30/.test(sv) ? 'ok' : `LOST (caret in ${h || 'nothing'}, saved ${sv})`}`
  } catch (e) { return gap + ' ' + String(e).slice(0, 80) } finally { await c.b.close() }
}
for (const b of [true, false]) { const gaps = (process.env.GAPS || "400,560,580,600,900").split(",").map(Number); L.say(`lead4-${b ? 'board' : 'week'}`, null, 'two taps apart by: ' + (await Promise.all(gaps.map(g => run(g, b)))).join('; ')) }
