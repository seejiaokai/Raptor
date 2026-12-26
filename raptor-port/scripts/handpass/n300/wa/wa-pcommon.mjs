import * as P from '../kr-p-lib.mjs'
export const { say, sleep, tapAt, vis } = P
export const markText = (s, txt, nth = 0, tag = 'wt') => s.page.evaluate(([txt, nth, tag]) => {
  document.querySelectorAll('[data-' + tag + ']').forEach(e => e.removeAttribute('data-' + tag))
  const all = [...document.body.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.x > 400 || r.y > 874 || r.x + r.width < 0) return false; const t = e.textContent.replace(/\s+/g, ' ').trim(); if (t !== txt) return false; return ![...e.children].some(c => c.textContent.replace(/\s+/g, ' ').trim() === txt && c.getBoundingClientRect().width > 1) })
  const e = all[nth]; if (!e) return 0
  e.setAttribute('data-' + tag, '1'); return all.length
}, [txt, nth, tag])
export async function tapText(s, txt, name = null, nth = 0, ms = 600) {
  const n = await markText(s, txt, nth, 'wt')
  if (!n) { say('  tapText: none', txt); return null }
  return tapAt(s, '[data-wt="1"]', name, ms)
}
export const state = s => s.page.evaluate(() => ({ unit: document.querySelector('#sqnMenuBtn')?.textContent.replace(/\s+/g, ' ').trim() || document.querySelector('#drawerSqnBtn')?.textContent.replace(/\s+/g, ' ').trim(), page: window.CURPAGE, focus: document.activeElement ? document.activeElement.tagName + '#' + (document.activeElement.id || '') + '.' + String(document.activeElement.className || '').slice(0, 30) : null, drawer: !!([...document.querySelectorAll('#drawerNav')].find(e => e.getBoundingClientRect().width > 1)), kb: !!(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName)), inputs: [...document.querySelectorAll('input,textarea')].filter(b => b.getBoundingClientRect().width > 1 && b.type !== 'hidden').map(b => (b.id || b.className.toString().slice(0, 20)) + '=' + b.value).slice(0, 10) }))
export const toastVis = s => s.page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return ''; const c = getComputedStyle(t); const r = t.getBoundingClientRect(); return (c.opacity === '0' || c.display === 'none' || c.visibility === 'hidden' || r.width < 2) ? '' : t.textContent.trim() })
export async function closeDrawer(s) { for (let i = 0; i < 3 && await vis(s, '#drawerNav').count(); i++) { await s.page.touchscreen.tap(395, 700); await sleep(600) } }
export const pickNoClose = async (s, num) => { await P.openBurger(s); if (await vis(s, '#drawerSqnBtn').count() && !(await vis(s, '#drawerSqnList').count())) await tapAt(s, '#drawerSqnBtn', null, 500); const ok = await s.page.evaluate(num => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === String(num)); if (!r) return false; r.setAttribute('data-pwalk', 'pick'); return true }, num); return ok }
