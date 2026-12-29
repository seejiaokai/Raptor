// The host's drive of the last mends' cases (the walk's 3-6, 3-8 and 3-10: the names plan, §12, 8), chat 650, 29 Dec 26; a walker's recipe for an input of several days and a posting out.
// Run as lbp-check.mjs is run (lbp-lib.mjs, its head).
import * as L from './lbp-lib.mjs'
import { openDay } from './wr4-lib.mjs'

const T = id => `[data-testid="${id}"]`
const idOf = (w, cs) => w.page.evaluate(n => Object.keys(window.PEOPLE).find(k => window.PEOPLE[k].cs === n), cs)
/** an input's days, on its own window's calendar: the start tapped, then the end (editInput's third step) */
const days = (w, from, to) => async () => { await L.press(w, w.page.locator(`#inpEdCal [data-iso="${from}"]`)); await L.press(w, w.page.locator(`#inpEdCal [data-iso="${to}"]`)) }
const see = async (w, c, t) => { const di = CASE[c]; L.log(c, `${t}: ${JSON.stringify(await L.waiting(w, di))}`); await L.closeList(w); L.log(c, `${t}, rows: ${JSON.stringify((await L.rows(w, di)).filter(r => r.startsWith('G')))}`); await L.dayAt(w, di); await L.shot(w, `${c}-${t.replace(/[^\w]+/g, '-')}`) }
const CASE = { clash: 2, two: 4, back: 3, cut: 4, kept: 1 }
const world = async (c, fn) => { const w = await L.open('desk'); try { await L.as(w, 'S'); await fn(w) } catch (e) { L.log(c, 'THREW ' + String(e && e.stack || e).slice(0, 700)); await L.shot(w, `${c}-threw`).catch(() => {}) } L.log(c, 'errors: ' + JSON.stringify(w.page.errs)); await w.ctx.close().catch(() => {}) }
const only = process.argv[2]
const run = async (c, fn) => { if (!only || only === c) await world(c, fn) }

/* a clash that stood when the day went out, its meeting filed after Plan B was copied */
await run('clash', async w => {
  const di = 2; await L.lay(w, di); await L.copyPlan(w, di); await L.pick(w, di, 'Plan A')
  const nomad = await idOf(w, 'Nomad')
  await L.fileInput(w, 'clash', L.iso(di), { type: 'OD', people: [nomad], span: 'all' })
  const m = await L.fileInput(w, 'clash', L.iso(di), { type: 'Meeting', people: [nomad], span: 'custom', from: '09:00', to: '10:00', title: 'Review' })
  await L.week(w); await L.publish(w, di); await see(w, 'clash', '1 out')
  await L.as(w, 'H'); await L.pick(w, di, 'Plan B'); await see(w, 'clash', '2 on B'); await L.pick(w, di, 'Plan A'); await see(w, 'clash', '3 on A')
  await L.as(w, 'S'); const at = t => async () => { await w.page.fill('#inpEditPop #inpEditStart', t) }
  await L.editInput(w, 'clash', m, L.iso(di), at('08:30')); await L.week(w); await see(w, 'clash', '4 retimed'); await L.pick(w, di, 'Plan B'); await see(w, 'clash', '5 retimed on B')
  await L.editInput(w, 'clash', m, L.iso(di), at('09:00')); await L.week(w); await see(w, 'clash', '6 back on B'); await L.as(w, 'H'); await L.pick(w, di, 'Plan A'); await see(w, 'clash', '7 back on A')
})

/* a meeting of two days, its row moved from the published day to the other, and the other way */
for (const [c, from, to] of [['two', 4, 3], ['back', 3, 4]]) await run(c, async w => {
  await L.lay(w, 3); await L.lay(w, 4); const badger = await idOf(w, 'Pixel')
  const m = await L.fileInput(w, c, L.iso(3), { type: 'Meeting', people: [badger], span: 'custom', from: '09:00', to: '10:00', title: 'Review' })
  await L.editInput(w, c, m, L.iso(3), days(w, L.iso(3), L.iso(4))); await L.week(w)
  const on = async di => (await L.rows(w, di)).some(r => /REVIEW \*/.test(r))
  L.log(c, `row on Thu ${await on(3)}, Fri ${await on(4)}`)
  if (!(await on(from))) { await L.acc(w, to, m, 'x'); await L.acc(w, from, m, 'g'); L.log(c, `moved: Thu ${await on(3)}, Fri ${await on(4)}`) }
  const di = 4; await L.copyPlan(w, di); await L.pick(w, di, 'Plan A'); await L.publish(w, di); await see(w, c, '1 Friday out')
  await L.as(w, 'H'); await L.acc(w, from, m, 'x'); await L.acc(w, to, m, 'g'); L.log(c, `now: Thu ${await on(3)}, Fri ${await on(4)}`); CASE[c] = 4; await see(w, c, '2 row moved')
  await L.as(w, 'S'); await L.pick(w, di, 'Plan B'); await see(w, c, '3 Friday on B')
})

/* a meeting of three days cut short by the posting that deletes its one person, run on its date */
await run('cut', async w => {
  const di = 4; await L.lay(w, di); const cinder = await idOf(w, 'Cinder')
  const m = await L.fileInput(w, 'cut', L.iso(2), { type: 'Meeting', people: [cinder], span: 'custom', from: '09:00', to: '10:00', title: 'Review' })
  await L.editInput(w, 'cut', m, L.iso(2), days(w, L.iso(2), L.iso(4))); await L.week(w)
  const on = async d => (await L.rows(w, d)).some(r => /REVIEW \*/.test(r)); L.log('cut', `row: ${await on(2)} ${await on(3)} ${await on(4)}`)
  if (!(await on(di))) { for (const d of [2, 3]) if (await on(d)) await L.acc(w, d, m, 'x'); await L.acc(w, di, m, 'g') }
  await L.publish(w, di); await see(w, 'cut', '1 Friday out')
  await L.go(w.page, 'leavewar'); await L.press(w, T('month-JUL')); await L.sleep(500); await L.press(w, T(`cell-${cinder}-${L.iso(3)}`)); await L.sleep(300); await L.press(w, '[aria-label="More"]:visible'); await L.press(w, T('bid-postout')); await L.press(w, T('po-delete')); await L.shot(w, 'cut-2-posting'); await L.press(w, T('po-confirm')); await L.sleep(300)
  if (await w.page.locator(T('po-delete-go')).count()) await L.press(w, T('po-delete-go')); await L.sleep(600)
  await L.week(w); await see(w, 'cut', '3 set, not run')
  const n = await L.again(w, 'H', 'desk', '10:00', L.iso(3)); await L.sleep(800); await see(n, 'cut', '4 run, Hunter in'); L.log('cut', 'errors: ' + JSON.stringify(n.page.errs)); await n.ctx.close()
})

/* typed on the row of a deleted meeting that the Original brought back */
await run('kept', async w => {
  const di = 1; await L.lay(w, di); const nomad = await idOf(w, 'Nomad')
  const m = await L.fileInput(w, 'kept', L.iso(di), { type: 'Meeting', people: [nomad], span: 'custom', from: '09:00', to: '10:00', title: 'Review' })
  await L.week(w); await L.copyPlan(w, di); await L.pick(w, di, 'Plan A'); await L.publish(w, di)
  await openDay(w, L.iso(di)); await L.press(w, w.page.locator(`[data-testid="win-inputsday"] [data-iid="${m}"], [data-testid="win-inputsday"] [data-popiid="${m}"]`).first()); await L.press(w, '#inpEditDel'); await L.sleep(500)
  if (await w.page.locator('[data-testid="win-inputsday-x"]:visible').count()) await L.press(w, '[data-testid="win-inputsday-x"]')
  await L.week(w); await see(w, 'kept', '1 deleted')
  await L.as(w, 'H'); await L.load(w, di); await see(w, 'kept', '2 Original loaded')
  const i = await w.page.evaluate(d => window.DAYS[d].ground.findIndex(g => g.prog === 'REVIEW'), di)
  await L.typeOn(w, di, `gr:${di}.${i}.str`, '0930'); await see(w, 'kept', '3 time typed'); await L.typeOn(w, di, `gr:${di}.${i}.rmks`, 'HALL B'); await see(w, 'kept', '4 remark typed')
  await L.amend(w, di); await see(w, 'kept', '5 AL1 out'); await L.pick(w, di, 'Plan B'); await see(w, 'kept', '6 Plan B'); await L.pick(w, di, 'Plan A'); await see(w, 'kept', '7 Plan A')
})
await L.finish()
