// lws226-c-c56.mjs — walker C, C5 (day combinations with the new half) and C6 (several days: a joined bar, a weekend, a public
// holiday). Saber, desktop (C5 also on the phone with arg "phone").
//   PORT=4226 ATTEMPT=c56-run1 node scripts/handpass/lws226-c-c56.mjs [desktop] [phone]
import path from 'node:path'
process.env.OUT ||= path.resolve(`docs/img/handpass/2026-12-01-lw-small-226/c/${process.env.ATTEMPT || 'c56-run1'}`)
const X = await import('./lws226-c-lib.mjs')
const { B, L, R, C, H, T, sleep, note, shot } = X
const ONLY = process.argv.slice(2)
console.log('version: lws226-c-c56 1, port', L.PORT, 'out', L.OUT)
const n = x => x == null ? NaN : parseFloat(String(x).replace('−', '-'))
const press = async (S, loc, label) => { await loc.scrollIntoViewIfNeeded().catch(() => {}); if (S.phone) { await loc.tap(); await shot(S, `${label}-just-after`) } else await loc.click(); await sleep(700) }
const boxes = c => c?.boxes?.map(b => `${b.t}@${b.top}/${b.h}${b.textIn ? '' : ' TEXT-OUT'}`)

async function grant(S, pid, iso, kind, label) {
  const P = S.P
  await B.toCell(S, pid, iso)
  await press(S, P.locator(T(`cell-${pid}-${iso}`)), `${label}-tap`)
  if (!(await P.locator(`${T('bid-picker')} ${T('bid-oil')}`).isVisible().catch(() => false))) { const t = await P.evaluate(() => document.querySelector('[data-testid="daylist"]')?.innerText.replace(/\s+/g, ' ').slice(0, 300)); await P.keyboard.press('Escape'); return { ok: false, why: 'no Grant OIL in the window: ' + t } }
  await press(S, P.locator(`${T('bid-picker')} ${T('bid-oil')}`), `${label}-grant`)
  await press(S, P.locator(`${T('bid-picker')} ${T('oil-pick-' + kind)}`), `${label}-pick`)
  const why = P.locator(`${T('bid-picker')} ${T('oil-why')}`)
  if (await why.isVisible().catch(() => false) && (await why.evaluate(e => e.tagName)) !== 'DIV') await why.fill('walk C5').catch(() => {})
  await shot(S, `${label}-before-give`)
  await press(S, P.locator(`${T('bid-picker')} ${T('oil-give')}`), `${label}-give`)
  const left = await P.evaluate(() => document.querySelector('[data-testid="bid-picker"]')?.innerText.replace(/\s+/g, ' ').slice(0, 400) ?? null)
  if (left) { await shot(S, `${label}-after-give`); await P.keyboard.press('Escape'); await sleep(300) }
  return { ok: true, left }
}
async function combo(S, id, pid, iso, steps) {
  const P = S.P
  await B.grid(S)
  const lv0 = await B.readLve(P, pid), d0 = await B.dayPanel(S, iso, null)
  const out = []
  for (const s of steps) {
    if (s.grant) out.push({ grant: s.grant, r: await grant(S, pid, iso, s.grant, `${id}-${s.grant}`) })
    else { const r = await B.file(S, { person: pid, iso, type: s.type ?? 'LL', span: s.span ?? 'custom', start: s.start, end: s.end }); out.push({ f: `${s.type ?? 'LL'} ${s.span ?? ''} ${s.start ?? ''}-${s.end ?? ''}`, made: r.made.length, refusal: r.refusal, rp: r.refusalPic }) }
    await L.toWar(S)
  }
  await B.grid(S)
  const c = await B.readCell(P, pid, iso), lv1 = await B.readLve(P, pid)
  const pc = await B.shotCell(S, pid, iso, `${id}-cell`)
  const d1 = await B.dayPanel(S, iso, `${id}-day`, [pid])
  /* a tap: what opens */
  await B.toCell(S, pid, iso)
  await press(S, P.locator(T(`cell-${pid}-${iso}`)), `${id}-tap`)
  const opened = await P.evaluate(() => { const w = document.querySelector('[data-testid="bid-picker"]'), dl = document.querySelector('[data-testid="daylist"]'); return w ? 'BID: ' + w.innerText.replace(/\s+/g, ' ').slice(0, 400) : dl ? 'DAYLIST: ' + dl.innerText.replace(/\s+/g, ' ').slice(0, 500) : 'nothing' })
  const po = await shot(S, `${id}-opened`)
  await P.keyboard.press('Escape'); await sleep(300)
  if (await P.locator(T('daylist')).isVisible().catch(() => false)) await P.locator(T('daylist-close')).click().catch(() => {})
  const inp = (await X.inputsOf(P, pid)).filter(i => i.date === B.L && false)
  const recs = await P.evaluate(([p, ds]) => window.INPUTS.filter(r => JSON.stringify(r).includes('"' + p + '"') && r.date === ds).map(r => `${r.type} s=${r.s} e=${r.e} half=${r.half ?? ''} allday=${r.allday}`), [pid, new Date(iso + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })])
  const r = { id, steps: out, cell: c?.shape, boxes: boxes(c), lve: `${lv0?.fb} → ${lv1?.fb}`, dLve: +(n(lv1?.fb) - n(lv0?.fb)).toFixed(2), dP: +(n(d1.figs?.availp) - n(d0.figs?.availp)).toFixed(2), away: d1.away, opened, recs, pics: [pc, d1.pic, po] }
  note(S, `${id}: ${JSON.stringify(r)}`)
  return r
}

async function c5(size) {
  const S = await L.world(size, `C5${size[0]}`)
  await X.prove(S)
  await L.signIn(S)
  note(S, `Ranger Official typed 30 → ${await B.setOfficial(S, R, 30)}`)
  const rs = []
  rs.push(await combo(S, `c5-1-${size}`, R, '2026-12-02', [{ start: '09:00', end: '13:00' }, { grant: 'ho' }]))
  rs.push(await combo(S, `c5-2-${size}`, R, '2026-12-03', [{ start: '11:00', end: '15:00' }, { grant: 'ho' }]))
  if (size === 'desktop') {
    rs.push(await combo(S, 'c5-3', R, '2026-12-04', [{ start: '08:00', end: '15:00' }, { grant: 'fo' }]))
    rs.push(await combo(S, 'c5-4', R, '2026-12-07', [{ start: '09:00', end: '13:00' }, { type: 'OML', span: 'pm' }]))
    rs.push(await combo(S, 'c5-4b', R, '2026-12-08', [{ start: '10:00', end: '14:00' }, { type: 'ATT C', start: '13:00', end: '15:00' }]))
    rs.push(await combo(S, 'c5-5', R, '2026-12-09', [{ start: '09:00', end: '13:00' }, { type: 'ATT B', span: 'all' }]))
    rs.push(await combo(S, 'c5-6', R, '2026-12-10', [{ start: '09:00', end: '13:00' }, { type: 'Other', start: '14:00', end: '16:00' }]))
    rs.push(await combo(S, 'c5-7', R, '2026-12-11', [{ start: '08:00', end: '09:00' }, { start: '10:00', end: '11:00' }, { type: 'OL', start: '14:00', end: '15:00' }]))
  }
  note(S, 'C5 summary: ' + rs.map(r => `${r.id}: ${r.cell} ${JSON.stringify(r.boxes)} LVE ${r.dLve} AvailP ${r.dP} recs ${JSON.stringify(r.recs)} opens ${r.opened.slice(0, 9)}`).join(' || '))
  L.check(S, `C5-${size}-err`, S.errs.filter(e => !/storage may be full|IndexedDB|Blob/i.test(e)).length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
  await L.done(S)
}
async function c6() {
  const S = await L.world('desktop', 'C6d')
  const P = S.P
  await X.prove(S)
  await L.signIn(S)
  note(S, `Cutter Official typed 30 → ${await B.setOfficial(S, C, 30)}`)
  const run = async (id, from, to) => {
    await B.grid(S)
    const lv0 = await B.readLve(P, C)
    const m0 = {}; for (let d = new Date(from + 'T00:00:00Z'); d <= new Date(to + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 1)) { const iso = d.toISOString().slice(0, 10); m0[iso] = (await B.manning(S, iso)).iwso ?? null }
    const f = await B.file(S, { person: C, iso: from, endIso: to, type: 'LL', span: 'custom', start: '09:00', end: '13:00' })
    await L.toWar(S); await B.grid(S)
    const lv1 = await B.readLve(P, C)
    const cells = {}, m1 = {}
    for (let d = new Date(from + 'T00:00:00Z'); d <= new Date(to + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 1)) { const iso = d.toISOString().slice(0, 10); const c = await B.readCell(P, C, iso); cells[iso] = `${c?.shape} "${c?.text}" ${JSON.stringify(boxes(c))}`; m1[iso] = (await B.manning(S, iso)).iwso ?? null }
    const pc = await B.shotCell(S, C, from, `${id}-bar`)
    const mid = to
    await B.toCell(S, C, mid); await press(S, P.locator(T(`cell-${C}-${mid}`)), `${id}-tap-last`)
    const opened = await P.evaluate(() => document.querySelector('[data-testid="bid-picker"]')?.innerText.replace(/\s+/g, ' ').slice(0, 400) ?? document.querySelector('[data-testid="daylist"]')?.innerText.replace(/\s+/g, ' ').slice(0, 400) ?? null)
    const po = await shot(S, `${id}-opened`)
    await P.keyboard.press('Escape'); await sleep(300)
    const dp = await B.dayPanel(S, from, `${id}-day-first`, [C])
    const r = { id, filed: f.made.length, refusal: f.refusal, lve: `${lv0?.fb} → ${lv1?.fb}`, dLve: +(n(lv1?.fb) - n(lv0?.fb)).toFixed(2), cells, iwso: { before: m0, after: m1 }, opened, away: dp.away?.[C], pics: [pc, po, dp.pic] }
    note(S, `${id}: ${JSON.stringify(r)}`)
    return r
  }
  const a = await run('c6a', '2026-12-14', '2026-12-16')
  L.check(S, 'C6a', a.dLve === -1.5 && /All 3 days/.test(a.opened || ''), `Mon 14–Wed 16 Dec 09:00–13:00: LVE ${a.lve} (${a.dLve}); cells ${JSON.stringify(a.cells)}; IWSO ${JSON.stringify(a.iwso)}; tap on the last day opens "${a.opened}"; Away "${a.away}"`)
  const b = await run('c6b', '2026-12-04', '2026-12-07')
  L.check(S, 'C6b', b.dLve === -1, `Fri 4–Mon 7 Dec: LVE ${b.lve} (${b.dLve}); cells ${JSON.stringify(b.cells)}; Away "${b.away}"`)
  const c = await run('c6c', '2026-12-24', '2026-12-28')
  L.check(S, 'C6c', c.dLve === -1, `Thu 24–Mon 28 Dec (25 Dec the PH): LVE ${c.lve} (${c.dLve}); cells ${JSON.stringify(c.cells)}; Away "${c.away}"`)
  L.check(S, 'C6-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
  await L.done(S)
}
if (!ONLY.length || ONLY.includes('desktop')) await c5('desktop')
if (!ONLY.length || ONLY.includes('c6')) await c6()
if (!ONLY.length || ONLY.includes('phone')) await c5('phone')
L.summary()
