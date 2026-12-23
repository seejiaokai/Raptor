// d-r2r4 v1 - re-walker D (chat 219): R2 / R2b (D2960, a move onto the form's own squadron) and R4 / R4b / R4c (D2962,
// the press in the gap with no move). Saber (master admin, home 142). R2's move 142 -> 150 from Thu 16 Jul PLANTED before
// the first load (host's call 1); R4 has no move. Everything else pressed.
//   node scripts/handpass/n219/d/d-r2r4.mjs      (ONLY=R2,R2b,R4,R4b,R4c)
import * as L from './d-lib.mjs'
const { say, J, scen } = L
say('d-r2r4 v1')
const W = await L.world()
const MOVE150 = { pid: 'stiff', to: '150' }
const csLine = async s => L.vis(s, '#accAddCs').count()

/* Bandit's row on Users of the squadron in view: its words (post-in read from the opened row) */
async function banditRow(s, name) {
  await L.adminCat(s, 'Users')
  const r = s.page.locator('#page-admin .acc-row[data-person]').filter({ has: s.page.locator('.acc-name', { hasText: /^Bandit/ }) }).first()
  if (!(await r.count())) return { found: false }
  await r.locator('.acc-tap').first().scrollIntoViewIfNeeded(); await r.locator('.acc-tap').first().click(); await s.page.waitForTimeout(700)
  const txt = (await r.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 400)
  const post = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid], .datebox, .datebox-txt')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.textContent.replace(/\s+/g, ' ').trim()).filter(t => /Jul 26/.test(t)).slice(0, 6))
  const p = await L.shot(s, name)
  return { found: true, txt, post, pic: p }
}

/* ---- R2: D2960 - Saber on 150 by a pick, Bandit typed (full form), his move 142 -> 150; the clock RUNS across midnight ---- */
await scen('R2', { state: W, move: MOVE150 }, async s => {
  const pics = []
  await L.pick(s, '150'); const b0 = await L.barSq(s)
  await L.adminCat(s, 'Users'); await L.openAdd(s); await L.fullForm(s, 'Bandit')
  const f0 = await L.formNow(s)
  pics.push(await L.shot(s, 'R2-before'))
  const pre = (await L.noteLog(s)).length
  await L.ffTo(s, '2026-07-15T23:59:40')
  const c0 = await L.clockNow(s)
  const crossed = await L.waitClock(s, '2026-07-16T00:00:04', 40000)
  await s.page.waitForTimeout(300)
  const f1 = await L.formNow(s), n1 = await L.noteNow(s), b1 = await L.barSq(s)
  pics.push(await L.shot(s, 'R2-after-midnight'))
  await s.page.waitForTimeout(5000)
  const logMid = L.saidAny((await L.noteLog(s)).slice(pre))
  const same = ['cs', 'ini', 'seat', 'cat'].every(k => f0[k] === f1[k])
  /* then Add */
  const pre2 = (await L.noteLog(s)).length
  const p = await L.pressShot(s, '#accAdd', 'R2-add', 500); pics.push(...p.pics)
  const rc = await L.noteNow(s)
  if (rc.shown) pics.push(await L.shot(s, 'R2-receipt', rc.box))
  const saidAdd = L.saidTexts((await L.noteLog(s)).slice(pre2))
  await s.page.waitForTimeout(4500)
  const stored = await L.whereIs(s, 'Bandit')
  const unit150 = await s.page.evaluate(() => { for (const k of Object.keys(localStorage)) { if (!k.startsWith('raptor:settings/unit:')) continue; try { const v = JSON.parse(localStorage.getItem(k)); if (String(v.num) === '150') return v.id } catch {} } return null })
  const br = await banditRow(s, 'R2-bandit-row-150'); if (br.pic) pics.push(br.pic)
  const wf = await L.whereFound(s, 'Bandit', ['150', '142'])
  const ok = b0 === '150' && crossed && f1.open && same && logMid.length === 0 && b1 === '150' && L.RECEIPT('Bandit').test(rc.text) && saidAdd.length === 1 && wf['150'].users === 1 && wf['150'].quals && wf['142'].users === 0 && !wf['142'].quals && stored.length === 1 && stored[0].unit === unit150
  return { ok, pics, saw: `bar before ${b0}; form typed ${J(f0)}; clock from ${c0}, crossed midnight ${crossed}; after the wake (${await L.clockNow(s)}): form ${J(f1)} kept-as-typed ${same}, bar ${b1}, note ${J(n1)}; said across midnight+5s ${J(logMid)}; Add (picture ${p.ms} ms): said ${J(saidAdd)}, drawn ${J(rc)}; stored ${J(stored)} (150 = ${unit150}); Bandit's row on 150 ${J(br)}; Users/Quals ${J(wf)}` }
})

/* ---- R2b: the same, but Add pressed in the gap (clock paused at 00:00:00.300): RECORD what is said; then a second press ---- */
await scen('R2b', { state: W, move: MOVE150 }, async s => {
  const pics = []
  await L.pick(s, '150'); const b0 = await L.barSq(s)
  await L.adminCat(s, 'Users'); await L.openAdd(s); await L.fullForm(s, 'Bandit')
  const f0 = await L.formNow(s)
  const pre = (await L.noteLog(s)).length
  await L.gapAt(s)
  const fg = await L.formNow(s), clk = await L.clockNow(s)
  pics.push(await L.shot(s, 'R2b-gap-before-press'))
  const p = await L.pressShot(s, '#accAdd', 'R2b-add1', 400); pics.push(...p.pics)
  const n1 = await L.noteNow(s), f1 = await L.formNow(s), st1 = await L.whereIs(s, 'Bandit')
  if (n1.shown) pics.push(await L.shot(s, 'R2b-note1', n1.box))
  const said1 = L.saidTexts((await L.noteLog(s)).slice(pre))
  /* the second press (still in the gap) */
  const pre2 = (await L.noteLog(s)).length
  await s.page.waitForTimeout(700)
  const p2 = await L.pressShot(s, '#accAdd', 'R2b-add2', 400); pics.push(...p2.pics)
  const n2 = await L.noteNow(s), f2 = await L.formNow(s), st2 = await L.whereIs(s, 'Bandit')
  if (n2.shown) pics.push(await L.shot(s, 'R2b-note2', n2.box))
  const said2 = L.saidTexts((await L.noteLog(s)).slice(pre2))
  await s.page.clock.resume(); await L.waitClock(s, '2026-07-16T00:00:02', 10000); await s.page.waitForTimeout(6000)
  const logAll = L.saidAny((await L.noteLog(s)).slice(pre))
  pics.push(await L.shot(s, 'R2b-afterwake'))
  const wf = await L.whereFound(s, 'Bandit', ['150', '142'])
  const firstOk = !st1.length && f1.open && n1.text === L.NEWDAY && f1.cs === 'Bandit'
  return { ok: null, pics, saw: `bar ${b0}; form typed ${J(f0)}; in the gap at ${clk}: form ${J(fg)}; press 1 (picture ${p.ms} ms): note ${J(n1)}, form after ${J(f1)}, stored ${J(st1)}, said ${J(said1)} [the builder's reading would be the new-day note, form kept: ${firstOk}]; press 2: note ${J(n2)}, form after ${J(f2)}, stored ${J(st2)}, said ${J(said2)}; whole log across the wake ${J(logAll)}; Users/Quals ${J(wf)}` }
})

/* ---- R4 family: D2962, no move, Saber on 142. Post in never set (R4, R4b) or picked 17 Jul (R4c) ---- */
async function r4(id, prep) {
  await scen(id, { state: W, move: null }, async s => {
    const pics = []
    await L.adminCat(s, 'Users'); await L.openAdd(s)
    await prep(s)
    const f0 = await L.formNow(s)
    pics.push(await L.shot(s, `${id}-before`))
    const pre = (await L.noteLog(s)).length
    await L.ffTo(s, '2026-07-15T23:59:50')
    await s.page.waitForTimeout(300)
    await s.page.clock.pauseAt(L.T('2026-07-16T00:00:00.300'))
    const clk = await L.clockNow(s), fg = await L.formNow(s)
    const pre1 = (await L.noteLog(s)).length
    const atGap = L.saidTexts((await L.noteLog(s)).slice(pre))
    const p = await L.pressShot(s, '#accAdd', `${id}-add1`, 400); pics.push(...p.pics)
    const n1 = await L.noteNow(s), f1 = await L.formNow(s), st1 = await L.whereIs(s, f0.cs || 'Bandit')
    if (n1.shown) pics.push(await L.shot(s, `${id}-note1`, n1.box))
    const said1 = L.saidTexts((await L.noteLog(s)).slice(pre1))
    /* the second press, still in the gap */
    await s.page.waitForTimeout(800)
    const pre2 = (await L.noteLog(s)).length
    const p2 = await L.pressShot(s, '#accAdd', `${id}-add2`, 400); pics.push(...p2.pics)
    const n2 = await L.noteNow(s), f2 = await L.formNow(s)
    if (n2.shown) pics.push(await L.shot(s, `${id}-note2`, n2.box))
    const said2 = L.saidTexts((await L.noteLog(s)).slice(pre2))
    await s.page.clock.resume(); await L.waitClock(s, '2026-07-16T00:00:02', 10000); await s.page.waitForTimeout(6000)
    const logAll = L.saidAny((await L.noteLog(s)).slice(pre))
    const stored = await L.whereIs(s, 'Bandit')
    pics.push(await L.shot(s, `${id}-afterwake`))
    return { pics, f0, fg, clk, atGap, n1, f1, st1, said1, n2, f2, said2, logAll, stored, p, p2, s }
  })
}
const R = {}
/* R4: Bandit typed (full form), Post in never set */
await scen('R4', { state: W, move: null }, async s => {
  const pics = []
  await L.adminCat(s, 'Users'); await L.openAdd(s); await L.fullForm(s, 'Bandit')
  const f0 = await L.formNow(s)
  pics.push(await L.shot(s, 'R4-before'))
  await L.ffTo(s, '2026-07-15T23:59:50'); await s.page.waitForTimeout(300)
  await s.page.clock.pauseAt(L.T('2026-07-16T00:00:00.300'))
  const clk = await L.clockNow(s), fg = await L.formNow(s)
  const pre = (await L.noteLog(s)).length
  const p = await L.pressShot(s, '#accAdd', 'R4-add1', 400); pics.push(...p.pics)
  const n1 = await L.noteNow(s), f1 = await L.formNow(s), st1 = await L.whereIs(s, 'Bandit')
  if (n1.shown) pics.push(await L.shot(s, 'R4-note1', n1.box))
  const said1 = L.saidTexts((await L.noteLog(s)).slice(pre))
  await s.page.waitForTimeout(800)
  const pre2 = (await L.noteLog(s)).length
  const p2 = await L.pressShot(s, '#accAdd', 'R4-add2', 400); pics.push(...p2.pics)
  const n2 = await L.noteNow(s), f2 = await L.formNow(s)
  if (n2.shown) pics.push(await L.shot(s, 'R4-note2', n2.box))
  const said2 = L.saidTexts((await L.noteLog(s)).slice(pre2))
  await s.page.clock.resume(); await L.waitClock(s, '2026-07-16T00:00:02', 10000); await s.page.waitForTimeout(6000)
  const logAll = L.saidTexts((await L.noteLog(s)).slice(pre))
  const stored = await L.whereIs(s, 'Bandit')
  const br = await banditRow(s, 'R4-bandit-row-142'); if (br.pic) pics.push(br.pic)
  const wf = await L.whereFound(s, 'Bandit', ['142'])
  const same = ['cs', 'ini', 'seat', 'cat'].every(k => f0[k] === f1[k])
  const ok = fg.postIn === '2026-07-15' && !st1.length && f1.open && same && f1.postIn === '2026-07-16' && /16 Jul/.test(f1.postInText) && n1.shown && n1.inside && +n1.op > 0.9 && n1.text === L.NEWDAY && said1.length === 1 &&
    L.RECEIPT('Bandit').test(n2.text) && said2.length === 1 && stored.length === 1 && stored[0].unit === 'u142' && stored[0].from === '2026-07-16' && logAll.filter(t => t === L.NEWDAY).length === 1 && wf['142'].users === 1 && wf['142'].quals
  return { ok, pics, saw: `typed ${J(f0)}; paused at ${clk}, box at the press ${fg.postIn} "${fg.postInText}"; press 1 (picture ${p.ms} ms): note ${J(n1)}, form ${J(f1)} kept ${same}, stored ${J(st1)}, said ${J(said1)}; press 2: note ${J(n2.text)}, form after ${J({ open: f2.open, cs: f2.cs })}, said ${J(said2)}; whole log across the wake ${J(logAll)}; stored ${J(stored)}; his row ${J(br)}; Users/Quals 142 ${J(wf)}` }
})

/* R4b: no callsign, seat + CAT set; Post in never set */
await scen('R4b', { state: W, move: null }, async s => {
  const pics = []
  await L.adminCat(s, 'Users'); await L.openAdd(s); await L.setSeatCat(s, 'FCP', 'C')
  const f0 = await L.formNow(s)
  await L.ffTo(s, '2026-07-15T23:59:50'); await s.page.waitForTimeout(300)
  await s.page.clock.pauseAt(L.T('2026-07-16T00:00:00.300'))
  const clk = await L.clockNow(s), fg = await L.formNow(s)
  const pre = (await L.noteLog(s)).length
  const p = await L.pressShot(s, '#accAdd', 'R4b-add1', 400); pics.push(...p.pics)
  const n1 = await L.noteNow(s), f1 = await L.formNow(s)
  if (n1.shown) pics.push(await L.shot(s, 'R4b-note1', n1.box))
  const said1 = L.saidTexts((await L.noteLog(s)).slice(pre))
  await s.page.waitForTimeout(800)
  const pre2 = (await L.noteLog(s)).length
  const p2 = await L.pressShot(s, '#accAdd', 'R4b-add2', 400); pics.push(...p2.pics)
  const n2 = await L.noteNow(s), f2 = await L.formNow(s)
  /* the form's own refusal may be drawn beside a box rather than as the note: read every drawn line near the form */
  const inline = await s.page.evaluate(() => { const b = document.querySelector('#accAddBlock'); return b ? [...b.querySelectorAll('*')].filter(e => e.children.length === 0 && e.getBoundingClientRect().width > 0 && /callsign|name/i.test(e.textContent) && !/^(CALLSIGN\/NAME|callsign\/name)$/i.test(e.textContent.trim())).map(e => e.textContent.replace(/\s+/g, ' ').trim()).slice(0, 5) : [] })
  if (n2.shown) pics.push(await L.shot(s, 'R4b-note2', n2.box))
  const said2 = L.saidTexts((await L.noteLog(s)).slice(pre2))
  await s.page.clock.resume(); await L.waitClock(s, '2026-07-16T00:00:02', 10000); await s.page.waitForTimeout(5000)
  const logAll = L.saidTexts((await L.noteLog(s)).slice(pre))
  const ok = fg.postIn === '2026-07-15' && f1.open && f1.seat === f0.seat && f1.cat === f0.cat && f1.postIn === '2026-07-16' && n1.text === L.NEWDAY && said1.length === 1 && logAll.filter(t => t === L.NEWDAY).length === 1
  return { ok, pics, saw: `typed ${J(f0)}; paused at ${clk}, box ${fg.postIn}; press 1: note ${J(n1)}, form ${J(f1)}, said ${J(said1)}; press 2 (RECORD the refusal's words): note ${J(n2.text)}, said ${J(said2)}, lines in the form ${J(inline)}, form ${J({ open: f2.open, postIn: f2.postIn })}; whole log ${J(logAll)}` }
})

/* R4c: Post in picked 17 Jul before midnight; pressed in the gap: adds on 17 Jul, no new-day note */
await scen('R4c', { state: W, move: null }, async s => {
  const pics = []
  await L.adminCat(s, 'Users'); await L.openAdd(s); await L.fullForm(s, 'Bandit'); await L.pickDay(s, '2026-07-17')
  const f0 = await L.formNow(s)
  pics.push(await L.shot(s, 'R4c-before'))
  await L.ffTo(s, '2026-07-15T23:59:50'); await s.page.waitForTimeout(300)
  await s.page.clock.pauseAt(L.T('2026-07-16T00:00:00.300'))
  const clk = await L.clockNow(s), fg = await L.formNow(s)
  const pre = (await L.noteLog(s)).length
  const p = await L.pressShot(s, '#accAdd', 'R4c-add', 400); pics.push(...p.pics)
  const n1 = await L.noteNow(s), f1 = await L.formNow(s)
  if (n1.shown) pics.push(await L.shot(s, 'R4c-note', n1.box))
  const said1 = L.saidTexts((await L.noteLog(s)).slice(pre))
  await s.page.clock.resume(); await L.waitClock(s, '2026-07-16T00:00:02', 10000); await s.page.waitForTimeout(5000)
  const logAll = L.saidTexts((await L.noteLog(s)).slice(pre))
  const stored = await L.whereIs(s, 'Bandit')
  const br = await banditRow(s, 'R4c-bandit-row-142'); if (br.pic) pics.push(br.pic)
  const ok = f0.postIn === '2026-07-17' && L.RECEIPT('Bandit').test(n1.text) && said1.length === 1 && !logAll.includes(L.NEWDAY) && stored.length === 1 && stored[0].unit === 'u142' && stored[0].from === '2026-07-17'
  return { ok, pics, saw: `typed ${J(f0)}; paused at ${clk}, box ${fg.postIn} "${fg.postInText}"; Add (picture ${p.ms} ms): note ${J(n1)}, form after ${J({ open: f1.open, cs: f1.cs, postIn: f1.postIn })}, said ${J(said1)}; whole log ${J(logAll)}; stored ${J(stored)}; his row ${J(br)}` }
})
await L.closeAll()
