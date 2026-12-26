// n244 d-s3 v1 - walker D, his PC: D3 (A4, F4, F5) an existing posting's sheet; D4 (A5, F25, F26) Delete armed, then
// chips; D5 (A6, F27) a Delete date brought forward. Hunter on `cards`; postings made by the one-day door's presses.
import * as L from './d-lib.mjs'
import * as W from './d-lw.mjs'
import { run } from './d-run.mjs'
const { say, sleep, TT, row } = L
const T = '2026-12-04', D20 = '2026-12-20', D21 = '2026-12-21'
say('d-s3 v1')
const st = async s => W.sstr(await W.sheet(s, 'postout'))
const pic = async (s, name) => L.shot(s, name, await W.sheetBox(s, 'postout-sheet'))
export async function makePost(s, cs, outcome, iso) {
  const pid = await L.pidOf(s, cs)
  await W.oneDay(s, pid, T)
  if (outcome !== 'overseas') await W.chip(s, 'po', outcome, 1, 400)
  await W.pickDate(s, 'po-date', iso)
  await L.pressAt(s, TT('po-confirm'), 800)
  if (outcome === 'delete' && await L.shown(s, 'po-delete-go')) await L.pressAt(s, TT('po-delete-go'), 900)
  const ok = !(await L.shown(s, 'bid-picker'))
  say('  made', cs, outcome, iso, ok ? 'ok' : 'NOT CLOSED ' + W.sstr(await W.sheet(s, 'po')))
  return pid
}
async function openEx(s, pid, day = D21) { if (await L.shown(s, 'postout-sheet')) await L.pressAt(s, TT('postout-cancel'), 400); await W.cellPress(s, pid, day); return L.shown(s, 'postout-sheet') }
async function reloadIn(s) { await s.page.reload(); await s.page.waitForSelector('#luser, #topnav', { timeout: 30000 }); await sleep(1200); if (await L.vis(s, '#luser').count()) await L.signIn(s, 'ad2'); await W.toLW(s) }

await run('d-s3', {
  async D3(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    const O = await makePost(s, 'Blade', 'overseas', D20), S = await makePost(s, 'Cobra', 'sans', D20), D = await makePost(s, 'Comet', 'delete', D20)
    for (const [pid, o, n] of [[O, 'overseas', 'Blade'], [S, 'sans', 'Cobra'], [D, 'delete', 'Comet']]) {
      await openEx(s, pid); const a = await W.sheet(s, 'postout'); const p1 = await pic(s, `D3-1-${n}-${o}-reopened`)
      const h0 = await L.storeHash(s)
      await W.chip(s, 'postout', o, 1, 600); const b = await st(s)
      await W.chip(s, 'postout', o, 5, 70); await sleep(500); const c = await st(s); const h1 = await L.storeHash(s); const p2 = await pic(s, `D3-2-${n}-lit-${o}-tapped-x6`)
      await L.pressAt(s, TT('postout-cancel'), 400); await openEx(s, pid); const d = await st(s)
      const re = new RegExp(o + '\\*')
      row(`D3 A4/F4 existing ${o} posting (${n}): reopens on it; lit chip x1, x5 changes nothing; close and reopen`, a.nLit === 1 && re.test(a.chips) && a.date === D20 && [b, c, d].every(x => re.test(x) && x.includes('lit=1') && !/ASK=/.test(x)) && h0 === h1 ? 'PASS' : 'FAIL', `opened ${W.sstr(a)}; x1 ${b}; x5 ${c}; store unchanged ${h0 === h1}; reopened ${d}`, [p1, p2])
    }
    // F5 on Blade's Overseas: Overseas -> SANS -> Overseas -> Delete (card) -> Cancel; then card -> Escape / outside / ✕ / leave the page
    await openEx(s, O)
    const seq = []
    const hA = await L.storeHash(s)
    await W.chip(s, 'postout', 'sans', 1, 700); seq.push('SANS: ' + await st(s)); const hS = await L.storeHash(s)
    await W.chip(s, 'postout', 'overseas', 1, 700); seq.push('Overseas: ' + await st(s)); const hO = await L.storeHash(s)
    await W.chip(s, 'postout', 'delete', 1, 700); seq.push('Delete: ' + await st(s)); const pc = await L.shot(s, 'D3-3-blade-delete-card-up')
    await L.pressAt(s, TT('postout-delete-cancel'), 600); seq.push('Cancel: ' + await st(s)); const pk = await pic(s, 'D3-4-blade-after-cancel')
    row('D3 F5 existing Overseas: SANS, Overseas, Delete (card), Cancel -> the standing chip, never none', /overseas\*/.test(seq[3]) && seq[3].includes('lit=1') && /ASK=/.test(seq[2]) && !/ASK=/.test(seq[3]) ? 'PASS' : 'FAIL', seq.join(' ;; ') + `; saved after SANS ${hA !== hS}, after Overseas ${hS !== hO}`, [pc, pk])
    const ways = []
    for (const how of ['escape', 'outside-sheet', 'outside-grid', 'x', 'leave-page']) {
      if (!(await L.shown(s, 'postout-sheet'))) await openEx(s, O)
      await W.chip(s, 'postout', 'delete', 1, 600); const up = /ASK=/.test(await st(s)); const h0 = await L.storeHash(s)
      if (how === 'escape') { await s.page.keyboard.press('Escape'); await sleep(500) }
      else if (how === 'outside-sheet') { const b = await W.sheetBox(s, 'postout-sheet'); await s.page.mouse.click(b.x + b.w - 40, b.y + b.h - 20); await sleep(500) }
      else if (how === 'outside-grid') { const b = await W.sheetBox(s, 'postout-sheet'); await s.page.mouse.click(b.x - 100, b.y + b.h / 2); await sleep(500) }
      else if (how === 'x') await L.pressAt(s, TT('postout-cancel'), 500)
      else { await L.go(s, 'quals'); await sleep(800); await W.toLW(s) }
      const open = await L.shown(s, 'postout-sheet'); const now = open ? await st(s) : '(closed)'
      const p = await L.shot(s, `D3-5-blade-card-then-${how}`)
      await openEx(s, O); const re = await st(s); const h1 = await L.storeHash(s)
      ways.push({ how, up, now, re, same: h0 === h1, p })
      if (/ASK=/.test(re)) await L.pressAt(s, TT('postout-delete-cancel'), 400)
    }
    row('D3 F5 Delete card left by Escape / a tap on the sheet / a tap on the grid / ✕ / leaving the page: reopened, the saved chip lit, nothing saved', ways.every(w => w.up && /overseas\*/.test(w.re) && w.re.includes('lit=1') && !/ASK=/.test(w.re) && w.same) ? 'PASS' : 'FAIL', ways.map(w => `${w.how}: card up ${w.up}; then ${w.now}; reopened ${w.re}; store unchanged ${w.same}`).join(' ;; '), ways.map(w => w.p))
  },
  async D4(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    const O = await makePost(s, 'Blade', 'overseas', D20)
    await openEx(s, O)
    const h0 = await L.storeHash(s)
    await W.chip(s, 'postout', 'delete', 1, 700); const a = await st(s)
    await W.chip(s, 'postout', 'overseas', 1, 700); const b = await st(s); const h1 = await L.storeHash(s); const p1 = await pic(s, 'D4-1-delete-armed-then-saved-overseas')
    row('D4 F25 Delete armed, then the saved chip (Overseas): card goes, Overseas lit, nothing re-saved', /ASK=/.test(a) && !/ASK=/.test(b) && /overseas\*/.test(b) && b.includes('lit=1') && h0 === h1 ? 'PASS' : 'FAIL', `armed ${a}; Overseas ${b}; store unchanged ${h0 === h1}`, [p1])
    await W.chip(s, 'postout', 'delete', 1, 700); await W.chip(s, 'postout', 'sans', 1, 800); const c = await st(s); const h2 = await L.storeHash(s); const p2 = await pic(s, 'D4-2-delete-armed-then-sans')
    await L.pressAt(s, TT('postout-cancel'), 400); await openEx(s, O); const c2 = await st(s)
    row('D4 A5/F25 Delete armed, then SANS: card goes, SANS saved and lit', !/ASK=/.test(c) && /sans\*/.test(c) && c.includes('lit=1') && h1 !== h2 && /sans\*/.test(c2) ? 'PASS' : 'FAIL', `SANS ${c}; saved ${h1 !== h2}; reopened ${c2}`, [p2])
    await W.chip(s, 'postout', 'overseas', 1, 800)
    // F26: Delete armed, the lit Delete tapped x1 and x5 fast
    await W.chip(s, 'postout', 'delete', 1, 700); const h3 = await L.storeHash(s)
    await W.chip(s, 'postout', 'delete', 1, 600); const d = await st(s)
    await W.chip(s, 'postout', 'delete', 5, 70); await sleep(500); const e = await st(s)
    const asks = await s.page.evaluate(() => document.querySelectorAll('[data-testid="postout-delete-ask"]').length)
    const ab = await L.boxOf(s, TT('postout-delete-cancel')); const vh = await s.page.evaluate(() => innerHeight)
    const p3 = await L.shot(s, 'D4-3-delete-armed-lit-delete-tapped-x6')
    const h4 = await L.storeHash(s); const still = await L.pidOf(s, 'Blade')
    await L.pressAt(s, TT('postout-delete-cancel'), 600); const f = await st(s); const p4 = await pic(s, 'D4-4-after-cancel')
    row('D4 F26/S7 Delete armed, lit Delete x1 and x5: card stays, one card, nobody deleted; Cancel in sight; Cancel -> Overseas lit', /ASK=/.test(d) && /ASK=/.test(e) && asks === 1 && h3 === h4 && !!still && ab && ab.y > 0 && ab.y + ab.h < vh && /overseas\*/.test(f) && f.includes('lit=1') ? 'PASS' : 'FAIL', `x1 ${d}; x5 ${e}; cards ${asks}; Cancel at y ${ab && Math.round(ab.y)} of ${vh}; store unchanged ${h3 === h4}; Blade on grid ${!!still}; after Cancel ${f}`, [p3, p4])
  },
  async D5(s) {
    await L.signIn(s, 'ad2'); await W.toLW(s)
    const D = await makePost(s, 'Comet', 'delete', D20)
    const runs = []
    for (const how of ['lit-delete', 'overseas', 'cancel', 'escape', 'x', 'leave-page']) {
      await openEx(s, D)
      const h0 = await L.storeHash(s)
      await W.pickDate(s, 'postout-date', T); const q = await st(s); const pq = await L.shot(s, `D5-1-${how}-date-today-question`)
      let mid = ''
      if (how === 'lit-delete') { await W.chip(s, 'postout', 'delete', 1, 600); mid = await st(s) }
      else if (how === 'overseas') { await W.chip(s, 'postout', 'overseas', 1, 700); mid = 'first tap: ' + await st(s) + ' saved ' + (h0 !== await L.storeHash(s)) }
      else if (how === 'cancel') { await L.pressAt(s, TT('postout-delete-cancel'), 600); mid = await st(s) }
      else if (how === 'escape') { await s.page.keyboard.press('Escape'); await sleep(600); mid = (await L.shown(s, 'postout-sheet')) ? await st(s) : '(closed)' }
      else if (how === 'x') { await L.pressAt(s, TT('postout-cancel'), 600); mid = '(closed)' }
      else { await L.go(s, 'quals'); await sleep(800); await W.toLW(s); mid = 'came back' }
      const pm = await L.shot(s, `D5-2-${how}-after`)
      const h1 = await L.storeHash(s)
      if (await L.shown(s, 'postout-sheet') && /ASK=/.test(await st(s))) await L.pressAt(s, TT('postout-delete-cancel'), 400)
      if (await L.shown(s, 'postout-sheet')) await L.pressAt(s, TT('postout-cancel'), 400)
      await reloadIn(s)
      const there = await L.pidOf(s, 'Comet'); const ok = there ? await openEx(s, D) : false; const after = ok ? await st(s) : '(no sheet)'
      runs.push({ how, q, mid, same: h0 === h1, there: !!there, after, pics: [pq, pm] })
      say('  D5', how, JSON.stringify(runs.at(-1)).slice(0, 500))
      if (!there) break
      if (await L.shown(s, 'postout-sheet')) await L.pressAt(s, TT('postout-cancel'), 400)
    }
    for (const r of runs) row(`D5 A6/F27 Delete posting, date moved to today -> question; then ${r.how}; reload`, /ASK=/.test(r.q) && r.there && /delete\*/.test(r.after) && /date=2026-12-20/.test(r.after) && (r.how === 'overseas' || r.same) ? (r.how === 'overseas' || r.how === 'lit-delete' ? 'RECORD' : 'PASS') : 'FAIL', `question: ${r.q}; then: ${r.mid}; store unchanged before reload ${r.same}; after reload Comet on grid ${r.there}, sheet ${r.after}`, r.pics)
    // yesterday, then future to future
    if (runs.every(r => r.there)) {
      await openEx(s, D); await W.pickDate(s, 'postout-date', '2026-12-03'); const y = await st(s); const py = await L.shot(s, 'D5-3-date-yesterday-question')
      await L.pressAt(s, TT('postout-delete-cancel'), 500); const yc = await st(s)
      row('D5 A6 Delete posting, date moved to yesterday: asks beside the date, Cancel restores', /ASK=/.test(y) && !/ASK=/.test(yc) && /date=2026-12-20/.test(yc) ? 'PASS' : 'FAIL', `question ${y}; Cancel ${yc}`, [py])
      const h0 = await L.storeHash(s)
      await W.pickDate(s, 'postout-date', '2026-12-27'); const f1 = await st(s); const h1 = await L.storeHash(s)
      await W.pickDate(s, 'postout-date', D20); const f2 = await st(s); const pf = await pic(s, 'D5-4-future-to-future-and-back')
      const there = await L.pidOf(s, 'Comet')
      row('D5 A6 Delete posting moved 20 -> 27 Dec and back: no question, nobody deleted', !/ASK=/.test(f1) && !/ASK=/.test(f2) && /date=2026-12-27/.test(f1) && /date=2026-12-20/.test(f2) && !!there ? 'PASS' : 'FAIL', `to 27: ${f1} (saved ${h0 !== h1}); back to 20: ${f2}; Comet on grid ${!!there}`, [pf])
    }
  }
})
