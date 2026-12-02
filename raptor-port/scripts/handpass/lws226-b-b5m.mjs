// lws226-b-b5m.mjs — walker B, B5's member side to its end (phone, WebKit): Saber files Ranger's LL 12:30–19:00 on Mon 14 Dec
// and opens December for bidding; Ranger (phone) places an AM half LL bid that day; Saber approves it on Approvals; then the
// cell, LVE, the day panel's Available P and Away lines, and Ranger's leave lines are read. Q37 — pictured, not judged.
//   PORT=4226 ATTEMPT=<folder> node scripts/handpass/lws226-b-b5m.mjs
import path from 'node:path'
process.env.OUT ||= path.resolve(`docs/img/handpass/2026-12-01-lw-small-226/b/${process.env.ATTEMPT || 'b5m-run1'}`)
const B = await import('./lws226-b-lib.mjs')
const { L, T, sleep, note, shot } = B
console.log('version: lws226-b-b5m 1, port', L.PORT, 'out', L.OUT)
const S = await L.world('phone', 'B5m')
const P = S.P
const R = 'bane', D = '2026-12-14'
await L.proveBundle(S)
await L.signIn(S)
const tap = async (loc, label) => { await loc.scrollIntoViewIfNeeded().catch(() => {}); await loc.tap(); await shot(S, `${label}-just-after`); await sleep(600) }
const k = await B.kase(S, { id: 'b5m-ranger-1230-1900', pid: R, iso: D, start: '12:30', end: '19:00' })
note(S, B.fmt(k))
await B.grid(S)
await tap(P.locator(T('open-chip')), 'open-chip')
await tap(P.locator('[data-testid="od-month-2026-12"]'), 'od-dec')
if (await P.locator(T('od-apply')).isVisible().catch(() => false)) await tap(P.locator(T('od-apply')), 'od-apply')
if (await P.locator(T('open-dates-close')).isVisible().catch(() => false)) await tap(P.locator(T('open-dates-close')), 'od-close')
note(S, `bidding bar: "${await P.evaluate(() => document.querySelector('[data-testid="open-chip"]')?.textContent.trim())}"`)
const dp0 = await B.dayPanel(S, D, 'b5m-day-before-bid', [])
await L.switchUser(S, 'us', 'us')
const bd = await B.bid(S, R, D, 'AM', 'LL', 'b5m-ambid')
note(S, `Ranger's AM bid: ${JSON.stringify({ w0: bd.w0?.text, after: bd.after, boxes: bd.afterCell?.boxes?.map(b => b.t + '@' + b.top + '/' + b.h + ' ' + b.cls), pics: bd.pics })}`)
await L.switchUser(S, 'ad', 'a')
await P.locator(T('lw-tab-approvals')).tap(); await sleep(800)
const line = P.locator(`${T('appr-line-' + R)}`, { hasText: /14 Dec/ }).first()
note(S, `Approvals line: "${(await line.innerText().catch(() => 'none')).replace(/\s+/g, ' ')}"`)
await line.scrollIntoViewIfNeeded().catch(() => {})
await shot(S, 'b5m-approvals')
await tap(line.locator(T('appr-approve')), 'b5m-approve')
note(S, `after Approve: "${(await line.innerText().catch(() => 'gone')).replace(/\s+/g, ' ')}"`)
await shot(S, 'b5m-approved')
await L.toWar(S); await B.grid(S)
const c = await B.readCell(P, R, D)
await B.shotCell(S, R, D, 'b5m-cell-approved')
const lv = await B.readLve(P, R)
const dp1 = await B.dayPanel(S, D, 'b5m-day-after', [R])
const pw = await B.personWin(S, R, 'b5m-person')
const bl = await B.balRow(S, R, 'b5m')
note(S, `Q37 (pictured, not judged) after approval: cell ${c?.shape} ${JSON.stringify(c?.boxes?.map(b => b.t + '@' + b.top + '/' + b.h + ' ' + b.cls))}; LVE ${k.pre.lve?.fb} → (filed) ${k.post.lve?.fb} → (bid approved) ${lv?.fb}; Available P ${dp0.figs?.availp} (before the bid) → ${dp1.figs?.availp}; IP ${dp0.figs?.ip} → ${dp1.figs?.ip}; Away ${JSON.stringify(dp1.away)}; leave lines ${JSON.stringify(pw?.lines?.filter(l => /14 Dec/.test(l)))}; Balances ${JSON.stringify(bl.bal)}`)
L.check(S, 'B5m-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
await L.done(S)
L.summary()
