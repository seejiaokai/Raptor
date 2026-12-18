/* [PLAN-BANNER-IN-USE] the look banner as version E (his D3224, D3228) — chat 255's WALK, one size a run.
   SIZE = D (1536 at 1.25, Chromium) | P (402, WebKit) | P375 (WebKit) | W (2560, Chromium) | N (1100, Chromium).
   Every face reached by the app's own controls (the plans selector, Load, Keep editing, Back, Switch), except the
   edit surfaces' saved-plan look, which no control reaches (chat 249's walk, both designers) — the test bridge
   window.setDayPreview, said so on its lines. Each judgement asserts the RIGHT behaviour, so a re-run is the re-walk.
   Run: ALW_URL=http://localhost:4197/ SIZE=D OUT=<folder> node scripts/handpass/bre-walk.mjs */
process.env.ALW_URL ||= 'http://localhost:4197/'
const OUT = process.env.OUT || 'docs/img/handpass/2026-12-04-banner-e/walk'
process.env.ALW_OUT = OUT
const SCR = 'C:/Users/User/AppData/Local/Temp/claude/s/412626830646/scratchpad'
process.env.TFB_LOG = SCR + '/bre.log'; process.env.TFB_RES = SCR + '/bre-res.jsonl'
const { mkdirSync, appendFileSync } = await import('node:fs'); mkdirSync(OUT, { recursive: true })
const W = await import('./brw1-lib.mjs'); const { T, L, log } = W
const SIZE = process.env.SIZE || 'D'
const { b, p } = SIZE === 'W' ? await W.world({ w: 2560, h: 1300 }) : SIZE === 'N' ? await W.world({ w: 1100, h: 860 })
  : await W.world(SIZE === 'D' ? 'D' : SIZE)
p.size = SIZE; p._scen = 'bre'
const DESK = !SIZE.startsWith('P')
const errs = []; p.on('pageerror', e => errs.push('pageerror ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()) })
const R = (id, verdict, what, seen, pic) => { const l = { size: SIZE, id, verdict, what, seen, pic }; log(verdict, id, what, JSON.stringify(seen).slice(0, 600)); appendFileSync(SCR + `/bre-res-${SIZE}.jsonl`, JSON.stringify(l) + '\n') }
let n = 0
async function pic(name, sel, pad = 12) {
  const f = `${SIZE}-${String(++n).padStart(2, '0')}-${name}.png`
  const loc = p.locator(sel).filter({ visible: true }).first()
  if (await loc.count()) {
    await loc.scrollIntoViewIfNeeded(); await p.waitForTimeout(200)
    const bb = await loc.boundingBox(); const vw = p.viewportSize()
    const x = Math.max(0, bb.x - pad), y = Math.max(0, bb.y - pad - 24)
    await p.screenshot({ path: `${OUT}/${f}`, clip: { x, y, width: Math.min(vw.width - x, bb.width + 2 * pad), height: Math.min(vw.height - y, bb.height + 2 * pad + 24) } })
  } else await p.screenshot({ path: `${OUT}/${f}` })
  return f
}
/* the version-E rules, measured as drawn: Back, the eye and the first words one row; the action at the bar's right,
   ending the last line where it has room, else the row below; nothing outside the box; a dash or colon never starting
   a line; no sideways overflow */
const M = sel => p.evaluate(sel => {
  const bar = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width > 0)
  if (!bar) return { none: true }
  const cs = getComputedStyle(bar), B = bar.getBoundingClientRect()
  const inL = B.left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth)
  const inR = B.right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth)
  const g = e => { if (!e) return null; const r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom, l: r.left, r: r.right } }
  const ss = [...bar.querySelectorAll('.dprev-s')]
  const lines = ss.length ? [...new Set(ss.flatMap(s => [...s.getClientRects()].map(r => Math.round(r.top))))].length : 0
  const fr = ss.length ? ss[0].getClientRects()[0] : null, lrs = ss.length ? [...ss[ss.length - 1].getClientRects()] : []
  const lr = lrs[lrs.length - 1]
  const act = bar.querySelector(':scope > .dprev-acts') || bar.querySelector(':scope > button:not([data-golive])')
  const btns = [...bar.querySelectorAll('button')].map(x => ({ ...g(x), n: x.textContent.trim() }))
  const nwStart = [...bar.querySelectorAll('.dprev-nw')].filter(nw => nw.getClientRects()[0] && nw.getClientRects()[0].left < inL + 2).map(nw => nw.textContent)
  return {
    text: bar.innerText.replace(/\s+/g, ' ').trim(), h: Math.round(B.height), inL, inR, bar: g(bar), lines,
    back: g(bar.querySelector('[data-golive]')), eye: g(bar.querySelector('.pveye')),
    s1: fr && { t: fr.top, b: fr.bottom, l: fr.left }, last: lr && { t: lr.top, b: lr.bottom, r: lr.right }, act: g(act), btns, nwStart,
    over: bar.scrollWidth > bar.clientWidth + 1, dayOver: (() => { const d = bar.closest('section.day') || bar.parentElement; return d.scrollWidth > d.clientWidth + 1 })(),
  }
}, sel)
const mid = o => (o.t + o.b) / 2
function judge(m) {
  const f = []
  if (m.none) return ['no banner']
  if (m.back) {
    if (Math.abs(mid(m.s1) - mid(m.back)) > 6) f.push('first words not on Back\'s row')
    if (m.eye && Math.abs(mid(m.eye) - mid(m.back)) > 6) f.push('eye not on Back\'s row')
  } else if (m.eye && m.s1 && Math.abs(mid(m.eye) - mid(m.s1)) > 6) f.push('eye not level with the first words')
  if (m.act) {
    if (Math.abs(m.act.r - m.inR) > 2) f.push(`action not at the right (${Math.round(m.inR - m.act.r)}px in)`)
    const room = m.inR - m.last.r >= (m.act.r - m.act.l) + 12
    if (room && Math.abs(mid(m.act) - mid(m.last)) > 8) f.push('room on the last line, yet the action took a row')
    if (!room && m.act.t < m.last.b - 4) f.push('no room, yet the action sits beside the words')
  }
  for (const x of m.btns) if (x.b > m.bar.b + 0.5 || x.r > m.bar.r + 0.5 || x.l < m.bar.l - 0.5) f.push(`button "${x.n}" outside the box`)
  if (m.nwStart.length) f.push('a dash or colon starts a line: ' + m.nwStart.join(','))
  if (m.over) f.push('the bar overflows sideways'); if (m.dayOver) f.push('the day overflows sideways')
  return f
}
const brief = m => m.none ? 'none' : { text: m.text, h: m.h, lines: m.lines, btns: m.btns.map(x => x.n) }
const PUB = 0, UNP = 6
const EB = W.ebar(PUB), SB = W.sbar
async function face(id, what, sel, want) {
  const m = await M(sel); const f = judge(m)
  if (want && m.text && !m.text.includes(want)) f.push(`words "${m.text}" lack "${want}"`)
  const q = await pic(id, sel)
  R(id, f.length ? 'FAIL' : 'PASS', what, { breaks: f, m: brief(m) }, q)
  return m
}
console.log('bre-walk v1', SIZE)
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
log('fixture', await T.fixtureAL2(p, PUB))   // Monday: published, AL1, AL2, one traffic edit waiting

/* 1 — Edit Schedule's look back at each issued version, plain (Original, AL1, AL2) */
for (const v of ['Original', 'AL1', 'AL2']) {
  log('look', v, await T.lookAt(p, PUB, v))
  await face(`week-${v}`, `Edit Schedule, issued ${v}, plain`, EB, `Viewing the issued ${v}: read-only. It never changes.`)
}
/* 2 — armed: what lies under the spot Load stood on; then Keep editing back to the plain shape */
{
  const m0 = await M(EB)
  const load = p.locator(`${EB} [data-restore]`).first(); const lb = await load.boundingBox()
  await load.click(); await L.wait(p, 500)
  const m1 = await face('week-armed', 'Edit Schedule, AL2 look armed', EB, 'Discard')
  const under = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.closest('button')?.textContent.trim() || e.tagName) : null }, [lb.x + lb.width / 2, lb.y + lb.height / 2])
  const backMoved = m0.back && m1.back ? Math.round(Math.abs(m0.back.t - m1.back.t) + Math.abs(m0.back.l - m1.back.l)) : null
  R('week-armed-spot', 'RECORDED', 'what lies under Load\'s spot once armed; Back moved?', { under, backMoved, h0: m0.h, h1: m1.h })
  await p.locator(`${EB} [data-restcancel]`).first().click(); await L.wait(p, 500)
  const m2 = await M(EB)
  R('week-keep', m2.h === m0.h && JSON.stringify(m2.btns.map(x => x.n)) === JSON.stringify(m0.btns.map(x => x.n)) ? 'PASS' : 'FAIL', 'Keep editing: the plain banner back as it was', { h0: m0.h, h2: m2.h, btns: m2.btns.map(x => x.n) }, await pic('week-keep', EB))
}
/* 3 — the keys: Tab from Back reaches the action next (desktop) */
if (DESK) {
  await p.locator(`${EB} [data-golive]`).first().focus()
  await p.keyboard.press('Tab'); const nx = await p.evaluate(() => document.activeElement?.textContent.trim())
  R('week-keys', nx === 'Load onto working copy' ? 'PASS' : 'FAIL', 'Tab from Back reaches Load next', { next: nx })
  const ring = await p.evaluate(() => { const e = document.activeElement; return e ? getComputedStyle(e).outlineStyle + ' ' + getComputedStyle(e).outlineWidth : null })
  R('week-keys-ring', 'RECORDED', 'Load\'s focus ring', { ring }, await pic('week-keys-ring', EB))
}
/* 4 — Back: the bar goes, the waiting edit still there */
{
  log('back', await T.backLive(p, PUB))
  const gone = (await M(EB)).none; const tr = await p.evaluate(() => JSON.stringify(window.SCHED ? 1 : 0))
  R('week-back', gone ? 'PASS' : 'FAIL', 'Back: the banner gone', { gone, tr }, await pic('week-back', W.eday(PUB) + ' .day-head'))
}
/* 5 — Load → confirm on AL1, then Undo */
{
  log('look', await T.lookAt(p, PUB, 'AL1'))
  await p.locator(`${EB} [data-restore]`).first().click(); await L.wait(p, 400)
  await p.locator(`${EB} [data-restore]`).first().click(); await L.wait(p, 700)
  const gone = (await M(EB)).none
  const pend = await p.evaluate(di => window.dayPendCount ? window.dayPendCount(di) : null, PUB)
  R('week-load', gone ? 'PASS' : 'FAIL', 'Discard & load on AL1: the banner gone', { gone, pend }, await pic('week-load', W.eday(PUB) + ' .day-head'))
  log('undo', await T.undo(p))
}
/* 6 — the board: issued look plain and armed, the side panel narrowest and widest (desktop) */
{
  await L.openBoard(p, PUB); log('board look', await T.lookAt(p, PUB, 'AL2'))
  await face('board-AL2', 'the board, issued AL2, plain', SB, 'Viewing the issued AL2: read-only. It never changes.')
  await p.locator(`${SB} [data-restore]`).first().click(); await L.wait(p, 500)
  await face('board-armed', 'the board, AL2 armed', SB, 'Discard')
  if (DESK) {
    const g = p.locator('#schedBoard .sb-sidegrip').filter({ visible: true }).first()
    if (await g.count()) {
      for (const [lab, dx] of [['widest', -700], ['narrowest', 900], ['middle', -150]]) {
        const gb = await g.boundingBox(); const x = gb.x + gb.width / 2, y = gb.y + Math.min(gb.height / 2, 200)
        await p.mouse.move(x, y); await p.mouse.down(); await p.waitForTimeout(80)
        for (let i = 1; i <= 12; i++) { await p.mouse.move(x + dx * i / 12, y); await p.waitForTimeout(25) }
        await p.mouse.up(); await p.waitForTimeout(400)
        await face(`board-armed-panel-${lab}`, `the board, armed, side panel ${lab} (${await g.getAttribute('aria-valuenow')}px)`, SB)
      }
      await p.locator(`${SB} [data-restcancel]`).first().click(); await L.wait(p, 400)
      for (const [lab, dx] of [['widest', -700], ['narrowest', 900]]) {
        const gb = await g.boundingBox(); const x = gb.x + gb.width / 2, y = gb.y + Math.min(gb.height / 2, 200)
        await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i <= 12; i++) { await p.mouse.move(x + dx * i / 12, y); await p.waitForTimeout(25) } await p.mouse.up(); await p.waitForTimeout(400)
        await face(`board-plain-panel-${lab}`, `the board, plain, side panel ${lab} (${await g.getAttribute('aria-valuenow')}px)`, SB)
      }
      await g.dblclick(); await p.waitForTimeout(400)
    } else R('board-grip', 'NOT REACHED', 'no side grip on screen', {})
  } else { await p.locator(`${SB} [data-restcancel]`).first().click(); await L.wait(p, 400) }
  /* a window not yet moved opens below the banner (the changes window) */
  const hb = p.locator('#sbHist, [data-sbhist]').filter({ visible: true }).first()
  if (await hb.count()) {
    await hb.click(); await L.wait(p, 600)
    const cover = await p.evaluate(sel => { const bar = document.querySelector(sel); const bs = [...bar.querySelectorAll('button')]; return bs.map(x => { const r = x.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return [x.textContent.trim(), !!(e && x.contains(e))] }) }, SB)
    R('board-window', cover.every(c => c[1]) ? 'PASS' : 'FAIL', 'the changes window open: every banner button still pressable', { cover }, await pic('board-window', SB))
    await p.keyboard.press('Escape'); await L.wait(p, 400)
  } else R('board-window', 'NOT REACHED', 'no History button found', {})
  log('board back', await T.backLive(p, PUB)); await L.closeBoard(p)
}
/* 7 — saved plans: View-only Sched (real controls), the edit week and the board (the bridge), a long name, an unbroken name */
{
  const { plans } = await W.makePlans(p, UNP)
  const A = plans.find(x => !x.live), Bp = plans.find(x => x.live)
  await L.go(p, 'viewsched')
  const dv = p.locator(`#vWeek select[data-dver="${UNP}"]`).first()
  await dv.selectOption('d:' + A.id); await L.wait(p, 600)
  await face('view-plan', 'View-only Sched, saved plan look', W.vbar(UNP), `Viewing ${A.name}`)
  await dv.selectOption('live'); await L.wait(p, 400)
  await L.go(p, 'editsched')
  for (const [lab, name] of [['long', 'Wet weather backup for the visiting det'], ['unbroken', 'WETWEATHERBACKUPWX']]) {
    await p.evaluate(([di, id, name]) => { const t = window.dayDrafts(di).find(x => x.id === id); t.name = name; window.afterSchedMutate && window.afterSchedMutate() }, [UNP, A.id, name])
    await p.evaluate(([di, id]) => window.setDayPreview(di, 'd:' + id), [UNP, A.id]); await L.wait(p, 600)
    await face(`week-plan-${lab}`, `Edit Schedule, saved plan "${name}" (bridge: no control reaches it)`, W.ebar(UNP), 'Switch to this plan')
  }
  await p.evaluate(di => window.setDayPreview(di, null), UNP); await L.wait(p, 500)
  await L.openBoard(p, UNP)
  await p.evaluate(([di, id]) => window.setDayPreview(di, 'd:' + id), [UNP, A.id]); await L.wait(p, 600)
  await face('board-plan', 'the board, saved plan (bridge)', SB, 'Switch to this plan')
  await p.locator(`${SB} [data-draftgo]`).first().click(); await L.wait(p, 700)
  const after = await W.drafts(p, UNP)
  R('board-switch', after.find(x => x.id === A.id)?.live && (await M(SB)).none ? 'PASS' : 'FAIL', 'Switch to this plan: it becomes the working copy, the banner goes', { after }, await pic('board-switch', '#schedBoard'))
  await L.closeBoard(p)
}
/* 8 — View-only Sched's working-draft face on the published day */
{
  await L.go(p, 'viewsched')
  const dv = p.locator(`#vWeek select[data-vwork="${PUB}"]`).first()
  const opts = await dv.evaluate(s => [...s.options].map(o => [o.value, o.textContent.trim()])).catch(() => [])
  log('view options', JSON.stringify(opts))
  const wk = opts.find(o => o[0] === "working")
  if (wk) { await dv.selectOption(wk[0]); await L.wait(p, 600); await face('view-work', 'View-only Sched, working-draft face', W.vbar(PUB), 'not issued') }
  else R('view-work', 'NOT REACHED', 'no working-draft choice', { opts })
  const iss = opts.find(o => o[0] !== "working")
  if (iss) { await dv.selectOption(iss[0]); await L.wait(p, 600); const m = await M(W.vbar(PUB)); R('view-issued', m.none ? 'PASS' : 'FAIL', `View-only Sched, back on "${iss[1]}": the default issued face, no banner (no control opens an older version there)`, { none: m.none, opts }, await pic('view-issued', W.vday(PUB) + ' .day-head')) }
  else R('view-issued', 'NOT REACHED', 'no issued choice in the selector', { opts })
}
/* 9 — a member looks at the saved plan on View-only Sched */
{
  await W.signOutIn(p, 'us', 'us'); await L.go(p, 'viewsched')
  const dv = p.locator(`#vWeek select[data-dver="${UNP}"]`).first()
  const opts = await dv.evaluate(s => [...s.options].map(o => [o.value, o.textContent.trim()])).catch(() => [])
  const alt = opts.find(o => o[0].startsWith('d:'))
  if (alt) { await dv.selectOption(alt[0]); await L.wait(p, 600); await face('view-plan-member', 'View-only Sched, a member looks at the saved plan', W.vbar(UNP), 'read-only') }
  else R('view-plan-member', 'NOT REACHED', 'no saved plan in the member\'s selector', { opts })
}
R('errors', errs.length ? 'FAIL' : 'PASS', 'page errors and console errors', { errs: errs.slice(0, 8) })
await b.close()
