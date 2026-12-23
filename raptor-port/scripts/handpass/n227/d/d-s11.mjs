// d-s11 v1 (chat 227, walker D) - S11: the bell tap arriving from another squadron in view, another Admin card, another
// page (Hunter: 142's admin holding Plan of 149). World o.json (d-stage's presses: Osprey posted out SANS today -> the
// line "Osprey 149 · Posted out · now SANS" on Hunter's bell). Osprey reads Pilot · CAT A · Member on 149's page, so
// WSOs is the tick that hides him and Pilots the tick that keeps him.
// node scripts/handpass/n227/d/d-s11.mjs [ONLY=s11a,s11b]   (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, signOut, as, users, adminCat, go, pick, hit, vis, sleep, say, J, map, compact, rowsIn, has, find, clearFind,
  filterOpen, filterClose, tick, clearTicks, ticks, rowTap, lineBtn, waitNote, shot, pShot, barSq, curPage, row, want, TMP,
  FB, ringed, bellOpen, bellClose, bellLines, bellTap, six, sixStr } from './d-lib.mjs'
say('d-s11 v1')
const W = f => JSON.parse(readFileSync(resolve(TMP, f), 'utf8'))
const O = /Osprey.*Posted out · now SANS/
const clean = x => x.find === '' && x.fb === 'Filter' && x.ticks && x.ticks.length === 0 && !x.showing
const ringOk = (x, name, where = 'people') => x.ring.length === 1 && x.ring[0].name === name && x.ring[0].where.startsWith(where) && x.ring[0].onScreen && x.ring[0].hitSelf

if (want('s11a')) {
  const s = await mk({ state: W('o.json') })
  try {
    await signIn(s, 'hunter'); await users(s)
    say('  Hunter bell', J(await bellLines(s)))
    /* 1: on 142's page with Personnel ticked, the 149 line about Osprey */
    const b0 = await barSq(s)
    await tick(s, 'seat', 'Personnel'); const before1 = await six(s)
    const p1a = await pShot(s, 'S11-1a-142-personnel', { maxH: 500, from: 'bar' })
    const t1 = await bellTap(s, O)
    const p1b = await shot(s, 'S11-1b-landed')
    const x1 = await six(s); const bar1 = await barSq(s)
    row('S11.1 from 142\'s page with Personnel ticked, the 149 line about Osprey', b0 === '142' && bar1 === '149' && clean(x1) && ringOk(x1, 'Osprey') && /People · \d+/.test(x1.head) ? 'PASS' : 'FAIL',
      `bar ${b0} -> ${bar1}; before: ${sixStr(before1)}; line "${t1}"; after: ${sixStr(x1)}`, [p1a, p1b])
    /* 3: the same with a tick that keeps Osprey (Pilots) */
    await pick(s, 142); await users(s); await clearTicks(s); await tick(s, 'seat', 'Pilots')
    const before3 = await six(s)
    const t3 = await bellTap(s, O)
    const p3 = await shot(s, 'S11-3-landed-pilots-kept')
    const x3 = await six(s); const bar3 = await barSq(s)
    row('S11.3 from 142 with Pilots (keeps him): the tick stays across the move to 149', bar3 === '149' && x3.find === '' && x3.fb === 'Filter · 1*' && J(x3.ticks) === J(['seat:Pilots']) && /^SHOWING:Showing/.test(x3.showing || '') && ringOk(x3, 'Osprey') ? 'PASS' : 'FAIL',
      `before (142): ${sixStr(before3)}; line "${t3}"; after: bar ${bar3}; ${sixStr(x3)}`, p3)
    /* 4: a hiding tick on Users, then Admin's Data card, the line from there */
    await clearTicks(s); await tick(s, 'seat', 'WSOs')
    const hidden4 = !rowsIn(await map(s), 'p').includes('Osprey')
    const onData = await adminCat(s, 'Data'); const p4a = await shot(s, 'S11-4a-data-card')
    const t4 = await bellTap(s, O)
    const p4b = await shot(s, 'S11-4b-landed-from-data')
    const x4 = await six(s)
    row('S11.4 a hiding tick (WSOs) set on Users, then Admin\'s Data card: the line from there', hidden4 && onData && (await curPage(s)) === 'admin' && clean(x4) && ringOk(x4, 'Osprey') ? 'PASS' : 'FAIL',
      `Osprey hidden by WSOs ${hidden4}; Data card opened ${onData}; line "${t4}"; after: ${sixStr(x4)}`, [p4a, p4b])
    /* 5 control: a tick, leaving Admin for the schedule and back, no bell */
    await sleep(6500)
    await tick(s, 'seat', 'WSOs'); const c0 = await FB(s)
    await go(s, 'editsched'); await sleep(800); await go(s, 'admin'); await sleep(500); await users(s)
    const xc = await six(s)
    row('S11.5 control RECORD: does a tick survive leaving Admin (the schedule and back), no bell tapped', 'RECORD', `before leaving ${c0}; back on Users: ${sixStr(xc)}`, await pShot(s, 'S11-5a-control-back', { maxH: 420, from: 'bar' }))
    /* 5: a hiding tick, the schedule page, the line from there */
    if (!(xc.ticks || []).includes('seat:WSOs')) await tick(s, 'seat', 'WSOs')
    const pre5 = await FB(s)
    await go(s, 'editsched'); await sleep(800)
    const t5 = await bellTap(s, O, { wait: 1500 })
    const p5 = await shot(s, 'S11-5b-landed-from-schedule')
    const x5 = await six(s)
    const agree = x5.fb === 'Filter' && x5.ticks && x5.ticks.length === 0 && !x5.showing
    row('S11.5 a hiding tick, then the schedule page: the line from there', (await curPage(s)) === 'admin' && ringOk(x5, 'Osprey') && agree && x5.find === '' ? 'PASS' : 'FAIL',
      `button before leaving ${pre5}; line "${t5}"; page ${await curPage(s)}; after: ${sixStr(x5)}; button, panel and Showing line agree ${agree}`, p5)
    row('S11a errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

if (want('s11b')) {
  /* 2: Line K - Saber gives Kestrel Plan of 142 (on Hunter's bell); Hunter on 149's page with WSOs (hides Kestrel, a Pilot) */
  const s = await mk({ state: W('o.json') })
  try {
    await signIn(s, 'saber'); await pick(s, 149); await users(s)
    await rowTap(s, 'Kestrel', 'p'); await hit(s, lineBtn(142, 'plan'), 300); await hit(s, '#accEdSave', 200); const n0 = await waitNote(s); await sleep(600)
    await as(s, 'hunter'); const hb = (await bellLines(s)).filter(l => /Kestrel/.test(l.t))
    await pick(s, 149); await users(s)
    const kRow = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="acc-groups"] .acc-row[data-person]')].map(r => r.textContent.replace(/\s+/g, ' ').trim()).find(t => t.startsWith('Kestrel')) || null)
    await tick(s, 'seat', 'WSOs'); const before = await six(s)
    const p2a = await pShot(s, 'S11-2a-149-wsos', { maxH: 500, from: 'bar' })
    const t2 = await bellTap(s, /Kestrel.*Given Plan of 142/)
    const p2b = await shot(s, 'S11-2b-landed-142')
    const x2 = await six(s); const bar2 = await barSq(s)
    row('S11.2 Line K from 149\'s page with WSOs ticked: 142\'s page, ticks gone, Kestrel ringed on People', hb.length && bar2 === '142' && clean(x2) && ringOk(x2, 'Kestrel') ? 'PASS' : (hb.length ? 'FAIL' : 'NOT WALKED'),
      `Saber gave Kestrel Plan of 142 ("${n0}"); Hunter's Kestrel lines ${J(hb.map(l => l.t))}; Kestrel's row on 149: ${kRow}; before: ${sixStr(before)}; line "${t2}"; after: bar ${bar2}; ${sixStr(x2)}`, [p2a, p2b])
    row('S11b errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}
await closeAll()
