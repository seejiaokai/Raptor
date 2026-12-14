// f-post v1 - walker F: the Leave War's one-day Post out, COPIED from the cards kit
// docs/mock/2026-12-03-msq-s2-u6-cards2/k-lib.mjs (postOut, pickDate; untouched) onto f-lib. A Leave War cell is not
// pinned, so its press brings it into view first (the kit's way); the chip is left as it opens unless `outcome` differs.
import * as L from './f-lib.mjs'
const { say, sleep } = L
const TT = id => `[data-testid="${id}"]`
async function press(s, t, ms = 600) {
  const l = typeof t === 'string' ? L.vis(s, t).first() : t
  await l.scrollIntoViewIfNeeded().catch(() => {})
  const b = await l.boundingBox()
  if (!b) throw new Error('press: nothing to press ' + t)
  await s.page.mouse.click(b.x + b.width / 2, b.y + b.height / 2)
  await sleep(ms)
}
export async function pickDate(s, boxSel, iso) {
  await press(s, boxSel, 600)
  for (let i = 0; i < 14; i++) {
    const d = L.vis(s, `.dcal-card [data-iso="${iso}"]`)
    if (await d.count()) { await press(s, d.first(), 600); return true }
    const nx = L.vis(s, '.dcal-card .dcal-nav[aria-label="Next month"]')
    if (!(await nx.count())) break
    await press(s, nx.first(), 350)
  }
  say('  pickDate: no day', iso); return false
}
export async function postOut(s, cs, outcome, iso, todayIso) {
  const P = s.page
  await L.go(s, 'leavewar'); await sleep(1500)
  if (await L.vis(s, TT('lw-tab-grid')).count()) await press(s, TT('lw-tab-grid'), 800)
  const pid = await P.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, cs)
  if (!pid) return { ok: false, why: 'no person ' + cs }
  const cell = TT(`cell-${pid}-${todayIso}`)
  for (let i = 0; i < 3 && !(await L.vis(s, cell).count()); i++) await press(s, TT('month-DEC'), 1200)
  if (!(await L.vis(s, cell).count())) return { ok: false, why: 'no cell' }
  await press(s, cell, 800)
  await press(s, TT('bid-more'), 500)
  await press(s, TT('bid-postout'), 700)
  const lit0 = await P.evaluate(() => [...document.querySelectorAll('[data-testid^="po-"][aria-pressed="true"]')].map(e => e.dataset.testid))
  for (const o of ['overseas', 'sans', 'delete']) {
    const chip = L.vis(s, TT('po-' + o)).first()
    if (!(await chip.count())) continue
    const on = (await chip.getAttribute('aria-pressed')) === 'true'
    if (on !== (o === outcome)) await press(s, chip, 400)
  }
  const d0 = await P.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  if (d0 !== iso) await pickDate(s, TT('po-date'), iso)
  const d1 = await P.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  const line = (await P.locator(TT('po-line')).first().innerText().catch(() => '')).replace(/\s+/g, ' ')
  await press(s, TT('po-confirm'), 900)
  const note = await L.noteNow(s)
  if (await L.vis(s, TT('bid-cancel')).count()) { await P.keyboard.press('Escape'); await sleep(400) }
  const r = { cs, pid, outcome, lit0, d0, d1, ok: d1 === iso, line, note }
  say('  posted', JSON.stringify(r))
  return r
}
export const sgToday = () => { const sg = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' })); return `${sg.getFullYear()}-${String(sg.getMonth() + 1).padStart(2, '0')}-${String(sg.getDate()).padStart(2, '0')}` }
