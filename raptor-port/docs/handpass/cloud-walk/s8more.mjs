// Step 8, further: after a finger's drag with a box held, is the caret still in the box, and is the time saved once it is left (by a tap, by a swipe)?
import * as L from './lib.mjs'
const D6 = '#eWeek .day[data-day="6"]:not(.peek) ', SDO = '[data-txt="dr:6.0.0.str"]'
async function run(leave) {
  const c = await L.open({ state: process.env.STATE }), { p } = c, id = 's8-finger-then-' + leave
  try {
    await L.park(p, 6); await L.type(c, L.box(p, SDO, 6), '0900'); await p.evaluate(() => window.scrollBy(0, 250)); await p.waitForTimeout(300)
    const mid = async s => { const b = await p.locator(D6 + s).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }
    const t = (type, pt) => c.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pt ? [{ x: pt[0], y: pt[1], id: 1 }] : [] })
    const a = await mid('[data-slot="d:6.0.0"]'); await t('touchStart', a); await p.waitForTimeout(600); await t('touchMove', [a[0] + 4, a[1] + 8]); await p.waitForTimeout(120)
    const z = await mid('[data-fill="s:6.oft.0.+"]')
    for (let i = 1; i <= 10; i++) { await t('touchMove', [a[0] + (z[0] - a[0]) * i / 10, a[1] + (z[1] - a[1]) * i / 10]); await p.waitForTimeout(25) }
    await t('touchEnd'); await p.waitForTimeout(700)
    const h = await L.held(p), dash = () => p.locator(D6 + '[data-slot="d:6.0.0"]').first().innerText().catch(() => 'none'), d1 = await dash(), p1 = await L.pic(p, id + '-1dropped')
    let next = ''
    if (leave === 'tap') await L.box(p, '[data-txt="gr:6.0.rmks"]', 6).tap()
    else { await L.swipe(c, 'next'); await L.park(p, 6); next = `; next Sunday "${await L.seen(p, SDO, 6)}", its SDO "${(await dash()).replace(/\n/g, ' ')}"`; await L.pic(p, id + '-2cometo'); await p.evaluate(() => window.loadWeek('13/07/2026')); await p.waitForTimeout(400); await L.park(p, 6) }
    await p.waitForTimeout(500)
    const now = await L.seen(p, SDO, 6), sv = await L.saved(p, 'dr:6.0.0.str'), who = await p.evaluate(() => [window.slotVal('d:6.0.0'), window.DAYS[6].sims.oft[0].p].join('/'))
    L.say(id, now === '09:00' && sv === '09:00' && who === '/spaceman' && (!next || next.includes('"08:00"')), `after the drop the caret is in ${h || 'nothing'}, the SDO's name reads "${d1.replace(/\n/g, ' ')}"; the box left by a ${leave}: "${now}" saved "${sv}", SDO/sim hold ${who}, the SDO's name reads "${(await dash()).replace(/\n/g, ' ')}"${next}`, [p1, await L.pic(p, id + '-3end')].join(' '))
  } catch (e) { L.say(id, null, 'NOT WALKED: ' + String(e).slice(0, 200)) } finally { await c.b.close() }
}
await Promise.all([run('tap'), run('swipe')])
