// m-536 v5 (chat 536, 23 Dec 26) - the second walk's own looks on his PC: the exact looks the cloud cannot judge (fit and
// wrapping of the window's OIL lines, the OIL question, the holiday's list, the Undo's notes), at his desktop's scale and his
// iPhone's size. The host's own short look (D4342); every start is made by presses. Run by booked places, on a reserved port:
//   WALK_PORT=<port> WALK_BROWSERS=2 node --import ./scripts/pc-browser.mjs scripts/handpass/m486/host/m-536.mjs
import * as L from './m-more.mjs'
import { finishWalk } from '../../walk-late.mjs'
const { say, J, shot, sleep, hit, vis, go } = L
const MON = Date.parse('2026-07-13T09:00:00+08:00')
const WANT = (process.env.LANES || 'oil,undo').split(','), SIZES = (process.env.SIZES || 'd,p').split(',')
let bad = 0
const lane = async (name, phone, state, fn) => {
  const s = await L.open({ phone, state, clock: MON }); s.phone = phone
  try { await fn(s) } catch (e) { bad++; say('ERROR', name, e.message.split('\n')[0]); await shot(s, name + '-error').catch(() => {}) }
  say(name, 'errs', J(s.errs)); await L.done(s)
}
const tid = t => `[data-testid="${t}"]`
/* the words in front, whatever draws them: the window, the OIL question, the list, a passing note */
const words = (s, sel) => s.page.evaluate(sel => {
  const e = [...document.querySelectorAll(sel)].find(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 })
  return e ? e.innerText.replace(/\s+/g, ' ').trim() : null
}, sel)
/* ANYTHING CUT OR OUT OF PLACE inside a box: text wider than what holds it, a control past the box's or the screen's side */
const misfit = (s, sel) => s.page.evaluate(sel => {
  const drawn = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== 'hidden' }
  const w = [...document.querySelectorAll(sel)].find(drawn); if (!w) return 'not drawn: ' + sel
  const b = w.getBoundingClientRect(), out = [], name = e => `${e.tagName.toLowerCase()}.${String(e.className).slice(0, 30)} "${(e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 50)}"`
  if (b.left < -0.5 || b.right > innerWidth + 0.5) out.push(`the box ${Math.round(b.left)}..${Math.round(b.right)} of ${innerWidth}`)
  for (const e of [w, ...w.querySelectorAll('*')]) {
    if (!drawn(e) || e.closest('svg')) continue
    const cs = getComputedStyle(e), r = e.getBoundingClientRect()
    if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0 && ['hidden', 'clip', 'auto', 'scroll'].includes(cs.overflowX) && !['INPUT', 'SELECT', 'TEXTAREA'].includes(e.tagName)) out.push(`cut ${e.scrollWidth}>${e.clientWidth} ${name(e)}`)
    if (r.right > b.right + 1 || r.left < b.left - 1) out.push(`outside ${name(e)}`)
  }
  return out.slice(0, 12)
}, sel)
const WINDOW = '.floatwin.inpedwin'
const look = async (s, name, sel) => { await shot(s, name); say(name, '|', await words(s, sel)); say(name, 'misfit', J(await misfit(s, sel))) }
/* THE NOTE, caught as it shows: its words, its box, a picture */
const note = async (s, name) => {
  const n = await L.waitNote(s, 2500); await sleep(250); await shot(s, name)
  say(name, 'note', J(n), J(await misfit(s, '#toastEl'))); return n
}
const person = async (s, label) => {
  const v = await s.page.evaluate(l => [...document.querySelectorAll('#inpEditPerson option')].find(o => o.textContent.trim().startsWith(l))?.value, label)
  await s.page.selectOption('#inpEditPerson', v); await sleep(250); return v
}
/* A NEW INPUT from its day on the Inputs calendar */
async function file(s, { who, type, start, end, remark }) {
  await go(s, 'inputs'); await sleep(500)
  if (!(await vis(s, `[data-icday="${start}"]`).count())) await hit(s, '#inCalBtn', 700)
  /* on the day's number: its middle may be another man's bar */
  const d = vis(s, `[data-icday="${start}"]`).first(); await d.scrollIntoViewIfNeeded(); await d.click({ position: { x: 10, y: 10 } }); await sleep(700); await hit(s, '#icPopAdd', 800)
  await person(s, who); await s.page.selectOption('#inpEditType', type); await sleep(250)
  if (end) await hit(s, tid('inpEdCal-day-' + end), 400)
  if (remark) await s.page.fill('#inpEditRmk', remark)
}
const save = (s, ms = 1000) => hit(s, '#inpEditSave', ms)
/* every window up shut by its own cross, the one in front first (their order on the page is not their order on screen) */
async function shutAll(s) {
  for (let i = 0; i < 6; i++) {
    const n = await s.page.evaluate(() => [...document.querySelectorAll('.floatwin .win-x')].findIndex(e => { const r = e.getBoundingClientRect(); return r.width > 1 && e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) }))
    if (n < 0) return
    await hit(s, s.page.locator('.floatwin .win-x').nth(n), 500)
  }
}
/* THE LIST'S ROW OF A MAN'S INPUT, opened */
async function openRow(s, cs, type) {
  await shutAll(s); await go(s, 'inputs'); await sleep(400); if (await vis(s, '#inListBtn').count()) await hit(s, '#inListBtn', 700)
  const r = s.page.locator('#inBody tr[data-iid], #inList [data-iid]').filter({ hasText: cs }).filter({ hasText: type }).filter({ visible: true }).first()
  await r.scrollIntoViewIfNeeded(); await hit(s, r.locator(tid('in-open') + ', ' + tid('inl-open')).first(), 800)
}
async function lower(s) {
  const b = await vis(s, '.floatwin.inpedwin .win-ttl').first().boundingBox(); if (!b || b.y > 300) return
  const x = b.x + 40, y = b.y + b.height / 2; await s.page.mouse.move(x, y); await s.page.mouse.down()
  for (let i = 1; i <= 10; i++) await s.page.mouse.move(x, y + i * 45); await s.page.mouse.up(); await sleep(400)
}
const undo = async s => { if (s.phone) await lower(s); for (const u of ['#undoBtn', '#dkUndo', '[data-act="undo"]']) if (await vis(s, u).count()) { await hit(s, u, 50); return u } return null }

for (const z of SIZES) {
  const phone = z === 'p'
  if (WANT.includes('oil')) await lane('oil-' + z, phone, undefined, async s => {
    await L.signIn(s, 'saber'); say('today', await words(s, '#clock, .clock'))
    await file(s, { who: 'Hex', type: 'Duty', start: L.ISO.fri, end: L.ISO.sat }); await look(s, z + '1-new', WINDOW); await save(s)
    await look(s, z + '2-question-one-day', tid('oilconf'))
    await hit(s, tid('oil-yes'), 300); await hit(s, tid('oilconf-save'), 1000)
    await shutAll(s); await L.holiday(s, L.ISO.fri, 'Founders Day'); await sleep(600)
    await look(s, z + '3-list-by-itself', L.LIST); await L.oilPress(s, 'later'); await shot(s, z + '3b-after-later')
    await openRow(s, 'Hex', 'Duty'); await look(s, z + '4-window-mixed', WINDOW)
    const a = vis(s, tid('oil-answer')).first(); await a.scrollIntoViewIfNeeded(); await shot(s, z + '4b-window-oil-lines'); await hit(s, a, 700)
    await look(s, z + '5-answer-friday-only', tid('oilconf'))
    await hit(s, tid('oilconf-cancel'), 500); const c = vis(s, tid('oil-revise')).first(); await c.scrollIntoViewIfNeeded(); await hit(s, c, 700)
    await look(s, z + '6-change-every-day', tid('oilconf')); await hit(s, tid('oil-some'), 500); await look(s, z + '6b-some-days', tid('oilconf'))
    await hit(s, tid('oilconf-cancel'), 500)
  })
  if (WANT.includes('undo')) await lane('undo-' + z, phone, undefined, async s => {
    await L.signIn(s, 'saber')
    await file(s, { who: 'Hex', type: 'Duty', start: L.ISO.wed, remark: 'back by 1630' }); await save(s)
    await openRow(s, 'Hex', 'Duty'); await s.page.fill('#inpEditRmk', 'back by 1800'); await save(s)
    await openRow(s, 'Hex', 'Duty'); await s.page.fill('#inpEditRmk', 'late'); await shot(s, z + '7-typed')
    say('undo by', await undo(s)); await note(s, z + '8-undo-remark'); await sleep(500); await look(s, z + '8b-window-after', WINDOW)
    if (await vis(s, WINDOW + ' .win-x').count()) await hit(s, vis(s, WINDOW + ' .win-x').first(), 600)
    if (await vis(s, tid('inped-escask-go')).count()) await hit(s, tid('inped-escask-go'), 600)
    /* handed to another man, then Undo with four parts typed over: the longest note */
    await openRow(s, 'Hex', 'Duty'); await person(s, 'Cinder'); await s.page.selectOption('#inpEditType', 'Training'); await s.page.fill('#inpEditRmk', 'handed over'); await save(s)
    await openRow(s, 'Cinder', 'Training'); await person(s, 'Ace'); await s.page.selectOption('#inpEditType', 'Meeting'); await s.page.fill('#inpEditRmk', 'my words')
    await shot(s, z + '9-typed-three'); say('undo by', await undo(s)); await note(s, z + '10-undo-person'); await sleep(500); await look(s, z + '10b-window-after', WINDOW)
  })
}
await L.closeAll(); await finishWalk(bad ? 1 : 0)
