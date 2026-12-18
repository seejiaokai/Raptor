/* W1 plain-user round: the day's drop-down on View-only Sched by the keyboard — where the keys are after each pick */
process.env.ALW_OUT ||= 'docs/img/handpass/2026-12-04-banner-row/W1/keys-D1536'
const W = await import('./brw1-lib.mjs')
const { L, T, log } = W
console.log('brw1-keys v1')
const { b, p } = await W.world('D')
await L.signIn(p, 'ad', 'a')
await W.makePlans(p)
await L.weekDay(p, W.UNP, 'viewsched')
const st = () => p.evaluate(() => { const a = document.activeElement; const s = document.querySelector('#vWeek select[data-dver="6"]'); const bar = [...document.querySelectorAll('#vWeek section.day[data-day="6"] .dprev-bar')].find(e => e.getBoundingClientRect().width > 0); return { focus: a ? a.tagName + (a.getAttribute('data-dver') ? '[dver=' + a.getAttribute('data-dver') + ']' : '') + (a.id ? '#' + a.id : '') : null, same: a === s, value: s && s.value, banner: !!bar, ring: a ? getComputedStyle(a).outlineStyle + ' ' + getComputedStyle(a).outlineColor + ' ' + getComputedStyle(a).boxShadow.slice(0, 40) : null } })
const dv = p.locator('#vWeek select[data-dver="6"]').first()
/* reach it by Tab from the "i" button before it? start from the day name, then Tab until the select has the keys */
await p.locator('#vWeek section.day[data-day="6"] .dow').first().click(); await L.wait(p, 300)
let tabs = 0
for (; tabs < 15; tabs++) { const s = await st(); if (s.same) break; await p.keyboard.press('Tab'); await L.wait(p, 120) }
log('reached by Tab after', tabs, JSON.stringify(await st()))
await p.screenshot({ path: W.OUT + '/keys-1-focused.png', clip: await (async () => { const bb = await p.locator('#vWeek section.day[data-day="6"]').first().boundingBox(); return { x: bb.x, y: Math.max(0, bb.y - 10), width: bb.width, height: 160 } })() })
for (const k of ['ArrowUp', 'ArrowDown', 'ArrowUp', 'Escape']) { await p.keyboard.press(k); await L.wait(p, 600); log(k, JSON.stringify(await st())) }
await p.screenshot({ path: W.OUT + '/keys-2-after.png', clip: await (async () => { const bb = await p.locator('#vWeek section.day[data-day="6"]').first().boundingBox(); return { x: bb.x, y: Math.max(0, bb.y - 10), width: bb.width, height: 160 } })() })
/* Alt+Down opens the list, Enter picks */
await dv.focus(); await p.keyboard.press('Alt+ArrowDown'); await L.wait(p, 400); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); await L.wait(p, 700); log('alt-down, down, enter', JSON.stringify(await st()))
await dv.focus(); await p.keyboard.press('Alt+ArrowDown'); await L.wait(p, 400); await p.keyboard.press('Escape'); await L.wait(p, 500); log('alt-down, escape', JSON.stringify(await st()))
log('ERRORS', p.errs)
await b.close()
