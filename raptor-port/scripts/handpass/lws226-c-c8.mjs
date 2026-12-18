// lws226-c-c8.mjs — walker C, C8: a war-approved leave given set hours; put back to a bid (the second tap on lit Approve);
// refused; approved again; Approve all; moved; Ranger's bell. Saber desktop, then Ranger on the phone for the bell.
//   PORT=4226 ATTEMPT=c8-run1 node scripts/handpass/lws226-c-c8.mjs
import path from 'node:path'
process.env.OUT ||= path.resolve(`docs/img/handpass/2026-12-01-lw-small-226/c/${process.env.ATTEMPT || 'c8-run1'}`)
const X = await import('./lws226-c-lib.mjs')
const { B, L, R, T, sleep, note, shot } = X
console.log('version: lws226-c-c8 1, port', L.PORT, 'out', L.OUT)
const D = '2026-12-09', D2 = '2026-12-10', DM = '2026-12-16'
const S = await L.world('desktop', 'C8')
const P = S.P
await X.prove(S)
await L.signIn(S)
note(S, `Official typed 20 → ${await B.setOfficial(S, R, 20)}`)
note(S, 'bidding: ' + await X.openBidding(S))
const win = () => P.evaluate(() => { const w = document.querySelector('[data-testid="bid-picker"]') || document.querySelector('[data-testid="daylist"]'); return w ? { tid: w.dataset.testid, text: w.innerText.replace(/\s+/g, ' ').slice(0, 600), ids: [...new Set([...w.querySelectorAll('[data-testid]')].filter(k => k.getBoundingClientRect().width).map(k => k.dataset.testid + (k.getAttribute('aria-pressed') === 'true' ? '*' : '')))].join(' ') } : null })
const figs = async tag => { const f = await X.figs(S, R, tag); await B.grid(S); const c = await B.readCell(P, R, D); const pc = await B.shotCell(S, R, D, `${tag}-cell`); const r = { official: f.bal?.['bal-LVE'], pending: f.bal?.['#3'], war: f.bal?.['bal-war'], lve: f.lve, cell: c?.shape, boxes: c?.boxes?.map(b => `${b.t}@${b.top}/${b.h} ${b.cls}`), cellCls: c?.cls, pw: f.pwLines?.filter(l => /9 Dec/.test(l)), pics: [...f.pics, pc] }; note(S, `${tag}: ${JSON.stringify(r)}`); return r }
const records = () => P.evaluate(() => window.INPUTS.filter(r => JSON.stringify(r).includes('"bane"') && /Dec (9|10|16)$/.test(r.date)).map(r => ({ iid: String(r.iid), type: r.type, date: r.date, s: r.s, e: r.e, half: r.half, allday: r.allday, raw: JSON.stringify(r).slice(0, 200) })))
/* 1. Saber places an AM LL on Ranger's 9 Dec from the war (Auto-approve on) */
const bd = await B.bid(S, R, D, 'AM', 'LL', 'c8-1-place-AM')
note(S, `placed: ${JSON.stringify({ after: bd.after, w2: bd.w2?.text })}`)
const rec1 = await records()
note(S, `inputs holding Ranger's Dec 9/10/16 after the war placing: ${JSON.stringify(rec1)}`)
const f1 = await figs('c8-1-approved-AM')
/* 2. On the Inputs page: is the war-placed leave there to be given hours? */
await P.evaluate(() => window.go('inputs')); await sleep(800); await P.locator('#inListBtn').click(); await sleep(400)
const listed = await P.evaluate(() => [...document.querySelectorAll('[data-iid]')].filter(e => e.getBoundingClientRect().width && /Ranger/.test(e.innerText) && /9 Dec|Dec 9/.test(e.innerText)).map(e => e.dataset.iid + ': ' + e.innerText.replace(/\s+/g, ' ').slice(0, 120)))
await shot(S, 'c8-2-inputs-list')
note(S, `Inputs list lines for Ranger 9 Dec: ${JSON.stringify(listed)}`)
let iid = rec1.find(r => r.date === 'Dec 9')?.iid || listed[0]?.split(':')[0]
let route = 'war-placed AM given hours'
if (iid) {
  const e = await B.editInput(S, iid, { span: 'custom', start: '09:00', end: '13:00' }, 'c8-2-edit')
  note(S, `edit to 09:00–13:00: ${JSON.stringify(e)}`)
  if (!e.ok) iid = null
}
if (!iid) {
  route = 'NOT POSSIBLE on the Inputs page — the war-placed leave is not there to edit'
  note(S, route)
}
await L.toWar(S)
const f2 = await figs('c8-2-after-hours')
/* 3. the second tap on lit Approve, in the day's window */
await B.toCell(S, R, D); await P.locator(T(`cell-${R}-${D}`)).click(); await sleep(800)
const w3 = await win(); await shot(S, 'c8-3-window'); note(S, `window on 9 Dec: ${JSON.stringify(w3)}`)
const ap = P.locator(`${T('bid-picker')} ${T('decide-approve')}, ${T('daylist')} ${T('decide-approve')}`).first()
if (await ap.isVisible().catch(() => false)) { await ap.click(); await sleep(800); note(S, `after the tap on lit Approve: ${JSON.stringify(await win())}`); await shot(S, 'c8-3-after-approve-tap') } else note(S, 'no decide-approve button in the window')
await P.keyboard.press('Escape'); await sleep(400)
const rec3 = await records(); note(S, `records after put-back: ${JSON.stringify(rec3)}`)
const f3 = await figs('c8-3-put-back')
L.check(S, 'C8-putback', /pend|bid/i.test(JSON.stringify(f3.boxes) + f3.cellCls) || f3.official === '20', `after the put-back: Official ${f3.official} pending ${f3.pending} War ${f3.war}; cell ${f3.cell} ${JSON.stringify(f3.boxes)}; records ${JSON.stringify(rec3)}`)
/* 4. Approvals: its line; Refuse; then approve again */
await P.locator(T('lw-tab-approvals')).click(); await sleep(800)
const al = await P.evaluate(() => [...document.querySelectorAll('[data-testid="appr-line-bane"]')].filter(e => e.getBoundingClientRect().width).map(e => [...e.querySelectorAll('*')].filter(k => !k.children.length && k.getBoundingClientRect().width > 1 && k.textContent.trim()).map(k => k.textContent.trim()).join(' · ')))
await shot(S, 'c8-4-approvals'); note(S, `Approvals lines for Ranger: ${JSON.stringify(al)}`)
const line = P.locator(T('appr-line-bane'), { hasText: /9 Dec/ }).first()
if (await line.count()) {
  await line.locator(T('appr-refuse')).click(); await sleep(800); await shot(S, 'c8-4-refused')
  note(S, `after Refuse: ${JSON.stringify(await win())} records ${JSON.stringify(await records())}`)
  const f4 = await figs('c8-4-refused')
  L.check(S, 'C8-refuse', f4.official === '20', `after Refuse: Official ${f4.official} pending ${f4.pending} War ${f4.war}; cell ${f4.cell} ${JSON.stringify(f4.boxes)}`)
  await B.toCell(S, R, D); await P.locator(T(`cell-${R}-${D}`)).click(); await sleep(800)
  const w5 = await win(); note(S, `window on the refused day: ${JSON.stringify(w5)}`); await shot(S, 'c8-5-refused-window')
  const ap2 = P.locator(`${T('bid-picker')} ${T('decide-approve')}`).first()
  if (await ap2.isVisible().catch(() => false)) { await ap2.click(); await sleep(800) }
  await P.keyboard.press('Escape'); await sleep(300)
  const f5 = await figs('c8-5-approved-again')
  note(S, `records after approving again: ${JSON.stringify(await records())}`)
  L.check(S, 'C8-approve-again', f5.official === '19.5', `approved again: Official ${f5.official} pending ${f5.pending} War ${f5.war}; cell ${f5.cell}; person ${JSON.stringify(f5.pw)}`)
} else L.check(S, 'C8-refuse', false, `NOT WALKED: no Approvals line for Ranger on 9 Dec after the put-back (${JSON.stringify(al)})`)
/* 6. Approve all: put it back once more and approve it with Approve all */
await B.toCell(S, R, D); await P.locator(T(`cell-${R}-${D}`)).click(); await sleep(800)
const ap3 = P.locator(`${T('bid-picker')} ${T('decide-approve')}`).first()
if (await ap3.isVisible().catch(() => false)) { await ap3.click(); await sleep(800) }
await P.keyboard.press('Escape'); await sleep(300)
await P.locator(T('lw-tab-approvals')).click(); await sleep(800)
const allBtn = P.locator(T('appr-approve-all')).first()
const allTxt = await allBtn.textContent().catch(() => null); await shot(S, 'c8-6-before-approve-all')
if (await allBtn.isVisible().catch(() => false)) { await allBtn.click(); await sleep(900); const ask = await P.evaluate(() => [...document.querySelectorAll('[role=dialog], .sheet')].filter(e => e.getBoundingClientRect().width).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 400))); note(S, `Approve all ("${allTxt}") asked: ${JSON.stringify(ask)}`); await shot(S, 'c8-6-approve-all-ask'); const go = P.locator('button:visible', { hasText: /^Approve/ }).last(); if (ask.length && await go.count()) { await go.click(); await sleep(900) } }
const f6 = await figs('c8-6-after-approve-all')
L.check(S, 'C8-approve-all', f6.official === '19.5', `after Approve all: Official ${f6.official} pending ${f6.pending} War ${f6.war}; cell ${f6.cell}`)
/* 7. Move ⇄ the approved leave to 16 Dec */
await B.grid(S)
const mv0 = { d: await B.manning(S, D), dm: await B.manning(S, DM) }
await B.toCell(S, R, D); await P.locator(T(`cell-${R}-${D}`)).click(); await sleep(800)
const mvBtn = P.locator(`${T('bid-picker')} button`, { hasText: /Move/ }).first()
let moved = 'no Move button'
if (await mvBtn.isVisible().catch(() => false)) {
  await mvBtn.click(); await sleep(700); await shot(S, 'c8-7-move-armed')
  await B.toCell(S, R, DM); await P.locator(T(`cell-${R}-${DM}`)).click(); await sleep(800); await shot(S, 'c8-7-move-target')
  const cf = P.locator(T('move-confirm')); if (await cf.isVisible().catch(() => false)) { await cf.click(); await sleep(800) }
  moved = JSON.stringify(await win())
  await P.keyboard.press('Escape'); await sleep(300)
}
await B.grid(S)
const cD = await B.readCell(P, R, D), cM = await B.readCell(P, R, DM)
const mv1 = { d: await B.manning(S, D), dm: await B.manning(S, DM) }
await B.shotCell(S, R, DM, 'c8-7-moved')
const rec7 = await records()
note(S, `moved (${moved}): 9 Dec ${cD?.shape} "${cD?.text}", 16 Dec ${cM?.shape} "${cM?.text}"; IP manning 9 Dec ${mv0.d.ip} → ${mv1.d.ip}, 16 Dec ${mv0.dm.ip} → ${mv1.dm.ip}; records ${JSON.stringify(rec7)}`)
const f7 = await X.figs(S, R, 'c8-7')
L.check(S, 'C8-move', cM?.shape === 'TOP' && cD?.shape === 'EMPTY' && f7.bal?.['bal-LVE'] === '19.5', `moved: 16 Dec ${cM?.shape}, 9 Dec ${cD?.shape}; Official ${f7.bal?.['bal-LVE']}; IP 9 Dec ${mv0.d.ip} → ${mv1.d.ip}; 16 Dec ${mv0.dm.ip} → ${mv1.dm.ip}; records ${JSON.stringify(rec7)}`)
/* 8. Ranger's bell, on the same tab */
await L.switchUser(S, 'us', 'us')
const bell = P.locator('button[aria-label*="otif" i], #bellBtn, [data-testid="bell"]').first()
if (await bell.isVisible().catch(() => false)) { await bell.click(); await sleep(800) }
const lines = await P.evaluate(() => [...document.querySelectorAll('[role=dialog] li, .bell-line, [data-testid^="bell-"], .notif li')].filter(e => e.getBoundingClientRect().width && e.textContent.trim()).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 200)))
await shot(S, 'c8-8-bell')
note(S, `Ranger's bell lines: ${JSON.stringify(lines)}`)
L.check(S, 'C8-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
await L.done(S)
L.summary()
