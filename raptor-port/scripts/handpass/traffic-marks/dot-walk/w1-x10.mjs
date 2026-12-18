/* X10 (F-D10 = A-D9): typing beside a dot; Done without tapping away; reopen.
   run from raptor-port: SZ=P|D node scripts/handpass/traffic-marks/dot-walk/w1-x10.mjs */
import { L, fresh, make, pubAL, COMMON, L2, dots, seqKey, errs } from './w1-lib.mjs'
const SZ = process.env.SZ || 'D', N = `X10-${SZ}`
const { b, p } = await fresh(SZ)
const xs = async (di, gi, idxs) => { await L.openAir(p, '#eWeek', di, gi); for (const i of idxs) await L.pressX(p, i); await L.closeAir(p) }
const tapBox = async i => { const bb = await p.locator(`#airBody [data-airi="${i}"]`).boundingBox(); if (SZ === 'P') await p.touchscreen.tap(bb.x + bb.width - 12, bb.y + bb.height / 2); else await p.mouse.click(bb.x + bb.width - 12, bb.y + bb.height / 2); await L.wait(p, 250) }
const tag = i => p.evaluate(i => { const e = document.querySelector(`#airBody [data-airi="${i}"]`); e.__w1 = 'mine'; return true }, i)
const look = () => p.evaluate(() => { const a = document.activeElement; const ds = [...document.querySelectorAll('#airBody .trgone > span:not(.adot)')].map(s => { const r = s.getBoundingClientRect(); return `${Math.round(r.x)},${Math.round(r.y)}` }).join(' ')
  return { keys: a && a.dataset && a.dataset.airi != null ? a.dataset.airi : a.tagName, same: !!(a && a.__w1), val: a && a.value != null ? a.value : '', caret: a && a.selectionStart, dots: ds } })
/* Fable's (a) and (b) — Monday WAVE 2: AL1 removed HELO (filled dot), then ✕ TRAINER waiting (a ring at the foot) */
await make(p, 0, 1, COMMON)
await xs(0, 1, [1]); await pubAL(p, 0); await xs(0, 1, [2])
await L.weekDay(p, 0); await L.openAir(p, '#eWeek', 0, 1)
const s0 = await seqKey(p); const d0 = (await look()).dots
L.log(`${N} a start :: ${s0} :: dots ${d0}`)
await tapBox(1); await tag(1); await p.keyboard.press('End')
const steps = []
for (const ch of 'ABCDEF') { await p.keyboard.type(ch); await L.wait(p, 250); const l = await look(); steps.push(l); await L.airPic(p, `${N}-a-letter-${ch}`) }
L.log(`${N} a typing :: ${steps.map(l => `${l.keys}${l.same ? '=same box' : '=NEW BOX'} caret ${l.caret} "${l.val.slice(-8)}" dots ${l.dots}`).join(' | ')}`)
await L.leaveBox(p)
const la = await look(), sa = await seqKey(p); const nodeKept = await p.evaluate(() => !!document.querySelector('#airBody [data-airi="1"]').__w1)
await L.airPic(p, `${N}-a-tapped-away`)
L.log(`${N} a tap-away :: ${sa} :: dots ${la.dots} :: box node kept ${nodeKept}`)
L.check(`X10 ${SZ} a`, steps.every(l => l.same && l.dots === d0) && steps[5].val.endsWith('ABCDEF') && steps.every((l, i) => l.caret === steps[0].caret + i) && la.dots === d0 && /1 X TANKER[^·]*\[w2\]/.test(sa) && /●1/.test(sa) && nodeKept,
  'six letters typed under the dot: none lost, the caret kept, the dot still to the pixel; on tap-away the line waits (AL2), the dot where it was, the box not redrawn',
  `${s0} → ${sa}; dots ${d0} → ${steps.map(l => l.dots).join('/')} → ${la.dots}; caret ${steps.map(l => l.caret)}; node kept ${nodeKept}`)
/* (b) FIGHTER's box (above the dot) typed to HELO's old words */
await L.typeLine(p, 0, L2); const sb = await seqKey(p), lb = await look()
await L.airPic(p, `${N}-b-L1-typed-to-L2`)
L.check(`X10 ${SZ} b`, /^1 X HELO \/\[w2\] · ●1 · /.test(sb) && lb.dots === d0, 'FIGHTER typed to HELO\'s old words: one changed line, the dot unmoved (D3279 pt 1)', `${sb} dots ${lb.dots}`)
await L.closeAir(p)
/* (c) Tuesday WAVE 2, no AL1: ✕ HELO waiting, then FIGHTER's box typed to HELO's exact words — and the other side, one letter different (Tuesday WAVE 1) */
await make(p, 1, 1, COMMON, false); await make(p, 1, 0, COMMON)
await xs(1, 1, [1]); await xs(1, 0, [1])
await L.weekDay(p, 1); await L.openAir(p, '#eWeek', 1, 1); const c0 = await seqKey(p); await L.typeLine(p, 0, L2); const c1 = await seqKey(p); await L.airPic(p, `${N}-c-L1-to-L2-exact`); await L.closeAir(p)
await L.openAir(p, '#eWeek', 1, 0); await L.typeLine(p, 0, L2.replace('HELO', 'HELI')); const c2 = await seqKey(p); await L.airPic(p, `${N}-c-L1-to-L2-one-letter-off`); await L.closeAir(p)
L.check(`X10 ${SZ} c`, 'RECORD', 'the open reading: a line typed to a removed neighbour\'s exact words (beside: one letter different)', `${c0} → exact: ${c1} | one letter off: ${c2}`)
/* Astra's D9 — Wednesday WAVE 2: A B C D published; AL1 ✕ BRAVO; type ALPHA CHECKED, then CHARLIE CHECKED gradually with a pause and
   the caret moved; Done pressed with the keys still in the box (no tap away); reopen */
await make(p, 2, 1, ['ALPHA', 'BRAVO', 'CHARLIE', 'DELTA'])
await xs(2, 1, [1]); await pubAL(p, 2)
await L.weekDay(p, 2); await L.openAir(p, '#eWeek', 2, 1)
const e0 = (await look()).dots
await tapBox(0); await p.keyboard.press('End'); await p.keyboard.type(' CHECKED', { delay: 60 })
await tapBox(1); await p.keyboard.press('End'); await p.keyboard.type(' CHEC', { delay: 120 }); await L.wait(p, 800)
await p.keyboard.press('Home'); await L.wait(p, 200); await p.keyboard.press('End'); await p.keyboard.type('KED', { delay: 120 })
const e1 = await look(); await L.airPic(p, `${N}-d-typed-keys-still-in`)
/* Done with the keys in the box: on P a tap (WebKit, as his iPhone), and as element.click() — a tapped button takes no keys */
if (SZ === 'P') await L.press(p, '#airDone'); else await p.evaluate(() => document.getElementById('airDone').click())
await L.wait(p, 500)
const tr = await L.traffic(p, 2, 1), btn = await L.airBtn(p, '#eWeek', 2, 1), st = await L.dayState(p, 2)
await L.openAir(p, '#eWeek', 2, 1); const e2 = await seqKey(p), e2d = (await look()).dots; await L.airPic(p, `${N}-d-reopened`); await L.closeAir(p)
L.log(`${N} d :: before Done ${JSON.stringify(e1)} :: after Done traffic ${JSON.stringify(tr)} button ${JSON.stringify(btn)} state ${JSON.stringify(st)} :: reopened ${e2} dots ${e2d}`)
L.check(`X10 ${SZ} d`, JSON.stringify(tr) === JSON.stringify(['ALPHA CHECKED', 'CHARLIE CHECKED', 'DELTA']) && e2 === 'ALPHA CHEC[w2] · ●1 · CHARLIE CH[w2] · DELTA' && e2d === e0 && btn && /n2/.test(btn.m) && st.pend > 0,
  'Done without tapping away: both lines kept and waiting (AL2), the dot between the same neighbours, the Traffic button marked, the change counted', `${e2} dots ${e0} → ${e2d}; button ${btn && btn.m}; pending ${st.pend}`)
L.log(`${N} errs`, JSON.stringify(errs(p)))
await b.close()
