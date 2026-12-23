// m-543-oil v1 (chat 543, 23 Dec 26) - pictures for question 5: the List's OIL button as it is, and with a new label
// drawn on the real screen (the words of the chips are changed in the page, nothing else). Presses only, before that.
//   SIZES=d,p WALK_PORT=auto WALK_BROWSERS=1 node --import ./scripts/pc-browser.mjs scripts/handpass/m486/host/m-543-oil.mjs
import * as L from './m-more.mjs'
import { finishWalk } from '../../walk-late.mjs'
const { say, J, shot, sleep, hit, vis, go } = L
const MON = Date.parse('2026-07-13T09:00:00+08:00')
const SIZES = (process.env.SIZES || 'd,p').split(',')
let bad = 0
const person = async (s, label) => {
  const v = await s.page.evaluate(l => [...document.querySelectorAll('#inpEditPerson option')].find(o => o.textContent.trim().startsWith(l))?.value, label)
  await s.page.selectOption('#inpEditPerson', v); await sleep(250)
}
/* the ✕ that is on top each time: the windows stack, and the last in the page is not always the one in front */
const shut = async s => {
  for (let i = 0; i < 8; i++) {
    const n = await s.page.evaluate(() => [...document.querySelectorAll('.floatwin .win-x')].findIndex(e => { const r = e.getBoundingClientRect(); return r.width > 1 && e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) }))
    if (n < 0) return
    await hit(s, s.page.locator('.floatwin .win-x').nth(n), 500)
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
    b.style.color = !ask && no ? 'var(--ink-3)' : ''; b.style.borderColor = !ask && no ? 'currentColor' : ''
  }
}, w)
const LOOKS = { today: null, A: { ask: '+OIL?', yes: '+OIL', no: 'No OIL' }, B: { ask: 'Earns OIL?', yes: 'Earns OIL', no: 'No OIL' } }
for (const z of SIZES) {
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
await L.closeAll(); await finishWalk(bad ? 1 : 0)
