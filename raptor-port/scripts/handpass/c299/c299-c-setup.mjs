// c299-c-setup v1 (Walker C, 6 Dec 26) — shared helpers for Walker C's scripts; imports c299-lib unchanged.
import * as L from './c299-lib.mjs'
export { L }
const a = process.argv.slice(2)
export const SIZE = a.includes('--size') ? a[a.indexOf('--size') + 1] : 'd'
export const IS_P = SIZE === 'p'
export const DZ = a.includes('--dz') ? parseFloat(a[a.indexOf('--dz') + 1]) : null
export async function mk() {
  const p = await L.profile(IS_P ? { size: L.PHONE } : (DZ ? { dz: DZ } : {}))
  const s = await L.win(p)
  return { p, s }
}
/* the top bar's page names and the role badge, as drawn */
export const topbar = s => s.page.evaluate(() => ({
  names: [...document.querySelectorAll('#topnav a[data-page]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.trim()),
  drawerNames: [...document.querySelectorAll('#drawerNav a[data-page]')].map(e => e.textContent.trim()),
  badge: document.getElementById('roleBadge')?.textContent.trim() || null,
  badgeTag: document.getElementById('roleBadge')?.tagName || null,
  burger: !!(document.getElementById('burger') && document.getElementById('burger').getBoundingClientRect().width > 1),
  cur: window.CURPAGE ?? null,
  adminLink: !!document.querySelector('#topnav a[data-page="admin"], #drawerNav a[data-page="admin"]'),
}))
export const adminList = s => s.page.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 40)))
export const adminText = s => s.page.evaluate(() => { const e = document.getElementById('page-admin'); return e ? e.textContent.replace(/\s+/g, ' ').trim().slice(0, 300) : null })
/* Saber makes 150 (first admin Kestrel) and gives Hunter Plan of 149 (and optionally 150 as 'plan'|'view') */
export async function saberSetup(s, { n150 = true, hunter149 = true, hunter150 = null, n145 = false } = {}) {
  await L.as(s, 'ad')
  if (hunter149) { const r = await L.setAccess(s, 'Hunter', 149, 'plan'); L.say('  give Hunter plan 149:', r) }
  if (n150) { const r = await L.newSquadron(s, 150, 'Kestrel · 149'); L.say('  new 150:', r, await L.menuOrder(s)) }
  if (hunter150) { const r = await L.setAccess(s, 'Hunter', 150, hunter150); L.say('  Hunter 150', hunter150, r) }
  if (n145) { const r = await L.newSquadron(s, 145, 'Kestrel · 149'); L.say('  new 145:', r, await L.menuOrder(s)) }
}
export const rowsBrief = async s => (await L.dspRows(s)).map(r => `${r.num}${r.open ? '*' : ''}:${r.box}|${r.boxText}|sw ${r.swatch}`)
