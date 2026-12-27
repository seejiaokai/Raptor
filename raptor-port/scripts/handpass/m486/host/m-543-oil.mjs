// m-543-oil v1 (chat 543, 23 Dec 26) - pictures for question 5: the List's OIL button as it is, and with a new label
// drawn on the real screen (the words of the chips are changed in the page, nothing else). Presses only, before that.
//   SIZES=d,p WALK_PORT=auto WALK_BROWSERS=1 node --import ./scripts/pc-browser.mjs scripts/handpass/m486/host/m-543-oil.mjs
import * as L from './m-more.mjs'
import { finishWalk } from '../../walk-late.mjs'
const { say, J, shot, sleep, hit, vis, go } = L
const MON = Date.parse('2026-07-13T09:00:00+08:00')
const SIZES = (process.env.SIZES || 'd,p').split(','), WANT = (process.env.LANES || 'label,note').split(',')
let bad = 0
const person = async (s, label) => {
  const v = await s.page.evaluate(l => [...document.querySelectorAll('#inpEditPerson option')].find(o => o.textContent.trim().startsWith(l))?.value, label)
  await s.page.selectOption('#inpEditPerson', v); await sleep(250)
}
/* the ✕ that is on top each time: the windows stack, and the last in the page is not always the one in front */
const shut = async (s, xs = '.floatwin .win-x') => {
  for (let i = 0; i < 8; i++) {
    const n = await s.page.evaluate(q => [...document.querySelectorAll(q)].findIndex(e => { const r = e.getBoundingClientRect(); return r.width > 1 && e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) }), xs)
    if (n < 0) return
    await hit(s, s.page.locator(xs).nth(n), 500)
  }
}
async function file(s, { who, day, remark, answer }) {
  await shut(s)
  await go(s, 'inputs'); await sleep(500); if (!(await vis(s, '[data-icday]').count())) await hit(s, '#inCalBtn', 700)
  const d = vis(s, `[data-icday="${day}"]`).first(); await d.scrollIntoViewIfNeeded(); await d.click({ position: { x: 10, y: 10 } }); await sleep(700); await hit(s, '#icPopAdd', 800)
  await person(s, who); await s.page.selectOption('#inpEditType', 'Duty'); await sleep(250); await s.page.fill('#inpEditRmk', remark)
  await hit(s, '#inpEditSave', 900)
  if (answer) { await hit(s, `[data-testid="oil-${answer}"]`, 300); await hit(s, '[data-testid="oilconf-save"]', 900) }
}
/* the chips' words; `rows` finds the answered row whose answer was No by its remark */
const relabel = (s, w) => s.page.evaluate(w => {
  for (const b of document.querySelectorAll('.roil, .icard .oiltag')) {
    const row = b.closest('tr, [data-iid]'), no = /range recce/.test(row?.textContent || '')
    const ask = b.classList.contains('ask') || b.classList.contains('oiltag')
    b.textContent = ask ? w.ask : no ? w.no : w.yes
    b.style.color = !ask && no ? 'var(--ink-2)' : ''
    if (b.classList.contains('roil')) { b.style.minWidth = w.min; b.style.textAlign = 'center' }
  }
}, w)
const LOOKS = { today: null, A: { ask: '+OIL?', yes: '+OIL', no: 'No OIL', min: '58px' }, B: { ask: 'Earns OIL?', yes: 'Earns OIL', no: 'No OIL', min: '78px' } }
if (WANT.includes('label')) for (const z of SIZES) {
  const phone = z === 'p'
  const s = await L.open({ phone, clock: MON }); s.phone = phone
  try {
    await L.signIn(s, 'saber')
    await file(s, { who: 'Drifter', day: L.ISO.sat, remark: 'gate watch', answer: 'yes' })
    await file(s, { who: 'Cinder', day: L.ISO.sat, remark: 'range recce', answer: 'no' })
    await file(s, { who: 'Hex', day: L.ISO.fri, remark: 'store check' })
    await shut(s); await L.holiday(s, L.ISO.fri, 'Unit holiday'); await shot(s, z + '-oil-0-after-holiday')
    await shut(s)
    if (await vis(s, '[data-testid="odl-later"]').count()) await L.oilPress(s, 'later')
    await go(s, 'inputs'); await sleep(500); if (await vis(s, '#inListBtn').count()) await hit(s, '#inListBtn', 900)
    say(z, 'chips', J(await s.page.evaluate(() => [...document.querySelectorAll('.roil, .icard .oiltag')].map(b => [b.textContent, b.closest('tr, [data-iid]').textContent.replace(/\s+/g, ' ').slice(0, 90)]))))
    const at = vis(s, '#inBody tr, .icard').filter({ hasText: 'gate watch' }).first(); await at.scrollIntoViewIfNeeded(); await sleep(400)
    for (const [k, w] of Object.entries(LOOKS)) {
      if (w) await relabel(s, w)
      await sleep(200); await shot(s, `${z}-oil-${k}`)
      say(z, k, J(await s.page.evaluate(() => [...document.querySelectorAll('#inBody tr, .icard')].filter(e => /gate watch|range recce|store check|post-detachment/.test(e.textContent)).map(e => {
        const r = e.getBoundingClientRect(), c = e.querySelector('.roil, .oiltag')?.getBoundingClientRect()
        return [e.textContent.replace(/\s+/g, ' ').slice(0, 60), [r.x, r.y, r.width, r.height].map(Math.round), c && [c.x, c.y, c.width, c.height].map(Math.round)]
      }))))
    }
  } catch (e) { bad++; say('ERROR', z, e.message.split('\n')[0]); await shot(s, z + '-oil-error').catch(() => {}) }
  say(z, 'errs', J(s.errs)); await L.done(s)
}
/* where a note stands on a phone while a window is open: today, and drawn (the box moved in the page, nothing else) */
if (WANT.includes('note')) {
  const s = await L.open({ phone: true, clock: MON }); s.phone = true
  const undo = async () => { for (const u of ['#undoBtn', '[data-act="undo"]']) if (await vis(s, u).count()) { await hit(s, u, 50); return } }
  const move = under => s.page.evaluate(q => {
    const t = document.getElementById('toastEl'), e = [...document.querySelectorAll(q)].filter(x => x.getBoundingClientRect().width > 1).pop(), r = e.getBoundingClientRect()
    t.style.top = Math.round(r.bottom + 8) + 'px'; return [q, Math.round(r.top), Math.round(r.bottom), t.textContent]
  }, under)
  try {
    await L.signIn(s, 'saber')
    await file(s, { who: 'Hex', day: L.ISO.wed, remark: 'gate watch' }); await shut(s)
    if (await vis(s, '#inListBtn').count()) await hit(s, '#inListBtn', 900)
    const open = async () => { const r = vis(s, '.icard').filter({ hasText: 'gate watch' }).first(); await r.scrollIntoViewIfNeeded(); await hit(s, r.locator('[data-testid="inl-open"], .icard-open').first(), 900) }
    await open(); await hit(s, vis(s, '[data-testid="inpEdCal-day-2026-07-16"]').first(), 400); await hit(s, '#inpEditSave', 1000)
    await open(); await hit(s, vis(s, '[data-testid="inpEdCal-day-2026-07-22"]').first(), 400)
    const b = await vis(s, '.floatwin.inpedwin .win-ttl').first().boundingBox(), x = b.x + 40, y = b.y + b.height / 2
    await s.page.mouse.move(x, y); await s.page.mouse.down(); for (let i = 1; i <= 10; i++) await s.page.mouse.move(x, y + i * 24); await s.page.mouse.up(); await sleep(400)
    await undo(); say('note', await L.waitNote(s)); await sleep(250); await shot(s, 'p-note-input-today')
    say('moved', J(await move('.topbar, #topbar, header'))); await shot(s, 'p-note-input-drawn')
    await sleep(5000); await shut(s)
    await L.holiday(s, '2026-07-29', 'Unit holiday')
    await shut(s, '.floatwin:not(.dayswin) .win-x')
    await undo(); say('note', await L.waitNote(s)); await sleep(250); await shot(s, 'p-note-cal-today')
    say('moved', J(await move('.dayswin .win-bar, .dayswin .win-hd, .dayswin .win-head'))); await shot(s, 'p-note-cal-drawn')
  } catch (e) { bad++; say('ERROR note', e.message.split('\n')[0]); await shot(s, 'p-note-error').catch(() => {}) }
  say('note errs', J(s.errs)); await L.done(s)
}
await L.closeAll(); await finishWalk(bad ? 1 : 0)
