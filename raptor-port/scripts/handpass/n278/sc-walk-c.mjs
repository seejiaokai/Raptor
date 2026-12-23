// sc-walk-c v1 (chat A278's helper, 5 Dec 26) - his D3315: open work at a pick, the readings to show him, and the
// plain-user round (bug-check order §7.0a). The combined scenarios
// (docs/superpowers/briefs/2026-12-05-users-switch-clears-scenarios-combined.md): C1 a pick with the Filter panel open;
// C2 a pick with the search box focused (the phone's keys up); C3 a pick with "+ Add a person" open, empty and typed;
// C4 the folds tapped with no search, across a pick (a reading); C5 the member view and back (a reading); C6 sign-out
// and another sign-in; C7 Undo of a new squadron while it is in view (a reading); C8 the plain-user round.
// SC_ORIGIN=… SC_DIST=… SC_RUN=walk-c [SC_DEV=d|p] [ONLY=C1,…] node scripts/handpass/n278/sc-walk-c.mjs   (from raptor-port/)
import { users, adminCat, pick, hit, vis, sleep, say, J, state, stStr, find, blur, tick, rowTap, openRow, lineBtn, topShot, shot, press, filterOpen, filterClose, panelOpen, chips, ticks, folds, foldTap, bellOpen, bellClose, openBurger, closeBurger, openPicker, closeAll, signIn, signOut, focusNow, findVal, waitNote, noteNow, curPage, badge, go } from './sc-lib.mjs'
import { DEVS, NARROW, narrow, baseline, wholeVs, panelTicks, open, tag, row, pf, want, done } from './sc-common.mjs'
say('sc-walk-c v1')

for (const dev of DEVS) {
  /* C1 — the Filter panel open at the pick (F18; reading R-a): the ticks go; RECORD whether the panel is open on 149
     and, if open, that no chip is ticked and its CAT chips are 149's */
  if (want('C1')) {
    const id = tag(dev, 'C1')
    const s = await open(dev)
    try {
      const B = await baseline(s, [149, 142]); await users(s)
      await narrow(s); await filterOpen(s)
      const c142 = await chips(s); const p0 = await shot(s, id + '-1-panel-open')
      await pick(s, 149, { name: id + '-2-pick' })
      const x = await state(s); const open149 = x.panel
      if (!open149) await filterOpen(s)
      const t = await ticks(s); const c149 = await chips(s)
      const p1 = await shot(s, id + '-3-149')
      row(id + 'a — the panel open with WSOs ticked, 149 picked: no tick on 149', pf(x.bar === '149' && x.fb === 'Filter' && x.find === '' && t.length === 0), { after: stStr(x), ticks: t }, [p0, p1])
      row(id + 'b — the panel open or shut on 149 after the pick, its chips (a reading — shown to him)', 'RECORD', { panelOpenAfterPick: open149, chips142: c142, chips149: c149 }, [p1])
    } finally { await done(s) }
  }

  /* C2 — the search box focused, keys up on the phone, the pick (F19; A18): the box drawn empty; a letter typed after
     reads that letter alone */
  if (want('C2')) {
    const id = tag(dev, 'C2')
    const s = await open(dev)
    try {
      await tick(s, 'seat:WSOs'); await find(s, 'r')
      const f0 = await focusNow(s); const p0 = await shot(s, id + '-1-typing')
      await pick(s, 149, { name: id + '-2-pick' })
      const x = await state(s); const f1 = await focusNow(s)
      const p1 = await shot(s, id + '-3-149')
      await find(s, 'a'); await blur(s)
      const v = await findVal(s); const p2 = await topShot(s, id + '-4-typed-a')
      row(id + ' — typing "r" in the search (focused), 149 picked: the box empty, the list whole; then "a" typed reads "a"', pf(x.bar === '149' && x.find === '' && x.fb === 'Filter' && v === 'a'), { focusBefore: f0, focusAfter: f1, after: stStr(x), typedAfter: v }, [p0, p1, p2])
    } finally { await done(s) }
  }

  /* C3 — "+ Add a person" open at the pick (F21; A6; reading R-c): empty, then with a callsign typed - RECORD what the
     pick does (refused or not, the form open or shut), and that where it goes through 149 is whole */
  if (want('C3')) for (const typed of ['', 'Bandit']) {
    const id = tag(dev, 'C3' + (typed ? 'b' : 'a'))
    const s = await open(dev)
    try {
      await narrow(s)
      if (!(await vis(s, '#accAddOpen').count())) { row(id, 'NOT WALKED', 'no "+ Add a person"'); continue }
      await hit(s, '#accAddOpen', 600)
      if (typed) await vis(s, '#accAddCs').first().fill(typed)
      const p0 = await shot(s, id + '-1-form')
      await pick(s, 149, { name: id + '-2-pick' })
      const note = await waitNote(s, 1200)
      const x = await state(s); const p1 = await shot(s, id + '-3-after')
      row(id + ` — the add form open (${typed ? 'callsign typed' : 'empty'}), 142 narrowed, 149 picked: RECORD; where it went through, 149 whole`, x.bar === '149' ? pf(x.fb === 'Filter' && x.find === '') : 'RECORD', { note, after: stStr(x), formOpen: x.add }, [p0, p1])
    } finally { await done(s) }
  }

  /* C4 — the folds he tapped with no search, across a pick and back (F23; A16; reading R-b) */
  if (want('C4')) {
    const id = tag(dev, 'C4')
    const s = await open(dev)
    try {
      const f0 = await folds(s)
      await foldTap(s, '149'); await foldTap(s, 'From other'); await sleep(300)
      const f1 = await folds(s); const p0 = await shot(s, id + '-1-folds-tapped')
      await pick(s, 149); const f2 = await folds(s); const p1 = await topShot(s, id + '-2-149')
      await pick(s, 142); const f3 = await folds(s); const p2 = await topShot(s, id + '-3-back-142')
      row(id + ' — the folds tapped with no search on 142, then 149 picked and 142 again: RECORD each fold (a reading — shown to him: "a new page" every fold as on a fresh open?)', 'RECORD', { fresh142: f0, tapped142: f1, on149: f2, back142: f3 }, [p0, p1, p2])
    } finally { await done(s) }
  }

  /* C5 — the member view and back (F28; A8; reading 2): Saber narrowed on 149, then on 142 */
  if (want('C5')) for (const sq of [149, 142]) {
    const id = tag(dev, 'C5-' + sq)
    const s = await open(dev)
    try {
      if (sq === 149) { await pick(s, 149); await users(s) }
      await narrow(s, NARROW.findOnly)
      const sw = async () => { if (dev === 'p') { await openBurger(s); await hit(s, '#drawerRole', 1200); await closeBurger(s) } else await hit(s, '#roleBadge', 1200) }
      await sw(); const m = { page: await curPage(s), badge: await badge(s), bar: (await state(s)).bar }; const p0 = await shot(s, id + '-1-member')
      await sw(); const a = { page: await curPage(s), badge: await badge(s) }
      if (await curPage(s) !== 'admin') await users(s)
      const x = await state(s); const p1 = await topShot(s, id + '-2-users')
      row(id + ` — on ${sq}'s Users with "r" typed, the member view and back, Users again: RECORD (Admin is left, so the page opens afresh)`, 'RECORD', { member: m, back: a, users: stStr(x) }, [p0, p1])
    } finally { await done(s) }
  }

  /* C6 — sign-out and another sign-in (F29; A10): nothing of one person's narrowing reaches the next */
  if (want('C6')) {
    const id = tag(dev, 'C6')
    const s = await open(dev)
    try {
      await narrow(s); await filterOpen(s)
      await signOut(s); await signIn(s, 'hunter'); await users(s)
      const x1 = await state(s); const p1 = await topShot(s, id + '-1-hunter')
      await signOut(s); await signIn(s, 'kestrel'); await users(s)
      const x2 = await state(s); const p2 = await topShot(s, id + '-2-kestrel')
      row(id + ' — Saber narrowed with the panel open, signs out; Hunter then Kestrel open Users: whole', pf(x1.fb === 'Filter' && x1.find === '' && !x1.panel && x2.fb === 'Filter' && x2.find === '' && x2.bar === '149'), { hunter: stStr(x1), kestrel: stStr(x2) }, [p1, p2])
    } finally { await done(s) }
  }

  /* C7 — Undo of a new squadron while it is in view (F30; A9; reading R-f): desktop only. Squadrons -> "+ New squadron"
     150 (first admin Kestrel), 150 picked, Users narrowed, the top bar's Undo: RECORD; where the squadron in view changed,
     Users whole */
  if (want('C7') && dev === 'd') {
    const id = 'd-C7'
    const s = await open(dev)
    try {
      await adminCat(s, 'Squadrons')
      if (!(await vis(s, '#sqNew').count())) row(id, 'NOT WALKED', 'no "+ New squadron"'); else {
      await hit(s, '#sqNew', 600)
      await s.page.fill('#sqNewNum', '150')
      await s.page.selectOption('#sqNewPlace', 'p1').catch(() => {})
      await s.page.selectOption('#sqNewAdmin', { label: 'Kestrel · 149' }).catch(() => {})
      await hit(s, '#sqNewSave', 1200)
      const ok150 = await pick(s, 150); await users(s)
      await narrow(s, NARROW.findOnly)
      const x0 = await state(s); const p0 = await topShot(s, id + '-1-150-narrowed')
      const undo = vis(s, '#undoBtn').first(); const title = await undo.getAttribute('title').catch(() => null)
      await hit(s, undo, 1500)
      const note = await noteNow(s)
      if (await curPage(s) === 'admin' && !(await vis(s, '#accTop').count())) await users(s)
      const x1 = await state(s); const p1 = await shot(s, id + '-2-after-undo')
      row(id + ' — 150 made and picked, its Users searched "r", Undo pressed: RECORD; where the squadron in view changed, Users whole', x1.bar !== x0.bar && x1.page === 'admin' ? pf(x1.find === '' && x1.fb === 'Filter') : 'RECORD', { made150: ok150, undoTitle: title, note, before: stStr(x0), after: stStr(x1) }, [p0, p1])
      }
    } finally { await done(s) }
  }

  /* C8 — the plain-user round (§7.0a; F17; A20, A21): the area's everyday tasks start to finish on one squadron (each
     opener and closer pressed; nothing of the narrowing lost but by its own Clear), then a pick and back */
  if (want('C8')) {
    const id = tag(dev, 'C8')
    const s = await open(dev)
    try {
      const B = await baseline(s, [149, 142]); await users(s)
      const steps = {}, pics = []
      const keep = async k => { const x = await state(s); steps[k] = stStr(x); return x.fb === 'Filter · 1*' && x.find === 'r' && x.bar === '142' }
      let ok = true
      await narrow(s)
      /* the Filter panel shut three ways: its button, Escape, a press outside */
      await filterOpen(s); await filterClose(s); ok = await keep('panel-button') && ok
      await filterOpen(s); await s.page.keyboard.press('Escape'); await sleep(400); ok = (await keep('panel-escape')) && ok; ok = !(await panelOpen(s)) && ok
      await filterOpen(s); if (dev === 'p') await s.page.touchscreen.tap(380, 840); else await s.page.mouse.click(1400, 820); await sleep(400); ok = (await keep('panel-outside')) && ok
      pics.push(await topShot(s, id + '-1-panel-closed-3-ways'))
      /* a row opened and cancelled */
      const cs = (await state(s)).m.toks.map(k => (k.match(/^p:([^{(]+)/) || [])[1]).find(c => c && c !== 'Saber')
      await rowTap(s, cs, 'p'); pics.push(await shot(s, id + '-2-row-open'))
      if (await vis(s, '#accEdCancel').count()) await hit(s, '#accEdCancel', 500)
      ok = (await keep('row-cancel')) && ok
      /* Ranger's access to 149 changed and saved, then the top bar's Undo, then Redo - the ticks and search unchanged */
      /* (WSOs unticked by its own chip, so Ranger, a pilot, shows; ticked again after) */
      await find(s, 'Rang'); await blur(s); await tick(s, 'seat:WSOs')
      await rowTap(s, 'Ranger', 'p')
      const before = (await openRow(s))?.lines
      const to = before?.[0]?.on === 'view' ? 'none' : 'view'
      if (await vis(s, lineBtn(149, to)).count()) { await hit(s, lineBtn(149, to), 300); await hit(s, '#accEdSave', 300) }
      const saved = await waitNote(s); pics.push(await shot(s, id + '-3-saved'))
      await hit(s, '#undoBtn', 900); const undone = await noteNow(s)
      await rowTap(s, 'Ranger', 'p'); const afterUndo = (await openRow(s))?.lines; if (await vis(s, '#accEdCancel').count()) await hit(s, '#accEdCancel', 400)
      steps.saveUndo = { before, to, saved, undone, afterUndo, page: stStr(await state(s)) }
      pics.push(await topShot(s, id + '-4-after-undo'))
      const undoOk = J(before) === J(afterUndo) && (await state(s)).find === 'Rang'
      /* the add form opened and cancelled, then Escape; the bell opened and shut; the ☰ menu (phone) opened and shut */
      await tick(s, 'seat:WSOs'); await find(s, 'r'); await blur(s)
      if (await vis(s, '#accAddOpen').count()) { await hit(s, '#accAddOpen', 500); await hit(s, '#accAddCancel', 500); await hit(s, '#accAddOpen', 500); await s.page.keyboard.press('Escape'); await sleep(400); steps.addEscape = { formOpenAfterEscape: (await state(s)).add }; if ((await state(s)).add) await hit(s, '#accAddCancel', 400) }
      ok = (await keep('add-form')) && ok
      await bellOpen(s); await bellClose(s); ok = (await keep('bell')) && ok
      if (dev === 'p') { await openBurger(s); await closeBurger(s); ok = (await keep('burger')) && ok }
      /* another Admin card and back */
      await adminCat(s, 'Squadrons'); await users(s); ok = (await keep('squadrons-and-back')) && ok
      pics.push(await topShot(s, id + '-5-still-narrowed'))
      /* the Showing line's Clear takes both away; narrowed again */
      if (await vis(s, '#accShowingClear').count()) { await hit(s, '#accShowingClear', 500); const x = await state(s); steps.showingClear = stStr(x) }
      await narrow(s)
      /* a pick and back: whole each time */
      await pick(s, 149); const x149 = await state(s); pics.push(await topShot(s, id + '-6-149'))
      await tick(s, 'seat:Pilots'); await pick(s, 142); const x142 = await state(s); pics.push(await topShot(s, id + '-7-142'))
      steps.pick149 = stStr(x149); steps.pick142 = stStr(x142)
      row(id + ' — the plain-user round on 142: the panel shut 3 ways, a row opened and cancelled, the add form, the bell' + (dev === 'p' ? ', the ☰ menu' : '') + ', another card and back: the narrowing kept; Save, Undo: Ranger as before; a pick and back: whole each time', pf(ok && undoOk && wholeVs(x149, B[149]) && wholeVs(x142, B[142])), steps, pics)
    } finally { await done(s) }
  }
}
await closeAll()
