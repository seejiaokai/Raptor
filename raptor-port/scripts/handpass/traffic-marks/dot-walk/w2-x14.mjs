/* X14 (Fable D14 + Astra D24 at 125%) — a desktop Chromium STARTED at 125% scaling (no emulated size), then the browser
   zoom stood in by starting it at 125% × 0.8 / 1.1 / 1.5 with the window's css size divided alike (what a page zoom does
   to the layout and the pixels). Two dots in one gap (AL2 waiting ring first, AL1 filled), typing list and read list. */
import * as W from './w2-lib.mjs'
import { createRequire } from 'node:module'
import { existsSync } from 'node:fs'
const require = createRequire(process.cwd() + '/package.json')
const { chromium } = require('@playwright/test')
const CH = process.env.CHROMIUM || ''
W.log('w2-x14 v1')
const STATE = 'C:/Users/User/AppData/Local/Temp/claude/s/734957849937/scratchpad/w2-x14-state.json'
async function world(z, state) {
  const dsf = 1.25 * z, w = Math.round(1536 / z), h = Math.round(864 / z)
  const b = await chromium.launch({ ...(CH && existsSync(CH) ? { executablePath: CH } : {}), args: [`--force-device-scale-factor=${dsf}`, `--window-size=${w},${h + 0}`] })
  const ctx = await b.newContext({ viewport: null, ...(state ? { storageState: state } : {}) })
  await ctx.clock.install({ time: new Date(W.CLOCK) })
  const p = await ctx.newPage(); p.size = 'D'; p.errs = []
  p.on('pageerror', e => { p.errs.push('PAGE ' + e.message); W.log('PAGE ERROR', e.message) })
  p.on('console', m => { if (m.type() === 'error') { p.errs.push('CONSOLE ' + m.text()); W.log('console error', m.text()) } })
  await W.signIn(p)
  const m = await p.evaluate(() => ({ dpr: devicePixelRatio, iw: innerWidth, ih: innerHeight }))
  W.log('world z', z, JSON.stringify(m))
  /* no emulated viewport: the picture helpers ask for its size — give them the real window's */
  p.viewportSize = () => ({ width: m.iw, height: m.ih })
  return { b, ctx, p, m }
}
const tag = z => `z${Math.round(z * 125)}`
async function look(p, z, where) {
  const d = await W.dots(p); W.log(tag(z), where, W.dotsShort(d))
  const out = []
  for (const x of d.ds) { const px = await W.dotPx(p, x); out.push({ seq: x.seq, waiting: x.waiting, x: x.x, y: x.y, w: x.w, h: x.h, bg: x.bg, bw: x.bw, ...W.ringVerdict(px, W.COLORS[x.seq]), centre: px.centre }) }
  const g = W.gapRect(d); let f = ''
  if (g) f = await W.close(p, `X14-D-${tag(z)}-${where}`, { x: g.x + 20, y: g.y + 14, w: 120, h: g.h - 28 }, 2)
  const apart = out.length === 2 ? +(out[1].x - out[0].x).toFixed(2) : null
  const gapBoxes = d.list === 'typing' && d.lines.length >= 2 ? +(d.lines[1].by - d.lines[0].bbot).toFixed(2) : null
  W.log(tag(z), where, JSON.stringify({ out, apart, gapBoxes, order: d.order }))
  /* NOT the build — a stand-in for the hollow rule winning (as the drawing has it), to see whether a 1.5px ring keeps a
     hole at this scale once the fill fault is put right */
  const h = await p.addStyleTag({ content: '#airBody .trgone > span[data-aln]{background:transparent !important}' })
  for (const x of (await W.dots(p)).ds.filter(x => x.waiting)) {
    const px = await W.dotPx(p, x); W.log(tag(z), where, 'STAND-IN hollow rule winning:', JSON.stringify({ centre: px.centre, rim: px.rim, ground: px.ground, ...W.ringVerdict(px, W.COLORS[x.seq]) }))
    await W.close(p, `X14-D-${tag(z)}-${where}-standin-hollow`, { x: x.x - 4, y: x.y - 4, w: 24, h: 14 }, 2)
  }
  await h.evaluate(e => e.remove()); await W.wait(p, 100)
  const ringOk = out.filter(o => o.waiting).every(o => o.centreIsGround), round = out.every(o => Math.abs(o.w - 6) < 0.6 && Math.abs(o.h - 6) < 0.6)
  W.check(`X14-${tag(z)}-${where}`, ringOk && round && out.length === 2 && apart >= 9.5,
    'two dots whole, 6x6, apart; the waiting one a ring (centre = ground)', `apart ${apart}px, gap between boxes ${gapBoxes}, ${out.map(o => `${o.waiting ? 'waiting' : 'out'} AL${o.seq} ${o.w}x${o.h} centre ${JSON.stringify(o.centre)} ${o.centreIsGround ? 'HOLLOW' : 'FILLED'}`).join(' ; ')}`, f)
}
/* build at 125% */
{
  const { b, ctx, p } = await world(1)
  await W.go(p, 'editsched'); await W.weekDay(p, W.DI)
  await W.original(p)
  await W.removeWords(p, [W.L3]); W.log('AL1', JSON.stringify(await W.publishAL(p, W.DI)))
  await W.removeWords(p, [W.L2])
  await ctx.storageState({ path: STATE })
  await b.close()
}
for (const z of [1, 0.8, 1.1, 1.5]) {
  const { b, p } = await world(z, STATE)
  await W.go(p, 'editsched'); await W.weekDay(p, W.DI)
  await W.openAir(p, '#eWeek', W.DI, W.GI); await W.airPic(p, `X14-D-${tag(z)}-typing-window`)
  await look(p, z, 'typing')
  await W.closeAir(p)
  await W.weekDay(p, W.DI, 'viewsched'); W.log('working', await W.viewWork(p, W.DI, true))
  await W.openAir(p, '#vWeek', W.DI, W.GI); await W.airPic(p, `X14-D-${tag(z)}-read-working-window`)
  await look(p, z, 'read-working')
  await W.closeAir(p)
  W.log('errs', JSON.stringify(p.errs)); await b.close()
}
