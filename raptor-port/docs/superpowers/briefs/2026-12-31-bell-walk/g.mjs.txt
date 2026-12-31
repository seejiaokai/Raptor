// g: helpers on k9 for the walk of D4863, from walker 16's (w16.mjs) and the press of find 34 (ask.mjs); 31 Dec 26
import * as K from './k9.mjs'
export * from './k9.mjs'
const { say, shot, hit, vis, has, sleep, L, T } = K
export const D = { fri: '2026-07-17', sat: '2026-07-18', sun: '2026-07-19', fri2: '2026-07-24', sat2: '2026-07-25', sun2: '2026-07-26', aug1: '2026-08-01', aug2: '2026-08-02' }
export const PID = { ranger: 'bane', hex: 'rocky', outlaw: 'casper', tally: 'nick', saber: 'stiff', drifter: 'slipway' }
export const A = ', so it earns OIL again', E = ', which earns no OIL', S = ' · Saber'
export const base = async (s, ans, o = {}, by = 'ranger') => {
  await K.as(s, by)
  await L.file(s, { type: 'Duty', title: 'Range duty', day: D.sat, ph: 'allavail', people: [], drop: ['Ranger'], start: '09:00', until: '12:00', onOil: () => K.answer(s, ans, 'filing-asked'), ...o })
  await shot(s, 'filed'); say('   FILED', await K.full(s, o.title || 'Range duty'))
}
export const mv = (s, n, a, b, ans = null, t) => K.save(s, n, K.day(s, a, b), ans, t)
export async function week(s, iso) {
  await K.go(s, 'editsched')
  await hit(s, vis(s, '#page-editsched .wk-cal, #page-editsched .filt-cal').first(), 600)
  for (let i = 0; i < 6 && !(await has(s, T('wcal-day-' + iso))); i++) await hit(s, vis(s, '[aria-label="Next month"]').last(), 400)
  await hit(s, T('wcal-day-' + iso), 1200); await shot(s, 'week-' + iso); say('   week now', await s.page.evaluate(() => window.CURWEEK))
}
/* the crowd window of an ALL AVAIL row: who stands there, who earns; taps: people pressed in it; keep: leaves nothing open */
export async function crowd(s, di, { tap = [], t = 'Range duty', name = 'crowd', see = Object.keys(PID) } = {}) {
  await K.as(s, 'saber'); await K.board(s, di); await K.oilEarn(s)
  const { iid } = await K.rec(s, t), c = s.page.locator(`#schedBoard [data-oilsent="i:${iid}"]`).first()
  if (!(await c.count())) { await shot(s, name + '-NO-COUNT'); say('   no count on that row, day', di); await K.oilEarn(s); await K.done(s); return null }
  await c.scrollIntoViewIfNeeded(); await sleep(250); await hit(s, c, 700)
  const read = () => s.page.evaluate(ids => { const w = document.querySelector('.availwin'), o = {}; for (const [n, id] of Object.entries(ids)) { const r = w.querySelector(`[data-awp="${id}"]`), k = r && r.querySelector('.oilpk'); o[n] = !r ? 'absent' : !k ? 'no puck' : k.classList.contains('inert') ? 'inert' : k.classList.contains('on') ? 'on' : 'off' } return { tabs: [...w.querySelectorAll('.win-tab')].map(x => x.textContent), ...o } }, PID)
  for (const p of tap) {
    const r = s.page.locator(`.availwin [data-awp="${PID[p]}"]`).first(); await r.scrollIntoViewIfNeeded(); await sleep(200); await hit(s, r, 500)
    say('   tapped', p, '| foot:', L.nb(await vis(s, '.availwin .win-foot').first().innerText()))
  }
  const row = s.page.locator(`.availwin [data-awp="${PID.ranger}"]`).first(); if (await row.count()) { await row.scrollIntoViewIfNeeded(); await sleep(150) }
  await shot(s, name + '-d' + di); const o = await read()
  o.row = await s.page.evaluate(i => [...document.querySelectorAll(`#schedBoard .oilpk[data-oilitem="i:${i}"]`)].filter(e => !e.closest('.availwin')).map(e => [e.dataset.oilp, e.classList.contains('on') ? 'on' : 'off']), iid)
  say(`   WINDOW day ${di}:`, o)
  await hit(s, '.availwin .win-x', 300); await K.oilEarn(s); await K.done(s); return o
}
/* the event's own OIL mark on the row's name, in OIL Earn */
export async function item(s, di, t = 'Range duty') {
  await K.as(s, 'saber'); await K.board(s, di); await K.oilEarn(s); const { iid } = await K.rec(s, t)
  const l = s.page.locator(`#schedBoard .oilitem[data-oilitem="i:${iid}"]`).first(); await l.scrollIntoViewIfNeeded(); await sleep(200); await L.notes(s); await hit(s, l, 600); await shot(s, 'item-switched')
  say('   note', await L.notes(s), 'decisions', await s.page.evaluate(d => window.DAYS[d].oild || null, di)); await K.oilEarn(s); await K.done(s)
}
export async function acc(s, dest, di = 5, t = 'Range duty') {
  await K.as(s, 'saber'); await K.board(s, di); const { iid } = await K.rec(s, t)
  if (!(await s.page.locator('#sbBoard .sb-panel.pinp .inprow').count())) { const h = s.page.locator('#sbBoard .sb-panel.pinp [data-pitog]').first(); await h.scrollIntoViewIfNeeded(); await sleep(200); await hit(s, h, 500) }
  const b = s.page.locator(`#sbBoard [data-acc="${dest}"][data-accd="${di}"][data-acck*="${iid}"]`).first()
  await b.scrollIntoViewIfNeeded(); await sleep(250); await hit(s, b, 900); await shot(s, 'acc-' + dest)
  if (await has(s, T('oilconf'))) say('   ASKED', L.nb(await vis(s, T('oilconf')).first().innerText()))
  say('   ' + dest, await K.rec(s, t)); await K.done(s)
}
export async function publish(s, di) {
  await K.as(s, 'saber'); await K.board(s, di)
  for (const k of ['cur', 'sked', 'plan', 'appr']) {
    const l = s.page.locator(`#schedBoard select[data-sign="${k}"], #schedBoard [data-sign="${k}"]`).filter({ visible: true }).first()
    await l.scrollIntoViewIfNeeded(); await l.selectOption({ index: 1 }); await sleep(400)
    if (await has(s, T('oilconf'))) { say('   SIGNING ASKED:', L.nb(await vis(s, T('oilconf')).first().innerText())); await shot(s, 'sign-asked') }
  }
  const b = s.page.locator(`#schedBoard [data-beak="${di}"], #schedBoard [data-alpub="${di}"]`).filter({ visible: true }).first()
  await b.scrollIntoViewIfNeeded(); say('   pressing', L.nb(await b.innerText())); await hit(s, b, 1200)
  const c = await L.card(s); if (c) { say('   CARD', c); await shot(s, 'publish-card') }
  await shot(s, 'published-' + di); say('   day', di, 'reads', L.nb(await s.page.locator('#schedBoard .verchip').first().innerText())); await K.done(s)
}
/* the bells of these, newest words: exp who -> words, '' = just record */
export async function hear(s, id, exp) {
  const out = {}
  for (const [who, w] of Object.entries(exp)) {
    const l = out[who] = await K.lines(s, who, id)
    if (w === '') say(`   RECORD ${id} ${who}: ${l[0]?.w}`)
    else if (w === null) K.check(`${id} ${who} nothing`, l.length === 0, l.map(x => x.w))
    else K.check(`${id} ${who}`, l[0]?.w === w, 'read: ' + (l[0]?.w ?? '(empty)'), w === l[0]?.w ? '' : '| expected: ' + w)
  }
  return out
}
export async function press(s, which) { await K.as(s, 'saber'); const l = vis(s, which === 'undo' ? '#undoBtn, #mUndo' : '#redoBtn, #mRedo').first(); await L.notes(s); await hit(s, l, 900); await shot(s, which); say('   ' + which, await L.notes(s), await K.full(s)) }
/* SANS people (Tally) stand on the Leave War, its OIL tracker too, only once an admin puts them on: Settings, "+ SANS" (his D1215) */
export async function sansOn(s) {
  await K.as(s, 'saber'); await K.go(s, 'leavewar'); await hit(s, T('settings-open'), 900)
  const b = s.page.locator(T('gadd-SANS')).first(); if (await b.count()) { await b.scrollIntoViewIfNeeded(); await sleep(250); await hit(s, b, 900) }
  await shot(s, 'sans-on'); say('   SANS on the Leave War:', (await s.page.locator(T('grow-SANS')).count()) > 0); await hit(s, T('settings-close'), 700)
}
/* Leave War, the OIL tracker: what the published days credit these people with; read the entry of THIS duty, not the total */
export async function tracker(s, n, who = ['hex', 'ranger']) {
  if (who.includes('tally')) await sansOn(s)
  await K.as(s, 'saber'); await K.go(s, 'leavewar'); await hit(s, T('oil-tracker'), 1000); await shot(s, 'tracker-' + n)
  for (const p of who) { const id = PID[p]
    const l = s.page.locator(`[data-testid="oil-name-${id}"]`).first(); await l.scrollIntoViewIfNeeded(); await sleep(300); await shot(s, 'tracker-' + n + '-' + p)
    const r = await l.evaluate(e => { let x = e; while (x.parentElement && x.parentElement.querySelectorAll('[data-testid^="oil-name-"]').length === 1) x = x.parentElement; return x.innerText.replace(/\s+/g, ' ').slice(0, 400) })
    say('   TRACKER', n, p, r)
  }
  say('   SHEET', L.nb(await vis(s, T('oil-sheet')).first().innerText()).slice(0, 700))
  await s.page.keyboard.press('Escape'); await sleep(400)
}
/* the setting: Crowd = Ranger's duty "Range duty" for ALL AVAIL; Gate = Saber's "Gate duty" for Ranger at the same hours, answered No, so he is busy */
export const O = 'for others, not you'
export const HOURS = { start: '09:00', until: '10:00' }
export const crowdDuty = (s, ans = 'yes', o = {}, by = 'ranger') => base(s, ans, { ...HOURS, ...o }, by)
export async function gate(s, o = {}, ans = 'no') {
  await K.as(s, 'saber'); await L.file(s, { type: 'Duty', title: 'Gate duty', day: D.sat, people: ['Ranger'], drop: ['Saber'], ...HOURS, onOil: () => K.answer(s, ans, 'gate-asked'), ...o })
  await shot(s, 'gate'); say('   GATE', await K.full(s, o.title || 'Gate duty'))
}
/* by name, whoever files it in it or not: named(['Ranger', 'Hex']) goes into base's o */
export const named = people => ({ people, ph: null, drop: people.includes('Ranger') ? [] : ['Ranger'] })
/* inside an open window: several people at once, a placeholder on or off, new hours */
export const several = async s => { if (!(await s.page.locator('#inpEditPop [data-pp]').count())) await hit(s, '[data-testid="pp-several"]', 300) }
export const ph = async (s, on, id = 'allavail') => { const l = vis(s, `#inpEditPop [data-ph="${id}"]`).first(); if (((await l.getAttribute('aria-pressed')) === 'true') !== on) await hit(s, l, 300) }
export const hrs = async (s, a, b) => { await vis(s, '#inpEditStart').first().fill(a); await vis(s, '#inpEditEnd').first().fill(b); await s.page.keyboard.press('Tab'); await sleep(200) }
/* fn on a day's board, signed in as an admin, the board closed after */
export const onBoard = async (s, di, fn, who = 'saber') => { await K.as(s, who); await K.board(s, di); await fn(); await K.done(s) }
export const start = (rows, tag) => { const [c, size] = process.argv[2].split('-'); return K.scenario(tag + '-' + process.argv[2], size || 'd', rows[c]) }
