// g1-lib v1 (walker G1, chat 435, 16 Dec 26) — helpers over r375/rr-lib.mjs for the bid-window rows (never edits it)
import * as L from '../r375/rr-lib.mjs'
import { writeFileSync, mkdirSync } from 'node:fs'
export * from '../r375/rr-lib.mjs'
const { sleep, say, press, shot, check, row } = L
export const T = id => `[data-testid="${id}"]`
export const FD = 'D:/raptor-work/435/walks/g1/files'
mkdirSync(FD, { recursive: true })
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAIAAAACUFjqAAAAEklEQVR4nGP8z8Dwn4EIwDiqEAAbQgIB8hq8GgAAAABJRU5ErkJggg==', 'base64')
for (const n of ['a1', 'a2', 'a3']) writeFileSync(`${FD}/${n}.png`, PNG)
export const SIZES = {
  d: { eng: 'chromium', w: 1440, h: 900, scale: 1, touch: false },
  p: L.PHONE,
  s: { eng: 'webkit', w: 360, h: 780, scale: 3, touch: true }
}
export const CLOCK = new Date('2026-01-05T09:00:00+08:00')
export const iso = d => d >= 100 ? `2026-03-${String(d - 100).padStart(2, '0')}` : `2026-02-${String(d).padStart(2, '0')}`
export async function mk(sizeKey, clock = CLOCK) {
  const p = sizeKey === 'z' ? await L.profile({ size: SIZES.d, dz: 1.25, clock }) : await L.profile({ size: SIZES[sizeKey], clock })
  const s = await L.win(p)
  s.key = sizeKey
  return s
}
export async function toWar(s) {
  await L.goTo(s, 'leavewar'); await sleep(1800)
  await press(s, T('month-FEB'), null, 900)
}
export async function signInWar(s, u) {
  let ok = await L.signIn(s, u)
  for (let i = 0; i < 3 && !ok; i++) {  /* the test browser's WebKit lands on an access card about one sign-in in three (walk-scripts.md §3): back out and sign in again */
    say('  sign-in retry', i + 1, 'for', u)
    if (await L.shown(s, '#accOut')) await press(s, '#accOut', null, 800)
    else await L.gotoApp(s)
    ok = await L.signIn(s, u)
  }
  await toWar(s)
  if (!s.pid) s.pid = await L.gridPid(s, 'Ranger')
}
export async function swapTo(s, u) { await L.signOut(s); await signInWar(s, u) }
/* a tap on the day: the window must come up; on a phone proved on screen first */
export async function openDay(s, d, tag = null) {
  await press(s, T(d >= 100 ? 'month-MAR' : 'month-FEB'), null, 700)
  if (s.key === 'z') { /* his PC's 125%: the started window's visible part is shorter than innerHeight — bring the row to the middle first */
    await s.page.evaluate(id => { const e = document.querySelector(`[data-testid="${id}"]`); if (e) e.scrollIntoView({ block: 'center', inline: 'center' }) }, `cell-${s.pid}-${iso(d)}`); await sleep(500)
  }
  await L.tapCell(s, s.pid, iso(d), tag)
  await sleep(300)
  return L.shown(s, T('bid-picker'))
}
export const dayListUp = s => L.shown(s, T('daylist-sheet'))
export const onScreen = s => s.page.evaluate(() => {
  const r = document.querySelector('[data-testid="bid-picker"]'); if (!r) return null
  const b = r.getBoundingClientRect()
  const h = document.elementFromPoint(b.left + b.width / 2, b.top + Math.min(b.height / 2, 30))
  return { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height), inside: b.left >= 0 && b.top >= 0 && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1, hit: !!h && r.contains(h) }
})
export async function proveOnScreen(s, id) {
  const o = await onScreen(s)
  if (s.phone || s.key === 's') { row(`${id} proof the window is on screen before pressing`, o && o.inside && o.hit ? 'PASS' : 'RECORD', o) }
  return o
}
/* everything the window says, as the screen shows it */
export const snap = s => s.page.evaluate(() => {
  const root = document.querySelector('[data-testid="bid-picker"]'); if (!root) return null
  const vis = e => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 }
  const tx = id => { const e = root.querySelector(`[data-testid="${id}"]`); return e && vis(e) ? e.textContent.replace(/\s+/g, ' ').replace(/\u00a0/g, ' ').trim() : null }
  const bx = id => { const e = root.querySelector(`[data-testid="${id}"]`); if (!e || !vis(e)) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.left * 10) / 10, y: Math.round(b.top * 10) / 10, w: Math.round(b.width * 10) / 10, h: Math.round(b.height * 10) / 10 } }
  const lit = id => { const e = root.querySelector(`[data-testid="${id}"]`); return e ? (e.getAttribute('aria-pressed') ?? e.className) : null }
  const rb = root.getBoundingClientRect()
  const ta = root.querySelector('[data-testid="bid-remarks"]')
  const ids = [...root.querySelectorAll('[data-testid]')].filter(vis).map(e => e.dataset.testid)
  return {
    note: tx('bid-refused-note'), words: tx('bid-refused-words'), placed: tx('bid-placed'), placedLine: tx('bid-placed-line'),
    day: tx('bid-dayline'), remarks: ta ? ta.value : null, doc: tx('bid-doc-row'),
    win: { x: Math.round(rb.left), y: Math.round(rb.top), w: Math.round(rb.width), h: Math.round(rb.height), bottom: Math.round(rb.bottom) },
    full: bx('portion-full'), am: bx('portion-am'), pm: bx('portion-pm'), LL: bx('bid-LL'), OL: bx('bid-OL'), CL: bx('bid-CL'), CSE: bx('bid-file-CSE'), more: bx('bid-more'), noteBox: bx('bid-refused-note'),
    sideScroll: root.scrollWidth > root.clientWidth + 1,
    ids: ids.filter(i => !/^bid-(LL|OL|OIL|CCL|FCL|PL|EL|CL)(-left)?$/.test(i)),
    text: root.innerText.replace(/\s+/g, ' ').slice(0, 700)
  }
})
export async function setRemarks(s, text) {
  const t = s.page.locator(T('bid-remarks')).filter({ visible: true }).first()
  await t.fill(text); await sleep(200)
}
export async function blurRemarks(s) { await s.page.locator(T('bid-remarks')).blur().catch(() => {}); await sleep(250) }
export async function attach(s, name) {
  await s.page.locator('input[type=file]').first().setInputFiles(`${FD}/${name}.png`); await sleep(900)
}
export async function portion(s, w, tag = null) { return press(s, T(`portion-${w}`), tag, 500) }
export async function bid(s, code, tag = null, settle = 1200) {
  await press(s, T(`bid-${code}`), tag, settle)
  /* a below-zero confirmation (tap the same leave again) is NOT answered here: the caller reads the line */
}
export async function closeWin(s) { if (await L.shown(s, T('bid-cancel'))) await press(s, T('bid-cancel'), null, 700); else if (await L.shown(s, T('sel-cancel'))) await press(s, T('sel-cancel'), null, 700); else if (await L.shown(s, T('daylist-close'))) await press(s, T('daylist-close'), null, 700) }
/* Ranger places a bid on day d: portion 'full'|'am'|'pm', code, remark, files[] */
export async function place(s, d, { code = 'LL', por = 'full', remark = null, files = [], tag = null } = {}) {
  const ok = await openDay(s, d, tag ? tag + '-open' : null)
  if (!ok) { say('  place: window not up for day', d); return false }
  if (por !== 'full') await portion(s, por)
  if (remark) { await setRemarks(s, remark); await blurRemarks(s) }
  for (const f of files) await attach(s, f)
  await bid(s, code, tag ? tag + '-bid' : null)
  if (await L.shown(s, T(`bid-${code}`))) { say('  place: picker still up, pressing again'); await press(s, T(`bid-${code}`), null, 1100) }
  return true
}
/* Saber refuses what is on the day: window, then Refuse, then close */
export async function refuse(s, d, tag = null, por = null) {
  const ok = await openDay(s, d, tag ? tag + '-open' : null)
  if (!ok && await dayListUp(s)) {
    const ids = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="dl-refuse-"]')].map(e => e.dataset.testid))
    for (const id of ids) await press(s, T(id), tag ? tag + '-' + id.slice(-4) : null, 800)
    await closeWin(s); return ids.length > 0
  }
  if (!ok) { say('  refuse: window not up for day', d); return false }
  if (por) await portion(s, por)
  const has = await L.shown(s, T('decide-refuse'))
  if (!has) { say('  refuse: no Refuse button on day', d); await closeWin(s); return false }
  await press(s, T('decide-refuse'), tag ? tag + '-refuse' : null, 900)
  await closeWin(s)
  return true
}
/* Pick a range: the calendar inside the window; first day then last day, each a press */
export async function pickRange(s, d1, d2, tag = null) {
  await press(s, T('span-range'), tag ? tag + '-range' : null, 700)
  await press(s, T(`span-day-${iso(d1)}`), null, 350)
  await press(s, T(`span-day-${iso(d2)}`), tag ? tag + '-picked' : null, 700)
  return (await L.shown(s, T('span-selection'))) ? await s.page.evaluate(() => document.querySelector('[data-testid="span-selection"]').textContent.replace(/\s+/g, ' ').trim()) : null
}
/* press a visible button of the bid window by its words */
export async function pressText(s, re, tag = null, settle = 600) {
  const box = await s.page.evaluate(src => {
    const rx = new RegExp(src, 'i'); const root = document.querySelector('[data-testid="bid-picker"]') || document
    const e = [...root.querySelectorAll('button')].find(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.height > 1 && rx.test(b.textContent.replace(/\s+/g, ' ').trim()) })
    if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }
  }, re)
  if (!box) { say('  pressText: no button', re); return null }
  return press(s, box, tag, settle)
}
export const buttonWords = s => s.page.evaluate(() => { const root = document.querySelector('[data-testid="bid-picker"]'); if (!root) return null; return [...root.querySelectorAll('button')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.height > 1 }).map(b => b.textContent.replace(/\s+/g, ' ').trim()) })
/* the day list's rows: id and words */
export const dlRows = s => s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="dl-r-"]')].map(e => ({ id: e.dataset.testid.slice(5), words: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 120) })))
/* a click with no focus change (an iPhone's tapped button takes no focus): element.click() */
export const clickNoBlur = (s, sel) => s.page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(n => n.getBoundingClientRect().width > 1); if (e) { e.click(); return true } return false }, sel)
/* leave whatever window / question is up: close it, answer "Discard what you typed?" with Discard */
export async function settle(s) {
  for (let i = 0; i < 4; i++) {
    const q = await s.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && /^Discard$/.test(b.textContent.trim())); if (b) { b.click(); return true } return false })
    if (q) { await sleep(700); continue }
    if (await L.shown(s, T('bid-picker')) || await L.shown(s, T('select-sheet')) || await L.shown(s, T('daylist-sheet'))) { await s.page.keyboard.press('Escape'); await sleep(700); continue }
    break
  }
}
export const cell = (s, d) => L.cellText(s, s.pid, iso(d))
/* the stored records of the war: raptor:leavewar/rec:… */
/* the built app's keys are raptor:leavewar/u<squadron>@rec:<war>:<id> (proved 16 Dec 26 on a write just made) */
export const recs = (s, pid = null) => s.page.evaluate(pid => {
  const o = []
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (/^raptor:leavewar\/.*@rec:/.test(k)) { try { const v = JSON.parse(localStorage.getItem(k)); if (!pid || v.pid === pid) { delete v.ord; o.push(v) } } catch {} }
  }
  return o.sort((a, b) => (a.date + a.id).localeCompare(b.date + b.id))
}, pid)
export const recLine = r => `${r.date}${r.half ? ' ' + r.half : ''} ${r.code} ${r.state}${r.remarks ? ' "' + r.remarks + '"' : ''}${r.docs && r.docs.length ? ' docs' + r.docs.length : ''}`
export const recSum = async (s) => (await recs(s, s.pid)).map(r => JSON.stringify(r))
export const undoState = s => L.undoTitle(s)
export const bellText = s => L.bellRead(s)
export async function fullPage(s, name) { return shot(s, name) }
export { sleep, say, press, shot, check, row }
