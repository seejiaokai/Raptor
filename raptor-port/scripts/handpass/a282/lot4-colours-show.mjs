// Lot L4 — the squadrons' colours and the Show row: a new squadron's starting colour, the others' kept, Undo / Redo of
// making a squadron, Cancel, a reload, a second window and a second profile (his D2638, D2652 N2, D2731 Q3, D2730 Q1,
// D2198, D2952 "+ New squadron's first admin keeps its own lines"; reading (f), (g)). Chat A282's FULL check, 5 Dec 26.
// Scenarios C41–C49 of `docs/superpowers/briefs/2026-12-05-msq-b1-rest-282-scenarios-combined.md`. Assertions of the
// RIGHT behaviour; a colour is read as PAINTED (the computed `color` of each Show button and number box).
//   cd raptor-port && node scripts/handpass/a282/lot4-colours-show.mjs --out <folder> [--base …] [--dist …] [--only …]
import * as L from './a282-lib.mjs'
const { say, row, check, J, sleep } = L
L.lot('L4-colours-show', 'a282 lot4-colours-show v3')

const colours = b => Object.fromEntries((b?.show || []).map(x => [x.t, { on: x.on, color: x.color }]))
async function showAll(s, name) { await L.bellOpen(s); const b0 = await L.bellRead(s); const want = Object.fromEntries(b0.show.map(x => [x.t, true])); await L.showSet(s, want); const b = await L.bellRead(s); if (name) await L.shot(s, name, '[data-testid="bell-list"]'); await L.bellClose(s); return b }
const sqRows = s => s.page.evaluate(() => [...document.querySelectorAll('#sqList [data-unit]')].filter(r => r.getBoundingClientRect().height > 0).map(r => { const t = r.textContent.replace(/\s+/g, ' ').trim(); return (t.match(/^(.+?)(?=Home base)/) || [null, t.split(' ')[0]])[1] }))  // (v2: a row reads "151Home base · …" — the number is what stands before its place)

/* ============================== C43 (A35): + New squadron, Cancel — nothing made */
const p = await L.profile(); const s = await L.win(p)
await L.signIn(s, 'ad', 'a')
const b0 = await showAll(s, 'C41-before-142-149')
if (L.want('C43')) {
  await L.newSquadron(s, 150, 'Kestrel · 149', { cancel: true, name: 'C43-new-150-cancel' })
  const rows = await sqRows(s), menu = await L.menuOrder(s)
  check('C43 Cancel on "+ New squadron": no 150 on Squadrons or in the Schedules menu', !rows.includes('150') && !menu.includes('150'), { rows, menu }, ['C43-new-150-cancel.png'])
}

/* ============================== C41 (F25 = A35): a new squadron's starting colour; the others' stay */
const n150 = await L.newSquadron(s, 150, 'Kestrel · 149', { name: 'C41-new-150-saved' })
const b1 = await showAll(s, 'C41-after-150-all-on')
if (L.want('C41')) {
  const c0 = colours(b0), c1 = colours(b1)
  check('C41 150 arrives blue (D2638\'s sample "142 orange, 149 gold, 150 blue"); 142 and 149 exactly as before', c1['150']?.color === L.START['150'] && c1['142']?.color === c0['142']?.color && c1['149']?.color === c0['149']?.color && c1['142']?.color === L.START['142'], { c0, c1, n150 }, ['C41-after-150-all-on.png'])
}
const n145 = await L.newSquadron(s, 145, 'Hunter · 142', { name: 'C41-new-145-saved' })
const b2 = await showAll(s, 'C41-after-145-all-on')
if (L.want('C41')) {
  const c1 = colours(b1), c2 = colours(b2)
  check('C41 Saber\'s Show row reads 142, 145, 149, 150 (home first, then by number — D2730 Q1)', J(b2.show.map(x => x.t)) === J(['142', '145', '149', '150']), { order: b2.show.map(x => x.t), n145 })
  check('C41 145 arrives on a fourth colour none of the others has; 149\'s and 150\'s colours do not move though 145 sorts before them (D2652 N2 "each squadron starting on a colour of its own")', new Set(Object.values(c2).map(x => x.color)).size === 4 && c2['149']?.color === c1['149']?.color && c2['150']?.color === c1['150']?.color, { c1, c2 }, ['C41-after-145-all-on.png'])
  row('C41 RECORD — a picture for him, no expected value: 145\'s colour (the fourth starting colour he has not seen)', 'RECORD', { c145: c2['145'] }, ['C41-after-145-all-on.png'])
  const k = await L.bellAs(s, 'ad9', undefined, 'C41-kestrel-first-admin-of-150')
  check('C41 Kestrel (150\'s first admin): his line "Given Plan of 150 …· Saber" and NO "Made an admin" line (D2952 "+ New squadron\'s first admin keeps its own lines")', !!L.lineWith(k.b, /Given Plan of 150/) && !L.lineWith(k.b, /Made an admin/), { lines: k.b?.lines.map(l => l.words) }, ['C41-kestrel-first-admin-of-150-list.png'])
  await L.as(s, 'ad', 'a')
}

/* ============================== C44 (F28 = A36): a reload; a second person in a second window — the same colours */
if (L.want('C44')) {
  await L.bellOpen(s); await L.showSet(s, { '145': false }); await L.bellClose(s)
  const before = await showAll(s, null); await L.bellOpen(s); await L.showSet(s, { '145': false }); const keep = await L.bellRead(s); await L.bellClose(s)
  await L.gotoApp(s); await L.signIn(s, 'ad', 'a'); await L.bellOpen(s, 'C44-after-reload'); const after = await L.bellRead(s); await L.bellClose(s)
  check('C44 after a reload Saber keeps his own Show choices (145 off) and every colour (BL0\'s pin: saved as his own)', J(after.show.map(x => [x.t, x.on, x.on ? x.color : ''])) === J(keep.show.map(x => [x.t, x.on, x.on ? x.color : ''])), { keep: colours(keep), after: colours(after) }, ['C44-after-reload.png'])
  await L.setAccess(s, 'Hunter', '149', 'plan'); await L.setAccess(s, 'Hunter', '150', 'plan')
  const w2 = await L.win(p); await L.signIn(w2, 'ad2'); const h = await showAll(w2, 'C44-hunter-second-window')
  const hc = colours(h), sc = colours(before)
  check('C44 Hunter (another person, a second window): 142, 149 and 150 wear the same colours as on Saber\'s bell (D2731 Q3c "the same on every screen until someone picks his own")', ['142', '149', '150'].every(n => hc[n] && hc[n].color === sc[n]?.color), { hunter: hc, saber: sc }, ['C44-hunter-second-window.png'])
  await L.bellOpen(s); await L.showSet(s, { '149': false }); await L.bellClose(s)
  await L.gotoApp(w2); await L.signIn(w2, 'ad2'); await L.bellOpen(w2); const h2 = await L.bellRead(w2); await L.bellClose(w2)
  check('C44 Saber\'s switches do not move Hunter\'s: Hunter\'s 149 still on after Saber turned his off (each bell his own — D2198)', h2.show.find(x => x.t === '149')?.on === true, { hunter: colours(h2) })
  await w2.page.close(); await L.bellOpen(s); await L.showSet(s, { '149': true }); await L.bellClose(s)
}

/* ============================== C46 (F46 i, SHOULD): ten rapid presses on one Show button, then a reload */
if (L.want('C46')) {
  await L.bellOpen(s); const b = await L.bellRead(s); const start = b.show.find(x => x.t === '149')?.on
  await L.showPress(s, '149')
  const at = await L.boxOf(s, '[data-testid="bell-show"] button[data-a282show="1"]')
  for (let i = 0; i < 9; i++) { await s.page.mouse.click(at.x + at.w / 2, at.y + at.h / 2); await sleep(150) }
  await L.shot(s, 'C46-ten-presses', '[data-testid="bell-list"]'); const mid = (await L.bellRead(s)).show.find(x => x.t === '149')?.on; await L.bellClose(s)
  await L.gotoApp(s); await L.signIn(s, 'ad', 'a'); await L.bellOpen(s); const end = (await L.bellRead(s)).show.find(x => x.t === '149')?.on; await L.bellClose(s)
  check('C46 ten presses (an even number): the button back where it started, and the same after a reload', mid === start && end === start, { start, mid, end }, ['C46-ten-presses.png'])
}

/* ============================== C48 (F46 vii, SHOULD): + New squadron's Save pressed twice */
if (L.want('C48')) {
  await L.adminCat(s, 'Squadrons'); const r0 = await sqRows(s)
  await L.press(s, '#sqNew', null, 400); await L.typeIn(s, '#sqNewNum', '151'); await s.page.locator('#sqNewAdmin').selectOption({ label: 'Hunter · 142' }).catch(() => {})
  const b = await L.boxOf(s, '#sqNewSave'); await s.page.mouse.dblclick(b.x + b.w / 2, b.y + b.h / 2); await sleep(900); await L.shot(s, 'C48-save-twice')
  const r1 = await sqRows(s)
  check('C48 Save pressed twice makes ONE squadron 151', r1.filter(x => x === '151').length === 1 && r1.length === r0.length + 1, { r0, r1 }, ['C48-save-twice.png'])
}

/* ============================== C42 (F26 = A35): Undo and Redo of making a squadron — a fresh profile, so it is the newest step */
if (L.want('C42')) {
  const q = await L.profile(); const t = await L.win(q)
  await L.signIn(t, 'ad', 'a'); const c0 = colours(await showAll(t, null))
  await L.newSquadron(t, 150, 'Hunter · 142'); const c1 = colours(await showAll(t, 'C42-150-made'))
  const ut = await L.undoTitle(t)
  await L.undo(t, 'C42-undo')
  const after = await showAll(t, 'C42-after-undo'); const menu = await L.menuOrder(t)
  check('C42 Undo ("Undo — adding a squadron"): 150 gone from the Show row and the Schedules menu; 142 and 149 keep their colours', /adding a squadron/.test(ut?.title || '') && !after.show.some(x => x.t === '150') && !menu.includes('150') && colours(after)['142']?.color === c0['142']?.color && colours(after)['149']?.color === c0['149']?.color, { ut, after: colours(after), menu }, ['C42-after-undo.png'])
  await L.redo(t, 'C42-redo'); const c2 = colours(await showAll(t, 'C42-after-redo'))
  check('C42 Redo: 150 back BLUE — the colour it had, not a new one — the others unmoved', c2['150']?.color === c1['150']?.color && c2['150']?.color === L.START['150'] && c2['142']?.color === c1['142']?.color && c2['149']?.color === c1['149']?.color, { c1, c2 }, ['C42-after-redo.png'])
  await L.undo(t); await L.newSquadron(t, 151, 'Hunter · 142'); const c3 = colours(await showAll(t, 'C42-undo-then-151'))
  row('C42 RECORD (reading (f)): after Undo, "+ New squadron" 151 — its colour (the lowest free start is blue)', 'RECORD', { c3 }, ['C42-undo-then-151.png'])
  check('C42 no two squadrons on screen share a colour at any step (D2652 N2)', [c1, c2, c3].every(c => new Set(Object.values(c).map(x => x.color)).size === Object.keys(c).length), { c1, c2, c3 })
  await q.ctx.close()
}

/* ============================== C45 (A36 reading (f)) and C47 (F45 = A43, SHOULD): another order; eight squadrons */
if (L.want('C45') || L.want('C47')) {
  const q = await L.profile(); const t = await L.win(q)
  await L.signIn(t, 'ad', 'a')
  await L.newSquadron(t, 145, 'Hunter · 142'); await L.newSquadron(t, 150, 'Kestrel · 149')
  const c = colours(await showAll(t, 'C45-145-then-150'))
  row('C45 RECORD (reading (f), the reading\'s case — shown to him beside C41): 145 made before 150 in a second browser — which colours each wears (C41 made 150 first: 150 blue)', 'RECORD', { c }, ['C45-145-then-150.png'])
  if (L.want('C47')) {
    for (const n of ['146', '147', '148']) await L.newSquadron(t, n, 'Hunter · 142')
    const msg = await L.newSquadron(t, 'ABCDEFGH1234', 'Hunter · 142', { name: 'C47-twelve-letters' })
    /* (v2: a number the form refuses leaves the form open over the page — closed by its own Cancel before the bell) */
    const formOpen = await L.shown(t, '#sqNewCancel'); if (formOpen) await L.press(t, '#sqNewCancel', null, 400)
    row('C47 RECORD: the 12-character number "ABCDEFGH1234" at "+ New squadron" — the note, and whether the form stayed open (refused)', 'RECORD', { msg, formOpen }, ['C47-twelve-letters.png'])
    await L.go(t, 'viewsched')
    const b = await showAll(t, 'C47-eight-or-nine-on')
    if (!b) {
      const pic = await L.shot(t, 'C47-bell-not-open'); const st = await t.page.evaluate(() => ({ bells: [...document.querySelectorAll('#notifyBell, #sbBell')].map(b => { const r = b.getBoundingClientRect(); return { id: b.id, x: Math.round(r.left), w: Math.round(r.width) } }), list: !!document.querySelector('[data-testid="bell-list"]'), page: window.CURPAGE }))
      row('C47 the bell with eight or more squadrons', 'NOT WALKED', { why: 'the bell\'s list did not open on a press — the host reproduces it before it is a finding', st }, [pic]); await q.ctx.close(); await L.finish(); process.exit(0)
    }
    const cs = colours(b)
    row('C47 RECORD — pictures for him, no expected values: every starting colour with eight or more squadrons on; the 12-character number\'s door and its column', 'RECORD', { colours: cs, twelve: msg, showRow: b.showRow }, ['C47-eight-or-nine-on.png'])
    check('C47 no two alike (D2652 N2); the Show row one row (D2321)', new Set(Object.values(cs).map(x => x.color)).size === Object.keys(cs).length && b.showRow && b.showRow.h <= 34, { n: Object.keys(cs).length, showRow: b.showRow })
  }
  await q.ctx.close()
}

/* ============================== C49 (F46 v, SHOULD): two windows making squadrons, the second not reloaded */
if (L.want('C49')) {
  const q = await L.profile(); const a = await L.win(q)
  await L.signIn(a, 'ad', 'a'); await L.setRole(a, 'Hunter', 'master')
  const b = await L.win(q); await L.signIn(b, 'ad2')
  await L.newSquadron(a, 150, 'Kestrel · 149', { name: 'C49-window1-150' })
  const nb = await L.newSquadron(b, 151, 'Kestrel · 149', { name: 'C49-window2-151-stale' })
  await L.gotoApp(a); await L.signIn(a, 'ad', 'a'); const ca = colours(await showAll(a, 'C49-window1-reloaded'))
  await L.gotoApp(b); await L.signIn(b, 'ad2'); const cb = colours(await showAll(b, 'C49-window2-reloaded'))
  row('C49 RECORD: two windows of one profile each making a squadron, the second not reloaded — what each shows after a reload, and any refusal\'s words', 'RECORD', { window2Note: nb, ca, cb }, ['C49-window2-151-stale.png', 'C49-window1-reloaded.png'])
  check('C49 no two squadrons share a colour (D2652 N2)', new Set(Object.values(ca).map(x => x.color)).size === Object.keys(ca).length, { ca })
  await q.ctx.close()
}

await L.finish()
