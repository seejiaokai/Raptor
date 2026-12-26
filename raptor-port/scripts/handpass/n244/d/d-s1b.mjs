// n244 d-s1b v1 - walker D: the one-day sheet's Delete card and a tap outside it (S7, A39) - inside the sheet off the
// card, and on the grid outside the sheet; and F8's press on the grid behind the sheet at a day left in sight.
import * as L from './d-lib.mjs'
import * as W from './d-lw.mjs'
import { run } from './d-run.mjs'
const { say, sleep, TT, row } = L
const T = '2026-12-04'
say('d-s1b v1')
const st = async (s, pre = 'po') => W.sstr(await W.sheet(s, pre))
const at = (s, x, y) => s.page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.dataset?.testid || '') + '<' + e.tagName + '.' + String(e.className).slice(0, 40) + '>' : null }, [x, y])

await run('d-s1b', {
  async OUT(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    const pid = await L.pidOf(s, 'Cobra')
    await W.oneDay(s, pid, T)
    const res = []
    const sb = await W.sheetBox(s, 'bid-picker')
    const spots = { 'sheet-blank-right': [sb.x + sb.w - 60, sb.y + sb.h - 30], 'sheet-title': [sb.x + 200, sb.y + 37], 'grid-above-sheet': [sb.x + sb.w / 2, sb.y - 60], 'grid-left-of-sheet': [sb.x - 120, sb.y + sb.h / 2] }
    let n = 13
    for (const [k, [x, y]] of Object.entries(spots)) {
      await W.chip(s, 'po', 'delete', 1, 400); await L.pressAt(s, TT('po-confirm'), 600)
      const up = /ASK=/.test(await st(s)); const ab = await L.boxOf(s, TT('po-delete-ask'))
      const what = await at(s, x, y)
      await L.ring(s, { x: x - 6, y: y - 6, w: 12, h: 12 }, 'pressed here').catch(() => {})
      const h0 = await L.storeHash(s)
      await s.page.mouse.click(x, y); await sleep(600)
      const after = await st(s); const open = await L.shown(s, 'bid-picker'); const h1 = await L.storeHash(s)
      const p = await L.shot(s, `D1-${n++}-outside-${k}`)
      await s.page.evaluate(() => document.querySelectorAll('.k-mark').forEach(e => e.remove()))
      res.push(`${k} at (${Math.round(x)},${Math.round(y)}) on ${what}; card was up ${up} at ${ab && Math.round(ab.x) + ',' + Math.round(ab.y)}; after: sheet open ${open}, ${after}; store unchanged ${h0 === h1}`)
      say('  ', res.at(-1))
      if (!open) await W.oneDay(s, pid, T)
      if (/ASK=/.test(await st(s))) await L.pressAt(s, TT('po-delete-cancel'), 400)
      await W.chip(s, 'po', 'overseas', 1, 400)
    }
    row('D1/A39 S7 the Delete card and a tap outside it (four places)', 'RECORD', res.join(' ;; '))
  },
  async BEH(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    const comet = await L.pidOf(s, 'Comet'), ranger = await L.pidOf(s, 'Ranger')
    await W.oneDay(s, comet, T); await W.chip(s, 'po', 'sans', 1, 500); const a = await st(s)
    const sb = await W.sheetBox(s, 'bid-picker')
    // a day of another man left in sight above the sheet
    const rb = await s.page.evaluate(([pid, sb]) => { const c = [...document.querySelectorAll('[data-testid^="cell-"][data-testid*="-2026-12-"]')].filter(e => !e.dataset.testid.startsWith('cell-' + pid + '-')).map(e => [e, e.getBoundingClientRect()]).find(([e, r]) => { if (r.width < 2) return false; const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x > sb.x - 4 && x < sb.x + sb.w + 4 && y > sb.y - 4 && y < sb.y + sb.h + 4) return false; const t = document.elementFromPoint(x, y); return t === e || e.contains(t) }); return c ? { id: c[0].dataset.testid, x: c[1].left, y: c[1].top, w: c[1].width, h: c[1].height } : null }, [comet, sb])
    if (!rb) { row('D6 F8 (L4) the grid behind the sheet', 'NOT WALKED', 'no other man\'s day in sight above the sheet'); return }
    const what = await at(s, rb.x + rb.w / 2, rb.y + rb.h / 2)
    await s.page.mouse.click(rb.x + rb.w / 2, rb.y + rb.h / 2); await sleep(900)
    const open = await L.shown(s, 'bid-picker'); const who = await s.page.evaluate(() => document.querySelector('[data-testid="bid-picker"] .who')?.textContent.trim())
    const b = open ? await st(s) : '(no sheet)'
    const p = await L.shot(s, 'D6-4-ranger-day-pressed-behind-comet-sheet')
    row('D6 F8 (L4) another man\'s day pressed behind the one-day sheet (SANS picked on Comet)', 'RECORD', `Comet: ${a}; pressed ${rb.id} (on ${what}); after: sheet open ${open}, who "${who}", ${b}`, [p])
    // and if it is a fresh sheet, its Post out opens on Overseas
    if (open && who && !who.startsWith('Comet') && await L.shown(s, 'bid-more')) {
      await L.pressAt(s, TT('bid-more'), 500); await L.pressAt(s, TT('bid-postout'), 700)
      const c = await W.sheet(s, 'po'); const p2 = await L.shot(s, 'D6-5-ranger-postout-after-comet-sans', await W.sheetBox(s, 'bid-picker'))
      row('D6 F8 the next man\'s Post out after SANS on Comet (pressed behind)', c.nLit === 1 && /overseas\*/.test(c.chips) ? 'PASS' : 'FAIL', W.sstr(c), [p2])
    }
  }
})
