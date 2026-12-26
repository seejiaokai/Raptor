// d-ops v1 (chat 226, walker D) - the page's own controls pressed for set-ups: add, archive, delete (moved out of d-s4).
import { hit, vis, sleep, say, rowTap, archTap, waitNote } from './d-lib.mjs'
export async function selLabel(s, sel, re) { const v = await s.page.evaluate(({ sel, src }) => [...document.querySelector(sel).options].find(o => new RegExp(src, 'i').test(o.textContent))?.value, { sel, src: re.source }); if (v == null) { say('  selLabel: none', sel, re); return false } await vis(s, sel).first().selectOption(v); await sleep(200); return true }
export const vals = (s, ids) => s.page.evaluate(ids => Object.fromEntries(ids.map(i => { const e = document.getElementById(i); return [i, e ? (e.tagName === 'BUTTON' ? e.textContent.replace(/\s+/g, ' ').trim() : e.value) + (e.disabled ? '|off' : '') : null] })), ids)
export const ADDIDS = ['accAddCs', 'accAddIni', 'accAddSeat', 'accAddCat', 'accAddName', 'accAddRole', 'accAddPostIn', 'accAdd']
export async function addPerson(s, { cs, ini, seat, cat = null, name = '', role = null }) {
  if (!(await vis(s, '#accAddBlock').count())) await hit(s, '#accAddOpen', 500)
  await vis(s, '#accAddCs').first().fill(cs); await vis(s, '#accAddIni').first().fill(ini)
  await selLabel(s, '#accAddSeat', seat)
  if (cat) await vis(s, '#accAddCat').first().selectOption(cat).catch(async () => { const c = await s.page.evaluate(() => [...document.querySelector('#accAddCat').options].map(o => o.value).filter(Boolean)); if (c.length) await vis(s, '#accAddCat').first().selectOption(c[0]) })
  else if (!(await s.page.locator('#accAddCat').isDisabled())) { const c = await s.page.evaluate(() => [...document.querySelector('#accAddCat').options].map(o => o.value).filter(Boolean)); if (c.length) await vis(s, '#accAddCat').first().selectOption(c[0]) }
  if (name) { await vis(s, '#accAddName').first().fill(name); await sleep(200); if (role) await selLabel(s, '#accAddRole', role) }
  await hit(s, '#accAdd', 200)
  const n = await waitNote(s); await sleep(500)
  say('  added', cs, 'note', n)
  return n
}
export async function delWhole(s, cs, where = 'p') {
  await rowTap(s, cs, where)
  await hit(s, '#accEdDel', 300); const armed = await vis(s, '#accEdDel').first().textContent()
  await hit(s, '#accEdDel', 200); const n = await waitNote(s); await sleep(500)
  say('  deleted', cs, 'armed', armed, 'note', n); return { armed, note: n }
}
export async function archWhole(s, cs) { await rowTap(s, cs, 'p'); await hit(s, '#accEdArchive', 300); if (await vis(s, '#dlgOk').count()) await hit(s, '#dlgOk', 300); const n = await waitNote(s); await sleep(500); return n }
export async function delArchived(s, cs) { if (!(await vis(s, '#accArchList').count())) await archTap(s); await rowTap(s, cs, 'a'); await hit(s, '#accArDel', 300); const armed = await vis(s, '#accArDel').first().textContent(); await hit(s, '#accArDel', 200); const n = await waitNote(s); await sleep(500); return { armed, note: n } }
