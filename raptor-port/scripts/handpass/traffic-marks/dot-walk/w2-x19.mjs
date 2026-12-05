/* X19 (Fable D19 = Astra D22) — the plain-user round (D1557): a scheduler's everyday run on a published day, end to end,
   every open / close control pressed, a reload, Undo of the publish, a member reading. Run: SZ=P | SZ=D node <this> */
import * as W from './w2-lib.mjs'
const SZ = process.env.SZ || 'D'
W.log('w2-x19 v1', SZ)
const N = s => `X19-${SZ}-${s}`
const NEW = 'CHARLIE <090 / A & B / 1300H - 1715H'
const DI = W.DI, GI = W.GI
const { b, p } = await W.fresh(SZ)
async function tap(sel, name) {
  const el = p.locator(sel).filter({ visible: true }).first(); await el.scrollIntoViewIfNeeded().catch(() => {}); const bb = await el.boundingBox()
  if (!bb) return 'no ' + sel
  if (SZ === 'P') await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); else await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2)
  await W.wait(p, 60); await W.pic(p, N(name + '-tap')); await W.wait(p, 550); await W.pic(p, N(name + '-settled')); return 'ok'
}
const pend = () => W.dayState(p, DI)
await W.original(p)
/* 1. open Traffic from Edit Schedule by its button */
await W.weekDay(p, DI)
const btnSel = `#eWeek .airbtn[data-air="${DI}|${GI}"]`
await p.locator(btnSel).first().evaluate(e => e.scrollIntoView({ block: 'center' })); await W.wait(p, 200)
W.log('open', await tap(btnSel, '01-open-traffic'), await W.airOpen(p))
/* 2. ✕ the helo */
const iH = await p.evaluate(w => [...document.querySelectorAll('#airBody [data-airi]')].findIndex(b => b.value === w), W.L2)
W.log('x', await tap(`#airBody [data-airdel="${iH}"]`, '02-x-helo'))
let d = await W.dots(p); W.log('after x', W.dotsShort(d))
W.check(N('02-x-dot'), d.order === `[${W.L1.slice(0, 12)}] o1 [${W.L3.slice(0, 12)}] [${W.L4.slice(0, 12)}]`, 'helo gone, a waiting AL1 dot in its gap', d.order, N('02-x-helo-settled.png'))
/* 3. Add row, type the literal line, Done with no tap-away first */
W.log('add', await tap('#airAdd', '03-add-row'))
const n = await p.locator('#airBody [data-airi]').count()
await W.typeLine(p, n - 1, NEW, { leave: false }); await W.pic(p, N('04-typed-caret-in-box'))
W.log('done', await tap('#airDone', '05-done-no-blur'), 'open', await W.airOpen(p))
W.log('saved', JSON.stringify(await W.traffic(p, DI, GI)), JSON.stringify(await pend()))
W.check(N('05-done-saves-typed'), (await W.traffic(p, DI, GI)).includes(NEW), 'Done with the caret still in the box keeps the typed line, literal', JSON.stringify(await W.traffic(p, DI, GI)))
/* 4. the Traffic button's mark, and the pending list names the change */
const bt = await W.airBtn(p, '#eWeek', DI, GI); W.log('button', JSON.stringify(bt))
await W.close(p, N('06-traffic-button'), await p.locator(btnSel).first().boundingBox().then(r => ({ x: r.x, y: r.y, w: r.width, h: r.height })), 12)
W.check(N('06-button-mark'), bt && bt.m === 'n1', 'the Traffic button wears AL1\'s waiting mark', JSON.stringify(bt))
const pl = p.locator(`#eWeek [data-pendlist="${DI}"]`).first()
let plTxt = ''
if (await pl.count()) {
  await pl.scrollIntoViewIfNeeded(); await pl.click(); await W.wait(p, 700)
  plTxt = await p.evaluate(() => { const w = [...document.querySelectorAll('.chgwin, #chgWin, [role=dialog]')].find(e => e.getBoundingClientRect().width > 0); return w ? w.innerText.replace(/\s+/g, ' ').slice(0, 700) : document.body.innerText.match(/Traffic[^\n]{0,200}/)?.[0] || '' })
  await W.pic(p, N('07-pending-list'))
  W.log('pending list', plTxt)
  await p.keyboard.press('Escape'); await W.wait(p, 300)
}
W.check(N('07-pending-names-traffic'), /traffic/i.test(plTxt), 'the pending list names the Traffic change', plTxt.slice(0, 300), N('07-pending-list.png'))
/* 5. a member reads View-only BEFORE the publish: the helo still there, no dot, no change made by reading */
const st0 = await pend()
await W.signOut(p); await W.signIn(p, 'us', 'us'); await W.go(p, 'viewsched'); await W.weekDay(p, DI, 'viewsched')
await W.openAir(p, '#vWeek', DI, GI); d = await W.dots(p); await W.airPic(p, N('08-member-before-issue'))
W.check(N('08-member-before-issue'), d && d.ds.length === 0 && d.lines.some(l => l.v === W.L2) && !d.lines.some(l => l.v.includes('CHARLIE')), 'member, before AL1 goes out: the issued Original (helo there, no dot, no new line)', d && d.order)
await W.closeAir(p); await W.signOut(p); await W.signIn(p); await W.go(p, 'editsched'); await W.weekDay(p, DI)
W.check(N('08-reading-changes-nothing'), JSON.stringify(await pend()) === JSON.stringify(st0), 'reading changed nothing', JSON.stringify(st0) + ' -> ' + JSON.stringify(await pend()))
/* 6. reload: the literal line and one dot */
await p.reload(); await p.waitForSelector('#luser, #vWeek .day, #eWeek .day', { state: 'attached' }); await W.signIn(p); await W.go(p, 'editsched'); await W.weekDay(p, DI)
await W.openAir(p, '#eWeek', DI, GI); d = await W.dots(p); await W.airPic(p, N('09-after-reload'))
W.check(N('09-after-reload'), d.ds.length === 1 && d.lines.some(l => l.v === NEW), 'after a reload: one waiting dot, the line exactly as typed', d.order + ' | ' + JSON.stringify(d.lines.map(l => l.v)))
/* close by the window's ✕ (D: then Escape after a reopen; P: a tap outside) */
await tap('#airClose', '10-close-x')
await W.openAir(p, '#eWeek', DI, GI)
if (SZ === 'D') { await p.keyboard.press('Escape'); await W.wait(p, 300); W.check(N('10-escape'), !(await W.airOpen(p)), 'Escape closes it', 'open=' + await W.airOpen(p)) }
else { const bb = await p.locator('#airpop .airpop-box').boundingBox(); await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height + 40); await W.wait(p, 60); await W.pic(p, N('10-outside-tap')); await W.wait(p, 400); W.check(N('10-outside'), !(await W.airOpen(p)), 'a tap outside closes it', 'open=' + await W.airOpen(p)) }
/* 7. the four sign-offs and Publish AL1, reopen: filled */
W.log('AL1', JSON.stringify(await W.publishAL(p, DI)))
await W.openAir(p, '#eWeek', DI, GI); d = await W.dots(p); const rows = await W.rowsTxt(p); await W.airPic(p, N('11-after-publish'))
W.log(rows)
W.check(N('11-after-publish'), d.ds.length === 1 && !d.ds[0].waiting && d.ds[0].bg === W.COLORS[1], 'after Publish AL1: the dot filled lemon', W.dotsShort(d))
await W.closeAir(p)
/* 8. Undo the publish from the top bar, reopen (RECORD), Redo */
W.log('undo', await W.undo(p)); await W.wait(p, 500); W.log('state', JSON.stringify(await pend()), await W.note(p))
await W.openAir(p, '#eWeek', DI, GI); d = await W.dots(p); await W.airPic(p, N('12-after-undo-publish'))
W.check(N('12-after-undo-publish'), 'RECORD', 'Undo of the publish, reopened', W.dotsShort(d) + ' ' + JSON.stringify(await pend()), N('12-after-undo-publish.png'))
await W.closeAir(p); W.log('redo', await W.redo(p)); await W.wait(p, 500); W.log('state', JSON.stringify(await pend()))
await W.openAir(p, '#eWeek', DI, GI); d = await W.dots(p); await W.airPic(p, N('13-after-redo'))
W.check(N('13-after-redo'), d.ds.length === 1 && !d.ds[0].waiting, 'Redo: AL1 out again, the dot filled', W.dotsShort(d))
await W.closeAir(p)
/* 9. the member reads View-only after AL1: the dot, no boxes, the literal line */
await W.signOut(p); await W.signIn(p, 'us', 'us'); await W.go(p, 'viewsched'); await W.weekDay(p, DI, 'viewsched')
await W.openAir(p, '#vWeek', DI, GI); d = await W.dots(p); await W.airPic(p, N('14-member-after-AL1'))
const boxes = await p.locator('#airBody input, #airBody .del, #airAdd').count()
W.check(N('14-member-after-AL1'), d.list === 'read' && boxes === 0 && d.ds.length === 1 && !d.ds[0].waiting && d.lines.some(l => l.v === NEW), 'member, AL1 out: read list, the filled dot, the line exactly as typed, no boxes', `${d.order} boxes=${boxes} | ${JSON.stringify(d.lines.map(l => l.v))}`)
await W.closeAir(p); await W.signOut(p); await W.signIn(p); await W.go(p, 'editsched'); await W.weekDay(p, DI)
/* 10. a look back at the Original: four lines, no dot */
W.log('lookback 0', await W.lookBack(p, DI, 0))
await W.openAir(p, '#eWeek', DI, GI); d = await W.dots(p); await W.airPic(p, N('15-lookback-original'))
W.check(N('15-lookback-original'), d.ds.length === 0 && d.lines.length === 4, 'the Original: four lines, no dot', d.order)
await W.closeAir(p); await W.goLive(p, DI)
W.log('errs', JSON.stringify(p.errs)); await b.close()
