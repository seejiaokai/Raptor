/* [PLAN-BANNER-IN-USE] D3175 walk (4 Dec 26), walker W2 — the look banner on Edit Schedule's week and the Scheduler Board.
   One run = one size: SIZE=P402 | P375 | D1536 | N1050 (narrow desktop). Scenarios 1–8 and the plain-user round of W2's brief.
   Recipe: br-route.mjs (the host's passing route). Every write through the app's own controls; reads by p.evaluate.
   Run from raptor-port/: SIZE=D1536 node scripts/handpass/brw2-walk.mjs */
const LAB = process.env.SIZE || 'D1536'
process.env.ALW_URL ||= 'http://localhost:4197/'
process.env.ALW_OUT ||= `docs/img/handpass/2026-12-04-banner-row/W2/${LAB}`
const SCR = 'C:/Users/User/AppData/Local/Temp/claude/s/698995723786/scratchpad/w2'
process.env.TFB_LOG = `${SCR}/walk-${LAB}.log`
process.env.TFB_RES = `${SCR}/walk-${LAB}.jsonl`
const fs = await import('node:fs')
fs.mkdirSync(SCR, { recursive: true })
fs.rmSync(process.env.ALW_OUT, { recursive: true, force: true }); fs.mkdirSync(process.env.ALW_OUT, { recursive: true })
for (const f of [process.env.TFB_LOG, process.env.TFB_RES]) fs.rmSync(f, { force: true })
const W = await import('./brw2-lib.mjs')
const { T, L, log, res, pic, bar, judge, sig, brief, wc, armedState, around, stack, click, WEEK, BOARD } = W
console.log('brw2-walk v3 ' + LAB)
log('brw2-walk v3 ' + LAB)

const DESK = !LAB.startsWith('P')
if (LAB === 'P375') L.SIZES.P.opts.viewport = { width: 375, height: 812 }
if (LAB === 'N1050') L.SIZES.D.opts.viewport = { width: 1050, height: 800 }
const { b, p } = await L.world(DESK ? 'D' : 'P')
p.size = DESK ? 'D' : 'P'; p.lab = LAB; p._scen = 'zz-tap'
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const step = async (id, fn) => { try { return await fn() } catch (e) { res(p, id, 'BLOCKED', 'step threw', String(e.message || e).split('\n').slice(0, 3).join(' | ')); try { await pic(p, id + '-blocked') } catch {} return null } }
const colourOf = async root => { const k = await L.keyLine(p, root); return k ? Object.fromEntries(k.entries.map(e => [e.t, e.color])) : {} }
const neutral = c => { const m = /rgba?\((\d+), (\d+), (\d+)/.exec(c || ''); if (!m) return false; const [r, g, bb] = [+m[1], +m[2], +m[3]]; return Math.max(r, g, bb) - Math.min(r, g, bb) < 30 }
const rgbOf = c => (/rgba?\((\d+), (\d+), (\d+)/.exec(c || '') || []).slice(1, 4).join(',')
const warnTop = () => p.evaluate(() => {
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
  const c = [...document.querySelectorAll('#schedBoard *')].filter(e => vis(e) && /^\W*\d+ issues/.test(e.textContent.trim()) && e.textContent.trim().length < 60)
  const e = c[c.length - 1]; if (!e) return null
  const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]
})

/* ---------- set-up: Tuesday Original + AL1 with nothing waiting; Monday ORIG → AL1 → AL2 + one unpublished edit ---------- */
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
const setup = await step('setup', async () => {
  const out = []
  out.push(await T.setTraffic(p, 1, 0, ['TUE ORIG'])); out.push((await L.publishDay(p, 1)).st)
  out.push(await T.setTraffic(p, 1, 0, ['TUE AL1'])); out.push((await L.publishAL(p, 1)).st)
  out.push(await T.setTraffic(p, 0, 0, ['ORIG ONE'])); out.push(await T.setTraffic(p, 0, 1, ['ORIG TWO'])); out.push((await L.publishDay(p, 0)).st)
  out.push(await T.setTraffic(p, 0, 0, ['AL1 ONE'])); out.push((await L.publishAL(p, 0)).st)
  out.push(await T.setTraffic(p, 0, 0, ['AL2 ONE']))
  if (DESK) {
    /* ALL AVAIL on a Common Programme row, issued in AL2, so the board's availability window can be opened under the look */
    await L.openBoard(p, 0)
    const k = await p.evaluate(() => { const vis = e => e.getBoundingClientRect().width > 0; const e = [...document.querySelectorAll('#schedBoard [data-fill]')].find(e => vis(e) && /^a:0\.\d+\.\+$/.test(e.getAttribute('data-fill'))); return e ? e.getAttribute('data-fill') : null })
    out.push('allavail on ' + k + ': ' + (k ? await L.put(p, `[data-fill="${k}"]`, ['allavail']) : 'no + on the programme'))
    await L.closeBoard(p)
  }
  out.push((await L.publishAL(p, 0)).st)
  out.push(await T.setTraffic(p, 0, 0, ['DRAFT ONE']))
  log('setup', out)
  const w0 = await wc(p, 0), w1 = await wc(p, 1)
  const ok = same(w0.als, [1, 2]) && w0.waves[0] === 'DRAFT ONE' && same(w1.als, [1])
  res(p, 'setup', ok ? 'PASS' : 'BLOCKED', 'fixture landed (Mon AL1+AL2 + DRAFT ONE; Tue AL1, nothing waiting)', { mon: w0, tue: w1 })
  return ok
})
const live0 = await stack(p, WEEK(0))
log('live day stack', live0)

/* ---------- S1: Original, AL1, AL2 on the week ---------- */
const s1 = async (where) => {
  const root = where === 'board' ? BOARD : WEEK(0)
  const keyc = await colourOf(root)
  const ms = {}
  for (const v of ['Original', 'AL1', 'AL2']) {
    const r = await T.lookAt(p, 0, v)
    if (r !== 'ok') { res(p, `S1-${where}-${v}`, 'BLOCKED', 'could not open the look', r); continue }
    const m = await bar(p, root); ms[v] = m
    const ar = await around(p, root)
    const f = judge(m, { oneRow: LAB === 'D1536' && where === 'week' })
    if (v === 'Original') { if (!neutral(m.border)) f.push('Original border not neutral: ' + m.border); if (m.name && !neutral(m.name.color)) f.push('Original name coloured: ' + m.name.color) }
    else { const want = keyc[v]; if (!want) f.push('no key colour for ' + v); else { if (!m.border.includes(rgbOf(want).replace(/,/g, ', '))) f.push(`border ${m.border} not ${want}`); if (!m.name || rgbOf(m.name.color) !== rgbOf(want)) f.push(`name colour ${m.name && m.name.color} not ${want}`) } }
    if (m.name && +m.name.weight < 600) f.push('name not bold ' + m.name.weight)
    const pc = await pic(p, `s1-${where}-${v}`, [root + ' .dprev-bar', root + ' .alkey'])
    res(p, `S1-${where}-${v}`, f.length ? 'FAIL' : 'PASS', 'banner rules + colour of ' + v, { breaks: f, m: brief(m), keyColour: keyc[v] || null, around: ar }, pc)
  }
  /* the layout across the three versions: only the name may change */
  const ks = Object.keys(ms)
  if (ks.length === 3) {
    const shape = m => ({ h: m.barH, lines: m.lines, btns: m.btns.map(b => b.attr + ':' + (b.box[1] - m.barBox[1]) + ',' + b.box[3] + ',' + b.box[2]), eye: m.eye && [m.eye.box[1] - m.barBox[1]].concat(m.eye.box.slice(2)) })
    const sh = ks.map(k => shape(ms[k]))
    const jump = !(same(sh[0], sh[1]) && same(sh[1], sh[2]))
    res(p, `S1-${where}-steady`, jump ? 'FAIL' : 'PASS', 'layout steady across Original / AL1 / AL2', Object.fromEntries(ks.map((k, i) => [k, sh[i]])))
  }
  log('back live', await T.backLive(p, 0))
}
if (setup) await step('S1-week', () => s1('week'))

/* ---------- S5: changing versions clears a pending confirmation ---------- */
const s5 = async (where) => {
  const root = where === 'board' ? BOARD : WEEK(0)
  const w0 = await wc(p, 0)
  await T.lookAt(p, 0, 'AL1'); await click(p, root + ' .dprev-bar [data-restore]')
  const a1 = await armedState(p, root); const p1 = await pic(p, `s5-${where}-AL1-armed`, [root + ' .dprev-bar'])
  await T.lookAt(p, 0, 'Original'); const a2 = await armedState(p, root); const p2 = await pic(p, `s5-${where}-Original-after-armed`, [root + ' .dprev-bar'])
  await T.lookAt(p, 0, 'AL1'); const a3 = await armedState(p, root); const p3 = await pic(p, `s5-${where}-AL1-again`, [root + ' .dprev-bar'])
  const w1 = await wc(p, 0)
  const ok = /Discard/.test(a1.load || '') && a1.keep && a2.load === 'Load onto working copy' && !a2.keep && a3.load === 'Load onto working copy' && !a3.keep && same(w0, w1)
  res(p, `S5-${where}`, ok ? 'PASS' : 'FAIL', 'armed on AL1, then Original, then AL1: plain Load, nothing discarded', { armed: a1, original: a2, al1Again: a3, wcSame: same(w0, w1), w1 }, [p1, p2, p3])
  log('back live', await T.backLive(p, 0))
}
if (setup) await step('S5-week', () => s5('week'))

/* ---------- S6: the keyboard (desktop) ---------- */
const ring = () => p.evaluate(() => { const e = document.activeElement; if (!e) return null; const cs = getComputedStyle(e); return { t: (e.textContent || '').trim().slice(0, 40), attr: e.hasAttribute('data-golive') ? 'back' : e.hasAttribute('data-restcancel') ? 'keep' : e.hasAttribute('data-restore') ? 'load' : e.tagName, outline: cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor + ' off' + cs.outlineOffset, shadow: cs.boxShadow.slice(0, 80), fv: e.matches(':focus-visible') } })
const s6 = async () => {
  const root = WEEK(0)
  const w0 = await wc(p, 0)
  await T.lookAt(p, 0, 'AL2')
  const t = await p.locator(root + ' .dprev-bar .dprev-txt').first().boundingBox()
  await p.mouse.click(t.x + t.width / 2, t.y + t.height / 2); await p.waitForTimeout(200)
  const seq = []
  const press = async k => { await p.keyboard.press(k); await p.waitForTimeout(250); const r = await ring(); seq.push(k + '→' + (r && r.attr)); return r }
  const r1 = await press('Tab'); const q1 = await pic(p, 's6-tab-load', [root + ' .dprev-bar'], 10)
  const r2 = await press('Shift+Tab'); const q2 = await pic(p, 's6-shifttab-back', [root + ' .dprev-bar'], 10)
  const r3 = await press('Tab')
  await p.keyboard.press('Enter'); await p.waitForTimeout(500)
  const armed = await armedState(p, root); const fa = await ring(); const q3 = await pic(p, 's6-enter-armed', [root + ' .dprev-bar'], 10)
  const r4 = await press('Tab'); const q4 = await pic(p, 's6-tab-keep', [root + ' .dprev-bar'], 10)
  const r5 = await press('Shift+Tab'); const q5 = await pic(p, 's6-shifttab-discard', [root + ' .dprev-bar'], 10)
  const r6 = await press('Tab')
  await p.keyboard.press('Enter'); await p.waitForTimeout(500)
  const after = await armedState(p, root); const w1 = await wc(p, 0); const q6 = await pic(p, 's6-enter-keep', [root + ' .dprev-bar'], 10)
  const ringOk = [r1, r2, r4, r5].every(r => r && r.fv && (!/none/.test(r.outline) || r.shadow !== 'none'))
  const ok = r1.attr === 'load' && r2.attr === 'back' && r3.attr === 'load' && /Discard/.test(armed.load || '') && r4.attr === 'keep' && r5.attr === 'load' && r6.attr === 'keep' && after.bar && after.load === 'Load onto working copy' && !after.keep && same(w0, w1) && ringOk
  res(p, 'S6-keys', ok ? 'PASS' : 'FAIL', 'Tab / Shift+Tab reach Back, Load, Keep editing; Enter presses only the focused one; ring shown', { seq, rings: [r1, r2, r4, r5], focusAfterArm: fa, armed, after, wcSame: same(w0, w1) }, [q1, q2, q3, q4, q5, q6])
  /* the same ring once the buttons have wrapped (a narrow desktop) */
  await p.setViewportSize({ width: 760, height: 864 }); await p.waitForTimeout(400)
  await p.mouse.click(...(await (async () => { const b = await p.locator(root + ' .dprev-bar .dprev-txt').first().boundingBox(); return [b.x + 5, b.y + 5] })())); await p.waitForTimeout(200)
  const rn1 = await press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(400)
  const rn2 = await press('Tab'); const qn = await pic(p, 's6-760-keep-ring', [root + ' .dprev-bar'], 10)
  const rn3 = await press('Shift+Tab'); const qn2 = await pic(p, 's6-760-discard-ring', [root + ' .dprev-bar'], 10)
  const mn = await bar(p, root)
  res(p, 'S6-keys-760', [rn1, rn2, rn3].every(r => r && r.fv) ? 'PASS' : 'FAIL', 'focus ring at 760 wide, armed', { rings: [rn1, rn2, rn3], m: brief(mn) }, [qn, qn2])
  await click(p, root + ' .dprev-bar [data-restcancel]')
  await p.setViewportSize(L.SIZES.D.opts.viewport); await p.waitForTimeout(400)
  /* another day's look, then back: each banner its own day's */
  const l1 = await T.lookAt(p, 1, 'AL1')
  const both = await p.evaluate(() => [...document.querySelectorAll('#eWeek .dprev-bar')].filter(e => e.getBoundingClientRect().width > 0).map(e => ({ day: e.closest('section.day').getAttribute('data-day'), back: e.querySelector('[data-golive]').getAttribute('data-golive'), load: (e.querySelector('[data-restore]') || {}).getAttribute?.('data-restore'), text: e.innerText.replace(/\s+/g, ' ').slice(0, 60) })))
  const qb = await pic(p, 's6-two-days', [WEEK(0) + ' .dprev-bar', WEEK(1) + ' .dprev-bar'])
  await T.backLive(p, 1)
  const after2 = await p.evaluate(() => [...document.querySelectorAll('#eWeek .dprev-bar')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.closest('section.day').getAttribute('data-day') + ':' + e.innerText.replace(/\s+/g, ' ').slice(0, 40)))
  const own = both.every(x => x.day === x.back && x.day === x.load)
  res(p, 'S6-own-day', own && after2.length === 1 && after2[0].startsWith('0:') ? 'PASS' : 'FAIL', 'Tuesday look beside Monday look: each banner its own day; Tuesday back leaves Monday\'s', { lookTue: l1, both, afterTueBack: after2 }, qb)
  await T.backLive(p, 0)
}
if (setup && LAB === 'D1536') await step('S6', s6)

/* ---------- S7: widths, an armed look, 1536 → 700 ---------- */
const s7 = async (where) => {
  const root = where === 'board' ? BOARD : WEEK(0)
  await T.lookAt(p, 0, 'AL2'); await click(p, root + ' .dprev-bar [data-restore]')
  let last = '', fails = [], seen = []
  const widths = []; for (let w = 1536; w > 700; w -= 60) widths.push(w); widths.push(700)
  for (const w of widths) {
    await p.setViewportSize({ width: w, height: 864 }); await p.waitForTimeout(350)
    const m = await bar(p, root); const s = sig(m); const f = judge(m)
    let q = null
    if (s !== last || f.length) q = await pic(p, `s7-${where}-${w}`, [root + ' .dprev-bar'])
    seen.push({ w, s, barW: m.barBox && m.barBox[2], breaks: f, pic: q })
    if (f.length) fails.push({ w, f })
    last = s
  }
  await p.setViewportSize(L.SIZES.D.opts.viewport); await p.waitForTimeout(400)
  res(p, `S7-${where}`, fails.length ? 'FAIL' : 'PASS', 'armed banner at every width 1536 → 700 (60px steps)', { fails, seen }, seen.filter(x => x.pic).map(x => x.pic))
  await click(p, root + ' .dprev-bar [data-restcancel]')
  await T.backLive(p, 0)
}
if (setup && LAB === 'D1536') await step('S7-week', () => s7('week'))

/* ---------- S2: armed with one edit — Keep editing, Back, then confirm ---------- */
const s2 = async () => {
  const root = WEEK(0)
  const w0 = await wc(p, 0)
  await T.lookAt(p, 0, 'AL2')
  const m0 = await bar(p, root); const a0 = await around(p, root); const q0 = await pic(p, 's2-before', [root + ' .dprev-bar', root + ' .alkey', root + ' .signedln'])
  await click(p, root + ' .dprev-bar [data-restore]')
  const st1 = await armedState(p, root); const m1 = await bar(p, root); const a1 = await around(p, root); const w1 = await wc(p, 0)
  const q1 = await pic(p, 's2-armed', [root + ' .dprev-bar', root + ' .alkey', root + ' .signedln'])
  const bk = m => (m.btns.find(b => b.attr === 'back') || {}).box, ld = m => (m.btns.find(b => b.attr === 'load') || {}).box
  const f1 = judge(m1)
  const words = st1.load === 'Discard 1 edit & load — confirm' && st1.keep === 'Keep editing'
  const moved = { back: [bk(m0), bk(m1)], load: [ld(m0), ld(m1)], barH: [m0.barH, m1.barH], signed: [a0.signed, a1.signed], key: [a0.key, a1.key] }
  const keyOver = a1.key && a1.bar && a1.key[1] + a1.key[3] > a1.bar[1] + 0.5 && a1.key[1] < a1.bar[1] + a1.bar[3]
  res(p, 'S2-armed', words && same(w0, w1) && !f1.length && !keyOver ? 'PASS' : 'FAIL', 'one press: "Discard 1 edit & load — confirm" + "Keep editing", nothing changed', { st1, breaks: f1, wcSame: same(w0, w1), moved, keyOverBar: keyOver, m: brief(m1) }, [q0, q1])
  await click(p, root + ' .dprev-bar [data-restcancel]')
  const st2 = await armedState(p, root); const m2 = await bar(p, root); const q2 = await pic(p, 's2-keep-editing', [root + ' .dprev-bar', root + ' .alkey'])
  res(p, 'S2-keep', st2.bar && st2.load === 'Load onto working copy' && !st2.keep && same(w0, await wc(p, 0)) ? 'PASS' : 'FAIL', 'Keep editing: look still open, plain Load back', { st2, moved: { back: bk(m2), load: ld(m2), barH: m2.barH } }, q2)
  await T.backLive(p, 0)
  const w3 = await wc(p, 0); const st3 = await armedState(p, root); const q3 = await pic(p, 's2-back-live', [root + ' .day-head', root + ' .alkey'])
  res(p, 'S2-back', !st3.bar && same(w0, w3) ? 'PASS' : 'FAIL', 'Back to live copy: banner gone, working copy unchanged', { w3, st3 }, q3)
  await T.lookAt(p, 0, 'AL2'); await click(p, root + ' .dprev-bar [data-restore]')
  const st4 = await armedState(p, root)
  await click(p, root + ' .dprev-bar [data-restore]'); await p.waitForTimeout(500)
  const st5 = await armedState(p, root); const w5 = await wc(p, 0); const after = await stack(p, root)
  const q5 = await pic(p, 's2-confirmed', [root + ' .day-head', root + ' .alkey'])
  const qFull = await pic(p, 's2-confirmed-screen')
  const note = await L.note(p)
  const strip = JSON.stringify(after) !== JSON.stringify(live0)
  res(p, 'S2-confirm', !st5.bar && w5.waves[0] === 'AL2 ONE' && same(w5.als, [1, 2]) ? 'PASS' : 'FAIL', 'confirm: banner gone, working copy holds AL2', { armedBeforeConfirm: st4, st5, w5, note }, [q5, qFull])
  res(p, 'S2-no-strip', strip ? 'NOTE' : 'PASS', 'the day\'s stack after confirm vs live before any look (an empty strip would show as an extra or taller block)', { before: live0, after }, q5)
}
if (setup) await step('S2', s2)

/* ---------- edits for S3: 2–3 more unpublished edits ---------- */
const edits = setup ? await step('edits', async () => {
  const out = [await T.setTraffic(p, 0, 0, ['EDIT A']), await T.setTraffic(p, 0, 1, ['EDIT B'])]
  const nw = await p.evaluate(() => window.DAYS[0].waves.length)
  if (nw > 2) out.push(await T.setTraffic(p, 0, 2, ['EDIT C']))
  const w = await wc(p, 0); log('edits', out, w)
  return w
}) : null

/* ---------- the board: S1, S5, S8, S7, S3 ---------- */
const boardOk = setup ? await step('open-board', async () => L.openBoard(p, 0)) : false
const wt0 = boardOk ? await warnTop() : null
if (boardOk) await step('S1-board', () => s1('board'))
if (boardOk) await step('S5-board', () => s5('board'))

const s8 = async () => {
  await T.lookAt(p, 0, 'AL2')
  const winR = sel => p.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(e => !e.hidden && e.getBoundingClientRect().width > 0 && getComputedStyle(e).display !== 'none'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round) }, sel)
  const barR = async () => (await bar(p, BOARD)).barBox
  const over = (a, b) => !!a && !!b && a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1]
  for (const [name, open, sel, close] of [
    ['availability', async () => click(p, BOARD + ' [data-oilsent]'), '.availwin', async () => click(p, '.availwin .win-x')],
    ['history', async () => click(p, '#sbHist'), '.chgwin', async () => { await click(p, '.chgwin .win-x'); if (await p.evaluate(() => document.querySelector('#sbHist').getAttribute('aria-pressed') === 'true')) await click(p, '#sbHist') }],
  ]) {
    const o = await open()
    const r0 = await winR(sel), b0 = await barR(); const q0 = await pic(p, `s8-${name}-open`)
    if (!r0) { res(p, `S8-${name}`, 'NOT WALKED', 'window did not open under the issued look', { open: o }, q0); continue }
    await click(p, BOARD + ' .dprev-bar [data-restore]')
    const r1 = await winR(sel), b1 = await barR(); const q1 = await pic(p, `s8-${name}-armed`)
    await click(p, BOARD + ' .dprev-bar [data-restcancel]')
    const r2 = await winR(sel), b2 = await barR(); const q2 = await pic(p, `s8-${name}-keep`)
    const ov = [over(r0, b0), over(r1, b1), over(r2, b2)]
    res(p, `S8-${name}`, ov.some(Boolean) ? 'FAIL' : 'PASS', 'window never over the banner; re-placed as the bar grows / shrinks', { win: [r0, r1, r2], bar: [b0, b1, b2], overlap: ov }, [q0, q1, q2])
    await close()
  }
  await T.backLive(p, 0)
}
if (boardOk && DESK) await step('S8', s8)
if (boardOk && LAB === 'D1536') await step('S7-board', () => s7('board'))

const s3 = async () => {
  const w0 = await wc(p, 0)
  const N = w0.pendCount
  await T.lookAt(p, 0, 'AL2')
  await click(p, BOARD + ' .dprev-bar [data-restore]')
  const st = await armedState(p, BOARD); const m = await bar(p, BOARD); const f = judge(m)
  const q = await pic(p, 's3-board-armed', [BOARD + ' .dprev-bar', BOARD + ' .alkey'])
  const want = `Discard ${N} edit${N === 1 ? '' : 's'} & load — confirm`
  res(p, 'S3-armed', st.load === want && st.keep === 'Keep editing' && !f.length ? 'PASS' : 'FAIL', `board, armed: "${want}" (N = the day's pending count ${N}, chip "${w0.pendText}")`, { st, breaks: f, m: brief(m) }, q)
  /* the side panel's width: its grip dragged to the narrowest and widest (desktop) */
  if (DESK) {
    const g = p.locator('#schedBoard .sb-sidegrip').filter({ visible: true }).first()
    if (await g.count()) {
      for (const [lab, dx] of [['widest', -700], ['narrowest', 900]]) {
        const gb = await g.boundingBox(); const x = gb.x + gb.width / 2, y = gb.y + Math.min(gb.height / 2, 200)
        await p.mouse.move(x, y); await p.mouse.down(); await p.waitForTimeout(80)
        for (let i = 1; i <= 12; i++) { await p.mouse.move(x + dx * i / 12, y); await p.waitForTimeout(25) }
        await p.waitForTimeout(90); await p.mouse.up(); await p.waitForTimeout(400)
        const now = await g.getAttribute('aria-valuenow'); const mg = await bar(p, BOARD); const fg = judge(mg)
        const qg = await pic(p, `s3-board-armed-panel-${lab}`, [BOARD + ' .dprev-bar'])
        res(p, `S3-panel-${lab}`, fg.length ? 'FAIL' : 'PASS', `side panel at its ${lab} (${now}px), armed banner`, { breaks: fg, m: brief(mg) }, qg)
      }
      await g.dblclick(); await p.waitForTimeout(400); log('panel width put back', await g.getAttribute('aria-valuenow'))
    } else log('no side grip on screen')
  }
  /* plain-user: the warning list scrolls and is not covered by the taller banner */
  const wl = await p.evaluate(() => {
    const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
    const B = [...document.querySelectorAll('#schedBoard .dprev-bar')].find(vis); const br = B && B.getBoundingClientRect()
    const sc = [...document.querySelectorAll('#schedBoard *')].filter(e => vis(e) && e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY) && /issues|Conflict|warning/i.test(e.textContent.slice(0, 400)))
    const e = sc.sort((a, b) => a.textContent.length - b.textContent.length)[0]
    if (!e) return { none: true }
    const r = e.getBoundingClientRect(); e.setAttribute('data-brw2', 'wl')
    return { box: [r.left, r.top, r.width, r.height].map(Math.round), barBottom: br ? Math.round(br.bottom) : null, barLeft: br ? Math.round(br.left) : null, top0: e.scrollTop, cls: String(e.className).slice(0, 40) }
  })
  if (!wl.none) {
    const lb = await p.locator('[data-brw2="wl"]').boundingBox()
    await p.mouse.move(lb.x + lb.width / 2, lb.y + Math.min(lb.height / 2, 60)); await p.mouse.wheel(0, 240); await p.waitForTimeout(400)
    const t1 = await p.evaluate(() => document.querySelector('[data-brw2="wl"]').scrollTop)
    const qw = await pic(p, 's3-warnlist-scrolled-raw')
    const covered = wl.barBottom != null && wl.box[1] < wl.barBottom - 0.5 && wl.box[0] < wl.barLeft + 10000 && wl.box[0] + wl.box[2] > wl.barLeft
    res(p, 'PU-warnlist', t1 > wl.top0 && !covered ? 'PASS' : 'FAIL', 'Live Checks list scrolls under the armed banner and is not covered by it', { ...wl, top1: t1, covered }, qw)
  } else res(p, 'PU-warnlist', 'NOTE', 'no scrolling warning list found on the board at this size', wl)
  /* phone: the AIRCREW drawer with the taller banner */
  if (!DESK) {
    const ac = p.locator('#schedBoard *').filter({ hasText: /^AIRCREW/ }).filter({ visible: true }).last()
    if (await ac.count()) {
      await ac.click().catch(() => {}); await p.waitForTimeout(600)
      const qa = await pic(p, 's3-phone-aircrew')
      const ov = await p.evaluate(() => { const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }; const B = [...document.querySelectorAll('#schedBoard .dprev-bar')].find(vis); const R = document.querySelector('#sbRoster'); const r = R && R.getBoundingClientRect(); const b = B && B.getBoundingClientRect(); return { bar: b && [b.left, b.top, b.width, b.height].map(Math.round), roster: r && [r.left, r.top, r.width, r.height].map(Math.round), atBarMid: b ? (document.elementFromPoint(b.left + b.width / 2, b.top + 8) || {}).className : null } })
      res(p, 'PU-aircrew', 'NOTE', 'AIRCREW pressed on the phone board with the armed banner (judged on the picture)', ov, qa)
      await ac.click().catch(() => {}); await p.waitForTimeout(600); await pic(p, 's3-phone-aircrew-closed')
      /* the board must still be up and the banner still there */
      if (!(await L.boardUp(p))) { log('board closed — reopening'); await T.backLive(p, 0); await L.openBoard(p, 0); await T.lookAt(p, 0, 'AL2'); await click(p, BOARD + ' .dprev-bar [data-restore]') }
    } else res(p, 'PU-aircrew', 'NOTE', 'no AIRCREW control found on the phone board', {})
  }
  const st2 = await armedState(p, BOARD)
  if (!/Discard/.test(st2.load || '')) await click(p, BOARD + ' .dprev-bar [data-restore]')
  await click(p, BOARD + ' .dprev-bar [data-restore]'); await p.waitForTimeout(500)
  const st3 = await armedState(p, BOARD); const w3 = await wc(p, 0); const wt1 = await warnTop()
  const qc = await pic(p, 's3-board-confirmed')
  res(p, 'S3-confirm', !st3.bar && w3.waves[0] === 'AL2 ONE' && same(w3.als, [1, 2]) ? 'PASS' : 'FAIL', 'board confirm: back on the working copy with AL2\'s content; warning list back where it was', { st3, w3, warnTopBefore: wt0, warnTopAfter: wt1, note: await L.note(p) }, qc)
  await L.closeBoard(p)
  await L.go(p, 'viewsched')
  const v = await p.evaluate(() => { const d = document.querySelector('#vWeek section.day[data-day="0"]'); const S = window.SCHED; return { text: d ? d.innerText.replace(/\s+/g, ' ').slice(0, 260) : null, als: (S.als || []).filter(a => +a.di === 0).map(a => +a.seq), wave0: [...(d ? d.querySelectorAll('*') : [])].some(e => e.children.length === 0 && /AL2 ONE/.test(e.textContent)), draftShown: /EDIT A|DRAFT ONE/.test(d ? d.innerText : '') } })
  const qv = await pic(p, 's3-viewsched', ['#vWeek section.day[data-day="0"] .day-head'])
  /* the issued Traffic of wave 1 read in its own window (the leaf-text read above finds no traffic words on this page) */
  const air = (await p.locator(T.dayAir(0, 0, 'v')).filter({ visible: true }).count()) ? await T.openAir(p, T.dayAir(0, 0, 'v')) : { open: false }
  const qa = await pic(p, 's3-viewsched-traffic', ['#airpop'])
  await T.closeAir(p)
  res(p, 'S3-viewsched', same(v.als, [1, 2]) && air.open && (air.lines || []).join(' ').includes('AL2 ONE') ? 'PASS' : 'FAIL', 'View-only Sched still shows AL2 as issued (loading published nothing): its Traffic window reads AL2 ONE', { ...v, air }, [qv, qa])
  await L.go(p, 'editsched')
}
if (boardOk) await step('S3', s3)
else if (setup) { await L.closeBoard(p) }

/* ---------- S4: nothing to discard — Tuesday, week and board ---------- */
const s4 = async (where) => {
  const root = where === 'board' ? BOARD : WEEK(1)
  if (where === 'board') await L.openBoard(p, 1)
  const w0 = await wc(p, 1)
  const r = await T.lookAt(p, 1, 'AL1')
  const q0 = await pic(p, `s4-${where}-look`, [root + ' .dprev-bar'])
  const st0 = await armedState(p, root)
  await click(p, root + ' .dprev-bar [data-restore]'); await p.waitForTimeout(400)
  const st1 = await armedState(p, root); const w1 = await wc(p, 1)
  const q1 = await pic(p, `s4-${where}-after-load`, [where === 'board' ? BOARD + ' .alkey' : WEEK(1) + ' .day-head'])
  res(p, `S4-${where}`, r === 'ok' && st0.bar && !st1.bar && same(w0, w1) ? 'PASS' : 'FAIL', 'no edits waiting: Load closes the look at once, no confirm, working copy unchanged', { look: r, st0, st1, w0, w1, note: await L.note(p) }, [q0, q1])
  if (st1.bar) { if (st1.keep) await click(p, root + ' .dprev-bar [data-restcancel]'); await T.backLive(p, 1) }
  if (where === 'board') await L.closeBoard(p)
}
if (setup) { await step('S4-week', () => s4('week')); await step('S4-board', () => s4('board')) }

/* ---------- plain-user round: the plans selector, Publish AL / Unpublish ---------- */
const pu = async () => {
  for (const where of ['week', 'board']) {
    /* a look left open on the week (the board closed under it) hides the board button: back to live first */
    if (await p.evaluate(() => { const g = document.querySelector('#eWeek section.day[data-day="0"] [data-golive]'); return !!g && g.getBoundingClientRect().width > 0 })) await T.backLive(p, 0)
    if (where === 'board') await L.openBoard(p, 0)
    const root = where === 'board' ? BOARD : WEEK(0)
    const btn = `${root} [data-planmenu="0"]`
    const eye = () => p.evaluate(btn => { const e = [...document.querySelectorAll(btn)].find(e => e.getBoundingClientRect().width > 0); if (!e) return null; const s = e.querySelector('svg'); const r = e.getBoundingClientRect(), sr = s && s.getBoundingClientRect(); return { btn: [r.left, r.top, r.width, r.height].map(Math.round), eye: sr && [sr.width, sr.height].map(Math.round), eyeMidOff: sr ? Math.round((sr.top + sr.bottom) / 2 - (r.top + r.bottom) / 2) : null, text: e.textContent.trim() } }, btn)
    const menuUp = () => p.evaluate(() => [...document.querySelectorAll('.wavemenu')].some(e => e.getBoundingClientRect().width > 0))
    const e0 = await eye()
    await click(p, btn); const up1 = await menuUp(); const q1 = await pic(p, `pu-${where}-selector-open`)
    await p.keyboard.press('Escape'); await p.waitForTimeout(400); const up2 = await menuUp(); const board2 = where === 'board' ? await L.boardUp(p) : null
    await p.locator(btn).filter({ visible: true }).first().focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(450); const up3 = await menuUp(); const q3 = await pic(p, `pu-${where}-selector-keys`)
    await p.keyboard.press('Escape'); await p.waitForTimeout(400); const up4 = await menuUp()
    const ok = up1 && !up2 && up3 && !up4 && (where !== 'board' || board2)
    res(p, `PU-selector-${where}`, ok ? 'PASS' : 'FAIL', 'plans selector opens by press and by Enter, Escape closes it; its eye', { eye: e0, openClick: up1, afterEsc: up2, boardStillUp: board2, openEnter: up3, afterEsc2: up4 }, [q1, q3])
    if (where === 'board') { if (!(await L.boardUp(p))) await L.openBoard(p, 0); await L.closeBoard(p) }
  }
  /* Publish AL on an ordinary day with an edit, and Unpublish's amber confirm (Tuesday), sizes only — confirm never pressed */
  await T.setTraffic(p, 0, 0, ['PU EDIT'])
  await L.weekDay(p, 0)
  const bx = sel => p.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width > 0); if (!e) return null; const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return { t: e.textContent.trim(), box: [r.left, r.top, r.width, r.height].map(Math.round), bg: cs.backgroundColor, pad: cs.padding, fs: cs.fontSize } }, sel)
  const pa = await bx('#eWeek [data-alpub="0"]'); const qp = await pic(p, 'pu-publishal-mon', ['#eWeek [data-alpub="0"]', WEEK(0) + ' .day-head'])
  await L.weekDay(p, 1)
  const u0 = await bx('#eWeek [data-unpub="1"]')
  let u1 = null, qu = null, qu0 = await pic(p, 'pu-unpublish-tue', ['#eWeek [data-unpub="1"]'], 40)
  if (u0) {
    await click(p, '#eWeek [data-unpub="1"]')
    u1 = await p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day="1"] button')].filter(e => e.getBoundingClientRect().width > 0 && /unpublish|withdraw|confirm|keep/i.test(e.textContent)).map(e => { const r = e.getBoundingClientRect(); return { t: e.textContent.trim(), box: [r.left, r.top, r.width, r.height].map(Math.round), bg: getComputedStyle(e).backgroundColor } }))
    qu = await pic(p, 'pu-unpublish-tue-armed', ['#eWeek [data-unpub="1"]'], 60)
  }
  const tue = await wc(p, 1)
  res(p, 'PU-publish-unpublish', 'NOTE', 'Publish AL (Mon, one edit) and Unpublish then its amber confirm (Tue) — sizes for the host; confirm not pressed', { publishAL: pa, unpublish: u0, unpublishArmed: u1, tueStillPublished: same(tue.als, [1]) }, [qp, qu0, qu])
  await p.mouse.click(5, 300); await p.waitForTimeout(400)
}
if (setup) await step('PU', pu)

res(p, 'errors', p.errs.length ? 'NOTE' : 'PASS', 'page / console errors and 4xx during the run', p.errs.slice(0, 20))
await b.close()
log('done ' + LAB)
