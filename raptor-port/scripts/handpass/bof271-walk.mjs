/* [BANNER-OLD-FINDS] FULL walk (chat 271, 4 Dec 26) — L1 (the keys after Load / Keep editing), L5 (the plans rename
   window), L8 (a window over the board's banner). The union of Fable's M and Astra's ★ scenarios, with the host's changes
   (docs/superpowers/briefs/2026-12-04-bof271-walk-brief.md), then the plain-user round.
   One run = one size and one group: SIZE=PC | PH, GROUP=K (L1) | R (L5) | W (L8) | U (plain-user round). ONLY=<id prefix>
   runs one scenario (its pictures in its own sub-folder). Every step asserts the right behaviour, so a re-run is the
   re-walk: set BOF_RUN=rewalk for a fresh folder. Run from raptor-port/, the build served on 4272:
     SIZE=PC GROUP=K node scripts/handpass/bof271-walk.mjs */
const SIZE = process.env.SIZE || 'PC'
const GROUP = process.env.GROUP || 'K'
const ONLY = process.env.ONLY || ''
const RUN = process.env.BOF_RUN || 'walk'
const SCR = process.env.BOF_SCR || 'C:/Users/User/AppData/Local/Temp/claude/s/899989157101/scratchpad/bof271'
process.env.ALW_OUT ||= `docs/img/handpass/2026-12-04-banner-old-finds/${RUN}/${SIZE}-${GROUP}${ONLY ? '/only-' + ONLY : ''}`
process.env.BOF_TAG ||= `${RUN}-${SIZE}-${GROUP}${ONLY ? '-' + ONLY : ''}`
process.env.TFB_LOG ||= `${SCR}/${process.env.BOF_TAG}.log`
process.env.TFB_RES ||= `${SCR}/${process.env.BOF_TAG}.jsonl`
const fs = await import('node:fs')
fs.mkdirSync(SCR, { recursive: true })
fs.rmSync(process.env.ALW_OUT, { recursive: true, force: true }); fs.mkdirSync(process.env.ALW_OUT, { recursive: true })
for (const f of [process.env.TFB_LOG, process.env.TFB_RES]) fs.rmSync(f, { force: true })
const W = await import('./bof271-lib.mjs')
const { L, T, log, res, step, pic, foc, bar, armed, wc, hist, note, scrolls, win, sideW, clearOf, WEEK, BOARD, MON, TUE, SUN, same, wait } = W
const VERSION = 'bof271-walk v1'
console.log(VERSION, SIZE, GROUP, ONLY); log(VERSION, SIZE, GROUP, ONLY)
const t0 = Date.now()
const want = id => !ONLY || ONLY.split(',').includes(id)

const { b, p } = await W.world(SIZE)
p._scen = 'fixture'
log('inner', await p.evaluate(() => ({ w: innerWidth, h: innerHeight, dpr: devicePixelRatio })))
await p.goto(process.env.ALW_URL); log('bundle', await p.evaluate(() => [...document.scripts].map(s => s.src).filter(s => /index-/.test(s)).join(' ')))
const fixOk = await W.fixture(p, { allavail: true, plans: GROUP === 'R' || GROUP === 'U', monday: GROUP !== 'R' })
if (!fixOk) { log('fixture did not land — stopping'); W.finish(p, GROUP); await b.close(); process.exit(1) }

const ROOT = where => where === 'board' ? BOARD : WEEK(MON)
const BAR = where => ROOT(where) + ' .dprev-bar'
/* reach a banner's Load by the keys: the keys put on its "← Back to live copy", then Tab. (A press on the words then
   Tab, the first try, works on the week but not on the board: the board redraws its banner after the press, the
   browser's starting point for Tab goes back to the top of the page, and four Tabs ended on a day chip, whose Enter
   changed the day — the script's own fault, met on the first run.) A miss stops the step: nothing is pressed blind. */
async function tabToLoadIn(barSel) {
  const back = p.locator(barSel + ' [data-golive]').filter({ visible: true }).first()
  if (!(await back.count())) throw new Error('no banner at ' + barSel)
  await back.focus(); await wait(p, 150)
  let f
  for (let i = 0; i < 3; i++) { await p.keyboard.press('Tab'); await wait(p, 150); f = await foc(p); if (f.attr === 'load') return f }
  throw new Error('Load not reached by Tab from Back: the keys on ' + JSON.stringify(f))
}
const tabToLoad = where => tabToLoadIn(BAR(where))
async function surface(where) {
  if (where === 'board') { if (!(await L.boardUp(p))) await W.openBoard(p, MON) }
  else { if (await L.boardUp(p)) await W.closeBoard(p); await L.weekDay(p, MON, 'editsched') }
}
async function look(where, v = 'AL1', di = MON) {
  await surface(where)
  const r = await W.lookAt(p, di, v)
  await p.waitForSelector((where === 'board' ? BOARD : WEEK(di)) + ' .dprev-bar', { state: 'visible', timeout: 4000 }).catch(() => {})
  await wait(p, 300)
  return r
}
async function reset(where) {
  /* back to the live copy, unarmed, the working copy holding DRAFT ONE */
  if ((await armed(p, ROOT(where))) === 'armed') { await W.pressSel(p, BAR(where) + ' [data-restcancel]'); await wait(p, 300) }
  if ((await bar(p, ROOT(where))).shown) await W.backLive(p, MON)
}
const keyOk = (f, attr, where, day = '0') => f.attr === attr && f.inBar && f.onBoard === (where === 'board') && (where === 'board' || f.day === day) && f.fv && f.onTop
const fs_ = f => `${f.attr}${f.inBar ? '' : '(not in banner)'}${f.onBoard ? '@board' : f.day != null ? '@day' + f.day : ''}${f.fv ? ' ring' : ' no-ring'}${f.onTop ? '' : ' HIDDEN'}`

/* ================================ GROUP K — L1, the keys after Load / Keep editing (PC) ================================ */
if (GROUP === 'K' && SIZE === 'PC') {
  for (const where of ['week', 'board']) {
    /* F-K1 / F-K2 / A-4: Enter arms, keys on Keep editing (the host's change), Shift+Tab the confirm, Enter loads; keys after: RECORD */
    if (want('K1')) await step(p, `K1-${where}`, async () => {
      await look(where, 'AL1')
      const w0 = await wc(p, MON), s0 = await scrolls(p), m0 = await bar(p, ROOT(where))
      const f0 = await tabToLoad(where)
      const pa = await pic(p, `K1-${where}-load-focused`, [BAR(where)])
      await p.keyboard.press('Enter'); await W.raf2(p); await wait(p, 250)
      const f1 = await foc(p), s1 = await scrolls(p), m1 = await bar(p, ROOT(where))
      const pb = await pic(p, `K1-${where}-enter-armed`, [BAR(where)])
      const backSame = same(m0.btns.find(x => x.attr === 'back')?.box, m1.btns.find(x => x.attr === 'back')?.box)
      const ok1 = f0.attr === 'load' && keyOk(f1, 'keep', where) && (await armed(p, ROOT(where))) === 'armed' && same(s0, s1) && backSame && (await wc(p, MON)).t0 === 'DRAFT ONE'
      res(p, `K1-${where}-arm`, ok1 ? 'PASS' : 'FAIL', 'Enter on Load arms it; the keys on Keep editing on the surface pressed, ring painted, nothing scrolled, Back unmoved, nothing discarded', { before: fs_(f0), after: fs_(f1), outline: f1.outline, scroll: [s0, s1], back: [m0.btns.find(x => x.attr === 'back')?.box, m1.btns.find(x => x.attr === 'back')?.box], words: [m0.words, m1.words], text: m1.text }, [pa, pb])
      await p.keyboard.press('Shift+Tab'); await wait(p, 150)
      const f2 = await foc(p); const pc = await pic(p, `K1-${where}-shifttab-confirm`, [BAR(where)])
      res(p, `K1-${where}-confirm`, /Discard 1 edit & load/.test(f2.t) && f2.fv ? 'PASS' : 'FAIL', 'Shift+Tab from Keep editing reaches the confirm', { f: fs_(f2), t: f2.t }, pc)
      await p.keyboard.press('Enter'); await W.raf2(p); await wait(p, 500)
      const f3 = await foc(p), w3 = await wc(p, MON), nt = await note(p), m3 = await bar(p, ROOT(where))
      const pd = await pic(p, `K1-${where}-loaded`)
      res(p, `K1-${where}-load`, !m3.shown && w3.t0 === 'AL1 ONE' && /Monday is back to AL1/.test(nt) ? 'PASS' : 'FAIL', 'Enter on the confirm loads AL1; the look closes; the note says so', { wc: w3, note: nt, banner: m3.shown }, pd)
      res(p, `K1-${where}-H4`, 'RECORDED', 'where the keys are after the load (Fable H4 — record)', { f: f3 })
      /* A-6: the readers and one Undo */
      const h0 = await hist(p)
      const u = await W.undo(p); await wait(p, 300)
      const w4 = await wc(p, MON), h1 = await hist(p)
      const pe = await pic(p, `K1-${where}-after-undo`, [ROOT(where) === BOARD ? '#schedBoard' : WEEK(MON)])
      res(p, `K1-${where}-undo`, u === 'ok' && w4.t0 === 'DRAFT ONE' && same(w4.als, [1, 2]) ? 'PASS' : 'FAIL', 'one Undo puts the working copy back (DRAFT ONE); no issued version added', { undo: u, wc: w4, hist: [h0, h1] }, pe)
    })
    /* F-K4 / A-13: Keep editing by the keys puts them back on Load; three rounds, by Enter then by Space */
    if (want('K4')) await step(p, `K4-${where}`, async () => {
      await look(where, 'AL1'); await tabToLoad(where)
      const seq = [], pics = []
      let bad = 0
      for (let r = 1; r <= 3; r++) {
        for (const k of ['Enter', ' ']) {
          await p.keyboard.press(k); await W.raf2(p); await wait(p, 200)
          const fa = await foc(p); const sa = await armed(p, ROOT(where))
          await p.keyboard.press(k); await W.raf2(p); await wait(p, 200)
          const fb = await foc(p); const sb = await armed(p, ROOT(where)); const w = await wc(p, MON)
          const ok = keyOk(fa, 'keep', where) && sa === 'armed' && keyOk(fb, 'load', where) && sb === 'plain' && w.t0 === 'DRAFT ONE'
          if (!ok) bad++
          seq.push(`r${r} ${k === ' ' ? 'Space' : k}: arm→${fs_(fa)}/${sa}; keep→${fs_(fb)}/${sb}; ${w.t0}`)
          if (r === 3) pics.push(await pic(p, `K4-${where}-r3-${k === ' ' ? 'space' : 'enter'}-back-on-load`, [BAR(where)]))
        }
      }
      res(p, `K4-${where}`, bad ? 'FAIL' : 'PASS', 'three rounds of Load → Keep editing by the keys (Enter and Space): keys on Keep editing, then back on Load, the edit kept', seq, pics)
      await reset(where)
    })
    /* F-K5: a held Enter (the key's own repeat) — expected: never loads */
    if (want('K5')) await step(p, `K5-${where}`, async () => {
      await look(where, 'AL1'); await tabToLoad(where)
      const hold = async () => { await p.keyboard.down('Enter'); await wait(p, 500); for (let i = 0; i < 30; i++) { await p.keyboard.down('Enter'); await wait(p, 33) } await p.keyboard.up('Enter'); await W.raf2(p); await wait(p, 400) }
      await hold()
      const fa = await foc(p), sa = await armed(p, ROOT(where)), wa = await wc(p, MON), pa = await pic(p, `K5-${where}-held-on-load`, [BAR(where)])
      res(p, `K5-${where}-load`, wa.t0 === 'DRAFT ONE' && sa !== 'none' ? 'PASS' : 'FAIL', 'Enter held 1.5 s on Load (30 repeats): nothing loads, the look stays', { after: fs_(fa), state: sa, wc: wa }, pa)
      /* now armed by one Enter, then Enter held on Keep editing */
      if (sa === 'armed' && fa.attr === 'keep') { await p.keyboard.press('Enter'); await W.raf2(p); await wait(p, 200) }
      if ((await foc(p)).attr !== 'load') await tabToLoad(where)
      await p.keyboard.press('Enter'); await W.raf2(p); await wait(p, 200)
      const fk = await foc(p)
      await hold()
      const fb = await foc(p), sb = await armed(p, ROOT(where)), wb = await wc(p, MON), pb = await pic(p, `K5-${where}-held-on-keep`, [BAR(where)])
      res(p, `K5-${where}-keep`, fk.attr === 'keep' && wb.t0 === 'DRAFT ONE' && sb !== 'none' ? 'PASS' : 'FAIL', 'armed by one Enter, then Enter held 1.5 s on Keep editing: nothing loads', { start: fs_(fk), after: fs_(fb), state: sb, wc: wb }, pb)
      await reset(where)
    })
    /* F-K6: Space on the confirm loads (Space on Load / Keep editing is in K4) */
    if (want('K6')) await step(p, `K6-${where}`, async () => {
      await look(where, 'AL1'); await tabToLoad(where)
      await p.keyboard.press(' '); await W.raf2(p); await wait(p, 200)
      const fa = await foc(p)
      await p.keyboard.press('Shift+Tab'); await wait(p, 120); const fc = await foc(p)
      await p.keyboard.press(' '); await W.raf2(p); await wait(p, 500)
      const w = await wc(p, MON), m = await bar(p, ROOT(where)), nt = await note(p), fd = await foc(p)
      const pa = await pic(p, `K6-${where}-space-loaded`)
      res(p, `K6-${where}`, keyOk(fa, 'keep', where) && /Discard/.test(fc.t) && w.t0 === 'AL1 ONE' && !m.shown ? 'PASS' : 'FAIL', 'Space on Load arms (keys on Keep editing); Space on the confirm loads', { armed: fs_(fa), confirm: fc.t, wc: w, note: nt, keysAfter: fs_(fd) }, pa)
      const u = await W.undo(p); res(p, `K6-${where}-undo`, (await wc(p, MON)).t0 === 'DRAFT ONE' ? 'PASS' : 'FAIL', 'one Undo puts DRAFT ONE back', { undo: u, wc: await wc(p, MON) })
    })
    /* F-K7 / A-15: a mouse press is left as before — no ring on a banner button after a mouse press */
    if (want('K7')) await step(p, `K7-${where}`, async () => {
      const ringOn = f => f.inBar && f.fv
      const out = {}, pics = []
      await look(where, 'AL1')
      await W.pressSel(p, BAR(where) + ' [data-restore]'); await W.raf2(p); await wait(p, 250)
      out.a = { f: await foc(p), st: await armed(p, ROOT(where)) }; pics.push(await pic(p, `K7-${where}-a-mouse-load`, [BAR(where)]))
      await W.pressSel(p, BAR(where) + ' [data-restcancel]'); await W.raf2(p); await wait(p, 250)
      out.a2 = { f: await foc(p), st: await armed(p, ROOT(where)) }
      await tabToLoad(where)
      await W.pressSel(p, BAR(where) + ' [data-restore]'); await W.raf2(p); await wait(p, 250)
      out.b = { f: await foc(p), st: await armed(p, ROOT(where)) }; pics.push(await pic(p, `K7-${where}-b-tab-then-mouse-load`, [BAR(where)]))
      await W.pressSel(p, BAR(where) + ' [data-restcancel]'); await W.raf2(p); await wait(p, 250)
      await tabToLoad(where); await p.keyboard.press('Enter'); await W.raf2(p); await wait(p, 250)
      out.c0 = { f: await foc(p) }
      await W.pressSel(p, BAR(where) + ' [data-restcancel]'); await W.raf2(p); await wait(p, 250)
      out.c = { f: await foc(p), st: await armed(p, ROOT(where)) }; pics.push(await pic(p, `K7-${where}-c-keys-arm-mouse-keep`, [BAR(where)]))
      await W.pressSel(p, BAR(where) + ' [data-restore]'); await wait(p, 250)
      await W.pressSel(p, BAR(where) + ' [data-restore]'); await W.raf2(p); await wait(p, 500)
      out.d = { f: await foc(p), wc: await wc(p, MON), banner: (await bar(p, ROOT(where))).shown }; pics.push(await pic(p, `K7-${where}-d-mouse-confirm`))
      const ok = out.a.st === 'armed' && !ringOn(out.a.f) && out.a2.st === 'plain' && !ringOn(out.a2.f) && out.b.st === 'armed' && !ringOn(out.b.f) && out.c0.f.attr === 'keep' && out.c.st === 'plain' && !ringOn(out.c.f) && out.d.wc.t0 === 'AL1 ONE' && !out.d.banner
      res(p, `K7-${where}`, ok ? 'PASS' : 'FAIL', 'mouse presses of Load / Keep editing / the confirm act as before, no ring left on a banner button — even right after the keys were used', Object.fromEntries(Object.entries(out).map(([k, v]) => [k, { ...v, f: v.f ? fs_(v.f) : undefined }])), pics)
      await W.undo(p)
      res(p, `K7-${where}-undo`, (await wc(p, MON)).t0 === 'DRAFT ONE' ? 'PASS' : 'FAIL', 'one Undo puts DRAFT ONE back', await wc(p, MON))
    })
    /* F-K9: nothing to discard — Enter on Load closes the look at once; keys: RECORD. Then Astra 16: an older version loads with no confirm */
    if (want('K9')) await step(p, `K9-${where}`, async () => {
      await surface(where)
      if (where === 'board') { await p.locator('#schedBoard [data-sbtab="1"]').filter({ visible: true }).first().click(); await wait(p, 600) } else await L.weekDay(p, TUE, 'editsched')
      const root = where === 'board' ? BOARD : WEEK(TUE)
      const r = await W.lookAt(p, TUE, 'AL1'); await wait(p, 300)
      const h0 = await hist(p), wt0 = await wc(p, TUE)
      const f0 = await tabToLoadIn(root + ' .dprev-bar')
      await p.keyboard.press('Enter'); await W.raf2(p); await wait(p, 400)
      const f1 = await foc(p), nt = await note(p), m = await bar(p, root), h1 = await hist(p), wt1 = await wc(p, TUE)
      const pa = await pic(p, `K9-${where}-current-load`)
      res(p, `K9-${where}`, f0.attr === 'load' && !m.shown && /Tuesday is already at AL1/.test(nt) && same(wt0, wt1) && h0.ix === h1.ix ? 'PASS' : 'FAIL', 'nothing to discard: Enter on Load closes the look, note "already at AL1", no Undo step, no error', { look: r, keysBefore: fs_(f0), note: nt, hist: [h0, h1], wc: wt1 }, pa)
      res(p, `K9-${where}-H4`, 'RECORDED', 'where the keys are after the look closes (Fable H4/K9 — record)', { f: f1 })
      await W.lookAt(p, TUE, 'Original'); await wait(p, 300)
      await tabToLoadIn(root + ' .dprev-bar')
      await p.keyboard.press('Enter'); await W.raf2(p); await wait(p, 400)
      const f2 = await foc(p), nt2 = await note(p), wt2 = await wc(p, TUE), m2 = await bar(p, root)
      const pb = await pic(p, `K9-${where}-older-load`)
      res(p, `K9-${where}-older`, wt2.t0 === 'TUE ORIG' && !m2.shown ? 'PASS' : 'FAIL', 'Astra 16: an older version with nothing to discard loads on one press (no "Discard 0")', { note: nt2, wc: wt2, keysAfter: fs_(f2) }, pb)
      await W.undo(p)
      res(p, `K9-${where}-older-undo`, (await wc(p, TUE)).t0 === 'TUE AL1' ? 'PASS' : 'FAIL', 'one Undo puts Tuesday back', await wc(p, TUE))
      if (where === 'board') { await p.locator('#schedBoard [data-sbtab="0"]').filter({ visible: true }).first().click(); await wait(p, 600) }
    })
    /* F-K3: the board-and-week orders */
    if (want('K3') && where === 'board') await step(p, 'K3', async () => {
      await look('board', 'AL1')
      await W.closeBoard(p); await L.weekDay(p, MON, 'editsched')
      const wkShown = (await bar(p, WEEK(MON))).shown
      const f0 = await tabToLoad('week'); await p.keyboard.press('Enter'); await W.raf2(p); await wait(p, 250)
      const fa = await foc(p); const pa = await pic(p, 'K3-a-week-after-board', [BAR('week')])
      await p.keyboard.press('Enter'); await W.raf2(p); await wait(p, 250)
      const fb = await foc(p)
      await W.openBoard(p, MON)
      const f1 = await tabToLoad('board'); await p.keyboard.press('Enter'); await W.raf2(p); await wait(p, 250)
      const fc = await foc(p); const pb = await pic(p, 'K3-b-board-after-week', [BAR('board')])
      await p.keyboard.press('Enter'); await W.raf2(p); await wait(p, 250)
      const fd = await foc(p); const w = await wc(p, MON)
      res(p, 'K3', wkShown && keyOk(fa, 'keep', 'week') && keyOk(fb, 'load', 'week') && keyOk(fc, 'keep', 'board') && keyOk(fd, 'load', 'board') && w.t0 === 'DRAFT ONE' ? 'PASS' : 'FAIL', 'look opened on the board, board closed unarmed, armed by keys on the week; then Keep editing on the week, board opened, armed by keys there: each time the keys on the surface in front', { weekLookStillUp: wkShown, weekArm: fs_(fa), weekKeep: fs_(fb), boardLoad: fs_(f1), boardArm: fs_(fc), boardKeep: fs_(fd), wc: w }, [pa, pb])
      await reset('board')
    })
    /* A-14 (+ F-K13): navigation clears the old confirm; the keys go with the new thing, never pulled back */
    if (want('A14') && where === 'board') await step(p, 'A14', async () => {
      const out = {}, pics = []
      await look('board', 'AL1'); await tabToLoad('board'); await p.keyboard.press('Enter'); await W.raf2(p); await wait(p, 300)
      out.armed = fs_(await foc(p))
      await wait(p, 10000)
      out.after10s = fs_(await foc(p)); out.after10sState = await armed(p, BOARD)
      await W.lookAt(p, MON, 'Original'); await wait(p, 600)
      out.original = { st: await armed(p, BOARD), f: fs_(await foc(p)), text: (await bar(p, BOARD)).text }
      pics.push(await pic(p, 'A14-original-after-armed', [BAR('board')]))
      await W.lookAt(p, MON, 'AL1'); await wait(p, 600)
      out.al1Again = { st: await armed(p, BOARD), f: fs_(await foc(p)) }
      await tabToLoad('board'); await p.keyboard.press('Enter'); await W.raf2(p); await wait(p, 300)
      await p.locator('#schedBoard [data-sbtab="1"]').filter({ visible: true }).first().click(); await wait(p, 700)
      out.tueChip = { f: fs_(await foc(p)) }
      await p.locator('#schedBoard [data-sbtab="0"]').filter({ visible: true }).first().click(); await wait(p, 700)
      out.monBack = { st: await armed(p, BOARD), f: fs_(await foc(p)) }
      pics.push(await pic(p, 'A14-day-chip-and-back', [BAR('board')]))
      if (out.monBack.st !== 'none') { await W.pressSel(p, BAR('board') + ' [data-restore]'); await wait(p, 400) }
      out.firstLoadAfterChip = { st: await armed(p, BOARD), wc: (await wc(p, MON)).t0 }
      await reset('board')
      await look('board', 'AL1'); await tabToLoad('board'); await p.keyboard.press('Enter'); await W.raf2(p); await wait(p, 300)
      await W.closeBoard(p); await L.go(p, 'viewsched'); await wait(p, 500); await L.go(p, 'editsched'); await wait(p, 500)
      await W.openBoard(p, MON)
      out.pageBack = { st: await armed(p, BOARD), f: fs_(await foc(p)) }
      if (out.pageBack.st !== 'none') { await W.pressSel(p, BAR('board') + ' [data-restore]'); await wait(p, 400) }
      out.firstLoadAfterPage = { st: await armed(p, BOARD), wc: (await wc(p, MON)).t0 }
      pics.push(await pic(p, 'A14-after-page-and-back', ['#schedBoard']))
      const ok = /keep/.test(out.armed) && /keep/.test(out.after10s) && out.original.st === 'plain' && !/^(keep|load).*@board/.test(out.original.f) === true && out.al1Again.st === 'plain' && out.monBack.st !== 'armed' && !/^keep/.test(out.monBack.f) && out.firstLoadAfterChip.wc === 'DRAFT ONE' && out.pageBack.st !== 'armed' && out.firstLoadAfterPage.wc === 'DRAFT ONE'
      res(p, 'A14', ok ? 'PASS' : 'FAIL', 'armed by keys; 10 s idle the keys stay; another version, another day, another page each clear the confirm; the keys are never pulled back to an old confirm; the first Load after only arms', out, pics)
      await reset('board')
    })
  }
  /* F-K10 / A-5: two looks open on the week, one arm at a time (and both days at "Original") */
  if (want('K10')) await step(p, 'K10', async () => {
    if (await L.boardUp(p)) await W.closeBoard(p)
    await T.setTraffic(p, TUE, 0, ['TUE DRAFT'])
    const out = {}
    for (const [vm, vt] of [['AL1', 'Original'], ['Original', 'Original']]) {
      await L.weekDay(p, MON, 'editsched'); await W.lookAt(p, TUE, vt); await W.lookAt(p, MON, vm); await wait(p, 300)
      await tabToLoad('week'); await p.keyboard.press('Enter'); await W.raf2(p); await wait(p, 250)
      const fa = await foc(p)
      /* Tuesday's Load reached by the keys: the keys on Tuesday's Back, then Tab */
      const fb = await tabToLoadIn(WEEK(TUE) + ' .dprev-bar'), tabs = 0
      const monAfterClick = await armed(p, WEEK(MON))
      await p.keyboard.press('Enter'); await W.raf2(p); await wait(p, 250)
      const fc = await foc(p), monSt = await armed(p, WEEK(MON)), tueSt = await armed(p, WEEK(TUE))
      const pa = await pic(p, `K10-${vm}-${vt}-tue-armed`, [WEEK(MON) + ' .dprev-bar', WEEK(TUE) + ' .dprev-bar'])
      await p.keyboard.press('Enter'); await W.raf2(p); await wait(p, 250)
      const fd = await foc(p), tueSt2 = await armed(p, WEEK(TUE))
      const wm = await wc(p, MON), wt = await wc(p, TUE)
      const ok = keyOk(fa, 'keep', 'week', '0') && fb.day === '1' && keyOk(fc, 'keep', 'week', '1') && monSt === 'plain' && tueSt === 'armed' && keyOk(fd, 'load', 'week', '1') && tueSt2 === 'plain' && wm.t0 === 'DRAFT ONE' && wt.t0 === 'TUE DRAFT'
      res(p, `K10-${vm}-${vt}`, ok ? 'PASS' : 'FAIL', `Monday at ${vm} armed by keys, Tab on to Tuesday (${vt}) Load, Enter: keys on Tuesday's Keep editing, Monday plain; Keep editing → Tuesday's Load; both edits kept`, { monArm: fs_(fa), monAfterPressOnTueWords: monAfterClick, tabsToTue: tabs + 1, tueLoad: fs_(fb), tueArm: fs_(fc), monState: monSt, tueState: tueSt, tueKeep: fs_(fd), wc: [wm.t0, wt.t0] }, pa)
      await W.backLive(p, MON); await W.backLive(p, TUE)
    }
    /* take Tuesday's edit back so later steps see Tuesday as it was */
    await T.setTraffic(p, TUE, 0, ['TUE AL1'])
    res(p, 'K10-tidy', (await wc(p, TUE)).t0 === 'TUE AL1' ? 'PASS' : 'NOTE', "Tuesday's line typed back to its AL1 words", await wc(p, TUE))
  })
}

/* ================================ GROUP K on the phone — a finger press is left as before ================================ */
if (GROUP === 'K' && SIZE === 'PH') {
  for (const where of ['week', 'board']) {
    if (want('K8')) await step(p, `K8-${where}`, async () => {
      p._scen = `K8-${where}`
      await look(where, 'AL1')
      const s0 = await scrolls(p), m0 = await bar(p, ROOT(where))
      const A = await W.tapPics(p, BAR(where) + ' [data-restore]', `K8-${where}-1-load`, [BAR(where)])
      const s1 = await scrolls(p), m1 = await bar(p, ROOT(where)), f1 = await foc(p), st1 = await armed(p, ROOT(where))
      const B = await W.tapPics(p, BAR(where) + ' [data-restcancel]', `K8-${where}-2-keep`, [BAR(where)])
      const s2 = await scrolls(p), f2 = await foc(p), st2 = await armed(p, ROOT(where))
      const C = await W.tapPics(p, BAR(where) + ' [data-restore]', `K8-${where}-3-load`, [BAR(where)])
      const st3 = await armed(p, ROOT(where))
      const D = await W.tapPics(p, BAR(where) + ' [data-restore]', `K8-${where}-4-confirm`)
      const w4 = await wc(p, MON), m4 = await bar(p, ROOT(where)), nt = await note(p)
      const back = x => x.btns.find(b => b.attr === 'back')?.box
      const ringIn = f => f.inBar && f.fv
      const ok = st1 === 'armed' && st2 === 'plain' && st3 === 'armed' && !m4.shown && w4.t0 === 'AL1 ONE' && same(s0, s1) && same(s1, s2) && same(back(m0), back(m1)) && !ringIn(f1) && !ringIn(f2)
      res(p, `K8-${where}`, ok ? 'PASS' : 'FAIL', 'finger taps: Load arms, Keep editing un-arms, Load arms, the confirm loads; nothing scrolls, Back stays, no ring', { states: [st1, st2, st3], keys: [fs_(f1), fs_(f2)], scroll: [s0, s1, s2], back: [back(m0), back(m1)], wc: w4, note: nt }, [...A.pics, ...B.pics, ...C.pics, ...D.pics])
      /* A-6 on the phone week: View-only still shows AL2; one Undo */
      if (where === 'week') {
        await L.go(p, 'viewsched'); await wait(p, 500)
        /* the Traffic lines sit in their own window, not in the day's text: read the day's version selector and its Signed chip */
        const vo = await p.evaluate(() => { const d = document.querySelector('#vWeek section.day[data-day="0"]'); return d ? (d.innerText.replace(/\s+/g, ' ').match(/AL\d — as issued|SIGNED AL\d/g) || []) : null })
        const pv = await pic(p, 'K8-week-viewonly')
        res(p, 'A6-phone-viewonly', vo && vo.length && vo.every(x => /AL2/.test(x)) ? 'PASS' : 'FAIL', 'after the load, View-only still shows the issued AL2', vo, pv)
        await L.go(p, 'editsched')
      }
      const u = await W.undo(p)
      res(p, `K8-${where}-undo`, (await wc(p, MON)).t0 === 'DRAFT ONE' ? 'PASS' : 'FAIL', 'one Undo puts DRAFT ONE back', { u, wc: await wc(p, MON) })
    })
  }
}

/* ================================ GROUP R — L5, the plans rename window ================================ */
if (GROUP === 'R') {
  const DONE = W.DM + ' .modal-foot .abtn.primary', X = '#draftsClose'
  const pl = () => W.drafts(p, SUN)
  const idOf = async (k) => (await pl())[k].id
  /* one press of a control at a measured point; returns the in-page watch and what the window shows after */
  async function onePress(sel, { dy = 0 } = {}) {
    await W.armWatch(p, sel)
    const l = p.locator(sel).filter({ visible: true }).first()
    const bb = await l.boundingBox()
    const y = dy === 'top' ? bb.y + 3 : dy === 'bottom' ? bb.y + bb.height - 3 : bb.y + bb.height / 2
    await W.press(p, bb.x + bb.width / 2, y)
    await wait(p, 80)
    const quick = p.phone ? await pic(p, 'press-tap') : null
    await wait(p, 600)
    return { before: [Math.round(bb.x), Math.round(bb.y), Math.round(bb.width), Math.round(bb.height)], at: dy || 'centre', watch: await W.readWatch(p), after: await W.dmState(p), quick }
  }
  /* F-R1 / A-7 / A-8 / F-R3: 12 renames (and more at the edges), one press of Done each, both directions of the re-wrap */
  if (want('R1')) await step(p, 'R1', async () => {
    const names = ['Wet weather backup', 'Afternoon recovery plan', 'Wet weather backup w tank', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'Wet & windy <backup>', 'ZYXWVUTSRQPONMLKJIHGFEDCBA', 'Plan A', 'WWWWWWWWWWWWWWWWWWWWWWWW', 'Short', 'Night surge alternate', 'B2', 'Other']
    const doors = ['week', 'board', 'manage']
    const points = ['centre', 'centre', 'centre', 'top', 'bottom']
    let k = 0, stuck = 0, lost = 0
    const rows = []
    for (let i = 0; i < 18; i++) {
      const plans = await pl(); const tgt = plans[i % 3]
      const name = names[i % names.length].slice(0, 24) === tgt.name ? names[(i + 1) % names.length] : names[i % names.length]
      const door = doors[i % 3], at = points[i % 5]
      const o = await W.openRename(p, SUN, door === 'manage' ? null : tgt.id, door === 'manage' ? 'week' : door)
      if (o !== 'ok') { rows.push({ i, door, o }); continue }
      /* Manage plans opens on the first tab: press the target's tab first */
      if (door === 'manage') { const tb = p.locator(W.DM + ' .tpl-tab').filter({ hasText: tgt.name }).first(); await tb.click(); await wait(p, 300) }
      const s0 = await W.dmState(p)
      await W.typeName(p, name)
      const pBefore = await pic(p, `R1-${i}-typed-before-done`, [W.DM + ' .modal-box'])
      const r = await onePress(DONE, { dy: at === 'centre' ? 0 : at })
      const saved = (await pl()).find(x => x.id === tgt.id).name
      const pAfter = await pic(p, `R1-${i}-after-one-done`, [`${door === 'board' ? '#schedBoard' : '#eWeek'} [data-planmenu="${SUN}"]`], 60)
      k++
      const closed = !r.after.open, ok = closed && saved === name.slice(0, 24)
      if (!closed) stuck++
      if (saved !== name.slice(0, 24)) lost++
      const d0 = r.watch && r.watch.downs[0], u0 = r.watch && r.watch.ups[0]
      rows.push({ i, pics: [pBefore, pAfter], door, at, from: tgt.name, to: name, closed, saved, tabsH: s0.tabs && s0.tabs[3], doneBefore: r.before, doneDown: d0 && d0.box, doneUp: u0 && u0.box, hDown: d0 && d0.h, hUp: u0 && u0.h, click: r.watch && r.watch.clicks[0] })
      if (!closed) { await pic(p, `R1-${i}-stuck`); await p.keyboard.press('Escape'); await wait(p, 400) }
      if (r.quick) await fs.promises.rename(`${W.OUT}/${r.quick}`, `${W.OUT}/${r.quick.replace('press-tap', `R1-${i}-done-tap`)}`).catch(() => {})
    }
    res(p, 'R1', stuck || lost ? 'FAIL' : 'PASS', `one press of Done closes the window and saves the name, ${k} renames (week pencil, board pencil, Manage plans; centre, 3px inside the top, 3px inside the bottom)`, { stuck, lost, rows })
  })
  /* F-R2: the note quoting the live plan's name grows a line — one press of Done closes */
  if (want('R2')) await step(p, 'R2', async () => {
    const live = (await pl()).find(x => x.live)
    const rows = [], pics = []
    for (const nm of ['Afternoon recovery plan', 'Plan A', 'Afternoon recovery plan', 'L']) {
      await W.openRename(p, SUN, live.id, rows.length % 2 ? 'board' : 'week')
      const s0 = await W.dmState(p)
      await W.typeName(p, nm)
      const r = await onePress(DONE)
      const saved = (await pl()).find(x => x.id === live.id).name
      rows.push({ to: nm, closed: !r.after.open, saved, noteBefore: s0.note, noteBoxBefore: s0.noteBox, winBefore: s0.box, doneBefore: r.before, doneDown: r.watch?.downs[0]?.box, doneUp: r.watch?.ups[0]?.box, hDown: r.watch?.downs[0]?.h, hUp: r.watch?.ups[0]?.h })
      if (r.after.open) { pics.push(await pic(p, 'R2-stuck')); await p.keyboard.press('Escape'); await wait(p, 300) }
    }
    /* the note's own height, shown both ways, measured in a window left open */
    await W.openRename(p, SUN, live.id, 'week'); const n1 = await W.dmState(p); pics.push(await pic(p, 'R2-note-long-name', [W.DM + ' .modal-box']))
    await W.typeName(p, 'Afternoon recovery plan'); await p.keyboard.press('Enter'); await wait(p, 300)
    const n2 = await W.dmState(p); pics.push(await pic(p, 'R2-note-after-enter', [W.DM + ' .modal-box']))
    await W.pressSel(p, DONE); await wait(p, 400)
    res(p, 'R2', rows.every(r => r.closed && r.saved === r.to) ? 'PASS' : 'FAIL', 'renaming the live plan (the note quotes its name): one press of Done closes each time, name saved', { rows, noteShort: n1.noteBox, noteLong: n2.noteBox, winShort: n1.box, winLong: n2.box }, pics)
  })
  /* F-R4 / A-3: a press on another plan's tab with a name half typed (three plans); then Delete plan — which goes? Undo */
  if (want('R4')) await step(p, 'R4', async () => {
    const ps = await pl(); const notLive = ps.filter(x => !x.live)
    const B = notLive[0], C = notLive[1], A = ps.find(x => x.live)
    await W.openRename(p, SUN, B.id, 'board')
    await W.typeName(p, 'Bravo renamed with a long name'.slice(0, 24))
    const tabC = W.DM + ` .tpl-tab:nth-child(${ps.findIndex(x => x.id === C.id) + 1})`
    const r = await onePress(tabC)
    const after = await pl(), s = await W.dmState(p)
    const pa = await pic(p, 'R4-after-tab-C', [W.DM + ' .modal-box'])
    const okTab = after.find(x => x.id === B.id).name === 'Bravo renamed with a lon' && s.open && (s.on || '').startsWith(C.name) && s.name === C.name && after.find(x => x.live).id === A.id
    res(p, 'R4-tab', okTab ? 'PASS' : 'FAIL', `typed a new name for ${B.name}, one press of ${C.name}'s tab: ${B.name} renamed, ${C.name} shown selected with its own name, the live plan unchanged`, { plans: after, on: s.on, box: s.name, watch: r.watch }, pa)
    const h0 = await hist(p)
    await W.pressSel(p, W.DM + ' .modal-foot .abtn.danger'); await wait(p, 500)
    const afterDel = await pl(), nt = await note(p), s2 = await W.dmState(p)
    const pb = await pic(p, 'R4-after-delete', [W.DM + ' .modal-box'])
    res(p, 'R4-delete', afterDel.length === 2 && !afterDel.find(x => x.id === C.id) && afterDel.find(x => x.id === B.id) ? 'PASS' : 'FAIL', `Delete plan then deletes ${C.name} (the tab shown), not ${B.name}`, { plans: afterDel, note: nt, window: { on: s2.on, name: s2.name } }, pb)
    await W.pressSel(p, DONE); await wait(p, 400)
    await W.undo(p); const u1 = await pl(); const h1 = await hist(p)
    await W.undo(p); const u2 = await pl()
    const pc = await pic(p, 'R4-after-two-undos', ['#schedBoard [data-planmenu="6"]'])
    res(p, 'R4-undo', u1.length === 3 && u1.find(x => x.id === B.id).name === 'Bravo renamed with a lon' && u2.find(x => x.id === B.id).name === B.name ? 'PASS' : 'FAIL', 'Undo once brings the deleted plan back; Undo again takes back the rename (two separate steps)', { afterUndo1: u1, afterUndo2: u2, hist: [h0, h1] }, pc)
    await W.redo(p); await W.redo(p)
    res(p, 'R4-redo', (await pl()).length === 2 ? 'PASS' : 'NOTE', 'Redo twice: renamed and deleted again (the world for the next steps)', await pl())
    /* put the third plan back for the next steps */
    if ((await pl()).length < 3) { await W.closeBoard(p); await L.weekDay(p, SUN, 'editsched'); await T.planMenu(p, SUN); await p.locator('.wavemenu [data-plandup]').filter({ visible: true }).first().click(); await wait(p, 700) }
  })
  /* F-R5 / A-1 / A-2: Select, Delete plan and ✕ with a name half typed; Undo counts */
  if (want('R5')) await step(p, 'R5', async () => {
    for (const [ctl, door] of [['Select', 'board'], ['✕', 'week'], ['Delete plan', 'board']]) {
      let ps = await pl()
      if (ps.length < 3) { await W.closeBoard(p); await L.weekDay(p, SUN, 'editsched'); await T.planMenu(p, SUN); await p.locator('.wavemenu [data-plandup]').filter({ visible: true }).first().click(); await wait(p, 700); ps = await pl() }
      const tgt = ps.find(x => !x.live), live0 = ps.find(x => x.live)
      const nm = (ctl === 'Select' ? 'ABCDEFGHIJKLMNOPQRSTUVWX' : ctl === '✕' ? 'Closed by the cross' : 'Doomed plan name')
      await W.openRename(p, SUN, tgt.id, door)
      await W.typeName(p, nm)
      const h0 = await hist(p)
      const sel = ctl === '✕' ? X : ctl === 'Select' ? `${W.DM} .modal-foot .abtn:not(.primary):not(.danger)` : `${W.DM} .modal-foot .abtn.danger`
      const r = await onePress(sel)
      const after = await pl(), nt = await note(p), h1 = await hist(p)
      const pa = await pic(p, `R5-${ctl === '✕' ? 'x' : ctl.replace(' ', '-')}-after`)
      let ok
      if (ctl === 'Select') ok = after.find(x => x.id === tgt.id)?.live && after.find(x => x.id === tgt.id).name === nm
      else if (ctl === '✕') ok = !r.after.open && after.find(x => x.id === tgt.id).name === nm && after.find(x => x.live).id === live0.id
      else ok = !after.find(x => x.id === tgt.id) && after.length === ps.length - 1 && nt.includes(nm) && after.find(x => x.id === live0.id)
      res(p, `R5-${ctl}`, ok ? 'PASS' : 'FAIL', `name typed, one press of ${ctl} (${door} door): it acts on the first press with the new name`, { target: tgt.name, typed: nm, plans: after, note: nt, windowOpen: r.after.open, hist: [h0, h1], watch: r.watch }, pa)
      if (r.after.open) { await W.pressSel(p, DONE); await wait(p, 400) }
      /* Undo: RECORD how many presses put it all back */
      const steps = []
      for (let i = 0; i < 3; i++) { const u = await W.undo(p); steps.push({ u, plans: (await pl()).map(x => x.name + (x.live ? '*' : '')).join(', ') }); const now = await pl(); if (now.length === ps.length && now.find(x => x.id === tgt.id)?.name === tgt.name && now.find(x => x.live)?.id === live0.id) break }
      res(p, `R5-${ctl}-undo`, 'RECORDED', `Undo presses to put back the rename and the ${ctl}`, steps)
      for (let i = 0; i < steps.length; i++) await W.redo(p)
      res(p, `R5-${ctl}-redo`, 'RECORDED', 'Redo as many times: the world after the press', await pl())
    }
  })
  /* F-R6 / A-9: the name rules, unchanged */
  if (want('R6')) await step(p, 'R6', async () => {
    let ps = await pl(); const a = ps[0], other = ps[1]
    const out = []
    const run = async (label, fn) => {
      await W.openRename(p, SUN, a.id, out.length % 2 ? 'board' : 'week')
      const nm0 = (await pl()).find(x => x.id === a.id).name
      const h0 = await hist(p)
      await fn()
      await wait(p, 500)
      const s = await W.dmState(p), nm1 = (await pl()).find(x => x.id === a.id).name, h1 = await hist(p), nt = await note(p)
      out.push({ label, before: nm0, after: nm1, open: s.open, note: nt, steps: h1.ix - h0.ix })
      const q = await pic(p, `R6-${out.length}`)
      if (s.open) { await p.keyboard.press('Escape'); await wait(p, 300) }
      await p.evaluate(() => { const t = document.getElementById('toastEl'); if (t) t.textContent = '' })
      return q
    }
    const pics = []
    pics.push(await run('empty + Done', async () => { await W.typeName(p, ''); await W.pressSel(p, DONE) }))
    pics.push(await run('duplicate + Done', async () => { await W.typeName(p, (await pl()).find(x => x.id === other.id).name); await W.pressSel(p, DONE) }))
    pics.push(await run('typed + Escape', async () => { await W.typeName(p, 'Escaped name'); await p.keyboard.press('Escape') }))
    pics.push(await run('typed + Enter, then Done', async () => { await W.typeName(p, 'Entered name'); await p.keyboard.press('Enter'); await wait(p, 300); await W.pressSel(p, DONE) }))
    const cur = () => pl().then(x => x.find(y => y.id === a.id).name)
    const nmNow = await cur()
    pics.push(await run('same name with spaces + Done', async () => { await W.typeName(p, '  ' + nmNow + '  '); await W.pressSel(p, DONE) }))
    pics.push(await run('26 letters + Done', async () => { await W.typeName(p, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'); await W.pressSel(p, DONE) }))
    pics.push(await run('spaces only + Done', async () => { await W.typeName(p, '    '); await W.pressSel(p, DONE) }))
    pics.push(await run('duplicate + Enter', async () => { await W.typeName(p, (await pl()).find(x => x.id === other.id).name); await p.keyboard.press('Enter') }))
    pics.push(await run('typed + press on the dark surround', async () => {
      await W.typeName(p, 'Surround name')
      const m = await p.locator(W.DM + ' .modal-box').boundingBox(); await W.press(p, m.x + m.width / 2, Math.min(m.y + m.height + 60, (await p.evaluate(() => innerHeight)) - 4))
    }))
    const by = l => out.find(o => o.label === l)
    const ok = by('empty + Done').after === by('empty + Done').before && /A plan needs a name/.test(by('empty + Done').note) &&
      by('duplicate + Done').after === by('duplicate + Done').before && /already has that name/.test(by('duplicate + Done').note) &&
      by('typed + Escape').after === by('typed + Escape').before && !by('typed + Escape').open && !by('typed + Escape').note &&
      by('typed + Enter, then Done').after === 'Entered name' && !by('typed + Enter, then Done').open && by('typed + Enter, then Done').steps === 1 &&
      by('26 letters + Done').after === 'ABCDEFGHIJKLMNOPQRSTUVWX' && by('spaces only + Done').after === by('spaces only + Done').before && /A plan needs a name/.test(by('spaces only + Done').note) &&
      by('same name with spaces + Done').steps === 0 && !by('same name with spaces + Done').note &&
      by('typed + press on the dark surround').after === 'Surround name' && !by('typed + press on the dark surround').open
    res(p, 'R6', ok ? 'PASS' : 'FAIL', 'the name rules: empty / spaces / duplicate refused with their toast, Escape drops, Enter then Done one step, 24 letters at most, the same name no step, the surround saves; whether Done closes after a refusal RECORDED', out, pics)
  })
  /* F-R7 / A-11 / A-10: one rename one undo step — by Done, Enter-then-Done, ✕; Redo; a reload keeps it */
  if (want('R7')) await step(p, 'R7', async () => {
    const out = []
    for (const [how, door] of [['Done', 'week'], ['Enter then Done', 'board'], ['✕', 'week'], ['press outside', 'board']]) {
      const a = (await pl())[1]
      await W.openRename(p, SUN, a.id, door)
      const nm = 'R7 ' + how.replace(/[^A-Za-z✕]/g, '').slice(0, 12)
      await W.typeName(p, nm)
      const h0 = await hist(p)
      if (how === 'Enter then Done') { await p.keyboard.press('Enter'); await wait(p, 200) }
      if (how === '✕') await W.pressSel(p, X)
      else if (how === 'press outside') { const m = await p.locator(W.DM + ' .modal-box').boundingBox(); await W.press(p, m.x + m.width / 2, Math.min(m.y + m.height + 60, (await p.evaluate(() => innerHeight)) - 4)) }
      else await W.pressSel(p, DONE)
      await wait(p, 500)
      const h1 = await hist(p), saved = (await pl()).find(x => x.id === a.id).name
      await W.undo(p); const u = (await pl()).find(x => x.id === a.id).name
      await W.redo(p); const r = (await pl()).find(x => x.id === a.id).name
      const sel = await p.evaluate(() => { const s = [...document.querySelectorAll('[data-planmenu="6"]')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.textContent.trim()); return s })
      out.push({ how, door, from: a.name, saved, afterUndo: u, afterRedo: r, steps: h1.ix - h0.ix, selector: sel })
    }
    const pics = [await pic(p, 'R7-selector-after', ['#eWeek [data-planmenu="6"]'])]
    /* reload: sign in again, the names kept, on both selectors and View-only */
    const names0 = await pl()
    await p.reload(); await p.waitForSelector('#luser, #vWeek .day, #eWeek .day', { state: 'attached', timeout: 30000 })
    if (await p.locator('#luser').isVisible().catch(() => false)) { await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a'); await p.click('#loginForm button[type=submit]'); await p.waitForSelector('#vWeek .day, #eWeek .day', { state: 'attached' }) }
    await wait(p, 800); await L.go(p, 'editsched')
    const names1 = await pl()
    await L.go(p, 'viewsched'); await wait(p, 500)
    const vo = await p.evaluate(() => { const d = document.querySelector('#vWeek section.day[data-day="6"]'); return d ? d.innerText.replace(/\s+/g, ' ').slice(0, 200) : null })
    pics.push(await pic(p, 'R7-viewonly-sunday', ['#vWeek section.day[data-day="6"] .day-head']))
    await L.go(p, 'editsched')
    const ok = out.every(o => o.steps === 1 && o.afterUndo === o.from && o.afterRedo === o.saved && o.saved.startsWith('R7')) && same(names0, names1)
    res(p, 'R7', ok ? 'PASS' : 'FAIL', 'each rename is one Undo step (Done, Enter-then-Done, ✕, a press outside); Redo brings it back; a reload keeps the names', { out, beforeReload: names0, afterReload: names1, viewOnlySunday: vo }, pics)
  })
  /* A-12: delete down to one plan — Live working copy, the empty state, Done usable (run last: it spends the plans) */
  if (want('A12')) await step(p, 'A12', async () => {
    const pics = []
    while ((await pl()).length > 2) {
      const t = (await pl()).find(x => !x.live)
      await W.openRename(p, SUN, t.id, 'week'); await W.pressSel(p, W.DM + ' .modal-foot .abtn.danger'); await wait(p, 400); await W.pressSel(p, DONE); await wait(p, 300)
    }
    const ps = await pl(); const t = ps.find(x => !x.live), live = ps.find(x => x.live)
    const liveLine = (await wc(p, SUN)).t0
    await W.openRename(p, SUN, t.id, 'week')
    await W.typeName(p, 'Last alternative')
    const r = await onePress(W.DM + ' .modal-foot .abtn.danger')
    const s = await W.dmState(p); pics.push(await pic(p, 'A12-empty-state'))
    const r2 = await onePress(DONE)
    const after = await pl(), w = await wc(p, SUN)
    await L.weekDay(p, SUN, 'editsched'); const menu = await T.planMenu(p, SUN); pics.push(await pic(p, 'A12-plans-menu-after')); await p.keyboard.press('Escape')
    res(p, 'A12', after.length === 0 && w.t0 === liveLine && s.open && s.empty && !r2.after.open ? 'PASS' : 'FAIL', 'delete down to one plan: the live content stays, the window shows its empty state, Done closes it on one press, the menu says "Live working copy"', { before: ps, liveLine, after, wc: w, windowAfterDelete: { open: s.open, empty: s.empty, note: await note(p) }, doneClosed: !r2.after.open, menu }, pics)
  })
}

/* ================================ GROUP W — L8, a window over the board's banner ================================ */
if (GROUP === 'W' && SIZE === 'PC') {
  const WINS = [['avail', '.availwin', W.openAvail], ['chg', '.chgwin', W.openChg]]
  /* the board on Monday with the look at AL2 (the issued version that carries the ALL AVAIL row — AL1 has none, the first
     run's mistake), plain or armed as asked: a banner left armed is un-armed first, so a press of Load never confirms */
  async function boardLook(armIt = false, v = 'AL2') {
    if (!(await L.boardUp(p))) await W.openBoard(p, MON)
    if ((await armed(p, BOARD)) === 'armed') await W.pressSel(p, BAR('board') + ' [data-restcancel]')
    const m = await bar(p, BOARD)
    if (!m.shown || !m.text.includes('issued ' + v)) { await W.lookAt(p, MON, v); await p.waitForSelector(BAR('board'), { state: 'visible', timeout: 4000 }).catch(() => {}) }
    if (armIt) await W.pressSel(p, BAR('board') + ' [data-restore]')
    await wait(p, 300)
    const w = await wc(p, MON)
    if (w.t0 !== 'DRAFT ONE') throw new Error('the working copy no longer holds DRAFT ONE: ' + JSON.stringify(w))
  }
  const judgeClear = async (sel, label) => { await wait(p, 250); const c = await clearOf(p, sel); return { label, ok: c.ok, gap: c.gap, covered: c.covered, barH: c.barH, win: c.w && [c.w.left, c.w.top, c.w.w, c.w.h], side: await sideW(p) } }
  /* F-W1 / A-17 / A-18: the grip by keys — Home, End, then ArrowRight steps — each window alone, armed */
  for (const [k, sel, open] of WINS) {
    if (want('W1')) await step(p, `W1-${k}`, async () => {
      await boardLook(true); await W.grip(p, 'End')
      const o = await open(p); const rows = [await judgeClear(sel, 'opened, widest')]
      const pa = await pic(p, `W1-${k}-opened-wide`)
      await W.grip(p, 'Home'); rows.push(await judgeClear(sel, 'Home (narrowest)')); const pb = await pic(p, `W1-${k}-home`)
      await W.grip(p, 'End'); rows.push(await judgeClear(sel, 'End (widest)')); const pc = await pic(p, `W1-${k}-end`)
      for (let i = 0; i < 8; i++) { await W.grip(p, 'ArrowRight'); rows.push(await judgeClear(sel, `ArrowRight ${i + 1}`)) }
      const pd = await pic(p, `W1-${k}-arrows`)
      const backUp = rows[2].gap != null && rows[2].gap <= 12
      res(p, `W1-${k}`, o === 'ok' && rows.every(r => r.ok) && backUp ? 'PASS' : 'FAIL', `the ${k} window by the grip's keys (Home, End, 8 × →): clear of the banner at every stop, and back up close under it after End`, rows, [pa, pb, pc, pd])
      await W.closeWin(p, sel); await W.grip(p, 'End')
    })
    /* F-W2: the grip by drag at a hand's pace, a flick, and a double-click */
    if (want('W2')) await step(p, `W2-${k}`, async () => {
      await boardLook(true); await W.grip(p, 'End'); await open(p)
      const rows = []
      const mid = await W.gripDrag(p, 500, 1000, async () => ({ ...(await judgeClear(sel, 'mid-drag')), pic: await pic(p, `W2-${k}-mid-drag`) }))
      rows.push(mid); rows.push(await judgeClear(sel, 'after a 1 s drag narrower')); const pa = await pic(p, `W2-${k}-after-slow-drag`)
      await W.gripDrag(p, -500, 150); rows.push(await judgeClear(sel, 'after a 150 ms flick wider'))
      await W.gripDrag(p, 500, 150); rows.push(await judgeClear(sel, 'after a 150 ms flick narrower')); const pb = await pic(p, `W2-${k}-after-flick`)
      await W.grip(p, 'End')
      const g = await p.locator('#schedBoard [data-sidegrip]').boundingBox(); await p.mouse.dblclick(g.x + g.width / 2, g.y + g.height / 2); await wait(p, 400)
      rows.push(await judgeClear(sel, 'after a double-click')); const pc = await pic(p, `W2-${k}-after-dblclick`)
      res(p, `W2-${k}`, rows.slice(1).every(r => r.ok) ? 'PASS' : 'FAIL', `the ${k} window, the grip dragged (1 s, a flick each way, a double-click): clear at rest; mid-drag RECORDED`, rows, [mid && mid.pic, pa, pb, pc])
      await W.closeWin(p, sel); await W.grip(p, 'End')
    })
    /* F-W5 / F-W7 / A-21: a tap on the bar does not pin it; a dragged window keeps his place; reopened it is the app's again */
    if (want('W5')) await step(p, `W5-${k}`, async () => {
      await boardLook(true); await W.grip(p, 'End'); await open(p)
      const t = await p.locator(sel + ' .win-ttl').filter({ visible: true }).first().boundingBox(); await p.mouse.click(t.x + 10, t.y + t.height / 2); await wait(p, 300)
      await W.grip(p, 'Home'); const tap = await judgeClear(sel, 'tapped bar, then Home'); const pa = await pic(p, `W5-${k}-tap-then-home`)
      await W.grip(p, 'End')
      const m = await bar(p, BOARD), w0 = await win(p, sel)
      await W.dragWin(p, sel, -300, (m.top + 10) - w0.top)
      const placed = await win(p, sel); const pb = await pic(p, `W5-${k}-dragged-over-banner`)
      await W.grip(p, 'Home'); const afterHome = await win(p, sel)
      await W.pressSel(p, BAR('board') + ' [data-restcancel]'); await wait(p, 300); const afterKeep = await win(p, sel)
      await W.grip(p, 'End'); const afterEnd = await win(p, sel); const pc = await pic(p, `W5-${k}-dragged-after-home-end`)
      const kept = [afterHome, afterKeep, afterEnd].every(x => x.top === placed.top && x.left === placed.left)
      await W.closeWin(p, sel); await open(p)
      const reo = await judgeClear(sel, 'reopened'); await W.grip(p, 'Home'); const reoHome = await judgeClear(sel, 'reopened, Home'); const pd = await pic(p, `W5-${k}-reopened-home`)
      res(p, `W5-${k}`, tap.ok && kept && reo.ok && reoHome.ok ? 'PASS' : 'FAIL', `the ${k} window: a tap on its bar does not pin it (it follows Home); dragged, it keeps his place through Home / Keep editing / End; closed and reopened it is the app's again and follows`, { tap, placed: [placed.left, placed.top], afterHome: [afterHome.left, afterHome.top], afterKeep: [afterKeep.left, afterKeep.top], afterEnd: [afterEnd.left, afterEnd.top], reopened: reo, reopenedHome: reoHome }, [pa, pb, pc, pd])
      await W.closeWin(p, sel); await W.grip(p, 'End')
    })
    /* F-W6 / A-20: a window only resized keeps his size and left edge; its top follows; a held-shorter height is not his */
    if (want('W6')) await step(p, `W6-${k}`, async () => {
      await boardLook(true); await W.grip(p, 'End'); await open(p)
      const w0 = await win(p, sel)
      await W.resizeWin(p, sel, 0, +(process.env.W6DH || 80))
      const w1 = await win(p, sel); const pa = await pic(p, `W6-${k}-resized`)
      await W.grip(p, 'Home'); const w2 = await win(p, sel); const c2 = await judgeClear(sel, 'Home'); const pb = await pic(p, `W6-${k}-resized-home`)
      await W.grip(p, 'End'); const w3 = await win(p, sel); const c3 = await judgeClear(sel, 'End')
      await W.grip(p, 'Home'); const w4 = await win(p, sel)
      await W.grip(p, 'End'); const w5 = await win(p, sel); const pc = await pic(p, `W6-${k}-resized-end`)
      const ok = w1.h > w0.h + 40 && c2.ok && c3.ok && [w2, w3, w4, w5].every(x => x.left === w1.left && x.w === w1.w) && Math.abs(w5.h - w1.h) <= 1 && Math.abs(w3.h - w1.h) <= 1
      res(p, `W6-${k}`, ok ? 'PASS' : 'FAIL', `the ${k} window resized taller by its corner (never moved): Home → End → Home → End keeps its width and left edge, its top follows, and its height comes back to what he made it`, { opened: w0, resized: w1, home: w2, end: w3, home2: w4, end2: w5, clear: [c2, c3] }, [pa, pb, pc])
      await W.closeWin(p, sel); await W.grip(p, 'End')
    })
    /* F-W4 / A-19 / A-23: the banner replaced, removed and recreated, the window first or the banner first, retargeted */
    if (want('W4')) await step(p, `W4-${k}`, async () => {
      const rows = [], pics = []
      await boardLook(false); await W.grip(p, 'End'); await open(p)
      await W.grip(p, 'Home'); rows.push(await judgeClear(sel, 'A: plain look, Home'))
      await W.pressSel(p, BAR('board') + ' [data-restore]'); rows.push(await judgeClear(sel, 'A: armed (banner redrawn)'))
      await W.pressSel(p, BAR('board') + ' [data-restcancel]'); rows.push(await judgeClear(sel, 'A: Keep editing (redrawn)'))
      await W.grip(p, 'End'); rows.push(await judgeClear(sel, 'A: End')); await W.grip(p, 'Home'); rows.push(await judgeClear(sel, 'A: Home'))
      pics.push(await pic(p, `W4-${k}-A`))
      await W.lookAt(p, MON, 'Original'); await W.grip(p, 'End'); await W.grip(p, 'Home'); rows.push(await judgeClear(sel, 'A2: another version, End, Home'))
      await W.backLive(p, MON); rows.push(await judgeClear(sel, 'C: Back to live (no banner)'))
      const wNo = await win(p, sel)
      await W.lookAt(p, MON, 'AL2'); rows.push(await judgeClear(sel, 'B/C: look again with the window open'))
      await W.pressSel(p, BAR('board') + ' [data-restore]'); await W.grip(p, 'End'); await W.grip(p, 'Home'); rows.push(await judgeClear(sel, 'C: armed, End, Home'))
      pics.push(await pic(p, `W4-${k}-C`))
      await W.pressSel(p, BAR('board') + ' [data-restcancel]')
      /* D: another day by its chip, its own look, then Home */
      await W.grip(p, 'End')
      await p.locator('#schedBoard [data-sbtab="1"]').filter({ visible: true }).first().click(); await wait(p, 700)
      await W.lookAt(p, TUE, 'Original'); await W.grip(p, 'Home'); rows.push(await judgeClear(sel, 'D: Tuesday by its chip, its look, Home'))
      pics.push(await pic(p, `W4-${k}-D`))
      await W.backLive(p, TUE); await W.grip(p, 'End')
      await p.locator('#schedBoard [data-sbtab="0"]').filter({ visible: true }).first().click(); await wait(p, 700)
      /* retarget while open: another count (ALL AVAIL) or the other tab (changes), then resize again */
      await W.lookAt(p, MON, 'AL2')
      if (k === 'avail') { const r = await W.openAvail(p); rows.push({ label: 'retarget: count pressed again', r }) }
      else { const tb = p.locator('.chgwin .win-tab').filter({ visible: true }); const n = await tb.count(); if (n > 1) { await tb.nth(1).click(); await wait(p, 300) } rows.push({ label: 'retarget: another tab', tabs: n }) }
      await W.grip(p, 'Home'); rows.push(await judgeClear(sel, 'retargeted, Home'))
      pics.push(await pic(p, `W4-${k}-retarget`))
      const bad = rows.filter(r => r.ok === false)
      res(p, `W4-${k}`, bad.length ? 'FAIL' : 'PASS', `the ${k} window through a banner armed, un-armed, another version, gone, back, another day, and the window retargeted: clear after every step`, { rows, noBannerWin: wNo }, pics)
      await W.backLive(p, MON); await W.closeWin(p, sel); await W.grip(p, 'End')
    })
  }
  /* F-W3 / A-22: both windows together; the plans window above them; Escape twice */
  if (want('W3')) await step(p, 'W3', async () => {
    await boardLook(true); await W.grip(p, 'End')
    await W.openAvail(p); await W.openChg(p)
    const rows = [await judgeClear('.availwin', 'both open: ALL AVAIL'), await judgeClear('.chgwin', 'both open: changes')]
    await W.grip(p, 'Home'); rows.push(await judgeClear('.availwin', 'Home: ALL AVAIL'), await judgeClear('.chgwin', 'Home: changes'))
    const pa = await pic(p, 'W3-both-home')
    const z0 = [await win(p, '.availwin'), await win(p, '.chgwin')].map(w => w.z)
    /* the plans window above them */
    const pm = p.locator('#schedBoard [data-planmenu="0"]').filter({ visible: true }).first(); await pm.click(); await wait(p, 400)
    const ed = p.locator('.wavemenu [data-plandup]').filter({ visible: true }).first(); const hasMenu = await ed.count()
    await p.keyboard.press('Escape'); await wait(p, 300)
    await W.grip(p, 'End'); rows.push(await judgeClear('.availwin', 'End: ALL AVAIL'), await judgeClear('.chgwin', 'End: changes'))
    const z1 = [await win(p, '.availwin'), await win(p, '.chgwin')].map(w => w.z)
    await p.keyboard.press('Escape'); await wait(p, 400); const e1 = [(await win(p, '.availwin')).open, (await win(p, '.chgwin')).open, await L.boardUp(p)]
    await p.keyboard.press('Escape'); await wait(p, 400); const e2 = [(await win(p, '.availwin')).open, (await win(p, '.chgwin')).open, await L.boardUp(p)]
    const pb = await pic(p, 'W3-after-two-escapes')
    const ok = rows.every(r => r.ok) && e1.filter(Boolean).length === 2 && e1[2] && !e2[0] && !e2[1] && e2[2]
    res(p, 'W3', ok ? 'PASS' : 'FAIL', 'both windows open together, each clear of the banner through Home and End; their stacking unchanged; Escape twice closes the two windows (the last opened first), the board stays', { rows, z: [z0, z1], afterEsc1: e1, afterEsc2: e2, plansMenuOpened: !!hasMenu }, [pa, pb])
    await W.grip(p, 'End')
  })
  /* F-W8: the keys and the window together — the window re-placing itself does not take the keys */
  if (want('W8')) await step(p, 'W8', async () => {
    await boardLook(false); await W.grip(p, 'Home'); await W.openAvail(p)
    const w0 = await win(p, '.availwin')
    await tabToLoad('board'); await p.keyboard.press('Enter'); await W.raf2(p); await wait(p, 300)
    const f = await foc(p), w1 = await win(p, '.availwin'), c = await judgeClear('.availwin', 'armed by keys')
    const pa = await pic(p, 'W8-armed-by-keys-window-moved')
    res(p, 'W8', keyOk(f, 'keep', 'board') && c.ok ? 'PASS' : 'FAIL', 'Enter on Load with the window open: armed, the window moves down clear of the taller banner, the keys stay on Keep editing', { keys: fs_(f), winTop: [w0.top, w1.top], clear: c }, pa)
    await p.keyboard.press('Enter'); await W.closeWin(p, '.availwin'); await W.backLive(p, MON); await W.grip(p, 'End')
  })
  /* F-W9 / H3: the banner scrolled out and back in the Live Checks box (now EXPECTED clear); the split grip RECORDED */
  if (want('W9')) await step(p, 'W9', async () => {
    const rows = [], pics = []
    for (const [k, sel, open] of WINS) {
      await boardLook(true); await W.grip(p, 'Home')
      const box = await p.evaluate(() => { const b = [...document.querySelectorAll('#schedBoard .dprev-bar')].find(x => x.offsetWidth); for (let a = b.parentElement; a; a = a.parentElement) { const oy = getComputedStyle(a).overflowY; if ((oy === 'auto' || oy === 'scroll') && a.scrollHeight > a.clientHeight + 1) { a.setAttribute('data-bofw9', ''); return { sh: a.scrollHeight, ch: a.clientHeight } } if (a.id === 'schedBoard') break } return null })
      if (!box) { rows.push({ k, r: 'the Live Checks box does not scroll at Home' }); continue }
      /* scroll by the mouse wheel over the box (a person's way), down to its end */
      const bb = await p.locator('[data-bofw9]').boundingBox(); await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2)
      for (let i = 0; i < 10; i++) { await p.mouse.wheel(0, 300); await wait(p, 60) }
      await wait(p, 400); const st1 = await p.evaluate(() => document.querySelector('[data-bofw9]').scrollTop)
      await open(p)
      const wa = await win(p, sel)
      /* the wheel over a part of the box the window leaves uncovered; the changes window (380 wide) covers the whole
         narrow column, so there the box is scrolled back by setting its scroll position — a stand-in, said in the row
         (the first run's wheel went into the window and never moved the box) */
      const pt = await p.evaluate(() => { const b = document.querySelector('[data-bofw9]').getBoundingClientRect(); for (let y = b.bottom - 10; y > b.top + 10; y -= 20) for (let x = b.left + 10; x < b.right - 10; x += 20) { const e = document.elementFromPoint(x, y); if (e && document.querySelector('[data-bofw9]').contains(e)) return [x, y] } return null })
      let how = 'wheel'
      if (pt) { for (let i = 0; i < 10; i++) { await p.mouse.move(pt[0], pt[1]); await p.mouse.wheel(0, -300); await wait(p, 60) } }
      else { how = 'scroll position set (the window covers the whole box)'; await p.evaluate(() => { document.querySelector('[data-bofw9]').scrollTop = 0 }) }
      await wait(p, 500); const st2 = await p.evaluate(() => document.querySelector('[data-bofw9]').scrollTop)
      rows.push({ k, scrolledBackBy: how })
      const c = await judgeClear(sel, `${k}: scrolled back`)
      pics.push(await pic(p, `W9-${k}-scrolled-back`))
      rows.push({ k, box, scrolledTo: st1, back: st2, winOpenedAt: wa.top, clear: c })
      /* the Live Checks split grip, shorter and taller, with the window open: RECORDED */
      const sp = p.locator('#schedBoard [data-wsplit]').filter({ visible: true }).first()
      if (await sp.count()) {
        const g = await sp.boundingBox(); const x = g.x + g.width / 2, y = g.y + g.height / 2
        await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i <= 8; i++) { await p.mouse.move(x, y - 15 * i); await wait(p, 30) } await p.mouse.up(); await wait(p, 400)
        const sUp = await judgeClear(sel, `${k}: split grip dragged up 120`)
        await p.mouse.move(x, y - 120); await p.mouse.down(); for (let i = 1; i <= 8; i++) { await p.mouse.move(x, y - 120 + 30 * i); await wait(p, 30) } await p.mouse.up(); await wait(p, 400)
        const sDn = await judgeClear(sel, `${k}: split grip dragged down 240`)
        pics.push(await pic(p, `W9-${k}-split-grip`))
        rows.push({ k, splitUp: sUp, splitDown: sDn })
      } else rows.push({ k, split: 'no split grip visible' })
      await p.evaluate(() => document.querySelector('[data-bofw9]')?.removeAttribute('data-bofw9'))
      await W.closeWin(p, sel); await W.pressSel(p, BAR('board') + ' [data-restcancel]'); await W.grip(p, 'End')
    }
    const scrolled = rows.filter(r => r.clear)
    res(p, 'W9', scrolled.length === 2 && scrolled.every(r => r.clear.ok && r.scrolledTo > 0) ? 'PASS' : 'FAIL', 'the banner scrolled out of the Live Checks box, a window opened, the box scrolled back by the wheel: the window clear of the banner (expected since the fix)', rows.filter(r => r.clear), pics)
    res(p, 'W9-split', 'RECORDED', 'the Live Checks split grip dragged shorter and taller with a window open', rows.filter(r => !r.clear))
  })
  /* A-24: close, resize, reopen; ALL AVAIL opened on the week, then the board; the board closed and reopened with it open */
  if (want('A24')) await step(p, 'A24', async () => {
    const rows = [], pics = []
    await boardLook(true); await W.grip(p, 'End'); await W.openAvail(p); await W.closeWin(p, '.availwin')
    await W.grip(p, 'Home'); await W.openAvail(p); rows.push(await judgeClear('.availwin', 'closed, Home, reopened'))
    await W.closeWin(p, '.availwin'); await W.pressSel(p, BAR('board') + ' [data-restcancel]'); await W.backLive(p, MON); await W.grip(p, 'End')
    await W.closeBoard(p); await L.weekDay(p, MON, 'editsched')
    const wc0 = p.locator('#eWeek section.day[data-day="0"] [data-oilsent], #eWeek section.day[data-day="0"] .oilcount').filter({ visible: true }).first()
    const hasWeek = await wc0.count()
    if (hasWeek) { await wc0.scrollIntoViewIfNeeded(); await wc0.click(); await wait(p, 500) }
    const onWeek = await win(p, '.availwin'); pics.push(await pic(p, 'A24-opened-on-week'))
    rows.push({ label: 'opened on the week', open: onWeek.open, top: onWeek.top })
    await W.openBoard(p, MON); await W.lookAt(p, MON, 'AL2'); await W.pressSel(p, BAR('board') + ' [data-restore]'); await W.grip(p, 'Home')
    rows.push(await judgeClear('.availwin', 'board opened, look, armed, Home'))
    pics.push(await pic(p, 'A24-week-window-on-board'))
    await W.closeBoard(p); const afterClose = await win(p, '.availwin'); rows.push({ label: 'board closed with the window open', open: afterClose.open, top: afterClose.top, maxH: afterClose.maxH })
    await W.openBoard(p, MON); await W.grip(p, 'End'); await W.grip(p, 'Home'); rows.push(await judgeClear('.availwin', 'board reopened, End, Home'))
    pics.push(await pic(p, 'A24-board-reopened'))
    const bad = rows.filter(r => r.ok === false)
    res(p, 'A24', !bad.length && hasWeek ? 'PASS' : 'FAIL', 'a window closed then reopened after a resize opens clear; one opened on the week follows the board\'s banner once the board is up; the board closed and reopened, it still follows', rows, pics)
    await W.closeWin(p, '.availwin'); if ((await armed(p, BOARD)) === 'armed') await W.pressSel(p, BAR('board') + ' [data-restcancel]'); if ((await bar(p, BOARD)).shown) await W.backLive(p, MON); await W.grip(p, 'End')
  })
  /* F-W10: the squeezed screen — 1050 wide, and 768x432 (the 200% stand-in) — RECORDED (window resized by the browser) */
  if (want('W10')) await step(p, 'W10', async () => {
    const rows = [], pics = []
    for (const [w, h] of [[1050, 864], [768, 432]]) {
      await p.setViewportSize({ width: w, height: h }); await wait(p, 600)
      await boardLook(true); const g = await p.locator('#schedBoard [data-sidegrip]').filter({ visible: true }).count()
      if (g) await W.grip(p, 'Home')
      await W.openAvail(p)
      const c = await judgeClear('.availwin', `${w}x${h}`); const ww = await win(p, '.availwin')
      pics.push(await pic(p, `W10-${w}x${h}`))
      rows.push({ size: `${w}x${h}`, grip: !!g, clear: c, winH: ww.h, barOnScreen: ww.top >= 0 && ww.top < h - 30 })
      await W.closeWin(p, '.availwin'); if (g) await W.grip(p, 'End')
    }
    await p.setViewportSize({ width: 1536, height: 864 }); await wait(p, 500)
    res(p, 'W10', 'RECORDED', 'the window on a squeezed screen, the look armed, the column narrowest: its height and whether its bar is on screen', rows, pics)
    await W.pressSel(p, BAR('board') + ' [data-restcancel]'); await W.backLive(p, MON)
  })
}

/* ================================ GROUP W on the phone — the bottom panel untouched ================================ */
if (GROUP === 'W' && SIZE === 'PH') {
  if (want('W12')) await step(p, 'W12', async () => {
    p._scen = 'W12'
    const rows = [], pics = []
    await W.openBoard(p, MON); await W.lookAt(p, MON, 'AL2'); await wait(p, 400)
    const o = await W.openAvail(p); const w0 = await win(p, '.availwin'); pics.push(await pic(p, 'W12-panel-opened'))
    rows.push({ label: 'opened', o, win: w0 })
    const A = await W.tapPics(p, BAR('board') + ' [data-restore]', 'W12-arm'); rows.push({ label: 'armed', win: await win(p, '.availwin'), bar: (await bar(p, BOARD)).btns.map(b => b.attr + (b.reach ? '' : ' COVERED by ' + b.under)) })
    const B = await W.tapPics(p, BAR('board') + ' [data-restcancel]', 'W12-keep'); rows.push({ label: 'Keep editing', win: await win(p, '.availwin') })
    /* drag the panel down by its bar (WebKit's driver: a touch drag is not walkable — a mouse drag stands in, said so) */
    const t = await p.locator('.availwin .win-ttl').filter({ visible: true }).first().boundingBox()
    let dragged = 'not tried'
    try { await p.mouse.move(t.x + 20, t.y + t.height / 2); await p.mouse.down(); for (let i = 1; i <= 8; i++) { await p.mouse.move(t.x + 20, t.y + t.height / 2 + 20 * i); await wait(p, 30) } await p.mouse.up(); await wait(p, 400); dragged = 'mouse drag 160 down' } catch (e) { dragged = 'drag failed: ' + e.message }
    const wd = await win(p, '.availwin'); rows.push({ label: 'panel dragged down', dragged, win: wd })
    const C = await W.tapPics(p, BAR('board') + ' [data-restore]', 'W12-arm-after-drag'); const wa = await win(p, '.availwin'); rows.push({ label: 'armed again after the drag', win: wa })
    await W.tapPics(p, BAR('board') + ' [data-restcancel]', 'W12-keep-after-drag')
    /* on its side and back */
    await p.setViewportSize({ width: 874, height: 402 }); await wait(p, 700)
    const ws = await win(p, '.availwin'); const cs = await clearOf(p, '.availwin'); pics.push(await pic(p, 'W12-on-its-side'))
    await W.pressSel(p, BAR('board') + ' [data-restore]'); await wait(p, 400); const csa = await clearOf(p, '.availwin'); pics.push(await pic(p, 'W12-on-its-side-armed'))
    await p.evaluate(() => { const b = document.querySelector('#schedBoard'); b.scrollTop = b.scrollHeight }); await wait(p, 400)
    await p.evaluate(() => { const b = document.querySelector('#schedBoard'); b.scrollTop = 0 }); await wait(p, 400)
    const csb = await clearOf(p, '.availwin'); pics.push(await pic(p, 'W12-on-its-side-scrolled-back'))
    rows.push({ label: 'on its side (874x402)', win: ws, clear: cs, armed: csa, scrolledBack: csb })
    await W.pressSel(p, BAR('board') + ' [data-restcancel]')
    await p.setViewportSize({ width: 402, height: 874 }); await wait(p, 700)
    const wb = await win(p, '.availwin'); pics.push(await pic(p, 'W12-upright-again')); rows.push({ label: 'upright again', win: wb })
    const panel = x => x.open && x.left === 12 && Math.abs(874 - x.bottom - 12) <= 1
    const ok = panel(w0) && panel(rows[1].win) && panel(rows[2].win) && wa.top === wd.top && wa.h === wd.h
    res(p, 'W12', ok ? 'PASS' : 'FAIL', 'phone: ALL AVAIL is the bottom panel through arm and Keep editing; dragged down it keeps his place when armed again; on its side RECORDED', rows, [...pics, ...A.pics, ...B.pics, ...C.pics])
  })
}

/* ================================ GROUP U — the plain-user round (Fable §3) ================================ */
if (GROUP === 'U') {
  if (want('U')) await step(p, 'U', async () => {
    p._scen = 'U'
    const steps = []
    const S = async (what, fn, around = []) => { let r; try { r = await fn() } catch (e) { r = 'threw ' + e.message.split('\n')[0] } await wait(p, 300); const q = await pic(p, 'U-' + (steps.length + 1) + '-' + what.replace(/[^A-Za-z0-9]+/g, '-').slice(0, 40), around); steps.push({ what, r, pic: q, errs: p.errs.length }); return r }
    await S('look at Monday AL1 on the week', () => look('week', 'AL1'), [BAR('week')])
    await S('Load (arm)', () => W.pressSel(p, BAR('week') + ' [data-restore]'), [BAR('week')])
    await S('Keep editing', () => W.pressSel(p, BAR('week') + ' [data-restcancel]'), [BAR('week')])
    await S('Load (arm) again', () => W.pressSel(p, BAR('week') + ' [data-restore]'), [BAR('week')])
    await S('confirm — loads', async () => { await W.pressSel(p, BAR('week') + ' [data-restore]'); return (await wc(p, MON)).t0 + ' | ' + (await note(p)) })
    await S('Undo', async () => { await W.undo(p); return (await wc(p, MON)).t0 })
    await S('open the board', () => W.openBoard(p, MON))
    if (!p.phone) await S('ALL AVAIL window', () => W.openAvail(p))
    await S('look at AL1 on the board', () => W.lookAt(p, MON, 'AL1'), [BAR('board')])
    if (!p.phone) await S('drag the side column narrower', () => W.gripDrag(p, 300, 800).then(() => 'ok'))
    await S('Back to live copy', () => W.backLive(p, MON))
    if (!p.phone) await S('close the ALL AVAIL window', () => W.closeWin(p, '.availwin'))
    const ps = await W.drafts(p, SUN)
    await S('Done on the board', () => W.closeBoard(p))
    await S('plans menu → pencil (rename window)', () => W.openRename(p, SUN, ps.find(x => !x.live).id, 'week'), [W.DM + ' .modal-box'])
    await S('type a new name', () => W.typeName(p, 'Sunday backup'), [W.DM + ' .modal-box'])
    await S('Done', async () => { await W.pressSel(p, W.DM + ' .modal-foot .abtn.primary'); await wait(p, 400); return (await W.dmState(p)).open ? 'STILL OPEN' : 'closed: ' + JSON.stringify(await W.drafts(p, SUN)) })
    await S('switch plan from the plans menu', async () => { await T.planMenu(p, SUN); const b = p.locator('.wavemenu [data-plansel]').filter({ visible: true }).first(); await b.click(); await wait(p, 600); return JSON.stringify(await W.drafts(p, SUN)) + ' ' + (await note(p)) })
    const bad = steps.filter(s => /^threw|STILL OPEN|^no |did not/.test(String(s.r)))
    res(p, 'U', bad.length || p.errs.length ? 'FAIL' : 'PASS', 'the plain-user round: every control pressed once, each picture taken', steps, steps.map(s => s.pic))
  })
}

W.finish(p, GROUP)
log('took', Math.round((Date.now() - t0) / 1000) + ' s')
await b.close()
