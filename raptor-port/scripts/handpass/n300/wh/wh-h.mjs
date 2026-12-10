// wh helpers (desktop + phone): state read, text press, listing of visible controls
export const state = (c) => c.page.evaluate(() => {
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const t = document.getElementById('toastEl')
  let toast = ''
  if (t) { const cs = getComputedStyle(t); if (!(cs.opacity === '0' || cs.display === 'none' || cs.visibility === 'hidden' || t.getBoundingClientRect().width < 2)) toast = t.textContent.trim().slice(0, 160) }
  const a = document.activeElement
  const wins = [...document.querySelectorAll('.modal, .win, [role=dialog], .sheet, .inwin, #inpEditWin')].filter(vis).map(e => (e.id ? '#' + e.id : '') + '.' + String(e.className).split(' ').slice(0, 2).join('.')).slice(0, 8)
  return {
    unit: (document.querySelector('#sqnMenuBtn') || document.querySelector('#drawerSqnBtn'))?.textContent.replace(/\s+/g, ' ').trim(),
    page: window.CURPAGE, toast, wins,
    focus: a ? a.tagName + '#' + (a.id || '') + '.' + String(a.className || '').slice(0, 30) : null,
    role: document.querySelector('#roleBadge')?.textContent.replace(/\s+/g, ' ').trim(),
    inputs: [...document.querySelectorAll('input,textarea')].filter(b => vis(b) && b.type !== 'hidden' && b.id !== 'luser').map(b => (b.id || String(b.className).slice(0, 18)) + '=' + b.value).slice(0, 8),
  }
})
export const btns = (c, re = '.', n = 60) => c.page.evaluate(([re, n]) => {
  const rx = new RegExp(re, 'i')
  return [...document.querySelectorAll('button, a, [role=button], summary, .sqm-row, input[type=checkbox]')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < innerHeight }).map(e => (e.id ? '#' + e.id + ' ' : '') + e.tagName.toLowerCase() + ':' + (e.title || e.getAttribute('aria-label') || '') + '|' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 40) + '@' + Math.round(e.getBoundingClientRect().x) + ',' + Math.round(e.getBoundingClientRect().y)).filter(t => rx.test(t)).slice(0, n)
}, [re, n])
// press (desktop) or tap (phone) the element whose own text matches exactly / by regex
export async function pt(c, re, { ms = 700, nth = 0, scope = 'button, a, [role=button], summary, .sqm-row, label, td, div, span', name = null } = {}) {
  const ok = await c.page.evaluate(([re, nth, scope]) => {
    document.querySelectorAll('[data-wh]').forEach(e => e.removeAttribute('data-wh'))
    const rx = new RegExp(re)
    const all = [...document.querySelectorAll(scope)].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < innerHeight && rx.test(e.textContent.replace(/\s+/g, ' ').trim()) && !e.querySelector(scope.split(',')[0]) })
    // prefer the smallest (deepest) match
    all.sort((a, b) => a.textContent.length - b.textContent.length)
    const e = all[nth]; if (!e) return 0
    e.setAttribute('data-wh', '1'); return all.length
  }, [re, nth, scope])
  if (!ok) { c.say('  pt: none', re); return null }
  return c.mode === 'p' ? c.K.tapAt(c.s, '[data-wh="1"]', name, ms) : c.K.pressAt(c.s, '[data-wh="1"]', ms)
}
export async function ps(c, sel, name = null, ms = 700) { return c.mode === 'p' ? c.K.tapAt(c.s, sel, name, ms) : c.K.pressAt(c.s, sel, ms) }
export const txt = (c, re) => c.page.evaluate(re => document.body.innerText.includes(re), re)
