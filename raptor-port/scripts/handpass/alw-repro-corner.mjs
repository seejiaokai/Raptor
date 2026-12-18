/* [AL-LOOK] FULL walk — the lead reproduces walker C's corner finding in C's own saved world (Friday at AL10 with AL11
   waiting, `fri-al10-w11.json`, saved on C's port, so opened there): every marked puck's number box against the pucks
   above it, on Edit Schedule and View-only Sched, desktop.
   ALW_URL=http://127.0.0.1:4841/ ALW_STATE=<that file> ALW_OUT ALW_TAG=H node scripts/handpass/alw-repro-corner.mjs */
import * as L from './alw-lib.mjs'
L.log('alw-repro-corner v1')
const FRI = 4
const { b, p } = await L.world('D', process.env.ALW_STATE)
await L.signIn(p)
L.log('Friday', await L.dayState(p, FRI))
const corner = root => p.evaluate(root => { const R = document.querySelector(root), px = v => parseFloat(v) || 0
  const pucks = [...R.querySelectorAll('.puck')].map(e => e.getBoundingClientRect()).filter(r => r.width > 0)
  return [...R.querySelectorAll('.seat[data-alc],.seat[data-aln]')].filter(e => e.getBoundingClientRect().width > 0).map(e => { const r = e.getBoundingClientRect(), a = getComputedStyle(e, '::after')
    const top = r.top + px(a.top), right = r.right - px(a.right), w = px(a.width) + px(a.paddingLeft) + px(a.paddingRight) + px(a.borderLeftWidth) * 2, left = right - w
    const hit = pucks.filter(q => q.bottom > top + 0.01 && q.top < top && q.right > left && q.left < right && Math.abs(q.top - r.top) > 3).map(q => ({ overlapY: +(q.bottom - top).toFixed(1), overlapX: +(Math.min(q.right, right) - Math.max(q.left, left)).toFixed(1) }))
    return { slot: e.getAttribute('data-slot'), n: e.getAttribute('data-aln') || e.getAttribute('data-alc'), mark: [Math.round(left), +top.toFixed(1), Math.round(w)], hit } }).filter(x => x.hit.length) }, root)
await L.weekDay(p, FRI)
L.log('Edit Schedule, marks over a puck above:', JSON.stringify(await corner(L.daySel(FRI))))
await L.pic(p, 'fco-D-edit-fri', `${L.daySel(FRI)} .seat[data-aln]`, 40)
await L.go(p, 'viewsched'); await L.weekDay(p, FRI, 'viewsched')
L.log('View-only issued, marks over a puck above:', JSON.stringify(await corner(L.daySel(FRI, 'v'))))
L.log('errors', p.errs)
await b.close()
