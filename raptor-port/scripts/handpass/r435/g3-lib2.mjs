// g3-lib2 v1 — more helpers over g3-lib
export * from './g3-lib.mjs'
/* controls inside a scope (a selector), visible only */
export const within = (s, scope) => s.page.evaluate(scope => [...document.querySelectorAll(scope)].flatMap(root => [...root.querySelectorAll('button, [role=button], a, select, input, textarea, [data-testid]')]).filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== 'hidden' }).map(e => `${e.tagName.toLowerCase()}#${e.id || ''}[${e.dataset.testid || ''}] ${(e.value && e.tagName !== 'BUTTON' ? 'val=' + e.value : e.textContent).replace(/\s+/g, ' ').trim().slice(0, 50)}`), scope)
/* the overlay layer holding a test id: the nearest ancestor that is position fixed; marked data-g3layer */
export const layerOf = (s, tid) => s.page.evaluate(tid => { document.querySelectorAll('[data-g3layer]').forEach(e => e.removeAttribute('data-g3layer')); let e = document.querySelector(`[data-testid="${tid}"]`); while (e && getComputedStyle(e).position !== 'fixed') e = e.parentElement; if (!e) return null; e.setAttribute('data-g3layer', '1'); return e.id || String(e.className) || 'fixed' }, tid)
import * as L0 from './g3-lib.mjs'
/* the box of the first visible control inside `scope` whose own trimmed text matches (exact string or RegExp) */
export const boxByText = (s, scope, text, tagSel = 'button, [role=button], a, label, span, div') => s.page.evaluate(([scope, src, flags, tagSel]) => {
  const re = new RegExp(src, flags)
  for (const root of document.querySelectorAll(scope)) for (const e of root.querySelectorAll(tagSel)) {
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || getComputedStyle(e).visibility === 'hidden') continue
    if (e.children.length > 3) continue
    if (re.test(e.textContent.replace(/\s+/g, ' ').trim())) return { x: r.left, y: r.top, w: r.width, h: r.height }
  }
  return null
}, [scope, text instanceof RegExp ? text.source : '^' + text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', text instanceof RegExp ? text.flags : '', tagSel])
export async function pressText(s, scope, text, name = null, settle = 700) {
  let b = await boxByText(s, scope, text)
  if (!b) { L0.say('  pressText: not drawn', scope, String(text)); return null }
  if (s.phone || true) {
    const vh = await s.page.evaluate(() => innerHeight)
    if (b.y < 0 || b.y + b.h > vh) { L0.say('  pressText: off screen, scrolling', String(text), JSON.stringify(b)); await s.page.evaluate(([scope, src]) => { const re = new RegExp(src); for (const root of document.querySelectorAll(scope)) for (const e of root.querySelectorAll('button, [role=button], a, label, span, div')) if (e.getBoundingClientRect().width > 1 && re.test(e.textContent.replace(/\s+/g, ' ').trim())) { e.scrollIntoView({ block: 'center' }); return } }, [scope, text instanceof RegExp ? text.source : '^' + text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$']); await L0.sleep(300); b = await boxByText(s, scope, text) }
  }
  return L0.press(s, b, name, settle)
}
/* page controls outside the Leave War page */
export const outsideLW = s => s.page.evaluate(() => [...document.querySelectorAll('button, select, input, textarea, [role=dialog]')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && !e.closest('#page-leavewar') }).map(e => `${e.tagName.toLowerCase()}#${e.id}|${e.dataset.testid || ''}|${(e.value || e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30)}`))
/* the open bid layer, whatever its id: the fixed ancestor of the first visible bid-/decide- control; marked data-g3layer */
export const bidLayer = s => s.page.evaluate(() => { document.querySelectorAll('[data-g3layer]').forEach(e => e.removeAttribute('data-g3layer')); let e = [...document.querySelectorAll('[data-testid^="bid-"], [data-testid^="decide-"]')].find(n => n.getBoundingClientRect().width > 1); while (e && getComputedStyle(e).position !== 'fixed') e = e.parentElement; if (!e) return null; e.setAttribute('data-g3layer', '1'); return e.id || String(e.className) })
export const layerControls = async s => { const l = await bidLayer(s); return l ? { layer: l, controls: await within(s, '[data-g3layer]') } : null }
