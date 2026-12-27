// W41 (mouse): question up; press the badge by a real click at its middle; then the bell
import * as W from './wg-lib2.mjs'
const { say, sleep, pressAt } = W
const s = await W.open('base'); const { page } = s
await W.openTracker(s)
await W.makeChartEdit(s, 'WGT41')
await W.pick(s, 149); await sleep(1000)
const b = await W.boxOf(s, '#roleBadge')
say('badge box', JSON.stringify(b), 'elementFromPoint', await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 25) : null }, [b.x + b.w / 2, b.y + b.h / 2]))
await pressAt(s, '#roleBadge', 1200)
await W.shot(s, 'w41b-1-after-badge-click')
say('Q', JSON.stringify(await W.qBox(s)))
await W.state(s, 'after badge click')
say('badge', await page.evaluate(() => document.getElementById('roleBadge')?.textContent.trim()))
await W.done(s); await W.closeAll()
