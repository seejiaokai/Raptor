/* walker B, group 1 — Edit Schedule's looks at older versions over the Original / AL1 / AL2 fixture with "DRAFT ONE"
   waiting: Astra 3 (Fable S9, S11), S10 (nothing typed lands), Astra 9 (live ↔ frozen openings), S13 (back to live
   edits), S29 (half-typed line then the plans selector), S15 / S16 (a look on one day, another day live / looked at),
   S37 (AL3, each AL changed WAVE 1), S14 (Load onto working copy). SIZE=D|P */
const T = await import('./tf-walk-B-lib.mjs')
const { L, log, pic, air, world, head, openAir, closeAir, res, same, ro, ed, dayAir } = T
const SIZE = process.env.SIZE || 'D'
log('tf-walk-B-g1 v1', SIZE)
const { b, p } = await L.world(SIZE)
const S = id => { p._scen = id }
const W1 = dayAir(0, 0), W2 = dayAir(0, 1)
try {
  S('fx'); await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
  log('fixture', await T.fixtureAL2(p, 0))
  const w0 = await world(p, 0); log('world0', w0)
  log('head live', await head(p, 0))

  /* ---- Astra 3 / S9 / S11: a look at each issued version, each wave's window ---- */
  S('A3')
  const want = { Original: ['ORIG ONE', 'ORIG TWO'], AL1: ['AL1 ONE', 'ORIG TWO'], AL2: ['AL2 ONE', 'ORIG TWO'] }
  for (const v of ['Original', 'AL1', 'AL2']) {
    const lk = await T.lookAt(p, 0, v)
    const h = await head(p, 0)
    const r1 = await openAir(p, W1); const p1 = await pic(p, 'A3', `${v}-W1`)
    await closeAir(p)
    const r2 = await openAir(p, W2); const p2 = await pic(p, 'A3', `${v}-W2`)
    await closeAir(p)
    const ok = r1.open && r2.open && same(r1.lines, [want[v][0]]) && same(r2.lines, [want[v][1]]) && ro(r1) && ro(r2)
    res(p, `A3/S9/S11 look ${v}`, 'RECORDED', `reading A: a look at ${v} — W1 and W2 windows (expected under A: ${want[v].join(' | ')}, read only)`,
      { look: lk, head: h, W1: r1, W2: r2, matchesReadingA: ok }, [p1, p2])
  }
  /* S10 — in the look at the Original, try to type, paste, Tab, Enter, Space; then back to live and compare */
  S('S10')
  const liveBefore = await world(p, 0)
  await T.lookAt(p, 0, 'Original')
  const before = await world(p, 0)
  const r = await openAir(p, W1)
  const line = p.locator('#airBody .airview > div').first()
  if (await line.count()) { await line.click(); await L.wait(p, 150) }
  await p.keyboard.type('ZZZ'); await p.keyboard.press('Control+V'); await p.keyboard.press('Enter'); await p.keyboard.press('Space')
  const tabs = []
  for (let i = 0; i < 4; i++) { await p.keyboard.press('Tab'); await L.wait(p, 80); tabs.push(await p.evaluate(() => { const a = document.activeElement; return a ? a.tagName + '#' + a.id + '.' + String(a.className).slice(0, 20) + (a.closest('#airpop') ? ' (in window)' : '') : '' })) }
  const after1 = await air(p); const ps1 = await pic(p, 'S10', 'after-typing')
  const pasted = await p.evaluate(() => { const ev = new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: new DataTransfer() }); ev.clipboardData.setData('text/plain', 'PASTED'); const t = document.querySelector('#airBody') || document.body; t.dispatchEvent(ev); return ev.defaultPrevented })
  await closeAir(p)
  const inLook = await world(p, 0)
  const bl = await T.backLive(p, 0)
  const afterLive = await world(p, 0)
  const ps2 = await pic(p, 'S10', 'back-live-head', '#eWeek section.day[data-day="0"] .day-head', 10)
  /* compared with the live day as it stood before the look (a look draws no waiting marks and no sign-off boxes) */
  const noWrite = same(liveBefore, afterLive)
  const anyZ = JSON.stringify(afterLive).includes('ZZZ') || JSON.stringify(afterLive).includes('PASTED')
  res(p, 'S10', 'RECORDED', 'reading A: typing, paste, Enter, Space, Tab in the look\'s window, then ← Back to live copy: does anything land?',
    { window: r, afterTyping: after1, tabs, pasteDispatchedPrevented: pasted, backLive: bl, liveBefore, inLook, afterLive, landedNothing: noWrite && !anyZ }, [ps1, ps2])

  /* ---- Astra 9: live ↔ frozen openings of the same wave, both orders ---- */
  S('A9')
  const seq = []
  const step = async (what, fn) => { await fn(); const rr = await openAir(p, W1); const pp = await pic(p, 'A9', what); await closeAir(p); seq.push({ what, title: rr.title, lines: rr.lines, editable: ed(rr), readOnly: ro(rr), pic: pp }) }
  await step('live-1', async () => {})
  await step('look-AL1', async () => { await T.lookAt(p, 0, 'AL1') })
  await step('live-2', async () => { await T.backLive(p, 0) })
  await step('look-Original', async () => { await T.lookAt(p, 0, 'Original') })
  await step('live-3', async () => { await T.backLive(p, 0) })
  const okA9 = seq.filter(s => s.what.startsWith('live')).every(s => s.editable && same(s.lines, ['DRAFT ONE']))
  res(p, 'A9 Edit Schedule live parts', okA9 ? 'PASS' : 'FAIL', 'the live openings between looks are the editor, listing the working copy (DRAFT ONE)', seq.filter(s => s.what.startsWith('live')), seq.filter(s => s.what.startsWith('live')).map(s => s.pic))
  res(p, 'A9 Edit Schedule look parts', 'RECORDED', 'reading A: the look openings between live ones', seq.filter(s => s.what.startsWith('look')), seq.filter(s => s.what.startsWith('look')).map(s => s.pic))
  /* the View-only half, as the admin: issued then working draft then back to Edit Schedule live */
  await L.go(p, 'viewsched')
  const vi = await openAir(p, dayAir(0, 0, 'v')); const pv1 = await pic(p, 'A9', 'view-issued'); await closeAir(p)
  const vsel = p.locator('#vWeek select[data-vwork="0"]').first()
  let vw = { open: false, why: 'no working-draft picker' }, pv2 = ''
  if (await vsel.count()) { await vsel.selectOption('working'); await L.wait(p, 500); vw = await openAir(p, dayAir(0, 0, 'v')); pv2 = await pic(p, 'A9', 'view-working'); await closeAir(p); await vsel.selectOption({ index: 0 }).catch(() => {}); await L.wait(p, 400) }
  await L.go(p, 'editsched')
  const back = await openAir(p, W1); const pv3 = await pic(p, 'A9', 'edit-after-view'); await closeAir(p)
  const okV = ro(vi) && same(vi.lines, ['AL2 ONE']) && ro(vw) && same(vw.lines, ['DRAFT ONE']) && ed(back) && same(back.lines, ['DRAFT ONE'])
  res(p, 'A9 View-only and back', okV ? 'PASS' : 'FAIL', 'admin on View-only: issued AL2 ONE read only, working draft DRAFT ONE read only; back on Edit Schedule the editor again', { vi, vw, back }, [pv1, pv2, pv3])
  const w9 = await world(p, 0)
  res(p, 'A9 nothing written', same(w9.waves, w0.waves) && w9.pendText === w0.pendText && w9.elog === w0.elog ? 'PASS' : 'FAIL', 'merely opening and closing wrote nothing', { w0, w9 })

  /* ---- S13: back from the look, the editor again; a line typed is saved, marked, one Undo takes it back ---- */
  S('S13')
  const b13 = await world(p, 0)
  const r13 = await openAir(p, W1)
  await p.locator('#airAdd').click(); await L.wait(p, 250)
  const mid13 = await world(p, 0)
  const nb = p.locator('#airpop [data-airi="1"]'); await nb.click(); await nb.fill(''); await p.keyboard.type('S13 LINE'); await L.wait(p, 100)
  await p.locator('#airDone').click(); await L.wait(p, 600)
  const a13 = await world(p, 0); const p13 = await pic(p, 'S13', 'after-type', W1, 60)
  const u13 = await T.undo(p); const c13 = await world(p, 0); const p13b = await pic(p, 'S13', 'after-undo1', W1, 60)
  const u13b = await T.undo(p); const d13 = await world(p, 0); const p13c = await pic(p, 'S13', 'after-undo2', W1, 60)
  const ok13 = ed(r13) && same(r13.lines, ['DRAFT ONE']) && a13.waves[0].includes('S13 LINE') && /wait/.test(a13.trs.split(';')[0]) && !c13.waves[0].includes('S13 LINE') && same(d13.waves, b13.waves)
  res(p, 'S13', ok13 ? 'PASS' : 'FAIL', 'live editor after a look; typed line saved, Traffic marked waiting; Undo takes the typing back (Add row is its own step, so a second Undo takes the row)', { opened: r13, before: b13, afterAddRow: mid13, after: a13, undo: u13, afterUndo1: c13, undo2: u13b, afterUndo2: d13 }, [p13, p13b, p13c])

  /* ---- S29: a half-typed line, then the plans selector pressed ---- */
  S('S29')
  const b29 = await world(p, 0)
  await openAir(p, W1)
  await p.locator('#airAdd').click(); await L.wait(p, 250)
  const hb = p.locator('#airpop [data-airi="1"]'); await hb.click(); await hb.fill(''); await p.keyboard.type('HALF TYPED'); await L.wait(p, 100)
  const p29a = await pic(p, 'S29', 'half-typed')
  /* press the plans selector itself (a real press — the box is never left first) */
  const ps = p.locator('#eWeek [data-planmenu="0"]').filter({ visible: true }).first()
  /* a person scrolls the selector into sight first (the wheel, no press) */
  await ps.evaluate(e => e.scrollIntoView({ block: 'center' })); await L.wait(p, 300)
  const p29s = await pic(p, 'S29', 'selector-in-sight')
  const bx = await ps.boundingBox().catch(() => null)
  let first = 'no box'
  if (bx) { if (p.size === 'P') await p.touchscreen.tap(bx.x + bx.width / 2, bx.y + bx.height / 2); else await p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); await L.wait(p, 500) }
  const afterFirst = { pressedAt: bx, focus: await p.evaluate(() => document.activeElement && (document.activeElement.tagName + ' ' + (document.activeElement.getAttribute('data-airi') || ''))), air: await air(p), menu: await p.evaluate(() => [...document.querySelectorAll('.wavemenu')].some(e => e.getBoundingClientRect().width > 0)), world: await world(p, 0) }
  const p29b = await pic(p, 'S29', 'after-first-press')
  await p.keyboard.press('Escape'); await L.wait(p, 300)
  const lk29 = await T.lookAt(p, 0, 'Original')
  const r29 = await openAir(p, W1); const p29c = await pic(p, 'S29', 'look-original'); await closeAir(p)
  await T.backLive(p, 0)
  const a29 = await world(p, 0)
  res(p, 'S29', afterFirst.world.waves[0].includes('HALF TYPED') && !afterFirst.air.open && same(r29.lines, ['ORIG ONE']) && !a29.waves.join().includes('ORIG ONE') ? 'PASS' : 'FAIL',
    'half-typed line then the plans selector: the first press closes the window and saves the line to the working copy; the look then shows the Original\'s list',
    { before: b29, afterFirst, look: lk29, lookWindow: r29, after: a29 }, [p29a, p29s, p29b, p29c])
  /* take the half-typed line and its row back with the bar's Undo, so the working copy is DRAFT ONE again */
  for (let i = 0; i < 4; i++) { const w = await world(p, 0); if (same(w.waves, b29.waves)) break; log('S29 undo', await T.undo(p)) }
  log('S29 after undo', await world(p, 0))

  /* ---- S15: a look on Monday; Tuesday stays live ---- */
  S('S15')
  await T.lookAt(p, 0, 'Original')
  const tueBefore = await world(p, 1)
  const r15 = await openAir(p, dayAir(1, 0)); const p15 = await pic(p, 'S15', 'tue-window')
  const hmon = await head(p, 0)
  await closeAir(p)
  res(p, 'S15', ed(r15) && /Traffic · WAVE 1/.test(r15.title) ? 'PASS' : 'FAIL', 'Monday looked at (Original); Tuesday\'s Traffic is the live editor on Tuesday\'s working copy', { mondayHead: hmon, tue: r15, tueWorking: tueBefore.waves }, [p15])
  await T.backLive(p, 0)

  /* ---- S16: Tuesday published with an AL1; Monday on its Original, Tuesday on its AL1, both at once ---- */
  S('S16')
  await T.setTraffic(p, 1, 0, ['TUE ORIG']); await L.publishDay(p, 1)
  await T.setTraffic(p, 1, 0, ['TUE AL1']); await L.publishAL(p, 1)
  await T.setTraffic(p, 1, 0, ['TUE DRAFT'])
  await T.lookAt(p, 0, 'Original'); await T.lookAt(p, 1, 'AL1')
  const hm = await head(p, 0), ht = await head(p, 1)
  const m16 = await openAir(p, W1); const p16a = await pic(p, 'S16', 'mon-original'); await closeAir(p)
  const t16 = await openAir(p, dayAir(1, 0)); const p16b = await pic(p, 'S16', 'tue-al1'); await closeAir(p)
  const m16b = await openAir(p, W1); await closeAir(p)
  res(p, 'S16', 'RECORDED', 'reading A: two looks at once — Monday Original, Tuesday AL1 (expected ORIG ONE / TUE AL1, read only)', { hm, ht, mon: m16, tue: t16, monAgain: m16b, matches: same(m16.lines, ['ORIG ONE']) && same(t16.lines, ['TUE AL1']) && ro(m16) && ro(t16) && same(m16b.lines, ['ORIG ONE']) }, [p16a, p16b])
  await T.backLive(p, 0); await T.backLive(p, 1)

  /* ---- S37: Monday at AL3 where AL1, AL2, AL3 each changed WAVE 1 ---- */
  S('S37')
  await T.setTraffic(p, 0, 0, ['AL3 ONE']); log('AL3', (await L.publishAL(p, 0)).st)
  await T.setTraffic(p, 0, 0, ['DRAFT AFTER AL3'])
  const got = {}
  const pics37 = []
  for (const v of ['Original', 'AL1', 'AL2', 'AL3']) {
    await T.lookAt(p, 0, v); const rr = await openAir(p, W1); pics37.push(await pic(p, 'S37', 'look-' + v)); await closeAir(p); got[v] = { lines: rr.lines, ro: ro(rr), head: await head(p, 0) }
  }
  await T.backLive(p, 0)
  res(p, 'S37 Edit Schedule looks', 'RECORDED', 'reading A: looks at Original, AL1, AL2, AL3 — each its own WAVE 1 lines (ORIG ONE, AL1 ONE, AL2 ONE, AL3 ONE)', got, pics37)
  await L.go(p, 'viewsched')
  const v37 = await openAir(p, dayAir(0, 0, 'v')); const p37v = await pic(p, 'S37', 'view-issued'); await closeAir(p)
  res(p, 'S37 View-only issued', ro(v37) && same(v37.lines, ['AL3 ONE']) ? 'PASS' : 'FAIL', 'View-only issued face (admin) at AL3 lists AL3 ONE, read only, not DRAFT AFTER AL3', { v37, head: await head(p, 0, 'v') }, [p37v])
  await L.go(p, 'editsched')

  /* ---- S14: from the look, Load onto working copy (Original), confirmed; then the editor lists the Original's lines ---- */
  S('S14')
  await T.lookAt(p, 0, 'Original')
  const rs = p.locator('#eWeek [data-restore="0"]').filter({ visible: true }).first()
  const t1 = await rs.textContent().catch(() => 'none')
  await rs.click(); await L.wait(p, 600)
  const rs2 = p.locator('#eWeek [data-restore="0"]').filter({ visible: true }).first()
  let t2 = ''
  if (await rs2.count()) { t2 = await rs2.textContent(); await rs2.click(); await L.wait(p, 900) }
  const note14 = await L.note(p)
  const r14 = await openAir(p, W1); const p14 = await pic(p, 'S14', 'after-load-window'); await closeAir(p)
  const r14b = await openAir(p, W2); await closeAir(p)
  res(p, 'S14', ed(r14) && same(r14.lines, ['ORIG ONE']) && same(r14b.lines, ['ORIG TWO']) ? 'PASS' : 'FAIL', 'Load onto working copy (Original) confirmed; WAVE 1\'s window is the editor listing ORIG ONE', { firstButton: t1, armed: t2, note: note14, head: await head(p, 0), W1: r14, W2: r14b }, [p14])
} catch (e) { log('SCRIPT ERROR', String(e.stack || e)); await pic(p, 'err', 'g1') }
log('errors', p.errs)
await b.close()
