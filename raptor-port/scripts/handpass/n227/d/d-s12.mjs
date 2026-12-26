// d-s12 v1 (chat 227, walker D) - S12 (with Astra's A6 folded): a second tap, his own tick put back inside the ring's six
// seconds, leaving and coming back inside them, a double tap, and Undo. Kestrel on 149, world o.json (Line O: Osprey,
// Pilot · CAT A · Member - WSOs hides him). Step 6's world: world.json, Kestrel himself posts Osprey out (so the top
// bar's Undo would hold it if it takes postings).
// node scripts/handpass/n227/d/d-s12.mjs [ONLY=s12a,s12b,s12c,s12u]   (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, signOut, as, users, adminCat, go, pick, hit, vis, sleep, say, J, map, compact, rowsIn, has, find,
  filterOpen, filterClose, tick, clearTicks, ticks, rowTap, waitNote, shot, pShot, barSq, curPage, row, want, TMP,
  FB, ringed, bellOpen, bellClose, bellLines, bellTap, six, sixStr } from './d-lib.mjs'
import { postOut } from './d-stage.mjs'
say('d-s12 v1')
const W = f => JSON.parse(readFileSync(resolve(TMP, f), 'utf8'))
const O = /Osprey.*Posted out · now SANS/
const undoState = s => s.page.evaluate(() => ['#undoBtn', '#redoBtn'].map(id => { const b = document.querySelector(id); return b ? `${id} ${b.disabled ? 'greyed' : 'live'} "${b.title || b.getAttribute('aria-label') || ''}"` : id + ' none' }))
/* a quick read, no panel opened: what a person sees at once */
const quick = async s => { const m = await map(s); return { fb: await FB(s), osprey: rowsIn(m, 'p').includes('Osprey'), ring: (await ringed(s)).map(r => r.name), find: m.find, showing: m.toks.find(k => k.startsWith('SHOWING:')) || null, t: Date.now() } }

if (want('s12a')) {
  const s = await mk({ state: W('o.json') })
  try {
    await signIn(s, 'kestrel'); await users(s)
    const u0 = await undoState(s)
    /* 1 */
    await tick(s, 'seat', 'WSOs'); const h0 = !rowsIn(await map(s), 'p').includes('Osprey')
    const t1 = await bellTap(s, O); const T0 = Date.now() - 1200
    const p1 = await shot(s, 'S12-1-landed')
    const q1 = await quick(s); const u1 = await undoState(s)
    row('S12.1 a hiding tick, the tap: ticks gone, ringed; Undo and Redo as before (A6)', h0 && q1.fb === 'Filter' && q1.osprey && J(q1.ring) === J(['Osprey']) && J(u0) === J(u1) ? 'PASS' : 'FAIL',
      `WSOs hid Osprey ${h0}; line "${t1}"; after ${J(q1)}; Undo/Redo before ${J(u0)} after ${J(u1)}`, p1)
    /* 2: inside the six seconds, WSOs ticked again by hand; read it at intervals to past the ring's end */
    await tick(s, 'seat', 'WSOs'); const at2 = Date.now() - T0
    const reads = []
    for (let i = 0; i < 7; i++) { const q = await quick(s); reads.push({ ms: q.t - T0, fb: q.fb, osprey: q.osprey, ring: q.ring }); await sleep(900) }
    const p2 = await pShot(s, 'S12-2-tick-put-back', { maxH: 520, from: 'bar' })
    const ok2 = reads.every(r => r.fb === 'Filter · 1*' && !r.osprey && r.ring.length === 0)
    row('S12.2 WSOs ticked again inside the six seconds: Osprey hides at once and stays hidden; no ring floats', ok2 ? 'PASS' : 'FAIL', `ticked at ${at2}ms after the tap; reads ${J(reads)}`, p2)
    /* 4: past six seconds, the same line a second time */
    await sleep(1000)
    const t4 = await bellTap(s, O)
    const p4 = await shot(s, 'S12-4-second-tap')
    const x4 = await six(s)
    row('S12.4 the same line a second time (A6: the now-read line)', x4.fb === 'Filter' && x4.ticks.length === 0 && x4.ring.length === 1 && x4.ring[0].name === 'Osprey' && x4.ring[0].onScreen ? 'PASS' : 'FAIL', `line "${t4}"; ${sixStr(x4)}`, p4)
    /* and the ring's own six seconds after the second tap */
    await sleep(6500); const r4b = await ringed(s)
    row('S12.4b the second ring goes after its six seconds; the page as left', r4b.length === 0 && (await FB(s)) === 'Filter' ? 'PASS' : 'FAIL', `ring after 6.5s ${J(r4b)}; ${await FB(s)}`)
    /* A6: after a landing, a new tick works normally */
    await tick(s, 'seat', 'Pilots'); const q6 = await quick(s)
    row('S12 A6 after the landings a new tick (Pilots) works normally', q6.fb === 'Filter · 1*' && /^SHOWING:Showing/.test(q6.showing || '') && q6.osprey ? 'PASS' : 'FAIL', J(q6), await pShot(s, 'S12-A6-pilots-after', { maxH: 420, from: 'bar' }))
    const u6 = await undoState(s)
    row('S12 A6 Undo after the landings and ticks: nothing added', J(u6) === J(u0) ? 'PASS' : 'FAIL', `${J(u0)} -> ${J(u6)}`)
    row('S12a errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

if (want('s12b')) {
  /* 3: inside the six seconds, his tick put back, then another Admin card and back, then another page and back */
  const s = await mk({ state: W('o.json') })
  try {
    await signIn(s, 'kestrel'); await users(s)
    await tick(s, 'seat', 'WSOs')
    const t = await bellTap(s, O); const T0 = Date.now() - 1200
    await tick(s, 'seat', 'WSOs'); const qa = await quick(s)
    await adminCat(s, 'Data'); await adminCat(s, 'Users'); const qb = await quick(s); const pb = await pShot(s, 'S12-3a-back-from-data', { maxH: 520, from: 'bar' })
    const tb = Date.now() - T0
    row('S12.3a inside the six seconds: his tick put back, Admin\'s Data card and back to Users', qb.fb === 'Filter · 1*' && !qb.osprey && qb.ring.length === 0 ? 'PASS' : 'FAIL', `line "${t}"; after his tick ${J(qa)}; back from Data at ${tb}ms: ${J(qb)}`, pb)
    await go(s, 'editsched'); await sleep(500); await go(s, 'admin'); await users(s); const qc = await quick(s); const tc = Date.now() - T0
    const pc = await pShot(s, 'S12-3b-back-from-schedule', { maxH: 520, from: 'bar' })
    const ran2 = qc.ring.includes('Osprey')
    row('S12.3b then the schedule page and back (inside or about the six seconds): RECORD the ticks; no landing run again', ran2 ? 'FAIL' : 'RECORD', `back at ${tc}ms: ${J(qc)} - Osprey ringed with no tap: ${ran2} (the control in S11.5: leaving Admin for the schedule lets every tick go with no bell at all)`, pc)
    row('S12b errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

if (want('s12c')) {
  /* 5: two quick clicks on the line - a watcher in the page counts every showing of "Nobody matches." and of rings */
  const s = await mk({ state: W('o.json') })
  try {
    await signIn(s, 'kestrel'); await users(s)
    await tick(s, 'seat', 'WSOs')
    await s.page.evaluate(() => {
      window.__w = { nomatch: 0, rings: [] }
      const look = () => { const n = document.querySelector('#accNoMatch'); if (n && n.getBoundingClientRect().height > 1) window.__w.nomatch++; const r = [...document.querySelectorAll('#page-admin .acc-row.acc-ring')].filter(e => e.getBoundingClientRect().height > 1).length; if (r > 1) window.__w.rings.push(r) }
      window.__mo = new MutationObserver(look); window.__mo.observe(document.body, { subtree: true, childList: true, attributes: true })
      const tick = () => { look(); if (window.__w) requestAnimationFrame(tick) }; requestAnimationFrame(tick)
    })
    const t = await bellTap(s, O, { dbl: true })
    const p5 = await shot(s, 'S12-5-double-tap')
    const w = await s.page.evaluate(() => { const w = window.__w; window.__mo.disconnect(); window.__w = null; return w })
    const x = await six(s)
    row('S12.5 two quick clicks on the line: one landing, ticks gone, one ringed row, no flicker of "Nobody matches."', w.nomatch === 0 && w.rings.length === 0 && x.fb === 'Filter' && x.ticks.length === 0 && x.ring.length === 1 && x.ring[0].name === 'Osprey' ? 'PASS' : 'FAIL',
      `line "${t}"; watcher: "Nobody matches." frames ${w.nomatch}, frames with more than one ring ${J(w.rings)}; ${sixStr(x)}`, p5)
    const bl = await bellLines(s)
    row('S12.5b the bell after: the list still open or shut, the line kept', 'RECORD', `bell lines ${J(bl.map(l => l.t))}`)
    row('S12c errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

if (want('s12u')) {
  /* 6: Kestrel himself posts Osprey out (world.json) - is his top bar's Undo live, and what does a landing do to it */
  const s = await mk({ state: W('world.json') })
  try {
    await signIn(s, 'kestrel')
    const r = await postOut(s, 'Osprey', 'sans')
    await users(s)
    const bl = await bellLines(s)
    const u0 = await undoState(s)
    const has = bl.some(l => O.test(l.t))
    if (!has) {
      row('S12.6 Undo after a landing (Kestrel posted Osprey out himself)', 'NOT WALKED', `posting ${J(r)}; Kestrel's bell has no Osprey line when he pressed it himself: ${J(bl.map(l => l.t))}; Undo ${J(u0)}`, await shotEl0(s))
    } else {
      await tick(s, 'seat', 'WSOs')
      await bellTap(s, O); const x = await six(s); const u1 = await undoState(s)
      const p = await shot(s, 'S12-6-undo-state')
      let after = null
      if (/undoBtn live/.test(u1[0])) { await hit(s, '#undoBtn', 1200); after = { note: await waitNote(s), x: sixStr(await six(s)), bell: (await bellLines(s)).map(l => l.t) } }
      row('S12.6 RECORD Undo after a landing that cleared the ticks', 'RECORD', `posting ${J(r)}; Undo before the tap ${J(u0)}, after ${J(u1)}; landing ${sixStr(x)}; pressed Undo: ${J(after)}`, p)
    }
    row('S12u errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}
async function shotEl0(s) { return shot(s, 'S12-6-bell-none') }
await closeAll()
