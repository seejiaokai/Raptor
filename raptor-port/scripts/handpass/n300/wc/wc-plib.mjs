import * as P from '../kr-p-lib.mjs'
export const { say, sleep, tapAt } = P
export { P }
export async function ptap(s, text, { exact = true, name = null, ms = 700, scope = 'button' } = {}) {
  const ok = await s.page.evaluate(([text, exact, scope]) => {
    document.querySelectorAll('[data-wc]').forEach(e => e.removeAttribute('data-wc'))
    const b = [...document.querySelectorAll(scope)].find(b => { const r = b.getBoundingClientRect(); const t = b.textContent.replace(/\s+/g, ' ').trim(); return r.width > 1 && r.height > 1 && (exact ? t === text : t.includes(text)) })
    if (!b) return false; b.setAttribute('data-wc', '1'); return true
  }, [text, exact, scope])
  if (!ok) { say('  ptap: none', text); return null }
  return tapAt(s, '[data-wc="1"]', name, ms)
}
export const pstate = s => s.page.evaluate(() => ({
  unit: document.querySelector('#sqnMenuBtn')?.textContent.replace(/\s+/g, ' ').trim() || document.querySelector('#drawerSqnBtn')?.textContent.replace(/\s+/g, ' ').trim(), page: window.CURPAGE,
  toast: (document.getElementById('toastEl')?.textContent || '').trim(),
  focus: document.activeElement?.tagName + '#' + (document.activeElement?.id || '') + '.' + String(document.activeElement?.className || '').slice(0, 30),
  win: [...document.querySelectorAll('#inpEditRmk')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.value),
  wins: [...document.querySelectorAll('.floatwin')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.dataset.testid || b.className) + ':' + b.textContent.replace(/\s+/g, ' ').slice(0, 50)),
  vp: [innerWidth, innerHeight]
}))
export const pbell = s => s.page.evaluate(() => {
  const l = document.querySelector('.bell-list'); const open = !!l && l.getBoundingClientRect().width > 1
  const rows = open ? [...l.querySelectorAll('.bl-scroll > *')].map(r => r.className + ' | ' + r.textContent.replace(/\s+/g, ' ').trim().slice(0, 90)) : []
  return { open, bellCls: document.getElementById('notifyBell')?.className, rows }
})
export async function pline(s, txt, name = null, ms = 1500) {
  const ok = await s.page.evaluate(txt => {
    document.querySelectorAll('[data-wc]').forEach(e => e.removeAttribute('data-wc'))
    const rows = [...document.querySelectorAll('.bell-list .bl-scroll *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && e.textContent.includes(txt) })
    if (!rows.length) return false
    rows.sort((a, b) => a.textContent.length - b.textContent.length); rows[0].setAttribute('data-wc', 'line'); return rows[0].tagName + '.' + rows[0].className
  }, txt)
  if (!ok) { say('  pline: none', txt); return null }
  say('  line element', ok)
  return tapAt(s, '[data-wc="line"]', name, ms)
}
export async function psignOut(s) {
  await P.openBurger(s)
  const ok = await ptap(s, 'Logout', { ms: 900 }) || await ptap(s, 'Sign out', { ms: 900 })
  await s.page.waitForSelector('#luser:visible', { timeout: 15000 }); s.who = null; await sleep(500)
}
export async function popenInputsList(s, name = null) {
  await P.go(s, 'inputs'); await sleep(700)
  await ptap(s, 'List', { ms: 700 })
}
export const lsHas = (s, word) => s.page.evaluate(w => { const hit = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if ((localStorage.getItem(k) || '').includes(w)) hit.push(k) } return hit }, word)
