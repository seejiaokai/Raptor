/* X18 (Fable D18 = Astra D23) — a whole wave removed (Undo / Redo, published), brought back by loading AL1, and a wave
   added in front: dots never cross to another wave, none from before a removal. Run: SZ=D node <this> */
import * as W from './w2-lib.mjs'
const SZ = process.env.SZ || 'D'
W.log('w2-x18 v1', SZ)
const N = s => `X18-${SZ}-${s}`
const DI = W.DI
const W0 = ['1 X AWACS / NORTH / FL300 / 0800H - 1200H']
const { b, p } = await W.fresh(SZ)
const giOf = label => p.evaluate(([di, l]) => window.DAYS[di].waves.findIndex(w => w.label === l), [DI, label])
const labels = () => p.evaluate(di => window.DAYS[di].waves.map(w => w.label), DI)
async function read(root, gi, name) {
  const o = await W.openAir(p, root, DI, gi); const d = await W.dots(p); const t = await p.evaluate(() => (document.getElementById('airTitle') || {}).textContent)
  await W.airPic(p, N(name)); W.log(name, o, t, d && d.order); await W.closeAir(p); return { o, t, order: d && d.order, n: d ? d.ds.length : null }
}
W.log('wave1', await W.setLines(p, '#eWeek', DI, 0, W0))
await W.original(p)
await W.removeWords(p, [W.L2]); W.log('AL1', JSON.stringify(await W.publishAL(p, DI)))
let r = await read('#eWeek', 1, '1-AL1-live'); const w1 = await read('#eWeek', 0, '1-wave1-live')
W.check(N('1-own-dots'), r.order.includes('●1') && w1.n === 0, 'AL1: WAVE 2 has its dot, WAVE 1 none', `WAVE 2 ${r.order} | WAVE 1 ${w1.order}`)
/* AL2: the whole wave removed on the board; Undo, Redo with its window open */
await W.openBoard(p, DI)
/* (the window is closed first: a press on the board under its veil only closes the window — as built) */
W.log('gdel', await W.press(p, `#schedBoard [data-gdel="${DI}.1"]`)); await W.wait(p, 500)
W.log('after remove', JSON.stringify(await labels()), 'window open', await W.airOpen(p), 'note', await W.note(p))
await W.pic(p, N('2-wave-removed-board'))
await W.undo(p); await W.wait(p, 500); W.log('after undo', JSON.stringify(await labels()))
r = await read('#schedBoard', 1, '3-undo-board')
W.check(N('3-undo'), r.order === `[${W.L1.slice(0, 12)}] ●1 [${W.L3.slice(0, 12)}] [${W.L4.slice(0, 12)}]`, 'Undo of the wave removal: its list and AL1\'s dot back', r.order)
const w1b = await read('#schedBoard', 0, '3-undo-wave1')
W.check(N('3-undo-wave1'), w1b.n === 0, 'WAVE 1 still no dot', w1b.order)
await W.openAir(p, '#schedBoard', DI, 1)
await W.redo(p); await W.wait(p, 500); W.log('after redo', JSON.stringify(await labels()), 'window open', await W.airOpen(p))
await W.pic(p, N('4-redo-window'))
W.check(N('4-redo-window-goes'), !(await W.airOpen(p)), 'Redo takes the wave away with its window open: the window goes with it', 'open=' + (await W.airOpen(p)))
const w1c = await read('#schedBoard', 0, '4-redo-wave1')
W.check(N('4-redo-wave1'), w1c.n === 0 && /WAVE 1/.test(w1c.t), 'after Redo (WAVE 2 gone) WAVE 1 has no dots of WAVE 2', `${w1c.t}: ${w1c.order}`)
await W.closeBoard(p)
W.log('AL2', JSON.stringify(await W.publishAL(p, DI)), JSON.stringify(await labels()))
const w1d = await read('#eWeek', 0, '5-AL2-wave1'); W.check(N('5-AL2-wave1'), w1d.n === 0, 'AL2 out (WAVE 2 removed): WAVE 1 no dots', w1d.order)
await W.weekDay(p, DI, 'viewsched'); const v = await read('#vWeek', 0, '5-AL2-view-wave1'); W.check(N('5-AL2-view-wave1'), v.n === 0, 'View-only issued AL2: WAVE 1 no dots', v.order)
await W.go(p, 'editsched'); await W.weekDay(p, DI)
/* AL3 waiting: AL1 loaded onto the working copy brings WAVE 2 back */
W.log('lookback 1', await W.lookBack(p, DI, 1))
for (let k = 0; k < 2; k++) {
  const t = await p.evaluate(di => { const b = [...document.querySelectorAll('button')].find(e => e.getBoundingClientRect().width > 0 && (e.matches(`[data-restore="${di}"]`) || /& load — confirm/i.test(e.textContent))); if (!b) return null; const t = b.textContent.trim(); b.click(); return t }, DI)
  W.log('load', t); await W.wait(p, 500); if (!t || /confirm/.test(t)) break
}
W.log('note', await W.note(p), JSON.stringify(await labels()), JSON.stringify(await W.dayState(p, DI)))
const g2 = await giOf('WAVE 2')
r = await read('#eWeek', g2, '6-brought-back')
W.check(N('6-brought-back'), r.n === 0, 'WAVE 2 brought back (AL3 waiting): no dots from before its removal (Fable M13: every line new)', r.order, N('6-brought-back.png'))
await W.weekDay(p, DI, 'viewsched'); await W.viewWork(p, DI, true)
const rv = await read('#vWeek', g2, '6-brought-back-view-working'); W.check(N('6-brought-back-view-working'), rv.n === 0, 'View-only working draft: the same', rv.order)
await W.viewWork(p, DI, false); await W.go(p, 'editsched'); await W.weekDay(p, DI)
/* a wave added in front: + Wave on the board, dragged above WAVE 1 */
await W.openBoard(p, DI)
W.log('wvadd', await W.press(p, `#schedBoard [data-wvadd="${DI}"]`)); await W.wait(p, 300)
const kinds = await p.evaluate(() => [...document.querySelectorAll('.wavemenu button, [role=menu] button')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.textContent.trim().slice(0, 30)))
W.log('kinds', JSON.stringify(kinds))
const pick = await p.evaluate(() => { const b = [...document.querySelectorAll('.wavemenu button, [role=menu] button')].filter(e => e.getBoundingClientRect().width > 0).find(e => /flying|wave/i.test(e.textContent) && !/template|hidden|⚙/i.test(e.textContent)); if (!b) return null; b.click(); return b.textContent.trim() })
W.log('picked', pick); await W.wait(p, 600); W.log('labels', JSON.stringify(await labels()))
const before = await labels(); const newGi = before.length - 1
const dr = await W.dragWave(p, DI, newGi, 0); W.log('drag', JSON.stringify(dr))
await W.pic(p, N('7-wave-in-front-board'))
const g2b = await giOf('WAVE 2')
r = await read('#schedBoard', g2b, '7-front-board-wave2'); const rn = await read('#schedBoard', 0, '7-front-board-newwave')
W.check(N('7-front-live'), /WAVE 2/.test(r.t) && rn.n === 0, 'with a wave in front, WAVE 2\'s window is WAVE 2\'s; the new wave has no dots', `${r.t}: ${r.order} | ${rn.t}: ${rn.order}`)
await W.closeBoard(p)
W.log('lookback 1', await W.lookBack(p, DI, 1))
const lb = await read('#eWeek', 1, '8-lookback-AL1-wave2')
W.check(N('8-lookback-AL1'), /WAVE 2/.test(lb.t) && lb.order.includes('●1'), 'look back at AL1 (live order changed): WAVE 2\'s own lines and its AL1 dot', `${lb.t}: ${lb.order}`, N('8-lookback-AL1-wave2.png'))
await W.goLive(p, DI)
W.log('errs', JSON.stringify(p.errs)); await b.close()
