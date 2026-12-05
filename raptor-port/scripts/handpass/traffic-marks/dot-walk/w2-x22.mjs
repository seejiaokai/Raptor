/* X22 (Astra D24) — eight amendments' colours at dot size against the day's colour key; AL8 waiting then out; a look back
   at AL3; beside a focused box. Run: SZ=P | SZ=D node <this>   (D also saves the world for w2-x22-125.mjs) */
import * as W from './w2-lib.mjs'
const SZ = process.env.SZ || 'D'
W.log('w2-x22 v1', SZ)
const N = s => `X22-${SZ}-${s}`
const DI = W.DI, GI = W.GI
const R = k => `R${k} / AREA ${k} / FL${100 + k * 10} / 1${k}00H`
const LINES = ['START / NORTH / FL100 / 0800H', ...[1, 2, 3, 4, 5, 6, 7, 8].map(R), 'END / SOUTH / FL300 / 1900H']
const { b, ctx, p } = await W.fresh(SZ)
W.log('lines', await W.setLines(p, '#eWeek', DI, GI, LINES))
W.log('orig', JSON.stringify(await W.publishDay(p, DI)))
for (let k = 1; k <= 7; k++) { await W.removeWords(p, [R(k)]); const r = await W.publishAL(p, DI); W.log('AL' + k, JSON.stringify(r.st), r.note) }
await W.removeWords(p, [R(8)])
const key = () => p.evaluate(di => { const d = document.querySelector(`#eWeek .day[data-day="${di}"]`) || document; return [...d.querySelectorAll('.alkey .alk')].filter(e => e.getBoundingClientRect().width > 0).map(e => ({ t: e.textContent.trim(), c: getComputedStyle(e).color, alc: e.dataset.alc || e.dataset.aln || '' })) }, DI)
async function read(name, want) {
  const d = await W.dots(p); await W.airPic(p, N(name)); const g = W.gapRect(d); if (g) await W.close(p, N(name + '-close'), { x: g.x + 18, y: g.y + 18, w: 110, h: g.h - 36 }, 4)
  const px = []; for (const x of d.ds) px.push({ seq: x.seq, waiting: x.waiting, x: +(x.x - x.parX).toFixed(1), bg: x.bg, bc: x.bc, ...W.ringVerdict(await W.dotPx(p, x), W.COLORS[x.seq]) })
  W.log(name, d.order, JSON.stringify(px))
  return { d, px }
}
const k = await key(); W.log('key', JSON.stringify(k))
await W.openAir(p, '#eWeek', DI, GI)
let r = await read('1-AL8-waiting')
const colOk = r.px.every(x => x.bc === W.COLORS[x.seq] && (x.waiting || x.bg === W.COLORS[x.seq]))
const keyOk = r.px.filter(x => x.seq <= 7).every(x => { const kk = k.find(e => e.t.replace(/\D/g, '') === String(x.seq)); return kk && kk.c === W.COLORS[x.seq] })
const placeOk = r.px.length === 8 && r.px.every((x, i) => Math.abs(x.x - (22 + 10 * i)) < 0.6 && x.seq === i + 1)
W.check(N('1-order-place'), placeOk, 'eight dots in one gap, AL1…AL8 in the lines\' order, 22px + 10px each', r.px.map(x => `AL${x.seq}@${x.x}`).join(' '))
W.check(N('1-colours'), colOk && keyOk, 'each dot in its amendment\'s colour, = the day\'s key', r.px.map(x => `AL${x.seq} ${x.bg}`).join(' ; ') + ' | key ' + k.map(e => `${e.t} ${e.c}`).join(' ; '))
W.check(N('1-waiting-ring'), r.px[7] && r.px[7].waiting && r.px[7].centreIsGround, 'AL8 (waiting) a ring, the seven issued filled', r.px.map(x => `AL${x.seq} ${x.waiting ? 'waiting' : 'out'} ${x.centreIsGround ? 'HOLLOW' : 'FILLED'}`).join(' ; '), N('1-AL8-waiting-close.png'))
W.check(N('1-al7-al8-share'), 'RECORD', 'AL7 and AL8 share pink at dot size (D2619/D2982: AL8+ share AL7\'s pink)', `AL7 ${r.px[6] && r.px[6].bg} AL8 ${r.px[7] && r.px[7].bc}`)
/* beside a focused box: the END box (below the run), then START (above) */
for (const [i, nm] of [[1, 'END'], [0, 'START']]) {
  const bx = p.locator(`#airBody [data-airi="${i}"]`); const bb = await bx.boundingBox()
  if (SZ === 'P') await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); else await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2)
  await W.wait(p, 300); const d = await W.dots(p); const g = W.gapRect(d)
  await W.close(p, N(`2-focus-${nm}`), { x: g.x + 10, y: g.y, w: 140, h: g.h }, 4)
  const hidden = await p.evaluate(() => [...document.querySelectorAll('#airBody .trgone > span')].filter(s => { const r = s.getBoundingClientRect(); const t = document.elementFromPoint(r.x + 3, r.y + 3); return t && !(t === s || s.contains(t) || t.closest('.trgone') || t.id === 'airBody') }).length)
  W.log('focus', nm, 'dots whose middle another element covers:', hidden)
  W.check(N(`2-focus-${nm}`), 'RECORD', `the run beside the focused ${nm} box (no source says which is in front)`, `dots covered at their middle by another element: ${hidden}`, N(`2-focus-${nm}.png`))
}
await W.leaveBox(p); await W.closeAir(p)
if (SZ === 'D') await ctx.storageState({ path: 'C:/Users/User/AppData/Local/Temp/claude/s/734957849937/scratchpad/w2-x22-state.json' })
/* View-only Working draft (read list) */
await W.weekDay(p, DI, 'viewsched'); await W.viewWork(p, DI, true); await W.openAir(p, '#vWeek', DI, GI)
r = await read('3-view-working')
W.check(N('3-view-working'), r.px.length === 8 && r.px.every((x, i) => Math.abs(x.x - (15 + 10 * i)) < 0.6), 'read list: the same eight, 15px + 10px each, one 10px row', r.d.order)
await W.closeAir(p); await W.viewWork(p, DI, false); await W.go(p, 'editsched'); await W.weekDay(p, DI)
/* AL8 out; then a look back at AL3 */
const a8 = await W.publishAL(p, DI); W.log('AL8', JSON.stringify(a8.st), a8.note)
await W.openAir(p, '#eWeek', DI, GI); r = await read('4-AL8-out'); await W.closeAir(p)
W.check(N('4-AL8-out'), r.px.length === 8 && r.px.every(x => !x.waiting && x.bg === W.COLORS[x.seq]), 'AL8 out: all eight filled, each its colour', r.px.map(x => `AL${x.seq} ${x.bg}`).join(' ; '))
W.log('key after AL8', JSON.stringify(await key()))
W.log('lookback 3', await W.lookBack(p, DI, 3))
await W.openAir(p, '#eWeek', DI, GI); r = await read('5-lookback-AL3'); const rows = await W.rowsKey(p); await W.closeAir(p)
W.log('AL3 rows', rows)
W.check(N('5-lookback-AL3'), r.px.length === 3 && r.px.map(x => x.seq).join() === '1,2,3' && r.d.lines.length === 7, 'look back at AL3: only its three removals (AL1–AL3), R4–R8 still listed', r.d.order)
await W.goLive(p, DI)
W.log('errs', JSON.stringify(p.errs)); await b.close()
