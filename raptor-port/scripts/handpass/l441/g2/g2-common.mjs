// g2-common v1 (chat 441 walker G2): reads shared by the G2 scripts
import { vis, sleep, say, J, curPage, badge, barSq, openBurger, closeBurger, openPicker, offered, shot, hit } from './g2-lib.mjs'
export { say, J }
/* the pages a person is offered: the top bar (desktop) or the menu (phone) */
export async function pagesOf(s) {
  if (s.phone) await openBurger(s)
  const r = await s.page.evaluate(() => [...document.querySelectorAll('#topnav a[data-page], #drawerNav a[data-page]')].filter(a => a.getBoundingClientRect().width > 1).map(a => a.dataset.page))
  if (s.phone) await closeBurger(s)
  return r
}
/* a fingerprint of everything saved in this browser: key -> length:hash; a diff names the keys that changed */
export const fp = s => s.page.evaluate(() => {
  const h = str => { let x = 5381; for (let i = 0; i < str.length; i++) x = ((x << 5) + x + str.charCodeAt(i)) | 0; return x }
  const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); const v = localStorage.getItem(k) || ''; o[k] = v.length + ':' + h(v) } return o
})
export const fpDiff = (a, b) => { const out = []; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (a[k] !== b[k]) out.push(k + (a[k] === undefined ? ' (new)' : b[k] === undefined ? ' (gone)' : '')); return out }
export const toast = s => s.page.evaluate(() => { const t = document.getElementById('toastEl'); return t ? t.textContent.replace(/\s+/g, ' ').trim() : '' })
/* every visible text of the page that looks like a refusal/note line */
export const state0 = async s => ({ page: await curPage(s), badge: await badge(s), bar: await barSq(s), pages: await pagesOf(s) })
export async function reload(s) { await s.page.reload(); await s.page.waitForSelector('#luser, #vWeek .day, #page-admin, #page-viewsched', { state: 'attached', timeout: 30000 }).catch(() => {}); await sleep(1200) }
/* a reload signs the person out in this web build (nothing is kept but the saved records): sign in again as who */
export async function reloadIn(s, who) { await reload(s); await signIn(s, who) }
import { signIn } from './g2-lib.mjs'
