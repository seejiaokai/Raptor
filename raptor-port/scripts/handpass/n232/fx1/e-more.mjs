// e-more - walker E's own helpers for U5 (chat 232, 2 Dec 26), on top of e-lib (a copy of chat 230's u5-lib).
// The page read in order, the groups (Outgoing, Incoming, From other squadrons, View only), the posting sheet and the
// archive/restore presses copied from chat 230's u5-stage.mjs, the Add form, the Filter ticks, crops. Every set-up is a
// press; nothing writes stored data by hand.
import { resolve } from 'node:path'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { tap, sleep, say, FACT, go, users, shot, noteNow, TMP, OUT, loc, usersRead, openRow } from './e-lib.mjs'
export const TT = id => `[data-testid="${id}"]`
export const vis = (w, s) => w.page.locator(s).filter({ visible: true })
export const sgDay = (plus = 0) => { const sg = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' })); sg.setDate(sg.getDate() + plus); return `${sg.getFullYear()}-${String(sg.getMonth() + 1).padStart(2, '0')}-${String(sg.getDate()).padStart(2, '0')}` }
export const TODAY = sgDay(0)
export const st = n => JSON.parse(readFileSync(resolve(TMP, n + '.json'), 'utf8'))
export const save = async (w, n) => { writeFileSync(resolve(TMP, n + '.json'), JSON.stringify(await w.ctx.storageState())); say('  saved world', n) }
export const has = n => existsSync(resolve(TMP, n + '.json'))

/* the page, top to bottom: every drawn heading, line, rule and row of the Users page, with its box */
export const layout = w => w.page.evaluate(() => {
  const root = document.querySelector('#page-admin')
  const shown = e => { const r = e.getBoundingClientRect(); return r.width > 1 && (r.height > 1 || e.tagName === 'HR') && getComputedStyle(e).visibility !== 'hidden' }
  const t = e => (e?.textContent || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim()
  const sel = ['#accTop', '#accAddBlock > h4', '#accWaitHead', '#admNoWaiting', '.acc-row.req', 'hr.adm-sep', '#accNoMatch', '.od-head h4', '#accShowing', '#accArchToggle',
    '.od-ghead', '.od-gline', '#accViewToggle', '[data-fold]', '.acc-row[data-person]', '.od-cols']
  const els = [...root.querySelectorAll(sel.join(','))].filter(shown)
  const grpOf = e => { const g = e.closest('#accOutgoing,#accIncoming,#accOthers,#accArchived,[data-testid="acc-folds"],[data-testid="acc-groups"]'); if (!g) return ''; if (e.closest('#accViewOnly')) return 'viewonly'; return g.id || g.dataset.testid }
  return els.map(e => {
    const r = e.getBoundingClientRect()
    let k = e.matches('.acc-row') ? 'row' : e.matches('hr') ? 'rule' : e.matches('.od-cols') ? 'cols' : e.matches('#accTop') ? 'top' : 'head'
    let words = k === 'row' ? t(e.querySelector('.acc-name')) + ' | ' + t(e.querySelector('.acc-sub')) + (e.querySelector('.od-po') ? ' | tag:' + t(e.querySelector('.od-po')) : '') + (e.querySelector('.acc-edit') ? ' | OPEN' : '') : k === 'top' ? '' : t(e)
    if (k === 'row') { const bdg = e.querySelector('.ub'); if (bdg && shown(bdg)) words += ' | badge:' + t(bdg) }
    return { k, g: grpOf(e), words: words.slice(0, 160), y: Math.round(r.top + scrollY), b: Math.round(r.bottom + scrollY), h: Math.round(r.height) }
  })
})
export const layoutText = L => L.filter(x => x.k !== 'top').map(x => (x.k === 'row' ? '    ' : '') + (x.k === 'rule' ? '----' : x.k === 'cols' ? '[cols]' : x.words) + (x.g && x.k !== 'row' ? ` {${x.g}}` : '')).join('\n')
export async function logLayout(w, tag) { const L = await layout(w); say(`LAYOUT ${tag}\n` + layoutText(L)); return L }
/* the groups' own read */
export const groups = w => w.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const t = e => (e?.textContent || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim()
  const rd = (boxSel, listSel) => {
    const box = document.querySelector(boxSel); if (!shown(box)) return null
    const head = box.querySelector('.od-ghead button, #accViewToggle')
    const list = box.querySelector(listSel)
    return { words: t(head), open: head?.getAttribute('aria-expanded') === 'true', nomatch: shown(box.querySelector(':scope > .od-gnomatch')) , line: t([...box.querySelectorAll(':scope > .od-gline:not(.od-gnomatch)')].find(shown)),
      rows: list ? [...list.querySelectorAll(':scope > .acc-row[data-person]')].filter(shown).map(r => ({ pid: r.dataset.person, name: t(r.querySelector('.acc-name')), sub: t(r.querySelector('.acc-sub')), tag: t(r.querySelector('.od-po')), open: !!r.querySelector('.acc-edit'), badge: t(r.querySelector('.ub')), dots: [...r.querySelectorAll(':scope > .od-c i')].map(i => i.className || 'grey').join('/'), you: !!r.querySelector('.acc-tag.you'), sqn: t(r.querySelector('.acc-sqn')) })) : [] }
  }
  return { out: rd('#accOutgoing', '#accOutList'), inc: rd('#accIncoming', '#accInList'), oth: rd('#accOthers', '#accOtherList'), vo: rd('#accViewOnly', '#accViewList') }
})
export const G = { out: 'outgoing', inc: 'incoming', oth: 'others', vo: 'viewonly' }
export const gBtn = g => `#page-admin [data-group="${g}"]`
export async function foldG(w, g, ms = 600) { await tap(w, gBtn(g), ms) }
export async function setG(w, g, open) { const b = w.page.locator(gBtn(g)).first(); if (!(await b.count())) return false; if ((await b.getAttribute('aria-expanded')) === 'true' !== open) await tap(w, b, 600); return true }
/* a man's row anywhere on the page, by group */
export const rowIn = (pid, g) => g === 'people' ? `#page-admin [data-testid="acc-groups"] .acc-row[data-person="${pid}"] .acc-tap`
  : g === 'out' ? `#accOutList .acc-row[data-person="${pid}"] .acc-tap` : g === 'inc' ? `#accInList .acc-row[data-person="${pid}"] .acc-tap`
  : g === 'oth' ? `#accOtherList .acc-row[data-person="${pid}"] .acc-tap` : g === 'vo' ? `#accViewList .acc-row[data-person="${pid}"] .acc-tap`
  : g === 'arch' ? `#accArchList .acc-row[data-person="${pid}"] .acc-tap` : `#page-admin [data-testid="acc-folds"] [data-unit="${g}"] .acc-row[data-person="${pid}"] .acc-tap`
export const pidByName = (w, cs) => w.page.evaluate(cs => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === cs)?.dataset.person ?? null, cs)
/* Filter */
export async function filterOpen(w, open = true) { const b = w.page.locator('#accFilter'); if ((await b.getAttribute('aria-expanded')) === 'true' !== open) await tap(w, '#accFilter', 400) }
export async function tick(w, key, on = true) {
  await filterOpen(w, true)
  const c = w.page.locator(`[data-ftick="${key}"]`).first()
  if ((await c.getAttribute('aria-pressed')) === 'true' !== on) await tap(w, c, 400)
}
export async function clearAll(w) { await filterOpen(w, true); await tap(w, '#accFilterClear', 400); await filterOpen(w, false) }
/* a picture cropped to the union of the drawn boxes of some selectors (page coordinates, full page), or the page top */
export async function crop(w, name, sels, pad = 10) {
  const box = await w.page.evaluate(sels => {
    let x1 = 1e9, y1 = 1e9, x2 = -1, y2 = -1
    for (const s of sels) for (const e of document.querySelectorAll(s)) { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue; x1 = Math.min(x1, r.left); y1 = Math.min(y1, r.top + scrollY); x2 = Math.max(x2, r.right); y2 = Math.max(y2, r.bottom + scrollY) }
    return x2 < 0 ? null : { x: x1, y: y1, w: x2 - x1, h: y2 - y1, sw: document.documentElement.scrollWidth }
  }, [].concat(sels))
  const file = resolve(OUT, `${name}.png`)
  if (!box) { await w.page.screenshot({ path: file }); return `${name}.png` }
  const x = Math.max(0, box.x - pad), y = Math.max(0, box.y - pad)
  await w.page.screenshot({ path: file, fullPage: true, clip: { x, y, width: Math.min(box.sw, box.x + box.w + pad) - x, height: box.h + 2 * pad } })
  return `${name}.png`
}
/* the users panel from the top row to the last drawn thing, full page */
export const PANEL = ['#accTop', '#page-admin [data-testid="acc-groups"]', '#accWaitHead', '#accOthers', '#accOutgoing', '#accIncoming', '#accArchived', '[data-testid="acc-folds"]', '#accNoMatch', '#accAddBlock', '#accShowing', '#page-admin .od-head']
export const panelPic = (w, name) => crop(w, name, PANEL)

/* the date calendar opened from its box: months forward until the day shows */
export async function pickDate(w, boxSel, iso) {
  await tap(w, boxSel, 600)
  for (let i = 0; i < 4; i++) {
    const d = vis(w, `.dcal-card [data-iso="${iso}"]`)
    if (await d.count()) { await tap(w, d.first(), 600); return true }
    const nx = vis(w, '.dcal-card .dcal-nav[aria-label="Next month"]')
    if (!(await nx.count())) break
    await tap(w, nx.first(), 400)
  }
  say('  pickDate: no day', iso); return false
}
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
/* the Leave War's posting sheet (chat 230's u5-stage, unchanged but the outcome null = none chosen, and the sheet pictured) */
export async function postOut(w, cs, outcome, iso, picName = null) {
  const P = w.page
  await go(w, 'leavewar'); await sleep(1500)
  if (await vis(w, TT('lw-tab-grid')).count()) await tap(w, TT('lw-tab-grid'), 800)
  const pid = await P.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, cs)
  if (!pid) return { ok: false, why: 'no person ' + cs }
  const cell = TT(`cell-${pid}-${TODAY}`)
  const mon = MON[Number(TODAY.slice(5, 7)) - 1]
  for (let i = 0; i < 3 && !(await vis(w, cell).count()); i++) await tap(w, TT('month-' + mon), 1200)
  if (!(await vis(w, cell).count())) { return { ok: false, why: 'no cell ' + cell } }
  await tap(w, cell, 800)
  await tap(w, TT('bid-more'), 500)
  await tap(w, TT('bid-postout'), 700)
  for (const o of ['overseas', 'sans', 'delete']) {
    const chip = vis(w, TT('po-' + o)).first()
    if (!(await chip.count())) continue
    const on = (await chip.getAttribute('aria-pressed')) === 'true'
    if (on !== (o === outcome)) await tap(w, chip, 400)
  }
  const d0 = await P.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  if (d0 !== iso) await pickDate(w, TT('po-date'), iso)
  const d1 = await P.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  const line = (await P.locator(TT('po-line')).first().innerText().catch(() => '')).replace(/\s+/g, ' ')
  const sheetText = (await P.locator('.bid-sheet, [role="dialog"]').filter({ visible: true }).first().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 600)
  let pic = null
  if (picName) pic = await shot(w, picName)
  await tap(w, TT('po-confirm'), 900)
  let delCard = null
  if (outcome === 'delete' && await vis(w, TT('po-delete-go')).count()) {
    delCard = (await vis(w, TT('po-delete-go')).first().locator('xpath=ancestor::*[contains(@class,"card") or @role="dialog"][1]').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300)
    await tap(w, TT('po-delete-go'), 1200)
  }
  const note = await noteNow(w)
  if (await vis(w, '[data-testid="bid-cancel"]').count()) { await P.keyboard.press('Escape'); await sleep(400) }
  const r = { cs, outcome, d0, d1, ok: d1 === iso, line, note, delCard, pic, sheetText }
  FACT('posted', r)
  return r
}
/* the Leave War: open a man's posted-out sheet on his posting day (the greyed day), return what it shows */
export async function openPosting(w, cs, iso) {
  const P = w.page
  await go(w, 'leavewar'); await sleep(1500)
  if (await vis(w, TT('lw-tab-grid')).count()) await tap(w, TT('lw-tab-grid'), 800)
  const pid = await P.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, cs)
  if (!pid) return { ok: false, why: 'no person ' + cs }
  const cell = TT(`cell-${pid}-${iso}`)
  const mon = MON[Number(iso.slice(5, 7)) - 1]
  for (let i = 0; i < 3 && !(await vis(w, cell).count()); i++) await tap(w, TT('month-' + mon), 1200)
  if (!(await vis(w, cell).count())) return { ok: false, why: 'no cell ' + cell }
  await tap(w, cell, 900)
  const sheet = vis(w, TT('postout-sheet'))
  if (!(await sheet.count())) { const any = (await P.locator('[data-testid$="-sheet"], [role="dialog"]').filter({ visible: true }).first().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 200); return { ok: false, why: 'no posted-out sheet; showing: ' + any } }
  return { ok: true, pid, text: (await sheet.first().innerText()).replace(/\s+/g, ' ').slice(0, 400) }
}
export async function undoPosting(w) { const b = vis(w, TT('postout-undo')); if (!(await b.count())) return { ok: false, why: 'no Undo post out on the sheet' }; await tap(w, b.first(), 1000); const note = await noteNow(w); if (await vis(w, TT('postout-cancel')).count()) await tap(w, TT('postout-cancel'), 500); return { ok: true, note } }
export async function archive(w, cs, where = 'people') {
  await users(w)
  const pid = await pidByName(w, cs)
  await tap(w, rowIn(pid, where), 700)
  await tap(w, '#accEdArchive', 900)
  let dlg = null
  if (await vis(w, '#dlgOk').count()) { dlg = (await w.page.locator('#dlg, .dlg, [role="dialog"]').filter({ visible: true }).first().innerText().catch(() => '')).replace(/\s+/g, ' '); await tap(w, '#dlgOk', 900) }
  const note = await noteNow(w)
  FACT('archived', { cs, dlg, note })
  await sleep(2500)
  return { pid, dlg, note }
}
export async function restore(w, cs, iso, pid = null) {
  await users(w)
  pid = pid || await pidByName(w, cs)
  if ((await w.page.getAttribute('#accArchToggle', 'aria-expanded')) !== 'true') await tap(w, '#accArchToggle', 700)
  await tap(w, `#accArchList .acc-row[data-person="${pid}"] .acc-tap`, 700)
  if (iso) await pickDate(w, '#accArPostIn', iso)
  await tap(w, '#accArRestore', 1200)
  let dlg = null
  if (await vis(w, '#dlgOk').count()) { dlg = (await w.page.locator('#dlg, .dlg, [role="dialog"]').filter({ visible: true }).first().innerText().catch(() => '')).replace(/\s+/g, ' '); await tap(w, '#dlgOk', 900) }
  const note = await noteNow(w)
  FACT('restored', { cs, iso, dlg, note })
  return { pid, note, dlg }
}
export async function archiveRestore(w, cs, iso) { const a = await archive(w, cs); return restore(w, cs, iso, a.pid) }
/* "+ Add a person" through its form */
export async function addPerson(w, { cs, ini, seat = 'Pilot', cat = 'B', name = '', role = null, postIn = null, press = true }) {
  const p = w.page
  if (!(await vis(w, '#accAddBlock').count())) await tap(w, '#accAddOpen', 700)
  await p.fill('#accAddCs', cs); await p.fill('#accAddIni', ini)
  const sv = await p.evaluate(seat => [...document.querySelector('#accAddSeat').options].find(o => new RegExp('^' + seat, 'i').test(o.textContent))?.value, seat)
  await p.selectOption('#accAddSeat', sv); await p.selectOption('#accAddCat', cat).catch(() => {})
  if (name) { await p.fill('#accAddName', name); await sleep(300) }
  if (role) await p.selectOption('#accAddRole', { label: role })
  if (postIn) await pickDate(w, '#accAddPostIn', postIn)
  if (!press) return null
  await tap(w, '#accAdd', 1200)
  const note = await noteNow(w)
  FACT('added', { cs, postIn, note })
  return note
}
/* a press at a control's middle by the mouse (a greyed button refuses a locator click) */
export async function mouseAt(w, sel, ms = 600) { const l = w.page.locator(sel).filter({ visible: true }).first(); await l.scrollIntoViewIfNeeded().catch(() => {}); const b = await l.boundingBox(); await w.page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await sleep(ms) }
export const bellLines = w => w.page.evaluate(() => [...document.querySelectorAll('.bell-item, .notice, [data-notice]')].map(e => e.textContent.replace(/\s+/g, ' ').trim()).slice(0, 20))
