/* X12 (Fable D12) — beside his drawing (card G): each of the drawing's states rebuilt through the app, then the SAME page
   measured twice: as built, and with the drawing's own style (tm-dot.mjs's CSS, its exact figures) laid over it.
   Any figure more than ~2px apart is a difference. Run: SZ=P DPR_P=3 | SZ=D node <this> */
import * as W from './w2-lib.mjs'
import * as X from '../tm-fix.mjs'
const SZ = process.env.SZ || 'D'
W.log('w2-x12 v1', SZ)
const DRAW = `
#airBody .trgone{height:0 !important;min-height:0 !important;margin:0 !important;padding:0 !important;position:relative;overflow:visible;line-height:0;font-size:0}
#airBody .trgone .adot{display:none !important}
#airBody .trgone > span:not(.adot){position:absolute !important;display:block !important;left:22px;top:-6px;width:6px;height:6px;border-radius:50%;
  background:var(--alc) !important;text-decoration:none !important;border:0;padding:0;margin:0;text-indent:0;box-sizing:border-box}
#airBody .trgone > span[data-aln]{background:transparent !important;border:1.5px solid var(--alc) !important}
#airBody .trgone > span::before,#airBody .trgone > span::after{content:none !important}
#airBody .trgone + .trgone > span:not(.adot){left:32px}
#airBody .trgone + .trgone + .trgone > span:not(.adot){left:42px}
#airBody .trgone + .trgone + .trgone + .trgone > span:not(.adot){left:52px}
#airBody .airview > .trgone{display:block;height:10px !important}
#airBody .airview > .trgone + .trgone{height:0 !important}
#airBody .airview > .trgone > span:not(.adot){left:15px;top:2px}
#airBody .airview > .trgone + .trgone > span:not(.adot){left:25px;top:-8px}
#airBody .airview > .trgone + .trgone + .trgone > span:not(.adot){left:35px}
#airBody .airview > .trgone + .trgone + .trgone + .trgone > span:not(.adot){left:45px}`
/* the figures of one state: every dot (place against its row, the gap round it, the first letter), every line's top and height */
async function fig(p) {
  const d = await W.dots(p)
  const letter = await p.evaluate(() => [...document.querySelectorAll('#airBody .airrow:not(.trgone) input')].map(b => { const cs = getComputedStyle(b), r = b.getBoundingClientRect(); return +(r.x + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft)).toFixed(2) }))
  const out = { list: d.list, order: d.order, lines: d.lines.map(l => ({ y: +(l.y - d.body.y).toFixed(2), h: l.h, by: +(l.by - d.body.y).toFixed(2), bbot: +(l.bbot - d.body.y).toFixed(2) })), dots: [] }
  for (const x of d.ds) {
    const above = d.lines.filter(l => l.bot <= x.y + 0.5).pop(), below = d.lines.find(l => l.y >= x.y + x.h - 0.5)
    const px = await W.dotPx(p, x)
    out.dots.push({ m: (x.waiting ? 'ring?' : 'fill') + x.seq, dx: +(x.x - x.parX).toFixed(2), y: +(x.y - d.body.y).toFixed(2), w: x.w, h: x.h, bg: x.bg, bw: x.bw,
      spAbove: above ? +(x.y - (d.list === 'typing' ? above.bbot : above.bot)).toFixed(2) : null,
      spBelow: below ? +((d.list === 'typing' ? below.by : below.y) - (x.y + x.h)).toFixed(2) : null,
      toLetter: letter.length ? +(x.x - letter[0]).toFixed(2) : null, px: W.ringVerdict(px, W.COLORS[x.seq]), centre: px.centre })
  }
  return out
}
function diff(a, b) {
  const out = []
  if (a.order !== b.order) out.push(`order built "${a.order}" vs drawing "${b.order}"`)
  a.lines.forEach((l, i) => { const m = b.lines[i]; if (!m) return; for (const k of ['y', 'h']) if (Math.abs(l[k] - m[k]) > 2) out.push(`line ${i} ${k} built ${l[k]} drawing ${m[k]}`) })
  a.dots.forEach((x, i) => { const m = b.dots[i]; if (!m) { out.push('dot ' + i + ' missing in drawing'); return }
    for (const k of ['dx', 'y', 'w', 'h']) if (Math.abs(x[k] - m[k]) > 2) out.push(`dot ${i} ${k} built ${x[k]} drawing ${m[k]}`)
    if (x.px.centreIsGround !== m.px.centreIsGround) out.push(`dot ${i} (${x.m}) centre built ${JSON.stringify(x.centre)} (${x.px.centreIsGround ? 'hollow' : 'filled'}) drawing ${JSON.stringify(m.centre)} (${m.px.centreIsGround ? 'hollow' : 'filled'})`) })
  return out
}
async function measure(p, name) {
  await p.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur())
  const built = await fig(p); const bp = await W.airPic(p, `X12-${SZ}-${name}-built`)
  await p.addStyleTag({ content: DRAW }).then(h => h.evaluate(e => e.id = 'w2draw')); await W.wait(p, 150)
  const drawn = await fig(p); const dp = await W.airPic(p, `X12-${SZ}-${name}-drawing`)
  await p.evaluate(() => document.getElementById('w2draw').remove()); await W.wait(p, 150)
  const df = diff(built, drawn)
  W.log(`X12 ${SZ} ${name} built ${JSON.stringify(built)}`); W.log(`X12 ${SZ} ${name} drawing ${JSON.stringify(drawn)}`)
  W.check(`X12-${SZ}-${name}`, df.length === 0, 'built vs the drawing\'s figures (>2px or fill)', df.length ? df.join(' | ') : 'no difference', `${bp} / ${dp}`)
  /* close-ups of the dots, built */
  const d = await W.dots(p); const g = W.gapRect(d)
  if (g) await W.close(p, `X12-${SZ}-${name}-close`, g, 4)
  return { built, drawn, df }
}
const res = {}
{
  const { b, p } = await W.fresh(SZ)
  W.log('build', JSON.stringify(await X.build(p, 'AL2')))
  await W.openAir(p, '#eWeek', X.DI, X.GI)
  res.s1 = await measure(p, 's1-two-amendments')
  await W.pressX(p, 2); await W.wait(p, 300)
  res.s2 = await measure(p, 's2-after-x')
  await W.closeAir(p)
  await W.weekDay(p, X.DI, 'viewsched'); await W.openAir(p, '#vWeek', X.DI, X.GI)
  res.s3 = await measure(p, 's3-view-only-issued')
  await W.closeAir(p)
  W.log('errs', JSON.stringify(p.errs)); await b.close()
}
{
  const { b, p } = await W.fresh(SZ)
  W.log('lines', await W.setLines(p, '#eWeek', X.DI, X.GI, [X.T, X.F, X.K]))
  await W.publishDay(p, X.DI)
  await W.openAir(p, '#eWeek', X.DI, X.GI)
  for (let k = 0; k < 5; k++) { const n = await p.locator('#airBody [data-airi]').count(); if (!n) break; await W.pressX(p, n - 1) }
  res.s4w = await measure(p, 's4-all-removed-typing-waiting')
  await W.closeAir(p); W.log('AL1', JSON.stringify(await W.publishAL(p, X.DI)))
  await W.weekDay(p, X.DI, 'viewsched'); await W.openAir(p, '#vWeek', X.DI, X.GI)
  res.s4 = await measure(p, 's4-all-removed-view')
  await W.closeAir(p)
  W.log('errs', JSON.stringify(p.errs)); await b.close()
}
W.saveResults(`C:/Users/User/AppData/Local/Temp/claude/s/734957849937/scratchpad/w2-x12-${SZ}.json`)
