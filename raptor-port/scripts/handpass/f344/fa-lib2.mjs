// fa-lib2 v1 (walker A, 11 Dec 26): walk helpers over fa-lib.
import * as F from './fa-lib.mjs'
export * from './fa-lib.mjs'
const { A, say, sleep, pressText } = F
export const inState = s => s.page.evaluate(() => {
  const g = id => document.getElementById(id)
  const sel = id => { const e = g(id); return e ? (e.options ? (e.options[e.selectedIndex]?.textContent || '') + '=' + e.value : e.value) : null }
  const vis = id => { const e = g(id); return !!e && e.getBoundingClientRect().width > 1 }
  const t = id => { const e = g(id); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null }
  const on = e => !!e && (e.getAttribute('aria-pressed') === 'true' || e.classList.contains('on') || e.classList.contains('active'))
  const cal = g('inCalBtn'), lst = g('inListBtn')
  return { bar: ((g('sqnMenuBtn')?.textContent || '').match(/\d+/) || [null])[0], page: window.CURPAGE,
    tab: on(cal) ? 'Calendar' : on(lst) ? 'List' : (g('inEmpty') || g('intbl') || g('inList')) && !g('inpCal') ? 'List?' : g('inpCal') ? 'Calendar?' : '?',
    calDrawn: vis('inpCal'), person: sel('inFPerson'), type: sel('inFType'), search: g('inFSearch')?.value ?? null, boxesDrawn: vis('inFSearch'),
    range: t('inRangeBtn'), fbtn: t('inFiltersBtn'), rows: document.querySelectorAll('#intbl tbody tr').length + document.querySelectorAll('#inList > *').length,
    empty: t('inEmpty'), month: document.querySelector('[data-testid="ic-mon"]')?.textContent.trim() ?? null,
    wins: [...document.querySelectorAll('.floatwin')].filter(w => w.getBoundingClientRect().width > 1).map(w => w.textContent.replace(/\s+/g, ' ').slice(0, 40)) }
})
export const cardNow = s => s.page.evaluate(() => {
  const all = [...document.querySelectorAll('*')].filter(e => /Discard what you typed\?/.test(e.textContent) && e.getBoundingClientRect().width > 1)
  const e = all.sort((a, b) => a.textContent.length - b.textContent.length)[0]
  return e ? e.textContent.replace(/\s+/g, ' ').trim().slice(0, 260) : null
})
export const optionVals = (s, id) => s.page.evaluate(id => [...document.querySelectorAll('#' + id + ' option')].map(o => o.value + ':' + o.textContent.trim()), id)
export async function mkInput(s, iso, pi, ti, name = null) {
  await A.go(s, 'inputs')
  await A.press(s, '#inCalBtn', null, 500)
  if (!(await A.shown(s, `[data-icday="${iso}"]`))) { say('  mkInput: day not on screen', iso); return null }
  await A.press(s, `[data-icday="${iso}"]`, null, 600)
  await A.press(s, '#icPopAdd', null, 700)
  const ps = await optionVals(s, 'inpEditPerson'), ts = await optionVals(s, 'inpEditType')
  if (ps.length <= pi) { say('  mkInput: no person idx', pi, ps.length); return null }
  await s.page.locator('#inpEditPerson').selectOption({ index: pi }); await s.page.locator('#inpEditType').selectOption(typeof ti === 'number' ? { index: ti } : { label: ti })
  const person = await s.page.evaluate(() => { const e = document.getElementById('inpEditPerson'); return e.options[e.selectedIndex].textContent.trim() })
  const type = await s.page.evaluate(() => { const e = document.getElementById('inpEditType'); return e.options[e.selectedIndex].textContent.trim() })
  await A.press(s, '#inpEditSave', name, 900)
  if (await A.shown(s, '.floatwin.inpedwin .win-x')) await A.press(s, '.floatwin.inpedwin .win-x', null, 400)
  if (await A.shown(s, '[data-testid="win-inputsday-x"]')) await A.press(s, '[data-testid="win-inputsday-x"]', null, 400)
  return { person, type, n: ps.length, ts }
}
export async function setLook(s, weeks) {
  await A.press(s, '#inListBtn', null, 500)
  await A.press(s, '#inRangeBtn', null, 400); await A.press(s, '#inRangeEdit', null, 500)
  await s.page.locator('#inLookWeeks').fill(String(weeks)); await sleep(150)
  await A.press(s, '#inLookSave', null, 700)
  if (await A.shown(s, '#inRangePop')) { await s.page.keyboard.press('Escape'); await sleep(300) }
}
