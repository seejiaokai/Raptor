/* walker B, group 2 — Edit Schedule's looks when the waves themselves changed (the Edit Schedule look halves of Astra
   5–8, Fable S12). Monday: Astra 5 then S12; Tuesday: Astra 7; Wednesday: Astra 6; Thursday: Astra 8. Waves added,
   titled, moved and removed on the Scheduler Board's own controls; traffic typed in the window; Publish on the week.
   SIZE=D|P (P: the board's grip dragged with the test mouse in WebKit — said in the result if it would not move) */
const T = await import('./tf-walk-B-lib.mjs')
const { L, log, pic, air, world, head, btns, openAir, closeAir, res, same, ro, ed, dayAir } = T
const SIZE = process.env.SIZE || 'D'
const ONLY = process.env.ONLY || ''
log('tf-walk-B-g2 v1', SIZE, ONLY)
const { b, p } = await L.world(SIZE)
const S = id => { p._scen = id }
/* every Traffic button the look draws on a day, each pressed: [{gi, title, lines, ro}] */
async function pressAll(di, scen, tag) {
  const keys = await p.evaluate(di => [...document.querySelectorAll(`#eWeek section.day[data-day="${di}"] [data-air]`)].filter(e => e.getBoundingClientRect().width > 0).map(e => e.getAttribute('data-air')), di)
  const out = [], pics = []
  for (const k of keys) {
    const gi = +k.split('|')[1]
    const r = await openAir(p, dayAir(di, gi)); pics.push(await pic(p, scen, `${tag}-g${gi}`)); await closeAir(p)
    out.push({ gi, title: r.title, lines: r.lines, body: r.open && !r.lines.length ? r.body : undefined, ro: ro(r), open: r.open })
  }
  return { head: await head(p, di), out, pics }
}
const fmt = o => o.out.map(x => `${x.gi}:${x.title.replace('Traffic · ', '')}=${x.lines.join('/') || x.body || ''}${x.ro ? '' : ' (EDITOR)'}`).join(' | ')
try {
  S('fx'); await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')

  if (!ONLY || ONLY.includes('mon')) {
    /* ---- Astra 5 (Edit Schedule look half): a wave inserted before the issued waves, not published ---- */
    S('A5')
    log(await T.setTraffic(p, 0, 0, ['ORIG ONE']), await T.setTraffic(p, 0, 1, ['ORIG TWO']))
    log('publish', (await L.publishDay(p, 0)).st)
    const gi = await T.addWave(p, 0); log('added', gi)
    log(await T.setTraffic(p, 0, gi, ['NEW WAVE ONLY']))
    const mv = await T.moveWave(p, 0, gi, 0); log('moved', mv)
    const pmv = await pic(p, 'A5', 'board-after-move')
    await L.closeBoard(p)
    const wl = await world(p, 0); log('working', wl)
    const live = await pressAll(0, 'A5', 'live')
    await T.lookAt(p, 0, 'Original')
    const lk = await pressAll(0, 'A5', 'look-orig')
    await T.backLive(p, 0)
    res(p, 'A5 Edit Schedule look (Original, current issued)', 'RECORDED', `reading A: inserted NEW WAVE ONLY in front on the working copy (moved: ${mv.moved}); each issued wave's own traffic and name expected (WAVE 1 ORIG ONE, WAVE 2 ORIG TWO), no NEW WAVE ONLY`,
      { working: wl.waves, live: fmt(live), look: fmt(lk), lookHead: lk.head, matchesReadingA: lk.out.length === 2 && same(lk.out.map(x => x.lines), [['ORIG ONE'], ['ORIG TWO']]) && lk.out.every(x => x.ro) && !JSON.stringify(lk.out).includes('NEW WAVE') }, [pmv, ...live.pics, ...lk.pics])

    /* ---- Fable S12: AL1 publishes the front wave; the working copy then deletes WAVE 2 ---- */
    S('S12')
    log('AL1', (await L.publishAL(p, 0)).st)
    const w2 = await p.evaluate(() => window.DAYS[0].waves.findIndex(w => (w.traffic || []).includes('ORIG TWO')))
    log('delete WAVE 2 at', w2, await T.delWave(p, 0, w2))
    await L.closeBoard(p)
    const wk = await world(p, 0); log('working', wk)
    await T.lookAt(p, 0, 'Original'); const o = await pressAll(0, 'S12', 'look-orig')
    await T.lookAt(p, 0, 'AL1'); const a1 = await pressAll(0, 'S12', 'look-al1')
    await T.backLive(p, 0)
    const lv = await pressAll(0, 'S12', 'live')
    res(p, 'S12 looks', 'RECORDED', 'reading A: Original [WAVE 1, WAVE 2]; AL1 [front wave NEW WAVE ONLY, WAVE 1, WAVE 2]; working copy deleted WAVE 2 — every button opens the looked-at version\'s own wave and lines',
      { working: wk.waves, original: fmt(o), originalHead: o.head, al1: fmt(a1), al1Head: a1.head, live: fmt(lv),
        matchesReadingA: same(o.out.map(x => x.lines), [['ORIG ONE'], ['ORIG TWO']]) && same(a1.out.map(x => x.lines), [['NEW WAVE ONLY'], ['ORIG ONE'], ['ORIG TWO']]) && [...o.out, ...a1.out].every(x => x.ro) }, [...o.pics, ...a1.pics])
  }

  if (!ONLY || ONLY.includes('tue')) {
    /* ---- Astra 7: a published wave deleted from the working copy, then a replacement with the same name ---- */
    S('A7')
    await L.go(p, 'editsched')
    log(await T.setTraffic(p, 1, 0, ['TUE ONE']), await T.setTraffic(p, 1, 1, ['TUE TWO']))
    log('publish', (await L.publishDay(p, 1)).st)
    const lab0 = await p.evaluate(() => window.DAYS[1].waves[0].label)
    log('delete WAVE 1', await T.delWave(p, 1, 0)); await L.closeBoard(p)
    await T.lookAt(p, 1, 'Original'); const o1 = await pressAll(1, 'A7', 'look-orig-after-delete')
    await T.backLive(p, 1)
    res(p, 'A7 look after delete', 'RECORDED', 'reading A: WAVE 1 deleted on the working copy; the look at the Original still opens WAVE 1 with TUE ONE (and WAVE 2 TUE TWO)',
      { working: (await world(p, 1)).waves, look: fmt(o1), head: o1.head, matchesReadingA: same(o1.out.map(x => x.lines), [['TUE ONE'], ['TUE TWO']]) && o1.out.every(x => x.ro) }, o1.pics)
    const g = await T.addWave(p, 1); log('added', g)
    const lab = await T.setTitle(p, 1, g, '1st wave'); log('title', lab, 'deleted wave was', lab0)
    log(await T.setTraffic(p, 1, g, ['TUE REPL']))
    log('move', await T.moveWave(p, 1, g, 0)); await L.closeBoard(p)
    log('AL1', (await L.publishAL(p, 1)).st)
    await T.setTraffic(p, 1, 0, ['TUE REPL DRAFT'])
    await T.lookAt(p, 1, 'Original'); const o2 = await pressAll(1, 'A7', 'look-orig-after-repl')
    await T.lookAt(p, 1, 'AL1'); const a2 = await pressAll(1, 'A7', 'look-al1')
    await T.backLive(p, 1)
    res(p, 'A7 looks after a same-name replacement', 'RECORDED', `reading A: replacement titled "${lab}" (the deleted one was "${lab0}") with TUE REPL, published AL1, then TUE REPL DRAFT waiting — Original keeps TUE ONE / TUE TWO; AL1 shows only the waves issued there (replacement TUE REPL, WAVE 2 TUE TWO)`,
      { working: (await world(p, 1)).waves, original: fmt(o2), al1: fmt(a2), al1Head: a2.head,
        matchesReadingA: same(o2.out.map(x => x.lines), [['TUE ONE'], ['TUE TWO']]) && same(a2.out.map(x => x.lines), [['TUE REPL'], ['TUE TWO']]) && [...o2.out, ...a2.out].every(x => x.ro) }, [...o2.pics, ...a2.pics])
  }

  if (!ONLY || ONLY.includes('wed')) {
    /* ---- Astra 6: two waves with the same title, swapped on the working copy, then the swap published ---- */
    S('A6')
    await L.go(p, 'editsched')
    const t = await T.setTitle(p, 2, 1, '1st wave'); log('both titled', await p.evaluate(() => window.DAYS[2].waves.map(w => w.label)), t)
    await L.closeBoard(p)
    log(await T.setTraffic(p, 2, 0, ['WED A']), await T.setTraffic(p, 2, 1, ['WED B']))
    log('publish', (await L.publishDay(p, 2)).st)
    const mv = await T.moveWave(p, 2, 1, 0); log('swap', mv)
    log(await T.setTraffic(p, 2, 0, ['WED B DRAFT']), await T.setTraffic(p, 2, 1, ['WED A DRAFT']))
    await L.closeBoard(p)
    await T.lookAt(p, 2, 'Original'); const o = await pressAll(2, 'A6', 'look-orig-swapped')
    await T.backLive(p, 2)
    res(p, 'A6 look before publishing the swap', 'RECORDED', `reading A: same-titled waves swapped on the working copy (moved: ${mv.moved}) and retyped; the Original's buttons open WED A then WED B`,
      { working: (await world(p, 2)).waves, look: fmt(o), head: o.head, matchesReadingA: same(o.out.map(x => x.lines), [['WED A'], ['WED B']]) && o.out.every(x => x.ro) }, o.pics)
    log('AL1', (await L.publishAL(p, 2)).st)
    await T.lookAt(p, 2, 'Original'); const o2 = await pressAll(2, 'A6', 'look-orig-after-al1')
    await T.lookAt(p, 2, 'AL1'); const a2 = await pressAll(2, 'A6', 'look-al1')
    await T.backLive(p, 2)
    res(p, 'A6 looks after the swap was published', 'RECORDED', 'reading A: Original keeps WED A / WED B in its order; AL1 shows WED B DRAFT / WED A DRAFT in its order',
      { original: fmt(o2), al1: fmt(a2), matchesReadingA: same(o2.out.map(x => x.lines), [['WED A'], ['WED B']]) && same(a2.out.map(x => x.lines), [['WED B DRAFT'], ['WED A DRAFT']]) && [...o2.out, ...a2.out].every(x => x.ro) }, [...o2.pics, ...a2.pics])
  }

  if (!ONLY || ONLY.includes('thu')) {
    /* ---- Astra 8: an empty traffic list is a real version ---- */
    S('A8')
    await L.go(p, 'editsched')
    log(await T.setTraffic(p, 3, 0, ['THU ONE', 'THU TWO']))
    log('publish', (await L.publishDay(p, 3)).st)
    log('emptied', await T.setTraffic(p, 3, 0, []))
    log('AL1', (await L.publishAL(p, 3)).st)
    log(await T.setTraffic(p, 3, 0, ['THU NEW']))
    await T.lookAt(p, 3, 'Original'); const o = await pressAll(3, 'A8', 'look-orig')
    const al = await T.lookAt(p, 3, 'AL1'); const a = await pressAll(3, 'A8', 'look-al1')
    await T.backLive(p, 3)
    res(p, 'A8 looks', 'RECORDED', 'reading A: Original lists THU ONE, THU TWO; AL1 (published empty) says "No traffic booked." — never THU NEW, never "add a row"',
      { lookAL1: al, original: fmt(o), al1: fmt(a), al1Head: a.head, matchesReadingA: same(o.out[0] && o.out[0].lines, ['THU ONE', 'THU TWO']) && a.out[0] && !a.out[0].lines.length && /^No traffic booked\.?$/.test(a.out[0].body || '') && [...o.out, ...a.out].every(x => x.ro) }, [...o.pics, ...a.pics])
  }
} catch (e) { log('SCRIPT ERROR', String(e.stack || e)); await pic(p, 'err', 'g2') }
log('errors', p.errs)
await b.close()
