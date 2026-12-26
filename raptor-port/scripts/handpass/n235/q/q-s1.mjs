// q-s1 v1 - walker Q (Hunter, jump142): J49 (each look at each zoom; presses of each jump; a search greys in place),
// J34 (the leak look at each phone size - slow 10px steps through the sticking point, the smooth scroll to the foot and
// back), J35 (f) (the two-row and one-to-a-row looks' leak), the width sweep (a pixel either side of each change of look,
// back through each change - no squeezed frame). PROFILES env: comma list (default all nine).
import { open, signIn, go, users, jumps, jstr, lit, line, band, shot, say, J, closeAll, done, settle, assertWhole, sleep, tapAt, scrollToY, toTop, toFoot, frames, recStart, recStop, recSum, row, dump, typeFind, clearFind, font, boxOf } from './q-lib.mjs'
say('q-s1 v2')
const PROFILES = (process.env.PROFILES || 'iP,iP125,iP150,iP200,SE,SE125,SE150,SE200,PC200').split(',')
const JS = k => `.od-jumps > button.od-jump[data-jump="${k}"]`
const look = s => s.page.evaluate(() => {
  const bs = [...document.querySelectorAll('.od-jumps > button.od-jump[data-jump]')].filter(b => b.getBoundingClientRect().width > 1)
  const rows = [...new Set(bs.map(b => Math.round(b.getBoundingClientRect().top)))]
  const shownText = b => [...b.querySelectorAll('*')].filter(n => n.children.length === 0 && n.getBoundingClientRect().width > 1).map(n => n.textContent).join(' ').replace(/\s+/g, ' ').trim() || b.textContent.trim()
  const texts = bs.map(shownText)
  const cut = bs.filter(b => [...b.querySelectorAll('*'), b].some(n => n.scrollWidth > n.clientWidth + 1 && n.clientWidth > 0)).map(b => b.dataset.jump)
  const row = document.querySelector('.od-jumps')?.getBoundingClientRect()
  return { n: bs.length, rows: rows.length, counts: texts.map(t => /\d/.test(t)), texts, widths: bs.map(b => Math.round(b.getBoundingClientRect().width * 10) / 10), heights: bs.map(b => Math.round(b.getBoundingClientRect().height)), cut, rowBox: row ? [Math.round(row.left), Math.round(row.top), Math.round(row.width), Math.round(row.height)] : null, wide: document.documentElement.scrollWidth > innerWidth + 1 ? document.documentElement.scrollWidth : 0, vw: innerWidth, cls: document.querySelector('.od-jumps')?.className }
})
const lookKey = L => `${L.rows}rows/${L.counts.every(Boolean) ? 'counts' : L.counts.some(Boolean) ? 'SOMEcounts' : 'words'}/${Math.max(...L.widths) - Math.min(...L.widths) < 0.6 ? 'eq' : 'uneq'}`
const leak = s => s.page.evaluate(() => {
  const top = document.getElementById('accTop'), wrap = document.querySelector('#accTop > .od-topwrap'); if (!wrap) return { none: true }
  const w = wrap.getBoundingClientRect(), bar = document.querySelector('#shell > .topbar, .topbar').getBoundingClientRect().bottom
  const fr = document.querySelector('.od-findrow').getBoundingClientRect(), jr = document.querySelector('.od-jumps').getBoundingClientRect()
  const pts = []
  for (let x = 2; x < innerWidth; x += 8) { for (let y = bar + 0.5; y < w.top; y += 2) pts.push([x, y, 'above']); for (let y = fr.bottom + 0.5; y < jr.top; y += 2) pts.push([x, y, 'between']); for (let y = w.bottom + 0.5; y < w.bottom + 11; y += 2) pts.push([x, y, 'foot']) }
  for (let y = w.top; y < w.bottom; y += 4) { for (let x = 1; x < w.left; x += 3) pts.push([x, y, 'left']); for (let x = w.right + 1; x < innerWidth; x += 3) pts.push([x, y, 'right']) }
  // inside the jumps row's own gaps (two-row looks: between the two lines of jumps)
  const bs = [...document.querySelectorAll('.od-jumps > button.od-jump[data-jump]')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.getBoundingClientRect())
  for (let x = jr.left + 1; x < jr.right; x += 3) for (let y = jr.top + 0.5; y < jr.bottom; y += 2) if (!bs.some(r => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom)) pts.push([x, y, 'jumpgap'])
  const hits = []
  for (const [x, y, where] of pts) { const e = document.elementFromPoint(x, y); if (!e) continue; if (!e.closest('#accTop') && !e.closest('.topbar') && e.closest('#admUsers')) hits.push(where + '@' + Math.round(x) + ',' + Math.round(y) + ':' + (e.id || e.className || e.tagName).toString().slice(0, 30)) }
  return { stuck: top.hasAttribute('data-stuck'), n: pts.length, hits: hits.slice(0, 6), nHits: hits.length }
})
async function slowLeak(s, tag, from, to, step = 10) {
  await scrollToY(s, from); const bad = []; let n = 0, stuckN = 0
  for (let y = from; y <= to; y += step) { await s.page.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), y); await frames(s, 2); const lk = await leak(s); n++; if (lk.stuck) { stuckN++; if (lk.nHits) bad.push({ y, ...lk }) } }
  return { tag, reads: n, stuckReads: stuckN, leaks: bad.length, first: bad.slice(0, 2) }
}
const summary = {}
for (const P of PROFILES) {
  const s = await open('jump142', { P })
  const vw = s.S.w, vh = s.S.h
  try {
    await signIn(s, 'ad2'); await go(s, 'admin'); await users(s); await assertWhole(s)
    if (P === PROFILES[0]) say('FONT', J(await font(s)), J(await s.page.evaluate(() => { const c = document.createElement('canvas').getContext('2d'); const m = f => { c.font = '16px ' + f; return Math.round(c.measureText('People Outgoing Incoming Others 59').width * 100) / 100 }; return { arial: m('Arial'), sans: m('sans-serif'), inter: m('"Inter Tight"'), helv: m('Helvetica') } })))
    const L0 = await look(s); const b0 = await band(s); const ln0 = await line(s)
    say(P, 'LOOK', lookKey(L0), J(L0), 'band', J(b0), 'line', ln0.line)
    await shot(s, `J49-${P}-1-top`, { x: 0, y: 0, w: vw, h: Math.min(vh, (b0.top?.b || 200) + 60) })
    // J49: each jump pressed from the top -> its heading stops at the line (the band measured from what it holds)
    const presses = []
    for (const k of ['people', 'outgoing', 'incoming', 'others']) {
      await toTop(s)
      const t = await tapAt(s, JS(k), k === 'incoming' ? `J49-${P}-2-press-incoming` : null, 0)
      await settle(s); await sleep(250)
      const ln = await line(s); const h = ln.heads[k]
      presses.push({ k, headTop: h?.top, line: ln.line, off: h ? Math.round((h.top - ln.line) * 10) / 10 : null, y: ln.y, max: ln.max, lit: (await lit(s)).join('+') })
      if (k === 'incoming') await shot(s, `J49-${P}-3-incoming-landed`, { x: 0, y: 0, w: vw, h: Math.min(vh, ln.line + 80) })
    }
    // a search greys jumps in place: the widths do not change
    await toTop(s)
    await typeFind(s, 'hun'); const Ls = await look(s); const jsS = jstr(await jumps(s)); await shot(s, `J49-${P}-4-search-hun`, { x: 0, y: 0, w: vw, h: Math.min(vh, (b0.top?.b || 200) + 60) })
    await clearFind(s); await s.page.evaluate(() => document.activeElement?.blur()); await sleep(300); const Lc = await look(s)
    const sameW = J(Ls.widths) === J(L0.widths) && J(Lc.widths) === J(L0.widths)
    summary[P] = { look: lookKey(L0), L0, line: ln0.line, band: b0.top, presses, searchGrey: jsS, sameWidths: sameW, widthsSearch: Ls.widths }
    // J34: slow through the sticking point and on; the smooth scroll to the foot and back
    await toTop(s)
    const sl = await slowLeak(s, 'slow', 0, 900)
    await shot(s, `J34-${P}-1-stuck-900`, { x: 0, y: 0, w: vw, h: Math.min(vh, (await line(s)).line + 60) })
    await toTop(s); await recStart(s)
    await s.page.evaluate(() => window.scrollTo({ top: document.scrollingElement.scrollHeight, behavior: 'smooth' })); await settle(s)
    const f1 = recSum(await recStop(s)); const lkFoot = await leak(s); await shot(s, `J34-${P}-2-smooth-foot`, null, 'css')
    await recStart(s); await s.page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' })); await settle(s)
    const f2 = recSum(await recStop(s)); const lkTop = await leak(s); const bTop = await band(s)
    summary[P].leak = { slow: sl, foot: lkFoot.stuck ? lkFoot.nHits : 0, top: lkTop.stuck ? lkTop.nHits : 0, topHitsUnstuck: lkTop.hits, down: { litSeq: f1.litSeq, ms: f1.ms }, up: { litSeq: f2.litSeq }, hairTop: bTop.hair, stuckTop: bTop.stuck, hairFoot: (await (async () => { await toFoot(s); return (await band(s)).hair })()) }
    row(`J49 ${P}`, 'RECORD', { look: lookKey(L0), texts: L0.texts, widths: L0.widths, heights: L0.heights, rows: L0.rows, cut: L0.cut, wide: L0.wide, vw: L0.vw, line: ln0.line, presses: presses.map(p => `${p.k}:${p.off}${p.y >= p.max ? '(foot)' : ''}`), searchSameWidths: sameW, errs: s.errs.length }, [`J49-${P}-1-top.png`, `J49-${P}-2-press-incoming-tap.png`, `J49-${P}-2-press-incoming.png`, `J49-${P}-3-incoming-landed.png`, `J49-${P}-4-search-hun.png`])
    row(`J34 ${P}`, sl.leaks === 0 && sl.stuckReads > 0 && !(lkFoot.stuck && lkFoot.nHits) && !(lkTop.stuck && lkTop.nHits) ? 'PASS' : 'FAIL', summary[P].leak, [`J34-${P}-1-stuck-900.png`, `J34-${P}-2-smooth-foot.png`])
    // the width sweep (same density): from this width down 1px at a time to 60% of it and back, a look per width
    if (['iP', 'SE', 'iP150', 'SE150'].includes(P)) {
      await toTop(s)
      const seq = []; let last = null; const changes = []
      const widths = []; for (let w = vw; w >= Math.round(vw * 0.55); w--) widths.push(w); for (let w = Math.round(vw * 0.55); w <= vw; w++) widths.push(w)
      for (const w of widths) {
        await s.page.setViewportSize({ width: w, height: vh }); await frames(s, 3)
        const L = await look(s); const k = lookKey(L) + (L.cut.length ? ' CUT:' + L.cut.join('+') : '') + (L.wide ? ' WIDE' : '')
        if (k !== last) { changes.push({ w, k, widths: L.widths }); last = k }
        seq.push(k)
      }
      await s.page.setViewportSize({ width: vw, height: vh }); await frames(s, 3)
      summary[P].sweep = changes
      row(`J49 sweep ${P}`, changes.some(c => /CUT|WIDE|SOME/.test(c.k)) ? 'FAIL?' : 'RECORD', changes, [])
    }
    if (s.errs.length) say('ERRS', J(s.errs))
  } catch (e) { say('ERROR', P, String(e).slice(0, 300)); row(`J49 ${P}`, 'ERROR', String(e)) }
  await done(s)
}
dump('q-s1.json')
say('SUMMARY', J(summary))
await closeAll()
