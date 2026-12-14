import * as K from '../kr-p-lib.mjs'
const { say, sleep, tapAt, vis } = K
export { K, say, sleep, tapAt, vis }
export const state = s => s.page.evaluate(() => ({
  unit: (document.querySelector('#sqnMenuBtn') || document.querySelector('#drawerSqnBtn'))?.textContent.replace(/\s+/g, ' ').trim(),
  page: window.CURPAGE,
  toast: (document.getElementById('toastEl')?.textContent || '').trim().slice(0, 200),
  focus: document.activeElement?.tagName + '#' + (document.activeElement?.id || '') + '.' + String(document.activeElement?.className || '').slice(0, 30),
  win: !!document.querySelector('#inpEditRmk') && document.querySelector('#inpEditRmk').getBoundingClientRect().width > 1,
  rmk: document.querySelector('#inpEditRmk')?.value ?? null,
  drawer: !!document.querySelector('#drawerNav') && document.querySelector('#drawerNav').getBoundingClientRect().width > 1,
  blocked: [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && /Blocked:/.test(e.textContent) && e.getBoundingClientRect().width > 1).map(e => e.textContent.trim().slice(0, 140)),
}))
export const stored = (s, t) => s.page.evaluate(t => { let n = 0; for (let i = 0; i < localStorage.length; i++) { const v = localStorage.getItem(localStorage.key(i)) || ''; if (v.includes(t)) n += v.split(t).length - 1 } return n }, t)
// tap a visible button by text
export async function tapText(s, re, name = null, ms = 600, scope = 'button') {
  const ok = await s.page.evaluate(([re, scope]) => { const R = new RegExp(re); const b = [...document.querySelectorAll(scope)].find(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.height > 1 && R.test(b.textContent.replace(/\s+/g, ' ').trim()) }); document.querySelectorAll('[data-wdp]').forEach(x => x.removeAttribute('data-wdp')); if (!b) return false; b.setAttribute('data-wdp', '1'); return true }, [re, scope])
  if (!ok) { say('  tapText: none', re); return false }
  await K.bringAndTap(s, '[data-wdp="1"]', name, ms)
  return true
}
export async function signOut(s) {
  await K.openBurger(s)
  await tapAt(s, '#drawerLogout', null, 900)
  await s.page.waitForSelector('#luser:visible', { timeout: 10000 }).catch(() => say('  signOut: no login'))
  s.who = null
}
export async function openList(s) {
  await K.go(s, 'inputs'); await sleep(700)
  await tapText(s, '^List$', null, 800)
}
export async function newInput(s, words, name = null) {
  await K.bringAndTap(s, '#inNew', name, 900)
  if (words) { await tapAt(s, '#inpEditRmk', null, 300); await s.page.keyboard.type(words, { delay: 15 }) }
}
export async function fileInput(s, words, day = '15') {
  await newInput(s, words)
  await tapText(s, '^' + day + '$', null, 300)
  await K.bringAndTap(s, '#inpEditSave', null, 900)
  await tapText(s, '^No document$', null, 1200)
  return state(s)
}
