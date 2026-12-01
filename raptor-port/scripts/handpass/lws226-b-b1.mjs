// lws226-b-b1.mjs — walker B, scenario B1 on the desktop (and the lead from walker A): Ranger's LL Custom 09:00–13:00 dated
// today (Tue 1 Dec) beside Cutter's PRESET AM LL the same day, and Hex's OML 09:00–13:00 the same day (the medical of the
// same hours — the Away line compared across the three); every place each shows or counts; then a second 09:00–13:00 next
// week (balances, not Days taken) and an 11:00–15:00 on a third weekday (the bottom half, "LL (PM)"); the grid zoomed fully
// out at 1536 and at 2560.
//   PORT=4226 ATTEMPT=<folder> node scripts/handpass/lws226-b-b1.mjs [desktop] [wide]
import path from 'node:path'
process.env.OUT ||= path.resolve(`docs/img/handpass/2026-12-01-lw-small-226/b/${process.env.ATTEMPT || 'b1-run1'}`)
const B = await import('./lws226-b-lib.mjs')
const { L, T, sleep, note, shot } = B
const ONLY = process.argv.slice(2)
console.log('version: lws226-b-b1 1, port', L.PORT, 'out', L.OUT)
const R = 'bane', C = 'psy', H = 'rocky'  // Ranger (pilot), Cutter (WSO), Hex (WSO)
const D1 = '2026-12-01', D2 = '2026-12-08', D3 = '2026-12-09'

async function zoomOut(S) {
  const P = S.P
  const wrap = await P.evaluate(() => { const t = document.querySelector('table.mx'); let w = t; while (w && w.parentElement && getComputedStyle(w).overflowX !== 'auto' && getComputedStyle(w).overflowX !== 'scroll') w = w.parentElement; const r = (w || t).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + Math.min(r.height / 2, 300) } })
  let z0 = null
  for (let i = 0; i < 30; i++) {
    await P.mouse.move(wrap.x, wrap.y)
    await P.keyboard.down('Control'); await P.mouse.wheel(0, 400); await P.keyboard.up('Control'); await sleep(120)
    const z = await P.evaluate(() => document.querySelector('table.mx')?.style.zoom || '1')
    if (z === z0) break
    z0 = z
  }
  await sleep(400)
  return P.evaluate(() => document.querySelector('table.mx')?.style.zoom || '1')
}

async function desktop(size) {
  const S = await L.world(size, `B1-${size}`)
  const P = S.P
  await L.proveBundle(S)
  await L.signIn(S)
  /* the men's figures first, then each Official bal typed 20 */
  for (const p of [R, C, H]) {
    const b0 = await B.balRow(S, p)
    note(S, `${p} before typing: ${JSON.stringify(b0.bal)}`)
    const got = await B.setOfficial(S, p, 20)
    note(S, `${p}: Official bal typed 20 → box reads ${got}`)
  }
  const bal0 = await B.balRow(S, R, 'r-before')
  note(S, `Ranger at 20: bal ${JSON.stringify(bal0.bal)} taken ${JSON.stringify(bal0.taken)}`)
  await B.grid(S)
  const man0 = await B.manning(S, D1)
  note(S, `Manning on 1 Dec before: ${JSON.stringify(man0)}`)
  const sans0 = await sansDay(S, D1, 'sans-before')
  note(S, `SANS calendar 1 Dec before: ${JSON.stringify(sans0)}`)

  /* the three filings on Tue 1 Dec: Ranger 09:00–13:00, Cutter preset AM, Hex OML 09:00–13:00 */
  const cases = [
    { id: 'b1-ranger-0900-1300', pid: R, iso: D1, type: 'LL', span: 'custom', start: '09:00', end: '13:00', form: true },
    { id: 'b1-cutter-presetAM', pid: C, iso: D1, type: 'LL', span: 'am' },
    { id: 'b1-hex-OML-0900-1300', pid: H, iso: D1, type: 'OML', span: 'custom', start: '09:00', end: '13:00' },
  ]
  const res = {}
  for (const c of cases) { const r = await B.kase(S, c); res[c.id] = r; note(S, B.fmt(r)) }
  const rr = res['b1-ranger-0900-1300'], rc = res['b1-cutter-presetAM'], rh = res['b1-hex-OML-0900-1300']
  L.check(S, 'B1.cell', rr.shape === 'TOP' && rr.first === 'TOP' && /LL/.test(rr.cellText), `Ranger's 09:00–13:00 cell: ${rr.shape} (first frame ${rr.first}) "${rr.cellText}"; Cutter's preset AM: ${rc.shape} "${rc.cellText}"`)
  const sameLook = rr.boxes?.[0] && rc.boxes?.[0] && rr.boxes[0].top === rc.boxes[0].top && rr.boxes[0].h === rc.boxes[0].h && rr.boxes[0].bg === rc.boxes[0].bg && rr.boxes[0].fs === rc.boxes[0].fs
  L.check(S, 'B1.cell-same-as-preset', sameLook, `Ranger's box ${JSON.stringify(rr.boxes?.[0])} vs Cutter's preset AM ${JSON.stringify(rc.boxes?.[0])}`)
  L.check(S, 'B1.lve', rr.delta.lve === -0.5, `LVE beside Ranger's name moved ${rr.delta.lve} (${rr.pre.lve?.fb} → ${rr.post.lve?.fb})`)
  L.check(S, 'B1.availP', rr.delta.availp === -0.5, `Available P moved ${rr.delta.availp} on Ranger's filing (deltas ${JSON.stringify(rr.delta)}); preset AM (Cutter) deltas ${JSON.stringify(rc.delta)}; Hex OML deltas ${JSON.stringify(rh.delta)}`)
  L.check(S, 'B1.away-words', /\(AM\)/.test(rr.away || ''), `Away line, Ranger (09:00–13:00): "${rr.away}"`)
  note(S, `LEAD — Away lines on 1 Dec: Ranger set-hours "${rr.away}" | Cutter preset AM "${rc.away}" | Hex OML set-hours "${rh.away}"`)
  /* one day panel picture holding all three lines */
  const dAll = await B.dayPanel(S, D1, 'b1-daypanel-all-three', [R, C, H])
  note(S, `day panel 1 Dec with the three: ${JSON.stringify(dAll)}`)
  const man1 = await B.manning(S, D1)
  note(S, `Manning on 1 Dec after the three: ${JSON.stringify(man1)}`)
  await B.toCell(S, R, D1)
  await P.evaluate(d => document.querySelector(`[data-testid^="count-"][data-testid$="-${d}"]`)?.scrollIntoView({ block: 'center', inline: 'center' }), D1); await sleep(300)
  await shot(S, 'b1-manning-open')
  const sans1 = await sansDay(S, D1, 'sans-after')
  note(S, `SANS calendar 1 Dec after: ${JSON.stringify(sans1)}`)
  /* the person window: from the name on the grid, and from Balances */
  const pwG = await B.personWin(S, R, 'b1-person-from-grid', { from: 'grid' })
  note(S, `person window (grid name): lines ${JSON.stringify(pwG?.lines)} | text ${pwG?.text}`)
  const pwB = await B.personWin(S, R, 'b1-person-from-balances')
  note(S, `person window (Balances name): lines ${JSON.stringify(pwB?.lines)}`)
  const bal1 = await B.balRow(S, R, 'b1-r-after')
  note(S, `Ranger after: bal ${JSON.stringify(bal1.bal)} taken ${JSON.stringify(bal1.taken)}`)
  const n = v => parseFloat(String(v ?? '').replace('−', '-'))
  L.check(S, 'B1.balances', n(bal1.bal['bal-LVE']) === n(bal0.bal['bal-LVE']) - 0.5 && n(bal1.bal['bal-war']) === n(bal0.bal['bal-war']) - 0.5, `Official bal ${bal0.bal['bal-LVE']} → ${bal1.bal['bal-LVE']}; War bal ${bal0.bal['bal-war']} → ${bal1.bal['bal-war']}`)
  L.check(S, 'B1.daystaken', n(bal1.taken['bal-taken-LL']) === n(bal0.taken['bal-taken-LL']) + 0.5, `Days taken LL ${bal0.taken['bal-taken-LL']} → ${bal1.taken['bal-taken-LL']}`)
  /* another period: Days taken holds nothing of it */
  await L.toWar(S); await L.choose(S, 'y2027'); await sleep(500)
  const t27 = await B.balRow(S, R, 'b1-r-2027')
  note(S, `Days taken in JAN - DEC 27 (period switched): ${JSON.stringify(t27.taken)}`)
  await L.toWar(S); await L.choose(S, 'y2026'); await sleep(500)
  /* a second 09:00–13:00 next week: balances −0.5, Days taken unchanged */
  const r2 = await B.kase(S, { id: 'b1-ranger-next-week', pid: R, iso: D2, start: '09:00', end: '13:00', day: false })
  note(S, B.fmt(r2))
  const bal2 = await B.balRow(S, R, 'b1-r-nextweek')
  L.check(S, 'B1.next-week', n(bal2.bal['bal-LVE']) === n(bal1.bal['bal-LVE']) - 0.5 && bal2.taken['bal-taken-LL'] === bal1.taken['bal-taken-LL'], `next week's 09:00–13:00: Official ${bal1.bal['bal-LVE']} → ${bal2.bal['bal-LVE']}; Days taken LL ${bal1.taken['bal-taken-LL']} → ${bal2.taken['bal-taken-LL']}`)
  /* the third weekday: 11:00–15:00 — the bottom half, "LL (PM)" */
  const r3 = await B.kase(S, { id: 'b1-ranger-1100-1500', pid: R, iso: D3, start: '11:00', end: '15:00' })
  note(S, B.fmt(r3))
  L.check(S, 'B1.pm', r3.shape === 'BOTTOM' && r3.first === 'BOTTOM' && /\(PM\)/.test(r3.away || '') && r3.delta.lve === -0.5 && r3.delta.availp === -0.5, `11:00–15:00: cell ${r3.shape} (first ${r3.first}); Away "${r3.away}"; deltas ${JSON.stringify(r3.delta)}`)
  /* Inputs page: calendar bar, list line, the input's window — still Custom 09:00–13:00 */
  const inp = await inputsLook(S, rr.iid, D1, 'b1-inputs')
  note(S, `Inputs page for Ranger's 09:00–13:00: ${JSON.stringify(inp)}`)
  L.check(S, 'B1.inputs-custom', inp.win?.span === 'custom' && inp.win?.s === '09:00' && inp.win?.e === '13:00' && !/\bAM\b/.test(inp.row || '') && /09:00.13:00/.test(inp.row || ''), `list line "${inp.row}"; window span ${inp.win?.span} ${inp.win?.s}–${inp.win?.e}; calendar ${JSON.stringify(inp.cal)}`)
  /* zoomed fully out */
  await B.toCell(S, R, D1)
  const z = await zoomOut(S)
  await B.toCell(S, R, D1)
  const zc = await B.readCell(P, R, D1), zcc = await B.readCell(P, C, D1), zp = await B.readCell(P, R, D3)
  await B.shotCell(S, R, D1, 'b1-zoomed-out')
  await shot(S, 'b1-zoomed-out-full')
  note(S, `zoomed out to ${z}: Ranger ${JSON.stringify(zc)} | Cutter ${JSON.stringify(zcc)} | Ranger PM ${JSON.stringify(zp)}`)
  L.check(S, 'B1.zoomed-letters', zc?.shape === 'TOP' && zc.boxes.every(b => b.textIn) && zp?.boxes.every(b => b.textIn), `zoom ${z}: Ranger AM box ${JSON.stringify(zc?.boxes)}; PM box ${JSON.stringify(zp?.boxes)}`)
  /* a close-up of the zoomed cells, at the picture's full density */
  const cb = await P.evaluate(([p, d]) => { const c = document.querySelector(`[data-testid="cell-${p}-${d}"]`).getBoundingClientRect(); return { x: c.x, y: c.y, w: c.width, h: c.height } }, [R, D1])
  await shot(S, 'b1-zoomed-closeup', { clip: { x: Math.max(0, cb.x - cb.w * 2), y: Math.max(0, cb.y - cb.h * 2), width: cb.w * 12, height: cb.h * 5 } })
  L.check(S, 'B1-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
  await L.done(S)
}

async function sansDay(S, iso, label) {
  const P = S.P
  await P.evaluate(() => window.go('inputs')); await sleep(700)
  await P.locator('#inCalBtn').click().catch(() => {}); await sleep(300)
  if ((await P.locator('#inSansMode').getAttribute('aria-pressed')) !== 'true') await P.locator('#inSansMode').click()
  await sleep(500)
  const r = await P.evaluate(d => { const e = document.querySelector(`[data-icday="${d}"]`); return e ? { aria: e.getAttribute('aria-label'), need: e.querySelector('.sc-need')?.textContent.trim() } : null }, iso)
  await P.evaluate(d => document.querySelector(`[data-icday="${d}"]`)?.scrollIntoView({ block: 'center' }), iso); await sleep(200)
  await shot(S, label)
  await P.locator('#inMemberMode').click().catch(() => {}); await sleep(300)
  return r
}
async function inputsLook(S, iid, iso, label) {
  const P = S.P
  await P.evaluate(() => window.go('inputs')); await sleep(700)
  await P.locator('#inCalBtn').click(); await sleep(400)
  if ((await P.locator('#inSansMode').getAttribute('aria-pressed')) === 'true') { await P.locator('#inMemberMode').click(); await sleep(300) }
  const cal = await P.evaluate(d => { const e = document.querySelector(`[data-icday="${d}"]`); if (!e) return null; e.scrollIntoView({ block: 'center' }); return { aria: e.getAttribute('aria-label'), bars: [...e.querySelectorAll('*')].filter(k => !k.children.length && k.getBoundingClientRect().width > 1 && k.textContent.trim()).map(k => k.textContent.trim()) } }, iso)
  await sleep(200)
  await shot(S, `${label}-calendar`)
  const o = await B.openInput(S, iid)
  await shot(S, `${label}-window`)
  await P.locator('#inpEditCancel').click().catch(() => {}); await sleep(300)
  await P.evaluate(i => document.querySelector(`[data-iid="${i}"]`)?.scrollIntoView({ block: 'center' }), iid); await sleep(200)
  await shot(S, `${label}-list`)
  return { cal, row: o?.row, win: o?.win }
}

for (const size of ['desktop', 'wide']) {
  if (ONLY.length && !ONLY.includes(size)) continue
  // eslint-disable-next-line react-doctor/async-await-in-loop -- one world after another
  try { await desktop(size) } catch (e) { L.check(null, `B1-${size}-crash`, false, String(e.stack || e).slice(0, 700)) }
}
L.summary()
