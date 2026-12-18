// lws226-c-c10.mjs — walker C, C10: a leave saved by the OLD build, read by the new one. Two halves, run in turn:
//   PORT=4227 ATTEMPT=c10-old-run1 node scripts/handpass/lws226-c-c10.mjs old   — the old build (main before tonight): Ranger's
//       Official bal 20, LL 09:00–13:00 dated Tue 1 Dec on the Inputs page; every figure pictured; the browser's whole saved
//       store written to the scratchpad (STATE).
//   PORT=4226 ATTEMPT=c10-new-run1 node scripts/handpass/lws226-c-c10.mjs new   — the same saved store opened on the new build
//       (its origin rewritten from 4227 to 4226: a saved world is tied to its port), nothing touched first; every figure read;
//       then a remark-only edit, the hours moved a minute and back, a second 09:00–13:00 after retyping 20.
import path from 'node:path'
import { readFileSync, writeFileSync } from 'node:fs'
process.env.OUT ||= path.resolve(`docs/img/handpass/2026-12-01-lw-small-226/c/${process.env.ATTEMPT || 'c10-run1'}`)
const X = await import('./lws226-c-lib.mjs')
const { B, L, R, T, sleep, note, shot } = X
const { chromium } = await import('@playwright/test')
const MODE = process.argv[2]
const STATE = process.env.STATE || 'C:/Users/User/AppData/Local/Temp/claude/da5bc75515a2caa3/ded0b251-a0c5-4ea3-9d0c-9fdd38ff6b5d/scratchpad/c10-old-state.json'
console.log('version: lws226-c-c10 1, mode', MODE, 'port', L.PORT, 'out', L.OUT)
const D = '2026-12-01'

async function readAll(S, tag) {
  const P = S.P
  await B.grid(S)
  const c = await B.readCell(P, R, D), lve = await B.readLve(P, R)
  const pc = await B.shotCell(S, R, D, `${tag}-cell`)
  const dp = await B.dayPanel(S, D, `${tag}-day`, [R])
  const f = await X.figs(S, R, tag)
  const r = { cell: `${c?.shape} "${c?.text}"`, lve: lve?.fb, official: f.bal?.['bal-LVE'], war: f.bal?.['bal-war'], takenLL: f.taken?.['bal-taken-LL'], away: dp.away?.[R], availp: dp.figs?.availp, pw: f.pwLines?.filter(l => /Dec/.test(l)), pwText: f.pwText?.slice(0, 260), pics: [pc, dp.pic, ...f.pics] }
  note(S, `${tag}: ${JSON.stringify(r)}`)
  return r
}

if (MODE === 'old') {
  const S = await L.world('desktop', 'C10old')
  await X.prove(S)
  await L.signIn(S)
  note(S, `Official bal typed 20 → ${await B.setOfficial(S, R, 20)}`)
  const r0 = await readAll(S, 'old-before')
  const f = await B.file(S, { type: 'LL', person: R, iso: D, span: 'custom', start: '09:00', end: '13:00', pic: 'old-form' })
  note(S, `filed on the old build: ${JSON.stringify(f.made)}`)
  L.check(S, 'C10-old-filed', f.made.length === 1, 'one leave filed')
  await L.toWar(S)
  const r1 = await readAll(S, 'old-after')
  note(S, `OLD BUILD — before: ${JSON.stringify({ lve: r0.lve, official: r0.official, war: r0.war, takenLL: r0.takenLL, availp: r0.availp })}; after: ${JSON.stringify({ cell: r1.cell, lve: r1.lve, official: r1.official, war: r1.war, takenLL: r1.takenLL, availp: r1.availp, away: r1.away, pw: r1.pw })}`)
  const st = await S.ctx.storageState()
  writeFileSync(STATE, JSON.stringify(st))
  note(S, `saved store: ${st.origins.map(o => o.origin + ' ' + o.localStorage.length + ' keys').join('; ')}; inputs ${JSON.stringify(await X.inputsOf(S.P, R))}`)
  L.check(S, 'C10-old-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
  await L.done(S)
}
if (MODE === 'new') {
  const st = JSON.parse(readFileSync(STATE, 'utf8'))
  for (const o of st.origins) o.origin = o.origin.replace(':4227', ':' + L.PORT)
  const b = await chromium.launch({ args: ['--force-device-scale-factor=1.25', '--window-size=1536,864'] })
  const ctx = await b.newContext({ viewport: null, timezoneId: 'Asia/Singapore', storageState: st })
  const P = await ctx.newPage(); P.setDefaultTimeout(15000)
  const S = { b, ctx, P, phone: false, size: 'desktop', tag: 'C10new', errs: [], n: 0 }
  P.on('pageerror', e => S.errs.push('pageerror: ' + String(e).slice(0, 240)))
  P.on('console', m => { if (m.type() === 'error') S.errs.push('console: ' + m.text().slice(0, 240)) })
  await P.clock.install({ time: new Date('2026-12-01T09:00:00+08:00') })
  await X.prove(S)
  await P.goto(L.BASE, { waitUntil: 'domcontentloaded' })
  await P.waitForSelector('#luser, #vWeek .day', { state: 'attached', timeout: 60000 })
  if (await P.locator('#luser').isVisible().catch(() => false)) { await P.fill('#luser', 'ad'); await P.fill('#lpass', 'a'); await P.click('#loginForm button[type=submit]'); await P.waitForSelector('#vWeek .day', { state: 'attached', timeout: 60000 }) }
  await L.toWar(S)
  const inp = await X.inputsOf(P, R)
  const mine = inp.filter(i => i.s === '09:00' || /09:00/.test(JSON.stringify(i)))
  note(S, `reopened on the new build: Ranger's inputs ${JSON.stringify(inp)}`)
  L.check(S, 'C10-world-fact', inp.length > 0 && JSON.stringify(inp).includes('09:00'), `the old build's leave is in the reopened world: ${JSON.stringify(mine)}`)
  const r1 = await readAll(S, 'new-untouched')
  const ok = /TOP/.test(r1.cell) && r1.official === '19.5' && r1.takenLL && /0\.5|\.5/.test(r1.away || '')
  L.check(S, 'C10-new-reads', ok, `untouched on the new build: cell ${r1.cell}; LVE ${r1.lve}; Official ${r1.official}; War ${r1.war}; Days taken LL ${r1.takenLL}; Away "${r1.away}"; Available P ${r1.availp}; person ${JSON.stringify(r1.pw)}`)
  /* a remark-only edit, then the hours a minute out and back */
  const iid = JSON.parse(JSON.stringify(inp)).find(i => JSON.stringify(i).includes('09:00'))?.iid
  const o = await B.openInput(S, iid)
  note(S, `its window: ${JSON.stringify(o)}`)
  if (o?.win) { await P.locator('#inpEditRmk').fill('walk C10 remark'); await shot(S, 'new-remark-edit'); await P.locator('#inpEditSave').click(); const nd = P.locator('[data-testid="docconf-nodoc"]'); await nd.waitFor({ state: 'visible', timeout: 1500 }).then(() => nd.click(), () => {}); await sleep(800) }
  await L.toWar(S)
  const r2 = await readAll(S, 'new-after-remark')
  const e1 = await B.editInput(S, iid, { start: '09:01' }, 'new-0901')
  const e2 = await B.editInput(S, iid, { start: '09:00' }, 'new-0900-back')
  note(S, `minute out and back: ${JSON.stringify([e1.rec, e1.refusal, e2.rec, e2.refusal])}`)
  await L.toWar(S)
  const r3 = await readAll(S, 'new-after-minute')
  L.check(S, 'C10-after-fresh-save', /TOP/.test(r3.cell) && r3.official === '19.5', `after a fresh save: cell ${r3.cell}; Official ${r3.official}; War ${r3.war}; Days taken LL ${r3.takenLL}; Away "${r3.away}"`)
  /* retype 20, file another 09:00–13:00 */
  note(S, `Official bal retyped 20 → ${await B.setOfficial(S, R, 20)}`)
  const r4a = await X.figs(S, R, null)
  const f2 = await B.file(S, { type: 'LL', person: R, iso: '2026-12-02', span: 'custom', start: '09:00', end: '13:00' })
  await L.toWar(S)
  const r4 = await X.figs(S, R, 'new-second')
  L.check(S, 'C10-second', f2.made.length === 1 && +(parseFloat(r4a.bal?.['bal-LVE']) - parseFloat(r4.bal?.['bal-LVE'])).toFixed(2) === 0.5, `retyped 20 (box after typing ${r4a.bal?.['bal-LVE']}), a second 09:00–13:00 on 2 Dec: Official ${r4a.bal?.['bal-LVE']} → ${r4.bal?.['bal-LVE']}; War ${r4a.bal?.['bal-war']} → ${r4.bal?.['bal-war']}`)
  L.check(S, 'C10-new-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
  await b.close()
}
L.summary()
