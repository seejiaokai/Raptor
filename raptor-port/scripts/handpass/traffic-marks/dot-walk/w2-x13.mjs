/* X13 (Fable D13 = Astra D4) — the Scheduler Board's working Traffic window, phone and desktop layouts: the same dots as
   Edit Schedule's; ✕ on the board hits the right line; every way out. Run: SZ=P | SZ=D node <this> */
import * as W from './w2-lib.mjs'
const SZ = process.env.SZ || 'D'
W.log('w2-x13 v1', SZ)
const N = s => `X13-${SZ}-${s}`
const { b, p } = await W.fresh(SZ)
await W.original(p)
await W.removeWords(p, [W.L2]); W.log('AL1', JSON.stringify(await W.publishAL(p, W.DI)))
/* Edit Schedule's window first: the reference */
await W.openAir(p, '#eWeek', W.DI, W.GI); const es = await W.dots(p); W.log('ES', W.dotsShort(es)); await W.airPic(p, N('1-editsched'))
await W.closeAir(p)
W.log('board up', await W.openBoard(p, W.DI))
let r = await W.openAir(p, '#schedBoard', W.DI, W.GI); W.log('board open', r)
const bd = await W.dots(p); W.log('BOARD', W.dotsShort(bd)); await W.airPic(p, N('2-board'))
W.check(N('same-as-editsched'), bd && es && bd.order === es.order && JSON.stringify(bd.ds.map(x => [x.seq, x.waiting, x.bg])) === JSON.stringify(es.ds.map(x => [x.seq, x.waiting, x.bg])), 'board window = Edit Schedule window (order, colours)', `ES ${es.order} | BOARD ${bd.order}`, N('2-board.png'))
/* ✕ on L3 on the board, then type L4 → "… CHECKED" */
const i3 = await p.evaluate(w => [...document.querySelectorAll('#airBody [data-airi]')].findIndex(b => b.value === w), W.L3)
{
  const el = p.locator(`#airBody [data-airdel="${i3}"]`); const bb = await el.boundingBox()
  if (SZ === 'P') await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); else await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2)
  await W.wait(p, 60); await W.airPic(p, N('3-x-L3-tap')); await W.wait(p, 600); await W.airPic(p, N('3-x-L3-settled'))
}
const ax = await W.dots(p); W.log('after x', W.dotsShort(ax))
W.check(N('x-hit-right-line'), JSON.stringify(ax.lines.map(l => l.v)) === JSON.stringify([W.L1, W.L4]), '✕ on the tanker took the tanker', JSON.stringify(ax.lines.map(l => l.v)))
W.check(N('run-order'), ax.order === `[${W.L1.slice(0, 12)}] ●1 o2 [${W.L4.slice(0, 12)}]`, 'AL1 filled dot then AL2 waiting dot, in the lines\' order, between L1 and L4', ax.order + ' ; ' + ax.ds.map(x => `${x.seq}${x.waiting ? 'w' : ''} dx${x.x - x.parX}`).join(','))
const L4C = W.L4 + ' CHECKED'
const i4 = await p.evaluate(w => [...document.querySelectorAll('#airBody [data-airi]')].findIndex(b => b.value === w), W.L4)
await W.typeLine(p, i4, L4C); await W.airPic(p, N('4-typed'))
const at = await W.dots(p); W.log('after typing', W.dotsShort(at))
W.check(N('typing-kept-dots'), at.order === `[${W.L1.slice(0, 12)}] ●1 o2 [${L4C.slice(0, 12)}]`, 'typed line below the run; run unmoved', at.order)
/* every way out — the board must stay */
async function wayOut(how) {
  if (!(await W.airOpen(p))) await W.openAir(p, '#schedBoard', W.DI, W.GI)
  const pre = await W.dots(p)
  if (how === 'Done') await W.press(p, '#airDone')
  else if (how === 'X') await W.press(p, '#airClose')
  else if (how === 'Escape') { await p.keyboard.press('Escape'); await W.wait(p, 350) }
  else if (how === 'outside') {
    const bb = await p.locator('#airpop .airpop-box').boundingBox(); const vh = p.viewportSize().height
    const y = bb.y + bb.height + 40 < vh ? bb.y + bb.height + 40 : bb.y - 20; const x = bb.x + bb.width / 2
    if (SZ === 'P') await p.touchscreen.tap(x, y); else await p.mouse.click(x, y)
    await W.wait(p, 400)
  }
  const open = await W.airOpen(p), board = await W.boardUp(p)
  await W.pic(p, N(`5-out-${how}`))
  W.check(N(`out-${how}`), !open && board, `${how} closes the window and leaves the board up`, `window open=${open} board up=${board} (dots before ${pre && pre.order})`, N(`5-out-${how}.png`))
}
for (const how of ['Done', 'X', 'Escape', 'outside']) await wayOut(how)
/* reopen on the board, then on Edit Schedule: the same two dots and the typed line */
await W.openAir(p, '#schedBoard', W.DI, W.GI); const re = await W.dots(p); await W.airPic(p, N('6-board-reopen')); await W.closeAir(p)
let lay = null
if (SZ === 'P') {
  /* the phone's Desktop layout of the board: ⋯ then Desktop layout */
  await W.press(p, '#sbMore'); await W.wait(p, 200); lay = await W.press(p, '#sbMoreWide'); await W.wait(p, 800)
  r = await W.openAir(p, '#schedBoard', W.DI, W.GI); W.log('wide open', r)
  const wd = await W.dots(p); W.log('WIDE', W.dotsShort(wd)); await W.pic(p, N('7-board-desktop-layout')); await W.airPic(p, N('7-board-desktop-layout-window'))
  W.check(N('desktop-layout-same'), wd && wd.order === re.order, 'the phone board\'s Desktop layout: the same dots', `${wd && wd.order} vs ${re.order}`)
  await W.closeAir(p)
  await W.press(p, '#sbMore'); await W.wait(p, 200); await W.press(p, '#sbMoreWide'); await W.wait(p, 800)
}
await W.closeBoard(p)
await W.openAir(p, '#eWeek', W.DI, W.GI); const es2 = await W.dots(p); await W.airPic(p, N('8-editsched-after'))
W.check(N('editsched-agrees'), es2.order === re.order && es2.order === at.order, 'Edit Schedule shows the board\'s ✕ and typing', `ES ${es2.order} | board reopen ${re.order}`)
const px = []; for (const d of es2.ds) px.push(W.ringVerdict(await W.dotPx(p, d), W.COLORS[d.seq]))
W.log('ES dots painted', JSON.stringify(es2.ds.map((d, i) => ({ seq: d.seq, waiting: d.waiting, bg: d.bg, centreIsGround: px[i].centreIsGround }))))
const g = W.gapRect(es2); if (g) await W.close(p, N('8-close'), g, 4)
W.log('traffic', JSON.stringify(await W.traffic(p, W.DI, W.GI)))
W.log('errs', JSON.stringify(p.errs)); await b.close()
