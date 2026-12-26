// f-s8 v1 - walker F, "if time": F91 / A32 - at PC67 (Chromium started at 0.8375 = 125% x 67%, window 2293x1090), W2560
// (started at 1, 2560x1300) and N830 (started at 1.25, 830x730): a jump from Squadrons with "cinc" typed (F59), a row
// opened half under the band (F82), a pick from the page's foot (F75). Then F72's PC part / A32: on Squadrons with a
// search typed, the real window made narrower than the split and wider again (CDP's window bounds - the window itself,
// nothing emulated), the jumps read after each. Hunter (Saber for the pick), `cards`.
import * as L from './f-lib.mjs'
import { toPage, search, jumpFrom, brief } from './f-jump.mjs'
import { cutRow, pressCut, closeOpen } from './f-slide.mjs'
const { say, J } = L
say('f-s8 v1')
const ONLY = process.env.ONLY || ''
const want = k => !ONLY || ONLY.split(',').includes(k)
const SIZES = [['PC67', { dz: 0.67 }], ['W2560', { scale: 1, w: 2560, h: 1300 }], ['N830', { scale: 1.25, w: 830, h: 730 }]]
for (const [tag, sz] of SIZES) {
  if (!want(tag)) continue
  const s = await L.open('cards', sz)
  const P = s.page
  try {
    await L.signIn(s, 'ad2'); await L.users(s)
    const js0 = L.jstr(await L.jumps(s)); const col = await L.column(s)
    say(tag, 'window', J(await P.evaluate(() => [innerWidth, innerHeight, devicePixelRatio])), 'jumps', js0, 'column', J(col && { x: col.x, w: col.w }))
    await L.shot(s, `F91-${tag}-0-users`)
    let jump = null
    if (js0) {
      await search(s, 'cinc'); await toPage(s, 'Squadrons')
      const jp = L.jstr(await L.jumps(s))
      const o = await jumpFrom(s, 'incoming', { pic: `F91-${tag}-1-incoming` })
      jump = { onPage: jp, r: brief(o), ok: o.ok }
    }
    await closeOpen(s)
    const c = await cutRow(s, 'Outlaw')
    const r = c ? await pressCut(s, 'Outlaw') : null
    await L.shot(s, `F91-${tag}-2-outlaw-opened`)
    const slide = r && { cutTop: c.row.top, approx: !!c.approx, foot: r.foot, nameTop: r.after?.nameTop, open: r.after?.open, gap: r.gap, ySeq: r.ySeq }
    await closeOpen(s)
    // the pick from the foot (Saber)
    await L.as(s, 'ad'); await L.users(s); await L.toFoot(s)
    const b = { y: await P.evaluate(() => Math.round(scrollY)), lit: await L.lit(s) }
    await L.pick(s, 149); await L.settle(s); await L.sleep(800)
    const l = await L.line(s)
    const pick = { before: b, sqn: await P.evaluate(() => document.querySelector('#sqnMenuBtn')?.textContent.trim()), y: l.y, lit: await L.lit(s), people: l.heads.people?.top, line: l.line }
    await L.shot(s, `F91-${tag}-3-picked-149`)
    say(tag, J({ jump, slide, pick }))
    L.row(`F91 ${tag}`, (!jump || jump.ok) && slide?.open && slide.nameTop >= slide.foot - 1 && pick.y === 0 && pick.lit.join() === 'people' ? 'PASS' : 'FAIL', { jump, slide, pick }, [`F91-${tag}-1-incoming-stop.png`, `F91-${tag}-2-outlaw-opened.png`, `F91-${tag}-3-picked-149.png`])
    say('ERRS', J(s.errs))
  } finally { await L.done(s) }
}
if (want('a32')) {
  const s = await L.open('cards')
  const P = s.page
  try {
    await L.signIn(s, 'ad2'); await L.users(s); await L.assertWhole(s)
    await search(s, 'cinc'); await toPage(s, 'Squadrons')
    const cdp = await s.ctx.newCDPSession(P)
    const { windowId } = await cdp.send('Browser.getWindowForTarget')
    const steps = []
    for (const w of [1536, 900, 700, 600, 700, 900, 1536]) {
      await cdp.send('Browser.setWindowBounds', { windowId, bounds: { width: w, height: 730 } })
      await L.sleep(900)
      const st = { w, inner: await P.evaluate(() => innerWidth), cur: await L.curPage(s), jumps: L.jstr(await L.jumps(s)), phoneJumps: await P.evaluate(() => [...document.querySelectorAll('.od-jumps > button.od-jump:not([data-probe])')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.dataset.jump + (b.classList.contains('off') ? '(grey)' : '') + (b.classList.contains('on') ? '*' : ''))), cats: await P.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 14))), find: await P.evaluate(() => { const f = document.querySelector('#accFind'); return f ? f.value + (f.getBoundingClientRect().width > 1 ? '' : '(hidden)') : null }), wide: await P.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1) }
      steps.push(st); say('  A32', J(st))
      await L.shot(s, `A32-${steps.length}-w${w}`)
    }
    const back = steps.at(-1)
    let o = null
    if (back.jumps) o = await jumpFrom(s, 'incoming', { pic: 'A32-8-after-resize-incoming' })
    say('A32 jump after', o && brief(o))
    L.row('A32 + F72 PC (narrow and wide again on Squadrons with a search)', back.jumps && !/grey/.test(back.jumps) && o?.ok && !steps.some(x => x.wide) ? 'PASS' : 'FAIL', { steps, jump: o && brief(o) }, steps.map((x, i) => `A32-${i + 1}-w${x.w}.png`).concat(['A32-8-after-resize-incoming-stop.png']))
    say('ERRS', J(s.errs))
  } finally { await L.done(s) }
}
await L.closeAll()
L.dump('f-s8-rows.json')
