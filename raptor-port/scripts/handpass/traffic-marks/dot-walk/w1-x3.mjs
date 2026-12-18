/* X3 (F-D3 = A-D3 = A-D15): the state table — every face x waiting / newest / older; a look back with a wave added in
   front; Unpublish, Undo of a publish, publish again.
   run from raptor-port: SZ=P|D node scripts/handpass/traffic-marks/dot-walk/w1-x3.mjs */
import { L, fresh, make, pubAL, COMMON, dotsPx, dotZoom, seqKey, errs } from './w1-lib.mjs'
const SZ = process.env.SZ || 'D', N = `X3-${SZ}`
const ONLY = process.env.ONLY || ''
let { b, p } = await fresh(SZ)
/* the day's colour key: each AL's colour as painted on the key line of the face behind */
const keyCols = (root, di) => p.evaluate(([root, di]) => {
  const d = document.querySelector(`${root} .day[data-day="${di}"]`) || document.querySelector('#schedBoard')
  const out = {}; (d ? [...d.querySelectorAll('.alkey .alk')] : []).filter(e => e.getBoundingClientRect().width > 0).forEach(e => { out[(e.dataset.aln ? 'w' : '') + (e.dataset.aln || e.dataset.alc)] = getComputedStyle(e).color }); return out
}, [root, di])
const cell = async (di, gi, tag, root, keyRoot = root) => {
  const o = await L.openAir(p, root, di, gi)
  const k = await seqKey(p); const ds = await dotsPx(p) || []
  const title = await p.evaluate(() => (document.getElementById('airTitle') || {}).textContent)
  await L.airPic(p, `${N}-${tag}`); if (ds.length) await dotZoom(p, `${N}-${tag}-zoom`)
  await L.closeAir(p)
  const key = await keyCols(keyRoot, di)
  const desc = ds.map(d => `${d.kind}${d.seq}:${d.centre === 'dot colour' ? 'filled' : d.centre === 'window' ? 'hollow' : 'other'} ${d.alc}${key[(d.kind === 'wait' ? 'w' : '') + d.seq] ? (key[(d.kind === 'wait' ? 'w' : '') + d.seq] === d.alc ? ' =key' : ' KEY ' + key[(d.kind === 'wait' ? 'w' : '') + d.seq]) : ' (no key entry)'}`)
  L.log(`${N} ${tag} [${o}] ${title} :: ${k} :: ${desc.join(' | ')} :: key ${JSON.stringify(key)}`)
  return { o, k, ds, desc, title }
}
const fmt = c => `${c.k} :: ${c.desc.join(' | ')}`
const T = {}
if (!ONLY || ONLY === 'table') {
  /* Fable's table — Monday WAVE 2: AL1 ✕ L2, AL2 ✕ L4, AL3 ✕ L1 waiting */
  const di = 0, gi = 1
  await make(p, di, gi, COMMON)
  await L.openAir(p, '#eWeek', di, gi); await L.pressX(p, 1); await L.closeAir(p); await pubAL(p, di)
  await L.openAir(p, '#eWeek', di, gi); await L.pressX(p, 2); await L.closeAir(p); await pubAL(p, di)
  await L.openAir(p, '#eWeek', di, gi); await L.pressX(p, 0); await L.closeAir(p)
  L.log('state', JSON.stringify(await L.dayState(p, di)))
  await L.weekDay(p, di); T.edit = await cell(di, gi, '1-edit-live', '#eWeek')
  await L.openBoard(p, di); T.board = await cell(di, gi, '2-board-working', '#schedBoard'); await L.closeBoard(p)
  await L.weekDay(p, di, 'viewsched'); await L.viewWork(p, di, true); T.vwork = await cell(di, gi, '3-view-working', '#vWeek')
  await L.viewWork(p, di, false); T.vissued = await cell(di, gi, '4-view-issued-admin', '#vWeek')
  await L.go(p, 'editsched'); await L.weekDay(p, di)
  L.log('lb AL2', await L.lookBack(p, di, 2)); T.lb2 = await cell(di, gi, '5-lookback-AL2', '#eWeek'); await L.goLive(p, di)
  L.log('lb AL1', await L.lookBack(p, di, 1)); T.lb1 = await cell(di, gi, '6-lookback-AL1', '#eWeek'); await L.goLive(p, di)
  L.log('lb Orig', await L.lookBack(p, di, 0)); T.lb0 = await cell(di, gi, '7-lookback-original', '#eWeek'); await L.goLive(p, di)
  /* the board looking back: the word, not a button (D3014) */
  await L.openBoard(p, di)
  L.log('board lb AL1', await L.lookBack(p, di, 1, '#schedBoard'))
  const bw = await L.airBtn(p, '#schedBoard', di, gi)
  await L.pic(p, `${N}-8-board-lookback-AL1`)
  const bo = await L.openAir(p, '#schedBoard', di, gi)
  T.blb = { btn: bw, open: bo }
  L.log(`${N} board look back: traffic control ${JSON.stringify(bw)}; pressing it: ${bo}`)
  await L.closeAir(p); await L.goLive(p, di); await L.closeBoard(p)
  /* the member reads the issued face */
  await L.signOut(p); await L.signIn(p, 'us', 'us'); await L.go(p, 'viewsched'); await L.weekDay(p, di, 'viewsched')
  T.member = await cell(di, gi, '9-member-issued', '#vWeek')
  await L.signOut(p); await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
  const k = c => c ? c.k : 'none'
  const want = '2 X FIGHTE · ●1 · 1 X TANKER · ●2'
  L.check(`X3 ${SZ} table edit`, T.edit.k === '○3 · ' + want && T.edit.ds.length === 3 && T.edit.ds[0].centre === 'window' && T.edit.ds[1].centre === 'dot colour' && T.edit.ds[2].centre === 'dot colour', 'Edit live: AL3 ring at the top, AL1 filled after L1, AL2 filled at the foot', fmt(T.edit))
  L.check(`X3 ${SZ} table board`, T.board.k === T.edit.k && JSON.stringify(T.board.desc) === JSON.stringify(T.edit.desc), 'Board working = Edit live (counts, order, colour, fill)', fmt(T.board))
  L.check(`X3 ${SZ} table vwork`, T.vwork.k.replace(/\[.*?\]/g, '') === T.edit.k.replace(/\[.*?\]/g, '') && T.vwork.ds.map(d => d.kind + d.seq).join() === T.edit.ds.map(d => d.kind + d.seq).join() && T.vwork.ds[0].centre === 'window', 'View-only working draft = Edit live, AL3 a ring', fmt(T.vwork))
  L.check(`X3 ${SZ} table vissued`, T.vissued.k === want, 'View-only issued: AL1, AL2 filled; L1 listed plain, no AL3 (D3141)', fmt(T.vissued))
  L.check(`X3 ${SZ} table member`, T.member.k === want, 'member issued: the same as the admin\'s issued', fmt(T.member))
  L.check(`X3 ${SZ} table lb AL2`, T.lb2.k === want, 'look back AL2: AL1 + AL2 filled, L1 listed', fmt(T.lb2))
  L.check(`X3 ${SZ} table lb AL1`, T.lb1.k === '2 X FIGHTE · ●1 · 1 X TANKER · 2 X TRAINE' && T.lb1.ds[0].kind === 'newest', 'look back AL1: AL1 filled as that version\'s newest (D2970); L4 listed', fmt(T.lb1))
  L.check(`X3 ${SZ} table lb Orig`, T.lb0.k === '2 X FIGHTE · 1 X HELO / · 1 X TANKER · 2 X TRAINE', 'the Original: four plain lines, no dot', fmt(T.lb0))
  L.check(`X3 ${SZ} table board lb`, T.blb.btn && T.blb.btn.tag !== 'BUTTON' && T.blb.open !== 'open', 'board look back: the word, no button, no window (D3014)', JSON.stringify(T.blb))
  const allKey = [T.edit, T.board, T.vwork, T.vissued, T.lb2, T.lb1].every(c => c.desc.every(s => s.includes('=key')))
  L.check(`X3 ${SZ} table colours`, allKey, 'each dot\'s colour = its AL on the day\'s "Changed in" key line', [T.edit, T.vissued, T.lb1].map(c => c.desc.join(' | ')).join(' // '))
}
if (!ONLY || ONLY === 'unpub') {
  /* Astra's D15 — Tuesday WAVE 2: AL1 ✕ BRAVO; AL2 changes only WAVE 1's traffic (the dot becomes older); Unpublish
     AL2, then AL1; publish again; Undo of the publish; Redo */
  const di = 1, gi = 1
  await make(p, di, gi, ['ALPHA', 'BRAVO', 'CHARLIE'])
  await L.openAir(p, '#eWeek', di, gi); await L.pressX(p, 1); await L.closeAir(p); await pubAL(p, di)
  await L.weekDay(p, di); const c1 = await cell(di, gi, 'U1-AL1-out', '#eWeek')
  L.log('w1 line', await L.setLines(p, '#eWeek', di, 0, ['OTHER WAVE LINE'])); await pubAL(p, di)
  const c2 = await cell(di, gi, 'U2-AL2-out-older', '#eWeek')
  await L.openBoard(p, di); const c2b = await cell(di, gi, 'U2b-AL2-out-board', '#schedBoard'); await L.closeBoard(p)
  await L.weekDay(p, di, 'viewsched'); const c2v = await cell(di, gi, 'U2c-AL2-out-view-issued', '#vWeek'); await L.go(p, 'editsched'); await L.weekDay(p, di)
  const unpub = async () => { let r = await L.press(p, `#eWeek [data-unpub="${di}"]`); if (await p.locator(`#eWeek [data-unpub="${di}"].warn`).filter({ visible: true }).count()) r += ' ' + await L.press(p, `#eWeek [data-unpub="${di}"].warn`); await L.wait(p, 700); return r + ' :: ' + await L.note(p) }
  L.log('unpublish AL2', await unpub(), JSON.stringify(await L.dayState(p, di)))
  const c3 = await cell(di, gi, 'U3-AL2-withdrawn', '#eWeek')
  L.log('unpublish AL1', await unpub(), JSON.stringify(await L.dayState(p, di)))
  const c4 = await cell(di, gi, 'U4-AL1-withdrawn', '#eWeek')
  await L.weekDay(p, di, 'viewsched'); const c4v = await cell(di, gi, 'U4b-AL1-withdrawn-view-issued', '#vWeek'); await L.go(p, 'editsched'); await L.weekDay(p, di)
  L.log('publish again', JSON.stringify(await L.publishAL(p, di)))
  const c5 = await cell(di, gi, 'U5-published-again', '#eWeek')
  L.log('undo', await L.undo(p), JSON.stringify(await L.dayState(p, di)), await L.note(p))
  const c6 = await cell(di, gi, 'U6-undo-of-publish', '#eWeek')
  L.log('redo', await L.redo(p), JSON.stringify(await L.dayState(p, di)))
  const c7 = await cell(di, gi, 'U7-redo', '#eWeek')
  const fill = (c, kind) => c.ds.length === 1 && c.ds[0].kind === kind
  L.check(`X3 ${SZ} unpub AL1 out`, fill(c1, 'newest') && c1.ds[0].centre === 'dot colour', 'AL1 out: one filled lemon dot', fmt(c1))
  L.check(`X3 ${SZ} unpub older`, fill(c2, 'older') && c2.ds[0].centre === 'dot colour' && c2.ds[0].seq === '1' && c2b.k === c2.k && c2v.k === c2.k, 'AL2 out (another wave): AL1\'s dot older, filled, still lemon (AL1\'s colour) — Edit, board, View-only issued', `${fmt(c2)} // board ${fmt(c2b)} // view ${fmt(c2v)}`)
  L.check(`X3 ${SZ} unpub AL2 withdrawn`, fill(c3, 'newest') && c3.ds[0].seq === '1', 'AL2 withdrawn: AL1 newest again, filled', fmt(c3))
  L.check(`X3 ${SZ} unpub AL1 withdrawn`, c4.ds.length === 1 && c4.ds[0].kind === 'wait' && c4.ds[0].centre === 'window' && /BRAVO/.test(c4v.k) && !c4v.ds.length, 'AL1 withdrawn: the removal waits again — a ring (D3279); View-only issued shows BRAVO, no dot', `${fmt(c4)} // view issued ${fmt(c4v)}`)
  L.check(`X3 ${SZ} unpub again`, fill(c5, 'newest') && c5.ds[0].centre === 'dot colour', 'published again: filled', fmt(c5))
  L.check(`X3 ${SZ} unpub undo`, 'RECORD', 'Undo of the publish, then Redo: what the dot shows', `undo: ${fmt(c6)} // redo: ${fmt(c7)}`)
}
if ((!ONLY || ONLY === 'wave') && SZ === 'D') {
  /* Astra's D3 — Wednesday WAVE 2: ALPHA..DELTA; AL1 ✕ BRAVO; AL2 ✕ CHARLIE; a wave added in front in the working copy */
  const di = 2, gi = 1
  await make(p, di, gi, ['ALPHA', 'BRAVO', 'CHARLIE', 'DELTA'])
  await L.openAir(p, '#eWeek', di, gi); await L.pressX(p, 1); await L.closeAir(p); await pubAL(p, di)
  await L.openAir(p, '#eWeek', di, gi); await L.pressX(p, 1); await L.closeAir(p); await pubAL(p, di)
  await L.openBoard(p, di)
  L.log('+ Wave', await L.press(p, `#schedBoard [data-wvadd="${di}"]`), await L.press(p, '.wavemenu [data-wmkind=""]'))
  const n = await p.evaluate(di => window.DAYS[di].waves.length, di)
  L.log('drag', JSON.stringify(await L.dragWave(p, di, n - 1, 0)))
  await L.closeBoard(p)
  const labels = await p.evaluate(di => window.DAYS[di].waves.map(w => w.label), di)
  const ngi = labels.lastIndexOf('WAVE 2'); L.log('labels', JSON.stringify(labels), 'WAVE 2 now at', ngi)
  await L.weekDay(p, di)
  const live = await cell(di, ngi, 'W1-live-wave-in-front', '#eWeek')
  L.log('lb AL2', await L.lookBack(p, di, 2)); const lb2 = await cell(di, gi, 'W2-lookback-AL2', '#eWeek'); await L.goLive(p, di)
  L.log('lb AL1', await L.lookBack(p, di, 1)); const lb1 = await cell(di, gi, 'W3-lookback-AL1', '#eWeek'); await L.goLive(p, di)
  L.log('lb Orig', await L.lookBack(p, di, 0)); const lb0 = await cell(di, gi, 'W4-lookback-original', '#eWeek'); await L.goLive(p, di)
  L.check(`X3 ${SZ} wave live`, /WAVE 2/.test(live.title) && live.k === 'ALPHA · ●1 · ●2 · DELTA', 'live, a wave in front: this wave\'s own dots (AL1 older, AL2 newest, in line order)', `${live.title} :: ${fmt(live)}`)
  L.check(`X3 ${SZ} wave lb AL2`, /WAVE 2/.test(lb2.title) && lb2.k === 'ALPHA · ●1 · ●2 · DELTA', 'look back AL2: two dots between ALPHA and DELTA, their own colours', `${lb2.title} :: ${fmt(lb2)}`)
  L.check(`X3 ${SZ} wave lb AL1`, /WAVE 2/.test(lb1.title) && lb1.k === 'ALPHA · ●1 · CHARLIE · DELTA', 'look back AL1: one dot between ALPHA and CHARLIE', `${lb1.title} :: ${fmt(lb1)}`)
  L.check(`X3 ${SZ} wave lb Orig`, /WAVE 2/.test(lb0.title) && lb0.k === 'ALPHA · BRAVO · CHARLIE · DELTA', 'the Original: four lines, no dots', `${lb0.title} :: ${fmt(lb0)}`)
}
L.log(`${N} errs`, JSON.stringify(errs(p)))
await b.close()
