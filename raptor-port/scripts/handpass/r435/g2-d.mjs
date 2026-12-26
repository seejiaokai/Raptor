// g2-d v1 (walker G2, chat 435) — rows G2-21 .. G2-25: month chips, empty period, Undo/Redo across periods, several lines at once
import * as G from './g2-lib.mjs'
const { sleep, say, shot, check, row } = G
console.log('g2-d v1')
const phone = process.argv.includes('--phone')
const d = phone ? 'p' : 'd'
const SIZE = phone ? G.PHONE : G.DESK14
G.lot(`d-${d}`, 'g2-d v1')
const noteNow = async s => (await G.apprNote(s)).find(n => n.id === 'appr-note')
const ringed = s => s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="appr-line-"].lw-ring')].map(e => e.dataset.testid + '|' + e.querySelector('[data-testid="appr-dates"]')?.textContent.trim()))
const chips = s => s.page.evaluate(() => [...document.querySelectorAll('[data-testid="appr-new"], [data-testid="appr-all"], [data-testid^="appr-m-"]')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }).map(e => { const r = e.getBoundingClientRect(); return { id: e.dataset.testid.replace('appr-', ''), x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), cls: e.className.replace('appr-f', '').trim(), on: e.getAttribute('aria-pressed') } }))
const placeBid = async (s, who, mon, iso) => {
  const pid = await G.gridPid(s, who)
  await G.press(s, G.sel('month-' + mon), null, 900)
  await G.tapCell(s, pid, iso, null)
  await G.setAuto(s, false)
  await G.press(s, G.sel('bid-LL'), null, 1000)
  if (await G.shown(s, G.sel('bid-cancel'))) await G.press(s, G.sel('bid-cancel'), null, 600)
  return G.cellText(s, pid, iso)
}

/* ---- G2-21 phone month chips (run on both sizes; the desktop is recorded) */
{
  const s = await G.start(SIZE, { tabApprovals: false })
  say('  placed', await placeBid(s, 'Piston', 'AUG', '2026-08-05'), await placeBid(s, 'Cinch', 'SEP', '2026-09-02'))
  await G.openAppr(s, `${d}-21-open`)
  const c0 = await chips(s)
  row(`${d}-G2-21 the chips as drawn with requests in many months`, 'RECORD', { chips: c0.map(c => `${c.id}${c.cls ? '(' + c.cls + ')' : ''}@${c.x},${c.w}`) })
  /* keep only Aug and Sep waiting: decide everything else with the month chips */
  for (const m of ['01', '02', '03']) { await G.press(s, G.sel(`appr-m-2026-${m}`), null, 500); let n = 0; const b = await G.boxOf(s, G.sel('appr-approve-all')); if (b) { await G.tap(s, b, null, 200); await sleep(800); const b2 = await G.boxOf(s, G.sel('appr-approve-all')); if (b2) await G.tap(s, b2, null, 900) } }
  await G.press(s, G.sel('appr-all'), null, 600)
  const ls = await G.lines(s); say('  left', ls.map(l => l.dates))
  const c1 = await chips(s)
  await shot(s, `${d}-21-before`)
  const aug = ls.find(l => /5 Aug/.test(l.dates))
  if (aug) {
    await sleep(800)
    await G.tap(s, aug.a, `${d}-21-aug-decided`, 900)
    const c2 = await chips(s)
    const sep0 = c1.find(c => c.id === 'm-2026-09'), sep1 = c2.find(c => c.id === 'm-2026-09')
    const aug1 = c2.find(c => c.id === 'm-2026-08')
    row(`${d}-G2-21 Aug emptied by a decision: Aug stays in place, dimmed; Sep's box does not move`, aug1 && /dim/.test(aug1.cls) && sep0 && sep1 && sep0.x === sep1.x && sep0.w === sep1.w ? 'PASS' : 'FAIL', { aug1, sep0, sep1, chipsBefore: c1.map(c => c.id + (c.cls ? '(' + c.cls + ')' : '')), chipsAfter: c2.map(c => c.id + (c.cls ? '(' + c.cls + ')' : '')) })
    /* tap the dim chip */
    await G.press(s, G.sel('appr-m-2026-08'), `${d}-21-dim-tap`, 600)
    row(`${d}-G2-21 tapping the dim Aug chip: what the list says`, 'RECORD', { lines: (await G.lines(s)).map(l => l.dates), sub: await s.page.evaluate(() => document.querySelector('[data-testid="approvals-page"]')?.innerText.slice(0, 260)) })
    /* cleared by pressing Sep */
    await G.press(s, G.sel('appr-m-2026-09'), `${d}-21-sep`, 600)
    const c3 = await chips(s)
    row(`${d}-G2-21 after pressing Sep: Aug's chip`, 'RECORD', { aug: c3.find(c => c.id === 'm-2026-08'), list: c3.map(c => c.id + (c.cls ? '(' + c.cls + ')' : '')) })
  } else row(`${d}-G2-21 Aug request`, 'NOT WALKED', { why: 'Aug line not listed', ls: ls.map(l => l.dates) })
  row(`${d}-G2-21 [2TAB] withdrawal / delete, Pick-dates cancel/complete, period change, Balances and back, leaving to Inputs`, 'NOT WALKED', { why: 'only the decision route and the dim-chip tap were driven in this run (time)' })
}

/* ---- G2-22 the empty period */
{
  const s = await G.start(SIZE)
  let guard = 0
  while ((await G.counts(s)).nlines > 0 && guard++ < 3) {
    const b = await G.boxOf(s, G.sel('appr-approve-all')); if (!b) break
    await G.tap(s, b, null, 200); await sleep(900); const b2 = await G.boxOf(s, G.sel('appr-approve-all')); if (b2) await G.tap(s, b2, null, 1200)
  }
  await sleep(300)
  const txt = await s.page.evaluate(() => document.querySelector('[data-testid="approvals-page"]')?.innerText.replace(/\s+/g, ' ').slice(0, 400))
  const c = await G.counts(s)
  row(`${d}-G2-22 JAN-DEC 26 emptied: the card's words`, /Nothing pending in JAN - DEC 26\./.test(txt || '') ? 'PASS' : 'FAIL', { text: txt, counts: c })
  await shot(s, `${d}-22-empty`)
  const els = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="approvals-page"] button, [data-testid="approvals-page"] a')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.dataset.testid || '') + '|' + b.textContent.trim().slice(0, 40) + '|' + Math.round(b.getBoundingClientRect().top)))
  row(`${d}-G2-22 the links and controls on the empty card (where the phone puts them)`, 'RECORD', { els })
  if (await G.shown(s, G.sel('appr-elsewhere'))) {
    await G.press(s, G.sel('appr-elsewhere'), `${d}-22-link`, 900)
    row(`${d}-G2-22 following the period link`, 'RECORD', { sub: await s.page.evaluate(() => document.querySelector('[data-testid="appr-sub"]')?.textContent), lines: (await G.lines(s)).map(l => l.dates), period: await s.page.evaluate(() => document.querySelector('[data-testid="war-picker"]')?.textContent.trim().slice(0, 30)) })
    await shot(s, `${d}-22-2027`)
  }
}

/* ---- G2-23 Undo and Redo across periods */
{
  const s = await G.start(SIZE)
  await G.press(s, G.sel('appr-m-2026-02'), null, 600)
  const ls = await G.lines(s); const tgt = ls[0]; const key = tgt.dates
  await G.tap(s, tgt.a, null, 900)
  await G.press(s, G.sel('appr-elsewhere'), `${d}-23-2027`, 900)
  const pNow = async () => s.page.evaluate(() => document.querySelector('[data-testid="war-picker"]')?.textContent.trim().slice(0, 40))
  const p27 = await pNow()
  await G.press(s, '#undoBtn', `${d}-23-undo`, 1200)
  const p1 = await pNow(); const l1 = await G.lines(s); const r1 = await ringed(s)
  const back = l1.find(l => l.dates === key)
  const inV = back ? back.top >= 0 && back.top + back.h <= (await G.vp(s))[1] : false
  row(`${d}-G2-23 Undo from 2027: switches to Feb's period with the request outlined, in view`, back && r1.some(x => x.includes(key)) && inV ? 'PASS' : 'FAIL', { periodBefore: p27, periodAfter: p1, chip: await chips(s).then(c => c.filter(x => x.on === 'true' || /on/.test(x.cls)).map(x => x.id)), ringed: r1, backBox: back && { top: back.top, h: back.h }, inV, listed: l1.map(l => l.dates) })
  await G.press(s, '#redoBtn', `${d}-23-redo`, 1200)
  const l2 = await G.lines(s)
  row(`${d}-G2-23 Redo: the request is decided and not listed`, !l2.some(l => l.dates === key) ? 'PASS' : 'FAIL', { listed: l2.map(l => l.dates), period: await pNow() })
  row(`${d}-G2-23 Redo while on the grid and Back`, 'NOT WALKED', { why: 'not driven (time)' })
}

/* ---- G2-25 several lines brought back by one Undo */
{
  const s = await G.start(SIZE)
  await G.press(s, G.sel('appr-m-2026-02'), null, 600)
  const before = (await G.lines(s)).map(l => l.dates + '|' + l.text.slice(0, 40))
  const b = await G.boxOf(s, G.sel('appr-approve-all')); await G.tap(s, b, null, 200); await sleep(900); const b2 = await G.boxOf(s, G.sel('appr-approve-all')); await G.tap(s, b2, null, 1000)
  const gone = (await G.counts(s)).nlines
  await G.press(s, '#undoBtn', `${d}-25-undo`, 1200)
  const l1 = await G.lines(s); const r1 = await ringed(s)
  const ok = l1.length === before.length && JSON.stringify(l1.map(l => l.dates + '|' + l.text.slice(0, 40))) === JSON.stringify(before)
  const first = l1[0]; const inV = first ? first.top >= 0 && first.top + first.h <= (await G.vp(s))[1] : false
  row(`${d}-G2-25 one Undo brings all ${before.length} back with the same times, kinds and figures; the first outlined and in view`, ok && r1.length >= 1 && inV ? 'PASS' : 'FAIL', { before, after: l1.map(l => l.dates + '|' + l.text.slice(0, 40)), ringed: r1, inV, goneCount: gone })
  await G.press(s, '#redoBtn', `${d}-25-redo`, 1200)
  row(`${d}-G2-25 Redo takes them off again`, (await G.counts(s)).nlines === gone ? 'PASS' : 'FAIL', { nlines: (await G.counts(s)).nlines, was: gone })
}
row(`${d}-G2-24 the older journeys (a middle day, repeated trips)`, 'NOT WALKED', { why: 'needs a Mon-Wed run and per-day deletion on the grid; not driven (time)' })
await G.finish()
