// b-walk v1 (29 Nov 26) - walker B of D2826's FULL check: Hunter's own move (he loses Admin) and the other side.
// Each scenario: a FRESH browser from the world (b-lib world(): made by Saber's presses), the clock at Wed 15 Jul 2026
// 23:40 Singapore time and left RUNNING; THE MOVE ONLY IS PLANTED (host's call 1) at the sign-in card; Hunter signs in;
// everything after is a press. Midnight T = the page clock jumped to 23:59:57 and left to run in real time through the
// app's own 00:00:01 wake (no focus event before the first picture). G = the clock paused at 00:00:00.300 (Playwright
// pauseAt - the browser's clock, no app routine called), a press, then resumed.
//   node scripts/handpass/n218/b/b-walk.mjs            ONLY=<id,id>  DEV=d|p|dp
import { noteClip, world, mk, open, signIn, signOut, plantMove, unitIdOf, adminCat, cats, press, pic, formNow, noteNow, nlog, sayings, perfNow, catchNote,
  midnightT, waitClock, navTabs, badge, barSq, curPage, go, pickSq, FACT, say, row, closeAll, sleep, vis, T, nrm, OUT } from './b-lib.mjs'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
say('b-walk v1 (29 Nov 26)')
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const DEVS = (process.env.DEV || 'dp').split('')
const N1 = (to, cs, from) => `You are ${to}’s from today, so ${cs} was not added to ${from}.`
const N2 = (to, from) => `You are ${to}’s from today, so no one was added to ${from}.`
const ROWW = cs => `${cs}’s row changed while it was open, so nothing was saved. Open it again.`
const W = await world()

/* ---- the form's boxes, pressed as a person does ---- */
async function typeIn(s, sel, text, name) { await press(s, sel, name, 250); await s.page.keyboard.type(text); await sleep(200) }
async function selectIn(s, sel, label, name) {
  await press(s, sel, name, 250).catch(() => {})
  const v = await s.page.evaluate(([sel, label]) => [...document.querySelector(sel).options].find(o => new RegExp('^' + label, 'i').test(o.textContent.trim()) || o.value === label)?.value, [sel, label])
  await s.page.selectOption(sel, v); await sleep(250)
}
async function pickDay(s, sel, iso, name) {
  await press(s, sel, name, 500)
  const card = await s.page.locator('[data-testid="dcal-card"]').isVisible().catch(() => false)
  if (!card) throw new Error('the calendar did not open from ' + sel)
  for (let i = 0; i < 24; i++) {
    const at = await s.page.locator('[data-testid="dcal"]').getAttribute('data-month')
    const d = (+iso.slice(0, 4) * 12 + +iso.slice(5, 7)) - (+at.slice(0, 4) * 12 + +at.slice(5, 7)); if (!d) break
    await press(s, d > 0 ? '[data-testid="dcal-next"]' : '[data-testid="dcal-prev"]', null, 300)
  }
  await press(s, `[data-testid="dcal-day-${iso}"]`, name ? name + '-day' : null, 500)
}
const fills = {
  full: async (s, k) => { await typeIn(s, '#accAddCs', 'Bandit', k + '-cs'); await typeIn(s, '#accAddIni', 'BD', k + '-ini'); await selectIn(s, '#accAddSeat', 'Pilot', k + '-seat'); await selectIn(s, '#accAddCat', 'C', k + '-cat') },
  none: async () => {},
  seat: async (s, k) => { await selectIn(s, '#accAddSeat', 'WSO', k + '-seat') },
  ini: async (s, k) => { await typeIn(s, '#accAddIni', 'BD', k + '-ini') },
  seatcat: async (s, k) => { await selectIn(s, '#accAddSeat', 'WSO', k + '-seat'); await selectIn(s, '#accAddCat', 'B', k + '-cat') },
  signin: async (s, k) => { await typeIn(s, '#accAddName', 'newguy', k + '-name') },
  signinrole: async (s, k) => { await typeIn(s, '#accAddName', 'newguy', k + '-name'); await selectIn(s, '#accAddRole', 'Admin', k + '-role') },
  d15: async (s, k) => { await pickDay(s, '#accAddPostIn', '2026-07-15', k + '-cal') },
  d18: async (s, k) => { await pickDay(s, '#accAddPostIn', '2026-07-18', k + '-cal') },
  d18then15: async (s, k) => { await pickDay(s, '#accAddPostIn', '2026-07-18', k + '-cal1'); await pickDay(s, '#accAddPostIn', '2026-07-15', k + '-cal2') },
  csdate: async (s, k) => { await fills.full(s, k); await pickDay(s, '#accAddPostIn', '2026-07-18', k + '-cal') },
  seatdate: async (s, k) => { await selectIn(s, '#accAddSeat', 'WSO', k + '-seat'); await pickDay(s, '#accAddPostIn', '2026-07-18', k + '-cal') },
  returned: async (s, k) => { await typeIn(s, '#accAddCs', 'Bandit', k + '-cs'); const l = vis(s, '#accAddCs').first(); await l.click(); await s.page.keyboard.press('Control+A'); await s.page.keyboard.press('Backspace'); await selectIn(s, '#accAddSeat', 'WSO', k + '-seat'); await selectIn(s, '#accAddSeat', 'Pick', k + '-seat2') },
}

/* ---- the shared run ---- */
async function scenario(id, dev, o, body) {
  if (ONLY.length && !ONLY.includes(id)) return
  if (!DEVS.includes(dev)) return
  const k = `${id}-${dev}`
  say(`\n=== ${k} ===`)
  const s = await mk(dev, { storageState: W })
  try {
    await open(s)
    const u150 = await unitIdOf(s, 150)
    const to = o.to === 149 ? 'u149' : u150
    if (o.move !== false) await plantMove(s, { pid: o.pid || 'prowler', from: 'u142', to })
    await signIn(s, o.user || 'ad2')
    await body(s, k)
  } catch (e) { say('ERROR', k, String(e).split('\n')[0].slice(0, 300)); row(id, dev, 'NOT EXERCISED', 'script stopped: ' + String(e).split('\n')[0].slice(0, 200), [await pic(s, k + '-error')]) }
  finally { FACT(k + '.errs', s.errs); ERRS.push(...s.errs.map(e => `${k}: ${e}`)); await s.ctx.close().catch(() => {}) }
}
const ERRS = []
const state = async s => ({ bar: await barSq(s), badge: await badge(s), page: await curPage(s), tabs: await navTabs(s), form: await formNow(s) })
/* the store searched for a callsign (a person record anywhere in the saved data) */
const stored = (s, cs) => s.page.evaluate(cs => Object.keys(localStorage).filter(k => (localStorage.getItem(k) || '').includes('"' + cs + '"')), cs)

/* open the form on Users of `on` (142 by home; 149 by his pick), fill it, picture it, maybe hide it */
async function prepare(s, k, { on = 142, fill = 'full', via = 'users', hide = null }) {
  if (on === 149) await pickSq(s, 149)
  if (via === 'quals') { await go(s, 'quals'); await press(s, '#qAddToggle', k + '-qualsadd', 1200) }
  else { await adminCat(s, 'Users', k + '-users'); await press(s, '#accAddOpen', k + '-open', 700) }
  const proof = await s.page.evaluate(() => { const e = document.querySelector('#accAddCs'); if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), inView: r.top >= 0 && r.bottom <= innerHeight, focus: document.activeElement?.id } })
  FACT(k + '.formOpened', proof)
  await fills[fill](s, k)
  const f = await formNow(s); FACT(k + '.formTyped', f)
  await s.page.locator('#accAddBlock').scrollIntoViewIfNeeded().catch(() => {})
  const before = await pic(s, k + '-before')
  if (hide) {
    if (hide === 'back') { await press(s, '.adm-back', k + '-back', 700) } else await adminCat(s, hide, k + '-hide')
    FACT(k + '.hidden', { cats: await cats(s), formDrawn: (await formNow(s)).open })
  }
  return { f, before }
}
/* midnight T and what is said; expect = the exact words, or null for silence */
async function crossT(s, k, expect, { watch = 7000 } = {}) {
  const p0 = await perfNow(s)
  await midnightT(s)
  const pre = await pic(s, k + '-2359')
  const c = await catchNote(s, k, expect ? 9000 : watch, p0)
  await waitClock(s, '2026-07-16T00:00:03')   // the wake (00:00:01) is behind us before anything is judged
  await sleep(expect ? 6000 : 1500)          // the note's lifetime and beyond, still watching
  const said = await sayings(s, p0)
  const st = await state(s)
  return { c, said, st, pics: [pre, ...(c.pics || [])] }
}
const verdictNote = (r, expect) => {
  if (!expect) return !r.c.seen && r.said.length === 0
  const once = r.said.filter(t => t === expect).length === 1 && r.said.length === 1
  return r.c.seen && r.c.settled?.text === expect && r.c.settled.op > 0.9 && r.c.settled.inside && once
}
const nShort = r => ({ seen: r.c.seen, text: r.c.settled?.text ?? r.c.first?.text, op: r.c.settled?.op, inside: r.c.settled?.inside, at: r.c.settled?.at, box: r.c.settled?.box, said: r.said, after: { bar: r.st.bar, badge: r.st.badge, page: r.st.page, admin: r.st.tabs.includes('admin'), form: r.st.form.open, opener: r.st.form.opener } })
/* the Hunter landing: member badge, 150's (or `to`'s), no Admin; the page View-only Sched */
const landed = (r, to = 150) => /member/i.test(r.st.badge || '') && String(r.st.bar || '').startsWith(String(to)) && !r.st.tabs.includes('admin')

/* ---------------- the scenarios ---------------- */
/* a plain run: open, fill, (hide), midnight T, judge the note and the landing; the store searched for the callsign */
async function plain(id, dev, o) {
  await scenario(id, dev, o, async (s, k) => {
    const { before } = await prepare(s, k, o)
    const r = await crossT(s, k, o.expect)
    const cs = o.cs || 'Bandit'
    const st = await stored(s, cs)
    const ok = verdictNote(r, o.expect) && (o.landing === false || landed(r, o.to || 150)) && !st.length
    row(id, dev, o.record ? 'RECORD' : ok ? 'PASS' : 'FAIL', { want: o.expect, ...nShort(r), storedHits: st }, [before, ...r.pics])
    if (o.after) await o.after(s, k, r)
  })
}
const devs = ['d', 'p']
const H = { pid: 'prowler' }
/* F-S2 / A-S02 - the core: full form on 142, his move to 150 */
for (const dev of devs) await scenario('F-S2', dev, H, async (s, k) => {
  const { before } = await prepare(s, k, { fill: 'full' })
  const r = await crossT(s, k, N1(150, 'Bandit', 142))
  const sync = await s.page.evaluate(() => [...document.querySelectorAll('.topbar *')].filter(e => /sync|slow/i.test(e.textContent || '') && e.children.length === 0 && e.getBoundingClientRect().width > 0).map(e => e.textContent.trim()).slice(0, 4))
  const ok = verdictNote(r, N1(150, 'Bandit', 142)) && landed(r)
  row('F-S2', dev, ok ? 'PASS' : 'FAIL', { ...nShort(r), syncMarks: sync, curPage: r.st.page, tabs: r.st.tabs }, [before, ...r.pics])
  const landedPic = await pic(s, k + '-landed')
  /* A-S02: a member at home has more than View-only Sched and Help */
  row('A-S02', dev, landed(r) && r.st.page === 'viewsched' && r.st.tabs.length > 2 ? 'PASS' : 'FAIL', { page: r.st.page, tabs: r.st.tabs, badge: r.st.badge, bar: r.st.bar }, [landedPic])
  /* the note never again: focus, a page change, 15 s */
  const p1 = await perfNow(s)
  await s.page.evaluate(() => { window.dispatchEvent(new Event('focus')); document.dispatchEvent(new Event('visibilitychange')) })
  await sleep(1500); await go(s, 'inputs'); await go(s, 'viewsched'); await sleep(12000)
  const again = await sayings(s, p1)
  row('F-S2', dev, again.includes(N1(150, 'Bandit', 142)) ? 'FAIL' : 'PASS', { step: 'never again after focus, two page changes, 15 s', said: again }, [await pic(s, k + '-after15s')])
  /* nothing added anywhere: as Saber, every squadron's Users searched, and Quals */
  await signOut(s); await signIn(s, 'ad')
  const look = []
  for (const sq of [142, 149, 150]) {
    if (!String(await barSq(s)).startsWith(String(sq))) await pickSq(s, sq)
    await adminCat(s, 'Users'); await vis(s, '#accFind').first().fill('Bandit'); await sleep(700)
    const rows = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person] .acc-name')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.textContent.trim()))
    const none = await s.page.locator('#accNoMatch').isVisible().catch(() => false)
    look.push({ sq, rows, nobodyMatches: none }); await pic(s, `${k}-saber-${sq}-search`)
  }
  await go(s, 'quals'); await sleep(600)
  const q = await s.page.evaluate(() => (document.querySelector('#page-quals')?.innerText || '').includes('Bandit'))
  row('F-S2', dev, look.every(l => !l.rows.some(n => /^Bandit/.test(n))) && !q ? 'PASS' : 'FAIL', { step: 'nothing added (Saber, Users of 142/149/150 searched; Quals)', look, qualsHasBandit: q }, look.map(l => `${k}-saber-${l.sq}-search.png`))
  if (dev === 'd') {
    /* F-S23: 149's admin's bell - the Plan-ended line once, nothing about Bandit */
    await signOut(s); await signIn(s, 'ad9')
    await press(s, '#notifyBell', k + '-bell', 900)
    const lines = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].map(e => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 30))
    const bp = await pic(s, k + '-kestrel-bell')
    const plan = lines.filter(l => /Plan of 149 ended/i.test(l))
    row('F-S23', dev, plan.length === 1 && !lines.some(l => /Bandit/.test(l)) ? 'PASS' : 'FAIL', { lines }, [bp])
  }
})
/* F-S2b / A-S05 (visible): nothing typed - silent; F-S2c / A-S06 seat only - N2 */
for (const dev of devs) await plain('F-S2b', dev, { ...H, fill: 'none', expect: null })
for (const dev of devs) await plain('F-S2c', dev, { ...H, fill: 'seat', expect: N2(150, 142) })
/* A-S06 Hunter: each other box alone */
for (const dev of devs) for (const f of ['ini', 'seatcat', 'signin', 'signinrole']) await plain('A-S06-' + f, dev, { ...H, fill: f, expect: N2(150, 142) })
/* A-S07 Hunter: a date picked alone (the day shown; 18; 18 then 15) */
for (const dev of devs) for (const f of ['d15', 'd18', 'd18then15']) await plain('A-S07-' + f, dev, { ...H, fill: f, expect: N2(150, 142) })
/* F-S3 / A-S04: on 149's Users by his Plan; after midnight he must not reach 149 to add */
for (const dev of devs) await plain('F-S3', dev, { ...H, on: 149, fill: 'full', expect: N1(150, 'Bandit', 149), after: async (s, k) => {
  const menu = await s.page.evaluate(() => [...document.querySelectorAll('#sqnMenu .sqm-num')].map(e => e.textContent.trim()))
  await press(s, '#sqnMenuBtn', k + '-picker', 500).catch(() => {})
  const rowsNow = await s.page.evaluate(() => [...document.querySelectorAll('#sqnMenu .sqm-row')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.innerText.replace(/\s+/g, ' ').trim()))
  row('A-S04', s.dev, rowsNow.some(r => /^149/.test(r) && /plan/i.test(r)) ? 'FAIL' : 'PASS', { step: 'his Plan of 149 gone after the move (the picker)', pickerRows: rowsNow, before: menu }, [await pic(s, k + '-picker')])
} })
/* F-S14 / A-S08: typed, then out of sight (desktop another Admin section; phone Back to categories) */
for (const dev of devs) await plain('F-S14', dev, { ...H, fill: 'full', hide: dev === 'p' ? 'back' : 'Data', expect: N1(150, 'Bandit', 142) })
for (const dev of devs) await plain('A-S08-seat', dev, { ...H, fill: 'seat', hide: dev === 'p' ? 'back' : 'Squadron config', expect: N2(150, 142) })
for (const dev of devs) await plain('A-S05-hidden', dev, { ...H, fill: 'none', hide: dev === 'p' ? 'back' : 'Squadrons', expect: null })
/* the state tables' remaining Hunter cells (desktop) */
await plain('ST-vis-csdate', 'd', { ...H, fill: 'csdate', expect: N1(150, 'Bandit', 142) })
await plain('ST-vis-seatdate', 'd', { ...H, fill: 'seatdate', expect: N2(150, 142) })
await plain('ST-vis-returned', 'd', { ...H, fill: 'returned', expect: null })
await plain('ST-hid-date', 'd', { ...H, fill: 'd18', hide: 'Data', expect: N2(150, 142) })
await plain('ST-hid-csdate', 'd', { ...H, fill: 'csdate', hide: 'Data', expect: N1(150, 'Bandit', 142) })
await plain('ST-hid-seatdate', 'd', { ...H, fill: 'seatdate', hide: 'Data', expect: N2(150, 142) })
await plain('ST-hid-returned', 'd', { ...H, fill: 'returned', hide: 'Data', expect: null })
/* F-S34: Hunter moves to 149 - (a) the form on 142; (b) the form on 149 by his Plan (RECORD for his look) */
await plain('F-S34a', 'd', { ...H, to: 149, fill: 'full', expect: N1(149, 'Bandit', 142), landing: false })
await plain('F-S34b', 'd', { ...H, to: 149, on: 149, fill: 'full', expect: N1(149, 'Bandit', 149), record: true, landing: false })

/* F-S8: the press in the gap - the clock paused at 00:00:00.300 (before the app's own 00:00:01 wake), Add pressed */
await scenario('F-S8', 'd', H, async (s, k) => {
  const { before } = await prepare(s, k, { fill: 'full' })
  FACT(k + '.afterPrepare', { form: await formNow(s), at: await s.page.evaluate(() => new Date().toString()) })
  await s.page.clock.pauseAt(T('2026-07-15T23:59:59.900')); await sleep(500)
  FACT(k + '.at235959', { form: await formNow(s), log: await nlog(s) })
  await s.page.clock.pauseAt(T('2026-07-16T00:00:00.300'))
  await sleep(600)
  FACT(k + '.log', await nlog(s))
  const at = await s.page.evaluate(() => new Date().toString())
  const pre = await formNow(s); const prePic = await pic(s, k + '-gap-before-press')
  FACT(k + '.gap', { at, form: pre, bar: await barSq(s), badge: await badge(s) })
  if (!pre.open || !/00:00:00/.test(at)) { row('F-S8', 'd', 'NOT EXERCISED', { why: 'the form was not still drawn in the gap', at, pre }, [prePic]); return }
  const p0 = await perfNow(s)
  await press(s, '#accAdd', null, 120)
  const pressPic = await pic(s, k + '-gap-pressed')
  await sleep(400)
  const n = await noteNow(s); const clip = await noteClip(s)
  const notePic = await pic(s, k + '-gap-note'); const closePic = clip ? await pic(s, k + '-gap-note-close', clip) : null
  const atPress = { note: n, form: await formNow(s), bar: await barSq(s), badge: await badge(s), page: await curPage(s), stored: await stored(s, 'Bandit') }
  FACT(k + '.atPress', atPress)
  await s.page.clock.resume()
  await waitClock(s, '2026-07-16T00:00:04'); await sleep(6000)
  const said = await sayings(s, p0); const st = await state(s)
  const after = await pic(s, k + '-after-wake')
  const ok = n.shown && n.text === N1(150, 'Bandit', 142) && said.filter(t => t === N1(150, 'Bandit', 142)).length === 1 && !atPress.form.open && !atPress.stored.length && /member/i.test(st.badge) && st.page === 'viewsched' && !(await stored(s, 'Bandit')).length
  row('F-S8', 'd', ok ? 'PASS' : 'FAIL', { atPress: { text: n.text, op: n.op, inside: n.inside, form: atPress.form.open, bar: atPress.bar, badge: atPress.badge }, saidAcrossWake: said, after: { bar: st.bar, badge: st.badge, page: st.page, admin: st.tabs.includes('admin') } }, [before, prePic, pressPic, notePic, closePic, after].filter(Boolean))
})
/* A-S10 (Hunter's half): Ranger's row, Newface's Give access and the add form all changed, then his move */
async function threePieces(s, k) {
  await adminCat(s, 'Users', k + '-users')
  await press(s, s.page.locator('[data-person="bane"] .acc-tap').first(), k + '-rowopen', 700)
  await typeIn(s, '#accEdName', 'x', k + '-rowname')
  await press(s, s.page.locator('[data-approve]').first(), k + '-giveopen', 700)
  await selectIn(s, '#apvCat', 'B', k + '-givecat')
  await press(s, '#accAddOpen', k + '-open', 700)
  await fills.full(s, k)
  const pieces = await s.page.evaluate(() => ({ row: document.querySelector('#accEdName')?.value ?? null, giveCat: document.querySelector('#apvCat')?.value ?? null, add: document.querySelector('#accAddCs')?.value ?? null }))
  FACT(k + '.pieces', pieces); return pieces
}
const THREE = [ROWW('Ranger'), ROWW('Newface'), N1(150, 'Bandit', 142)]
for (const dev of devs) await scenario('A-S10', dev, H, async (s, k) => {
  const pieces = await threePieces(s, k)
  await s.page.locator('#accAddBlock').scrollIntoViewIfNeeded(); const before = await pic(s, k + '-before')
  const r = await crossT(s, k, 'x')
  const t = r.c.settled?.text || ''
  const idx = THREE.map(x => t.indexOf(x))
  const inOrder = idx.every(i => i >= 0) && idx[0] < idx[1] && idx[1] < idx[2]
  const ok = r.c.seen && inOrder && r.said.length === 1 && r.c.settled.inside && r.c.settled.op > 0.9
  row('A-S10', dev, ok ? 'PASS' : 'FAIL', { pieces, ...nShort(r), order: idx, notStored: !(await stored(s, 'Bandit')).length }, [before, ...r.pics])
})
for (const dev of devs) await scenario('A-S10-hidden', dev, H, async (s, k) => {
  const pieces = await threePieces(s, k)
  const before = await pic(s, k + '-before')
  if (dev === 'p') await press(s, '.adm-back', k + '-back', 700); else await adminCat(s, 'Data', k + '-hide')
  const r = await crossT(s, k, 'x')
  const t = r.c.settled?.text || ''
  const add = t.includes(N1(150, 'Bandit', 142)) && r.said.length === 1
  /* the add sentence is owed (decision (g)); the row's and Give access's when hidden are their own rules - recorded */
  row('A-S10-hidden', dev, add ? (t === N1(150, 'Bandit', 142) ? 'PASS' : 'RECORD') : 'FAIL', { pieces, ...nShort(r) }, [before, ...r.pics])
})
/* A-S12 (Hunter's half): Quals' "+ Add person" (and pressed again while typed); an add that succeeded, then empty; a second man */
for (const dev of devs) await scenario('A-S12-quals', dev, H, async (s, k) => {
  await go(s, 'quals'); const qp = await pic(s, k + '-quals')
  await press(s, '#qAddToggle', k + '-qualsadd', 1300)
  const proof = await s.page.evaluate(() => { const e = document.querySelector('#accAddCs'); if (!e) return null; const r = e.getBoundingClientRect(); return { page: window.CURPAGE, top: Math.round(r.top), inView: r.top >= 0 && r.bottom <= innerHeight } })
  const landedPic = await pic(s, k + '-landed-users')
  await fills.full(s, k)
  const f1 = await formNow(s)
  row('A-S12-quals', dev, proof?.inView && proof.page === 'admin' && f1.open && f1.cs === 'Bandit' ? 'PASS' : 'FAIL', { step: 'Quals opener lands on Users with the form in view; typed', proof, f1 }, [qp, landedPic])
  const r = await crossT(s, k, N1(150, 'Bandit', 142))
  row('A-S12-quals', dev, verdictNote(r, N1(150, 'Bandit', 142)) && landed(r) && !(await stored(s, 'Bandit')).length ? 'PASS' : 'FAIL', nShort(r), r.pics)
})
/* A-S12 (j): the Quals opener pressed again while the form holds typing - first, does leaving Admin for Quals keep it? */
for (const dev of devs) await scenario('A-S12-again', dev, H, async (s, k) => {
  await go(s, 'quals'); await press(s, '#qAddToggle', k + '-qualsadd', 1300)
  await fills.full(s, k); const f1 = await formNow(s); const typedPic = await pic(s, k + '-typed')
  await go(s, 'quals'); await go(s, 'admin')
  if (s.phone && (await cats(s)).length) await adminCat(s, 'Users', k + '-users')
  const fBack = await formNow(s); const backPic = await pic(s, k + '-back-by-tab')
  await go(s, 'quals'); await press(s, '#qAddToggle', k + '-qualsadd2', 1300)
  const f2 = await formNow(s); const again = await pic(s, k + '-reopened')
  const opener = await s.page.locator('#accAddOpen').count()
  row('A-S12-again', dev, 'RECORD', { step: 'typed (Quals opener), away to Quals and back by the top bar, then the Quals opener again', f1, fBack, f2, openerShownWithForm: opener }, [typedPic, backPic, again])
})
async function addOne(s, k, cs) {
  await adminCat(s, 'Users', k + '-users'); await press(s, '#accAddOpen', k + '-open', 700)
  await typeIn(s, '#accAddCs', cs, k + '-cs1'); await selectIn(s, '#accAddSeat', 'Pilot', k + '-seat1'); await selectIn(s, '#accAddCat', 'C', k + '-cat1')
  await press(s, '#accAdd', k + '-add1', 500)
  const receipt = (await noteNow(s)).text; const f = await formNow(s)
  const rp = await pic(s, k + '-receipt')
  FACT(k + '.added', { receipt, form: f, stored: await stored(s, cs) })
  return { receipt, f, rp }
}
for (const dev of devs) await scenario('A-S12-empty', dev, H, async (s, k) => {
  const a = await addOne(s, k, 'Jolt')
  const r = await crossT(s, k, null)
  const kept = (await stored(s, 'Jolt')).length > 0
  row('A-S12-empty', dev, a.f.open && !a.f.cs && verdictNote(r, null) && kept && landed(r) ? 'PASS' : 'FAIL', { receipt: a.receipt, formAfterAdd: a.f, ...nShort(r), joltStored: kept }, [a.rp, ...r.pics])
})
for (const dev of devs) await scenario('A-S12-second', dev, H, async (s, k) => {
  const a = await addOne(s, k, 'Jolt')
  await typeIn(s, '#accAddCs', 'Vortex', k + '-cs2')
  const before = await pic(s, k + '-before')
  const r = await crossT(s, k, N1(150, 'Vortex', 142))
  row('A-S12-second', dev, verdictNote(r, N1(150, 'Vortex', 142)) && (await stored(s, 'Jolt')).length && !(await stored(s, 'Vortex')).length && landed(r) ? 'PASS' : 'FAIL', { receipt: a.receipt, ...nShort(r) }, [a.rp, before, ...r.pics])
})
await scenario('ST-hid-emptied', 'd', H, async (s, k) => {
  const a = await addOne(s, k, 'Jolt')
  await adminCat(s, 'Data', k + '-hide')
  const r = await crossT(s, k, null)
  row('ST-hid-emptied', 'd', verdictNote(r, null) && landed(r) ? 'PASS' : 'FAIL', { receipt: a.receipt, ...nShort(r) }, [a.rp, ...r.pics])
})

/* A-S29: rights lost at midnight with NO move - Saber posts Hunter out overseas from Thu 16 Jul on the Leave War (the bid
   window's more actions -> Post out -> Overseas Sqn, its date picked); then Hunter types an add on 142 and midnight comes */
const TT = id => `[data-testid="${id}"]`
for (const dev of devs) await scenario('A-S29', dev, { move: false, user: 'ad' }, async (s, k) => {
  const P = s.page
  await go(s, 'leavewar'); await sleep(1500)
  await press(s, TT('lw-tab-grid'), k + '-grid', 800)
  const cell = TT('cell-prowler-2026-07-16')
  for (let i = 0; i < 4 && !(await P.locator(cell).count()); i++) { await press(s, TT('month-JUL'), null, 1200) }
  await press(s, cell, k + '-cell', 700)
  await press(s, TT('bid-more'), k + '-more', 400)
  await press(s, TT('bid-postout'), k + '-postout', 600)
  const chips = await P.evaluate(() => [...document.querySelectorAll('[aria-pressed]')].filter(b => b.getBoundingClientRect().width > 0).map(b => b.textContent.trim() + ':' + b.getAttribute('aria-pressed')))
  const d0 = await P.locator(TT('po-date')).getAttribute('data-value').catch(() => null)
  if (d0 !== '2026-07-16') { await press(s, TT('po-date'), k + '-podate', 600); await press(s, TT('dcal-day-2026-07-16'), k + '-poday', 600) }
  const sheet = await pic(s, k + '-sheet')
  const poLine = nrm(await P.locator(TT('po-line')).first().innerText().catch(() => ''))
  await press(s, TT('po-confirm'), k + '-confirm', 1200)
  const said0 = (await noteNow(s)).text
  FACT(k + '.posted', { chips, d0, date: await P.locator(TT('po-date')).getAttribute('data-value').catch(() => null), poLine, said0 })
  const posted = await pic(s, k + '-posted')
  await signOut(s); await signIn(s, 'ad2')
  const { before } = await prepare(s, k, { fill: 'full' })
  const r = await crossT(s, k, null, { watch: 9000 })
  const st = await stored(s, 'Bandit')
  const moveWords = r.said.some(t => /from today, so/.test(t))
  /* EXPECTED (A-S29, Brief 1 (d)): no "You are 150's..." sentence; nothing added; the add closes silently - posting/session messages may stand */
  row('A-S29', dev, !moveWords && !st.length && !r.st.form.open ? 'PASS' : 'FAIL', { poLine, said0, ...nShort(r), storedHits: st, onSignIn: await P.locator('#luser:visible').count() }, [sheet, posted, before, ...r.pics, await pic(s, k + '-end')])
})

say('\nERRORS', JSON.stringify(ERRS))
await closeAll()
