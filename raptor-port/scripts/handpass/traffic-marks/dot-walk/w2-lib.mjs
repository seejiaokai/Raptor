/* walker 2's helpers for the D3279 dot walk (chat 281, 5 Dec 26). Run every w2-* script from raptor-port/.
   Every write goes through the app's own controls (tm-lib.mjs); this file only READS what is painted. */
import './w2-env.mjs'
import { appendFileSync } from 'node:fs'
import * as L from '../tm-lib.mjs'
export * from '../tm-lib.mjs'

export const REPORT = 'C:/Users/User/AppData/Local/Temp/claude/s/734957849937/scratchpad/walk-2-report.md'
export const rep = s => appendFileSync(REPORT, s + '\n')
/* Fable's common world: four lines on Tuesday's WAVE 2 (di 1, gi 1), a day the demo has not published */
export const L1 = '2 X FIGHTER / EAST LOW / 5000-9000 / 0900H', L2 = '1 X HELO / SOUTH / 500 / 0930H'
export const L3 = '1 X TANKER / AR NORTH / FL220 / 1100H', L4 = '2 X TRAINER / WEST LOW / 3000-6000 / 1300H'
export const DI = 1, GI = 1
export const COLORS = { 1: 'rgb(248, 243, 55)', 2: 'rgb(255, 149, 72)', 3: 'rgb(79, 235, 200)', 4: 'rgb(217, 179, 255)', 5: 'rgb(61, 232, 107)', 6: 'rgb(25, 175, 254)', 7: 'rgb(255, 127, 196)', 8: 'rgb(255, 127, 196)' }

export async function fresh(size, page = 'editsched') {
  const w = await L.world(size)
  await L.signIn(w.p); await L.go(w.p, page); await L.weekDay(w.p, DI, page)
  L.log(`--- world ${size} (${process.env.TM_URL})`)
  return w
}
/* lines on (di,gi) then publish the Original */
export async function original(p, lines = [L1, L2, L3, L4], di = DI, gi = GI) {
  const s = await L.setLines(p, '#eWeek', di, gi, lines)
  const o = await L.publishDay(p, di)
  L.log('original', s, JSON.stringify(o))
  return { set: s, pub: o }
}
/* open, ✕ the lines whose words are in `words` (by their current place), close */
export async function removeWords(p, words, root = '#eWeek', di = DI, gi = GI) {
  const o = await L.openAir(p, root, di, gi); if (o !== 'open') return o
  for (const w of words) {
    const i = await p.evaluate(w => [...document.querySelectorAll('#airBody [data-airi]')].findIndex(b => b.value === w), w)
    if (i < 0) { L.log('removeWords: not found', w); continue }
    await L.pressX(p, i)
  }
  await L.closeAir(p); return 'ok'
}

/* every dot the window paints, read off its own element, with the lines round it */
export const dots = p => p.evaluate(() => {
  const body = document.getElementById('airBody'); if (!body) return null
  const view = body.querySelector('.airview')
  const list = view ? 'read' : 'typing'
  const ds = [...body.querySelectorAll('.trgone > span:is([data-alc],[data-aln])')].map(s => {
    const r = s.getBoundingClientRect(), cs = getComputedStyle(s), par = s.parentElement, pr = par.getBoundingClientRect()
    return { seq: +(s.dataset.alc || s.dataset.aln), waiting: !!s.dataset.aln, older: !!s.dataset.alo,
      x: +r.x.toFixed(2), y: +r.y.toFixed(2), w: +r.width.toFixed(2), h: +r.height.toFixed(2),
      bg: cs.backgroundColor, bw: cs.borderTopWidth, bc: cs.borderTopColor, bs: cs.borderTopStyle, rad: cs.borderTopLeftRadius,
      trk: par.style.getPropertyValue('--trk'), run: par.classList.contains('trrun'), parH: +pr.height.toFixed(2), parX: +pr.x.toFixed(2),
      vis: cs.visibility, op: cs.opacity, title: s.getAttribute('title') || '', after: getComputedStyle(s, '::after').content, pe: cs.pointerEvents }
  })
  const kids = [...(view ? view.children : body.children)]
  const lines = kids.filter(c => !c.classList.contains('trgone') && (view ? c.tagName === 'DIV' : c.classList.contains('airrow'))).map(r => {
    const rr = r.getBoundingClientRect(), b = r.querySelector('input'), br = b ? b.getBoundingClientRect() : rr
    return { v: (b ? b.value : r.textContent.trim()), rx: +rr.x.toFixed(2), y: +rr.y.toFixed(2), h: +rr.height.toFixed(2), bot: +rr.bottom.toFixed(2),
      bx: +br.x.toFixed(2), by: +br.y.toFixed(2), bbot: +br.bottom.toFixed(2) }
  })
  const order = kids.map(c => {
    if (c.classList.contains('trgone')) { const s = c.querySelector('span[data-alc],span[data-aln]'); return s ? (s.dataset.aln ? `o${s.dataset.aln}` : `●${s.dataset.alc}${s.dataset.alo ? 'old' : ''}`) : '?gone' }
    const b = c.querySelector('input'); return '[' + (b ? b.value : c.textContent.trim()).slice(0, 12) + ']'
  })
  const br = body.getBoundingClientRect(), box = document.querySelector('#airpop .airpop-box')
  return { list, ds, lines, order: order.join(' '), body: { y: +br.y.toFixed(2), bot: +br.bottom.toFixed(2), x: +br.x.toFixed(2) },
    winBg: box ? getComputedStyle(box).backgroundColor : null, bodyBg: getComputedStyle(body).backgroundColor }
})
export const dotsShort = d => !d ? 'NO WINDOW' : `${d.list}: ${d.order} | ` + d.ds.map(x => `${x.waiting ? 'o' : '●'}${x.seq}${x.older ? 'old' : ''} ${x.w}x${x.h} bg=${x.bg} bd=${x.bw} ${x.bc}`).join(' ; ')

/* the pixels of a page rectangle, as painted (a screenshot, decoded inside the page) */
export async function pixels(p, r) {
  const clip = { x: Math.floor(r.x), y: Math.floor(r.y), width: Math.ceil(r.w) + 1, height: Math.ceil(r.h) + 1 }
  const buf = await p.screenshot({ clip })
  const out = await p.evaluate(async b64 => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode()
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height
    const x = c.getContext('2d'); x.drawImage(img, 0, 0)
    return { w: img.width, h: img.height, d: [...x.getImageData(0, 0, img.width, img.height).data] }
  }, buf.toString('base64'))
  out.sx = out.w / clip.width; out.ox = clip.x; out.oy = clip.y
  out.at = (px, py) => { const ix = Math.min(out.w - 1, Math.max(0, Math.floor((px - out.ox) * out.sx))), iy = Math.min(out.h - 1, Math.max(0, Math.floor((py - out.oy) * out.sx))); const k = (iy * out.w + ix) * 4; return [out.d[k], out.d[k + 1], out.d[k + 2]] }
  return out
}
/* the dot's centre pixel and a pixel on its rim (0.6px in from its left edge), and the window's own ground beside it */
export async function dotPx(p, d) {
  const g = await pixels(p, { x: d.x - 4, y: d.y - 1, w: d.w + 8, h: d.h + 2 })
  const cx = d.x + d.w / 2, cy = d.y + d.h / 2
  return { centre: g.at(cx, cy), rim: g.at(d.x + 0.6, cy), ground: g.at(d.x - 3, cy) }
}
const near = (a, b, t = 40) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) <= t
export const rgb = s => (s.match(/\d+/g) || []).slice(0, 3).map(Number)
/* painted as a ring: centre is the ground (not the colour), rim is the colour */
export function ringVerdict(px, colour) {
  const c = rgb(colour)
  return { centreIsColour: near(px.centre, c, 90), centreIsGround: near(px.centre, px.ground, 30), rimIsColour: near(px.rim, c, 150) }
}
/* a close-up picture of a page rectangle */
export async function close(p, name, r, pad = 10) {
  const vw = p.viewportSize()
  const clip = { x: Math.max(0, r.x - pad), y: Math.max(0, r.y - pad) }
  clip.width = Math.min(vw.width - clip.x, r.w + 2 * pad); clip.height = Math.min(vw.height - clip.y, r.h + 2 * pad)
  const { OUT } = L
  const file = `${OUT}/${name}.png`
  await p.screenshot({ path: file, clip }); return file.replace(/^.*docs[\\/]img/, 'docs/img')
}
/* the area round every dot and its two neighbour lines */
export function gapRect(d) {
  if (!d || !d.ds.length) return null
  const xs = d.ds.map(x => x.x), ys = d.ds.map(x => x.y)
  return { x: Math.min(...xs) - 30, y: Math.min(...ys) - 30, w: Math.max(...xs) - Math.min(...xs) + 220, h: Math.max(...ys) - Math.min(...ys) + 66 }
}
