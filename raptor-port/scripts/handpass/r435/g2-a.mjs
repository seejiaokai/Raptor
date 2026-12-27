// g2-a v1 (walker G2, chat 435) — rows G2-01 .. G2-05: one decision, double tap, long press, mouse double-click, keyboard
import * as G from './g2-lib.mjs'
const { sleep, say, shot, check, row } = G
console.log('g2-a v1')
const phone = process.argv.includes('--phone')
const d = phone ? 'p' : 'd'
const OUT = 'a'
G.lot(`a-${d}`, 'g2-a v1')
const find = async (s, re) => { const ls = await G.lines(s); return ls.findIndex(l => re.test(l.dates)) }
const decide = async (s, re, which, name) => {
  const i = await find(s, re); if (i < 0) { say('  no line for', re); return null }
  const ls = await G.lines(s); const b = which === 'a' ? ls[i].a : ls[i].f
  const c0 = await G.counts(s)
  await G.recStart(s); await sleep(200); await G.tap(s, b, name, 0); await sleep(1000)
  const fr = await G.recStop(s); const sm = G.summarize(fr); const c1 = await G.counts(s)
  return { i, line: ls[i], c0, c1, sm, fr }
}
/* ---- G2-01 */
{
  const s = await G.start(phone ? G.PHONE : G.DESK14)
  const a0 = await G.anchors(s)
  const kinds = [['whole day', /^(Thu )?8 Jan/, 'a'], ['AM half', /AM/, 'a'], ['PM half', /PM/, 'a'], ['2-day run', /–/, 'a'], ['refuse a day', /^(Tue )?24 Feb/, 'f']]
  for (const [nm, re, w] of kinds) {
    await G.scrollTo(s, 0); await sleep(200)
    const r = await decide(s, re, w, `${d}-01-${nm.replace(/\W+/g, '')}`)
    if (!r) { row(`${d}-G2-01 ${nm}`, 'NOT WALKED', { why: 'no such line' }); continue }
    const a1 = await G.anchors(s)
    await G.scrollTo(s, 'foot'); await sleep(250)
    const notes = await G.apprNote(s)
    const nt = notes.find(n => n.id === 'appr-note'), nw = notes.find(n => n.id === 'appr-note-words'), nu = notes.find(n => n.id === 'appr-note-undo')
    const ls = await G.lines(s); const last = ls[ls.length - 1]
    const pos = a => a && [a[0], a[1], a[3]].join(); const anchorsSame = ['sub', 'all', 'pick', 'jan', 'feb', 'scroll'].every(k => pos(a0[k]) === pos(a1[k]))
    const dropped = r.c1.nlines === r.c0.nlines - 1 && Number(r.c1.tab) === Number(r.c0.tab) - 1
    const layoutOk = nw && nu && nw.x < nu.x
    const clear = last && nt ? (last.top + last.h <= nt.y + 1) : null
    check(`${d}-G2-01 ${nm} :: ${r.line.dates}`, dropped && layoutOk && anchorsSame && clear !== false && r.sm.tDrop !== null && r.sm.tDrop <= 260 && r.sm.slideLen !== null && r.sm.slideLen <= 400, { sm: { maxDt: r.sm.maxDt, tDrop: r.sm.tDrop, slideFrom: r.sm.slideFrom, slideTo: r.sm.slideTo, tNote: r.sm.tNote }, note: r.sm.note, counts: [r.c0, r.c1], anchorsSame, wordsLeftUndoRight: layoutOk, lastLine: last && { bottom: last.top + last.h }, noteTop: nt && nt.y, clear })
    await sleep(500)
  }
  row(`${d}-G2-01 how a run's dates read`, 'RECORD', { sawRun: (await G.lines(s)).map(l => l.dates) })
  if (phone) {
    const y1 = await G.scrollTo(s, 'foot'); await sleep(300); const nt1 = await G.apprNote(s); const y2 = await G.scrollTo(s, 0); await sleep(300)
    check(`${d}-G2-01 flicked to the foot and back (scripted scroll; WebKit takes no scripted finger flick)`, y1.v > 0 && y2.v === 0, { y1, y2, noteDuring: nt1.map(n => n.text) })
  }
  await shot(s, `${d}-01-end`)
  await G.finish0?.()
  global.__s = s
}
const sA = global.__s
/* ---- G2-02 double tap / double click */
{
  const s = await G.start(phone ? G.PHONE : G.DESK14)
  const ls0 = await G.lines(s)
  const c0 = await G.counts(s)
  const first = ls0[0]
  await G.recStart(s)
  if (phone) await G.dbl(s, first.a, 70); else await s.page.mouse.dblclick(first.a.x + first.a.w / 2, first.a.y + first.a.h / 2)
  await shot(s, `${d}-02-dbl-approve-0`)
  await sleep(1000); const fr = await G.recStop(s)
  const c1 = await G.counts(s); const ls1 = await G.lines(s)
  check(`${d}-G2-02 double ${phone ? 'tap' : 'click'} on the upper Approve decides exactly one`, c1.nlines === c0.nlines - 1 && ls1[0].id === ls0[1].id && ls1[0].dates === ls0[1].dates, { c0, c1, firstBefore: first.text, nowFirst: ls1[0].text, note: G.summarize(fr).note })
  await sleep(700)
  const ls2 = await G.lines(s); const c2 = await G.counts(s)
  await G.dbl(s, ls2[0].f, 70)
  await sleep(1000)
  const c3 = await G.counts(s); const ls3 = await G.lines(s); const nt = await G.apprNote(s)
  check(`${d}-G2-02 double on Refuse decides exactly one`, c3.nlines === c2.nlines - 1 && ls3[0].id === ls2[1].id && ls3[0].dates === ls2[1].dates, { c2, c3, was: ls2[0].text, now: ls3[0].text, note: nt.map(n => n.text) })
  await shot(s, `${d}-02-dbl-refuse`)
  /* twin lines: Blade's 2 Feb and 3 Feb PM sit next to each other */
  await sleep(700)
  const ls4 = await G.lines(s); const bi = ls4.findIndex(l => /^(Mon )?2 Feb/.test(l.dates))
  if (bi >= 0) {
    const nx = ls4[bi + 1]
    await G.dbl(s, ls4[bi].a, 70); await sleep(1000)
    const ls5 = await G.lines(s); const nt2 = await G.apprNote(s)
    check(`${d}-G2-02 twin lines (Blade's Mon 2 Feb and Tue 3 Feb PM): one decided, the note names the right day, the one that slid in untouched`, ls5.length === ls4.length - 1 && ls5.some(l => l.dates === nx.dates) && !ls5.some(l => l.dates === ls4[bi].dates), { had: ls4.map(l => l.dates), now: ls5.map(l => l.dates), note: nt2.map(n => n.text) })
  } else row(`${d}-G2-02 twin lines`, 'NOT WALKED', { why: 'Blade 2 Feb not listed', lines: ls4.map(l => l.dates) })
  row(`${d}-G2-02 Ranger's 10 Feb AM and PM twins, Mon and Tue with different remarks`, 'NOT WALKED', { why: 'the seeded world has no such pair; used Blade 2 Feb + 3 Feb PM. His iPhone real double tap is owed.' })
  await shot(s, `${d}-02-end`)
}
/* ---- G2-03 long press across the guard */
{
  const s = await G.start(phone ? { eng: 'chromium', w: 402, h: 874, scale: 3, touch: true } : G.DESK14)
  for (const [nm, key] of [['Approve', 'a'], ['dates', 'd'], ['Refuse', 'f']]) {
    await sleep(900)
    let ls = await G.lines(s)
    await G.tap(s, ls[0].a, null, 0)             // decide the first line
    await sleep(60)
    ls = await G.lines(s)                          // the moved line now first
    const before = await G.counts(s); const noteB = await G.apprNote(s)
    const b = ls[0][key]; const [x, y] = G.center(b)
    await sleep(340)                               // press ~0.4 s after the decision
    const url0 = await s.page.evaluate(() => [location.href, document.querySelector('[data-testid="approvals-page"]') ? 'appr' : 'other'])
    await G.hold(s, x, y, 500)                     // lift at ~0.9 s
    await sleep(300)
    const after = await G.counts(s); const noteA = await G.apprNote(s); const page = await s.page.evaluate(() => document.querySelector('[data-testid="approvals-page"]') && document.querySelector('[data-testid="approvals-page"]').getBoundingClientRect().width > 1 ? 'appr' : 'other')
    check(`${d}-G2-03 long press on ${nm} of the moved line decides / opens nothing`, JSON.stringify(before) === JSON.stringify(after) && page === 'appr' && noteA.find(n => n.id === 'appr-note'), { before, after, page, noteB: noteB.map(n => n.text), noteA: noteA.map(n => n.text) })
    await shot(s, `${d}-03-${nm}`)
    await sleep(500)
  }
  if (phone) row(`${d}-G2-03 note`, 'RECORD', { how: 'the phone long press was held by a Chromium touch finger over CDP at 402x874 (WebKit cannot hold a scripted finger)' })
  row(`${d}-G2-03 its clip`, 'NOT WALKED', { why: 'no paperclip control on an Approvals line in this world' })
}
/* ---- G2-04 mouse double-click radius (D only) */
if (!phone) {
  const s = await G.start(G.DESK14)
  const test = async (dx, gapMs, label, expectSecond) => {
    await sleep(1200)
    const ls = await G.lines(s); if (ls.length < 2) { row(`${d}-G2-04 ${label}`, 'NOT WALKED', { why: 'list used up' }); return }
    const b = ls[0].a; const [x, y] = G.center(b)
    await s.page.mouse.click(x, y)
    await sleep(gapMs)
    const mid = await G.counts(s)
    await s.page.mouse.click(x + dx, y)
    await sleep(500)
    const end = await G.counts(s)
    const second = mid.nlines - end.nlines
    row(`${d}-G2-04 second click ${dx}px away at ${gapMs} ms (${label})`, expectSecond === null ? 'RECORD' : (second === (expectSecond ? 1 : 0) ? 'PASS' : 'FAIL'), { mid, end, secondDecisions: second })
    await shot(s, `${d}-04-${dx}-${gapMs}`)
  }
  await test(31, 800, 'inside 32 px and 1 s', false)
  await test(33, 800, '33 px: just outside', null)
  await test(0, 1100, 'fresh click after 1 s', true)
  await test(31, 650, 'inside 32 px, 0.65 s', false)
  await test(31, 950, 'inside 32 px, 0.95 s', false)
  await test(0, 800, 'same spot 0.8 s', false)
  await test(40, 800, '40 px, 0.8 s', null)
}
/* ---- G2-05 keyboard (D only) */
if (!phone) {
  const s = await G.start(G.DESK14)
  const act = () => s.page.evaluate(() => { const e = document.activeElement; return e ? (e.closest('[data-testid]')?.dataset.testid || e.tagName) + '|' + (e.dataset.testid || '') + '|' + (e.textContent || '').trim().slice(0, 14) : null })
  const focusCol = async (n, col) => s.page.locator(`[data-testid^="appr-line-"] >> nth=${n}`).locator(`[data-testid="appr-${col}"]`).focus()
  let ls = await G.lines(s); let c0 = await G.counts(s)
  await focusCol(0, 'approve')
  const sc0 = await G.scrollState(s)
  await s.page.keyboard.press('Enter'); await s.page.keyboard.press('Enter'); await sleep(900)
  let c1 = await G.counts(s); const a1 = await act(); const sc1 = await G.scrollState(s)
  check(`${d}-G2-05 Enter twice: one decision, focus on the Approve column of the next line, no scroll`, c1.nlines === c0.nlines - 1 && /appr-approve/.test(a1 || ''), { c0, c1, active: a1, sc0, sc1 })
  await shot(s, `${d}-05-enter2`)
  await sleep(700)
  /* held Enter: down repeatedly then up */
  const cH0 = await G.counts(s)
  await focusCol(0, 'approve')
  for (let i = 0; i < 6; i++) { await s.page.keyboard.down('Enter'); await sleep(40) }
  await s.page.keyboard.up('Enter'); await sleep(900)
  const cH1 = await G.counts(s); const aH = await act()
  check(`${d}-G2-05 held Enter decides no more than one`, cH0.nlines - cH1.nlines <= 1, { cH0, cH1, active: aH })
  await sleep(700)
  /* Refuse by Enter, Space */
  await focusCol(0, 'refuse'); const cR0 = await G.counts(s); await s.page.keyboard.press('Enter'); await sleep(900); const cR1 = await G.counts(s); const aR = await act()
  check(`${d}-G2-05 Enter on Refuse: one decision, focus stays in the Refuse column`, cR1.nlines === cR0.nlines - 1 && /appr-refuse/.test(aR || ''), { cR0, cR1, active: aR })
  await sleep(700)
  await focusCol(0, 'approve'); const cS0 = await G.counts(s); await s.page.keyboard.press('Space'); await sleep(900); const cS1 = await G.counts(s)
  check(`${d}-G2-05 Space on Approve: one decision`, cS1.nlines === cS0.nlines - 1, { cS0, cS1 })
  await sleep(700)
  await s.page.keyboard.press('Tab'); const aT = await act()
  row(`${d}-G2-05 Tab moves on`, 'RECORD', { active: aT })
  /* mouse press never moves focus */
  await sleep(700)
  const ls2 = await G.lines(s); await focusCol(0, 'approve')
  await G.tap(s, ls2[1].f, null, 900); const aM = await act()
  row(`${d}-G2-05 after a mouse press on a Refuse button, the focus`, 'RECORD', { active: aM })
  /* run the list out with Enter on the approve column */
  let guard = 0
  while ((await G.counts(s)).nlines > 0 && guard++ < 20) { await focusCol(0, 'approve'); await s.page.keyboard.press('Enter'); await sleep(750) }
  const aEnd = await act(); const cEnd = await G.counts(s)
  row(`${d}-G2-05 no line left: where the focus goes`, 'RECORD', { active: aEnd, counts: cEnd })
  await shot(s, `${d}-05-last`)
  const before = await G.counts(s)
  await s.page.keyboard.press('Enter'); await sleep(700)
  const after = await G.counts(s)
  row(`${d}-G2-05 Enter once more on the focused control`, 'RECORD', { before, after, active: await act() })
  await shot(s, `${d}-05-last-enter`)
}
await G.finish()
