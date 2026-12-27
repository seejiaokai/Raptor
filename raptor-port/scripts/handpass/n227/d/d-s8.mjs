// d-s8 v1 (chat 227, walker D) - S8 (A3, A4 folded): an open row with typing in it when the tap lets the ticks go; S9: the
// Add form, a Give access form and the Filter panel open; A1 and A9: Mako given Plan of 149 (a man of a third squadron on
// People; his own account's line). Worlds o.json (Line O), ow.json (o + Nova's request), world.json (A1/A9: Saber gives
// Mako Plan of 149 in the run). Osprey: Pilot · CAT A · Member (WSOs hides him); Falcon: WSO · CAT IW (WSOs keeps him).
// node scripts/handpass/n227/d/d-s8.mjs [ONLY=s8,s8c,s9,a1]   (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, signOut, as, users, pick, hit, vis, sleep, say, J, map, compact, rowsIn, find, clearFind, foldTap, rowTap, openRow, lineBtn,
  filterOpen, filterClose, tick, clearTicks, ticks, shot, pShot, row, want, TMP, FB, ringed, bellTap, bellLines, bellOpen, bellClose, six, sixStr, barSq, noteNow, waitNote } from './d-lib.mjs'
import { vals, ADDIDS } from './d-ops.mjs'
say('d-s8 v1')
const W = f => JSON.parse(readFileSync(resolve(TMP, f), 'utf8'))
const C = m => compact(m)
const O = /Osprey.*Posted out · now SANS/
async function land(s, re, name) { const t = await bellTap(s, re); const n = await noteNow(s); const p = await shot(s, name); const x = await six(s); return { t, n, p, x } }
const fresh = async (f, who = 'kestrel') => { const s = await mk({ state: W(f) }); await signIn(s, who); await users(s); return s }
const nameBox = s => s.page.evaluate(() => { const e = [...document.querySelectorAll('#accEdName')].find(n => n.getBoundingClientRect().width > 1); return e ? e.value : null })
const saveCancel = s => s.page.evaluate(() => ['#accEdSave', '#accEdCancel'].map(id => { const b = document.querySelector(id); if (!b) return id + ' none'; const r = b.getBoundingClientRect(); return `${id} ${r.top >= 0 && r.bottom <= innerHeight ? 'on screen' : 'off screen'} ${b.disabled ? 'off' : 'on'}` }))

if (want('s8')) {
  const s = await fresh('o.json')
  try {
    /* 1: Osprey's row open, a changed sign-in typed (unsaved), WSOs ticked (his row out of sight) */
    await rowTap(s, 'Osprey', 'p'); const n0 = await nameBox(s)
    await vis(s, '#accEdName').first().fill('walk8@mail'); await tick(s, 'seat', 'WSOs')
    const gone = !(await vis(s, '#accEdName').count())
    const l1 = await land(s, O, 'S8-1-landed-own-row')
    const o1 = await openRow(s); const v1 = await nameBox(s); const sc1 = await saveCancel(s)
    row('S8.1 his own row open with "walk8@mail" typed, WSOs hiding it: ticks gone, the row back in view STILL OPEN, the typing as typed, ringed, no note', gone && l1.x.fb === 'Filter' && l1.x.ticks.length === 0 && o1?.name === 'Osprey' && v1 === 'walk8@mail' && l1.x.ring.length === 1 && l1.x.ring[0].name === 'Osprey' && l1.x.ring[0].onScreen && !l1.n ? 'PASS' : 'FAIL',
      `sign-in was "${n0}"; row out of sight under WSOs ${gone}; after: ${sixStr(l1.x)}; open ${o1?.name}; box "${v1}"; ${J(sc1)}; note "${l1.n}"`, l1.p)
    await sleep(6500)
    /* A3: the same with "zzqq" typed too */
    await tick(s, 'seat', 'WSOs'); await find(s, 'zzqq')
    const l2 = await land(s, O, 'S8-A3-zzqq-too')
    const v2 = await nameBox(s)
    row('S8 A3 again with "zzqq" typed too: search and the hiding tick clear; the same typing survives', l2.x.find === '' && l2.x.ticks.length === 0 && v2 === 'walk8@mail' && l2.x.ring[0]?.name === 'Osprey' && !l2.n ? 'PASS' : 'FAIL', `after: ${sixStr(l2.x)}; box "${v2}"; note "${l2.n}"`, l2.p)
    /* A3: Cancel, reopen: nothing saved by the landing */
    await hit(s, '#accEdCancel', 400); await rowTap(s, 'Osprey', 'p'); const v3 = await nameBox(s)
    row('S8 A3 Cancel, reopen Osprey: his saved sign-in unchanged - the landings saved nothing', v3 === n0 ? 'PASS' : 'FAIL', `reopened box "${v3}" (saved "${n0}")`, await pShot(s, 'S8-A3-reopened', { maxH: 900 }))
    await sleep(6000)
    /* 2: typed again, hidden, the tap, then Save */
    await vis(s, '#accEdName').first().fill('walk8@mail'); await tick(s, 'seat', 'WSOs')
    await land(s, O, 'S8-2a-landed')
    await hit(s, '#accEdSave', 200); const n2 = await waitNote(s); await sleep(600)
    const o2 = await openRow(s); const fb2 = await FB(s)
    const sub = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="acc-groups"] .acc-row[data-person]')].map(r => r.textContent.replace(/\s+/g, ' ').trim()).find(t => t.startsWith('Osprey')))
    row('S8.2 Save: what he typed is saved, once; the row closes as any Save does; the Filter stays unlit', /walk8@mail/.test(sub || '') && !o2 && fb2 === 'Filter' ? 'PASS' : 'FAIL', `note "${n2}"; row now "${sub}"; open row ${J(o2)}; ${fb2}`, await pShot(s, 'S8-2b-saved', { maxH: 900 }))
    row('S8 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

if (want('s8c')) {
  /* 3 (A4 folded): ANOTHER man's row open (Falcon, a WSO), typing in it, WSOs ticked (keeps Falcon, hides Osprey) */
  const s = await fresh('o.json')
  try {
    await rowTap(s, 'Falcon', 'p'); const o0 = await openRow(s)
    /* the first typing box of his open row, whatever its id */
    const ib = vis(s, '#page-admin .acc-edit input[type="text"], #page-admin .acc-edit input:not([type])').first()
    const id = (await ib.getAttribute('id')) || '(no id)'; const was = await ib.inputValue()
    say('  Falcon open row', JSON.stringify(o0))
    await ib.fill('Falconx'); await tick(s, 'seat', 'WSOs')
    const kept = await openRow(s)
    const l = await land(s, O, 'S8-3-other-row-dropped')
    const o1 = await openRow(s)
    row('S8.3 RECORD another man\'s row (Falcon) open with typing, WSOs ticked: the tap lets the ticks go, Osprey ringed; Falcon\'s row closed with no note, his typing dropped', l.x.ticks.length === 0 && l.x.ring[0]?.name === 'Osprey' ? 'RECORD' : 'FAIL',
      `typed in ${id} ("${was}" -> "Falconx"); Falcon's row still open under WSOs ${kept?.name === 'Falcon'}; after: ${sixStr(l.x)}; open row ${J(o1 && { name: o1.name, inputs: o1.inputs })}; note "${l.n}"`, l.p)
    await sleep(6500)
    await rowTap(s, 'Falcon', 'p'); const o2 = await openRow(s); const rg = await ringed(s)
    row('S8 A4 reopen Falcon: his typing does not come back; no stale ring on him', o2 && !o2.inputs.some(i => /Falconx/.test(i)) && !rg.some(r => r.name === 'Falcon') ? 'PASS' : 'FAIL', `reopened ${J(o2?.inputs)}; rings ${J(rg)}`, await pShot(s, 'S8-A4-falcon-reopened', { maxH: 900 }))
    row('S8c errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

if (want('s9')) {
  const s = await fresh('ow.json')
  try {
    /* 1: the Add form open with "Walkadd" / "WA" typed; WSOs ticked */
    await hit(s, '#accAddOpen', 500); await vis(s, '#accAddCs').first().fill('Walkadd'); await vis(s, '#accAddIni').first().fill('WA')
    await tick(s, 'seat', 'WSOs'); const v0 = await vals(s, ADDIDS); const m0 = await map(s)
    const l1 = await land(s, O, 'S9-1-add-form-kept')
    const v1 = await vals(s, ADDIDS); const m1 = await map(s)
    row('S9.1 the Add form open with "Walkadd" / "WA", WSOs ticked: ticks gone, Osprey ringed; the form still open as typed; Waiting and Nova\'s request untouched', l1.x.ticks.length === 0 && l1.x.ring[0]?.name === 'Osprey' && l1.x.ring[0].onScreen && J(v1) === J(v0) && /ADDFORM/.test(C(m1)) && /WAITING \/ REQ:nova@mail \//.test(C(m1)) ? 'PASS' : 'FAIL',
      `form before ${J(v0)}; after ${J(v1)}; page before ${C(m0)} || after ${C(m1)}; ${sixStr(l1.x)}`, l1.p)
    await hit(s, '#accAddCancel', 400); await sleep(6000)
    /* 2: Give access open on Nova's request, nothing picked; WSOs ticked */
    await hit(s, '#admWaiting [data-approve]', 600); await tick(s, 'seat', 'WSOs'); const m2a = await map(s)
    const l2 = await land(s, O, 'S9-2-give-access')
    const m2 = await map(s)
    row('S9.2 Give access open on Nova\'s request, WSOs ticked: ticks gone, Osprey ringed; RECORD whether the Give access form is left open', l2.x.ticks.length === 0 && l2.x.ring[0]?.name === 'Osprey' ? (/REQ:nova@mail\(form\)/.test(C(m2)) ? 'PASS' : 'RECORD') : 'FAIL',
      `before ${C(m2a)} || after ${C(m2)}; ${sixStr(l2.x)}`, l2.p)
    if (await vis(s, '#apvCancel').count()) await hit(s, '#apvCancel', 400)
    await sleep(6000)
    /* 3: the Filter panel itself left open with WSOs ticked; the bell and the line */
    await tick(s, 'seat', 'WSOs'); await filterOpen(s); const pOpen = await vis(s, '#accFilterPanel').count(); const p3a = await shot(s, 'S9-3a-panel-open')
    await bellOpen(s); const pAfterBell = await vis(s, '#accFilterPanel').count()
    const t3 = await bellTap(s, O); const p3b = await shot(s, 'S9-3b-landed'); const panelNow = await vis(s, '#accFilterPanel').count()
    const x3 = await six(s)
    row('S9.3 the Filter panel left open with WSOs ticked, the bell and the line: the panel shut; reopened, no box ticked', pOpen && !panelNow && x3.ticks.length === 0 && x3.fb === 'Filter' && x3.ring[0]?.name === 'Osprey' ? 'PASS' : 'FAIL',
      `panel open before ${pOpen}; panel still open with the bell list open ${pAfterBell}; line "${t3}"; panel open after the landing ${panelNow}; ${sixStr(x3)}`, [p3a, p3b])
    row('S9 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

if (want('a1')) {
  const s = await mk({ state: W('world.json') })
  try {
    /* Saber gives Mako (150) Plan of 149 */
    await signIn(s, 'saber'); await pick(s, 150); await users(s)
    await rowTap(s, 'Mako', 'p'); await hit(s, lineBtn(149, 'plan'), 300); await hit(s, '#accEdSave', 200); const n0 = await waitNote(s); await sleep(600)
    /* A9 first: Mako's own line, on 150's page with a search and ticks set */
    await as(s, 'mako'); await users(s)
    const mk0 = await bellLines(s)
    await tick(s, 'seat', 'Pilots'); await find(s, 'Ma'); const b9 = await six(s); const bar0 = await barSq(s)
    const t9 = await bellTap(s, /Given Plan of 149: full access to 149/)
    const listOpen = await vis(s, '[data-testid="bell-list"]').count(); const p9 = await shot(s, 'A9-1-own-line'); await bellClose(s)
    const x9 = await six(s); const bar9 = await barSq(s)
    row('A9 Mako\'s own "Given Plan of 149: full access to 149" line, tapped on 150\'s page with "Ma" and Pilots: opens nothing; the squadron, the search and the tick stay', t9 && bar9 === bar0 && x9.find === 'Ma' && J(x9.ticks) === J(['seat:Pilots']) && x9.ring.length === 0 ? 'PASS' : (t9 ? 'FAIL' : 'NOT WALKED'),
      `Saber gave Mako Plan of 149 ("${n0}"); Mako's bell ${J(mk0.map(l => l.t))}; before: bar ${bar0}; ${sixStr(b9)}; line "${t9}"; bell list left open ${!!listOpen}; after: bar ${bar9}; ${sixStr(x9)}`, p9)
    /* A1: Kestrel ticks Pilots, Mako's CAT, Member; the admin line about Mako */
    await as(s, 'kestrel'); await users(s)
    const mrow = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="acc-groups"] .acc-row[data-person]')].map(r => r.textContent.replace(/\s+/g, ' ').trim()).find(t => t.startsWith('Mako')))
    const cat = (mrow?.match(/CAT (\w+)/) || [])[1]
    await tick(s, 'seat', 'Pilots'); await tick(s, 'cat', cat); await tick(s, 'role', 'member'); const b1 = await six(s)
    const kb = await bellLines(s)
    const l1 = await land(s, /Mako.*Given Plan of 149 · Saber/, 'A1-1-landed')
    row('A1 a man of a third squadron on People: Pilots + CAT ' + cat + ' + Member ("Filter · 3"; Member hides Mako, an admin), the "Given Plan of 149" line: all three ticks go, Mako ringed on People', b1.fb === 'Filter · 3*' && !rowsIn(b1.m, 'p').includes('Mako') && l1.x.fb === 'Filter' && l1.x.ticks.length === 0 && !l1.x.showing && l1.x.ring.length === 1 && l1.x.ring[0].name === 'Mako' && l1.x.ring[0].where === 'people' && l1.x.ring[0].onScreen ? 'PASS' : (l1.t ? 'FAIL' : 'NOT WALKED'),
      `Mako's row on 149 "${mrow}"; Kestrel's Mako lines ${J(kb.filter(l => /Mako/.test(l.t)).map(l => l.t))}; before: ${sixStr(b1)}; line "${l1.t}"; after: ${sixStr(l1.x)}`, l1.p)
    row('A1/A9 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}
await closeAll()
