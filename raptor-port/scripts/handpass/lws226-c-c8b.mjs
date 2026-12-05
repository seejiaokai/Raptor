// lws226-c-c8b.mjs — walker C, C8 second part and C12(a): an AM LL placed on the war (approved), given 09:00–13:00 on the Inputs
// page; Undo and Redo of that change (the war-approved-hours gate — run on BOTH builds with arg "gate"); then (new build) the
// approved set-hours leave moved ⇄ to 16 Dec; put back to a bid; Approve all (its two taps).
//   PORT=4226 ATTEMPT=c8b-run1 node scripts/handpass/lws226-c-c8b.mjs        (all)
//   PORT=4227 ATTEMPT=c12a-old-run1 node scripts/handpass/lws226-c-c8b.mjs gate   (the old build: the gate only)
import path from 'node:path'
process.env.OUT ||= path.resolve(`docs/img/handpass/2026-12-01-lw-small-226/c/${process.env.ATTEMPT || 'c8b-run1'}`)
const X = await import('./lws226-c-lib.mjs')
const { B, L, R, T, sleep, note, shot } = X
const GATE_ONLY = process.argv[2] === 'gate'
console.log('version: lws226-c-c8b 1, port', L.PORT, 'out', L.OUT)
const D = '2026-12-09', DM = '2026-12-16'
const S = await L.world('desktop', `C8b${L.PORT}`)
const P = S.P
await X.prove(S)
await L.signIn(S)
note(S, `Official typed 20 → ${await B.setOfficial(S, R, 20)}`)
note(S, 'bidding: ' + await X.openBidding(S))
const recs = () => P.evaluate(() => window.INPUTS.filter(r => JSON.stringify(r).includes('"bane"') && /^Dec (9|16)$/.test(r.date)).map(r => `${r.date} ${r.type} s=${r.s} e=${r.e} half=${r.half ?? ''} allday=${r.allday}`))
const look = async tag => { await L.toWar(S); await B.grid(S); const c9 = await B.readCell(P, R, D), c16 = await B.readCell(P, R, DM); const bal = await B.balRow(S, R, null); const m9 = (await B.manning(S, D)).ip, m16 = (await B.manning(S, DM)).ip; const pic = await B.shotCell(S, R, D, tag); const r = { c9: `${c9?.shape} ${c9?.boxes?.map(b => b.cls).join(',')}`, c16: `${c16?.shape} ${c16?.boxes?.map(b => b.cls).join(',')}`, official: bal.bal?.['bal-LVE'], pend: bal.bal?.['#3'], war: bal.bal?.['bal-war'], ip9: m9, ip16: m16, recs: await recs(), pic }; note(S, `${tag}: ${JSON.stringify(r)}`); return r }
const bd = await B.bid(S, R, D, 'AM', 'LL', 'c8b-place-AM')
const r1 = await look('c8b-1-placed-AM')
const iid = (await P.evaluate(() => window.INPUTS.filter(r => JSON.stringify(r).includes('"bane"') && r.date === 'Dec 9').map(r => String(r.iid))))[0]
const e = await B.editInput(S, iid, { span: 'custom', start: '09:00', end: '13:00' }, 'c8b-2-give-hours')
note(S, `given hours: ${JSON.stringify({ ok: e.ok, refusal: e.refusal })}`)
const r2 = await look('c8b-2-given-hours')
/* C12(a): Undo and Redo of the hours change — the gate reads the typed hours */
await L.toWar(S)
const u = await X.undo(S); const ut = await X.toasts(P); await shot(S, 'c12a-after-undo')
const r3 = await look('c12a-after-undo')
const rd = await X.redo(S); const rt = await X.toasts(P); await shot(S, 'c12a-after-redo')
const r4 = await look('c12a-after-redo')
note(S, `C12a on port ${L.PORT}: Undo ${JSON.stringify(u)} notes ${JSON.stringify(ut)} → ${JSON.stringify(r3.recs)} Official ${r3.official}; Redo ${JSON.stringify(rd)} notes ${JSON.stringify(rt)} → ${JSON.stringify(r4.recs)} Official ${r4.official}`)
L.check(S, 'C12a', u.on && rd.on && /540/.test(JSON.stringify(r4.recs)) && !/540/.test(JSON.stringify(r3.recs)), `port ${L.PORT}: placed AM → Official ${r1.official}; given 09:00–13:00 → Official ${r2.official} cell ${r2.c9}; Undo (${u.title}) → ${JSON.stringify(r3.recs)} Official ${r3.official}; Redo (${rd.title}) → ${JSON.stringify(r4.recs)} Official ${r4.official}`)
if (!GATE_ONLY) {
  /* Move ⇄ the approved set-hours leave to 16 Dec */
  await B.toCell(S, R, D); await P.locator(T(`cell-${R}-${D}`)).click(); await sleep(800)
  await P.locator(`${T('bid-picker')} ${T('decide-shift')}`).click(); await sleep(700); await shot(S, 'c8b-3-move-armed')
  await B.toCell(S, R, DM); await P.locator(T(`cell-${R}-${DM}`)).click(); await sleep(800); await shot(S, 'c8b-3-move-target')
  const cf = P.locator(T('move-confirm')); if (await cf.isVisible().catch(() => false)) { await cf.click(); await sleep(800) }
  if (await P.locator(T('bid-picker')).isVisible().catch(() => false)) { await P.keyboard.press('Escape'); await sleep(300) }
  const r5 = await look('c8b-3-moved')
  L.check(S, 'C8-move', /540/.test(JSON.stringify(r5.recs)) && /16/.test(JSON.stringify(r5.recs)) && r5.official === r2.official && +(r5.ip9 - r2.ip9).toFixed(2) === 0.5, `moved 9 → 16 Dec: records ${JSON.stringify(r5.recs)}; 16 Dec ${r5.c16}, 9 Dec ${r5.c9}; Official ${r2.official} → ${r5.official}; IP 9 Dec ${r2.ip9} → ${r5.ip9}; 16 Dec ${r2.ip16} → ${r5.ip16}`)
  /* put back to a bid on 16 Dec, then Approve all with its two taps */
  await B.toCell(S, R, DM); await P.locator(T(`cell-${R}-${DM}`)).click(); await sleep(800)
  await P.locator(`${T('bid-picker')} ${T('decide-approve')}`).click(); await sleep(800)
  if (await P.locator(T('bid-picker')).isVisible().catch(() => false)) { await P.keyboard.press('Escape'); await sleep(300) }
  const r6 = await look('c8b-4-put-back')
  await P.locator(T('lw-tab-approvals')).click(); await sleep(800)
  const line = await P.evaluate(() => [...document.querySelectorAll('[data-testid="appr-line-bane"]')].filter(e => e.getBoundingClientRect().width && /16 Dec/.test(e.innerText)).map(e => [...e.querySelectorAll('*')].filter(k => !k.children.length && k.getBoundingClientRect().width > 1 && k.textContent.trim()).map(k => k.textContent.trim()).join(' · ')))
  const all = P.locator(T('appr-approve-all')).first()
  const t0 = await all.textContent(); await all.click(); await sleep(600); const t1 = await all.textContent().catch(() => null); await shot(S, 'c8b-5-approve-all-armed'); await all.click(); await sleep(1200); await shot(S, 'c8b-5-approve-all-done')
  const left = await P.evaluate(() => document.querySelector('[data-testid="approvals-page"]')?.innerText.replace(/\s+/g, ' ').slice(0, 200))
  const r7 = await look('c8b-5-after-approve-all')
  L.check(S, 'C8-approve-all', r7.official === r2.official && /s-a/.test(r7.c16), `put back: Official ${r6.official} pending ${r6.pend} War ${r6.war} 16 Dec ${r6.c16} records ${JSON.stringify(r6.recs)}; its Approvals line ${JSON.stringify(line)}; Approve all "${t0}" → "${t1}" → done; page "${left}"; after: Official ${r7.official} pending ${r7.pend} War ${r7.war}; 16 Dec ${r7.c16}`)
}
L.check(S, 'C8b-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
await L.done(S)
L.summary()
