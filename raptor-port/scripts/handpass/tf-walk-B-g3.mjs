/* walker B, group 3 — the Scheduler Board and the live faces: Fable S20 (board live), S21 (board's look: the word),
   S22 (board's OIL view on a weekend), Astra 20 (marks everywhere), Astra 21 / Fable S19 (live editing on a published
   and a draft day), Astra 24 (live Undo follows the wave). SIZE=D|P, ONLY=mon,tue,wed,thu,sat */
const T = await import('./tf-walk-B-lib.mjs')
const { L, log, pic, air, world, head, btns, openAir, closeAir, res, same, ro, ed, dayAir } = T
const SIZE = process.env.SIZE || 'D'
const ONLY = process.env.ONLY || ''
const on = k => !ONLY || ONLY.includes(k)
log('tf-walk-B-g3 v1', SIZE, ONLY)
const { b, p } = await L.world(SIZE)
const S = id => { p._scen = id }
const BA = (di, gi) => `#schedBoard [data-air="${di}|${gi}"]`
/* what the board draws for each wave's Traffic: button / word / nothing, with its mark */
const boardTr = (p, di) => p.evaluate(di => [...document.querySelectorAll('#schedBoard .sb-go-h')].filter(e => e.getBoundingClientRect().width > 0).map((h, i) => {
  const bt = h.querySelector('[data-air]'), wd = h.querySelector('.airw')
  const m = e => e ? (e.hasAttribute('data-aln') ? 'wait' + e.getAttribute('data-aln') : e.hasAttribute('data-alo') ? 'old' + e.getAttribute('data-alc') : e.hasAttribute('data-alc') ? 'new' + e.getAttribute('data-alc') : 'plain') : ''
  return `${i}:` + (bt ? 'BUTTON ' + m(bt) : wd ? 'WORD(' + wd.tagName + ') ' + m(wd) : 'none')
}), di)
const weekTr = (p, di, w = 'e') => p.evaluate(([di, w]) => [...document.querySelectorAll(`#${w}Week section.day[data-day="${di}"] .airbtn, #${w}Week section.day[data-day="${di}"] .airw`)].filter(e => e.getBoundingClientRect().width > 0).map(e => (e.hasAttribute('data-air') ? 'BUTTON ' : 'WORD ') + (e.hasAttribute('data-aln') ? 'wait' + e.getAttribute('data-aln') : e.hasAttribute('data-alo') ? 'old' + e.getAttribute('data-alc') : e.hasAttribute('data-alc') ? 'new' + e.getAttribute('data-alc') : 'plain') + ' ' + (getComputedStyle(e).textDecorationLine + ' ' + getComputedStyle(e).textDecorationStyle)), [di, w])
/* is the board's own bar pressable over the open window (the element at Undo's middle is Undo) */
const barFree = p => p.evaluate(() => { const u = document.getElementById('sbUndo'); if (!u) return 'no sbUndo'; const r = u.getBoundingClientRect(); if (!r.width) return 'sbUndo not shown'; const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e === u || u.contains(e) ? 'Undo on top' : 'covered by ' + (e && (e.id || e.className)) })
try {
  S('fx'); await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')

  if (on('mon')) {
    S('fx'); log('fixture', await T.fixtureAL2(p, 0))
    /* ---- S20: the board on the live published day ---- */
    S('S20')
    await L.openBoard(p, 0)
    const bt = await boardTr(p, 0)
    const r20 = await openAir(p, BA(0, 0)); const bar = await barFree(p); const p20 = await pic(p, 'S20', 'board-live-window')
    await closeAir(p)
    res(p, 'S20', ed(r20) && same(r20.lines, ['DRAFT ONE']) && bar === 'Undo on top' ? 'PASS' : 'FAIL', 'board, live published day: Traffic opens the editor on the working copy, the board\'s bar pressable above it', { boardTraffic: bt, window: r20, bar }, [p20])
    /* ---- S21: the board's look at an older version — the word, marked only where that version changed it ---- */
    S('S21')
    const out21 = {}, pics21 = []
    for (const v of ['Original', 'AL1', 'AL2']) {
      const lk = await T.lookAt(p, 0, v)
      const tr = await boardTr(p, 0)
      pics21.push(await pic(p, 'S21', 'board-look-' + v))
      /* press the word (or where it would be) and Enter on it */
      const wd = p.locator('#schedBoard .airw').filter({ visible: true }).first()
      let pressed = 'no word drawn'
      if (await wd.count()) {
        const bb = await wd.boundingBox()
        if (p.size === 'P') await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); else await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2)
        await L.wait(p, 500); pressed = (await air(p)).open ? 'WINDOW OPENED' : 'nothing opened'
        await wd.focus().catch(() => {}); await p.keyboard.press('Enter'); await L.wait(p, 400)
        pressed += ' / Enter: ' + ((await air(p)).open ? 'WINDOW OPENED' : 'nothing opened')
        pics21.push(await pic(p, 'S21', 'after-press-' + v))
        if ((await air(p)).open) await closeAir(p)
      }
      out21[v] = { look: lk, head: (await p.evaluate(() => (document.querySelector('#schedBoard .planselbtn') || {}).textContent || '')).trim(), traffic: tr, pressed }
    }
    await T.backLive(p, 0)
    const back = await boardTr(p, 0)
    const r21 = await openAir(p, BA(0, 0)); pics21.push(await pic(p, 'S21', 'back-live-window')); await closeAir(p)
    /* D3014: no Traffic button in a look; the word only on the wave that version changed (AL1 and AL2 changed WAVE 1 only) */
    const okLook = ['AL1', 'AL2'].every(v => /^0:WORD/.test(out21[v].traffic[0]) && /^1:none/.test(out21[v].traffic[1] || '1:none')) && Object.values(out21).every(o => !o.traffic.some(t => /BUTTON/.test(t)) && !/OPENED/.test(o.pressed))
    res(p, 'S21', okLook && ed(r21) && back.every(t => /BUTTON/.test(t)) ? 'PASS' : 'FAIL', 'board look: no Traffic button; the word, marked, only on WAVE 1 (changed in AL1 and AL2); a press or Enter opens nothing; back live the buttons return and edit', { looks: out21, backLive: back, window: r21 }, pics21)
    await L.closeBoard(p)
  }

  if (on('tue')) {
    /* ---- Astra 20: a Traffic-only AL1, an unrelated AL2, then Traffic waiting on WAVE 2 ---- */
    S('A20')
    await L.go(p, 'editsched')
    await T.setTraffic(p, 1, 0, ['T ORIG']); await T.setTraffic(p, 1, 1, ['T2 ORIG']); log('orig', (await L.publishDay(p, 1)).st)
    await T.setTraffic(p, 1, 0, ['T AL1']); log('al1', (await L.publishAL(p, 1)).st)
    await L.typeKey(p, 'dn:1.0', 'AL2 UNRELATED NOTE'); log('al2', (await L.publishAL(p, 1)).st)
    await T.setTraffic(p, 1, 1, ['T2 WAITING'])
    const r = {}, pics = []
    r.editWorking = await weekTr(p, 1); pics.push(await pic(p, 'A20', 'edit-working', `#eWeek section.day[data-day="1"] .airbtn`, 200))
    r.editWorkingW = [await openAir(p, dayAir(1, 0)), await (async () => { await closeAir(p); const x = await openAir(p, dayAir(1, 1)); await closeAir(p); return x })()].map(x => x.lines)
    await T.lookAt(p, 1, 'AL1'); r.editLookAL1 = await weekTr(p, 1); pics.push(await pic(p, 'A20', 'edit-look-al1', `#eWeek section.day[data-day="1"] .airbtn`, 200))
    r.editLookAL1W = (await openAir(p, dayAir(1, 0))).lines; await closeAir(p)
    await T.lookAt(p, 1, 'AL2'); r.editLookAL2 = await weekTr(p, 1); pics.push(await pic(p, 'A20', 'edit-look-al2', `#eWeek section.day[data-day="1"] .airbtn`, 200))
    r.editLookAL2W = (await openAir(p, dayAir(1, 0))).lines; await closeAir(p)
    await T.backLive(p, 1)
    await L.openBoard(p, 1); r.boardLive = await boardTr(p, 1); pics.push(await pic(p, 'A20', 'board-live'))
    await T.lookAt(p, 1, 'AL1'); r.boardLookAL1 = await boardTr(p, 1); pics.push(await pic(p, 'A20', 'board-look-al1'))
    await T.lookAt(p, 1, 'AL2'); r.boardLookAL2 = await boardTr(p, 1); pics.push(await pic(p, 'A20', 'board-look-al2'))
    await T.backLive(p, 1); await L.closeBoard(p)
    await L.go(p, 'viewsched')
    r.viewIssued = await weekTr(p, 1, 'v'); pics.push(await pic(p, 'A20', 'view-issued', `#vWeek section.day[data-day="1"] .airbtn`, 200))
    r.viewIssuedW = [(await openAir(p, dayAir(1, 0, 'v'))).lines]; await closeAir(p); r.viewIssuedW.push((await openAir(p, dayAir(1, 1, 'v'))).lines); await closeAir(p)
    const vsel = p.locator('#vWeek select[data-vwork="1"]').first()
    if (await vsel.count()) { await vsel.selectOption('working'); await L.wait(p, 500) }
    r.viewWorking = await weekTr(p, 1, 'v'); pics.push(await pic(p, 'A20', 'view-working', `#vWeek section.day[data-day="1"] .airbtn`, 200))
    r.viewWorkingW = [(await openAir(p, dayAir(1, 0, 'v'))).lines]; await closeAir(p); r.viewWorkingW.push((await openAir(p, dayAir(1, 1, 'v'))).lines); await closeAir(p)
    if (await vsel.count()) { await vsel.selectOption({ index: 0 }); await L.wait(p, 400) }
    await L.go(p, 'editsched')
    res(p, 'A20', 'RECORDED*', 'marks per face — judged by the host against D2976 / D3014 / D2970 / D2971 (WAVE 1 changed in AL1; AL2 unrelated; WAVE 2 waiting)', r, pics)
  }

  if (on('wed')) {
    /* ---- Astra 21 / Fable S19: live editing on a published day (Wednesday), Edit Schedule then the board ---- */
    S('A21')
    await L.go(p, 'editsched')
    await T.setTraffic(p, 2, 0, ['W L1', 'W L2', 'W L3']); log('orig', (await L.publishDay(p, 2)).st)
    const w0 = await world(p, 2)
    /* Edit Schedule: replace line 1, add a line, delete line 2, Done — each through the window */
    const r1 = await openAir(p, dayAir(2, 0))
    const b0 = p.locator('#airpop [data-airi="0"]'); await b0.click(); await b0.fill(''); await p.keyboard.type('W L1 NEW'); await p.locator('#airpop [data-airi="1"]').click(); await L.wait(p, 300)
    const wA = await world(p, 2)
    await p.locator('#airAdd').click(); await L.wait(p, 250); const b3 = p.locator('#airpop [data-airi="3"]'); await b3.click(); await b3.fill(''); await p.keyboard.type('W L4 ADDED'); await L.wait(p, 100)
    await p.locator('#airpop [data-airdel="1"]').click(); await L.wait(p, 400)
    const wB = await world(p, 2)
    await p.locator('#airDone').click(); await L.wait(p, 500)
    const wC = await world(p, 2); const p21a = await pic(p, 'A21', 'edit-after-done', dayAir(2, 0), 80)
    /* reopen from Edit Schedule, then from the board */
    const re1 = await openAir(p, dayAir(2, 0)); await closeAir(p)
    await L.openBoard(p, 2)
    const re2 = await openAir(p, BA(2, 0)); const p21b = await pic(p, 'A21', 'board-reopen')
    /* on the board: change the last line, Done */
    const lastI = re2.lines.length - 1
    const bl = p.locator(`#airpop [data-airi="${lastI}"]`); await bl.click(); await bl.fill(''); await p.keyboard.type('W L4 BOARD'); await p.locator('#airDone').click(); await L.wait(p, 500)
    const wD = await world(p, 2); const bt = await boardTr(p, 2)
    await L.closeBoard(p)
    await L.go(p, 'viewsched')
    const vi = await openAir(p, dayAir(2, 0, 'v')); const p21c = await pic(p, 'A21', 'view-issued'); await closeAir(p)
    const vsel = p.locator('#vWeek select[data-vwork="2"]').first(); let vw = {}
    if (await vsel.count()) { await vsel.selectOption('working'); await L.wait(p, 500); vw = await openAir(p, dayAir(2, 0, 'v')); await closeAir(p); await vsel.selectOption({ index: 0 }); await L.wait(p, 300) }
    const p21d = await pic(p, 'A21', 'view-after')
    await L.go(p, 'editsched')
    log('AL1', (await L.publishAL(p, 2)).st)
    await L.go(p, 'viewsched')
    const vi2 = await openAir(p, dayAir(2, 0, 'v')); const p21e = await pic(p, 'A21', 'view-issued-after-al1'); await closeAir(p)
    await L.go(p, 'editsched')
    const ok21 = ed(r1) && wA.waves[0].includes('W L1 NEW') && same(wC.waves[0], 'WAVE 1=[W L1 NEW / W L3 / W L4 ADDED]') && same(re1.lines, ['W L1 NEW', 'W L3', 'W L4 ADDED']) && ed(re2) && same(re2.lines, re1.lines)
      && wD.waves[0] === 'WAVE 1=[W L1 NEW / W L3 / W L4 BOARD]' && /wait/.test(wD.trs) && ro(vi) && same(vi.lines, ['W L1', 'W L2', 'W L3']) && ro(vw) && same(vw.lines, ['W L1 NEW', 'W L3', 'W L4 BOARD']) && same(vi2.lines, ['W L1 NEW', 'W L3', 'W L4 BOARD'])
    res(p, 'A21 / S19 published day', ok21 ? 'PASS' : 'FAIL', 'live editing on a published day: replace, add, delete on Edit Schedule, saved and marked waiting; the board\'s window lists the same and edits; View-only issued keeps the Original\'s lines until AL1 is published, the working draft lists the new ones; after AL1 the issued list advances',
      { before: w0.waves, afterReplace: wA.waves, afterAddDel: wB.waves, afterDone: wC, reopenEdit: re1.lines, reopenBoard: re2, boardTraffic: bt, afterBoardEdit: wD, viewIssued: vi, viewWorking: vw, viewIssuedAfterAL1: vi2 }, [p21a, p21b, p21c, p21d, p21e])

    /* ---- S19 rest: ✕ and Escape mid-line; Undo / Redo from the bar with the window open re-reads the list ---- */
    S('S19')
    const s0 = await world(p, 2)
    await openAir(p, dayAir(2, 0))
    const e0 = p.locator('#airpop [data-airi="0"]'); await e0.click(); await p.keyboard.press('End'); await p.keyboard.type(' ESC'); await p.keyboard.press('Escape'); await L.wait(p, 500)
    const afterEsc = { air: await air(p), world: await world(p, 2) }; const p19a = await pic(p, 'S19', 'after-escape')
    if (afterEsc.air.open) await closeAir(p)
    await openAir(p, dayAir(2, 0))
    const x0 = p.locator('#airpop [data-airi="1"]'); await x0.click(); await p.keyboard.press('End'); await p.keyboard.type(' X');
    await p.locator('#airClose').click(); await L.wait(p, 500)
    const afterX = await world(p, 2); const p19b = await pic(p, 'S19', 'after-close-x', dayAir(2, 0), 80)
    /* Undo / Redo from the top bar with the window open */
    const before = await openAir(p, dayAir(2, 0))
    const u = await T.undo(p); const afterU = await air(p); const p19c = await pic(p, 'S19', 'undo-window-open')
    const rd = await T.redo(p); const afterR = await air(p); const p19d = await pic(p, 'S19', 'redo-window-open')
    if ((await air(p)).open) await closeAir(p)
    res(p, 'S19 Escape / ✕ mid-line', afterEsc.world.waves[0].includes('ESC') && afterX.waves[0].includes(' X') ? 'PASS' : 'RECORDED', 'Escape mid-line and the head\'s ✕ mid-line — is the half-typed text saved to the working copy?', { start: s0.waves, afterEsc, afterX: afterX.waves }, [p19a, p19b])
    res(p, 'S19 Undo/Redo with the window open (D1645)', u === 'ok' && rd === 'ok' && afterU.open && afterR.open && !same(afterU.lines, before.lines) && same(afterR.lines, before.lines) ? 'PASS' : 'FAIL', 'the bar\'s Undo and Redo pressed with the live window open: the window stays and re-reads its list', { before: before.lines, undo: u, afterUndo: afterU, redo: rd, afterRedo: afterR }, [p19c, p19d])
  }

  if (on('thu')) {
    /* ---- S19 on a draft day + Astra 24: live Undo follows the wave (Thursday, never published) ---- */
    S('S19d')
    await L.go(p, 'editsched')
    await T.setTraffic(p, 3, 0, ['TH W1']); await T.setTraffic(p, 3, 1, ['TH W2'])
    const d0 = await world(p, 3)
    const rd = await openAir(p, dayAir(3, 1)); const pd = await pic(p, 'S19d', 'draft-window'); await closeAir(p)
    res(p, 'S19 draft day', ed(rd) && same(rd.lines, ['TH W2']) && !/wait|new|old/.test(d0.trs) ? 'PASS' : 'FAIL', 'a never-published day: the editor, the lines typed, no amendment marks', { world: d0, window: rd }, [pd])
    S('A24')
    /* move WAVE 2 above WAVE 1 on the board, open its live Traffic, Undo / Redo the move with the window open */
    await L.openBoard(p, 3)
    const mv = await T.moveWave(p, 3, 1, 0); log('move', mv)
    const o1 = await openAir(p, BA(3, 0)); const pa = await pic(p, 'A24', 'moved-wave-window')
    const u1 = await T.undo(p); const au = await air(p); const pb = await pic(p, 'A24', 'after-undo-move')
    const r1 = await T.redo(p); const ar = await air(p); const pc = await pic(p, 'A24', 'after-redo-move')
    if ((await air(p)).open) await closeAir(p)
    res(p, 'A24 move', mv.moved && same(o1.lines, ['TH W2']) && (!au.open || same(au.lines, ['TH W2'])) && (!ar.open || same(ar.lines, ['TH W2'])) ? 'PASS' : 'FAIL', 'the moved wave\'s window keeps its own traffic (TH W2) through Undo and Redo of the move — never the wave now in its place', { move: mv, opened: o1, undo: u1, afterUndo: au, redo: r1, afterRedo: ar, waves: (await world(p, 3)).waves }, [pa, pb, pc])
    /* add a wave, open its Traffic, Undo its creation */
    const g = await T.addWave(p, 3)
    const o2 = await openAir(p, BA(3, g)); const pd2 = await pic(p, 'A24', 'new-wave-window')
    const u2 = await T.undo(p); const au2 = await air(p); const pe = await pic(p, 'A24', 'after-undo-add')
    if (au2.open) await closeAir(p)
    res(p, 'A24 add', o2.open && u2 === 'ok' && !au2.open ? 'PASS' : 'FAIL', 'a new wave\'s window, then Undo of the wave\'s creation: the window closes (its wave is gone)', { added: g, opened: o2, undo: u2, afterUndo: au2, waves: (await world(p, 3)).waves }, [pd2, pe])
    /* Undo a traffic edit, then type a replacement: the right wave changes, from the value now shown */
    const w1i = await p.evaluate(() => window.DAYS[3].waves.findIndex(w => (w.traffic || []).includes('TH W1')))
    await openAir(p, BA(3, w1i))
    const e = p.locator('#airpop [data-airi="0"]'); await e.click(); await e.fill(''); await p.keyboard.type('TH W1 EDIT'); await p.locator('#airDone').click(); await L.wait(p, 400)
    await openAir(p, BA(3, w1i))
    const u3 = await T.undo(p); const au3 = await air(p)
    const e2 = p.locator('#airpop [data-airi="0"]'); let typed = 'no box'
    if (await e2.count()) { await e2.click(); await p.keyboard.press('End'); await p.keyboard.type(' +R'); await p.locator('#airDone').click(); await L.wait(p, 400); typed = 'ok' }
    const w3 = await world(p, 3); const pf = await pic(p, 'A24', 'after-undo-then-type')
    res(p, 'A24 undo then type', u3 === 'ok' && same(au3.lines, ['TH W1']) && w3.waves.some(x => x.includes('[TH W1 +R]')) && w3.waves.some(x => x.includes('[TH W2]')) ? 'PASS' : 'FAIL', 'Undo a traffic edit with the window open, then type: the edit starts from the value now shown (TH W1) and lands on the same wave', { undo: u3, afterUndo: au3, typed, waves: w3.waves }, [pf])
    await L.closeBoard(p)
  }

  if (on('sat')) {
    /* ---- S22: the board's OIL view on a weekend day: no Traffic drawn ---- */
    S('S22')
    await L.openBoard(p, 5)
    const g = await T.addWave(p, 5)
    log(await T.setTraffic(p, 5, g, ['SAT ONE']))
    const before = await boardTr(p, 5)
    let oil = 'no OIL button'
    const ob = p.locator('#sbOil').filter({ visible: true }).first()
    if (await ob.count()) { await ob.click(); await L.wait(p, 700); oil = 'on' }
    else {
      /* a phone keeps OIL Earn behind the ⋯ button in the bar's second row */
      const more = p.locator('#schedBoard button').filter({ hasText: /⋯|…/ }).filter({ visible: true }).first()
      if (await more.count()) { await more.click(); await L.wait(p, 400); await pic(p, 'S22', 'more-menu'); const oe = p.locator('button, [role=menuitem]').filter({ hasText: /OIL/ }).filter({ visible: true }).first(); if (await oe.count()) { await oe.click(); await L.wait(p, 700); oil = 'on (⋯ menu)' } }
    }
    const inOil = await boardTr(p, 5); const pa = await pic(p, 'S22', 'oil-view')
    const isOil = await p.evaluate(() => !!document.querySelector('#schedBoard [data-oilitem]'))
    res(p, 'S22', isOil && inOil.every(t => /none/.test(t)) && before.some(t => /BUTTON/.test(t)) ? 'PASS' : (isOil ? 'FAIL' : 'NOT REACHED'), 'board OIL view on Saturday: no Traffic button or word drawn; outside the view the button is there', { before, oil, isOil, inOil }, [pa])
    if (oil.startsWith('on') && await ob.count()) { await ob.click(); await L.wait(p, 500) }
    await L.closeBoard(p)
  }
} catch (e) { log('SCRIPT ERROR', String(e.stack || e)); await pic(p, 'err', 'g3') }
log('errors', p.errs)
await b.close()
