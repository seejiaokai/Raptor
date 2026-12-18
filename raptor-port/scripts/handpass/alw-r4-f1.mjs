import * as R from './alw-r4-lib.mjs'
const { L, A } = R
console.log('alw-r4-f1 v2')
L.SIZES.D.opts.deviceScaleFactor = 3
const { b, p } = await L.world('D')
await A.stage(p, 0)
R.out('cancel toast', await R.cancelPcx(p))
await L.closeBoard(p); await A.away(p)

/* all decorated pieces under the cancelled row that holds a given element */
const rowDump = (sel, rootSel) => p.evaluate(([sel, rootSel]) => {
  const root = document.querySelector(rootSel); if (!root) return 'no root'
  const el = [...root.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width > 0); if (!el) return 'no el ' + sel
  const row = el.closest('.cx') || el.parentElement
  const items = []
  for (const e of [row, ...row.querySelectorAll('*')]) {
    const r = e.getBoundingClientRect(); if (r.width <= 0) continue
    const s = getComputedStyle(e)
    const isTag = /cxtag/.test(String(e.className))
    if (s.textDecorationLine !== 'none' || isTag || e === row) items.push({ cls: String(e.className).slice(0, 30), t: e.textContent.trim().slice(0, 20), line: s.textDecorationLine, st: s.textDecorationStyle, col: s.textDecorationColor, color: s.color, bl: e === row ? s.boxShadow.slice(0, 60) + ' | ' + s.borderLeft : '' })
  }
  return items
}, [sel, rootSel])

const states = ['waiting', 'AL1', 'AL2']
async function readAll(tag) {
  R.out('=== ' + tag)
  // Edit Schedule week
  await L.go(p, 'editsched'); await L.weekDay(p, 0)
  const es = await R.readDeco(p, R.DAY + '[data-txt="ap:0.0.prog"]')
  R.out('ES word', es)
  R.out('ES row', await rowDump('[data-txt="ap:0.0.prog"]', '#eWeek section.day[data-day="0"]'))
  R.out('ES pic', await R.zoom(p, `f1-${tag}-es`, R.DAY + '[data-txt="ap:0.0.prog"]', 12, 330))
  // board
  await L.openBoard(p, 0); await L.wait(p, 500)
  const bd = await R.readDeco(p, '#schedBoard .sb-arow.cx textarea.ain')
  R.out('BOARD word', bd)
  R.out('BOARD row', await rowDump('textarea.ain', '#schedBoard .sb-arow.cx') )
  R.out('BOARD pic', await R.zoom(p, `f1-${tag}-board`, '#schedBoard .sb-arow.cx', 6))
  await L.closeBoard(p); await A.away(p)
  // view-only
  await L.go(p, 'viewsched'); await L.weekDay(p, 0, 'viewsched')
  const vv = await p.evaluate(() => { const c = [...document.querySelectorAll('#vWeek .day[data-day="0"] .cx')].filter(e => e.getBoundingClientRect().width > 0); return c.map(e => ({ cls: String(e.className), t: e.textContent.trim().slice(0, 30) })) })
  R.out('VIEW cx count', vv)
  const vsel = '#vWeek .day[data-day="0"] .cx'
  const parts = await p.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().width > 0); if (!e) return null; const o = []; for (const n of [e, ...e.querySelectorAll('*')]) { const s = getComputedStyle(n); if (n.getBoundingClientRect().width > 0 && (s.textDecorationLine !== 'none' || n.hasAttribute('data-aln') || n.hasAttribute('data-alc') || n.hasAttribute('data-alo'))) o.push({ tag: n.tagName, cls: String(n.className).slice(0, 30), t: n.textContent.trim().slice(0, 20), aln: n.getAttribute('data-aln'), alc: n.getAttribute('data-alc'), alo: n.getAttribute('data-alo'), line: s.textDecorationLine, st: s.textDecorationStyle, thick: s.textDecorationThickness, dcol: s.textDecorationColor, color: s.color }) } return o }, vsel)
  R.out('VIEW parts', parts)
  if (vv.length) R.out('VIEW pic', await R.zoom(p, `f1-${tag}-view`, vsel, 12, 100)); else R.out('VIEW pic', 'none: no cancelled item shown on View-only')
  await L.go(p, 'editsched'); await L.weekDay(p, 0)
}
await readAll('waiting')
R.out('AL1', await L.publishAL(p, 0)); await A.away(p)
await readAll('AL1')
// an unrelated AL2: mission change on another line
await L.typeKey(p, 'ff:0.1.0.msn', 'ZZ'); await A.away(p)
R.out('AL2', await L.publishAL(p, 0)); await A.away(p)
await readAll('AL2')
R.out('errors', p.errs)
await b.close()
