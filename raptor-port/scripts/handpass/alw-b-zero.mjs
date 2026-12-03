/* walker B — on View-only Sched (issued), the marked elements with no width of their own (a mark drawn by ::after from
   a place that takes no room) on Wednesday, with their neighbour; picture of the RU jet row zoomed (2x). ALW_STATE */
import * as L from './alw-lib.mjs'
import path from 'node:path'
const DI = 2
L.SIZES.D2 = { eng: L.SIZES.D.eng, opts: { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 } }
const { b, p } = await L.world('D2', process.env.ALW_STATE)
await L.signIn(p)
await L.go(p, 'viewsched'); await L.weekDay(p, DI, 'viewsched')
const z = await p.evaluate(di => [...document.querySelectorAll(`#vWeek section.day[data-day="${di}"] [data-alc],#vWeek section.day[data-day="${di}"] [data-aln]`)].filter(e => { const r = e.getBoundingClientRect(); return r.width < 2 }).map(e => { const a = getComputedStyle(e, '::after'), r = e.getBoundingClientRect(); const prev = e.previousElementSibling; return { tag: e.tagName + '.' + e.className, alc: e.getAttribute('data-alc'), box: [r.x, r.y, r.width, r.height].map(Math.round), after: a.content + ' ' + a.width + 'x' + a.height + ' bg ' + a.backgroundColor, prev: prev ? prev.className + ' "' + prev.innerText.trim().slice(0, 15) + '"' : null, title: e.getAttribute('title') } }), DI)
L.log('ZERO-WIDTH MARKED', JSON.stringify(z, null, 1))
const t = p.locator(`${L.daySel(DI, 'v')} .rmkcell`).filter({ hasText: 'RED AIR CHECK FUEL' }).first()
await t.scrollIntoViewIfNeeded(); const bb = await t.boundingBox()
await p.screenshot({ path: path.join(L.OUT, `b-${process.env.ALW_NAME}-D2x-view-issued-RU-jets.png`), clip: { x: 0, y: bb.y - 20, width: 560, height: 110 } })
await b.close()
