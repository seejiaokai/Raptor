// fa-lib v1 (walker A, chat 344's helper, 11 Dec 26): helpers for WA1-WA11 over the c299 library (never edited).
export const A = await import('../c299/c299-a-lib.mjs')
export const { row, check, sleep, say } = A
export const val = (s, sel) => s.page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(n => n.getBoundingClientRect().width > 1); return e ? (e.value ?? e.textContent) : null }, sel)
export const pressed = (s, sel) => s.page.evaluate(sel => document.querySelector(sel)?.getAttribute('aria-pressed') ?? null, sel)
export const txt = (s, sel) => s.page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(n => n.getBoundingClientRect().width > 1); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null }, sel)
/* pick a squadron: the bar's picker (desktop) or the ☰ menu's list (phone); name given = a picture right after the lift and settled */
export async function pickVia(s, num, name = null) {
  if (!s.phone || await A.shown(s, '#sqnMenuBtn')) await A.press(s, '#sqnMenuBtn', null, 500)
  else await A.press(s, '#burger', null, 600)
  const ok = await s.page.evaluate(num => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === String(num)); if (!r) return false; r.setAttribute('data-f344pick', '1'); return true }, num)
  if (!ok) { say('  pickVia: no row', num); await s.page.keyboard.press('Escape'); return false }
  await A.press(s, '.sqm-row[data-f344pick="1"]', name, 1200)
  await s.page.evaluate(() => document.querySelectorAll('[data-f344pick]').forEach(e => e.removeAttribute('data-f344pick')))
  return true
}
export const dump = (s, re) => s.page.evaluate(re => [...document.querySelectorAll('#page-' + window.CURPAGE + ' input, #page-' + window.CURPAGE + ' select, #page-' + window.CURPAGE + ' button, #page-' + window.CURPAGE + ' textarea, #page-' + window.CURPAGE + ' [id], .floatwin input, .floatwin button, .floatwin select')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && (!re || new RegExp(re).test(e.id + ' ' + (e.getAttribute('data-testid') || '') + ' ' + e.textContent.slice(0, 30))) }).slice(0, 150).map(e => `${e.tagName.toLowerCase()}#${e.id}[${e.getAttribute('data-testid') || ''}] "${(e.value && e.tagName !== 'BUTTON' ? 'v=' + e.value + ' ' : '') + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 40)}"`), re || null)
export async function start(tag, name, version, who = 'ad') {
  A.lot(`${tag}-${name}`, version)
  const phone = tag === 'p'
  const p = await A.profile({ size: phone ? A.PHONE : { ...A.DESK }, dz: phone ? null : 1.25 })
  const s = await A.win(p); await A.signIn(s, who)
  return s
}
/* a button by its visible words, marked and pressed */
export async function pressText(s, re, name = null, settle = 600) {
  const ok = await s.page.evaluate(src => { const r = new RegExp(src); document.querySelectorAll('[data-f344t]').forEach(e => e.removeAttribute('data-f344t')); const b = [...document.querySelectorAll('button, a, [role=button], [role=tab]')].find(b => b.getBoundingClientRect().width > 1 && r.test(b.textContent.replace(/\s+/g, ' ').trim())); if (!b) return false; b.setAttribute('data-f344t', '1'); return true }, re.source)
  if (!ok) { say('  pressText: none', String(re)); return null }
  return A.press(s, '[data-f344t="1"]', name, settle)
}
