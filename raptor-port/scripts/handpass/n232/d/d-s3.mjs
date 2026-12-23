// n232 d-s3 v1 (chat 232, walker D, 2 Dec 26) - U10, U11, U12, U13 on the desktop (1536 at 1.25).
// node scripts/handpass/n232/d/d-s3.mjs   [ONLY=U10,...]  (from raptor-port/)
import { sc, P, PE, PB, M, OR, rowInfo, folds, say, sleep, J, row, hit, vis, users, pick, as, barSq, map, compact, rowAt, tapRow, gTap, gOpen, gSet, tick, clearTicks, find, clearFind, openRow, closeAll, lineBtn, noteNow, waitNote, setLines, archive } from './d-sc.mjs'
say('n232 d-s3 v1')
const fold = async (s, n, open = true) => { const b = vis(s, '#page-admin [data-fold]').filter({ hasText: new RegExp('^[▸▾]\\s*' + n + '\\b') }).first(); if (!(await b.count())) return null; if ((await b.getAttribute('aria-expanded') === 'true') !== open) await hit(s, b, 500); return b.getAttribute('aria-expanded') }
const pickLine = (s, v) => hit(s, s.page.locator(lineBtn(149, v)).first(), 300)
/* the open row now: who, where, which line lit */
const openNow = async s => { const o = await openRow(s); if (!o) return null; const m = await map(s); const k = m.toks.find(t => t.includes('{open')); return { who: o.name, at: k ? k.split(':')[0] : '?', on: o.lines?.[0]?.on ?? null } }
/* the saved line of a man: his row opened afresh where it stands, read, Cancel */
const savedOf = async (s, cs, where) => { const p = await tapRow(s, cs, where); if (!p) return 'no row'; const o = await openRow(s); await hit(s, '#accEdCancel', 300); return o?.lines?.[0]?.on ?? (o ? 'none-lit?' : 'not opened') }
/* the gap from the top row's foot to an element's top (CSS px) */
export const gap = (s, sel) => s.page.evaluate(sel => { const a = document.querySelector('#accTop')?.getBoundingClientRect(); const e = [...document.querySelectorAll(sel)].find(n => n.getBoundingClientRect().width > 1); if (!a || !e) return null; return Math.round((e.getBoundingClientRect().top - a.bottom) * 100) / 100 }, sel)

// ---------------- U10
await sc('U10', 'world', 'ad9', 149, async s => {
  await gSet(s, 'view', true)
  await tapRow(s, 'Ranger', 'v'); await pickLine(s, 'none')
  await P(s, 'ranger-none-picked')
  await gTap(s, 'view'); const n1 = await noteNow(s)
  let st = { view: await gOpen(s, 'view'), open: await openNow(s), note: n1 }
  await P(s, 'view-only-folded-over-row')
  await gTap(s, 'view')
  const sv1 = await savedOf(s, 'Ranger', 'v')
  row('U10.1 "View only" folded over Ranger\'s changed row: folds, row closes as Cancel, no note; re-open -> closed, View his', st.view === false && !st.open && !n1 && sv1 === 'view' ? 'PASS' : 'FAIL', { st, saved: sv1 }, [`U10-2-view-only-folded-over-row.png`])
  await tapRow(s, 'Ranger', 'v'); await pickLine(s, 'none')
  await gTap(s, 'other'); const n2 = await noteNow(s)
  await P(s, 'block-folded-over-row')
  await gTap(s, 'other')
  st = { view: await gOpen(s, 'view'), open: await openNow(s), note: n2 }
  const sv2 = await savedOf(s, 'Ranger', 'v')
  await P(s, 'block-unfolded')
  row('U10.2 the block folded over Ranger\'s changed row: unfold -> row closed, nothing saved, no note; "View only" still open', !st.open && !n2 && st.view === true && sv2 === 'view' ? 'PASS' : 'FAIL', { st, saved: sv2 })
  await tapRow(s, 'Ranger', 'v'); await gTap(s, 'view'); const n3 = await noteNow(s)
  row('U10.3 Ranger open, nothing changed; fold "View only" -> closes, no note', !(await openNow(s)) && !n3 ? 'PASS' : 'FAIL', { note: n3 })
  await gSet(s, 'view', false)
  await tapRow(s, 'Hunter', 'x'); await pickLine(s, 'view'); await gTap(s, 'other'); const n4 = await noteNow(s); await gTap(s, 'other')
  const o4 = await openNow(s); const sv4 = await savedOf(s, 'Hunter', 'x')
  row('U10.4 Hunter in the block, View; fold the block -> closed, nothing saved', !o4 && !n4 && sv4 === 'plan' ? 'PASS' : 'FAIL', { o4, n4, saved: sv4 })
  await fold(s, 142, true)
  await tapRow(s, 'Hunter', 142); await pickLine(s, 'view')
  // a different fold pressed first: the open row inside 142 must stay
  await fold(s, 150, true); const keep = await openNow(s); await fold(s, 150, false)
  await fold(s, 142, false); const n5 = await noteNow(s); await fold(s, 142, true)
  const o5 = await openNow(s); const sv5 = await savedOf(s, 'Hunter', 142)
  await fold(s, 142, false)
  row('U10.5 Hunter under "▾ 142", View; "▸ 150" pressed keeps it; fold "▾ 142" -> closed, nothing saved', keep?.who === 'Hunter' && keep.on === 'view' && !o5 && !n5 && sv5 === 'plan' ? 'PASS' : 'FAIL', { keepAfter150: keep, o5, n5, saved: sv5 })
  await gSet(s, 'view', true)
  await tapRow(s, 'Ranger', 'v'); await pickLine(s, 'none')
  await find(s, 'rang')
  const during = (await M(s, 'rang with ranger open')).c
  await gTap(s, 'view')
  const pic = await P(s, 'rang-view-only-folded')
  await find(s, '')
  const after = (await M(s, 'cleared')).c
  const o6 = await openNow(s); const v6 = await gOpen(s, 'view'); const sv6 = await savedOf(s, 'Ranger', 'v').catch(() => 'n/a')
  row('U10.6 `rang` with Ranger open (None); fold "View only" during the search; clear -> "View only" stays folded, row closed, nothing saved', v6 === false && !o6 && (sv6 === 'view' || sv6 === 'no row') ? 'PASS' : 'FAIL', { during, after, v6, o6, saved: sv6 }, [pic])
})

// ---------------- U11
await sc('U11', 'four', 'ad9', 149, async s => {
  const ar = await archive(s, 'Condor')
  await gSet(s, 'view', true); await fold(s, 142, true)
  const one = async () => (await map(s)).toks.filter(t => t.includes('{open')).length
  await tapRow(s, 'Hunter', 'x'); await pickLine(s, 'view')
  await tapRow(s, 'Hunter', 142)
  let a = { open: await openNow(s), count: await one() }
  await P(s, 'hunter-142-after-block')
  await hit(s, '#accEdCancel', 300)
  await tapRow(s, 'Hunter', 142); await pickLine(s, 'view')
  await tapRow(s, 'Hunter', 'x')
  let b = { open: await openNow(s), count: await one() }
  row('U11.1 Hunter changed in the block, then his copy under 142 pressed -> only that one open, Plan; reversed -> the same', a.open?.at === 'f142' && a.open.on === 'plan' && a.count === 1 && b.open?.at === 'x' && b.open.on === 'plan' && b.count === 1 ? 'PASS' : 'FAIL', { a, b, archived: ar.note })
  await hit(s, '#accEdCancel', 300)
  await tapRow(s, 'Ranger', 'v'); await pickLine(s, 'none')
  await tapRow(s, 'Osprey', 'p'); const o2 = await openNow(s)
  await hit(s, '#accEdCancel', 300)
  const sv = await savedOf(s, 'Ranger', 'v')
  row('U11.2 Ranger None (not saved), Osprey pressed -> only Osprey open; Ranger re-opened -> View', o2?.who === 'Osprey' && (await one()) === 0 && sv === 'view' ? 'PASS' : 'FAIL', { o2, sv })
  const seq = []
  for (const [cs, w] of [['Heron', 'i'], ['Raven', 'o'], ['Hunter', 'x'], ['Outlaw', 142]]) { await tapRow(s, cs, w); seq.push({ cs, open: await openNow(s), count: await one() }) }
  await P(s, 'outlaw-open-last')
  row('U11.3 Heron -> Raven -> Hunter -> Outlaw: each closes the one before', seq.every((x, i) => x.count === 1 && x.open?.who === ['Heron', 'Raven', 'Hunter', 'Outlaw'][i]) ? 'PASS' : 'FAIL', seq)
  await hit(s, '#accEdCancel', 300)
  // 4. Archived
  await tapRow(s, 'Hunter', 'x'); await pickLine(s, 'view')
  if ((await s.page.getAttribute('#accArchToggle', 'aria-expanded')) !== 'true') await hit(s, '#accArchToggle', 500)
  const afterArchOpen = await openNow(s)
  await tapRow(s, 'Condor', 'a')
  const r4 = { afterArchFoldOpened: afterArchOpen, afterCondor: await openNow(s), count: await one(), c: (await M(s, 'condor')).c }
  const p4 = await P(s, 'archived-condor-pressed')
  row('U11.4 RECORD: Hunter changed, "▸ Archived" opened, Condor pressed', 'RECORD', r4, [p4])
  const sv4 = await savedOf(s, 'Hunter', 'x')
  row('U11.4 Hunter\'s change not saved after', sv4 === 'plan' ? 'PASS' : 'FAIL', sv4)
  // 6. a row changed, "+ Add a person"
  await tapRow(s, 'Hunter', 'x'); await pickLine(s, 'view')
  await hit(s, '#accAddOpen', 600)
  const n6 = await noteNow(s)
  const r6 = { open: await openNow(s), addForm: await vis(s, '#accAddBlock').count(), note: n6, c: (await M(s, 'add open')).c }
  const p6 = await P(s, 'add-form-with-row-changed')
  row('U11.6 RECORD: Hunter changed, "+ Add a person" opened — what stays open and what it says', 'RECORD', r6, [p6])
  if (await vis(s, '#accAddCancel').count()) await hit(s, '#accAddCancel', 400)
  if (await openRow(s)) await hit(s, '#accEdCancel', 300)
  row('U11.5 Give access beside a changed row', 'NOT WALKED', 'see U11-req below (a request made through the sign-in screen)')
})

// ---------------- U12
await sc('U12', 'world', 'ad9', 149, async s => {
  await find(s, 'rang')
  let c = (await M(s, 'rang')).c
  const g1 = await gap(s, '#accOtherHead')
  const p1 = await P(s, 'rang')
  row('U12.1 `rang`: only the block and "▾ View only · 1 person" with Ranger; no Hunter, Saber, People, 142, rule; heading 18px under the top row',
    c === 'TOP[rang|Filter|add] / G:▾ From other squadrons · 3 / VO:▾ View only · 1 person / v(Ranger[142])' && g1 === 18 ? 'PASS' : 'FAIL', { c, gap: g1 }, [p1])
  await gTap(s, 'view'); c = (await M(s, 'rang view folded')).c
  const p2 = await P(s, 'rang-view-folded')
  await gTap(s, 'view'); const c2 = (await M(s, 'rang view again')).c
  await find(s, ''); const c3 = (await M(s, 'cleared')).c
  row('U12.2 fold "View only" during the search -> heading with only the folded pill; again -> open; clear -> folded as before, "▸ 142" folded',
    c === 'TOP[rang|Filter|add] / G:▾ From other squadrons · 3 / VO:▸ View only · 1 person' && /VO:▾ View only · 1 person \/ v\(Ranger/.test(c2) && /VO:▸ View only · 1 person/.test(c3) && /FOLD:▸ 142/.test(c3) ? 'PASS' : 'FAIL', { c, c2, c3 }, [p2])
  await gSet(s, 'view', true)
  await find(s, 'hun'); c = (await M(s, 'hun')).c
  const p3 = await P(s, 'hun-view-open-by-hand')
  await find(s, ''); const c4 = (await M(s, 'cleared')).c
  row('U12.3 "View only" opened by hand; `hun` -> the block with Hunter, "View only" not drawn; clear -> "View only" open again', c === 'TOP[hun|Filter|add] / G:▾ From other squadrons · 3 / x(Hunter[142])' && /VO:▾ View only/.test(c4) ? 'PASS' : 'FAIL', { c, c4 }, [p3])
  await gSet(s, 'view', false); await gSet(s, 'other', false)
  await find(s, 'rang'); c = (await M(s, 'rang block folded')).c
  const p4 = await P(s, 'rang-block-folded-by-hand')
  await find(s, ''); const c5 = (await M(s, 'cleared')).c
  row('U12.4 the block folded; `rang` -> the block and "View only" open on Ranger; clear -> the block folded again', /G:▾ From other squadrons · 3 \/ VO:▾ View only · 1 person \/ v\(Ranger/.test(c) && /G:▸ From other squadrons · 3/.test(c5) ? 'PASS' : 'FAIL', { c, c5 }, [p4])
  await gSet(s, 'other', true)
  await find(s, 'ger'); c = (await M(s, 'ger')).c
  const p5 = await P(s, 'ger')
  row('U12.5 `ger` -> "View only" open on Ranger; "▾ 142" open on Ledger alone; a rule above the 142 fold', c === 'TOP[ger|Filter|add] / G:▾ From other squadrons · 3 / VO:▾ View only · 1 person / v(Ranger[142]) / RULE / FOLD:▾ 142 · 61 people / f142(Ledger)' ? 'PASS' : 'FAIL', c, [p5])
  await find(s, ''); await gSet(s, 'view', false)
  await find(s, 'rang'); await gTap(s, 'view')
  const before = (await M(s, 'rang folded')).c
  await s.page.locator('#accFind').click(); await s.page.keyboard.press('End'); await s.page.keyboard.type('e', { delay: 30 }); await sleep(500)
  c = (await M(s, 'range')).c
  const p6 = await P(s, 'range-after-fold')
  row('U12.6 RECORD `rang` -> fold "View only" -> `range`: does it open on the new match?', 'RECORD', { before, after: c }, [p6])
  await find(s, '')
})

// ---------------- U13
await sc('U13', 'world', 'ad9', 149, async s => {
  const q = async str => { await find(s, str); return (await M(s, str)).c }
  let c = await q('hun'); const p1 = await P(s, 'hun')
  row('U13.1 `hun` -> the block with Hunter alone; "· 3" kept; no "▸ 142"; no rule; no "Nobody matches."', c === 'TOP[hun|Filter|add] / G:▾ From other squadrons · 3 / x(Hunter[142])' ? 'PASS' : 'FAIL', c, [p1])
  c = await q('sab'); const p2 = await P(s, 'sab')
  row('U13.2 `sab` -> the block with Saber alone', c === 'TOP[sab|Filter|add] / G:▾ From other squadrons · 3 / x(Saber[142])' ? 'PASS' : 'FAIL', c, [p2])
  c = await q('nt'); const p3 = await P(s, 'nt')
  row('U13.3 `nt` -> the block with Hunter; a rule; "▾ 142 · 61 people" open on Saint and Trident only', c === 'TOP[nt|Filter|add] / G:▾ From other squadrons · 3 / x(Hunter[142]) / RULE / FOLD:▾ 142 · 61 people / f142(Saint,Trident)' ? 'PASS' : 'FAIL', c, [p3])
  c = await q('er'); const p4 = await P(s, 'er')
  const m = await map(s)
  const f142 = m.toks.filter(t => t.startsWith('f142:')).map(t => t.slice(5))
  row('U13.4 `er` -> People Harrier, Heron, Merlin; block Hunter, Saber, View only Ranger; 142: 11 rows, none of Hunter, Saber, Ranger',
    /p\(Harrier,Heron,Merlin\)/.test(c) && /x\(Hunter\[142\],Saber\[142\]\) \/ VO:▾ View only · 1 person \/ v\(Ranger\[142\]\)/.test(c) && f142.join(',') === 'Basher,Cinder,Cotter,Cutter,Drifter,Jester,Ledger,Otter,Reaper,Ryder,Sidewinder' ? 'PASS' : 'FAIL', { c, f142 }, [p4])
  const c5a = await q('HUN'); const c5b = await q(' hun ')
  row('U13.5 `HUN` and ` hun ` -> as step 1', c5a.replace('HUN', 'hun') === 'TOP[hun|Filter|add] / G:▾ From other squadrons · 3 / x(Hunter[142])' && c5b.replace(' hun ', 'hun') === 'TOP[hun|Filter|add] / G:▾ From other squadrons · 3 / x(Hunter[142])' ? 'PASS' : 'FAIL', { c5a, c5b })
  await find(s, ''); await fold(s, 142, true)
  const m5 = await map(s); const f142b = m5.toks.filter(t => t.startsWith('f142:')).map(t => t.slice(5))
  row('U13.5 clear -> Hunter, Saber, Ranger again under "▾ 142" (both places)', ['Hunter', 'Saber', 'Ranger'].every(x => f142b.includes(x)) && /x\(Hunter\[142\],Saber\[142\]\)/.test(compact(m5)) ? 'PASS' : 'FAIL', { f142b: f142b.length })
  await fold(s, 142, false)
  // 7 (Kestrel's turn first): Mako given Plan of 149; `mako`
  await fold(s, 150, true)
  await setLines(s, 'Mako', 150, { 149: 'plan' })
  c = await q('mako'); const p7 = await P(s, 'mako-plan-149')
  row('U13.7 Mako given Plan of 149; `mako` -> Mako in the block alone, no "▸ 150"', c === 'TOP[mako|Filter|add] / G:▾ From other squadrons · 4 / x(Mako[150])' ? 'PASS' : 'FAIL', c, [p7])
  await find(s, ''); await setLines(s, 'Mako', 'x', { 149: 'none' })
  // 6. Mako on 150
  await as(s, 'mako'); await users(s)
  c = await q('hun'); const p6 = await P(s, 'mako-150-hun')
  row('U13.6 Mako on 150, `hun` -> Hunter in "View only" alone; no 142', c === 'TOP[hun|Filter|add] / G:▾ From other squadrons · 3 / VO:▾ View only · 2 people / v(Hunter[142])' ? 'PASS' : 'FAIL', c, [p6])
  await as(s, 'ad'); await users(s)
  c = await q('hun'); const p8 = await P(s, 'saber-142-hun')
  row('U13.7 Saber on 142, `hun` -> Hunter on People', /HEAD:People · 61 \/ COLS \/ p\(Hunter\)/.test(c) && !/G:/.test(c) ? 'PASS' : 'FAIL', c, [p8])
})
await closeAll()
