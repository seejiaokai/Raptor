import * as K from '../kr-d-lib.mjs'
const { say, sleep, pressAt, vis } = K
export { K, say, sleep, pressAt, vis }
export const state = s => s.page.evaluate(() => ({
  unit: document.querySelector('#sqnMenuBtn')?.textContent.replace(/\s+/g, ' ').trim(),
  page: window.CURPAGE,
  toast: (document.getElementById('toastEl')?.textContent || '').trim().slice(0, 200),
  focus: document.activeElement?.tagName + '#' + (document.activeElement?.id || '') + '.' + String(document.activeElement?.className || '').slice(0, 30),
  win: !!document.querySelector('#inpEditRmk') && document.querySelector('#inpEditRmk').getBoundingClientRect().width > 1,
  rmk: document.querySelector('#inpEditRmk')?.value ?? null,
  blocked: [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && /Blocked:/.test(e.textContent) && e.getBoundingClientRect().width > 1).map(e => e.textContent.trim().slice(0, 140)),
  band: [...document.querySelectorAll('*')].filter(e => e.children.length < 4 && /Not saved/.test(e.textContent) && e.getBoundingClientRect().width > 1 && e.textContent.length < 80).map(e => e.textContent.trim()).slice(0, 2),
}))
export const topbar = s => s.page.evaluate(() => [...document.querySelectorAll('header button, #topbar button, #topnav button, button')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.top < 70 }).map(b => (b.id ? '#' + b.id : '') + '|' + (b.title || b.getAttribute('aria-label') || '') + '|' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 20) + (b.disabled ? '|DISABLED' : '') + (b.getAttribute('aria-disabled') === 'true' ? '|ARIA-DIS' : '')))
export async function openList(s) {
  await K.go(s, 'inputs'); await sleep(700)
  await s.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && b.textContent.trim() === 'List'); if (b) b.setAttribute('data-hp', 'list') })
  await pressAt(s, 'button[data-hp="list"]', 800)
}
export async function newInput(s, words) {
  await pressAt(s, '#inNew', 900)
  if (words) { await pressAt(s, '#inpEditRmk', 200); await s.page.keyboard.type(words, { delay: 15 }) }
}
// press a visible button by exact text, via a data attribute
export async function pressText(s, re, ms = 600, scope = 'button') {
  const ok = await s.page.evaluate(([re, scope]) => { const R = new RegExp(re); const b = [...document.querySelectorAll(scope)].find(b => b.getBoundingClientRect().width > 1 && b.getBoundingClientRect().height > 1 && R.test(b.textContent.replace(/\s+/g, ' ').trim())); document.querySelectorAll('[data-wdp]').forEach(x => x.removeAttribute('data-wdp')); if (!b) return false; b.setAttribute('data-wdp', '1'); return true }, [String(re.source ?? re), scope])
  if (!ok) { say('  pressText: none', String(re)); return false }
  await pressAt(s, '[data-wdp="1"]', ms)
  return true
}
export async function fileInput(s, words, day = '15') {
  await newInput(s, words)
  await pressText(s, '^' + day + '$', 300)
  await K.shot(s, 'filed-dates-' + day)
  await pressAt(s, '#inpEditSave', 900)
  await pressText(s, '^No document$', 1200)
  return state(s)
}
export async function allDates(s) {
  await pressAt(s, '#inRangeBtn', 700)
  const t = await s.page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1 && b.getBoundingClientRect().top > 100).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 25)).slice(0, 40))
  say('  range menu', JSON.stringify(t))
  await pressText(s, '^All dates$', 900)
}
export const listRows =s => s.page.evaluate(() => [...document.querySelectorAll('tr, .in-row, [class*="inrow"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 100)).slice(0, 12))
