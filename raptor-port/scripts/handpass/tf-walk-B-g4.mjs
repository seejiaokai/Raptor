/* walker B, group 4 — Undo, Redo and Unpublish under a window, and saved plans: Astra 10 / Fable S28 (Undo under a
   look's window), Astra 11 (Undo removes the publication), Astra 12 (Unpublish, republish), Astra 32 / Fable F1 (a
   saved plan looked at). SIZE=D|P, ONLY=a10,a11,a12,f1 */
const T = await import('./tf-walk-B-lib.mjs')
const { L, log, pic, air, world, head, btns, openAir, closeAir, res, same, ro, ed, dayAir } = T
const SIZE = process.env.SIZE || 'D'
const ONLY = process.env.ONLY || ''
const on = k => !ONLY || ONLY.split(',').includes(k)
log('tf-walk-B-g4 v1', SIZE, ONLY)
const { b, p } = await L.world(SIZE)
const S = id => { p._scen = id }
/* a bar press with a picture right after it (~60 ms) and the settled one */
async function barPress(id, scen, what) {
  const el = p.locator(id).filter({ visible: true }).first()
  if (!(await el.count())) return { pressed: 'no ' + id }
  if (await el.isDisabled()) return { pressed: 'disabled ' + id, pic: await pic(p, scen, what + '-disabled') }
  const bb = await el.boundingBox()
  if (p.size === 'P') await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); else await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2)
  await L.wait(p, 60); const quick = await air(p); const p1 = await pic(p, scen, what + '-60ms')
  await L.wait(p, 700); const settled = await air(p); const p2 = await pic(p, scen, what + '-settled')
  return { pressed: 'ok', quick, settled, pics: [p1, p2] }
}
const lookLabel = (di) => p.evaluate(di => { const b = document.querySelector(`#eWeek [data-planmenu="${di}"]`); return b ? b.textContent.replace(/\s+/g, ' ').trim() : '' }, di)
try {
  S('fx'); await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')

  if (on('a10')) {
    S('fx'); log('fixture', await T.fixtureAL2(p, 0))
    /* ---- Astra 10 / Fable S28: the bar's Undo and Redo with a look's window open ---- */
    S('A10')
    const cases = []
    /* (a) the last action a traffic edit (DRAFT ONE) */
    const w0 = await world(p, 0)
    await T.lookAt(p, 0, 'AL2'); const o = await openAir(p, dayAir(0, 0))
    const u = await barPress('#undoBtn', 'A10', 'a-undo'); const wu = await world(p, 0); const lu = await lookLabel(0)
    const r = await barPress('#redoBtn', 'A10', 'a-redo'); const wr = await world(p, 0); const lr = await lookLabel(0)
    if ((await air(p)).open) await closeAir(p)
    cases.push({ last: 'traffic edit', opened: o, undo: { ...u, waves: wu.waves, look: lu }, redo: { ...r, waves: wr.waves, look: lr } })
    await T.backLive(p, 0)
    /* (b) the last action a wave move (on the board), (c) a wave removal — each then the look, the window, Undo, Redo */
    for (const kind of ['move', 'delete']) {
      let done
      if (kind === 'move') done = await T.moveWave(p, 0, 1, 0)
      else done = await T.delWave(p, 0, 1)
      await L.closeBoard(p)
      const before = await world(p, 0)
      await T.lookAt(p, 0, 'AL2'); const oo = await openAir(p, dayAir(0, kind === 'move' ? 0 : 1))
      const uu = await barPress('#undoBtn', 'A10', kind + '-undo'); const wu2 = await world(p, 0); const lu2 = await lookLabel(0)
      const rr = await barPress('#redoBtn', 'A10', kind + '-redo'); const wr2 = await world(p, 0); const lr2 = await lookLabel(0)
      if ((await air(p)).open) await closeAir(p)
      cases.push({ last: 'wave ' + kind, made: done, before: before.waves, opened: oo, undo: { ...uu, waves: wu2.waves, look: lu2 }, redo: { ...rr, waves: wr2.waves, look: lr2 } })
      await T.backLive(p, 0)
      /* put the wave back for the next case */
      if (kind === 'move') { const und = await T.undo(p); log('reset move', und, (await world(p, 0)).waves) }
    }
    const bad = cases.some(c => [c.undo.quick, c.undo.settled, c.redo.quick, c.redo.settled].some(a => a && a.open && (!ro(a) || a.lines.some(l => /DRAFT/.test(l)))))
    res(p, 'A10 / S28', bad ? 'FAIL' : 'RECORDED', 'Edit Schedule look at AL2 with its window open; the top bar\'s Undo then Redo, the last action a traffic edit / a wave move / a wave removal — does the window keep AL2\'s list, read only, and the working copy alone change?', cases, cases.flatMap(c => [...(c.undo.pics || []), ...(c.redo.pics || [])]))
  }

  if (on('a11')) {
    /* ---- Astra 11: Undo takes back the publication itself, with that version's window open ---- */
    S('A11')
    await L.go(p, 'editsched')
    const out = []
    /* (a) an AL: Tuesday Original, then AL1 published as the last change */
    await T.setTraffic(p, 1, 0, ['T ORIG']); await L.publishDay(p, 1)
    await T.setTraffic(p, 1, 0, ['T AL1']); log('AL1', (await L.publishAL(p, 1)).st)
    await T.lookAt(p, 1, 'AL1'); const oa = await openAir(p, dayAir(1, 0)); const ha = await lookLabel(1)
    const ua = await barPress('#undoBtn', 'A11', 'al1-undo'); const sta = await L.dayState(p, 1); const la = await lookLabel(1); const hda = await head(p, 1)
    const ra = await barPress('#redoBtn', 'A11', 'al1-redo'); const stra = await L.dayState(p, 1); const lra = await lookLabel(1)
    if ((await air(p)).open) await closeAir(p)
    const lk = await T.lookAt(p, 1, 'AL1'); const reo = await openAir(p, dayAir(1, 0)); const preo = await pic(p, 'A11', 'al1-reopen'); await closeAir(p)
    out.push({ version: 'AL1', opened: oa, lookBefore: ha, undo: ua, afterUndo: { state: sta, look: la, head: hda }, redo: ra, afterRedo: { state: stra, look: lra }, reopenLook: lk, reopen: reo })
    await T.backLive(p, 1)
    /* (b) the Original: Wednesday published as the last change */
    await T.setTraffic(p, 2, 0, ['W ORIG']); log('W orig', (await L.publishDay(p, 2)).st)
    await T.lookAt(p, 2, 'Original'); const ob = await openAir(p, dayAir(2, 0)); const hb = await lookLabel(2)
    const ub = await barPress('#undoBtn', 'A11', 'orig-undo'); const stb = await L.dayState(p, 2); const lb = await lookLabel(2); const hdb = await head(p, 2)
    const rb = await barPress('#redoBtn', 'A11', 'orig-redo'); const strb = await L.dayState(p, 2); const lrb = await lookLabel(2)
    if ((await air(p)).open) await closeAir(p)
    const lk2 = await T.lookAt(p, 2, 'Original'); const reo2 = await openAir(p, dayAir(2, 0)); const preo2 = await pic(p, 'A11', 'orig-reopen'); await closeAir(p)
    out.push({ version: 'Original', opened: ob, lookBefore: hb, undo: ub, afterUndo: { state: stb, look: lb, head: hdb }, redo: rb, afterRedo: { state: strb, look: lrb }, reopenLook: lk2, reopen: reo2 })
    await T.backLive(p, 2)
    const flash = out.some(o => [o.undo.quick, o.undo.settled].some(a => a && a.open && a.lines.some(l => !/^(T AL1|W ORIG)$/.test(l))))
    res(p, 'A11', flash ? 'FAIL' : 'RECORDED', 'Undo of the publication with that version\'s window open: does the window close without showing live lines, does the page leave the look; Redo and a fresh press read the restored publication', out, out.flatMap(o => [...(o.undo.pics || []), ...(o.redo.pics || [])]).concat([preo, preo2]))
  }

  if (on('a12')) {
    /* ---- Astra 12: Unpublish with the Traffic window open; republish (Thursday: AL2, then a separate Original) ---- */
    S('A12')
    await L.go(p, 'editsched')
    await T.setTraffic(p, 3, 0, ['U ORIG']); await L.publishDay(p, 3)
    await T.setTraffic(p, 3, 0, ['U AL1']); await L.publishAL(p, 3)
    await T.setTraffic(p, 3, 0, ['U AL2']); log('U AL2', (await L.publishAL(p, 3)).st)
    const steps = []
    /* the live editor open, then the day's Unpublish pressed — each press recorded */
    const o = await openAir(p, dayAir(3, 0))
    for (let i = 0; i < 3; i++) {
      const un = p.locator('#eWeek [data-unpub="3"]').filter({ visible: true }).first()
      if (!(await un.count())) { steps.push({ press: i, unpub: 'no Unpublish button' }); break }
      await un.evaluate(e => e.scrollIntoView({ block: 'center' })); await L.wait(p, 200)
      const bb = await un.boundingBox(); const label = (await un.textContent()).trim()
      if (p.size === 'P') await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); else await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2)
      await L.wait(p, 60); const quick = await air(p); const pq = await pic(p, 'A12', `unpub-press${i}-60ms`)
      await L.wait(p, 700)
      steps.push({ press: i, label, quick, after: await air(p), state: await L.dayState(p, 3), note: await L.note(p), pics: [pq, await pic(p, 'A12', `unpub-press${i}-settled`)] })
      if ((await L.dayState(p, 3)).als.length < 2) break
    }
    const afterUn = await world(p, 3)
    const reo = await openAir(p, dayAir(3, 0)); const preo = await pic(p, 'A12', 'reopen-after-unpub'); await closeAir(p)
    /* the member's View-only Sched afterwards (role changed in place) */
    await p.evaluate(() => window.raptorRole && window.raptorRole('member')); await L.wait(p, 400); await L.go(p, 'viewsched')
    const mv = await openAir(p, dayAir(3, 0, 'v')); const pmv = await pic(p, 'A12', 'member-view-after-unpub'); const mh = await head(p, 3, 'v'); await closeAir(p)
    await p.evaluate(() => window.raptorRole && window.raptorRole('admin')); await L.wait(p, 400); await L.go(p, 'editsched')
    /* republish with different traffic, reusing the withdrawn number */
    await T.setTraffic(p, 3, 0, ['U REPUB']); const rp = (await L.publishAL(p, 3)).st
    await p.evaluate(() => window.raptorRole && window.raptorRole('member')); await L.wait(p, 400); await L.go(p, 'viewsched')
    const mv2 = await openAir(p, dayAir(3, 0, 'v')); const pmv2 = await pic(p, 'A12', 'member-view-after-repub'); const mh2 = await head(p, 3, 'v'); await closeAir(p)
    await p.evaluate(() => window.raptorRole && window.raptorRole('admin')); await L.wait(p, 400); await L.go(p, 'editsched')
    res(p, 'A12 AL2 withdrawn', mv.open && ro(mv) && same(mv.lines, ['U AL1']) && same(mv2.lines, ['U REPUB']) ? 'PASS' : 'FAIL', 'Unpublish pressed with the live Traffic window open (what the presses do recorded); then the member\'s issued face lists the surviving AL1 (U AL1); republished AL2 lists U REPUB',
      { opened: o, presses: steps, working: afterUn.waves, reopenEdit: reo, memberHead: mh, member: mv, republish: rp, memberHead2: mh2, member2: mv2 }, [...steps.flatMap(s => s.pics || []), preo, pmv, pmv2])
    /* the Original withdrawn (Saturday: published once, then unpublished) — separate run */
    S('A12o')
    await L.openBoard(p, 5); const g = await T.addWave(p, 5); await T.setTraffic(p, 5, g, ['SAT ORIG']); await L.closeBoard(p)
    log('sat publish', (await L.publishDay(p, 5)).st)
    const o2 = await openAir(p, dayAir(5, g))
    const un2 = p.locator('#eWeek [data-unpub="5"]').filter({ visible: true }).first(); const steps2 = []
    for (let i = 0; i < 3 && await un2.count(); i++) {
      await un2.evaluate(e => e.scrollIntoView({ block: 'center' })); await L.wait(p, 200)
      const bb = await un2.boundingBox(); const label = (await un2.textContent()).trim()
      if (p.size === 'P') await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); else await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2)
      await L.wait(p, 60); const quick = await air(p); const pq = await pic(p, 'A12o', `unpub-press${i}-60ms`); await L.wait(p, 700)
      steps2.push({ press: i, label, quick, after: await air(p), state: await L.dayState(p, 5), note: await L.note(p), pics: [pq] })
      if (!(await L.dayState(p, 5)).orig) break
    }
    await p.evaluate(() => window.raptorRole && window.raptorRole('member')); await L.wait(p, 400); await L.go(p, 'viewsched')
    const mo = await openAir(p, dayAir(5, g, 'v')); const pmo = await pic(p, 'A12o', 'member-view-after-unpub'); const moh = await head(p, 5, 'v'); await closeAir(p)
    await p.evaluate(() => window.raptorRole && window.raptorRole('admin')); await L.wait(p, 400); await L.go(p, 'editsched')
    await T.setTraffic(p, 5, g, ['SAT REPUB']); const rp2 = (await L.publishDay(p, 5)).st
    await p.evaluate(() => window.raptorRole && window.raptorRole('member')); await L.wait(p, 400); await L.go(p, 'viewsched')
    const mo2 = await openAir(p, dayAir(5, g, 'v')); const pmo2 = await pic(p, 'A12o', 'member-view-after-repub'); const moh2 = await head(p, 5, 'v'); await closeAir(p)
    await p.evaluate(() => window.raptorRole && window.raptorRole('admin')); await L.wait(p, 400); await L.go(p, 'editsched')
    res(p, 'A12 Original withdrawn', mo.open && ro(mo) && same(mo2.lines, ['SAT REPUB']) && ro(mo2) ? 'PASS' : 'FAIL', 'the Original unpublished with the live window open; the member then reads the day as it stands (a draft), read only; republished, the new Original\'s line',
      { opened: o2, presses: steps2, memberHead: moh, member: mo, republish: rp2, memberHead2: moh2, member2: mo2 }, [...steps2.flatMap(s => s.pics), pmo, pmo2])
  }

  if (on('f1')) {
    /* ---- Astra 32 / Fable F1: a saved plan looked at (Friday is empty; Thursday is used above — use Wednesday's twin? no: a fresh day) ---- */
    S('F1')
    await L.go(p, 'editsched')
    const DI = 6 /* Sunday: never published in this world */
    await L.openBoard(p, DI); const g1 = await T.addWave(p, DI); await T.setTraffic(p, DI, g1, ['PLAN A ONE']); await L.closeBoard(p)
    const m1 = await T.planMenu(p, DI); await pic(p, 'F1', 'menu-before-alt')
    await p.locator('.wavemenu [data-plandup]').filter({ visible: true }).first().click(); await L.wait(p, 700)
    log('after + Alt Plan', await L.note(p), await p.evaluate(di => window.dayDrafts ? window.dayDrafts(di).map(t => t.name + (t.id === window.curDraftId(di) ? '*' : '')) : null, DI))
    /* the new plan is live: change its traffic and add a second wave */
    await T.setTraffic(p, DI, g1, ['PLAN B ONE'])
    await L.openBoard(p, DI); const g2 = await T.addWave(p, DI); await T.setTraffic(p, DI, g2, ['PLAN B EXTRA']); await L.closeBoard(p)
    const m2 = await T.planMenu(p, DI); const pm2 = await pic(p, 'F1', 'edit-plans-menu'); await p.keyboard.press('Escape'); await L.wait(p, 300)
    const ew = await world(p, DI)
    /* View-only Sched: the never-published day's plan picker */
    await L.go(p, 'viewsched')
    const dv = p.locator(`#vWeek select[data-dver="${DI}"]`).first()
    const opts = await dv.evaluate(s => [...s.options].map(o => o.value + '=' + o.textContent)).catch(() => 'no picker')
    let va = {}, vb = {}, pv = []
    if (Array.isArray(opts)) {
      const other = opts.find(o => o.startsWith('d:'))
      await dv.selectOption(other.split('=')[0]); await L.wait(p, 600)
      pv.push(await pic(p, 'F1', 'view-plan-look', `#vWeek section.day[data-day="${DI}"] .day-head`, 10))
      va = await openAir(p, dayAir(DI, 0, 'v')); pv.push(await pic(p, 'F1', 'view-plan-look-window')); await closeAir(p)
      vb = { buttons: await btns(p, DI, 'v'), head: await head(p, DI, 'v') }
    }
    res(p, 'F1 View-only plan look', 'RECORDED', 'View-only Sched, a never-published day with two plans: the plan picker set to the other plan (Plan A), its Traffic pressed — host\'s reading: that plan\'s lines, read only', { picker: opts, window: va, look: vb, working: ew.waves }, pv)
    /* Edit Schedule with that plan look still chosen (the same look state), then its Traffic */
    await L.go(p, 'editsched')
    const eh = await head(p, DI); const eb = await btns(p, DI)
    const before = await world(p, DI)
    const ea = await openAir(p, dayAir(DI, 0)); const pe = await pic(p, 'F1', 'edit-after-view-look-window')
    let typed = 'no typing box'
    if (ea.boxes) { const bx = p.locator('#airpop [data-airi="0"]'); await bx.click(); await p.keyboard.press('End'); await p.keyboard.type(' TYPED'); await p.locator('#airpop [data-airi="0"]').press('Tab'); typed = 'typed' }
    if ((await air(p)).open) await closeAir(p)
    const after = await world(p, DI)
    const drafts = await p.evaluate(di => { const d = window.dayDrafts(di); return d.map(t => ({ name: t.name, live: t.id === window.curDraftId(di) })) }, DI)
    res(p, 'F1 Edit Schedule with a plan look', 'RECORDED', 'Edit Schedule while the plan look chosen on View-only is still set: what the day head shows, what Traffic opens, and whether a line typed lands (and where)', { head: eh, buttons: eb, window: ea, typed, before: before.waves, after: after.waves, drafts, menuEditSchedule: m2 }, [pm2, pe])
    /* Astra 32's last part: make the other plan the working plan and reopen */
    await T.backLive(p, DI)
    await T.planMenu(p, DI)
    const sw = p.locator('.wavemenu [data-plansel]').filter({ visible: true }).first()
    let sel = 'no other plan row'
    if (await sw.count()) { sel = (await sw.textContent()).trim(); await sw.click(); await L.wait(p, 800) } else { await p.keyboard.press('Escape') }
    const sa = await openAir(p, dayAir(DI, 0)); const ps = await pic(p, 'F1', 'switched-plan-window'); await closeAir(p)
    res(p, 'A32 switch to the plan', ed(sa) && same(sa.lines, ['PLAN A ONE']) ? 'PASS' : 'FAIL', 'the other plan made the live day ("tap to make it the live day"): its Traffic is the editor listing PLAN A ONE', { switched: sel, note: await L.note(p), window: sa, waves: (await world(p, DI)).waves }, [ps])
  }
} catch (e) { log('SCRIPT ERROR', String(e.stack || e)); await pic(p, 'err', 'g4') }
log('errors', p.errs)
await b.close()
