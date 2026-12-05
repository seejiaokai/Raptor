// p-s7 - walker P (phone 402, WebKit, touch), D3004-D3007 walk: S7 (an archived man - Merlin, archived by his Overseas
// posting, line M), S8 with Astra's A3 and A4 (an open row with typing in it), S9 (the Add form, a Give access form and
// the Filter panel left open). Worlds A and AW. ONLY=S7,S8,S9
import { say, FACT, close, closeAll, sleep, shot, dump, tap, rowSel, openRow } from './p-lib.mjs'
import { ck, rec, typeFind, filterOpen, filterClose, chips, archRowSel } from './p-more.mjs'
import { openAs, six, lineId, tapLine, tickOnly, showOf, headOf, archOf, bellOpen, openBell, closeBell, pressV, ticksNow } from './p-wlib.mjs'
say('p-s7 v1')
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const run = id => !ONLY.length || ONLY.includes(id)
const ERRS = []
const done = w => { if (w.errs.length) ERRS.push(...w.errs); say('  errs', JSON.stringify(w.errs)) }
const one = (L, pid, at = 'people') => L.ring.length === 1 && L.ring[0].pid === pid && L.ring[0].at.startsWith(at) && L.ring[0].whole
const archRows = t => (t.match(/ARCH:[^|]*\|(?: COLS \|)? A\[([^\]]*)\]/) || [, null])[1]
/* the open editor: its sign-in box's value, whether Save and Cancel are on screen */
const ed = w => w.page.evaluate(() => {
  const e = [...document.querySelectorAll('#page-admin .acc-edit')].find(n => n.getBoundingClientRect().height > 1); if (!e) return null
  const vis = id => { const b = document.getElementById(id); if (!b) return null; const r = b.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), onScreen: r.top >= 49 && r.bottom <= (visualViewport?.height || innerHeight) } }
  const r = e.getBoundingClientRect()
  return { pid: e.closest('.acc-row')?.dataset.person, name: document.querySelector('#accEdName')?.value ?? document.querySelector('#accGiveName')?.value ?? null, cs: document.querySelector('#accEdCs')?.value ?? null, top: Math.round(r.top), save: vis('accEdSave'), cancel: vis('accEdCancel'), unsaved: e.dataset.unsaved ?? null }
})

if (run('S7')) {
  const w = await openAs('A', 'ad9')
  try {
    const M = await lineId(w, /^Merlin.*Posted out · archived/)
    FACT('S7.line', M)
    const L0 = await six(w, { panel: false }); const FULL = headOf(L0.tree)
    /* 1 */
    await tickOnly(w, ['seat:WSOs'])
    const B1 = await six(w, { panel: false })
    const p1 = await tapLine(w, M.id, 'S7-1-wsos-hides-merlin', 1400)
    const L1 = await six(w)
    ck('S7.1 WSOs ticked (Merlin a Pilot), Archived shut, tap "Merlin · Posted out · archived": ticks gone; Archived open on him; Merlin ringed and in view; People back in full', L1.ticks.length === 0 && /^Filter \(unlit\)/.test(L1.filter) && /ARCH:▾/.test(L1.tree) && one(L1, 'mer9', 'archived') && headOf(L1.tree) === FULL && !showOf(L1.tree), { before: { tree: B1.tree }, after: L1 }, p1)
    await sleep(6000)
    /* 2 */
    if (/ARCH:▾/.test((await six(w, { panel: false })).tree)) await tap(w, '#accArchToggle', 500)
    await tickOnly(w, ['seat:Pilots'])
    const B2 = await six(w, { panel: false })
    const p2 = await tapLine(w, M.id, 'S7-2-pilots-keeps-merlin', 1400)
    const L2 = await six(w)
    ck('S7.2 Archived shut by hand, Pilots ticked (keeps Merlin): the tick stays; Archived opens; Merlin ringed', L2.ticks.join() === 'seat:Pilots*' && /ARCH:▾/.test(L2.tree) && one(L2, 'mer9', 'archived'), { before: { tree: B2.tree }, after: L2 }, p2)
    rec('S7.2 what the Archived fold lists under the Pilots tick', { arch: archOf(L2.tree), rows: archRows(L2.tree) })
    await sleep(6000)
    /* 3 */
    await tickOnly(w, ['seat:WSOs']); await typeFind(w, 'Merli')
    const B3 = await six(w, { panel: false })
    const p3 = await tapLine(w, M.id, 'S7-3-wsos-merli', 1400)
    const L3 = await six(w)
    ck('S7.3 WSOs and "Merli" (the page reads "Nobody matches."): search empty, ticks gone, Archived open on him, ringed', B3.tree === 'TOP | NOMATCH' && L3.find === '' && L3.ticks.length === 0 && /ARCH:▾/.test(L3.tree) && one(L3, 'mer9', 'archived'), { before: { tree: B3.tree }, after: L3 }, p3)
    /* 4 */
    await typeFind(w, 'zz'); const L4a = await six(w, { panel: false }); await typeFind(w, '')
    const L4 = await six(w, { panel: false }); const p4 = await shot(w, 'S7-4-zz-then-cleared')
    ck('S7.4 "zz" typed and cleared by hand: Archived stays open, Merlin still there', /ARCH:▾/.test(L4.tree) && /Merlin/.test(archRows(L4.tree) || ''), { zz: L4a.tree, after: L4.tree }, [p4])
    /* A7 - the archived row opened: its own controls */
    await tap(w, archRowSel('mer9'), 700)
    const r = await openRow(w); const pr = await shot(w, 'S7-A7-archived-row-open')
    ck('S7 (A7) Merlin\'s archived row opened: its own controls (Restore), no live-person editor', r && r.pid === 'mer9' && r.btns.some(b => /Restore/.test(b)) && !r.btns.some(b => /^accEdSave/.test(b)), { row: r }, [pr])
  } finally { done(w); await close(w) }
}

if (run('S8')) {
  const w = await openAs('A', 'ad9')
  try {
    const O = await lineId(w, /^Osprey.*now SANS/)
    const orig = await (async () => { await tap(w, rowSel('osp9'), 700); const e = await ed(w); await tap(w, '#accEdCancel', 500); return e?.name })()
    FACT('S8.osprey.signin', orig)
    /* A3 / S8.1 - his own row open with typing, hidden by WSOs */
    await tap(w, rowSel('osp9'), 700)
    await w.page.locator('#accEdName').fill('walk9@mail'); await sleep(300)
    await tickOnly(w, ['seat:WSOs'])
    const B1 = await six(w, { panel: false }); const E0 = await ed(w)
    const p1 = await tapLine(w, O.id, 'S8-1-own-row-typed', 1400)
    const E1 = await ed(w); const L1 = await six(w, { panel: false }); L1.ticks = await ticksNow(w)
    ck('S8.1 Osprey\'s row open, "walk9@mail" typed, WSOs ticked (the row out of sight): tap line O - ticks gone, his row back in view STILL OPEN, the typing as typed, ringed; no note', !E0 && E1 && E1.pid === 'osp9' && E1.name === 'walk9@mail' && L1.ticks.length === 0 && L1.ring.some(x => x.pid === 'osp9') && !L1.toast, { hiddenBefore: !/Osprey/.test(B1.tree), editorBefore: E0, editorAfter: E1, after: L1 }, p1)
    rec('S8.1 on the phone: the opened row\'s top in sight; are Save and Cancel on screen? (U4 §15 item 3 - record only)', { rowTop: E1?.top, save: E1?.save, cancel: E1?.cancel, ring: L1.ring })
    /* A3 - again with "zzqq"; Cancel; reopen: nothing saved */
    await sleep(6000)
    await tickOnly(w, ['seat:WSOs']); await typeFind(w, 'zzqq')
    const p2 = await tapLine(w, O.id, 'S8-A3-own-row-typed-zzqq', 1400)
    const E2 = await ed(w); const L2 = await six(w, { panel: false }); L2.ticks = await ticksNow(w)
    ck('S8 (A3) the same with "zzqq" typed too: search and tick clear; the same unfinished typing survives', E2 && E2.pid === 'osp9' && E2.name === 'walk9@mail' && L2.find === '' && L2.ticks.length === 0, { E2, after: L2 }, p2)
    await tap(w, '#accEdCancel', 600); await tap(w, rowSel('osp9'), 700); const E3 = await ed(w); const p3 = await shot(w, 'S8-A3-reopened-after-cancel')
    ck('S8 (A3) Cancel, reopen Osprey: his saved sign-in unchanged - the landing saved nothing', E3 && E3.name === orig, { orig, now: E3?.name }, [p3])
    /* S8.2 - typed again, hidden, landed, then Save */
    await w.page.locator('#accEdName').fill('walk9@mail'); await sleep(300)
    await sleep(6000)
    await tickOnly(w, ['seat:WSOs'])
    const p4 = await tapLine(w, O.id, 'S8-2-landing-before-save', 1400)
    const E4 = await ed(w)
    const ps = await pressV(w, '#accEdSave', 'S8-2-save', 900)
    const note = await six(w, { panel: false })
    const row = await w.page.evaluate(() => document.querySelector('#page-admin [data-testid="acc-groups"] .acc-row[data-person="osp9"] .acc-sub')?.textContent.replace(/\s+/g, ' ').trim())
    ck('S8.2 Save after the landing: it saves what he typed, once; the row closes as any Save does; the Filter stays unlit', E4?.name === 'walk9@mail' && !note.row && /walk9@mail/.test(row || '') && /^Filter \(unlit\)/.test(note.filter), { E4, toast: note.toast, row, filter: note.filter }, [...p4, ...ps])
    /* S8.3 / A4 - another man's row open (Falcon, a WSO the tick keeps) */
    await sleep(6000)
    await tap(w, rowSel('fal9'), 700)
    const F0 = await ed(w)
    /* Falcon has no sign-in: his row's only box to type in is the sign-in that "Give sign-in" opens */
    /* (his row shows the sign-in box, #accGiveName, with "Give sign-in" under it - typing there, nothing pressed) */
    const typedIn = (await w.page.locator('#accGiveName:visible').count()) ? '#accGiveName' : null
    if (typedIn) await w.page.locator(typedIn).fill('falcon9@mail')
    FACT('S8.3.typedIn', { box: typedIn, row: await openRow(w) })
    await tickOnly(w, ['seat:WSOs'])
    const F1 = await ed(w)
    const p5 = await tapLine(w, O.id, 'S8-3-falcon-row-open', 1400)
    const F2 = await ed(w); const L5 = await six(w, { panel: false }); L5.ticks = await ticksNow(w)
    ck('S8.3 Falcon\'s row open, "falcon9@mail" typed in its sign-in box (nothing given), WSOs ticked (keeps Falcon, hides Osprey): tap line O - ticks gone, Osprey ringed', !!typedIn && F1?.name === 'falcon9@mail' && L5.ticks.length === 0 && L5.ring.some(x => x.pid === 'osp9'), { falconBefore: F1, editorAfter: F2, after: L5 }, p5)
    rec('S8.3 what happened to Falcon\'s open row and its typing (the rule before this change: closed silently, typing dropped)', { editorAfter: F2, toast: L5.toast })
    await sleep(6000)
    await tap(w, rowSel('fal9'), 700); const F3 = await ed(w); const p6 = await shot(w, 'S8-A4-falcon-reopened'); const r6 = await six(w, { panel: false })
    ck('S8 (A4) Falcon reopened: the dropped typing does not come back; no stale ring on him', F3 && F3.name !== 'falcon9@mail' && !r6.ring.some(x => x.pid === 'fal9'), { F0, F3, ring: r6.ring }, [p6])
    await tap(w, '#accEdCancel', 400)
  } finally { done(w); await close(w) }
}

if (run('S9')) {
  const w = await openAs('AW', 'ad9')
  try {
    const O = await lineId(w, /^Osprey.*now SANS/)
    /* 1 - the Add form open with typing */
    await tap(w, '#accAddOpen', 600)
    await w.page.locator('#accAddCs').fill('Walkadd'); await w.page.locator('#accAddIni').fill('WA'); await sleep(300)
    await tickOnly(w, ['seat:WSOs'])
    const B1 = await six(w, { panel: false })
    const p1 = await tapLine(w, O.id, 'S9-1-add-form-open', 1400)
    const add = await w.page.evaluate(() => ({ open: !!document.querySelector('#accAddBlock'), cs: document.querySelector('#accAddCs')?.value, ini: document.querySelector('#accAddIni')?.value }))
    const L1 = await six(w, { panel: false }); L1.ticks = await ticksNow(w)
    ck('S9.1 the Add form open ("Walkadd", "WA"), WSOs ticked, tap line O: ticks gone, Osprey ringed; the form still open with its typing; "Waiting for access" and Nova\'s request untouched', L1.ticks.length === 0 && L1.ring.some(x => x.pid === 'osp9') && add.open && add.cs === 'Walkadd' && add.ini === 'WA' && /WAIT \| R\[nova@mail\]/.test(L1.tree), { before: B1.tree, add, after: L1 }, p1)
    /* 2 - Give access form open */
    await tap(w, '#accAddCancel', 600)
    await sleep(6000)
    await tap(w, '#admWaiting [data-approve]', 700)
    const g0 = await w.page.evaluate(() => !!document.querySelector('#admWaiting .acc-edit, #admWaiting [data-approving]'))
    await tickOnly(w, ['seat:WSOs'])
    const p2 = await tapLine(w, O.id, 'S9-2-give-access-open', 1400)
    const g1 = await w.page.evaluate(() => !!document.querySelector('#admWaiting .acc-edit, #admWaiting [data-approving]'))
    const L2 = await six(w, { panel: false }); L2.ticks = await ticksNow(w)
    ck('S9.2 Give access open on Nova\'s request, WSOs ticked, tap line O: ticks gone, Osprey ringed', L2.ticks.length === 0 && L2.ring.some(x => x.pid === 'osp9'), { giveOpenBefore: g0, after: L2 }, p2)
    rec('S9.2 is the Give access form left open as it was? (expected: left as it is)', { before: g0, after: g1, tree: L2.tree })
    /* 3 - the Filter panel left open with WSOs ticked */
    await sleep(6000)
    await tickOnly(w, ['seat:WSOs']); await filterOpen(w)
    const pp = await shot(w, 'S9-3-a-panel-left-open')
    const pb = await pressV(w, '.bellbtn', 'S9-3-b-bell-pressed-with-panel-open', 700)
    const after1 = { bell: await bellOpen(w), panel: await w.page.locator('#accFilterPanel:visible').count() }
    if (!after1.bell) await openBell(w)
    const p3 = await pressV(w, `[data-testid="${O.id}"]`, 'S9-3-c-line', 1400)
    const L3 = await six(w, { panel: false })
    const panelNow = await w.page.locator('#accFilterPanel:visible').count()
    L3.ticks = await ticksNow(w); const p3d = await shot(w, 'S9-3-d-after')
    ck('S9.3 the Filter panel left open with WSOs ticked, the bell pressed and the line tapped: the panel shut; reopened, no box ticked - never a tick the button does not count', !panelNow && L3.ticks.length === 0 && /^Filter \(unlit\)/.test(L3.filter) && L3.ring.some(x => x.pid === 'osp9'), { bellPressWithPanelOpen: after1, panelAfterLanding: panelNow, after: L3 }, [pp, ...pb, ...p3, p3d])
  } finally { done(w); await close(w) }
}

say('ALL ERRS', JSON.stringify(ERRS))
dump('p-s7-results.json')
await closeAll()
