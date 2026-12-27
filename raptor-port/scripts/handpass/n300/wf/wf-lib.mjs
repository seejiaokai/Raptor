import * as K from '../kr-d-lib.mjs'
export const { say, sleep, pressAt } = K
export const btns = (s, scope = 'body') => s.page.evaluate(scope => [...document.querySelectorAll(scope + ' button, ' + scope + ' [role=button], ' + scope + ' a, ' + scope + ' input, ' + scope + ' textarea, ' + scope + ' select')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.height > 1 }).map(b => (b.dataset.testid ? '[' + b.dataset.testid + ']' : b.id ? '#' + b.id : '') + (b.tagName === 'INPUT' || b.tagName === 'TEXTAREA' ? '<' + b.tagName + ' v=' + b.value + '>' : '') + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 28)), scope)
/* tag the first visible element matching text (regex) among buttons etc. and press it */
export async function pressText(s, re, ms = 600, scope = 'body', tag = 'wf') {
  const ok = await s.page.evaluate(([re, scope, tag]) => {
    const e = [...document.querySelectorAll(scope + ' button, ' + scope + ' [role=button], ' + scope + ' a, ' + scope + ' [data-testid], ' + scope + ' .sqm-row')].find(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.height > 1 && new RegExp(re).test(b.textContent.replace(/\s+/g, ' ').trim()) })
    if (!e) return false; e.setAttribute('data-wf', tag); return true
  }, [re, scope, tag])
  if (!ok) { say('  pressText: none', re); return false }
  await pressAt(s, `[data-wf="${tag}"]`, ms); await s.page.evaluate(tag => document.querySelectorAll(`[data-wf="${tag}"]`).forEach(e => e.removeAttribute('data-wf')), tag)
  return true
}
export const unit = s => s.page.evaluate(() => document.querySelector('#sqnMenuBtn')?.textContent.replace(/\s+/g, ' ').trim())
export const toast = s => K.noteNow(s)
export const focus = s => s.page.evaluate(() => { const a = document.activeElement; return a ? a.tagName + '#' + a.id + '.' + String(a.className).slice(0, 30) + (a.dataset?.testid ? '[' + a.dataset.testid + ']' : '') : null })
export const state = async s => ({ unit: await unit(s), page: await K.curPage(s), note: await toast(s), focus: await focus(s) })
export const dlgs = s => s.page.evaluate(() => [...document.querySelectorAll('[role=dialog], .modal, [class*=sheet], [class*=Sheet], [data-testid*=sheet], [data-testid*=modal], [data-testid*=dialog]')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.dataset.testid || b.id || b.className).toString().slice(0, 40)))
export const vals = s => s.page.evaluate(() => [...document.querySelectorAll('input, textarea')].filter(b => b.getBoundingClientRect().width > 1 && b.type !== 'hidden').map(b => (b.dataset.testid || b.id || b.name || b.placeholder || b.className).toString().slice(0, 30) + '=' + b.value))
