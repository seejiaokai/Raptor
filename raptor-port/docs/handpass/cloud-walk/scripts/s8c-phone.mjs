// Step 8 on a phone's Board: the Traffic window, the day's details, the bell, a passing note; each open, then a line pressed. usage: s8c-phone <new|main> <chrome|webkit> <state>
import { start, show, hist, go1, row, pic, sleep, unbar } from './kit.mjs'
const [, , build, engine, state] = process.argv, T = `s8c-${build}-${engine}`
const p = await start({ build, engine, w: 402, h: 780, phone: true, state }); await show(p, 'board', 2); await hist(p, 'Week')
const mid = async s => { const e = p.locator(s).first(); await e.evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(120); const b = await e.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }
for (const [name, sel] of [['traffic', '#sbBoard [data-air]:visible'], ['details', '#schedBoard [data-dayinfo]:visible'], ['bell', '#schedBoard [aria-label*="otification"]:visible']]) {
  try {
    if (!await p.locator(sel).count()) { console.log(name, 'has no door on this page'); continue }
    const hide = p.locator('.chgwin .win-hide'); if (await hide.count()) await hide.tap(); await sleep(150)
    const q = await mid(sel); await p.touchscreen.tap(...q); await sleep(450); await pic(p, `${T}-${name}-open`)
    // the bar at the foot: can it still be pressed with this open? One press may only close what is open
    const bar = await p.locator('.chgwin.bar .cw-barbtn').boundingBox(), under = await p.evaluate(([x, y]) => (document.elementFromPoint(x, y)?.closest('.chgwin') ? 'the bar' : document.elementFromPoint(x, y)?.closest('[id]')?.id), [bar.x + 40, bar.y + 10]); console.log(name, 'open; a press at the bar lands on', under)
    await p.touchscreen.tap(bar.x + 40, bar.y + 10); await sleep(300); if (await p.locator('.chgwin.bar').count()) { await p.touchscreen.tap(bar.x + 40, bar.y + 10); await sleep(300) }
    if (await p.locator('.chgwin.bar').count()) { console.log('  the bar did not open; Escape first'); await p.keyboard.press('Escape'); await sleep(200) }
    if (!await p.locator('.chgwin:not([hidden])').count()) await hist(p, 'Week')
    for (const [i, re] of [/^gr:2.*rmks/, /^dn:2/, /^fr:2/].entries()) await row(p, name, await go1(p, re), `${T}-${name}-${i}`, i === 0)
  } catch (e) { console.log(name, 'NOT DONE', String(e).split('\n')[0].slice(0, 150)); await pic(p, `${T}-${name}-notdone`) }
}
console.log('# errors', p.errs.join(';')); await p.b.close()
