import * as K from '../kr-d-lib.mjs'
export const { say, sleep, pressAt, vis } = K
export const markText = (s, txt, nth = 0, tag = 'wt', scope = 'body') => s.page.evaluate(([txt, nth, tag, scope]) => {
  document.querySelectorAll('[data-' + tag + ']').forEach(e => e.removeAttribute('data-' + tag))
  const all = [...document.querySelector(scope).querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; const t = e.textContent.replace(/\s+/g, ' ').trim(); if (t !== txt) return false; return ![...e.children].some(c => c.textContent.replace(/\s+/g, ' ').trim() === txt && c.getBoundingClientRect().width > 1) })
  const e = all[nth]; if (!e) return 0
  e.setAttribute('data-' + tag, '1'); return all.length
}, [txt, nth, tag, scope])
export async function pressText(s, txt, nth = 0, ms = 600, scope = 'body') {
  const n = await markText(s, txt, nth, 'wt', scope)
  if (!n) { say('  pressText: none', txt); return null }
  return pressAt(s, '[data-wt="1"]', ms)
}
export const state = s => s.page.evaluate(() => ({ unit: document.querySelector('#sqnMenuBtn')?.textContent.replace(/\s+/g, ' ').trim(), page: window.CURPAGE, toast: (document.getElementById('toastEl')?.textContent || '').trim().slice(0, 140), focus: document.activeElement ? document.activeElement.tagName + '#' + (document.activeElement.id || '') + '.' + String(document.activeElement.className || '').slice(0, 30) : null, modals: [...document.querySelectorAll('.modal,[role=dialog]')].filter(m => m.getBoundingClientRect().width > 1).map(m => (m.id || m.className.toString().slice(0, 25))), boxes: [...document.querySelectorAll('input,textarea')].filter(b => b.getBoundingClientRect().width > 1 && b.type !== 'hidden' && b.id !== 'accFind').map(b => (b.id || b.className.toString().slice(0, 20)) + '=' + b.value).slice(0, 8), band: [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && /Not saved/.test(e.textContent) && e.getBoundingClientRect().width > 1).length }))
export const allText = (s, re) => s.page.evaluate(re => { const r = new RegExp(re, 'i'); return [...document.querySelectorAll('button,a,[role=button],h1,h2,h3,h4,summary,label,div,span')].filter(e => e.getBoundingClientRect().width > 1 && e.children.length < 2 && r.test(e.textContent)).map(e => (e.id ? '#' + e.id + ' ' : '') + e.tagName + ':' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 50)).slice(0, 25) }, re)
export const pageHas = (s, re) => s.page.evaluate(re => new RegExp(re, 'i').test(document.body.innerText), re)
export const toast = s => s.page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return ''; const c = getComputedStyle(t); const r = t.getBoundingClientRect(); return (c.opacity === '0' || c.display === 'none' || c.visibility === 'hidden' || r.width < 2) ? '' : t.textContent.trim() })
export async function inputsList(s) {
  await K.go(s, 'inputs'); await sleep(700)
  const has = await s.page.evaluate(() => !![...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && b.textContent.trim() === 'List'))
  if (has) { await pressText(s, 'List', 0, 700) }
}
export async function openInputWindow(s, remarks) {
  await inputsList(s)
  const ok = await s.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && /^\+\s*Input/.test(b.textContent.trim())); if (!b) return false; b.setAttribute('data-we', 'add'); return true })
  if (!ok) { say('  no + Input'); return false }
  await pressAt(s, 'button[data-we="add"]', 900)
  if (remarks) { await pressAt(s, '#inpEditRmk', 200); await s.page.keyboard.type(remarks, { delay: 20 }) }
  return true
}
