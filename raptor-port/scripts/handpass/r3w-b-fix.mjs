/* walker B — the fixtures, made through the app's own controls (the bug-check order §7.7), and the openers of the
   input window. People: the man = Hex (rocky, member account hex); the filer = Ranger (bane, member us); the outsider =
   Outlaw (casper, member outlaw); the admin = Saber (stiff, ad); a second man for an input of several = Ace (dj). */
import { sleep, closeAll, waitToast, clearToast } from './r3w-b-lib.mjs'

export const DAY = '2026-11-30'          // a Monday, tomorrow on the real clock
export const MAN = 'rocky', FILER = 'bane', OUT = 'casper', ADMIN = 'stiff', ACE = 'dj'
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']

export async function toInputsCal(page) {
  await page.evaluate(() => window.go('inputs'))
  await page.waitForFunction(() => window.CURPAGE === 'inputs')
  await page.waitForTimeout(400)
  if (!(await page.locator('#inpCal').isVisible().catch(() => false))) { await page.locator('#inCalBtn').click(); await page.waitForTimeout(400) }
}
/* every person's inputs — the member's calendar opens on his own */
export async function allPeople(page) {
  const sel = page.locator('#inFPerson')
  if (!(await sel.isVisible().catch(() => false))) { const fb = page.locator('#inFiltersBtn'); if (await fb.count() && await fb.isVisible()) { await fb.click(); await page.waitForTimeout(300) } }
  if (await sel.count()) { await sel.selectOption('all').catch(() => {}); await page.waitForTimeout(350) }
  return sel.count() ? sel.inputValue().catch(() => '?') : 'no filter'
}
export async function toMonth(page, iso) {
  const [y, m] = iso.split('-').map(Number)
  for (let i = 0; i < 30; i++) {
    const txt = (await page.evaluate(() => { const c = document.querySelector('#inpCal'); const h = [...document.querySelectorAll('h1,h2,.ic-mon,[class*="mon"]')].find(e => /\b20\d\d\b/.test(e.textContent || '') && e.offsetWidth > 0 && /[A-Za-z]/.test(e.textContent || '')); return h ? h.textContent : '' })).trim().toLowerCase()
    const mm = txt.match(/([a-z]+)\s+(20\d\d)/); if (!mm) throw new Error('no month heading: ' + txt)
    const d = y * 12 + (m - 1) - (+mm[2] * 12 + MONTHS.findIndex(x => x.startsWith(mm[1])))
    if (!d) return txt
    await page.locator(d > 0 ? '#icNext' : '#icPrev').click(); await page.waitForTimeout(450)
  }
}
export async function openDay(page, iso = DAY) {
  await closeAll(page)
  if (!(await page.locator('#inpCal').isVisible().catch(() => false))) { await page.locator('#inCalBtn').click(); await page.waitForTimeout(450) }
  await toMonth(page, iso)
  await page.locator(`#inpCal [data-icday="${iso}"]`).click({ position: { x: 8, y: 8 } })
  await page.waitForSelector('[data-testid="win-inputsday"]', { state: 'visible' })
  await page.waitForTimeout(350)
}
/* the input's record by what it is, read from the app's own list (a read, never a write) */
export async function rec(page, pred) {
  return page.evaluate(src => { const f = new Function('r', 'return (' + src + ')(r)'); const r = (window.INPUTS || []).find(x => f(x)); return r ? JSON.parse(JSON.stringify(r)) : null }, pred.toString())
}
export async function iids(page) { return page.evaluate(() => (window.INPUTS || []).map(r => String(r.iid))) }

/* file one input through + Input on the opened day — kind, who (one id, or several), times; answers an OIL sheet with No */
export async function file(page, { type, who, start = '09:00', end = '12:00', title = '' }) {
  const before = await iids(page)
  await openDay(page)
  await page.locator('#icPopAdd').click()
  await page.waitForSelector('[data-testid="win-inputedit"]', { state: 'visible' }); await page.waitForTimeout(300)
  await page.selectOption('#inpEditType', type); await page.waitForTimeout(300)
  const ids = Array.isArray(who) ? who : [who]
  await page.selectOption('#inpEditPerson', ids[0]); await page.waitForTimeout(250)
  if (ids.length > 1) {
    await page.locator('[data-testid="pp-several"]').click(); await page.waitForTimeout(250)
    for (const id of ids.slice(1)) { await page.locator(`[data-pp="${id}"]`).first().click(); await page.waitForTimeout(150) }
  }
  if (title && await page.locator('#inpEditOwnTitle').isVisible().catch(() => false)) await page.fill('#inpEditOwnTitle', title)
  const ad = page.locator('#inpEditAllday')
  if (await ad.count() && await ad.isVisible().catch(() => false) && await ad.isChecked()) { await ad.uncheck(); await page.waitForTimeout(150) }
  if (!(await page.locator('#inpEditStart').isVisible().catch(() => false))) { const c = page.locator('[data-testid="win-inputedit"] button', { hasText: /^Custom$/ }); if (await c.count()) { await c.click(); await page.waitForTimeout(200) } }
  await page.fill('#inpEditStart', start); await page.fill('#inpEditEnd', end)
  await clearToast(page)
  await page.locator('#inpEditSave').click(); await page.waitForTimeout(500)
  const oil = page.locator('[data-testid="oilconf"]')
  if (await oil.isVisible().catch(() => false)) { await page.locator('[data-testid="oil-no"]').click(); await page.locator('[data-testid="oilconf-save"]').click(); await page.waitForTimeout(400) }
  const said = await waitToast(page, 800)
  const after = await iids(page)
  const made = after.filter(x => !before.includes(x))
  const win = await page.locator('[data-testid="win-inputedit"]').isVisible().catch(() => false)
  if (win) { const why = await page.evaluate(() => document.querySelector('[data-testid="win-inputedit"]')?.innerText.replace(/\s+/g, ' ').slice(0, 300)); await closeAll(page); throw new Error(`file ${type} for ${ids} did not land; window still open: ${why}; toast: ${said}`) }
  if (made.length !== 1) throw new Error(`file ${type} for ${ids}: ${made.length} new records; toast: ${said}`)
  await closeAll(page)
  return made[0]
}

/* ---- the openers: each returns { foot, save, del, opened } read off the drawn window ---- */
export async function readWin(page) {
  const w = page.locator('[data-testid="win-inputedit"]')
  await w.waitFor({ state: 'visible', timeout: 4000 })
  await page.waitForTimeout(250)
  return page.evaluate(() => {
    const w = document.querySelector('[data-testid="win-inputedit"]')
    const shown = e => !!e && e.offsetWidth > 0 && e.offsetHeight > 0 && getComputedStyle(e).visibility !== 'hidden'
    const ro = w.querySelector('[data-testid="inped-ro"]')
    return { foot: shown(ro) ? ro.textContent.replace(/\s+/g, ' ').trim() : '', save: shown(w.querySelector('#inpEditSave')), del: shown(w.querySelector('#inpEditDel')),
      title: (w.querySelector('.airpop-title, .fw-title, h2, h3')?.textContent || '').trim().slice(0, 60), close: (w.querySelector('#inpEditCancel')?.textContent || '').trim() }
  })
}
/* the month bar: the calendar's own chip of that input on that day */
export function bar(page, iid, iso = DAY) { return page.locator(`#inpCal [data-icday="${iso}"] [data-iid="${iid}"], #inpCal [data-iid="${iid}"]`).first() }
export async function openFromBar(page, iid) {
  await closeAll(page)
  if (!(await page.locator('#inpCal').isVisible().catch(() => false))) { await page.locator('#inCalBtn').click(); await page.waitForTimeout(450) }
  await toMonth(page, DAY)
  const b = bar(page, iid)
  await b.click()
  return readWin(page)
}
export async function openFromDay(page, iid) {
  await openDay(page)
  await page.locator(`[data-testid="win-inputsday"] [data-popiid="${iid}"] [data-testid="idy-open"], [data-testid="idy-row-${iid}"] [data-testid="idy-open"]`).first().click()
  return readWin(page)
}
export async function toList(page) {
  await closeAll(page)
  await page.locator('#inListBtn').click(); await page.waitForTimeout(500)
}
export function listRow(page, iid) { return page.locator(`[data-iid="${iid}"]:visible`).first() }
export async function openFromList(page, iid) {
  await toList(page)
  const r = listRow(page, iid)
  await r.scrollIntoViewIfNeeded()
  const open = r.locator('[data-testid$="-open"], .icard-open').first()
  if (await open.count() && await open.isVisible().catch(() => false)) await open.click(); else await r.click()
  return readWin(page)
}

/* the members' switch, by the Inputs page's gear (an admin) — returns the box as reopened */
export async function setSwitch(page, on) {
  await closeAll(page)
  await toInputsCal(page)
  const gear = page.locator('#inGear')
  await gear.click(); await page.waitForSelector('[data-testid="iset-memberfile"]', { state: 'visible' })
  const cb = page.locator('[data-testid="iset-memberfile"]')
  if ((await cb.isChecked()) !== on) await cb.click()
  await page.locator('[data-testid="iset-save"]').click(); await page.waitForTimeout(700)
  await gear.click(); await page.waitForSelector('[data-testid="iset-memberfile"]', { state: 'visible' })
  const st = await page.locator('[data-testid="iset-memberfile"]').isChecked()
  await page.locator('[data-testid="iset-cancel"]').click(); await page.waitForTimeout(300)
  return st
}

/* the Delete key on a line of the opened day: focus its open-target, press, read the toast */
export async function dayKey(page, iid, key = 'Delete') {
  const line = page.locator(`[data-testid="win-inputsday"] [data-popiid="${iid}"] [data-testid="idy-open"]`).first()
  await line.focus()
  await clearToast(page)
  await page.keyboard.press(key)
  const said = await waitToast(page, 1500)
  const ask = await page.locator('[data-testid="idy-ask"]').isVisible().catch(() => false)
  return { said, ask }
}
export { sleep }
