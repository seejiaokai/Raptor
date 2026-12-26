// fb-lib v1 (walker B, 11 Dec 26) — helpers over c299-a-lib for walker B's steps WB1–WB15 (the filter-clear walk, D3316–D3318).
// Never edits c299 or n278. Run: node scripts/handpass/f344/fb-XX.mjs --dist D:/raptor-work/344/filter/dist-6fe3e1e --out D:/raptor-work/344/filter/walk/b --base http://localhost:4812
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { layWorld } from '../../drawcheck/lib.mjs'
import * as A from '../c299/c299-a-lib.mjs'
export * from '../c299/c299-a-lib.mjs'
export { A }
const { sleep, say, press, shot, shown, boxOf } = A
export const WDIR = 'D:/raptor-work/344/filter/walk/b/worlds'
mkdirSync(WDIR, { recursive: true })
export const TT = id => `[data-testid="${id}"]`
export const TODAY = (() => { const sg = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' })); return `${sg.getFullYear()}-${String(sg.getMonth() + 1).padStart(2, '0')}-${String(sg.getDate()).padStart(2, '0')}` })()
export const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][Number(TODAY.slice(5, 7)) - 1]

/* a profile for a device, optionally laid with a saved world (localStorage of the app, laid before the app's first script) */
export async function mk(size, worldName = null, { clock = null } = {}) {
  const dz = size.touch ? null : 1.25
  const p = await A.profile({ size, dz, clock })
  if (worldName) {
    const f = `${WDIR}/${worldName}-${size.touch ? 'p' : 'd'}.json`
    if (!existsSync(f)) throw new Error('no world ' + f)
    const n = await layWorld(p.ctx, JSON.parse(readFileSync(f, 'utf8')), A.BASE)
    say('  world laid', worldName, n, 'keys')
  }
  const s = await A.win(p)
  return s
}
export async function saveWorld(s, name) {
  const st = await s.page.evaluate(() => { const o = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o.push({ name: k, value: localStorage.getItem(k) }) } return o })
  const f = `${WDIR}/${name}-${s.phone ? 'p' : 'd'}.json`
  writeFileSync(f, JSON.stringify({ cookies: [], origins: [{ origin: A.BASE, localStorage: st }] }))
  say('  saved world', f, st.length, 'keys')
}

/* the squadron pick by the device's own route: desktop top-bar picker; phone the ☰ menu's picker */
export async function pickVia(s, num, name = null) {
  if (!s.phone) { const ok = await A.pick(s, num); if (name) await shot(s, name); return ok }
  if (await shown(s, '#sqnMenuBtn')) return A.pick(s, num)
  await press(s, '#burger', null, 600)
  const ok = await s.page.evaluate(num => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === String(num)); if (!r) return false; document.querySelectorAll('[data-f344pick]').forEach(e => e.removeAttribute('data-f344pick')); r.setAttribute('data-f344pick', '1'); return true }, num)
  if (!ok) { say('  pickVia: no row in the ☰ menu', num); return false }
  await press(s, '.sqm-row[data-f344pick="1"]', name, 1200)
  return true
}
/* the squadron in the bar, either device */
export const barNum = s => s.page.evaluate(() => {
  const e = [...document.querySelectorAll('#sqnMenuBtn, .topbar .mark, .drawer-sqn .mark, #drawerSqnBtn')].find(e => e.getBoundingClientRect().width > 1)
  return e ? ((e.textContent || '').match(/\d{3}/) || [null])[0] : null
})
export const val = (s, sel) => s.page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(n => n.getBoundingClientRect().width > 1); return e ? (e.value ?? e.textContent) : null }, sel)
export const pressed = (s, sel) => s.page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(n => n.getBoundingClientRect().width > 1); return e ? e.getAttribute('aria-pressed') : null }, sel)
export const txt = (s, sel) => s.page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(n => n.getBoundingClientRect().width > 1); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null }, sel)
export const count = (s, sel) => s.page.evaluate(sel => [...document.querySelectorAll(sel)].filter(n => n.getBoundingClientRect().width > 1).length, sel)

/* Balances' reads: the box (drawn or not), its value, the pressed view, the number of people rows */
export const bal = s => s.page.evaluate(() => {
  const vis = e => !!e && e.getBoundingClientRect().width > 1 && e.getBoundingClientRect().height > 1
  const b = [...document.querySelectorAll('[data-testid="bal-search"]')].find(vis)
  const open = [...document.querySelectorAll('[data-testid="bal-search-open"]')].find(vis)
  const vb = document.querySelector('[data-testid="bal-view-bal"]'), vt = document.querySelector('[data-testid="bal-view-taken"]')
  const rows = [...document.querySelectorAll('[data-testid^="bal-row-"]')].filter(vis)
  return { box: b ? b.value : null, boxDrawn: !!b, magnifier: !!open, magPressed: open ? open.getAttribute('aria-pressed') : null,
    viewBal: vb ? vb.getAttribute('aria-pressed') : null, viewTaken: vt ? vt.getAttribute('aria-pressed') : null,
    people: rows.length, first: rows.slice(0, 4).map(r => (r.querySelector('[data-testid^="bal-name-"]')?.textContent || r.dataset.testid).replace(/\s+/g, ' ').trim()), page: window.CURPAGE ?? null,
    focus: document.activeElement ? (document.activeElement.getAttribute('data-testid') || document.activeElement.id || document.activeElement.tagName) : null }
})

/* the week's three search boxes */
export const weekBox = (s, id) => s.page.evaluate(id => { const e = [...document.querySelectorAll('#' + id)].find(n => n.getBoundingClientRect().width > 1); return e ? e.value : null }, id)

/* the phone's keyboard cannot be seen on the test browser; "keys up" = the box focused */
export async function focusBox(s, sel) { await s.page.locator(sel).filter({ visible: true }).first().focus() }

/* a posting out through the Leave War (copied in part from n278/sc-world.mjs, onto the c299 presses) */
export async function postOut(s, cs, outcome) {
  const P = s.page
  await A.go(s, 'leavewar'); await sleep(1500)
  if (await shown(s, TT('lw-tab-grid'))) await press(s, TT('lw-tab-grid'), null, 800)
  const pid = await P.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, cs)
  if (!pid) { say('  postOut: no person', cs); return { ok: false, why: 'no person ' + cs } }
  const cell = TT(`cell-${pid}-${TODAY}`)
  for (let i = 0; i < 3 && !(await shown(s, cell)); i++) await press(s, TT('month-' + MON), null, 1200)
  if (!(await shown(s, cell))) { await shot(s, cs + '-nocell'); return { ok: false, why: 'no cell ' + cell } }
  await press(s, cell, null, 800)
  if (!(await shown(s, TT('bid-more')))) { await shot(s, cs + '-nomore'); return { ok: false, why: 'no more-actions' } }
  await press(s, TT('bid-more'), null, 500)
  await press(s, TT('bid-postout'), null, 700)
  if (!(await shown(s, TT('po-' + outcome)))) { await shot(s, cs + '-nochip'); return { ok: false, why: 'no chip ' + outcome } }
  if ((await pressed(s, TT('po-' + outcome))) !== 'true') await press(s, TT('po-' + outcome), null, 400)
  const d0 = await P.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  if (d0 !== TODAY) {
    await press(s, TT('po-date'), null, 600)
    if (await shown(s, TT('dcal-day-' + TODAY))) await press(s, TT('dcal-day-' + TODAY), null, 600)
    else if (await shown(s, `.dcal button[data-iso="${TODAY}"]`)) await press(s, `.dcal button[data-iso="${TODAY}"]`, null, 600)
  }
  const d1 = await P.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  await press(s, TT('po-confirm'), null, 900)
  await sleep(1500)
  if (await shown(s, '[data-testid="bid-cancel"]')) { await P.keyboard.press('Escape'); await sleep(400) }
  say('  posted', cs, outcome, 'date', d0, '->', d1)
  return { ok: d1 === TODAY, d0, d1 }
}
export const res = () => A.results
export { sleep, say }

/* a frame recorder for Balances: every rAF and mutation, the bar's number, the box, the pressed view, the rows' count and first names */
export const recBal = s => s.page.evaluate(() => {
  const log = []
  const vis = e => !!e && e.getBoundingClientRect().width > 1 && e.getBoundingClientRect().height > 1
  const read = why => {
    const b = [...document.querySelectorAll('[data-testid="bal-search"]')].find(vis)
    const bar = [...document.querySelectorAll('#sqnMenuBtn, .topbar .mark, .drawer-sqn .mark, #drawerSqnBtn')].find(vis)
    const rows = [...document.querySelectorAll('[data-testid^="bal-row-"]')].filter(vis)
    const vt = document.querySelector('[data-testid="bal-view-taken"]')
    const e = { t: Math.round(performance.now()), why, page: window.CURPAGE ?? null, bar: bar ? ((bar.textContent || '').match(/\d{3}/) || [null])[0] : null, box: b ? b.value : null, taken: vt ? vt.getAttribute('aria-pressed') : null, n: rows.length, first: rows.slice(0, 3).map(r => (r.querySelector('[data-testid^="bal-name-"]')?.textContent || r.dataset.testid).replace(/\s+/g, ' ').trim()).join(',') }
    const l = log[log.length - 1]
    if (!l || l.page !== e.page || l.bar !== e.bar || l.box !== e.box || l.taken !== e.taken || l.n !== e.n || l.first !== e.first) log.push(e)
  }
  const mo = new MutationObserver(() => read('mut')); mo.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true })
  let on = true; const raf = () => { if (!on) return; read('raf'); requestAnimationFrame(raf) }; requestAnimationFrame(raf)
  read('start')
  window.__brec = { log, stop: () => { on = false; mo.disconnect(); return log } }
})
export const recStop = s => s.page.evaluate(() => window.__brec ? window.__brec.stop() : [])
export const short = l => l.map(e => `${e.t}|${e.page}|bar${e.bar}|box"${e.box}"|taken${e.taken}|n${e.n}|${e.first}`)
export const toBal = async (s, name = null) => { await A.go(s, 'leavewar'); await sleep(1200); if (!(await shown(s, TT('bal-view-bal')))) await press(s, TT('lw-tab-balances'), name, 800); return bal(s) }
/* type in Balances' search; phone: the magnifier pressed first, the box left focused (keys up) */
export async function balType(s, text) {
  if (s.phone && !(await shown(s, TT('bal-search')))) { await press(s, TT('bal-search-open'), null, 500) }
  await A.typeIn(s, TT('bal-search'), text); await sleep(400)
  return bal(s)
}
