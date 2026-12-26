// g3-world v1 — world builders by real presses (every door is the app's own control)
import * as G from './g3-lib2.mjs'
export * from './g3-lib2.mjs'
const { sleep, say, press, T } = G
export const BS = '.bidsheet'
/* goes to the war, month of iso */
export async function lw(s, iso) {
  await G.goTo(s, 'leavewar'); await sleep(1800)
  const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][Number(iso.slice(5, 7)) - 1]
  await press(s, T('month-' + MON), null, 900)
}
export const sheetOpen = s => G.shown(s, BS + ' ' + '[data-testid="bid-LL"], ' + BS + ' [data-testid="decide-approve"]')
export const sheetText = s => s.page.evaluate(() => { const w = document.querySelector('.bidsheet'); return w ? w.textContent.replace(/\s+/g, ' ').trim() : null })
export async function closeSheet(s) {
  if (await G.shown(s, T('bid-cancel'))) { await press(s, T('bid-cancel'), null, 600); return }
  const b = await G.boxByText(s, '.bidsheet', '✕', 'button')
  if (b) await press(s, b, null, 600)
}
/* member (or admin) places a leave: tap the cell, optional portion / remark, press the leave button */
export async function bid(s, pid, iso, { code = 'LL', portion = null, remark = null, tagName = null } = {}) {
  await G.tapCell(s, pid, iso, tagName ? tagName + '-tap' : null)
  if (!(await G.shown(s, T('bid-' + code)))) { say('  bid: no leave button', code, iso, (await sheetText(s) || 'no sheet').slice(0, 160)); return false }
  if (portion) await press(s, T('portion-' + portion), null, 400)
  if (remark != null) { await s.page.locator(T('bid-remarks')).fill(remark); await s.page.locator(T('bid-remarks')).blur(); await sleep(300) }
  await press(s, T('bid-' + code), tagName, 1200)
  if (await G.shown(s, T('bid-' + code))) { say('  bid: sheet still up — pressing again'); await press(s, T('bid-' + code), null, 1200) }
  await closeSheet(s)
  return true
}
export const refuseCount = s => s.page.evaluate(() => [...document.querySelectorAll('.bidsheet button')].filter(e => e.getBoundingClientRect().width > 1 && /^\W*Refuse$/.test(e.textContent.trim())).length)
export const refuseBox = (s, i) => s.page.evaluate(i => { const e = [...document.querySelectorAll('.bidsheet button')].filter(e => e.getBoundingClientRect().width > 1 && /^\W*Refuse$/.test(e.textContent.trim()))[i]; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } }, i)
/* admin refuses the entry on a day (the tap opens the window or the day's list) */
export async function refuse(s, pid, iso, { tagName = null } = {}) {
  await G.tapCell(s, pid, iso, tagName ? tagName + '-tap' : null)
  let n = await refuseCount(s)
  if (!n) { say('  refuse: no Refuse on first tap, one retry', iso, (await sheetText(s) || 'no sheet').slice(0, 80)); await closeSheet(s); await s.page.keyboard.press('Escape'); await sleep(500); await G.tapCell(s, pid, iso, null); n = await refuseCount(s) }
  if (!n) { say('  refuse: no Refuse button', iso, (await sheetText(s) || 'no sheet').slice(0, 200)); await closeSheet(s); return false }
  /* one press on each entry's own Refuse (a second press on a lit one would send it back to waiting) */
  /* a pressed Refuse reads "Refused" afterwards, so the first still-"Refuse" box is pressed until none is left */
  for (let i = 0; i < n + 1; i++) {
    const b = await refuseBox(s, 0)
    if (!b) break
    await press(s, b, i === n - 1 ? tagName : null, 900)
  }
  await closeSheet(s)
  return true
}
/* world F: Ranger's refused LL on Tue 10 Feb with the remark Wedding, through the app: R bids, S refuses; ends signed OUT */
export async function worldF(s, days = ['2026-02-10'], { remark = 'Wedding', portion = null } = {}) {
  await G.signIn(s, 'us'); await lw(s, days[0])
  const pid = await G.gridPid(s, 'Ranger')
  for (const d of days) await bid(s, pid, d, { remark, portion })
  await G.signOut(s)
  await G.signIn(s, 'ad'); await lw(s, days[0])
  for (const d of days) await refuse(s, pid, d)
  await G.signOut(s)
  return pid
}
/* world from a list: bids = [{ iso, portion, remark, refuse (default true) }]; R bids all, S refuses those marked; ends signed OUT */
export async function worldList(s, bids) {
  await G.signIn(s, 'us'); await lw(s, bids[0].iso)
  const pid = await G.gridPid(s, 'Ranger')
  for (const b of bids) { const MON = Number(b.iso.slice(5, 7)); if (b.iso.slice(0, 7) !== s.curMon) { await lw(s, b.iso); s.curMon = b.iso.slice(0, 7) } await bid(s, pid, b.iso, { portion: b.portion, remark: b.remark ?? 'W' + b.iso.slice(8), tagName: b.tag }) }
  await G.signOut(s)
  await G.signIn(s, 'ad'); await lw(s, bids[0].iso); s.curMon = bids[0].iso.slice(0, 7)
  const done = new Set()
  for (const b of bids) { if (b.refuse === false || done.has(b.iso)) continue; done.add(b.iso); if (b.iso.slice(0, 7) !== s.curMon) { await lw(s, b.iso); s.curMon = b.iso.slice(0, 7) } await refuse(s, pid, b.iso, { tagName: b.rtag, which: b.portion }) }
  await G.signOut(s)
  return pid
}
/* Inputs page: open a new input on a day (month stepped from January by the month arrows), fill and save */
export async function inputsMonth(s, iso) {
  await G.goTo(s, 'inputs'); await sleep(1400)
  const want = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][Number(iso.slice(5, 7)) - 1] + ' ' + iso.slice(0, 4)
  for (let i = 0; i < 14; i++) {
    const t = await G.pageText(s, '[data-testid="ic-mon"]')
    if (t === want || t === want.slice(0, 3) + ' ' + want.slice(-4)) return true
    await press(s, '#icNext', null, 600)
  }
  say('  inputsMonth: never reached', want); return false
}
/* fileInput over the Inputs window. spec: { person (id), type, start, end?, portion: 'All day'|'AM'|'PM'|'Custom', hours:[a,b], remark, name } */
export async function fileLeave(s, spec) {
  const { person, type = 'OL', start, end = start, portion = 'All day', hours = null, remark = null, name = null } = spec
  await inputsMonth(s, start)
  await press(s, `[data-icday="${start}"]`, null, 600)
  await press(s, '#icPopAdd', null, 800)
  if (!(await G.shown(s, '#inpEditSave'))) { say('  fileLeave: no window'); return { ok: false } }
  if (person && (await G.shown(s, '#inpEditPerson'))) await G.selectIn(s, '#inpEditPerson', person)
  await G.selectIn(s, '#inpEditType', type)
  if (portion !== 'All day') await G.pressText(s, '.floatwin.inpedwin', portion, null, 500)
  if (portion === 'Custom' && hours) { await s.page.locator('#inpEditStart').fill(hours[0]); await s.page.locator('#inpEditEnd').fill(hours[1]); await sleep(200) }
  if (end !== start) await press(s, T('inpEdCal-day-' + end), null, 400)
  if (remark != null) await s.page.locator('#inpEditRmk').fill(remark)
  const m = await G.notesMark(s)
  await press(s, '#inpEditSave', name, 1000)
  const notes = await G.notesSince(s, m)
  let docAsk = null
  const nb = await G.boxByText(s, 'body', 'No document', 'button')
  if (nb) { docAsk = 'No document prompt answered'; await press(s, nb, name ? name + '-nodoc' : null, 1000) }
  const still = await G.shown(s, '#inpEditSave')
  if (still) { const w = await s.page.evaluate(() => (document.querySelector('.floatwin.inpedwin')?.textContent || '').replace(/\s+/g, ' ').slice(0, 300)); say('  fileLeave: window still up', w) }
  if (await G.shown(s, '.floatwin.inpedwin .win-x')) await press(s, '.floatwin.inpedwin .win-x', null, 400)
  if (await G.shown(s, T('win-inputsday-x'))) await press(s, T('win-inputsday-x'), null, 400)
  return { ok: !still, notes, docAsk }
}
/* the bell of the person signed in: opens it (pictured), returns each line's words, unread flag and age; closes it */
export async function bellLines(s, name = null) {
  const ok = await G.bellOpen(s, name)
  if (!ok) { await G.bellClose(s); return { opened: false, lit: await G.bellLit(s), lines: [] } }
  const b = await G.bellRead(s)
  if (name) await G.shot(s, name + '-list', '[data-testid="bell-list"]')
  const lines = b ? b.lines.map(l => `${l.unread ? '*' : ''}${l.words} (${l.ago})`) : []
  await G.bellClose(s)
  return { opened: true, lit: await G.bellLit(s), empty: b?.empty, lines }
}
/* sign out whatever is open, then in as u */
export async function swap(s, u) { await closeSheet(s); await s.page.keyboard.press('Escape'); await sleep(300); await G.signOut(s); await G.signIn(s, u) }
/* a cell's words plus the state classes of the boxes inside it (refused is told by class, never by words) */
export const cellInfo = (s, pid, iso) => s.page.evaluate(sel => { const c = document.querySelector(sel); if (!c) return null; const boxes = [...c.querySelectorAll('*')].filter(e => e.children.length === 0 && e.textContent.trim()).map(e => { let p = e; const cls = []; while (p && p !== c.parentElement) { cls.push(String(p.className || '').replace(/\s+/g, '.')); p = p.parentElement; if (p === c) { cls.push(String(c.className).replace(/\s+/g, '.')); break } } return e.textContent.trim() + '{' + cls.join('<') + '}' }); return boxes.join(' | ') + ' // ' + (c.title || c.getAttribute('aria-label') || '') }, `[data-testid="cell-${pid}-${iso}"]`)
/* grid reads for a person on days */
export async function cells(s, pid, days) { const o = {}; for (const d of days) o[d] = await G.cellText(s, pid, d); return o }
