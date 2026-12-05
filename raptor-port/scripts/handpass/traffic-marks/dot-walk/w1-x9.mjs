/* X9 (F-D9 = A-D8): Undo / Redo with the window open, runs rebuilt; the caret left in a box (his iPhone's order — a tapped
   Undo takes no keys). After each press: the boxes' words in order and the dots, then closed and reopened, the same.
   run from raptor-port: SZ=P|D node scripts/handpass/traffic-marks/dot-walk/w1-x9.mjs */
import { L, fresh, make, pubAL, COMMON, dots, seqKey, runs, runsTxt, errs } from './w1-lib.mjs'
const SZ = process.env.SZ || 'D', N = `X9-${SZ}`
const { b, p } = await fresh(SZ)
const state = async () => { const k = await seqKey(p); const r = runs(await dots(p)); return { k, r: runsTxt(r), trk: r.map(x => x.lefts.join('/')).join(';') } }
/* one press of the top bar's Undo or Redo with the window open; caret: the keys left in the last box first, the button
   pressed by element.click() so the box is never blurred (as a tapped button on his iPhone) */
async function step(di, gi, which, tag, caret) {
  let cv = null
  if (caret) {
    const last = p.locator('#airBody [data-airi]').last(); const bb = await last.boundingBox()
    if (SZ === 'P') await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); else await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2)
    await L.wait(p, 200)
    cv = await p.evaluate(() => { const a = document.activeElement; return a && a.dataset && a.dataset.airi != null ? `box ${a.dataset.airi} "${a.value.slice(0, 10)}"` : 'no box' })
    await p.evaluate(w => document.getElementById(w === 'undo' ? 'undoBtn' : 'redoBtn').click(), which); await L.wait(p, 500)
  } else { L.log(which, which === 'undo' ? await L.undo(p) : await L.redo(p)); await L.wait(p, 200) }
  const open = await L.airOpen(p)
  const s = open ? await state() : { k: 'WINDOW CLOSED', r: '', trk: '' }
  const after = caret ? await p.evaluate(() => { const a = document.activeElement; return a && a.dataset && a.dataset.airi != null ? `box ${a.dataset.airi} "${a.value.slice(0, 10)}"` : `keys on ${a ? a.tagName + '#' + a.id : 'none'}` }) : ''
  await L.airPic(p, `${N}-${tag}`)
  await L.closeAir(p); await L.openAir(p, '#eWeek', di, gi); const re = await state()
  L.log(`${N} ${tag} :: open ${s.k} [${s.r}] :: reopened ${re.k} [${re.r}]${caret ? ` :: caret before ${cv} after ${after}` : ''}`)
  return { open: s, re, cv, after }
}
async function run(di, gi, tag, caret) {
  await L.weekDay(p, di); await L.openAir(p, '#eWeek', di, gi)
  const out = []
  for (const [w, t] of [['undo', 'u1'], ['undo', 'u2'], ['redo', 'r1'], ['redo', 'r2']]) out.push(await step(di, gi, w, `${tag}-${t}`, caret))
  await L.closeAir(p)
  return out
}
const xs = async (di, gi, idxs) => { await L.openAir(p, '#eWeek', di, gi); for (const i of idxs) await L.pressX(p, i); await L.closeAir(p) }
const verdict = (id, out, want, what) => {
  const ok = out.every((o, i) => o.open.k === want[i] && o.re.k === want[i] && o.open.r === o.re.r)
  L.check(`X9 ${SZ} ${id}`, ok, what, out.map((o, i) => `${['U1', 'U2', 'R1', 'R2'][i]} open ${o.open.k} [${o.open.r}] reopen ${o.re.k}${o.cv ? ` caret ${o.cv}→${o.after}` : ''}`).join(' || '))
}
/* A — Monday WAVE 2: ✕ L2, ✕ L3 (two rings in one gap); Undo, Undo, Redo, Redo */
await make(p, 0, 1, COMMON, false); await make(p, 0, 0, COMMON)
await xs(0, 1, [1, 1])
const A = await run(0, 1, 'A', false)
verdict('A plain', A, ['2 X FIGHTE · ○1 · 1 X TANKER · 2 X TRAINE', '2 X FIGHTE · 1 X HELO / · 1 X TANKER · 2 X TRAINE', '2 X FIGHTE · ○1 · 1 X TANKER · 2 X TRAINE', '2 X FIGHTE · ○1 · ○1 · 2 X TRAINE'],
  'Undo 1: TANKER back in its place, one ring; Undo 2: four boxes; Redo rebuilds one, then two rings; each = a reopen')
/* A' — Monday WAVE 1: the same with the caret left in the last box before each press */
await xs(0, 0, [1, 1])
const C = await run(0, 0, 'Acaret', true)
verdict('A caret', C, ['2 X FIGHTE · ○1 · 1 X TANKER · 2 X TRAINE', '2 X FIGHTE · 1 X HELO / · 1 X TANKER · 2 X TRAINE', '2 X FIGHTE · ○1 · 1 X TANKER · 2 X TRAINE', '2 X FIGHTE · ○1 · ○1 · 2 X TRAINE'],
  'the same with the keys left in the last box (his iPhone\'s order); the box keeps its words')
/* B — Tuesday WAVE 2: AL1 removed L1 (a filled dot at the top) — it must survive every press */
await make(p, 1, 1, COMMON)
await xs(1, 1, [0]); await pubAL(p, 1)
await xs(1, 1, [0, 0])
const B = await run(1, 1, 'B', false)
verdict('B older dot', B, ['●1 · ○2 · 1 X TANKER · 2 X TRAINE', '●1 · 1 X HELO / · 1 X TANKER · 2 X TRAINE', '●1 · ○2 · 1 X TANKER · 2 X TRAINE', '●1 · ○2 · ○2 · 2 X TRAINE'],
  'AL1\'s filled dot at the top never moves or doubles through every press')
/* D — Astra's: Wednesday WAVE 2 A..E; AL1 ✕ C; then ✕ B, ✕ D waiting */
await make(p, 2, 1, ['A', 'B', 'C', 'D', 'E'])
await xs(2, 1, [2]); await pubAL(p, 2)
await xs(2, 1, [1]); await xs(2, 1, [1])
const D = await run(2, 1, 'D', false)
verdict('D astra', D, ['A · ○2 · ●1 · D · E', 'A · B · ●1 · D · E', 'A · ○2 · ●1 · D · E', 'A · ○2 · ●1 · ○2 · E'],
  'Undo restores D then B; Redo rebuilds the three-dot run; C\'s issued dot stays; each = a reopen')
L.log(`${N} errs`, JSON.stringify(errs(p)))
await b.close()
