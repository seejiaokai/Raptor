/* [AL-LOOK] walker C — G3/A32/A33: does a puck's corner number (or dot) lie over a NEIGHBOURING puck (its role / CAT chip,
   its own marks)? Measured on every page, both sizes, Friday AL10 + AL11 waiting; pictures at 3x for the deciding crops.
   ALW_SIZE=D|P ALW_STATE=... node scripts/handpass/alw-c-overlap.mjs */
import { L, pucks } from './alw-c-lib.mjs'
const SIZE = process.env.ALW_SIZE || 'D'
const DI = 4
L.log('alw-c-overlap v1', SIZE)
/* a desktop at 1536x864 drawn at 3 pixels a point, for sharp crops of a 5px mark (the page's own layout is the desktop's) */
L.SIZES.DZ = { eng: L.SIZES.D.eng, opts: { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 3 } }
const { b, p } = await L.world(SIZE, process.env.ALW_STATE)
await L.signIn(p)
const st0 = await L.dayState(p, DI)
L.log('reopened', st0)
if (st0.als.length !== 10) { L.check(`G3-${SIZE}`, 'NOT WALKED', 'the saved world did not reopen', st0); await b.close(); process.exit(0) }
async function over(id, root) {
  const r = await p.evaluate(root => {
    const R = document.querySelector(root); if (!R) return { none: root }
    const px = v => parseFloat(v) || 0
    const seats = [...R.querySelectorAll('.seat')].filter(e => e.getBoundingClientRect().width > 0)
    const res = []
    for (const e of seats) {
      if (!e.hasAttribute('data-alc') && !e.hasAttribute('data-aln')) continue
      const a = getComputedStyle(e, '::after'); if (!a.content || a.content === 'none') continue
      const r = e.getBoundingClientRect()
      const w = px(a.width) + px(a.paddingLeft) + px(a.paddingRight) + px(a.borderLeftWidth) + px(a.borderRightWidth)
      const h = px(a.height) + px(a.paddingTop) + px(a.paddingBottom) + px(a.borderTopWidth) + px(a.borderBottomWidth)
      const x = a.right !== 'auto' ? r.right - px(a.right) - w : r.left + px(a.left)
      const y = a.top !== 'auto' ? r.top + px(a.top) : r.bottom - px(a.bottom) - h
      const hits = []
      for (const o of seats) {
        if (o === e) continue
        /* the neighbour's own parts: the puck and its chips (role / CAT) */
        for (const part of [o, ...o.querySelectorAll('*')]) {
          const q = part.getBoundingClientRect(); if (q.width <= 0) continue
          const ix = Math.min(x + w, q.right) - Math.max(x, q.left), iy = Math.min(y + h, q.bottom) - Math.max(y, q.top)
          if (ix > 0.5 && iy > 0.5) hits.push({ who: (o.querySelector('[data-person]') || o).textContent.trim().slice(0, 14), part: part === o ? 'puck' : (String(part.className).split(' ')[0] || part.tagName) + ':' + part.textContent.trim().slice(0, 4), area: +(ix * iy).toFixed(1), ix: +ix.toFixed(1), iy: +iy.toFixed(1) })
        }
      }
      if (hits.length) res.push({ slot: e.getAttribute('data-slot'), who: (e.querySelector('[data-person]') || e).textContent.trim().slice(0, 14), st: e.getAttribute('data-aln') ? 'wait' + e.getAttribute('data-aln') : 'n' + e.getAttribute('data-alc') + (e.hasAttribute('data-alo') ? 'old' : ''), mark: a.content, box: [+x.toFixed(1), +y.toFixed(1), +w.toFixed(1), +h.toFixed(1)], hits })
    }
    return { marked: seats.filter(e => e.hasAttribute('data-alc') || e.hasAttribute('data-aln')).length, res }
  }, root)
  const z = (r.res || []).filter(x => x.hits.some(h => h.part !== 'puck' || h.area > 1))
  L.check(id, (r.marked || 0) > 0 ? z.length === 0 : 'NOT WALKED', 'no corner number or dot lies over a neighbouring puck or its chips', { marked: r.marked, overlaps: r.res })
  return r
}
await L.weekDay(p, DI)
await over(`G3-edit-${SIZE}`, L.daySel(DI))
await p.evaluate(() => { const e = document.querySelector('#eWeek section.day[data-day="4"] .seat[data-slot="a:4.0.2"]'); e && e.scrollIntoView({ block: 'center' }) }); await L.wait(p, 300)
await L.pic(p, `G3-${SIZE}-edit-row0`, `#eWeek section.day[data-day="4"] .seat[data-slot="a:4.0.1"]`, 30)
await L.pic(p, `G3-${SIZE}-edit-row1`, `#eWeek section.day[data-day="4"] .seat[data-slot="a:4.1.1"]`, 30)
await L.weekDay(p, DI, 'viewsched')
await over(`G3-view-${SIZE}`, L.daySel(DI, 'v'))
await L.go(p, 'editsched'); await L.weekDay(p, DI)
if (await L.openBoard(p, DI)) {
  await over(`G3-board-${SIZE}`, '#schedBoard')
  await L.pic(p, `G3-${SIZE}-board-row0`, `#schedBoard .seat[data-slot="a:4.0.2"]`, 40)
}
L.log('errors:', p.errs)
L.saveResults(process.env.ALW_RES)
await b.close()
