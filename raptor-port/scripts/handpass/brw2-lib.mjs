/* [PLAN-BANNER-IN-USE] D3272 walk, walker W2 — shared reads and pictures over tf-walk-B-lib.mjs (the host's route recipe).
   Reads only (p.evaluate); every write goes through the app's own controls in the scenario script.
   Import AFTER setting ALW_URL / ALW_OUT / TFB_LOG / TFB_RES. */
import path from 'node:path'
import { appendFileSync } from 'node:fs'
const T = await import('./tf-walk-B-lib.mjs')
export { T }
export const L = T.L
export const log = T.log
export const OUT = T.OUT
export const RESF = process.env.TFB_RES

export const WEEK = di => `#eWeek section.day[data-day="${di}"]`
export const BOARD = '#schedBoard'

/* one verdict line: PASS / FAIL / NOTE / BLOCKED / NOT WALKED, with the value judged */
export function res(p, id, verdict, what, seen, pics = []) {
  const r = { id, size: p.lab, verdict, what, seen, pics: [].concat(pics).filter(Boolean) }
  log(`[${verdict}] ${id} ${p.lab} — ${what} :: ${typeof seen === 'string' ? seen : JSON.stringify(seen)}${r.pics.length ? ' :: ' + r.pics.join(' ') : ''}`)
  try { appendFileSync(RESF, JSON.stringify(r) + '\n') } catch {}
  return r
}

/* pictures: the union of the named elements' boxes (each the first VISIBLE match), brought into view first */
let n = 0
export async function pic(p, name, sels = [], pad = 14) {
  const file = path.join(OUT, `${p.lab}-${String(++n).padStart(3, '0')}-${name}.png`)
  sels = [].concat(sels).filter(Boolean)
  if (sels.length) {
    const first = p.locator(sels[0]).filter({ visible: true }).first()
    if (await first.count()) { await first.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'nearest' })).catch(() => {}); await p.waitForTimeout(250) }
    const box = await p.evaluate(sels => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, any = false
      for (const s of sels) {
        const e = [...document.querySelectorAll(s)].find(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 })
        if (!e) continue
        const r = e.getBoundingClientRect(); any = true
        x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom)
      }
      return any ? { x0, y0, x1, y1 } : null
    }, sels)
    if (box) {
      const vw = p.viewportSize()
      const x = Math.max(0, box.x0 - pad), y = Math.max(0, box.y0 - pad)
      const w = Math.min(vw.width - x, box.x1 - box.x0 + pad * 2), h = Math.min(vw.height - y, box.y1 - box.y0 + pad * 2)
      if (w > 4 && h > 4) { await p.screenshot({ path: file, clip: { x, y, width: w, height: h } }); return path.basename(file) }
    }
  }
  await p.screenshot({ path: file }); return path.basename(file)
}

/* the banner, measured: lines, each sentence's rows, the eye, the buttons, overlaps, colours, sideways scroll */
export const bar = (p, root) => p.evaluate(root => {
  const vis = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' }
  const bars = [...document.querySelectorAll(root + ' .dprev-bar')].filter(vis)
  if (!bars.length) return { none: true }
  const B = bars[0], br = B.getBoundingClientRect()
  const R = r => [r.left, r.top, r.width, r.height].map(v => Math.round(v))
  const rectsOf = el => { const g = document.createRange(); g.selectNodeContents(el); return [...g.getClientRects()].filter(r => r.width > 0.5 && r.height > 0.5) }
  const rows = rs => { const t = []; for (const r of rs) { const m = (r.top + r.bottom) / 2; if (!t.some(x => Math.abs(x.m - m) < 5)) t.push({ m, top: r.top, bottom: r.bottom }) } return t.sort((a, b) => a.m - b.m) }
  const txt = B.querySelector('.dprev-txt')
  const trs = txt ? rectsOf(txt) : []
  const tRows = rows(trs)
  const union = rs => rs.length ? { l: Math.min(...rs.map(r => r.left)), t: Math.min(...rs.map(r => r.top)), r: Math.max(...rs.map(r => r.right)), b: Math.max(...rs.map(r => r.bottom)) } : null
  const tu = union(trs)
  const sents = [...B.querySelectorAll('.dprev-s')].map(s => {
    const rs = rectsOf(s), rw = rows(rs)
    /* its width on one line, read with nowrap set and put back inside this one read (no paint between) */
    const ws = s.style.whiteSpace; s.style.whiteSpace = 'nowrap'; const one = s.getBoundingClientRect().width; s.style.whiteSpace = ws
    return { text: s.textContent.replace(/ /g, '~'), rows: rw.length, top: rs[0] ? Math.round(rs[0].top) : null, oneLineW: Math.round(one), rowTops: rw.map(x => Math.round(x.top)) }
  })
  const nameB = B.querySelector('.dprev-s b'), nw = B.querySelector('.dprev-nw')
  const nbR = nameB ? nameB.getBoundingClientRect() : null
  const nwRs = nw ? rectsOf(nw) : []
  const nwSameLine = nbR && nwRs.length ? Math.abs(((nwRs[0].top + nwRs[0].bottom) / 2) - ((nbR.top + nbR.bottom) / 2)) < 5 : null
  const eye = B.querySelector('.dprev-say .pveye') || B.querySelector('.pveye')
  const er = eye ? eye.getBoundingClientRect() : null
  const firstRow = tRows[0]
  const eyeMid = er ? (er.top + er.bottom) / 2 : null
  const eyeOnFirst = er && firstRow ? eyeMid >= firstRow.top - 1 && eyeMid <= firstRow.bottom + 1 : null
  const eyeLevel = er && firstRow ? Math.round(eyeMid - (firstRow.top + firstRow.bottom) / 2) : null
  const eyeAlone = er ? !trs.some(r => r.top < er.bottom - 1 && r.bottom > er.top + 1) : null
  const eyeGap = er && tu ? Math.round(tu.l - er.right) : null
  const btns = [...B.querySelectorAll('button')].filter(vis).map(b => {
    const r = b.getBoundingClientRect(), lr = rows(rectsOf(b))
    return { t: b.textContent.trim(), attr: b.hasAttribute('data-golive') ? 'back' : b.hasAttribute('data-restcancel') ? 'keep' : b.hasAttribute('data-restore') ? 'load' : '?', box: R(r),
      labelRows: lr.length, clipped: b.scrollWidth > b.clientWidth + 1 || r.left < br.left - 0.5 || r.right > br.right + 0.5 || r.top < br.top - 0.5 || r.bottom > br.bottom + 0.5,
      overText: trs.some(t => t.left < r.right - 0.5 && t.right > r.left + 0.5 && t.top < r.bottom - 0.5 && t.bottom > r.top + 0.5),
      overEye: er ? er.left < r.right - 0.5 && er.right > r.left + 0.5 && er.top < r.bottom - 0.5 && er.bottom > r.top + 0.5 : false,
      besideText: tu ? (r.top < tu.b - 1 && r.bottom > tu.t + 1) : false,
      bg: getComputedStyle(b).backgroundColor, armed: /amber|confirm/i.test(b.textContent) }
  })
  const back = btns.find(b => b.attr === 'back')
  const backBeforeEye = back && er ? (back.box[1] + back.box[3] <= er.top + 1) || (Math.abs(back.box[1] - er.top) < back.box[3] && back.box[0] + back.box[2] <= er.left + 1) : null
  /* thin column: the words squeezed beside a button on its row, much narrower than the bar */
  const thin = tu ? btns.some(b => b.besideText) && (tu.r - tu.l) < 0.55 * br.width && tRows.length > sents.length : false
  const cs = getComputedStyle(B), bcs = nameB ? getComputedStyle(nameB) : null
  const sc = document.scrollingElement
  const bd = document.querySelector('#schedBoard')
  return {
    text: B.innerText.replace(/\s+/g, ' ').trim(),
    barBox: R(br), barH: Math.round(br.height), lines: tRows.length, textW: tu ? Math.round(tu.r - tu.l) : null,
    sents, nwSameLine, nwRows: rows(nwRs).length,
    eye: er ? { box: R(er), onFirstLine: eyeOnFirst, levelOff: eyeLevel, alone: eyeAlone, gapToWords: eyeGap } : null,
    btns, backBeforeEye, thin,
    border: cs.borderTopColor + ' ' + cs.borderTopWidth, alc: B.style.getPropertyValue('--alc') || '',
    name: nameB ? { t: nameB.textContent, color: bcs.color, weight: bcs.fontWeight } : null,
    wordSpacing: txt ? getComputedStyle(txt).wordSpacing : null, textAlign: txt ? getComputedStyle(txt).textAlign : null,
    pageSideScroll: sc.scrollWidth > window.innerWidth + 1 ? sc.scrollWidth - window.innerWidth : 0,
    boardSideScroll: bd && bd.getBoundingClientRect().width > 0 ? Math.max(0, bd.scrollWidth - bd.clientWidth) : null,
  }
}, root)

/* judge a measured banner against the rules of the change; returns a list of breaks (empty = PASS) */
export function judge(m, { oneRow = false } = {}) {
  const f = []
  if (!m || m.none) return ['no banner shown']
  for (const s of m.sents) if (s.rows > 1 && s.oneLineW <= m.barBox[2] - 30) f.push(`sentence split over ${s.rows} rows though ${s.oneLineW}px fits the ${m.barBox[2]}px bar: "${s.text.slice(0, 30)}"`)
  if (m.nwSameLine === false) f.push('"— read-only." not on its name\'s line')
  if (m.nwRows > 1) f.push('"— read-only." split over rows')
  if (!m.eye) f.push('no eye'); else {
    if (!m.eye.onFirstLine) f.push(`eye not level with the first line (off ${m.eye.levelOff}px)`)
    if (m.eye.alone) f.push('eye alone on its row')
  }
  for (const b of m.btns) {
    if (b.overText) f.push(`button "${b.t}" over the words`)
    if (b.overEye) f.push(`button "${b.t}" over the eye`)
    if (b.clipped) f.push(`button "${b.t}" clipped`)
    if (b.labelRows > 1) f.push(`button "${b.t}" label on ${b.labelRows} rows`)
  }
  if (m.backBeforeEye === false) f.push('Back not before the eye')
  if (m.thin) f.push(`words a thin column (${m.textW}px of ${m.barBox[2]}) beside a button`)
  if (m.pageSideScroll) f.push(`page scrolls sideways by ${m.pageSideScroll}px`)
  if (m.wordSpacing && m.wordSpacing !== '0px' && m.wordSpacing !== 'normal') f.push('word spacing ' + m.wordSpacing)
  if (m.textAlign === 'justify') f.push('words justified')
  if (oneRow && m.lines !== 1) f.push(`words on ${m.lines} rows, one expected`)
  return f
}
/* a compact signature, for "did the layout change" */
export const sig = m => m && !m.none ? `lines${m.lines} s[${m.sents.map(s => s.rows).join(',')}] btnTops[${[...new Set(m.btns.map(b => b.box[1] - m.barBox[1]))].join(',')}] h${m.barH}` : 'none'
export const brief = m => m && !m.none ? { text: m.text, lines: m.lines, sents: m.sents.map(s => `${s.rows}row@${s.top}`), eye: m.eye && `${m.eye.box[1]} lvl${m.eye.levelOff} alone=${m.eye.alone}`, btns: m.btns.map(b => `${b.attr}:${b.box.join(',')}`), barH: m.barH, barW: m.barBox[2], border: m.border, name: m.name && `${m.name.t} ${m.name.color} w${m.name.weight}`, side: m.pageSideScroll } : 'none'

/* what the working copy holds for a day (reads only) */
export const wc = (p, di) => p.evaluate(di => {
  const d = window.DAYS[di], S = window.SCHED || {}
  const pend = document.querySelector(`#eWeek section.day[data-day="${di}"] .dpend`)
  return {
    waves: (d.waves || []).map(w => (w.traffic || []).join(' / ')),
    allhands: (d.allhands || []).map(r => (r.prog || '') + ':' + JSON.stringify(r.ppl || r.people || r.who || '')).join(' | ').slice(0, 300),
    pendText: pend ? pend.textContent.trim() : '',
    pendCount: typeof window.pendCount === 'function' ? window.pendCount() : null,
    als: (S.als || []).filter(a => +a.di === di).map(a => +a.seq),
  }
}, di)
export const armedState = (p, root) => p.evaluate(root => {
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
  const B = [...document.querySelectorAll(root + ' .dprev-bar')].find(vis)
  if (!B) return { bar: false }
  const ld = B.querySelector('[data-restore]'), kp = B.querySelector('[data-restcancel]')
  return { bar: true, load: ld && vis(ld) ? ld.textContent.trim() : null, keep: kp && vis(kp) ? kp.textContent.trim() : null, loadBg: ld ? getComputedStyle(ld).backgroundColor : null }
}, root)
/* the boxes around the banner: the day's Signed line, its Changed-in key line, the bar's neighbours */
export const around = (p, root) => p.evaluate(root => {
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
  const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round) }
  const q = s => [...document.querySelectorAll(root + ' ' + s)].find(vis)
  const B = q('.dprev-bar')
  const kids = B ? [...B.parentElement.children].filter(vis).map(e => e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0] + '@' + R(e).join(',')) : null
  return { signed: R(q('.signedln')), key: R(q('.alkey')), bar: R(B), siblings: kids }
}, root)
/* the vertical stack of a day (or the board's side column) — to tell an empty strip left behind */
export const stack = (p, sel) => p.evaluate(sel => {
  const el = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width > 0)
  if (!el) return null
  const top = el.getBoundingClientRect().top
  return [...el.children].filter(e => e.getBoundingClientRect().height > 0).map(e => String(e.className).split(' ')[0] + ':' + Math.round(e.getBoundingClientRect().top - top) + '+' + Math.round(e.getBoundingClientRect().height))
}, sel)
export const click = async (p, sel) => { const l = p.locator(sel).filter({ visible: true }).first(); if (!(await l.count())) return 'no ' + sel; await l.scrollIntoViewIfNeeded().catch(() => {}); await l.click(); await p.waitForTimeout(600); return 'ok' }
