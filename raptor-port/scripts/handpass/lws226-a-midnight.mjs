// lws226-a-midnight.mjs — walker A of chat 226's FULL check (PR 875): A10 — midnight with the page open. Saber on the desktop,
// Ranger on the phone. A set-hours LL 09:00–13:00 for Ranger on Tue 1 Dec filed through the Inputs page; the clock then moved
// past midnight (Tue 1 Dec → Wed 2 Dec) with no reload; the period list's face, Days taken, My leave and the today ring read.
//   PORT=4226 ATTEMPT=<folder> node scripts/handpass/lws226-a-midnight.mjs [desktop phone]
import * as L from './lws226-a-lib.mjs'
const { T, sleep, check, note, shot } = L
const ONLY = process.argv.slice(2)
console.log('version: lws226-a-midnight 1, port', L.PORT, 'out', L.OUT)

export const rowFigs = (P, pid) => P.evaluate(pid => {
  const r = document.querySelector(`[data-testid="bal-row-${pid}"]`); if (!r) return null
  const cells = [...r.querySelectorAll('td, span, input')].filter(e => e.getBoundingClientRect().width > 1 && (e.tagName === 'INPUT' || !e.children.length)).map(e => (e.dataset.testid ? e.dataset.testid.replace('-' + pid, '') + '=' : '') + (e.tagName === 'INPUT' ? e.value : e.textContent.trim()))
  return cells.filter(Boolean).join(' | ')
}, pid)
const todayMarks = P => P.evaluate(() => [...document.querySelectorAll('th.focus, th, td, div, span')].filter(e => (/\btoday\b|is-today|today-|\bfocus\b/.test(typeof e.className === 'string' ? e.className : '')) && e.getBoundingClientRect().width > 0).map(e => (e.dataset.d || e.dataset.testid || e.className) + ':' + e.textContent.trim().replace(/\s+/g, ' ').slice(0, 14)).slice(0, 4))

async function figures(S, pid, label) {
  const P = S.P
  await P.locator(T('lw-tab-balances')).click(); await sleep(700)
  await P.locator(T('bal-view-bal')).click(); await sleep(400)
  const bal = await rowFigs(P, pid)
  await P.evaluate(pid => document.querySelector(`[data-testid="bal-row-${pid}"]`)?.scrollIntoView({ block: 'center' }), pid); await sleep(200)
  await shot(S, `${label}-balances`)
  await P.locator(T('bal-view-taken')).click(); await sleep(400)
  const taken = await rowFigs(P, pid)
  const head = await P.evaluate(() => document.querySelector('[data-testid="bal-taken-head"]')?.textContent.trim() ?? null)
  await P.evaluate(pid => document.querySelector(`[data-testid="bal-row-${pid}"]`)?.scrollIntoView({ block: 'center' }), pid); await sleep(200)
  await shot(S, `${label}-days-taken`)
  await P.locator(T('bal-view-bal')).click(); await sleep(200)
  await P.locator(T('lw-tab-grid')).click(); await sleep(600)
  const my = await P.evaluate(() => document.querySelector('[data-testid="my-leave"]')?.textContent.trim().replace(/\s+/g, ' ') ?? null)
  return { bal, taken, head, my }
}
const ll = s => { const m = /taken-LL=([\d.]+)/.exec(s || ''); return m ? +m[1] : null }

async function walk(size) {
  const S = await L.world(size, `A10-${size}`)
  const P = S.P
  await L.signIn(S, 'ad', 'a')
  const member = size === 'phone'
  if (member) await L.switchUser(S, 'us', 'us')
  const f0 = await figures(S, 'bane', 'before')
  note(S, `Ranger before: ${JSON.stringify(f0)}`)
  if (member) await L.switchUser(S, 'ad', 'a', { leavewar: false })
  const made = await L.fileOnInputs(S, { type: 'LL', person: 'bane', iso: '2026-12-01', span: 'custom', start: '09:00', end: '13:00', pic: 'filing-LL-0900-1300' })
  await shot(S, 'filed')
  check(S, 'A10.filed', made.length === 1 && made[0].type === 'LL', `filed on the Inputs page: ${JSON.stringify(made)}`)
  if (member) await L.switchUser(S, 'us', 'us'); else await L.toWar(S)
  const f1 = await figures(S, 'bane', 'after-filing')
  note(S, `Ranger after filing: ${JSON.stringify(f1)}`)
  check(S, 'A10.half', ll(f1.taken) !== null && ll(f0.taken) !== null && Math.abs(ll(f1.taken) - ll(f0.taken) - 0.5) < 1e-9, `Days taken LL for Ranger: ${ll(f0.taken)} → ${ll(f1.taken)} (heading "${f1.head}")`)
  /* the Grid, the list closed, the clock moved past midnight with the page open */
  await P.locator(T('lw-tab-grid')).click(); await sleep(500)
  const l0 = await L.readList(P), r0 = await todayMarks(P)
  await shot(S, 'before-midnight')
  note(S, `before midnight: face "${l0.face}"; today marks ${JSON.stringify(r0)}; clock ${await P.evaluate(() => new Date().toString())}`)
  await P.clock.setSystemTime(new Date('2026-12-02T00:00:20+08:00'))
  await sleep(65000)
  const now = await P.evaluate(() => new Date().toString())
  const l1 = await L.readList(P), r1 = await todayMarks(P), up = await L.sheetUp(P)
  await shot(S, 'after-midnight-grid')
  check(S, 'A10.face', l1.face === l0.face && l1.value !== 'NEW' && !up, `after midnight (${now}), no reload: face "${l1.face}", sheet ${up ? 'OPEN' : 'not open'}`)
  note(S, `today marks after midnight: ${JSON.stringify(r1)}`)
  check(S, 'A10.ring', JSON.stringify(r0) !== JSON.stringify(r1), `the ringed date heading moved 65 s after midnight: before ${JSON.stringify(r0)} after ${JSON.stringify(r1)}`)
  /* longer: ten minutes on the page's clock (its timers run), then the grid tab pressed again */
  await P.clock.fastForward('10:00'); await sleep(1500)
  await P.locator(T('lw-tab-balances')).click(); await sleep(400); await P.locator(T('lw-tab-grid')).click(); await sleep(800)
  const r2 = await todayMarks(P)
  await shot(S, 'after-midnight-10min')
  note(S, `ringed heading ten minutes after midnight, Grid pressed again: ${JSON.stringify(r2)} (${await P.evaluate(() => new Date().toString())})`)
  const f2 = await figures(S, 'bane', 'after-midnight')
  note(S, `Ranger after midnight: ${JSON.stringify(f2)}`)
  check(S, 'A10.still', ll(f2.taken) === ll(f1.taken), `the 1 Dec leave after the turn: Days taken LL ${ll(f1.taken)} → ${ll(f2.taken)}`)
  if (member) check(S, 'A10.my', f2.my === f1.my, `My leave before / after the turn: "${f1.my}" / "${f2.my}"`)
  const l2 = await L.readList(P)
  await L.choose(S, 'y2027'); await sleep(500); await L.choose(S, 'y2026'); await sleep(600)
  const l3 = await L.readList(P), up3 = await L.sheetUp(P)
  check(S, 'A10.list', l2.opts[0].v === (member ? 'y2026' : 'NEW') && l3.face === 'JAN - DEC 26' && !up3, `the list after the turn: ${l2.opts.map(o => o.t).join(' | ')}; choosing 27 then 26: face "${l3.face}", sheet ${up3 ? 'OPEN' : 'not open'}`)
  /* for comparison only: a reload on Wed 2 Dec — where the ring lands on a fresh open */
  await P.reload(); await P.waitForSelector('#luser, #vWeek .day', { state: 'attached', timeout: 60000 }); await sleep(800)
  if (await P.locator('#luser').isVisible().catch(() => false)) { await P.fill('#luser', member ? 'us' : 'ad'); await P.fill('#lpass', member ? 'us' : 'a'); await P.click('#loginForm button[type=submit]'); await P.waitForSelector('#vWeek .day', { state: 'attached' }) }
  await L.toWar(S)
  const r3 = await todayMarks(P)
  await shot(S, 'after-reload-wed2')
  note(S, `after a reload on Wed 2 Dec the ringed heading is ${JSON.stringify(r3)}`)
  check(S, 'A10-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
  await L.done(S)
}
for (const size of ['desktop', 'phone']) {
  if (ONLY.length && !ONLY.includes(size)) continue
  // eslint-disable-next-line react-doctor/async-await-in-loop -- one size after another
  try { await walk(size) } catch (e) { check(null, `A10-${size}-crash`, false, String(e).slice(0, 400)) }
}
L.summary()
