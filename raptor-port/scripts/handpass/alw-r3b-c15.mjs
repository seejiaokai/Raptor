/* r3b C15 (desktop; ENG=webkit for WebKit): waiting request + emptied remark; change the request on the Inputs page; 60 s away on a second tab; back; board in/out; week away/back; reload; sign out/in. */
import { createRequire } from 'node:module'
import * as L from './alw-lib.mjs'
import * as B from './alw-r3b-lib.mjs'
import * as S from './alw-r3b-setup.mjs'
const require = createRequire(process.cwd() + '/package.json')
const ENG = process.env.ENG || 'chromium'
console.log('alw-r3b-c15 v2', ENG)
if (ENG === 'webkit') L.SIZES.D = { eng: require('@playwright/test').webkit, opts: { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1 } }
const DAY = S.DAY
const { b, ctx, p } = await L.world('D')
const st = await S.build(p, { noAL: true })
const id = st.id, k1 = st.k1
const R = async (t, wait = 0) => {
  if (wait) await L.wait(p, wait)
  const c = await B.copies(p, id).catch(() => 'err')
  const r = await B.read(p, `#eWeek .txed[data-txt="${k1}"]`).then(x => [x.aln, x.alc, x.alo, x.line, x.style, x.thick, x.text]).catch(() => 'none')
  L.log(`[${ENG}] ${t}`, JSON.stringify({ req: Array.isArray(c) ? c.map(x => [x.text, x.aln, x.alc, x.line, x.style, x.thick]) : c, k1: r }))
}
await R('after set-up (waiting request, waiting remark)')
await L.pic(p, `c15-${ENG}-0-setup`, `#eWeek .txed[data-txt="${k1}"]`, 100)
/* the Inputs page: change the request there */
await L.go(p, 'inputs'); await L.wait(p, 800)
const bar = p.getByText("Saber · OL", { exact: true }).filter({ visible: true }).first(); const onInputs = await bar.count()
L.log('request item on the Inputs page (by its id)', onInputs)
let changed = 'no'
if (onInputs) { await bar.click(); await L.wait(p, 700); await p.locator('#inpEditRmk').click(); await p.keyboard.press('Control+A'); await p.keyboard.type('second'); await p.locator('#inpEditSave').click(); await L.wait(p, 900); changed = 'yes: ' + await L.note(p) }
L.log('changed on Inputs page', changed)
await L.pic(p, `c15-${ENG}-1-inputs`)
/* a second tab brought to the front: the first is hidden */
const p2 = await ctx.newPage(); await p2.goto('about:blank'); await p2.bringToFront()
L.log('first tab visibility while away', await p.evaluate(() => document.visibilityState + '/' + document.hidden))
await new Promise(r => setTimeout(r, 62000))
await p.bringToFront()
await L.go(p, 'editsched'); await L.weekDay(p, DAY)
await R('back on Edit Schedule after 62 s away (first read, no wait)')
await R('settled (+1.5 s)', 1500)
await L.pic(p, `c15-${ENG}-2-back`, `#eWeek .txed[data-txt="${k1}"]`, 100)
await L.openBoard(p, DAY); await L.wait(p, 800); await L.closeBoard(p); await L.wait(p, 900); await L.weekDay(p, DAY)
await R('after entering and leaving the board')
/* the week buttons */
const chip = txt => p.locator('button, a, div, span').filter({ hasText: new RegExp('^' + txt + '$') }).filter({ visible: true }).first()
await chip('Jul 20').click().catch(e => L.log('Jul 20 chip click failed')); await L.wait(p, 1500)
L.log('week shown', await p.evaluate(() => document.querySelector('#eWeek .day') && document.querySelector('#eWeek .day').textContent.slice(0, 24)))
await chip('Jul 13').click().catch(e => L.log('Jul 13 chip click failed')); await L.wait(p, 1500); await L.weekDay(p, DAY)
await R('after another week and back (week buttons)')
await p.reload(); await L.wait(p, 3000)
await p.waitForSelector('#luser, #vWeek .day, #eWeek .day', { state: 'attached', timeout: 30000 })
L.log('after reload: page', await p.evaluate(() => window.CURPAGE), 'login box', await p.locator('#luser').count())
if (await p.locator('#luser').count()) { await L.signIn(p, 'ad', 'a') }
await L.go(p, 'editsched'); await L.weekDay(p, DAY)
await R('after reload', 800)
await L.pic(p, `c15-${ENG}-3-reload`, `#eWeek .txed[data-txt="${k1}"]`, 100)
await L.signOut(p); await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched'); await L.weekDay(p, DAY)
await R('after sign out and in', 800)
L.log('errors', p.errs)
await b.close()
