import * as K from '../kr-d-lib.mjs'
export const { say, sleep, pressAt, vis } = K
export { K }
export async function press(s, text, { exact = true, ms = 600, scope = 'button' } = {}) {
  const ok = await s.page.evaluate(([text, exact, scope]) => {
    document.querySelectorAll('[data-wc]').forEach(e => e.removeAttribute('data-wc'))
    const b = [...document.querySelectorAll(scope)].find(b => { const r = b.getBoundingClientRect(); const t = b.textContent.replace(/\s+/g, ' ').trim(); return r.width > 1 && r.height > 1 && (exact ? t === text : t.includes(text)) })
    if (!b) return false; b.setAttribute('data-wc', '1'); return true
  }, [text, exact, scope])
  if (!ok) { say('  press: none', text); return null }
  return pressAt(s, '[data-wc="1"]', ms)
}
export const state = s => s.page.evaluate(() => ({
  unit: document.querySelector('#sqnMenuBtn')?.textContent.replace(/\s+/g, ' ').trim(), page: window.CURPAGE,
  toast: (document.getElementById('toastEl')?.textContent || '').trim(),
  focus: document.activeElement?.tagName + '#' + (document.activeElement?.id || '') + '.' + String(document.activeElement?.className || '').slice(0, 30),
  win: [...document.querySelectorAll('#inpEditRmk')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.value)
}))
export async function openInputsList(s) {
  await K.go(s, 'inputs'); await sleep(700)
  await press(s, 'List', { ms: 700 })
}
/* files an input of the signed-in person through the window: type optional (select value label), remarks, one day by its number in the shown month */
export async function fileInput(s, { rmk = '', day = '14', type = null, person = null, months = 0 } = {}) {
  await openInputsList(s)
  await press(s, '+ Input', { exact: false, ms: 900 })
  if (person) await s.page.selectOption('#inpEditPerson', { label: person })
  if (type) await s.page.selectOption('#inpEditType', { label: type })
  if (rmk) { await pressAt(s, '#inpEditRmk', 200); await s.page.keyboard.type(rmk, { delay: 15 }) }
  for (let i = 0; i < months; i++) {
    const ok2 = await s.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.left > 1380 && r.top > 480 && b.textContent.trim() === '›' }); if (!b) return false; b.setAttribute('data-wc', 'nx'); return true })
    if (ok2) await pressAt(s, '[data-wc="nx"]', 250)
  }
  // the day button inside the window's calendar
  const ok = await s.page.evaluate(day => { const b = [...document.querySelectorAll('button')].find(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.left > 1100 && r.top > 560 && b.textContent.trim() === day }); if (!b) return false; b.setAttribute('data-wc', 'day'); return true }, day)
  if (ok) await pressAt(s, '[data-wc="day"]', 300)
  await press(s, 'Add', { ms: 1200 })
  if (await s.page.evaluate(() => [...document.querySelectorAll('button')].some(b => b.getBoundingClientRect().width > 1 && b.textContent.trim() === 'No document'))) await press(s, 'No document', { ms: 1200 })
  return state(s)
}
export const bellInfo = s => s.page.evaluate(() => {
  const l = document.querySelector('.bell-list'); const open = !!l && l.getBoundingClientRect().width > 1
  const rows = open ? [...l.querySelectorAll('.bl-scroll > *')].map(r => r.className + ' | ' + r.textContent.replace(/\s+/g, ' ').trim().slice(0, 90)) : []
  return { open, bellCls: document.getElementById('notifyBell')?.className, rows }
})
export async function pressLine(s, txt, ms = 1500) {
  const ok = await s.page.evaluate(txt => {
    document.querySelectorAll('[data-wc]').forEach(e => e.removeAttribute('data-wc'))
    const rows = [...document.querySelectorAll('.bell-list .bl-scroll *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && e.textContent.includes(txt) })
    if (!rows.length) return false
    // the innermost row that holds the text and still looks like a line (smallest element containing the text)
    rows.sort((a, b) => a.textContent.length - b.textContent.length)
    rows[0].setAttribute('data-wc', 'line'); return rows[0].tagName + '.' + rows[0].className
  }, txt)
  if (!ok) { say('  pressLine: none', txt); return null }
  say('  line element', ok)
  await pressAt(s, '[data-wc="line"]', ms)
  return ok
}
/* a stranger asks for access through the sign-in card's own "Request access", then signs out (in turn, same tab) */
export async function requestAccess(s, user, sqn, callsign, ini) {
  const { page } = s
  if (s.who) await K.signOut(s)
  await page.waitForSelector('#luser:visible'); await sleep(2200)
  await page.fill('#luser', user); await page.fill('#lpass', 'zz')
  await pressAt(s, '#loginForm button[type=submit]', 1200)
  await page.waitForSelector('#accSqn', { timeout: 15000 })
  await page.selectOption('#accSqn', { label: String(sqn) })
  await page.fill('#accCs', callsign); await page.fill('#accIni', ini)
  await page.selectOption('#accSeat', { label: 'Pilot' })
  const cats = await page.evaluate(() => [...document.querySelectorAll('#accCat option')].map(o => o.textContent))
  await page.selectOption('#accCat', { index: 1 })
  await pressAt(s, '#accSend', 1200)
  say('  requested access', user, sqn, callsign, 'cat opts', JSON.stringify(cats), 'page text:', (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 160))
  await pressAt(s, '#accOut', 800).catch(() => {})
  await page.waitForSelector('#luser:visible', { timeout: 15000 }); s.who = null; await sleep(500)
}
export const lsHas = (s, word) => s.page.evaluate(w => { const hit = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if ((localStorage.getItem(k) || '').includes(w)) hit.push(k) } return hit }, word)
/* an admin declares a public holiday through Inputs gear -> Calendar... -> + Add; the OIL list opens by itself; answer = button text to press there ('Later' by default) */
export async function declareHoliday(s, iso, name, answer = 'Later') {
  await K.go(s, 'inputs'); await sleep(900)
  await s.page.evaluate(() => { document.getElementById('inGear')?.setAttribute('data-wc', 'gear') })
  await pressAt(s, '[data-wc="gear"]', 900)
  await press(s, 'Calendar…', { exact: false, ms: 1000 })
  await pressAt(s, '[data-testid="hol-add"]', 900)
  await s.page.fill('[data-testid="hol-name"]', name); await sleep(200)
  await pressAt(s, `[data-testid="holcal-day-${iso}"]`, 400)
  await pressAt(s, '[data-testid="hol-save"]', 1500)
  const listUp = await s.page.evaluate(() => document.body.innerText.includes('now a public holiday'))
  say('  holiday declared', iso, 'oil list up:', listUp)
  if (answer) await press(s, answer, { ms: 900 })
  // close any leftover windows (the Calendar, the settings) with their own X
  for (let i = 0; i < 4; i++) {
    const x = await s.page.evaluate(() => { const b = [...document.querySelectorAll('.floatwin [data-testid$="-x"], .floatwin button')].filter(b => b.getBoundingClientRect().width > 1 && /^✕$/.test(b.textContent.trim()) && b.closest('.floatwin'))[0]; if (!b) return false; b.setAttribute('data-wc', 'xx'); return true })
    if (!x) break
    await pressAt(s, '[data-wc="xx"]', 400)
  }
}
export async function bellOpen(s) { await pressAt(s, '#notifyBell', 700) }
export const bellLines = s => s.page.evaluate(() => [...document.querySelectorAll('.bell-list')].filter(e => e.getBoundingClientRect().width > 1).flatMap(l => [...l.children].map((c, i) => i + ': ' + c.textContent.replace(/\s+/g, ' ').trim().slice(0, 120) + ' <' + c.tagName + '.' + String(c.className).slice(0, 25) + '>')))
