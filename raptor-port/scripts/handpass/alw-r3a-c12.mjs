/* [AL-LOOK] r3 walker A — C12: drawn thickness at 125% (and 100% for comparison): an emptied remark's line beside a changed remark's line. */
import * as A from './alw-r3a-lib.mjs'
import { createRequire } from 'node:module'
const L = A.L
const require = createRequire(process.cwd() + '/package.json')
const { chromium } = require('@playwright/test')
console.log('alw-r3a-c12 v1')
const LEM = [248, 243, 55]
async function run(label, launch, ctxOpts) {
  L.log('=== ' + label)
  const b = await chromium.launch(launch)
  const ctx = await b.newContext(ctxOpts)
  await ctx.clock.install({ time: new Date(L.CLOCK) })
  const p = await ctx.newPage(); p.size = 'D'; p.errs = []
  p.on('dialog', d => d.accept())
  if (ctxOpts.viewport === null) await p.setViewportSize({ width: 1536, height: 864 }).catch(() => {})
  p.viewportSize = p.viewportSize
  await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched'); await L.weekDay(p, 0)
  L.log('devicePixelRatio', await p.evaluate(() => devicePixelRatio), 'inner', await p.evaluate(() => [innerWidth, innerHeight]))
  await L.publishDay(p, 0); await A.away(p)
  const E = 'fr:0.0.0.0', C = 'fr:0.0.1.0'
  const BX = k => `#eWeek section.day[data-day="0"] [data-txt="${k}"]`
  await A.erase(p, BX(E), 'Backspace'); await A.away(p)
  await L.typeKey(p, C, 'CHANGED WORDS'); await A.away(p)
  for (const [tag, k] of [['emptied', E], ['changed', C]]) {
    const r = await A.read(p, BX(k)); const x = await A.px(p, BX(k), LEM, { pad: 6, tol: 110, name: `c12-${label}-${tag}-waiting` })
    L.log(label, tag, 'waiting', JSON.stringify({ text: r.text, line: r.line, style: r.style, thick: r.thick, aln: r.aln }), 'device-pixel rows:', A.trim(x), 'clip', x.w + 'x' + x.h, x.file)
  }
  L.log('publish AL1', JSON.stringify(await L.publishAL(p, 0))); await A.away(p)
  { const r = await A.read(p, BX(E)); const x = await A.px(p, BX(E), LEM, { pad: 6, tol: 110, name: `c12-${label}-emptied-newest` }); L.log(label, 'emptied newest', JSON.stringify({ line: r.line, style: r.style, thick: r.thick }), 'rows:', A.trim(x), x.file) }
  await b.close()
}
await run('dsf1', {}, { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1 })
await run('dsf125-emulated', {}, { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1.25 })
await run('dsf125-browser-started', { args: ['--force-device-scale-factor=1.25'] }, { viewport: { width: 1536, height: 864 }, deviceScaleFactor: undefined })
