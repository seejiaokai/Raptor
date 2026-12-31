// k9: walk-bell-9's own helpers on the kit
import * as K from './kit.mjs'
export * from './kit.mjs'
const { say, shot, hit, vis, has, sleep, check, L, T } = K
export const ALLD = { start: null, until: null, allday: true }
export const FOUR = ['hex', 'outlaw', 'tally', 'ranger'], FIVE = [...FOUR, 'saber']
/* Tally's sign-in, by Saber on Admin → Users */
export async function giveTally(s) {
  await K.as(s, 'saber'); await K.go(s, 'admin')
  if (s.phone) await hit(s, s.page.locator('.adm-cat:has-text("Users")').first(), 600)
  await s.page.locator('#accFind').fill('Tally'); await sleep(300)
  await hit(s, s.page.locator('#page-admin .acc-row .acc-tap:has-text("Tally")').first(), 600)
  await vis(s, '#accGiveName').first().fill('tally'); await hit(s, '#accGive', 900)
  const ok = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row')].some(r => /Tally/.test(r.innerText) && !/no sign-in/.test(r.innerText)))
  say('   Tally has a sign-in:', ok); if (!ok) throw new Error('no sign-in for Tally')
}
export const full = (s, t = 'Range duty') => s.page.evaluate(t => window.INPUTS.filter(r => r.title === t).map(r => ({ type: r.type, who: (r.people || []).map(e => window.PEOPLE[e.p]?.cs || e.p), date: r.date, end: r.endDate ?? r.end ?? null, s: r.start ?? r.s ?? r.str ?? null, e: r.e ?? null, all: r.allday ?? null, oil: r.oil || null, info: !!r.info, cx: !!r.cx, acc: r.acc })), t)
/* the OIL question, answered: yes | no | all | none | {on:[iso]} where some days are ticked (each day's state is read and set) */
export async function answer(s, ans, name) {
  const q = L.nb(await vis(s, T('oilconf')).first().innerText()); say('   OIL ASKED:', q); await shot(s, name || 'oil-asked')
  if (typeof ans === 'string') await hit(s, T('oil-' + ans), 250)
  else {
    await hit(s, T('oil-some'), 400)
    const days = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="oilcal-day-"], [data-testid="oilconf"] [data-iso]')].filter(e => e.getClientRects().length && !e.disabled).map(e => [e.dataset.iso || e.dataset.testid.slice(-10), e.getAttribute('aria-pressed') || e.getAttribute('aria-selected') || e.className]))
    say('   days offered:', days)
    for (const [iso, st] of days) { const on = st === 'true' || /\b(on|sel|picked)\b/.test(st); if (on !== ans.on.includes(iso)) await hit(s, s.page.locator(`[data-testid="oilconf"] [data-iso="${iso}"], [data-testid="oilcal-day-${iso}"]`).filter({ visible: true }).first(), 350) }
    say('   ' + await vis(s, T('oil-count')).first().innerText()); await shot(s, 'some-days')
  }
  await hit(s, T('oilconf-save'), 900); return q
}
/* open the input, change it, Save once, answer what is asked as said; hands back what was asked (null: nothing) */
export async function save(s, name, fn, ans, t = 'Range duty') {
  await L.openRow(s, t); await fn(); await sleep(250); await shot(s, name + '-before-save')
  await L.notes(s); await hit(s, '#inpEditSave', 700)
  let q = null
  if (await has(s, T('oilconf'))) q = await answer(s, ans, name + '-asked')
  else { say('   nothing asked'); if (ans) say('   (an answer was planned: ' + JSON.stringify(ans) + ')') }
  const c = await L.card(s); if (c) { say('   CARD', c); await shot(s, name + '-card') }
  await sleep(300); await shot(s, name + '-saved')
  if (await has(s, '#inpEditPop')) { say('   WINDOW STILL OPEN', (await L.win(s)).slice(0, 300)) }
  say('   note:', await L.notes(s), 'saved:', await full(s, t)); return q
}
export const day = (s, a, b) => async () => { await L.pickDay(s, a); if (b) await L.pickDay(s, b) }
/* what one reader's bell holds: each line's name, day, words */
export async function lines(s, who, name) {
  await K.as(s, who); await hit(s, '#notifyBell', 700); await shot(s, 'bell-' + (name ? name + '-' : '') + who)
  const l = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].map(l => { const n = x => (x?.textContent || '').replace(/[\u00a0\s]+/g, ' ').trim(); return { un: l.classList.contains('unread'), t: n(l.querySelector('.bl-name')), day: n(l.querySelector('.bl-day')), w: [...l.querySelectorAll('.bl-what')].map(n).join(' // ') } }))
  if (!(await has(s, T('bell-list')))) throw new Error('the bell list is not open')
  say(`BELL ${name || ''} ${who}`); for (const x of l) say(`   | ${x.un ? 'UNREAD' : 'read'} | ${x.t} ${x.day} | ${x.w}`); if (!l.length) say('   | (empty)')
  await s.page.keyboard.press('Escape'); await sleep(200)
  return l
}
/* exp: { who: words | [words, words…] newest first | null (an empty bell) | fn(lines) }; keep: the count of lines, checked too */
export async function bells(s, id, exp) {
  const out = {}
  for (const [who, e] of Object.entries(exp)) {
    const l = out[who] = await lines(s, who, id)
    if (e === null) check(`${id} ${who} nothing`, l.length === 0, l.map(x => x.w))
    else if (typeof e === 'function') { const r = e(l); check(`${id} ${who}`, r === true, l.map(x => x.w)) }
    else { const w = [].concat(e); check(`${id} ${who}`, w.every((x, i) => l[i]?.w === x) && l[0].un, 'read: ' + JSON.stringify(l.slice(0, w.length).map(x => x.w)), 'expected: ' + JSON.stringify(w)) }
  }
  return out
}
/* what was saved: the page loaded afresh, the last reader's bell read again */
export async function again(s, id, who, was) {
  await K.reload(s); if (s.who !== who) await K.as(s, who)
  const l = await lines(s, who, id + '-reloaded'); check(`${id} ${who} after a reload`, JSON.stringify(l.map(x => x.w)) === JSON.stringify(was.map(x => x.w)), l.map(x => x.w))
}
/* OIL Earn on a day's board: persons tapped, or the day's switch */
export async function earn(s, di, { tap = [], blank = false, t = 'Range duty' }) {
  await K.as(s, 'saber'); await K.board(s, di); await K.oilEarn(s)
  for (const pid of tap) {
    await K.tapPuck(s, pid, t); const { iid } = await K.rec(s, t)
    say('   puck', pid, await s.page.locator(`#schedBoard .oilpk[data-oilp="${pid}"][data-oilitem="i:${iid}"]`).first().getAttribute('class'))
  }
  if (blank) { const l = s.page.locator('#schedBoard .daysw').first(); await l.scrollIntoViewIfNeeded(); await sleep(250); await hit(s, l, 700); await shot(s, 'no-oil-earned'); say('   the switch is on:', await s.page.locator(`#schedBoard input[data-oilblank="${di}"]`).first().isChecked()) }
  say('   decisions', await s.page.evaluate(d => window.DAYS[d].oild || null, di))
  await K.oilEarn(s); await K.done(s)
}
export async function scenario(name, size, fn) {
  L.setLog(name); const s = await K.world(size, name)
  try { await fn(s) } catch (e) { check(name + ' stopped', false, String(e.stack || e).slice(0, 600)); await shot(s, 'ERR').catch(() => {}) }
  await K.end()
}
