/* walker 2 — probe: the route, the readers calibrated (a known ring and a known filled dot drawn on the page) */
import * as W from './w2-lib.mjs'
const SZ = process.env.SZ || 'D'
W.log('w2-probe v1', SZ)
const { b, p } = await W.fresh(SZ)
W.log('days', JSON.stringify(await p.evaluate(() => [0,1,2,3,4,5,6].map(di => ({ di, btns: [...document.querySelectorAll(`#eWeek .airbtn[data-air^="${di}|"]`)].map(e => e.dataset.air), pub: !!(window.SCHED.orig || {})[di] })))))
/* calibration: a ring and a filled dot of 6px drawn over the page, read by the same readers */
await p.evaluate(() => {
  for (const [id, css] of [['calRing', 'border:1.5px solid rgb(248,243,55);background:transparent'], ['calFill', 'background:rgb(248,243,55)']]) {
    const s = document.createElement('span'); s.id = id
    s.style.cssText = `position:fixed;left:${id === 'calRing' ? 300 : 340}px;top:300px;width:6px;height:6px;border-radius:50%;box-sizing:border-box;z-index:99999;${css}`
    document.body.appendChild(s)
  }
})
for (const id of ['calRing', 'calFill']) {
  const r = await p.evaluate(id => { const e = document.getElementById(id).getBoundingClientRect(); return { x: e.x, y: e.y, w: e.width, h: e.height } }, id)
  const px = await W.dotPx(p, r)
  W.log('calibrate', id, JSON.stringify(px), JSON.stringify(W.ringVerdict(px, 'rgb(248, 243, 55)')))
  await W.close(p, `X00-${SZ}-calibrate-${id}`, r, 6)
}
await p.evaluate(() => { document.getElementById('calRing').remove(); document.getElementById('calFill').remove() })
await W.original(p)
await W.removeWords(p, [W.L2])
await W.openAir(p, '#eWeek', W.DI, W.GI)
const d = await W.dots(p); W.log('waiting', W.dotsShort(d)); W.log(JSON.stringify(d.lines))
if (d.ds[0]) W.log('px', JSON.stringify(await W.dotPx(p, d.ds[0])))
await W.airPic(p, `X00-${SZ}-probe-waiting`)
W.log('errs', JSON.stringify(p.errs)); await b.close()
