/* X7 (F-D7 = A-D5): what ✕ moves now — every neighbour measured on screen before and after, above the press too, the
   same list on a draft day beside it; a quick double tap.
   run from raptor-port: SZ=P|D node scripts/handpass/traffic-marks/dot-walk/w1-x7.mjs */
import { L, fresh, make, COMMON, geo, seqKey, dots, errs } from './w1-lib.mjs'
const SZ = process.env.SZ || 'D', N = `X7-${SZ}`
const { b, p } = await fresh(SZ)
const FIVE = ['ALPHA', 'BRAVO', 'CHARLIE', 'DELTA', 'ECHO']
/* Monday published (WAVE 2 single press, WAVE 1 double tap); Tuesday never published (the same); Wednesday published five lines */
await make(p, 0, 1, COMMON, false); await make(p, 0, 0, COMMON)
await make(p, 1, 1, COMMON, false); await make(p, 1, 0, COMMON, false)
await make(p, 2, 1, FIVE, false); await make(p, 2, 0, FIVE)
const delta = (a, c) => ({
  box: +(c.box - a.box).toFixed(1), head: +(c.head - a.head).toFixed(1),
  rows: a.rows.map(r => { const m = c.rows.find(x => x.w === r.w); return m ? `${r.w.slice(0, 7)}:${+(m.y - r.y).toFixed(1)}` : `${r.w.slice(0, 7)}:gone` }).join(' '),
  add: +(c.add - a.add).toFixed(1), done: +(c.done - a.done).toFixed(1), pitch: a.rows.length > 1 ? +(a.rows[1].y - a.rows[0].y).toFixed(1) : null, h: a.rows[0] && a.rows[0].h,
})
async function single(di, gi, idx, tag) {
  await L.weekDay(p, di); await L.openAir(p, '#eWeek', di, gi)
  const a = await geo(p)
  const pics = await L.tapPics(p, `#airBody [data-airdel="${idx}"]`, `${N}-${tag}`)
  const c = await geo(p), k = await seqKey(p), ds = await dots(p)
  await L.airPic(p, `${N}-${tag}-window`)
  await L.closeAir(p)
  const d = delta(a, c)
  L.log(`${N} ${tag} :: ${k} :: dots ${ds.length} :: moved ${JSON.stringify(d)} :: pics ${pics}`)
  return { d, k, n: ds.length }
}
async function dbl(di, gi, idx, tag, gapMs = 120) {
  await L.weekDay(p, di); await L.openAir(p, '#eWeek', di, gi)
  const bb = await p.locator(`#airBody [data-airdel="${idx}"]`).boundingBox(); const x = bb.x + bb.width / 2, y = bb.y + bb.height / 2
  const before = await L.traffic(p, di, gi)
  if (SZ === 'P') { await p.touchscreen.tap(x, y); await L.wait(p, gapMs); await p.touchscreen.tap(x, y) } else { await p.mouse.click(x, y); await L.wait(p, gapMs); await p.mouse.click(x, y) }
  await L.wait(p, 60); await L.pic(p, `${N}-${tag}-tap`); await L.wait(p, 600)
  const k = await seqKey(p), after = await L.traffic(p, di, gi)
  await L.airPic(p, `${N}-${tag}-settled`); await L.closeAir(p)
  L.log(`${N} ${tag} :: before ${JSON.stringify(before.map(s => s.slice(0, 8)))} after ${JSON.stringify(after.map(s => s.slice(0, 8)))} :: ${k}`)
  return { k, before, after }
}
const pub = await single(0, 1, 1, '1-published-x-helo')
const drf = await single(1, 1, 1, '2-draft-x-helo')
const pitchOk = r => r.d.rows.split(' ').every(s => { const [w, v] = s.split(':'); if (v === 'gone') return true; return /2 X FIGH/.test(w) ? +v === 0 : Math.abs(+v + r.d.pitch) <= 0.6 }) && Math.abs(r.d.add + r.d.pitch) <= 0.6 && Math.abs(r.d.done + r.d.pitch) <= 0.6
L.check(`X7 ${SZ} published`, pitchOk(pub) && pub.n === 1, 'published day: the rows under the pressed one, Add row and Done up one pitch (box + 6px); the row above still; one dot (0px)', JSON.stringify(pub.d))
L.check(`X7 ${SZ} draft`, pitchOk(drf) && drf.n === 0, 'draft day: the same list closes up the same way, no dot', JSON.stringify(drf.d))
L.check(`X7 ${SZ} same figure`, JSON.stringify({ ...pub.d }) === JSON.stringify({ ...drf.d }), 'the two days move by exactly the same figures (the dot takes no room)', `published ${JSON.stringify(pub.d)} // draft ${JSON.stringify(drf.d)}`)
L.check(`X7 ${SZ} window edge`, pub.d.head === pub.d.box ? (pub.d.box === 0 ? true : 'RECORD') : false, 'the window\'s top edge and head: still (Fable\'s EXPECTED) — or, if the window re-centres, RECORD the figure',
  `box top moved ${pub.d.box}px, head ${pub.d.head}px (draft: box ${drf.d.box}, head ${drf.d.head})`)
/* Astra's: five lines (Wednesday WAVE 2): ✕ BRAVO by one tap, then the last line */
const a1 = await single(2, 1, 1, '3-five-x-bravo')
const a2 = await single(2, 1, 3, '4-five-x-last')
L.check(`X7 ${SZ} five`, a1.k === 'ALPHA · ○1 · CHARLIE · DELTA · ECHO' && a2.k === 'ALPHA · ○1 · CHARLIE · DELTA · ○1', 'one press removes one line; the last line\'s press leaves a dot at the foot', `${a1.k} → ${a2.k} :: moved ${JSON.stringify(a1.d)} / ${JSON.stringify(a2.d)}`)
/* the double tap at ordinary speed, on the published day and the draft day */
const d1 = await dbl(0, 0, 1, '5-published-double-tap')
const d2 = await dbl(1, 0, 1, '6-draft-double-tap')
const d3 = await dbl(2, 0, 1, '7-five-double-tap')
L.check(`X7 ${SZ} double tap`, 'RECORD', 'a second tap at double-tap speed on the same spot: what it removes (the line that slid under the finger, as on main), the dots side by side',
  `published: ${d1.k} | draft: ${d2.k} | five: ${d3.k}`)
L.log(`${N} errs`, JSON.stringify(errs(p)))
await b.close()
