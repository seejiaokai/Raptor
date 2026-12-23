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
export const state = s => s.page.evaluate(() => ({ unit: (document.querySelector('#sqnMenuBtn')?.textContent || document.querySelector('#drawerSqnBtn')?.textContent || '').replace(/\s+/g, ' ').trim(), page: window.CURPAGE, drawer: !!([...document.querySelectorAll('#drawerNav')].find(e => e.getBoundingClientRect().width > 1)), toast: (document.getElementById('toastEl')?.textContent || '').trim().slice(0, 140), focus: document.activeElement ? document.activeElement.tagName + '#' + (document.activeElement.id || '') + '.' + String(document.activeElement.className || '').slice(0, 30) : null, windows: [...document.querySelectorAll('.floatwin,.modal,[role=dialog]')].filter(m => m.getBoundingClientRect().width > 1).map(m => (m.id || m.className.toString().slice(0, 25))), boxes: [...document.querySelectorAll('input,textarea')].filter(b => b.getBoundingClientRect().width > 1 && b.type !== 'hidden' && b.id !== 'accFind').map(b => (b.id || b.className.toString().slice(0, 20)) + '=' + b.value).slice(0, 8) }))
export const pageHas = (s, re) => s.page.evaluate(re => new RegExp(re, 'i').test(document.body.innerText), re)
export const drawerItems = s => s.page.evaluate(() => [...document.querySelectorAll('#drawerNav button, #drawerNav a, #drawer button, #drawer a')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id ? '#' + b.id + ' ' : '') + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 40)))
