// lws226-c-c23.mjs — walker C: C1(c) Pick a range over a set-hours day; C2 clashes judged on the typed hours (a–c); C3 the open
// case of two short leaves and its neighbours (a–e). Saber; desktop (and the phone for C2 with arg "phone").
//   PORT=4226 ATTEMPT=c23-run1 node scripts/handpass/lws226-c-c23.mjs [desktop] [phone]
import path from 'node:path'
process.env.OUT ||= path.resolve(`docs/img/handpass/2026-12-01-lw-small-226/c/${process.env.ATTEMPT || 'c23-run1'}`)
const X = await import('./lws226-c-lib.mjs')
const { B, L, R, C, T, sleep, note, shot } = X
const ONLY = process.argv.slice(2)
console.log('version: lws226-c-c23 2, port', L.PORT, 'out', L.OUT)
const n = x => x == null ? NaN : parseFloat(String(x).replace('−', '-'))
const press = async (S, loc, label) => { await loc.scrollIntoViewIfNeeded().catch(() => {}); if (S.phone) { await loc.tap(); await shot(S, `${label}-just-after`) } else await loc.click(); await sleep(700) }
const winText = P => P.evaluate(() => document.querySelector('[data-testid="bid-picker"]')?.innerText.replace(/\s+/g, ' ').slice(0, 900) ?? null)

/* several filings on one man's day: figures before, each filing, figures after, pictures of the cell and the day panel */
async function pair(S, id, pid, iso, filings, fig = 'availp') {
  const P = S.P
  await B.grid(S)
  const lv0 = await B.readLve(P, pid)
  const d0 = await B.dayPanel(S, iso, null)
  const made = []
  for (const f of filings) {
    const r = await B.file(S, { person: pid, iso, type: f.type ?? 'LL', span: f.span ?? 'custom', start: f.start, end: f.end, pic: f.pic ? `${id}-${f.pic}` : undefined })
    made.push({ f: `${f.type ?? 'LL'} ${f.start ?? f.span}-${f.end ?? ''}`, made: r.made.map(m => `${m.type} ${m.s}-${m.e} half=${m.half}`), iid: r.made[0]?.iid, refusal: r.refusal, refusalPic: r.refusalPic })
  }
  await L.toWar(S); await B.grid(S)
  const c = await B.readCell(P, pid, iso), lv1 = await B.readLve(P, pid)
  const pc = await B.shotCell(S, pid, iso, `${id}-cell`)
  const d1 = await B.dayPanel(S, iso, `${id}-day`, [pid])
  const r = { id, made, shape: c?.shape, boxes: c?.boxes?.map(b => `${b.t}@${b.top}/${b.h} ${b.bg}${b.textIn ? '' : ' TEXT-OUT'}`), lve: `${lv0?.fb} → ${lv1?.fb}`, dLve: +(n(lv1?.fb) - n(lv0?.fb)).toFixed(2), dFig: +(n(d1.figs?.[fig]) - n(d0.figs?.[fig])).toFixed(2), fig, away: d1.away?.[pid] ?? null, awayAll: d1.away, pics: [pc, d1.pic, ...made.map(m => m.refusalPic).filter(Boolean)] }
  note(S, `${id}: ${JSON.stringify(r)}`)
  return r
}
/* tap a cell and record what opens (bid window or the day's list), with its picture */
async function tapOpen(S, pid, iso, label) {
  const P = S.P
  await B.toCell(S, pid, iso)
  await press(S, P.locator(T(`cell-${pid}-${iso}`)), label)
  const o = await P.evaluate(() => { const w = document.querySelector('[data-testid="bid-picker"]'), dl = document.querySelector('[data-testid="daylist"]'); return { bid: w ? w.innerText.replace(/\s+/g, ' ').slice(0, 600) : null, daylist: dl && dl.getBoundingClientRect().width ? dl.innerText.replace(/\s+/g, ' ').slice(0, 700) : null } })
  const pic = await shot(S, `${label}-opened`)
  await P.keyboard.press('Escape'); await sleep(400)
  if (await P.locator(T('daylist')).isVisible().catch(() => false)) await P.locator(T('daylist-close')).click().catch(() => {})
  return { ...o, pic }
}
/* delete one input through its Inputs window (the window's own Delete, any confirmation answered) */
async function delInput(S, iid, label) {
  const P = S.P
  const o = await B.openInput(S, iid)
  if (!o?.win) return { ok: false, why: 'window did not open' }
  await P.locator('#inpEditDel').click(); await sleep(500)
  const ask = await P.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width && /^(Delete|Yes, delete|Delete it)$/i.test(b.textContent.trim()) && b.id !== 'inpEditDel').map(b => b.textContent.trim()))
  await shot(S, `${label}-delete-ask`)
  if (ask.length) { await P.locator('button:visible', { hasText: new RegExp('^' + ask[0] + '$') }).last().click(); await sleep(700) }
  const gone = await P.evaluate(i => !window.INPUTS.some(r => String(r.iid) === i), iid)
  return { ok: gone, ask }
}

async function rangeLL(S, pid, from, to, dur, label) {
  const P = S.P
  await B.toCell(S, pid, from)
  await press(S, P.locator(T(`cell-${pid}-${from}`)), `${label}-tap`)
  await press(S, P.locator(`${T('bid-picker')} ${T('span-range')}`), `${label}-range`)
  await press(S, P.locator(`${T('bid-picker')} ${T('span-day-' + to)}`), `${label}-to`)
  if (dur !== 'full') await press(S, P.locator(`${T('bid-picker')} ${T('portion-' + dur)}`), `${label}-dur`)
  const before = await winText(P)
  await shot(S, `${label}-before-LL`)
  await press(S, P.locator(`${T('bid-picker')} ${T('bid-LL')}`), `${label}-LL`)
  let after = await winText(P)
  const t1 = await X.toasts(P)
  const pic = await shot(S, `${label}-after-LL`)
  /* the below-zero ask: the same leave again */
  if (after && /below|zero|again/i.test(after)) { await press(S, P.locator(`${T('bid-picker')} ${T('bid-LL')}`), `${label}-LL2`); after = await winText(P) }
  if (await P.locator(T('bid-picker')).isVisible().catch(() => false)) { await P.keyboard.press('Escape'); await sleep(400) }
  const cells = {}
  for (let d = new Date(from + 'T00:00:00Z'); d <= new Date(to + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 1)) { const iso = d.toISOString().slice(0, 10); const c = await B.readCell(P, pid, iso); cells[iso] = `${c?.shape} "${c?.text}"` }
  const r = { before, after, toasts: t1, cells, pic }
  note(S, `${label} range ${from}→${to} ${dur} LL: ${JSON.stringify(r)}`)
  return r
}

async function run(size) {
  const S = await L.world(size, `C23${size[0]}`)
  const P = S.P
  await X.prove(S)
  await L.signIn(S)
  for (const p of [R, C]) note(S, `${p} Official bal typed 30 → ${await B.setOfficial(S, p, 30)}`)
  /* C1(c): Pick a range over the held days */
  if (size === 'desktop') {
    await B.file(S, { type: 'LL', person: R, iso: '2026-12-09', span: 'custom', start: '09:00', end: '13:00' })
    await B.file(S, { type: 'LL', person: R, iso: '2026-12-10', span: 'custom', start: '08:00', end: '10:00' })
    await B.file(S, { type: 'LL', person: R, iso: '2026-12-11', span: 'all' })
    await L.toWar(S)
    const r = await rangeLL(S, R, '2026-12-08', '2026-12-11', 'full', 'c1c-whole')
    L.check(S, 'C1c-range-whole', /9 Dec/.test(JSON.stringify(r.toasts) + r.after) || /TOP/.test(r.cells['2026-12-09']) , `Whole day LL over 8–11 Dec: window after "${r.after}"; notes ${JSON.stringify(r.toasts)}; cells ${JSON.stringify(r.cells)}`)
    const r2 = await rangeLL(S, R, '2026-12-14', '2026-12-16', 'pm', 'c1c-pm')
    note(S, `(fixture for the PM range: nothing filed on 14–16 Dec before — a plain range, for its words)`)
  }
  await L.toWar(S)
  /* C2(a): LL 09:00–13:00, then the afternoon from the war (the day's window, then a PM range over it) */
  const a = await pair(S, `c2a-${size}`, R, '2026-12-07', [{ start: '09:00', end: '13:00' }])
  const t1 = await tapOpen(S, R, '2026-12-07', `c2a-${size}-tap`)
  note(S, `c2a: the day's window: ${JSON.stringify(t1)}`)
  const ra = await rangeLL(S, R, '2026-12-03', '2026-12-07', 'pm', `c2a-${size}-pmrange`)
  const ra2 = await rangeLL(S, R, '2026-12-02', '2026-12-07', 'pm', `c2a-${size}-pmrange-again`)
  L.check(S, `C2a-${size}`, !/BOTTOM/.test(ra.cells['2026-12-07']) && !/BOTTOM/.test(ra2.cells['2026-12-07']), `7 Dec after two PM ranges: ${ra.cells['2026-12-07']} / ${ra2.cells['2026-12-07']}; words 1 "${ra.after}" ${JSON.stringify(ra.toasts)}; words 2 "${ra2.after}" ${JSON.stringify(ra2.toasts)}`)
  /* C2(b): LL 10:00–14:00, then OL 13:00–15:00 (over its hours), then OL 14:00–16:00 (beside them) */
  const b1 = await pair(S, `c2b1-${size}`, R, '2026-12-15', [{ start: '10:00', end: '14:00' }, { type: 'OL', start: '13:00', end: '15:00', pic: 'OL-1300-1500-form' }])
  L.check(S, `C2b-over-${size}`, b1.made[1].made.length === 0 || /clash|over/i.test(JSON.stringify(b1.awayAll)), `OL 13:00–15:00 over LL 10:00–14:00: ${JSON.stringify(b1.made[1])}; cell ${b1.shape}; LVE ${b1.lve}`)
  if (b1.made[1].made.length) note(S, `c2b: OL 13:00–15:00 was TAKEN — the clash note: ${JSON.stringify(b1.awayAll)}`)
  if (size === 'desktop') {
    const b2 = await pair(S, 'c2b2', R, '2026-12-22', [{ start: '10:00', end: '14:00' }, { type: 'OL', start: '14:00', end: '16:00' }])
    L.check(S, 'C2b-beside', b2.made.every(m => m.made.length === 1) && /TOP\+BOTTOM|BOTTOM\+TOP/.test(b2.shape) && b2.dLve === -1, `LL 10:00–14:00 then OL 14:00–16:00 on 22 Dec: ${JSON.stringify(b2.made)}; cell ${b2.shape}; LVE ${b2.lve} (${b2.dLve}); Available P ${b2.dFig}`)
    /* C2(c): back to back, both orders */
    const c1 = await pair(S, 'c2c-order1', R, '2026-12-16', [{ start: '08:00', end: '10:00' }, { start: '10:00', end: '11:00' }])
    const c2 = await pair(S, 'c2c-order2', R, '2026-12-17', [{ start: '10:00', end: '11:00' }, { start: '08:00', end: '10:00' }])
    L.check(S, 'C2c', c1.made.every(m => m.made.length === 1) && c2.made.every(m => m.made.length === 1) && c1.dLve === c2.dLve, `08–10 then 10–11: ${JSON.stringify(c1.made)} ${c1.shape} LVE ${c1.dLve}; reverse: ${JSON.stringify(c2.made)} ${c2.shape} LVE ${c2.dLve}`)
    /* C3: Cutter (a WSO — Available W) */
    const W = 'availw'
    const a3 = await pair(S, 'c3a-OPEN', C, '2026-12-14', [{ start: '08:00', end: '09:00' }, { start: '10:00', end: '11:00' }], W)
    const t3 = await tapOpen(S, C, '2026-12-14', 'c3a-tap')
    note(S, `c3a OPEN — a tap on the two short leaves' day: ${JSON.stringify(t3)}`)
    const del = await delInput(S, a3.made[0].iid, 'c3a')
    await L.toWar(S); await B.grid(S)
    const lvD = await B.readLve(P, C), cD = await B.readCell(P, C, '2026-12-14'); const dD = await B.dayPanel(S, '2026-12-14', 'c3a-after-delete', [C])
    note(S, `c3a after deleting 08:00–09:00: ${JSON.stringify(del)}; LVE ${lvD?.fb}; cell ${cD?.shape} "${cD?.text}"; day ${JSON.stringify(dD.away)} ${dD.figs?.availw}`)
    const u = await X.undo(S); await L.toWar(S); await B.grid(S)
    const lvU = await B.readLve(P, C), cU = await B.readCell(P, C, '2026-12-14'); await B.shotCell(S, C, '2026-12-14', 'c3a-after-undo')
    note(S, `c3a after Undo (${JSON.stringify(u)}): LVE ${lvU?.fb}; cell ${cU?.shape}; inputs ${JSON.stringify(await X.inputsOf(P, C))}`)
    const b3 = await pair(S, 'c3b', C, '2026-12-15', [{ start: '08:00', end: '09:00' }, { start: '14:00', end: '15:00' }], W)
    const c3 = await pair(S, 'c3c-OPEN', C, '2026-12-16', [{ start: '08:00', end: '10:00' }, { start: '10:00', end: '14:00' }], W)
    const c3q = await pair(S, 'c3c-OPEN-Q36', C, '2026-12-17', [{ start: '09:00', end: '10:00' }, { start: '11:00', end: '13:00' }], W)
    const d3 = await pair(S, 'c3d', C, '2026-12-18', [{ start: '08:00', end: '09:00' }, { start: '10:00', end: '17:00' }], W)
    const e3 = await pair(S, 'c3e', C, '2026-12-21', [{ start: '08:00', end: '10:00' }, { type: 'OL', start: '13:00', end: '15:00' }], W)
    note(S, `C3 summary (LVE delta / Available W delta / cell): a ${a3.dLve}/${a3.dFig}/${a3.shape}; b ${b3.dLve}/${b3.dFig}/${b3.shape}; c ${c3.dLve}/${c3.dFig}/${c3.shape}; c-Q36 ${c3q.dLve}/${c3q.dFig}/${c3q.shape}; d ${d3.dLve}/${d3.dFig}/${d3.shape}; e ${e3.dLve}/${e3.dFig}/${e3.shape}`)
    L.check(S, 'C3b', b3.dLve === -1 && b3.dFig === -1, `08–09 + 14–15: LVE ${b3.dLve}, Available W ${b3.dFig}, ${b3.shape}`)
    L.check(S, 'C3d', d3.dLve === -1 && d3.dFig === -1, `08–09 + 10–17: LVE ${d3.dLve}, Available W ${d3.dFig}, ${d3.shape}`)
    L.check(S, 'C3e', e3.dLve === -1, `LL 08–10 + OL 13–15: LVE ${e3.dLve}, Available W ${e3.dFig}, ${e3.shape}`)
  }
  L.check(S, `C23-${size}-err`, S.errs.filter(e => !/storage may be full|IndexedDB|Blob/i.test(e)).length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
  await L.done(S)
}
if (!ONLY.length || ONLY.includes('desktop')) await run('desktop')
if (!ONLY.length || ONLY.includes('phone')) await run('phone')
L.summary()
