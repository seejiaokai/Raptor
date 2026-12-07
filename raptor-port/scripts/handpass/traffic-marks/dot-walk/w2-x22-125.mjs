/* X22 at his PC's 125% (Astra D24): the eight-amendment world saved by w2-x22.mjs (SZ=D, AL8 waiting), reopened in a
   Chromium STARTED at 125% scaling; the eight dots read and pictured. */
import * as W from './w2-lib.mjs'
import { createRequire } from 'node:module'
import { existsSync } from 'node:fs'
const require = createRequire(process.cwd() + '/package.json')
const { chromium } = require('@playwright/test')
const CH = process.env.CHROMIUM || ''
W.log('w2-x22-125 v1')
const b = await chromium.launch({ ...(CH && existsSync(CH) ? { executablePath: CH } : {}), args: ['--force-device-scale-factor=1.25', '--window-size=1536,864'] })
const ctx = await b.newContext({ viewport: null, storageState: 'C:/Users/User/AppData/Local/Temp/claude/s/734957849937/scratchpad/w2-x22-state.json' })
await ctx.clock.install({ time: new Date(W.CLOCK) })
const p = await ctx.newPage(); p.size = 'D'; p.errs = []
p.on('pageerror', e => p.errs.push(e.message))
await W.signIn(p)
const m = await p.evaluate(() => ({ dpr: devicePixelRatio, iw: innerWidth, ih: innerHeight })); p.viewportSize = () => ({ width: m.iw, height: m.ih }); W.log(JSON.stringify(m))
await W.go(p, 'editsched'); await W.weekDay(p, W.DI)
for (const [root, page, nm] of [['#eWeek', 'editsched', 'typing'], ['#vWeek', 'viewsched', 'read-working']]) {
  if (page === 'viewsched') { await W.weekDay(p, W.DI, 'viewsched'); await W.viewWork(p, W.DI, true) }
  await W.openAir(p, root, W.DI, W.GI)
  const d = await W.dots(p); const out = []
  for (const x of d.ds) out.push({ seq: x.seq, w: x.w, h: x.h, x: +(x.x - x.parX).toFixed(2), ...W.ringVerdict(await W.dotPx(p, x), W.COLORS[x.seq]) })
  const g = W.gapRect(d); const f = await W.close(p, `X22-D125-${nm}`, { x: g.x + 18, y: g.y + 18, w: 110, h: g.h - 36 }, 4)
  const apartOk = out.every((o, i) => i === 0 || Math.abs(o.x - out[i - 1].x - 10) < 0.6) && out.every(o => Math.abs(o.w - 6) < 0.6 && Math.abs(o.h - 6) < 0.6)
  W.check(`X22-D125-${nm}-place`, out.length === 8 && apartOk, 'eight dots 6x6, 10px apart, at 125%', out.map(o => `AL${o.seq}@${o.x}`).join(' '), f)
  W.check(`X22-D125-${nm}-ring`, out[7] && out[7].centreIsGround, 'AL8 waiting a ring at 125%', out.map(o => `AL${o.seq} ${o.centreIsGround ? 'HOLLOW' : 'FILLED'}`).join(' ; '), f)
  await W.closeAir(p)
}
W.log('errs', JSON.stringify(p.errs)); await b.close()
