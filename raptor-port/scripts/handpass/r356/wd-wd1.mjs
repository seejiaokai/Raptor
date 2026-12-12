// wd-wd1 v1 — WD1: an event's Move from searched Balances (cancelled, then confirmed), then away and back
import * as L from './rc-lib.mjs'
const { A, TT, sleep, say, press, shot, shown, row } = L
console.log('wd-wd1 v1')
const st = async s => ({ ...(await L.snap(s)), moveBanner: await shown(s, TT('event-move-banner')), tapDay: await s.page.evaluate(() => /Tap a day to move this event/i.test(document.body.innerText)), eventsSheet: await shown(s, TT('events-sheet')), eventSheet: await shown(s, TT('event-sheet')), banner: await s.page.evaluate(() => (document.querySelector('[data-testid="event-move-banner"] .mv-msg')?.textContent || null)) })
const evRow = (s, iso) => s.page.evaluate(iso => {
  const th = document.querySelector(`th[data-d="${iso}"], [data-d="${iso}"]`); if (!th) return null
  const lab = [...document.querySelectorAll('#page-leavewar *')].find(e => e.children.length === 0 && /^EVENT 1$/i.test(e.textContent.trim()) && e.getBoundingClientRect().width > 1)
  if (!lab) return { noLabel: true }
  const t = th.getBoundingClientRect(), l = lab.getBoundingClientRect()
  return { x: t.left, y: l.top, w: t.width, h: l.height, vw: innerWidth }
}, iso)
async function viaEvents(s, d, tag) {
  await press(s, TT('settings-open'), null, 700)
  await press(s, TT('settings-events'), null, 900)
}
async function makeEvent(s, d, name, day) {
  await press(s, TT('events-add'), null, 900)
  await A.typeIn(s, TT('event-text'), name); await sleep(300)
  await press(s, TT(`event-day-${day}`), null, 500)
  await press(s, TT('event-apply'), null, 1000)
}
for (const size of [{ ...A.DESK }, A.PHONE]) {
  const d = size.touch ? 'p' : 'd'
  A.lot(`wd1-${d}`, 'wd-wd1 v1'); const s = await L.newRun(size)
  await A.signIn(s, 'ad'); await L.toBal(s, `${d}-wd1-00`); await press(s, TT('bal-view-taken'), null, 600); await L.searchOpen(s); await A.typeIn(s, TT('bal-search'), 'Reaper'); await sleep(500)
  const b0 = await L.snap(s); await shot(s, `${d}-wd1-01-searched`)
  // ---- cancelled
  await viaEvents(s, d); await makeEvent(s, d, 'Walk event A', '2026-12-17')
  await shot(s, `${d}-wd1-02-event-made`)
  await press(s, '[data-testid="evline-0-2026-12-17"]', `${d}-wd1-03-event-open`, 900)
  await press(s, TT('event-move'), `${d}-wd1-04-move`, 1100)
  const m0 = await st(s)
  L.check(`${d}-WD1 Move: Grid up with "Tap a day to move this event", Balances down`, m0.tab === 'lw-tab-grid' && m0.gridShown === true && m0.tapDay && m0.balOnTop !== true, m0)
  await press(s, TT('event-move-cancel'), `${d}-wd1-05-cancelled`, 900)
  const c0 = await st(s)
  row(`${d}-WD1 Move cancelled: where he is`, 'RECORD', { before: b0, afterCancel: c0 })
  await L.goTo(s, 'help'); await sleep(500); await L.goTo(s, 'leavewar'); await sleep(1400); await shot(s, `${d}-wd1-06-cancel-away-back`)
  const c1 = await st(s)
  row(`${d}-WD1 Move cancelled, then away and back: the page`, 'RECORD', c1)
  // ---- confirmed
  await press(s, TT('lw-tab-balances'), null, 900)
  await press(s, TT('bal-view-taken'), null, 500); await L.searchOpen(s); await A.typeIn(s, TT('bal-search'), 'Reaper'); await sleep(400)
  await viaEvents(s, d)
  await press(s, '[data-testid="evline-0-2026-12-17"]', null, 900)
  await press(s, TT('event-move'), `${d}-wd1-07-move2`, 1100)
  let box = await evRow(s, '2026-12-21'); say('  evRow', JSON.stringify(box))
  if (box && box.x != null && box.x > 0 && box.x < box.vw) {
    if (s.phone) await s.page.touchscreen.tap(box.x + box.w / 2, box.y + box.h / 2); else await s.page.mouse.click(box.x + box.w / 2, box.y + box.h / 2)
    await sleep(700); await shot(s, `${d}-wd1-08-landing-preview`)
  } else { say('  day cell not on screen'); await shot(s, `${d}-wd1-08-nocell`) }
  const p0 = await st(s)
  if (p0.banner && /here\?/.test(p0.banner)) {
    await press(s, TT('event-move-confirm'), `${d}-wd1-09-confirmed`, 1000)
  }
  const p1 = await st(s)
  row(`${d}-WD1 Move confirmed: the tap landing`, 'RECORD', { preview: p0, afterConfirm: p1, evNote: await s.page.evaluate(() => (document.body.innerText.match(/Walk event A[^\n]*/) || [null])[0]) })
  await L.goTo(s, 'help'); await sleep(500); await L.goTo(s, 'leavewar'); await sleep(1400); await shot(s, `${d}-wd1-10-confirm-away-back`)
  const p2 = await st(s)
  row(`${d}-WD1 Move confirmed, then away and back: the page`, 'RECORD', p2)
  await press(s, TT('lw-tab-balances'), `${d}-wd1-11-balances-pressed`, 900)
  row(`${d}-WD1 Balances pressed after`, 'RECORD', await st(s))
}
await A.finish()
