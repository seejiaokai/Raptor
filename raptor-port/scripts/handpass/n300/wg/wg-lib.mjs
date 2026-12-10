import * as K from '../kr-d-lib.mjs'
export * from '../kr-d-lib.mjs'
const { say, sleep, pressAt } = K
export async function state(s, tag = '') {
  const o = await s.page.evaluate(() => {
    const ae = document.activeElement
    const t = document.getElementById('toastEl')
    const vis = e => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return r.width > 1 && r.height > 1 && c.visibility !== 'hidden' && c.display !== 'none' }
    const blocked = [...document.querySelectorAll('*')].filter(e => e.children.length < 4 && /^Blocked/.test((e.textContent || '').trim()) && vis(e)).map(e => e.textContent.trim().slice(0, 120))
    const dlg = [...document.querySelectorAll('[role=dialog], .modal, .trk-modal, .pop, .overlay, .scrim')].filter(vis).map(e => (e.id ? '#' + e.id : '') + '.' + String(e.className).slice(0, 30) + '|' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 90))
    return { unit: document.querySelector('#sqnMenuBtn')?.textContent.replace(/\s+/g, ' ').trim(), page: window.CURPAGE, focus: ae ? ae.tagName + '#' + (ae.id || '') + '.' + String(ae.className).slice(0, 20) : null, toast: t ? t.textContent.trim().slice(0, 100) : '', blocked, dlg, who: document.querySelector('#roleBadge')?.textContent.trim() }
  })
  say(tag, JSON.stringify(o))
  return o
}
export async function openTracker(s, who = 'ad2') {
  await K.signIn(s, who)
  await K.go(s, 'tracker'); await sleep(2500)
}
export async function pressId(s, id, ms = 500) { return pressAt(s, '#' + id, ms) }
export async function pressText(s, re, scope = 'button', ms = 500) {
  const ok = await s.page.evaluate(([re, scope]) => { const r = new RegExp(re); const b = [...document.querySelectorAll(scope)].find(b => { const bb = b.getBoundingClientRect(); return bb.width > 1 && bb.height > 1 && r.test(b.textContent.trim()) }); if (!b) return false; b.setAttribute('data-wg', 'x'); return true }, [re.source || re, scope])
  if (!ok) { say('  pressText none', String(re)); return null }
  const r = await pressAt(s, '[data-wg="x"]', ms)
  await s.page.evaluate(() => document.querySelectorAll('[data-wg]').forEach(e => e.removeAttribute('data-wg')))
  return r
}
