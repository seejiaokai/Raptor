// c299-d-4c v1 (Walker D, 6 Dec 26) — C39.8 on the phone: the member-view switch lives in the ☰ menu? --phone only. The band up first (?savefail).
import * as D from './c299-d-lib.mjs'
const L = D
L.lot('d4c' + D.sfx, 'v1')
const p = await L.profile({ size: D.SIZE })
const s0 = await L.win(p)
await D.mkWorld(s0, { k142: false, n150: false })
const s = await L.win(p, '?savefail')
await L.signIn(s, 'ad2'); await L.display(s)
await L.dspOpen(s, 149); await L.dspSet(s, 'hue', 200); await L.dspSave(s, 'c39c-01-save')
await L.press(s, '#burger', 'c39c-02-burger', 700)
const items = await s.page.evaluate(() => [...document.querySelectorAll('#drawer *, .drawer *')].filter(e => e.getBoundingClientRect().width > 1 && (e.tagName === 'BUTTON' || e.tagName === 'A' || /role|badge/i.test(e.id))).map(e => ({ id: e.id, t: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 40) })).slice(0, 20))
L.row('C39.8p the ☰ menu items', 'RECORD', { items }, ['c39c-02-burger.png'])
const id = await s.page.evaluate(() => { const e = [...document.querySelectorAll('#drawer *, .drawer *')].find(e => e.getBoundingClientRect().width > 1 && /member view|View only|Switch to/i.test(e.title + ' ' + e.textContent) && (e.tagName === 'BUTTON' || e.id)); if (!e) return null; e.setAttribute('data-d4c', '1'); return e.id || e.textContent.trim().slice(0, 30) })
if (!id) L.row('C39.8p member-view switch on the phone', 'NOT WALKED', { why: 'no member-view control in the ☰ menu' })
else {
  const m = await L.notesMark(s)
  await L.press(s, '[data-d4c="1"]', 'c39c-03-member-view', 900)
  L.row('C39.8p the member-view switch on the phone while "Not saved" is up', 'RECORD', { control: id, notes: await L.notesSince(s, m), where: await L.where(s), band: await L.band(s) }, ['c39c-03-member-view-0.png', 'c39c-03-member-view.png'])
}
await L.finish()
