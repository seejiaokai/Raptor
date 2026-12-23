// m-539 v1 (chat 539, 23 Dec 26) - the host's own short look at the two last changes of the multi-squadron faults job
// (docs/handpass/2026-12-20-msq-faults-486.md): (rej) an input a scheduler has rejected is not asked about OIL while it
// stays rejected (D4441), by the window's Save and by a drag, and is asked when a scheduler accepts it; (tab) whether a
// scheduler's move made in a second tab reaches a member's open window. Presses only. On a reserved port:
//   LANES=rej,tab SIZES=d,p WALK_PORT=<port> WALK_BROWSERS=2 node --import ./scripts/pc-browser.mjs scripts/handpass/m486/host/m-539.mjs
import * as L from './m-more.mjs'
import { finishWalk } from '../../walk-late.mjs'
const { say, J, shot, sleep, hit, vis, go } = L
const MON = Date.parse('2026-07-13T09:00:00+08:00')
const WANT = (process.env.LANES || 'rej,tab').split(','), SIZES = (process.env.SIZES || 'd,p').split(',')
let bad = 0
const tid = t => `[data-testid="${t}"]`
const WINDOW = '.floatwin.inpedwin'
const is = (name, got, want) => { const ok = J(got) === J(want); if (!ok) bad++; say(ok ? 'PASS' : 'FAIL', name, '| got', J(got), ok ? '' : '| want ' + J(want)) }
const up = (s, sel) => vis(s, sel).count().then(n => n > 0)
const lane = async (name, phone, fn) => {
  const s = await L.open({ phone, clock: MON }); s.phone = phone
  try { await fn(s) } catch (e) { bad++; say('ERROR', name, e.message.split('\n')[0]); await shot(s, name + '-error').catch(() => {}) }
  say(name, 'errs', J(s.errs)); if (s.errs.length) bad++; await L.done(s)
}
const person = async (s, label) => {
  const v = await s.page.evaluate(l => [...document.querySelectorAll('#inpEditPerson option')].find(o => o.textContent.trim().startsWith(l))?.value, label)
  await s.page.selectOption('#inpEditPerson', v); await sleep(250)
}
async function calendar(s) { await go(s, 'inputs'); await sleep(500); if (!(await vis(s, '[data-icday]').count())) await hit(s, '#inCalBtn', 700) }
async function file(s, { who, type, day, remark }) {
  await calendar(s)
  const d = vis(s, `[data-icday="${day}"]`).first(); await d.scrollIntoViewIfNeeded(); await d.click({ position: { x: 10, y: 10 } }); await sleep(700); await hit(s, '#icPopAdd', 800)
  if (who) await person(s, who)
  await s.page.selectOption('#inpEditType', type); await sleep(250); await s.page.fill('#inpEditRmk', remark)
  await hit(s, '#inpEditSave', 1000)
}
/* every window up shut by its own cross, the one in front first (m-536's) */
async function shutAll(s) {
  for (let i = 0; i < 6; i++) {
    const n = await s.page.evaluate(() => [...document.querySelectorAll('.floatwin .win-x')].findIndex(e => { const r = e.getBoundingClientRect(); return r.width > 1 && e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) }))
    if (n < 0) return
    await hit(s, s.page.locator('.floatwin .win-x').nth(n), 500)
  }
}
async function openRow(s, remark) {
  await shutAll(s)
  await go(s, 'inputs'); await sleep(400); if (await vis(s, '#inListBtn').count()) await hit(s, '#inListBtn', 700)
  const r = s.page.locator('#inBody tr[data-iid], #inList [data-iid]').filter({ hasText: remark }).filter({ visible: true }).first()
  await r.scrollIntoViewIfNeeded(); const iid = await r.getAttribute('data-iid')
  await hit(s, r.locator(tid('in-open') + ', ' + tid('inl-open')).first(), 800); return iid
}
const acc = (s, kind, iid) => `#eWeek button[data-acc="${kind}"][data-acck="${iid}"]`
/* a day's Personal Inputs on Edit Schedule, unfolded where the button wanted is not drawn */
async function card(s, kind, iid, di) {
  await shutAll(s)
  await go(s, 'editsched'); await sleep(800)
  const b = () => vis(s, acc(s, kind, iid)).first()
  if (!(await b().count())) { const t = s.page.locator(`#eWeek [data-pitog="${di}"]`).first(); await t.scrollIntoViewIfNeeded(); await hit(s, t, 700) }
  if (!(await b().count())) say('  no', kind, 'button; the day offers', J(await s.page.evaluate(d => [...document.querySelectorAll(`#eWeek button[data-acc][data-accd="${d}"]`)].map(e => e.dataset.acc + '|' + e.dataset.acck + '|' + e.textContent), di)))
  return b()
}
const goesLine = s => s.page.evaluate(() => document.querySelector('[data-testid="inpEdit-goes-line"]')?.textContent.trim() ?? null)

for (const z of SIZES) {
  const phone = z === 'p'
  if (WANT.includes('rej')) await lane('rej-' + z, phone, async s => {
    await L.signIn(s, 'saber')
    /* an Other on a working Wednesday, on the Ground Programme; then Reject on its day */
    await file(s, { who: 'Hex', type: 'Other', day: L.ISO.wed, remark: 'range visit' })
    const iid = await openRow(s, 'range visit'); say('goes before', await goesLine(s)); await hit(s, vis(s, WINDOW + ' .win-x').first(), 500)
    await hit(s, await card(s, 'x', iid, 2), 900); await shot(s, z + '1-rejected')
    /* the Wednesday is made a holiday: the list must not name him */
    await L.holiday(s, L.ISO.wed, 'Founders Day'); await sleep(600)
    say('the list after the holiday', J(await L.oil(s)))
    if (await up(s, L.LIST)) await L.oilPress(s, (await up(s, tid('odl-later'))) ? 'later' : 'close')
    /* the remark saved in its window: nothing asked */
    await openRow(s, 'range visit'); await s.page.fill('#inpEditRmk', 'range visit, back 1630'); await shot(s, z + '2-window-before-save')
    is(z + ' the window says rejected', /reject/i.test((await goesLine(s)) || ''), true)
    await hit(s, '#inpEditSave', 1000); await shot(s, z + '3-after-save')
    is(z + ' the remark saved, no OIL question', { asked: await up(s, tid('oilconf')), window: await up(s, WINDOW) }, { asked: false, window: false })
    await s.page.reload(); await sleep(1500); await L.signIn(s, 'saber'); await openRow(s, 'range visit, back 1630')
    is(z + ' after a reload: still rejected', /reject/i.test((await goesLine(s)) || ''), true)
    await hit(s, vis(s, WINDOW + ' .win-x').first(), 500)
    /* a drag of it onto Saturday, a mouse's own; WebKit takes none */
    if (!phone) {
      await shutAll(s); await calendar(s)
      const chip = vis(s, `[data-iid="${iid}"], [data-icid="${iid}"], [data-inp="${iid}"]`).first(), to = vis(s, `[data-icday="${L.ISO.sat}"]`).first()
      const c = await chip.boundingBox(), t = await to.boundingBox()
      if (!c || !t) { bad++; say('FAIL drag: not drawn', J({ chip: !!c, sat: !!t })) } else {
        await s.page.mouse.move(c.x + 12, c.y + c.height / 2); await s.page.mouse.down()
        for (let i = 1; i <= 12; i++) await s.page.mouse.move(c.x + 12 + (t.x + t.width / 2 - c.x - 12) * i / 12, c.y + c.height / 2 + (t.y + t.height / 2 - c.y - c.height / 2) * i / 12)
        await sleep(200); await s.page.mouse.up(); await sleep(700); await shot(s, z + '4-dragged-to-saturday')
        is(z + ' dragged onto Saturday, no OIL question', await up(s, tid('oilconf')), false)
      }
    }
    /* a scheduler accepts it: now the question comes, before it moves */
    await hit(s, await card(s, 'g', iid, phone ? 2 : 5), 1000); await shot(s, z + '5-accept-asks')
    is(z + ' Accept asks first', await up(s, tid('oilconf')), true)
    say('its words', await s.page.evaluate(() => document.querySelector('[data-testid="oilconf"]')?.innerText.replace(/\s+/g, ' ').trim() ?? null))
  })
  if (WANT.includes('tab')) await lane('tab-' + z, phone, async s => {
    /* the member's window open on his own Other, only "Goes to" picked, the cross pressed; a second tab signs in as a scheduler */
    await L.signIn(s, 'ranger'); await file(s, { type: 'Other', day: L.ISO.wed, remark: 'my visit' })
    const iid = await openRow(s, 'my visit'); await hit(s, vis(s, tid('inpEdit-goes-u')).first(), 300); await hit(s, vis(s, WINDOW + ' .win-x').first(), 600)
    is(z + ' the cross asks about his pick', await up(s, tid('inped-escask')), true); await shot(s, z + '6-lose-them')
    const page = await s.ctx.newPage(), b = { ...s, page, errs: s.errs }
    await page.goto(L.URL_); await sleep(1500)
    if (!(await page.locator('#luser:visible').count())) { say('RECORD the second tab opens signed in as the member; signing out there'); await L.signOut?.(b) }
    if (await page.locator('#luser:visible').count()) {
      await L.signIn(b, 'saber')
      const r = await card(b, 'x', iid, 2)
      if (await r.count()) { await hit(b, r, 900); say('rejected in the second tab') } else say('RECORD no Reject for it in the second tab')
    } else say('RECORD no sign-in card in the second tab')
    await s.page.bringToFront(); await sleep(1200); await shot(s, z + '7-after-the-second-tab')
    say('RECORD', z, 'the member tab now', J({ question: await up(s, tid('inped-escask')), goes: await goesLine(s), window: await up(s, WINDOW) }))
  })
}
await L.closeAll(); await finishWalk(bad ? 1 : 0)
