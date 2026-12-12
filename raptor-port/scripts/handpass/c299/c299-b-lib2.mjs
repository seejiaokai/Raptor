// c299-b-lib2 v1 (Walker B) — helpers on top of the host's library; the host's file is imported, never edited
export * from './c299-b-world.mjs'
import * as L from './c299-b-world.mjs'
const { sleep, say, press } = L
/* a member files a one-day input on Inputs through the form (his own person is fixed in the box); returns the note(s) */
export async function closeWins(s) { for (let i = 0; i < 4; i++) { if (!(await L.shown(s, '.floatwin .win-x'))) break; await press(s, '.floatwin .win-x', null, 400) } }
export async function memberInput(s, iso, typeIdx = 'Training', name = null) {
  await L.go(s, 'inputs')
  if (!(await L.shown(s, `[data-icday="${iso}"]`))) { say('  memberInput: day not on screen', iso); return null }
  await press(s, `[data-icday="${iso}"]`, null, 600)
  await press(s, '#icPopAdd', null, 700)
  await s.page.locator('#inpEditType').selectOption(typeof typeIdx === 'string' ? { label: typeIdx } : { index: typeIdx }).catch(() => say('  memberInput: no type box'))
  const m = await L.notesMark(s)
  await press(s, '#inpEditSave', name, 900)
  const n = await L.notesSince(s, m)
  await closeWins(s)
  return n
}
/* both members file one input each (Ranger -> a 142 line, Osprey -> a 149 line); ends signed out */
export async function makeLines(s, { days = ['2026-12-08', '2026-12-09'] } = {}) {
  if (s.who) await L.signOut(s)
  await L.signIn(s, 'us'); const a = await memberInput(s, days[0]); say('  Ranger filed', JSON.stringify(a)); await L.signOut(s)
  await L.signIn(s, 'us9'); const b = await memberInput(s, days[1]); say('  Osprey filed', JSON.stringify(b)); await L.signOut(s)
}
/* lines from the real doors: Saber (signed in) gives Kestrel Plan of 142 and Hunter Plan of 150 -> bell lines of 142/149/150 */
export async function accountLines(s) {
  const a = await L.setAccess(s, 'Kestrel', 142, 'plan'); say('  Kestrel plan 142', JSON.stringify(a))
  const b = await L.setAccess(s, 'Hunter', 150, 'plan'); say('  Hunter plan 150', JSON.stringify(b))
}
/* the preview: every number box's words and PAINTED letters, the Show buttons' letters/fill */
export const pvRead = s => s.page.evaluate(() => {
  const pv = document.querySelector('.dsp-preview'); if (!pv) return null
  const lines = [...pv.querySelectorAll('.bl-line')].map(b => ({ w: [...b.querySelectorAll('.bl-name,.bl-what')].map(e => e.textContent.trim()).join(' / ').slice(0, 70),
    num: (e => e ? [e.textContent.trim(), getComputedStyle(e).color] : null)(b.querySelector('.bl-col .bl-sqn')),
    after: (e => e ? [e.textContent.trim(), getComputedStyle(e).color] : null)(b.querySelector('.bl-name + .bl-sqn')),
    dot: (e => e ? getComputedStyle(e).backgroundColor : null)(b.querySelector('.bl-dot')), un: b.classList.contains('unread') }))
  const show = [...pv.querySelectorAll('[data-testid="bell-show"] button, .bl-show button')].map(b => [b.textContent.trim(), b.getAttribute('aria-pressed'), getComputedStyle(b).color])
  return { lines, show, words: pv.textContent.replace(/\s+/g, ' ').trim().slice(0, 200) }
})
/* open a row, set hue (and light), Save, leave the row as Save leaves it */
export async function saveColour(s, num, hue, light = null, name = null) {
  const st0 = await L.dspState(s)
  if (st0.open !== String(num)) await L.dspOpen(s, num)
  await L.dspSet(s, 'hue', hue)
  if (light !== null) { const st = await L.dspState(s); const v = light === 'min' ? st.light.min : light === 'max' ? st.light.max : light; await L.dspSet(s, 'light', v) }
  await L.dspSave(s, name)
  return L.dspState(s)
}
export const rowColours = async s => Object.fromEntries((await L.dspRows(s)).map(r => [r.num, { text: r.boxText, sw: r.swatch, box: r.box }]))
/* what the bell paints per squadron, from lines and Show buttons */
export const bellColours = b => ({ lines: b ? b.lines.map(l => ({ w: l.words.slice(0, 50), num: l.num && [l.num.t, l.num.color], after: l.after && [l.after.t, l.after.color], dot: l.dot && l.dot.bg, un: l.unread })) : null,
  show: b ? b.show.map(x => [x.t, x.on, x.color]) : null })
