import * as K from '../kr-d-lib.mjs'
export const { say, sleep, pressAt, vis } = K
/* mark the deepest visible element whose own text (trimmed, whitespace-collapsed) equals/matches txt; returns count */
export const markText = (s, txt, nth = 0, tag = 'wt', scope = 'body') => s.page.evaluate(([txt, nth, tag, scope]) => {
  document.querySelectorAll('[data-' + tag + ']').forEach(e => e.removeAttribute('data-' + tag))
  const re = txt instanceof Object ? null : null
  const all = [...document.querySelector(scope).querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; const t = e.textContent.replace(/\s+/g, ' ').trim(); if (t !== txt) return false; return ![...e.children].some(c => c.textContent.replace(/\s+/g, ' ').trim() === txt && c.getBoundingClientRect().width > 1) })
  const e = all[nth]; if (!e) return 0
  e.setAttribute('data-' + tag, '1'); return all.length
}, [txt, nth, tag, scope])
export async function pressText(s, txt, nth = 0, ms = 600, scope = 'body') {
  const n = await markText(s, txt, nth, 'wt', scope)
  if (!n) { say('  pressText: none', txt); return null }
  return pressAt(s, '[data-wt="1"]', ms)
}
export const state = s => s.page.evaluate(() => ({ unit: document.querySelector('#sqnMenuBtn')?.textContent.replace(/\s+/g, ' ').trim(), page: window.CURPAGE, toast: (document.getElementById('toastEl')?.textContent || '').trim().slice(0, 120), focus: document.activeElement ? document.activeElement.tagName + '#' + (document.activeElement.id || '') + '.' + String(document.activeElement.className || '').slice(0, 30) : null, inputs: [...document.querySelectorAll('input,textarea')].filter(b => b.getBoundingClientRect().width > 1 && b.type !== 'hidden').map(b => (b.id || b.className.toString().slice(0, 20)) + '=' + b.value).slice(0, 12) }))
export const allText = (s, re) => s.page.evaluate(re => { const r = new RegExp(re, 'i'); return [...document.querySelectorAll('button,a,[role=button],h1,h2,h3,h4,summary,label,div,span')].filter(e => e.getBoundingClientRect().width > 1 && e.children.length < 2 && r.test(e.textContent)).map(e => (e.id ? '#' + e.id + ' ' : '') + e.tagName + ':' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 50)).slice(0, 25) }, re)
