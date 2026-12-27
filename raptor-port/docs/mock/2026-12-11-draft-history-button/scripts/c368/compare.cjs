// chat 368 — the drawing check's comparison (D1494, D1495): the drawing's measurements (round 3, D:/raptor-work/361/draw-<S>.log)
// against the built app's (check-<S>-<tag>.log), state by state; every part paired by its words, and every difference
// over 2px in its row, its left edge or its width listed; heights and row counts too.
// usage: node compare.cjs <tag>   (reads check-D-<tag>.log and check-P-<tag>.log)
const fs = require('fs')
const tag = process.argv[2] || 'a'
const NAMES = ['edit-Fri-A-tosign', 'edit-Wed-busy-A-tosign', 'edit-Fri-A-topublish', 'edit-Wed-busy-A-topublish', 'board-Wed-busy-A', 'view-Wed-busy-issued-A', 'view-Wed-busy-working-A']
function parse(file) {
  const out = {}; let cur = null
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const h = line.match(/^([DP]) (\S+): head H=(\d+) rows=(\d+) W=(\d+) · Signed (\d+) \((\d+) line\) · Changed in (\d+) \((\d+) line/)
    if (h) { cur = out[h[2]] = { H: +h[3], rows: +h[4], W: +h[5], sg: +h[6], key: +h[8], keyLines: +h[9], parts: [] }; continue }
    const r = line.match(/^\s+y (\d+(?:\.\d+)?)-(\d+(?:\.\d+)?) · widest gap [^:]*:\s+(.*)$/)
    if (r && cur) {
      const row = cur.parts.length ? Math.max(...cur.parts.map(p => p.row)) + 1 : 0
      for (const m of r[3].matchAll(/(.+?)@(-?\d+)w(\d+)(?=\s{2}|$)/g)) cur.parts.push({ t: m[1].trim(), x: +m[2], w: +m[3], row, y: +r[1] })
    }
  }
  return out
}
let total = 0
for (const S of ['D', 'P']) {
  const drawn = parse(`D:/raptor-work/361/draw-${S}.log`), built = parse(`D:/raptor-work/368/check-${S}-${tag}.log`)
  for (const n of NAMES) {
    const a = drawn[n], b = built[n]
    if (!a || !b) { console.log(`${S} ${n}: ${!a ? 'not in the drawing' : 'not measured in the build'}`); continue }
    const diffs = []
    for (const k of ['H', 'rows', 'sg', 'key', 'keyLines']) if (Math.abs(a[k] - b[k]) > (k === 'rows' || k === 'keyLines' ? 0 : 2)) diffs.push(`${k} drawn ${a[k]} built ${b[k]}`)
    const used = new Set()
    for (const p of a.parts) {
      const q = b.parts.find((q, i) => !used.has(i) && q.t === p.t) ?? b.parts.find((q, i) => !used.has(i) && q.t.slice(0, 8) === p.t.slice(0, 8))
      if (!q) { diffs.push(`"${p.t}" drawn (row ${p.row + 1}, x ${p.x}) — not in the build`); continue }
      used.add(b.parts.indexOf(q))
      const d = []
      if (q.row !== p.row) d.push(`row ${p.row + 1} → ${q.row + 1}`)
      if (Math.abs(q.y - p.y) > 2) d.push(`top ${p.y} → ${q.y}`)
      if (Math.abs(q.x - p.x) > 2) d.push(`left ${p.x} → ${q.x}`)
      if (Math.abs(q.w - p.w) > 2) d.push(`width ${p.w} → ${q.w}`)
      if (q.t !== p.t) d.push(`words "${p.t}" → "${q.t}"`)
      if (d.length) diffs.push(`"${p.t}": ${d.join(', ')}`)
    }
    b.parts.forEach((q, i) => { if (!used.has(i)) diffs.push(`"${q.t}" built (row ${q.row + 1}, x ${q.x}) — not in the drawing`) })
    total += diffs.length
    console.log(`${S} ${n}: ${diffs.length ? diffs.length + ' difference(s) over 2px' : 'matches the drawing (every part within 2px)'}`)
    for (const d of diffs) console.log('    ' + d)
  }
}
console.log(`\n${total} difference(s) in all`)
