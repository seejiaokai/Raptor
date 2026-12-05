// c299-d-lib v1 (Walker D, 6 Dec 26) — Walker D's helpers over c299-lib (never edits it): the world's set-up doors, a compact bell
// snapshot, a day note typed on Edit Schedule, the phone flag. Run from raptor-port/.
export * from './c299-lib.mjs'
import * as L from './c299-lib.mjs'
export const PH = process.argv.includes('--phone')
export const SIZE = PH ? L.PHONE : L.DESK
export const sfx = PH ? '-p' : '-d'
/* the world every walk of mine starts from: Saber gives Hunter Plan of 149; optionally Kestrel Plan of 142 (his bell shows
   two squadrons) and 150 made by "+ New squadron" with Hunter as its first admin (Hunter gets Plan of 150 with a line) */
export async function mkWorld(s, { k142 = true, n150 = true } = {}) {
  await L.signIn(s, 'ad')
  const r = {}
  r.hunter149 = await L.setAccess(s, 'Hunter', 149, 'plan')
  if (k142) r.kestrel142 = await L.setAccess(s, 'Kestrel', 142, 'plan')
  if (n150) { r.new150 = await L.newSquadron(s, 150, 'Hunter · 142'); r.order = await L.menuOrder(s) }
  L.say('  world', JSON.stringify(r))
  await L.signOut(s)
  return r
}
/* open the bell, read it (compact), close it */
export async function bellSnap(s, name = null) {
  await L.bellOpen(s, name)
  const b = await L.bellRead(s)
  if (name) await L.shot(s, name + '-list', '[data-testid="bell-list"]')
  await L.bellClose(s)
  if (!b) return null
  return { show: b.show.map(x => [x.t, x.on ? 'on' : 'off', x.color]), lines: b.lines.map(l => ({ w: l.words.slice(0, 80), num: l.num && [l.num.t, l.num.color], after: l.after && [l.after.t, l.after.color], unread: l.unread, dot: l.dot && l.dot.bg })), empty: b.empty, more: b.more }
}
/* a day note typed on Edit Schedule (an ordinary, undoable change) — click the note, end, type, click away */
export async function remark(s, text, name = null) {
  await L.go(s, 'editsched')
  const sel = '.ah-note.txed'
  await L.press(s, sel, null, 300)
  await s.page.keyboard.press('Control+End')
  await s.page.keyboard.type(text, { delay: 30 })
  await s.page.mouse.click(5, 400); await L.sleep(800)
  if (name) await L.shot(s, name)
  return s.page.evaluate(() => document.querySelector('.ah-note.txed')?.textContent.slice(-30))
}
export const noteText = s => s.page.evaluate(() => document.querySelector('.ah-note.txed')?.textContent.slice(-30) ?? null)
/* the Show button of a number: its on/off and PAINTED colours (the list open) */
export const unreadCount = s => s.page.evaluate(() => document.querySelectorAll('[data-testid="bell-list"] .bl-line.unread').length)
export const bellBadge = s => s.page.evaluate(() => { const b = ['sbBell', 'notifyBell'].map(i => document.getElementById(i)).find(b => b && b.getBoundingClientRect().width > 0); return b ? { cls: b.className, text: b.textContent.replace(/\s+/g, ' ').trim(), aria: b.getAttribute('aria-label') || b.title } : null })
/* the preview with its words, boxes and unread dots */
export const dspPreviewFull = s => s.page.evaluate(() => {
  const pv = document.querySelector('.dsp-preview'); if (!pv) return null
  const r = pv.getBoundingClientRect()
  return { box: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }, lines: [...pv.querySelectorAll('.bl-line')].map(l => ({ w: l.textContent.replace(/\s+/g, ' ').trim().slice(0, 70), unread: l.classList.contains('unread'), num: l.querySelector('.bl-col .bl-sqn')?.textContent.trim() ?? null, numColor: l.querySelector('.bl-col .bl-sqn') ? getComputedStyle(l.querySelector('.bl-col .bl-sqn')).color : null })), dots: [...pv.querySelectorAll('.bl-dot')].filter(d => d.getBoundingClientRect().width > 1).length,
    show: [...pv.querySelectorAll('[data-testid="bell-show"] button, .bl-show button')].map(b => [b.textContent.trim(), getComputedStyle(b).color]), words: pv.textContent.replace(/\s+/g, ' ').trim().slice(0, 200) }
})
/* the rows' painted letters, trimmed for printing */
export const rowsShort = async s => (await L.dspRows(s)).map(r => [r.num, r.open ? 'open' : '', r.boxText, r.swatch])
