// n232 d-s6 v1 (chat 232, walker D, 2 Dec 26) - U26, U27, U28, U29 on the desktop (1536 at 1.25).
// node scripts/handpass/n232/d/d-s6.mjs   [ONLY=U26,...]  (from raptor-port/)
import { sc, P, PE, PB, PV, M, OR, rowInfo, folds, say, sleep, J, row, hit, vis, users, pick, as, barSq, map, compact, rowAt, tapRow, gTap, gOpen, gSet, tick, clearTicks, filterOpen, filterClose, find, clearFind, openRow, closeAll, lineBtn, noteNow, waitNote, archive, restore, postOut, ensure, load } from './d-sc.mjs'
import { stage, STAGES } from './d-world.mjs'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { TMP } from './d-lib.mjs'
say('n232 d-s6 v1')
const fold = async (s, n, open = true) => { const b = vis(s, '#page-admin [data-fold]').filter({ hasText: new RegExp('^[▸▾]\\s*' + n + '\\b') }).first(); if (!(await b.count())) return null; if ((await b.getAttribute('aria-expanded') === 'true') !== open) await hit(s, b, 500); return b.getAttribute('aria-expanded') }
const archSet = async (s, open) => { const v = await s.page.getAttribute('#accArchToggle', 'aria-expanded').catch(() => null); if (v === null) return null; if ((v === 'true') !== open) await hit(s, '#accArchToggle', 400); return s.page.getAttribute('#accArchToggle', 'aria-expanded') }
const gap = (s, sel) => s.page.evaluate(sel => { const a = document.querySelector('#accTop')?.getBoundingClientRect(); const e = [...document.querySelectorAll(sel)].find(n => n.getBoundingClientRect().width > 1); if (!a || !e) return null; return Math.round((e.getBoundingClientRect().top - a.bottom) * 100) / 100 }, sel)
const openNow = async s => { const o = await openRow(s); if (!o) return null; const m = await map(s); const k = m.toks.find(t => t.includes('{open')); return { who: o.name, at: k ? k.split(':')[0] : '?', role: o.inputs.find(i => /accEdRole/.test(i)) || null, name: o.inputs.find(i => /acc(Ed|Give)Name/.test(i)) || null } }
// the worlds these need, made through the app (d-world's presses)
STAGES.four_c = ['four', async s => [await archive(s, 'Condor')]]
STAGES.four_oc = ['four', async s => [await postOut(s, 'Osprey', 'sans', '2027-01-11'), await archive(s, 'Condor')]]
STAGES.u28 = ['world', async s => [await postOut(s, 'Raven', 'overseas', '2027-01-04'), await postOut(s, 'Osprey', 'sans', '2027-01-11'), await archive(s, 'Heron'), await restore(s, 'Heron', '2026-12-14')]]

// ---------------- U26
await sc('U26', 'four', 'ad9', 149, async s => {
  await tick(s, 'seat', 'Pilots'); let c = (await M(s, 'pilots')).c; const p1 = await P(s, 'pilots')
  row('U26.1 Pilots: "Filter · 1"; "People · 5", "Showing 3 of 5 · Clear" (Condor, Kestrel, Osprey); Outgoing · 4 with Harrier, Merlin; Incoming · 1 "Nobody matches."; the block Hunter, Saber',
    /Filter · 1\*/.test(c) && /HEAD:People · 5 \/ SHOWING:Showing 3 of 5 · Clear \/ COLS \/ p\(Condor,Kestrel,Osprey\) \/ G:▾ Outgoing · 4 \/ o\(Harrier<[^>]*>,Merlin<[^>]*>\) \/ G:▾ Incoming · 1 \/ GNOMATCH\(accIncoming\) \/ G:▾ From other squadrons · 3 \/ x\(Hunter\[142\],Saber\[142\]\)/.test(c) ? 'PASS' : 'FAIL', c, [p1])
  await clearTicks(s); await tick(s, 'seat', 'WSOs'); c = (await M(s, 'wsos')).c; const p2 = await P(s, 'wsos')
  row('U26.2 WSOs: People Falcon, Gannet ("Showing 2 of 5"); Outgoing Raven, Shrike; Incoming Heron; the block "· 3" with "Nobody matches." and "▸ View only · 1 person"',
    /SHOWING:Showing 2 of 5 · Clear \/ COLS \/ p\(Falcon,Gannet\) \/ G:▾ Outgoing · 4 \/ o\(Raven<[^>]*>,Shrike<[^>]*>\) \/ G:▾ Incoming · 1 \/ i\(Heron<[^>]*>\) \/ G:▾ From other squadrons · 3 \/ GNOMATCH\(accOthers\) \/ VO:▸ View only · 1 person/.test(c) ? 'PASS' : 'FAIL', c, [p2])
  await clearTicks(s); await tick(s, 'seat', 'Personnel'); await fold(s, 142, true); c = (await M(s, 'personnel')).c; const p3 = await P(s, 'personnel')
  row('U26.3 Personnel alone: People "Showing 0 of 5" and its "Nobody matches."; Outgoing · 4, Incoming · 1, the block · 3 each with its own "Nobody matches."; "▾ 142" -> Cotter, Ratchet, Widget',
    /SHOWING:Showing 0 of 5 · Clear \/ COLS \/ NOMATCH\(in-list\) \/ G:▾ Outgoing · 4 \/ GNOMATCH\(accOutgoing\) \/ G:▾ Incoming · 1 \/ GNOMATCH\(accIncoming\) \/ G:▾ From other squadrons · 3 \/ GNOMATCH\(accOthers\)/.test(c) && /f142\(Cotter,Ratchet,Widget\)/.test(c) ? 'PASS' : 'FAIL', c, [p3])
  await fold(s, 142, false)
  await gTap(s, 'out'); c = (await M(s, 'out folded emptied')).c; const p4 = await PB(s, 'outgoing-folded-emptied', '#accOutHead', '#accIncoming')
  const ok4 = /G:▸ Outgoing · 4 \/ G:▾ Incoming/.test(c)
  await gTap(s, 'out'); const c4b = (await M(s, 'out unfolded')).c
  row('U26.4 "▾ Outgoing · 4" folded while emptied -> "▸ Outgoing · 4", its line hidden; unfold -> back', ok4 && /G:▾ Outgoing · 4 \/ GNOMATCH\(accOutgoing\)/.test(c4b) ? 'PASS' : 'FAIL', { c, c4b }, [p4])
  await clearTicks(s); await tick(s, 'role', 'member'); c = (await M(s, 'member')).c; const p5 = await P(s, 'member')
  row('U26.5 SHOW HIM: Role Member -> People Osprey only; Outgoing and Incoming "Nobody matches."; the block: no named row, "▸ View only · 1 person" under the heading, no "Nobody matches."', 'SHOW HIM', { c, asExpected: /p\(Osprey\) \/ G:▾ Outgoing · 4 \/ GNOMATCH\(accOutgoing\) \/ G:▾ Incoming · 1 \/ GNOMATCH\(accIncoming\) \/ G:▾ From other squadrons · 3 \/ VO:▸ View only · 1 person/.test(c) }, [p5])
  await clearTicks(s); await tick(s, 'seat', 'Pilots'); await find(s, 'heron'); c = (await M(s, 'pilots heron')).c; const p6 = await P(s, 'pilots-heron')
  const ok6 = c === 'TOP[heron|Filter · 1*|add] / NOMATCH'
  await find(s, ''); await filterOpen(s); await hit(s, '#accFilterClear', 400); await filterClose(s)
  const c6b = (await M(s, 'whole')).c
  row('U26.6 Pilots + `heron` -> "Nobody matches." alone, "Filter · 1" lit; clear the search, "Clear all" -> every group whole', ok6 && /HEAD:People · 5 \/ COLS \/ p\(Condor,Falcon,Gannet,Kestrel,Osprey\) \/ G:▾ Outgoing · 4 \/ o\(Harrier/.test(c6b) && /i\(Heron/.test(c6b) ? 'PASS' : 'FAIL', { c, c6b }, [p6])
})

// ---------------- U27
await sc('U27', 'four_c', 'ad9', 149, async s => {
  const undoT0 = await s.page.evaluate(() => { const b = document.querySelector('#undoBtn'); return b ? (b.title || b.getAttribute('aria-label') || '') + (b.disabled ? ':off' : ':on') : null })
  await gSet(s, 'out', false); await gSet(s, 'in', false); await gSet(s, 'other', false); await archSet(s, false)
  const allFolded = (await M(s, 'all folded')).c
  await find(s, 'rav'); let c = (await M(s, 'rav')).c; const g1 = await gap(s, '#accOutHead'); const p1 = await P(s, 'rav')
  await find(s, ''); let c1b = (await M(s, 'cleared')).c
  row('U27.1 all folded by hand; `rav` -> only "▾ Outgoing · 4" open on Raven, first under the top row at 18px; clear -> all folded again', /^TOP\[rav\|Filter\|add\] \/ G:▾ Outgoing · 4 \/ o\(Raven<[^>]*>\)$/.test(c) && g1 === 18 && c1b === allFolded ? 'PASS' : 'FAIL', { c, gap: g1, c1b, allFolded }, [p1])
  const r2 = {}
  for (const [q, re] of [['heron', /^TOP\[heron\|Filter\|add\] \/ G:▾ Incoming · 1 \/ i\(Heron<[^>]*>\)$/], ['hun', /^TOP\[hun\|Filter\|add\] \/ G:▾ From other squadrons · 3 \/ x\(Hunter\[142\]\)$/], ['condor', /^TOP\[condor\|Filter\|add\] \/ ARCH:▾ Archived · 1 \/ COLS \/ a\(Condor\)$/]]) {
    await find(s, q); const cc = (await M(s, q)).c; await P(s, q); await find(s, ''); const back = (await M(s, 'cleared')).c
    r2[q] = { ok: re.test(cc) && back === allFolded, cc }
  }
  row('U27.2 `heron` -> Incoming on Heron; `hun` -> the block on Hunter; `condor` -> "▾ Archived · 1" on Condor; each clear -> folded again', Object.values(r2).every(x => x.ok) ? 'PASS' : 'FAIL', r2, ['U27-2-heron.png', 'U27-3-hun.png', 'U27-4-condor.png'])
  await find(s, 'rav'); await gTap(s, 'out'); c = (await M(s, 'rav folded')).c; const p3 = await P(s, 'rav-folded-during')
  await s.page.locator('#accFind').click(); await s.page.keyboard.press('End'); await s.page.keyboard.type('e'); await sleep(500)
  const c3b = (await M(s, 'rave')).c; const p3b = await P(s, 'rave')
  await find(s, ''); const c3c = (await M(s, 'cleared')).c
  row('U27.3 `rav`; Outgoing folded during it -> the heading alone, count kept; clear -> folded', c === 'TOP[rav|Filter|add] / G:▸ Outgoing · 4' && c3c === allFolded ? 'PASS' : 'FAIL', { c, c3c }, [p3])
  row('U27.3 RECORD `rav` -> `rave` after his fold: does Outgoing open again?', 'RECORD', c3b, [p3b])
  await gSet(s, 'out', true); await gSet(s, 'in', true); await gSet(s, 'other', true); await archSet(s, true)
  const allOpen = (await M(s, 'all open')).c
  await find(s, 'zzqq'); c = (await M(s, 'zzqq')).c; await find(s, ''); const c4 = (await M(s, 'cleared')).c
  row('U27.4 all open; `zzqq` -> none drawn, "Nobody matches."; clear -> all open', c === 'TOP[zzqq|Filter|add] / NOMATCH' && c4 === allOpen ? 'PASS' : 'FAIL', { c, c4 })
  await gSet(s, 'in', false); const mixed = (await M(s, 'mixed')).c
  await find(s, 'osprey'); c = (await M(s, 'osprey')).c; await find(s, ''); const c5 = (await M(s, 'cleared')).c
  row('U27.5 `osprey` -> none of the groups drawn; clear -> each as he left it', c === 'TOP[osprey|Filter|add] / HEAD:People · 4 / COLS / p(Osprey)' && c5 === mixed ? 'PASS' : 'FAIL', { c, c5, mixed })
  const undoT1 = await s.page.evaluate(() => { const b = document.querySelector('#undoBtn'); return b ? (b.title || b.getAttribute('aria-label') || '') + (b.disabled ? ':off' : ':on') : null })
  row('U27.6 no fold press or search saves anything (the Undo button\'s offer unchanged; no note)', undoT0 === undoT1 ? 'PASS' : 'FAIL', { undoT0, undoT1 })
})

// ---------------- U28
await sc('U28', 'u28', 'ad9', 149, async s => {
  const q = async str => { await find(s, str); return (await M(s, str)).c }
  let c = (await M(s, 'u28 page')).c; await P(s, 'u28-page')
  const r1 = { rav: await q('rav'), us9: await q('us9'), heron: await q('heron') }
  const p1 = await P(s, 'heron')
  row('U28.1 `rav` -> Raven under Outgoing only, no People heading; `us9` -> Osprey under Outgoing only; `heron` -> Incoming only',
    /^TOP\[rav\|Filter\|add\] \/ G:▾ Outgoing · 2 \/ o\(Raven<[^>]*>\)$/.test(r1.rav) && /^TOP\[us9\|Filter\|add\] \/ G:▾ Outgoing · 2 \/ o\(Osprey<[^>]*>\)$/.test(r1.us9) && /^TOP\[heron\|Filter\|add\] \/ G:▾ Incoming · 1 \/ i\(Heron<[^>]*>\)$/.test(r1.heron) ? 'PASS' : 'FAIL', { page: c, ...r1 }, [p1])
  c = await q('er'); const p2 = await P(s, 'er')
  row('U28.2 `er` -> "People · 7" with Harrier and Merlin; Outgoing not drawn; "▾ Incoming · 1" with Heron; the block and 142 as U13.4', /HEAD:People · 7 \/ COLS \/ p\(Harrier,Merlin\) \/ G:▾ Incoming · 1 \/ i\(Heron<[^>]*>\) \/ G:▾ From other squadrons · 3 \/ x\(Hunter\[142\],Saber\[142\]\) \/ VO:▾ View only · 1 person \/ v\(Ranger\[142\]\) \/ RULE \/ FOLD:▾ 142 · 61 people/.test(c) && !/Outgoing/.test(c) ? 'PASS' : 'FAIL', c, [p2])
  await find(s, '')
  await tapRow(s, 'Osprey', 'o'); await s.page.selectOption('#accEdRole', { label: 'Admin' }); await sleep(300)
  const o0 = await openNow(s)
  c = await q('rav'); const heldA = await openNow(s); const p3 = await P(s, 'rav-osprey-held')
  await clearFind(s); const o1 = await openNow(s)
  await find(s, 'rav'); c = await q('us9'); const o2 = await openNow(s); const p3b = await P(s, 'us9-osprey-open')
  row('U28.3 Osprey open under Outgoing, Role changed; `rav` -> only Raven, Osprey\'s row held; clear -> open, change kept; held then `us9` -> open under Outgoing, change kept',
    !heldA && o1?.who === 'Osprey' && o1.at === 'o' && /admin/.test(o1.role) && o2?.who === 'Osprey' && o2.at === 'o' && /admin/.test(o2.role) ? 'PASS' : 'FAIL', { o0, heldA, o1, o2 }, [p3, p3b])
  await find(s, ''); await hit(s, '#accEdCancel', 300)
  await as(s, 'ad'); await users(s)
  c = await q('rav'); const ri = await rowInfo(s, (await rowAt(s, 'Raven', 149))?.sel || '#x'); const p4 = await P(s, '142-rav')
  const c2 = await q('heron'); const hi = await rowInfo(s, (await rowAt(s, 'Heron', 149))?.sel || '#x'); const p4b = await P(s, '142-heron')
  row('U28.4 Saber on 142: `rav`, `heron` -> their short rows under "▾ 149 · 10 people" only, no tag, no sign-in, no Outgoing or Incoming on 142',
    /^TOP\[rav\|Filter\|add\] \/ FOLD:▾ 149 · 10 people \/ f149\(Raven\)$/.test(c) && /^TOP\[heron\|Filter\|add\] \/ FOLD:▾ 149 · 10 people \/ f149\(Heron\)$/.test(c2) && ri && !ri.tag && hi && !hi.tag && !/@|mail|sign-in/.test(ri.text + hi.text) ? 'PASS' : 'FAIL', { c, c2, ri, hi }, [p4, p4b])
})

// ---------------- U29
await sc('U29', 'four_oc', 'ad9', 149, async s => {
  let c = (await M(s, 'u29 page')).c
  await tapRow(s, 'Osprey', 'o'); await s.page.selectOption('#accEdRole', { label: 'Admin' }); await sleep(300)
  await gTap(s, 'out'); const n1 = await noteNow(s); const o1 = await openNow(s); await gTap(s, 'out')
  await tapRow(s, 'Osprey', 'o'); const r1 = await openNow(s); await hit(s, '#accEdCancel', 300)
  row('U29.1 Osprey under Outgoing, Role changed; fold Outgoing -> closes as Cancel, no note; re-open -> unchanged', !o1 && !n1 && /main/.test(r1?.role) ? 'PASS' : 'FAIL', { o1, n1, reopened: r1 }, [await P(s, 'after-fold-out')])
  await tapRow(s, 'Heron', 'i')
  const hasName = await vis(s, '#accGiveName').count()
  if (hasName) await s.page.fill('#accGiveName', 'wkheron@mail')
  const typedOpen = await openNow(s); const p2a = await PE(s, 'heron-typed', (await rowAt(s, 'Heron', 'i')).sel)
  await gTap(s, 'in'); const n2 = await noteNow(s); const o2 = await openNow(s); await gTap(s, 'in')
  await tapRow(s, 'Heron', 'i'); const r2 = await openNow(s); await hit(s, '#accEdCancel', 300)
  row('U29.2 Heron under Incoming, Give sign-in typed; fold Incoming -> closes as Cancel, no note; re-open -> nothing kept', hasName && /wkheron/.test(typedOpen?.name) && !o2 && !n2 && !/wkheron/.test(r2?.name || '') ? 'PASS' : 'FAIL', { hasName, typedOpen, o2, n2, reopened: r2 }, [p2a])
  await archSet(s, true); await tapRow(s, 'Condor', 'a')
  await s.page.fill('#accArCs', 'Walkrename'); await sleep(200)
  await archSet(s, false); await archSet(s, true)
  const back = await s.page.evaluate(() => document.querySelector('#accArCs')?.value ?? null)
  const p3 = await PE(s, 'archived-typing-back', '#accArchived')
  row('U29.3 in "▸ Archived", Walkrename typed in Condor\'s callsign box; fold Archived, re-open -> his typing returns (its own rule)', back === 'Walkrename' ? 'PASS' : 'FAIL', { back }, [p3])
  if (await vis(s, '#accArCancel').count()) await hit(s, '#accArCancel', 300)
})
await closeAll()
