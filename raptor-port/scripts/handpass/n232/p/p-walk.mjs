// p-walk - walker P (chat 232, U5): shared steps for the phone scenario scripts. Reads and presses only; every set-up a
// press. fresh(): a new WebKit phone context on a stored world (never ?fresh=1), signed in, the squadron picked.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, pick, tap, sleep, say, FACT, openRow, close, TMP, shot, press, lineBtn, noteNow, foldUnit, foldSel, barSq, loc } from './p-lib.mjs'
import { lines, brief, groups, clipOf } from './p-read.mjs'
export const st = n => JSON.parse(readFileSync(resolve(TMP, n + '.json'), 'utf8'))
export async function fresh(state, who, sq) {
  const w = await world({ phone: true, state: st(state) })
  await signIn(w, who)
  if (sq) { const ok = await pick(w, sq); if (!ok) say('  fresh: could not pick', sq) }
  await users(w); await sleep(700)
  return w
}
export async function as(w, who, sq) {
  if (w.user) await signOut(w)
  await signIn(w, who)
  if (sq) await pick(w, sq)
  await users(w); await sleep(700)
}
export const H = { out: '#accOutHead .od-fold', inc: '#accInHead .od-fold', oth: '#accOtherHead .od-fold', vo: '#accViewToggle', arch: '#accArchToggle' }
export const R = (pid, scope = '#page-admin') => `${scope} .acc-row[data-person="${pid}"] .acc-tap`
export const RIN = { people: '#accList', out: '#accOutList', inc: '#accInList', oth: '#accOtherList', vo: '#accViewList', arch: '#accArchList' }
export const rowIn = (pid, g) => `${RIN[g] || g} .acc-row[data-person="${pid}"] .acc-tap`
export const fold142 = w => foldUnit(w, 142)
export async function sqFold(w, num) { const u = await foldUnit(w, num); return foldSel(u) }
export const rowInFold = async (w, pid, num) => { const u = await foldUnit(w, num); return `#page-admin [data-testid="acc-folds"] [data-unit="${u}"] .acc-row[data-person="${pid}"] .acc-tap` }
/* a press with the D1281 pair: -tap (within ~100ms) and the settled picture */
export async function tp(w, sel, name, settle = 800, clip = null) {
  const l = loc(w, sel)
  if (await l.isDisabled().catch(() => false)) {
    /* a finger on a greyed control: a touch at its middle (a locator tap refuses a disabled button) */
    await l.scrollIntoViewIfNeeded().catch(() => {})
    const b = await l.boundingBox(); await w.page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
    await sleep(40); const a = await shot(w, name + '-tap', clip); await sleep(settle)
    say('  (pressed a disabled control at its middle)', typeof sel === 'string' ? sel : '')
    return [a, await shot(w, name, clip)]
  }
  return press(w, sel, name, settle, clip)
}
/* what is drawn: lines() compact */
export async function L(w, tag) { const r = await lines(w); const b = brief(r); FACT(tag, { wide: r.wide, find: r.find, L: b }); return { r, b } }
/* the open row, with selects' options and the notes and links */
export const rowInfo = w => w.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const t = e => (e?.textContent || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim()
  const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(shown)
  if (!ed) return null
  const row = ed.closest('.acc-row')
  return {
    pid: row?.dataset.person, in: row?.closest('[id^="acc"]')?.id, rowWords: t(row?.querySelector('.acc-main')),
    lines: [...ed.querySelectorAll('[aria-label^="Access to "]')].filter(shown).map(g => g.getAttribute('aria-label') + ': ' + [...g.querySelectorAll('button[data-line]')].map(b => b.dataset.line + (b.getAttribute('aria-pressed') === 'true' ? '*' : '') + (b.disabled ? '(off)' : '')).join(' ')),
    sqWords: [...ed.querySelectorAll('.acc-sq')].filter(shown).map(t),
    notes: [...ed.querySelectorAll('p, .adm-note, .acc-note, .od-err, [role=alert]')].filter(shown).map(t).filter(Boolean),
    btns: [...ed.querySelectorAll('button, a')].filter(shown).map(b => (b.id ? '#' + b.id + ' ' : '') + t(b) + (b.disabled ? ' (off)' : '')),
    selects: [...ed.querySelectorAll('select')].filter(shown).map(s => (s.id || 'select') + '=' + s.value + ' [' + [...s.options].map(o => o.textContent.trim() + (o.disabled ? '(off)' : '')).join(', ') + ']' + (s.disabled ? ' (off)' : '')),
    inputs: [...ed.querySelectorAll('input')].filter(shown).map(i => (i.id || i.type) + '=' + i.value + (i.disabled ? ' (off)' : '')),
  }
})
export async function RI(w, tag) { const r = await rowInfo(w); FACT(tag, r); return r }
export const crop = (w, sels, pad) => clipOf(w, sels, pad)
export async function cshot(w, name, sels, pad = 8) { const c = await clipOf(w, sels, pad); return shot(w, name, c ? { x: c.x, y: c.y, w: c.w, h: c.h } : null) }
export async function typeIn(w, s) { const l = loc(w, '#accFind'); await l.tap(); await w.page.keyboard.press('Control+A').catch(() => {}); await w.page.keyboard.press('Backspace'); if (s) await w.page.keyboard.type(s, { delay: 30 }); await sleep(600) }
export async function clearFind(w) {
  const x = w.page.locator('#accFindClear, .searchbox .sb-clear, .searchbox button[aria-label*="lear"]').filter({ visible: true }).first()
  if (await x.count()) { await x.tap(); await sleep(600); return 'x' }
  const l = loc(w, '#accFind'); await l.tap(); await w.page.keyboard.press('Control+A').catch(() => {}); await w.page.keyboard.press('Backspace'); await sleep(600); return 'delete'
}
export async function filterOpen(w) { if ((await w.page.getAttribute('#accFilter', 'aria-expanded')) !== 'true') await tap(w, '#accFilter', 600) }
export async function filterClose(w) { if ((await w.page.getAttribute('#accFilter', 'aria-expanded')) === 'true') await tap(w, '#accFilter', 600) }
export async function tick(w, key) { await filterOpen(w); await tap(w, `[data-ftick="${key}"]`, 500) }
export const ticks = w => w.page.evaluate(() => [...document.querySelectorAll('[data-ftick]')].map(b => b.dataset.ftick + (b.getAttribute('aria-pressed') === 'true' || b.getAttribute('aria-checked') === 'true' || b.checked ? '*' : '')))
export async function clearAll(w) {
  await filterOpen(w)
  const b = w.page.locator('#accFilterPanel button').filter({ visible: true }).filter({ hasText: /Clear all/ }).first()
  if (await b.count()) await tap(w, b, 500)
  await filterClose(w)
}
export const showing = w => w.page.evaluate(() => { const e = document.querySelector('#accShowing'); if (!e) return null; const r = e.getBoundingClientRect(); return r.height > 1 ? e.textContent.replace(/\s+/g, ' ').trim() : null })
/* the bell (U4 walk's selectors): open, read its lines, tap one */
const visL = (w, s) => w.page.locator(s).filter({ visible: true })
export async function bellOpen(w) { if (!(await visL(w, '[data-testid="bell-list"]').count())) await tap(w, '#notifyBell', 700) }
export async function bellClose(w) { if (await visL(w, '[data-testid="bell-list"]').count()) { await tap(w, '#notifyBell', 500) } }
export async function bellLines(w) { await bellOpen(w); return w.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].filter(b => b.getBoundingClientRect().height > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 200))) }
export async function bellTap(w, re, name) {
  await bellOpen(w)
  const l = visL(w, '[data-testid="bell-list"] .bl-line').filter({ hasText: re }).first()
  if (!(await l.count())) { say('  bellTap: none', String(re)); await bellClose(w); return null }
  const t = (await l.textContent()).replace(/\s+/g, ' ').trim()
  await press(w, l, name, 1600)
  return t
}
/* the opened row's button by its words */
export async function btnWords(w, re) { return visL(w, '#page-admin .acc-edit button').filter({ hasText: re }).first() }
export const peopleCount = w => w.page.evaluate(() => document.querySelector('#admUsers .od-head h4.adm-sub')?.textContent.replace(/\s+/g, ' ').trim())
export const foldsState = w => w.page.evaluate(() => [...document.querySelectorAll('#admUsers button[aria-expanded]')].filter(b => b.getBoundingClientRect().height > 1 && b.id !== 'accFilter').map(b => b.textContent.replace(/\s+/g, ' ').trim() + (b.getAttribute('aria-expanded') === 'true' ? ' [open]' : ' [shut]')))
export { groups, lines, brief, shot, tap, sleep, say, FACT, noteNow, lineBtn, close, signIn, signOut, users, pick, barSq, press, openRow }
