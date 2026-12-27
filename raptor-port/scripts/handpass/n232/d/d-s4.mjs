// n232 d-s4 v1 (chat 232, walker D, 2 Dec 26) - U14, U15, U16, U17 on the desktop (1536 at 1.25).
// node scripts/handpass/n232/d/d-s4.mjs   [ONLY=U14,...]  (from raptor-port/)
import { sc, P, PE, PB, PV, M, OR, rowInfo, folds, say, sleep, J, row, hit, vis, users, pick, as, barSq, map, compact, rowAt, tapRow, gTap, gOpen, gSet, tick, clearTicks, find, clearFind, openRow, closeAll, lineBtn, noteNow, waitNote, setLines, adminCat } from './d-sc.mjs'
say('n232 d-s4 v1')
const fold = async (s, n, open = true) => { const b = vis(s, '#page-admin [data-fold]').filter({ hasText: new RegExp('^[▸▾]\\s*' + n + '\\b') }).first(); if (!(await b.count())) return null; if ((await b.getAttribute('aria-expanded') === 'true') !== open) await hit(s, b, 500); return b.getAttribute('aria-expanded') }
const pickLine = (s, v) => hit(s, s.page.locator(lineBtn(149, v)).first(), 300)
const openNow = async s => { const o = await openRow(s); if (!o) return null; const m = await map(s); const k = m.toks.find(t => t.includes('{open')); return { who: o.name, at: k ? k.split(':')[0] : '?', on: o.lines?.[0]?.on ?? null, save: o.btns.some(b => /accEdSave/.test(b)), text: o.text.slice(0, 120) } }
const savedOf = async (s, cs, where) => { const p = await tapRow(s, cs, where); if (!p) return 'no row'; const o = await openRow(s); await hit(s, '#accEdCancel', 300); return o?.lines?.[0]?.on ?? (o ? 'none-lit?' : 'not opened') }
const inSight = (s, sel) => s.page.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); const at = document.elementFromPoint(r.left + 40, r.top + Math.min(r.height / 2, 14)); return { top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, hitSelf: !!(at && e.contains(at)) } }, sel)
const undo = async s => { await hit(s, '#undoBtn', 700); return noteNow(s) }
const redo = async s => { await hit(s, '#redoBtn', 700); return noteNow(s) }

// ---------------- U14: Hunter's open row follows him into the block and back
await sc('U14', 'world', 'ad9', 149, async s => {
  const start = async () => { await find(s, ''); if (await openRow(s)) await hit(s, '#accEdCancel', 300); await gSet(s, 'other', false); await fold(s, 142, true); await tapRow(s, 'Hunter', 142); await pickLine(s, 'view') }
  await start()
  await find(s, 'hun')
  let o = await openNow(s), c = (await M(s, 'hun')).c, n = await noteNow(s)
  const hi = await rowInfo(s, (await rowAt(s, 'Hunter', 'x')).sel)
  let p = await P(s, 'hun-row-in-block')
  row('U14.1 `hun` -> his row open in the block (opened), grey 142, View lit, Save, Cancel; no "▸ 142"; no note; his line still Plan', o?.at === 'x' && o.on === 'view' && o.save && /^TOP\[hun\|Filter\|add\] \/ G:▾ From other squadrons · 3 \/ x\(Hunter\[142\]\)$/.test(c) && !n && hi.chip === '142' && /also plans 149/.test(hi.sub) ? 'PASS' : 'FAIL', { o, c, n, sub: hi.sub }, [p])
  await clearFind(s)
  o = await openNow(s); c = (await M(s, 'cleared')).c
  const sight = await inSight(s, `#page-admin [data-testid="acc-folds"] .acc-row[data-person="prowler"]`)
  p = await PV(s, 'cleared-as-it-lands')
  row('U14.2 clear -> open again under "▾ 142", View lit; the block folded again as he left it (picture as it lands)', o?.at === 'f142' && o.on === 'view' && /G:▸ From other squadrons · 3/.test(c) ? 'PASS' : 'FAIL', { o, sight }, [p])
  await start(); await find(s, 'nt')
  o = await openNow(s); c = (await M(s, 'nt')).c
  p = await P(s, 'nt')
  row('U14.3 the start; `nt` -> his row in the block; "▾ 142" on Saint and Trident, no Hunter', o?.at === 'x' && o.on === 'view' && /f142\(Saint,Trident\)$/.test(c) ? 'PASS' : 'FAIL', { o, c }, [p])
  await start(); await find(s, 'hun')
  await hit(s, '#accEdSave', 150); n = await waitNote(s, 2500); await sleep(500)
  c = (await M(s, 'saved in block')).c
  p = await P(s, 'hun-saved-in-block')
  await clearFind(s)
  o = await openNow(s)
  await gSet(s, 'other', true); await gSet(s, 'view', true)
  const c4 = (await M(s, 'after save clear')).c
  row('U14.4 the start; `hun`; Save in the block -> "Saved", View written, Hunter in "View only"; clear -> no row open', n === 'Saved' && !o && /v\(Hunter\[142\],Ranger\[142\]\)/.test(c4) ? 'PASS' : 'FAIL', { n, c, o, c4 }, [p])
  await gSet(s, 'view', false)
  await setLines(s, 'Hunter', 'v', { 149: 'plan' }).catch(() => {})
  if (!(await rowAt(s, 'Hunter', 'x'))) { await gSet(s, 'view', true); await setLines(s, 'Hunter', 'v', { 149: 'plan' }) }
  say('  Plan back:', (await M(s, 'plan back')).c)
  await start(); await find(s, 'hun')
  await hit(s, '#accEdCancel', 300); const o5a = await openNow(s); await clearFind(s); const o5b = await openNow(s)
  row('U14.5 the start; `hun`; Cancel -> closed; clear -> no row open under 142', !o5a && !o5b ? 'PASS' : 'FAIL', { o5a, o5b })
  await start(); await find(s, 'hun')
  await hit(s, (await rowAt(s, 'Hunter', 'x')).sel + ' .acc-tap', 500)
  const o6a = await openNow(s); const n6 = await noteNow(s); p = await P(s, 'hun-own-top-line-pressed')
  await clearFind(s); const o6b = await openNow(s)
  row('U14.6 RECORD the start; `hun`; his row\'s own top line pressed (expected closes); clear -> not back', !o6a && !o6b ? 'RECORD (closes; not back)' : 'RECORD', { afterPress: o6a, note: n6, afterClear: o6b }, [p])
  const sv6 = await savedOf(s, 'Hunter', 'x'); say('  saved after 6', sv6)
  await start(); await find(s, 'hun')
  await gTap(s, 'other'); const o7a = await openNow(s); const n7 = await noteNow(s); await clearFind(s); const o7b = await openNow(s)
  row('U14.7 the start; `hun`; fold the block -> closes as Cancel; clear -> not back', !o7a && !o7b && !n7 ? 'PASS' : 'FAIL', { o7a, n7, o7b })
  await start(); await find(s, 'hun')
  await s.page.locator('#accFind').click(); await s.page.keyboard.press('End'); await s.page.keyboard.type('z'); await sleep(500)
  c = (await M(s, 'hunz')).c; p = await P(s, 'hunz')
  await s.page.keyboard.press('Backspace'); await sleep(500)
  const o8 = await openNow(s); const c8 = (await M(s, 'hun again')).c
  await clearFind(s); const o8b = await openNow(s)
  row('U14.8 the start; `hunz` -> "Nobody matches." alone; delete the z -> his row open in the block, View lit; clear -> open under "▾ 142"', c === 'TOP[hunz|Filter|add] / NOMATCH' && o8?.at === 'x' && o8.on === 'view' && o8b?.at === 'f142' && o8b.on === 'view' ? 'PASS' : 'FAIL', { c, o8, c8, o8b }, [p])
  await hit(s, '#accEdCancel', 300); await gSet(s, 'other', true)
  await tapRow(s, 'Hunter', 'x'); await pickLine(s, 'view')
  await find(s, 'hun'); const o9a = await openNow(s); await clearFind(s); const o9b = await openNow(s)
  p = await P(s, 'opened-in-block-hun-cleared')
  row('U14.9 Hunter opened in the block itself, View; `hun` -> stays there; clear -> still in the block', o9a?.at === 'x' && o9a.on === 'view' && o9b?.at === 'x' && o9b.on === 'view' ? 'PASS' : 'FAIL', { o9a, o9b }, [p])
  await hit(s, '#accEdCancel', 300)
})

// ---------------- U15: the same for "View only", and a home heading with other matches
await sc('U15', 'world', 'ad9', 149, async s => {
  const startR = async () => { await find(s, ''); if (await openRow(s)) await hit(s, '#accEdCancel', 300); await gSet(s, 'view', false); await fold(s, 142, true); await tapRow(s, 'Ranger', 142); await pickLine(s, 'none') }
  await startR(); await find(s, 'rang')
  let o = await openNow(s), c = (await M(s, 'rang')).c
  let p = await P(s, 'rang-row-in-view-only')
  await clearFind(s)
  const o1 = await openNow(s), v1 = await gOpen(s, 'view')
  row('U15.1 `rang` -> the block and "View only" open on his row, None lit; clear -> back under "▾ 142", None lit; "View only" folded', o?.at === 'v' && o.on === 'none' && /VO:▾ View only · 1 person \/ v\(Ranger\[142\]\)$/.test(c) && o1?.at === 'f142' && o1.on === 'none' && v1 === false ? 'PASS' : 'FAIL', { o, c, o1, v1 }, [p])
  await startR(); await find(s, 'ger')
  o = await openNow(s); c = (await M(s, 'ger')).c; p = await P(s, 'ger-row-in-view-only')
  row('U15.2 `ger` -> his row in "View only"; "▾ 142" open on Ledger, no second Ranger', o?.at === 'v' && o.on === 'none' && /v\(Ranger\[142\]\) \/ RULE \/ FOLD:▾ 142 · 61 people \/ f142\(Ledger\)$/.test(c) ? 'PASS' : 'FAIL', { o, c }, [p])
  await find(s, ''); if (await openRow(s)) await hit(s, '#accEdCancel', 300)
  await gSet(s, 'other', false); await fold(s, 142, true); await tapRow(s, 'Hunter', 142); await pickLine(s, 'view')
  await find(s, 'nt'); o = await openNow(s); c = (await M(s, 'nt')).c; p = await P(s, 'nt-hunter-in-block')
  row('U15.3 Hunter\'s start, `nt` -> Hunter in the block; "▾ 142" open on Saint and Trident', o?.at === 'x' && /x\(Hunter\[142\]\) \/ RULE \/ FOLD:▾ 142 · 61 people \/ f142\(Saint,Trident\)$/.test(c) ? 'PASS' : 'FAIL', { o, c }, [p])
  await clearFind(s); await hit(s, '#accEdCancel', 300)
  await gSet(s, 'other', true)
  c = (await M(s, 'end')).c
  const svH = await savedOf(s, 'Hunter', 'x'); await gSet(s, 'view', true); const svR = await savedOf(s, 'Ranger', 'v')
  row('U15.4 whole counts unchanged throughout; clear, Cancel -> no right changed', /From other squadrons · 3/.test(c) && /View only · 1 person/.test(c) && /142 · 61 people/.test(c) && svH === 'plan' && svR === 'view' ? 'PASS' : 'FAIL', { c, svH, svR })
})

// ---------------- U16: a row his search or a tick hides, and his standing changed while hidden
await sc('U16', 'world', 'ad', 149, async s => {
  await setLines(s, 'Hunter', 'x', { 149: 'view' })
  await as(s, 'ad9'); await users(s)
  await gSet(s, 'view', true)
  const k = await setLines(s, 'Hunter', 'v', { 149: 'plan' })
  let c = (await M(s, 'kestrel saved plan')).c
  row('U16 set-up: Saber lowers Hunter to View, Kestrel saves Plan back', /x\(Hunter\[142\],Saber\[142\]\)/.test(c) ? 'PASS (set-up)' : 'FAIL (set-up)', { k, c })
  await gSet(s, 'view', false)
  await tapRow(s, 'Hunter', 'x'); await pickLine(s, 'view')
  await find(s, 'osprey'); c = (await M(s, 'osprey')).c; const n1 = await noteNow(s); let p = await P(s, 'osprey-hides-hunter')
  await clearFind(s); let o = await openNow(s)
  row('U16.1 Hunter in the block, View; `osprey` -> only People · 10 with Osprey; block not drawn; no note; clear -> his row open, View lit', c === 'TOP[osprey|Filter|add] / HEAD:People · 10 / COLS / p(Osprey)' && !n1 && o?.at === 'x' && o.on === 'view' ? 'PASS' : 'FAIL', { c, n1, o }, [p])
  await tick(s, 'seat', 'WSOs'); c = (await M(s, 'wsos')).c; p = await P(s, 'wsos-tick-hides-hunter')
  const held = await openNow(s)
  await clearTicks(s); o = await openNow(s)
  row('U16.2 WSOs ticked -> the block "· 3", "Nobody matches.", "▸ View only · 1 person"; untick -> open, View lit', /G:▾ From other squadrons · 3 \/ GNOMATCH\(accOthers\) \/ VO:▸ View only · 1 person/.test(c) && o?.at === 'x' && o.on === 'view' ? 'PASS' : 'FAIL', { c, o }, [p])
  row('U16.2 RECORD: under the WSO tick, does his open row show or is it held?', 'RECORD', { openRowWhileTicked: held }, [p])
  await find(s, 'osprey'); await tapRow(s, 'Osprey', 'p'); const o3a = await openNow(s)
  await clearFind(s); const o3b = await openNow(s); const n3 = await noteNow(s)
  if (o3b) await hit(s, '#accEdCancel', 300)
  const sv3 = await savedOf(s, 'Hunter', 'x')
  row('U16.3 with his row held by `osprey`, Osprey pressed -> Osprey\'s opens; clear -> Hunter\'s closed, nothing saved, no note', o3a?.who === 'Osprey' && o3b?.who !== 'Hunter' && !n3 && sv3 === 'plan' ? 'PASS' : 'FAIL', { o3a, o3b, n3, sv3 })
  // 4. hidden by zzqq, Undo, clear
  const four = async (hide, unhide, label) => {
    await tapRow(s, 'Hunter', 'x'); await pickLine(s, 'view')
    await hide()
    const un = await undo(s)
    await unhide()
    const o = await openNow(s); const n = await noteNow(s)
    const c = (await M(s, label + ' after undo')).c
    const pic = await P(s, label + '-after-undo')
    const sv = await (async () => { const st = await gOpen(s, 'view'); await gSet(s, 'view', true); const r = (await rowAt(s, 'Hunter', 'x')) ? await savedOf(s, 'Hunter', 'x') : await savedOf(s, 'Hunter', 'v'); await gSet(s, 'view', st); return r })()
    const re = await redo(s)
    say('  redo', re, (await M(s, 'redone')).c)
    return { undoNote: un, open: o, note: n, c, saved: sv, pic }
  }
  let r = await four(() => find(s, 'zzqq'), () => clearFind(s), 'zzqq')
  row('U16.4 SHOW HIM: hidden by `zzqq`, Undo (Plan back to View), clear -> the old row stays closed, silently, nothing saved', 'SHOW HIM', r, [r.pic])
  r = await four(() => tick(s, 'seat', 'WSOs'), () => clearTicks(s), 'wsos')
  row('U16.4 SHOW HIM: the same hidden by a WSO tick', 'SHOW HIM', r, [r.pic])
  r = await four(async () => { await adminCat(s, 'Squadrons') }, async () => { await users(s) }, 'left-section')
  row('U16.4 RECORD (KR): the same, leaving for another Admin section before the Undo', 'RECORD', r, [r.pic])
  // 5. control
  await tapRow(s, 'Hunter', 'x'); await pickLine(s, 'view')
  await find(s, 'zzqq'); await clearFind(s); const c1 = await openNow(s)
  await tick(s, 'seat', 'WSOs'); await clearTicks(s); const c2 = await openNow(s)
  row('U16.5 control: hidden and shown with no change between -> the row and pick return', c1?.at === 'x' && c1.on === 'view' && c2?.at === 'x' && c2.on === 'view' ? 'PASS' : 'FAIL', { c1, c2 })
  await hit(s, '#accEdCancel', 300)
})

// ---------------- U17: a regrouping he can see — his own Undo and Redo
await sc('U17', 'world', 'ad9', 149, async s => {
  await fold(s, 150, true)
  await setLines(s, 'Mako', 150, { 149: 'view' })
  await gSet(s, 'view', true)
  await setLines(s, 'Mako', 'v', { 149: 'plan' })
  let c = (await M(s, 'mako plan')).c
  await gSet(s, 'view', false); await fold(s, 150, false)
  const one = async () => (await map(s)).toks.filter(t => t.includes('{open')).length
  await tapRow(s, 'Mako', 'x'); await pickLine(s, 'none')
  let p0 = await P(s, 'mako-named-none-picked')
  await undo(s)
  let o = await openNow(s), n = await noteNow(s); c = (await M(s, 'undo 1')).c
  let p = await P(s, 'after-undo-1')
  row('U17.1 Mako named, None (not saved); Undo -> his row open in "View only", the block and "View only" open on it, None lit; no note; one copy', o?.at === 'v' && o.on === 'none' && !n && (await one()) === 1 ? 'PASS' : 'FAIL', { o, n, c }, [p0, p])
  await undo(s)
  o = await openNow(s); n = await noteNow(s); c = (await M(s, 'undo 2')).c
  p = await P(s, 'after-undo-2')
  row('U17.2 Undo again -> his row open under "▾ 150", None lit; RECORD whether Save is offered', o?.at === 'f150' && o.on === 'none' ? 'PASS' : 'FAIL', { o, n, c }, [p])
  row('U17.2 RECORD: Save offered on his row under "▾ 150" (he holds nothing, None picked)', 'RECORD', { saveOffered: o?.save, text: o?.text }, [p])
  await redo(s); const r1 = await openNow(s); const c1 = (await M(s, 'redo 1')).c; const pr1 = await P(s, 'after-redo-1')
  await redo(s); const r2 = await openNow(s); const c2 = (await M(s, 'redo 2')).c; const pr2 = await P(s, 'after-redo-2')
  row('U17.3 Redo twice -> back in "View only", then in the named rows, the pick kept each time', r1?.at === 'v' && r1.on === 'none' && r2?.at === 'x' && r2.on === 'none' ? 'PASS' : 'FAIL', { r1, r2, c1, c2 }, [pr1, pr2])
  await hit(s, '#accEdCancel', 300)
  // 4. from Mako's copy under "▾ 150"
  await fold(s, 150, true); await tapRow(s, 'Mako', 150); await pickLine(s, 'none')
  const seq = []
  await undo(s); seq.push(['undo1', await openNow(s), await one()]); const pu1 = await P(s, 'copy150-after-undo-1')
  await undo(s); seq.push(['undo2', await openNow(s), await one()]); const pu2 = await P(s, 'copy150-after-undo-2')
  await redo(s); await redo(s); seq.push(['redo2', await openNow(s), await one()])
  row('U17.4 RECORD: from Mako\'s copy under "▾ 150": where the open row is after each Undo (open, pick kept, one place)', 'RECORD', seq, [pu1, pu2])
  await hit(s, '#accEdCancel', 300).catch(() => {})
  // 5. an untouched row, and a pick equal to the restored right
  await tapRow(s, 'Mako', 'x')
  await undo(s); const u1 = await openNow(s); await redo(s); const u2 = await openNow(s)
  const pu = await P(s, 'untouched-after-undo-redo')
  await hit(s, '#accEdCancel', 300).catch(() => {})
  await tapRow(s, 'Mako', 'x'); await pickLine(s, 'view')
  await undo(s); const e1 = await openNow(s); await redo(s); const e2 = await openNow(s)
  const pe = await P(s, 'pick-equal-after-undo-redo')
  row('U17.5 SHOW HIM: an untouched row and a pick equal to the restored right, regrouped by Undo/Redo (row shows the current right; Redo never brings back an old pick)', 'SHOW HIM', { untouched: [u1, u2], pickView: [e1, e2] }, [pu, pe])
  await hit(s, '#accEdCancel', 300).catch(() => {})
  // 2's Save, last: after two Undos, Mako holds nothing; his row under 150 with None, Save pressed
  await undo(s); await undo(s)
  await fold(s, 150, true); await tapRow(s, 'Mako', 150); await pickLine(s, 'none')
  await hit(s, '#accEdSave', 150); const ns = await waitNote(s, 2500); await sleep(400)
  const after = { note: ns, open: await openNow(s), c: (await M(s, 'save none')).c }
  row('U17.2 RECORD: what Save does on his row under "▾ 150" with None picked (he holds nothing)', 'RECORD', after, [await P(s, 'save-none-when-nothing')])
})
await closeAll()
