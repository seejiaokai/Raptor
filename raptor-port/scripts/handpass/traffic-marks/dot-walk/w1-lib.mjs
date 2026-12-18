/* walker 1 of the D3279 dot walk (chat 281, 5 Dec 26) — the dot reads on top of tm-lib. Run from raptor-port/.
   A dot is read by what is PAINTED: its element's computed style AND the pixel at its centre (lesson 22). */
import './w1-env.mjs'
import { createRequire } from 'node:module'
import { writeFileSync, appendFileSync } from 'node:fs'
import path from 'node:path'
const L = await import('../tm-lib.mjs')
const require = createRequire(import.meta.url)
const { PNG } = require('playwright-core/lib/utilsBundle')
export { L }
export const REPORT = 'C:/Users/User/AppData/Local/Temp/claude/s/734957849937/scratchpad/walk-1-report.md'
export const rep = s => appendFileSync(REPORT, s + '\n')

export const L1 = '2 X FIGHTER / EAST LOW / 5000-9000 / 0900H'
export const L2 = '1 X HELO / SOUTH / 500 / 0930H'
export const L3 = '1 X TANKER / AR NORTH / FL220 / 1100H'
export const L4 = '2 X TRAINER / WEST LOW / 3000-6000 / 1300H'
export const COMMON = [L1, L2, L3, L4]

/* a fresh world signed in on Edit Schedule */
export async function fresh(SZ, u = 'ad', pw = 'a') {
  const w = await L.world(SZ); await L.signIn(w.p, u, pw); await L.go(w.p, 'editsched'); return w
}
/* make a wave's list and (optionally) publish the day as the Original; asserts it landed */
export async function make(p, di, gi, lines, publish = true) {
  await L.weekDay(p, di)
  const s = await L.setLines(p, '#eWeek', di, gi, lines)
  if (s !== 'ok') throw new Error(`fixture lines ${di}|${gi}: ${s}`)
  if (publish) { const o = await L.publishDay(p, di); if (!o.st.orig) throw new Error('fixture: Original not published ' + JSON.stringify(o)) }
  return s
}
export async function pubAL(p, di) {
  const before = (await L.dayState(p, di)).als.length
  const o = await L.publishAL(p, di)
  if (o.st.als.length !== before + 1) throw new Error('fixture: AL not published ' + JSON.stringify(o))
  return o
}

/* every removed line's dot in the open window, read from its own element */
export const dots = p => p.evaluate(() => {
  const body = document.getElementById('airBody'); if (!body) return null
  const pop = document.querySelector('#airpop .airpop-box')
  const R = e => { const r = e.getBoundingClientRect(); return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), b: +r.bottom.toFixed(1), r: +r.right.toFixed(1) } }
  const toRgb = c => { const t = document.createElement('i'); t.style.color = c; document.body.appendChild(t); const v = getComputedStyle(t).color; t.remove(); return v }
  return [...body.querySelectorAll('.trgone > span:not(.adot)')].map(s => {
    const row = s.parentElement, cs = getComputedStyle(s)
    let prev = row.previousElementSibling; while (prev && prev.classList.contains('trgone')) prev = prev.previousElementSibling
    let next = row.nextElementSibling; while (next && next.classList.contains('trgone')) next = next.nextElementSibling
    const nb = e => { if (!e) return null; const i = e.querySelector('input'); const t = (i || e).getBoundingClientRect(); return { top: +t.top.toFixed(1), bottom: +t.bottom.toFixed(1), words: (i ? i.value : e.textContent.trim()).slice(0, 24) } }
    const kind = s.dataset.aln ? 'wait' : s.dataset.alo ? 'older' : s.dataset.alc ? 'newest' : '?'
    const seq = s.dataset.aln || s.dataset.alc || ''
    const rr = row.getBoundingClientRect(), r = s.getBoundingClientRect()
    return { kind, seq, read: !!row.closest('.airview'), trk: row.style.getPropertyValue('--trk'), run: row.classList.contains('trrun'),
      rect: R(s), rowRect: R(row), left: +(r.x - rr.x).toFixed(1), bg: cs.backgroundColor, bw: cs.borderTopWidth, bc: cs.borderTopColor,
      alc: toRgb(cs.getPropertyValue('--alc').trim()), radius: cs.borderTopLeftRadius, title: s.title || '',
      above: nb(prev), below: nb(next), boxBg: getComputedStyle(pop).backgroundColor }
  })
})
const rgb = s => (String(s).match(/[\d.]+/g) || []).slice(0, 3).map(Number)
const near = (a, b, t = 40) => a.length === 3 && b.length === 3 && a.every((v, i) => Math.abs(v - b[i]) <= t)
/* the pixel at each dot's centre on the screen as painted, and what it is nearer to: the dot's colour or the window */
export async function dotsPx(p) {
  const ds = await dots(p); if (!ds) return null
  const dpr = await p.evaluate(() => devicePixelRatio)
  const png = PNG.sync.read(await p.screenshot())
  for (const d of ds) {
    const cx = Math.round((d.rect.x + d.rect.w / 2) * dpr - 0.5), cy = Math.round((d.rect.y + d.rect.h / 2) * dpr - 0.5)
    const at = (x, y) => { if (x < 0 || y < 0 || x >= png.width || y >= png.height) return [-1, -1, -1]; const i = (y * png.width + x) * 4; return [png.data[i], png.data[i + 1], png.data[i + 2]] }
    d.px = at(cx, cy)
    /* the ring's edge: 1px in from the left edge at the centre row */
    d.side = at(Math.round((d.rect.r + 4) * dpr), cy)
    d.edge = at(Math.round(d.rect.x * dpr + dpr), cy)
    const c = rgb(d.alc), w = rgb(d.boxBg)
    d.centre = near(d.px, c) ? 'dot colour' : near(d.px, w, 25) ? 'window' : 'other'
    d.edgeIs = near(d.edge, c, 60) ? 'dot colour' : 'other'
  }
  return ds
}
export const dotLine = d => `${d.kind}${d.seq} ${d.read ? 'read' : 'typing'} trk${d.trk}${d.run ? ' run' : ''} at x+${d.left} ${d.rect.w}x${d.rect.h} bg ${d.bg} border ${d.bw} ${d.bc}` +
  (d.px ? ` centre px rgb(${d.px.join(',')}) = ${d.centre}; 4px right rgb(${d.side.join(',')})` : '') + ` | above "${d.above ? d.above.words : '-'}" below "${d.below ? d.below.words : '-'}"`
export async function dotsTxt(p) { const ds = await dotsPx(p); return ds ? (ds.length ? ds.map(dotLine).join('\n') : '(no dots)') : 'NO WINDOW' }
/* the lines in order with the dots between, short: L1 · ○2 · L3 … (○ waiting ring, ● filled) */
export const seqKey = p => p.evaluate(() => {
  const body = document.getElementById('airBody'); if (!body) return 'NO WINDOW'
  const host = body.querySelector('.airview') || body
  return [...host.children].map(c => {
    if (c.classList.contains('trgone')) { const s = c.querySelector('span:not(.adot)'); return (s.dataset.aln ? '○' : '●') + (s.dataset.aln || s.dataset.alc) }
    const i = c.querySelector('input'); if (i) return (i.value.slice(0, 10)) + (i.dataset.aln ? `[w${i.dataset.aln}]` : i.dataset.alc ? `[c${i.dataset.alc}]` : '')
    const t = c.textContent.trim(); if (!t) return ''; const m = c.querySelector('[data-alc],[data-aln]'); return t.slice(0, 10) + (m ? (m.dataset.aln ? `[w${m.dataset.aln}]` : `[c${m.dataset.alc}]`) : '')
  }).filter(Boolean).join(' · ')
})
/* an enlarged picture of a part of the screen (nearest-neighbour), for a dot's close-up */
export async function zoomPic(p, name, clip, scale = 8) {
  const buf = await p.screenshot({ clip })
  const src = PNG.sync.read(buf); const out = new PNG({ width: src.width * scale, height: src.height * scale })
  for (let y = 0; y < out.height; y++) for (let x = 0; x < out.width; x++) {
    const si = (Math.floor(y / scale) * src.width + Math.floor(x / scale)) * 4, di = (y * out.width + x) * 4
    out.data[di] = src.data[si]; out.data[di + 1] = src.data[si + 1]; out.data[di + 2] = src.data[si + 2]; out.data[di + 3] = 255
  }
  const file = path.join(L.OUT, `${name}.png`); writeFileSync(file, PNG.sync.write(out)); return path.basename(file)
}
/* a close-up round the dots (all of them): 40px wide past the last, 20px tall */
export async function dotZoom(p, name, scale = 8) {
  const ds = await dots(p); if (!ds || !ds.length) return '(no dot to zoom)'
  const x0 = Math.min(...ds.map(d => d.rect.x)) - 14, x1 = Math.max(...ds.map(d => d.rect.r)) + 14
  const y0 = Math.min(...ds.map(d => d.rect.y)) - 8, y1 = Math.max(...ds.map(d => d.rect.b)) + 8
  return zoomPic(p, name, { x: Math.max(0, x0), y: Math.max(0, y0), width: Math.max(20, x1 - x0), height: Math.max(12, y1 - y0) }, scale)
}
/* each typing row's and ✕'s top, plus Add row / Done / the box (for "what ✕ moved") */
export const geo = p => p.evaluate(() => {
  const y = e => e ? +e.getBoundingClientRect().y.toFixed(1) : null
  const body = document.getElementById('airBody')
  return { box: y(document.querySelector('#airpop .airpop-box')), head: y(document.querySelector('#airpop .airpop-head')),
    rows: [...body.querySelectorAll(':scope > .airrow:not(.trgone)')].map(r => ({ w: (r.querySelector('input') || {}).value?.slice(0, 10), y: y(r), h: +r.getBoundingClientRect().height.toFixed(1), x: y(r.querySelector('.del')) })),
    add: y(document.getElementById('airAdd')), done: y(document.getElementById('airDone')) }
})
/* the dots grouped into runs (a run starts at --trk 0); per run: the lefts from the row's left, the tops, centres apart */
export function runs(ds) {
  const out = []; for (const d of ds || []) { if (d.trk === '0' || !out.length) out.push([]); out[out.length - 1].push(d) }
  return out.map(r => ({ n: r.length, kinds: r.map(d => (d.kind === 'wait' ? '○' : '●') + d.seq).join(''), lefts: r.map(d => d.left), tops: r.map(d => d.rect.y), apart: r.slice(1).map((d, i) => +(d.rect.x - r[i].rect.x).toFixed(1)), between: `${r[0].above ? r[0].above.words.slice(0, 8) : 'TOP'}..${r[0].below ? r[0].below.words.slice(0, 8) : 'FOOT'}` }))
}
export const runsOk = (rs, base) => rs.every(r => r.lefts.every((l, k) => Math.abs(l - (base + 10 * k)) <= 0.6) && r.tops.every(t => Math.abs(t - r.tops[0]) <= 0.6))
export const runsTxt = rs => rs.map(r => `[${r.between}] ${r.kinds} left ${r.lefts.join('/')} top ${r.tops.join('/')} apart ${r.apart.join('/')}`).join(' ; ')
/* the read list: the space each run of dots adds between the lines (next line's top minus the last line's bottom) */
export const readGaps = p => p.evaluate(() => {
  const v = document.querySelector('#airBody .airview'); if (!v) return null
  const kids = [...v.children]; const out = []; let prevB = v.getBoundingClientRect().top, inRun = 0, lineGaps = []
  for (const c of kids) {
    const r = c.getBoundingClientRect()
    if (c.classList.contains('trgone')) { inRun++; continue }
    if (c.tagName === 'SPAN') continue
    const gap = +(r.top - prevB).toFixed(1)
    if (inRun) out.push({ dots: inRun, gap }); else lineGaps.push(gap)
    inRun = 0; prevB = r.bottom
  }
  if (inRun) { const tail = kids.find(k => k.tagName === 'SPAN'); out.push({ dots: inRun, foot: true, gap: +((tail ? tail.getBoundingClientRect().top : v.getBoundingClientRect().bottom) - prevB).toFixed(1) }) }
  return { runs: out, lineGaps }
})
export const errs = p => p.errs.filter(e => !/Couldn't save that document/.test(e))
