/* walker A — read only: user-select on the week and View-only day, and the .alsr's computed box. */
import * as L from './alw-lib.mjs'
const { b, p } = await L.world(process.env.ALW_SIZE || 'D', process.env.ALW_SCR + '/r2a-busy.json')
await L.signIn(p); await L.go(p, 'editsched'); await L.weekDay(p, 2)
const r = await p.evaluate(() => { const d = document.querySelector('#eWeek section.day[data-day="2"]'); const s = d.querySelector('.alsr'); const cs = getComputedStyle(s); const pr = s.getBoundingClientRect(); return { dayUserSelect: getComputedStyle(d).userSelect, bodyUserSelect: getComputedStyle(document.body).userSelect, alsrUserSelect: cs.userSelect, alsr: { pos: cs.position, w: cs.width, h: cs.height, clip: cs.clip, clipPath: cs.clipPath, margin: cs.margin, border: cs.borderTopWidth, padding: cs.padding, box: [pr.x, pr.y, pr.width, pr.height].map(Math.round) } } })
console.log(JSON.stringify(r))
await L.go(p, 'viewsched'); await L.wait(p, 500)
console.log(await p.evaluate(() => getComputedStyle(document.querySelector('#vWeek section.day[data-day="2"]')).userSelect))
/* print media: is .alsr still clipped */
await p.emulateMedia({ media: 'print' }); await L.wait(p, 300)
console.log('print', await p.evaluate(() => { const s = document.querySelector('#vWeek section.day[data-day="2"] .alsr'); if (!s) return 'none'; const cs = getComputedStyle(s); const r = s.getBoundingClientRect(); return { pos: cs.position, w: cs.width, clip: cs.clip, display: cs.display, box: [r.width, r.height] } }))
await b.close()
