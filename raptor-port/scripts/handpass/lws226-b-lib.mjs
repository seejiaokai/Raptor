// lws226-b-lib.mjs — walker B's reads (chat 226's FULL check, PR 875), on top of walker A's driver (lws226-a-lib.mjs:
// worlds, sign-in on REAL storage, Inputs filing). Every read here reads one drawn element; every picture is numbered per
// attempt folder. Import AFTER setting process.env.OUT (the A driver reads it once, at import).
import { appendFileSync } from 'node:fs'
import path from 'node:path'
const L = await import('./lws226-a-lib.mjs')
export { L }
export const { T, sleep, note, shot } = L

/* the grid of JAN - DEC 26, Grid tab */
export async function grid(S) {
  const P = S.P
  if (!(await P.locator(T('war-picker')).isVisible().catch(() => false))) await L.toWar(S)
  await P.locator(T('lw-tab-grid')).click().catch(() => {}); await sleep(300)
  const l = await L.readList(P)
  if (l && l.value !== 'y2026') { await L.choose(S, 'y2026'); await sleep(500) }
}
export async function toCell(S, pid, iso) {
  await grid(S)
  await S.P.evaluate(([p, d]) => document.querySelector(`[data-testid="cell-${p}-${d}"]`)?.scrollIntoView({ block: 'center', inline: 'center' }), [pid, iso]); await sleep(350)
}
/* a cell as drawn: every box with a width — its words, its place in the cell (top/height), colour, letter size; and the shape */
export const readCell = (P, pid, iso) => P.evaluate(([p, d]) => {
  const c = document.querySelector(`[data-testid="cell-${p}-${d}"]`); if (!c) return null
  const r = c.getBoundingClientRect()
  const boxes = [...c.querySelectorAll('*')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 3 && b.height > 3 && e.textContent.trim() && ![...e.children].some(k => k.textContent.trim() === e.textContent.trim() && k.getBoundingClientRect().width > 3) }).map(e => {
    const b = e.getBoundingClientRect(), cs = getComputedStyle(e)
    let host = e; while (host.parentElement && host.parentElement !== c && getComputedStyle(host).backgroundColor === 'rgba(0, 0, 0, 0)') host = host.parentElement
    const hb = host.getBoundingClientRect(), hcs = getComputedStyle(host)
    const rg = document.createRange(); rg.selectNodeContents(e); const tr = rg.getBoundingClientRect()
    return { t: e.textContent.trim(), cls: (host.className || '').toString().slice(0, 60), top: Math.round(hb.top - r.top), h: Math.round(hb.height), w: Math.round(hb.width), bg: hcs.backgroundColor, fs: cs.fontSize,
      textIn: tr.left >= hb.left - 0.5 && tr.right <= hb.right + 0.5 && tr.top >= hb.top - 1 && tr.bottom <= hb.bottom + 1, tw: +tr.width.toFixed(1), th: +tr.height.toFixed(1) }
  })
  const shape = boxes.map(b => b.h >= r.height * 0.7 ? 'WHOLE' : (b.top + b.h / 2 < r.height / 2 ? 'TOP' : 'BOTTOM')).join('+') || 'EMPTY'
  return { text: c.textContent.trim(), ch: Math.round(r.height), cw: Math.round(r.width), cls: c.className, shape, boxes }
}, [pid, iso])
/* LVE beside his name (the grid's figure box) */
export const readLve = (P, pid) => P.evaluate(p => { const b = document.querySelector(`[data-testid="bal-${p}"]`); return b ? { fb: b.querySelector('.fb')?.textContent.trim(), fu: b.querySelector('.fu')?.textContent.trim() ?? null, title: b.title } : null }, pid)
/* Manning rows for a date (opened) */
export async function manning(S, iso) {
  const P = S.P
  const open = await P.evaluate(() => document.querySelector('[data-testid="counts-toggle"]')?.getAttribute('aria-expanded'))
  if (open === 'false') { await P.locator(T('counts-toggle')).click(); await sleep(400) }
  return P.evaluate(d => Object.fromEntries([...document.querySelectorAll(`[data-testid^="count-"][data-testid$="-${d}"]`)].map(td => [td.dataset.testid.replace('count-', '').replace('-' + d, ''), td.textContent.trim() + (td.className.match(/amber|red|warn/) ? '(' + td.className.match(/amber|red|warn/)[0] + ')' : '')])), iso)
}
/* the day panel from the date heading: its figures, its Away lines (each line's words as drawn), a picture of it */
export async function dayPanel(S, iso, label, pids = []) {
  const P = S.P
  await grid(S)
  const head = P.locator(T(`head-${iso}`))
  await head.scrollIntoViewIfNeeded().catch(() => {})
  if (S.phone) await head.tap(); else await head.click()
  await P.waitForSelector(T('win-lwday'), { timeout: 5000 }).catch(() => {})
  await sleep(500)
  const d = await P.evaluate(pids => {
    const w = document.querySelector('[data-testid="win-lwday"]'); if (!w) return null
    const figs = Object.fromEntries([...w.querySelectorAll('[data-testid^="lwday-fig-"]')].map(e => [e.dataset.testid.slice(10), e.querySelector('.dl-fig')?.textContent.trim()]))
    const vis = e => [...e.querySelectorAll('*')].filter(k => !k.children.length && k.getBoundingClientRect().width > 1 && k.textContent.trim()).map(k => k.textContent.trim()).join(' · ')
    const away = Object.fromEntries([...w.querySelectorAll('[data-testid^="lwday-away-"]')].filter(e => e.dataset.testid !== 'lwday-away-h').map(e => [e.dataset.testid.slice(11), vis(e) + '  ⟨drawn as: ' + e.innerText.replace(/\s+/g, ' ').trim() + '⟩']))
    return { title: w.getAttribute('aria-label'), awayH: w.querySelector('[data-testid="lwday-away-h"]')?.textContent.trim(), figs, away, note: w.querySelector('.lwday-note')?.textContent.trim() ?? null }
  }, pids)
  const pic = label ? await shotWin(S, label, T('win-lwday')) : null
  await P.locator(T('win-lwday-x')).click().catch(() => {}); await sleep(250)
  return { ...d, pic }
}
/* a picture of one window (its box plus a margin) — or the whole screen when it is not found */
export async function shotWin(S, label, sel) {
  const P = S.P
  const b = await P.locator(sel).first().boundingBox().catch(() => null)
  if (!b) return L.shot(S, label)
  const vp = await P.evaluate(() => ({ w: innerWidth, h: innerHeight }))
  const x = Math.max(0, b.x - 8), y = Math.max(0, b.y - 8)
  return L.shot(S, label, { clip: { x, y, width: Math.min(vp.w - x, b.width + 16), height: Math.min(vp.h - y, b.height + 16) } })
}
/* a picture of the grid around a cell: the names column to the cell, three rows above and below */
export async function shotCell(S, pid, iso, label) {
  const P = S.P
  await toCell(S, pid, iso)
  const r = await P.evaluate(([p, d]) => { const c = document.querySelector(`[data-testid="cell-${p}-${d}"]`); const b = c.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height } }, [pid, iso])
  const vp = await P.evaluate(() => ({ w: innerWidth, h: innerHeight }))
  const x = 0, y = Math.max(0, r.y - r.h * 6 - 60)
  return L.shot(S, label, { clip: { x, y, width: Math.min(vp.w, r.x + r.w * 6), height: Math.min(vp.h - y, r.h * 13 + 60) } })
}
/* Balances page, one row, both views: every drawn figure keyed by its own testid where it has one */
export async function balRow(S, pid, label) {
  const P = S.P
  await L.toWar(S).catch(() => {})
  await P.locator(T('lw-tab-balances')).click(); await sleep(500)
  const rd = () => P.evaluate(p => {
    const r = document.querySelector(`[data-testid="bal-row-${p}"]`); if (!r) return null
    r.scrollIntoView({ block: 'center' })
    const o = {}; let i = 0
    for (const e of r.querySelectorAll('td, span, input, button')) {
      if (e.getBoundingClientRect().width <= 1) continue
      if (e.tagName !== 'INPUT' && e.children.length) continue
      const v = e.tagName === 'INPUT' ? e.value : e.textContent.trim(); if (!v) continue
      o[e.dataset.testid ? e.dataset.testid.replace('-' + p, '') : '#' + (i++)] = v
    }
    return o
  }, pid)
  await P.locator(T('bal-view-bal')).click(); await sleep(250)
  const bal = await rd()
  const p1 = label ? await L.shot(S, `${label}-balances`) : null
  await P.locator(T('bal-view-taken')).click(); await sleep(250)
  const taken = await rd()
  const p2 = label ? await L.shot(S, `${label}-daystaken`) : null
  await P.locator(T('bal-view-bal')).click(); await sleep(150)
  await P.locator(T('lw-tab-grid')).click(); await sleep(300)
  return { bal, taken, pics: [p1, p2].filter(Boolean) }
}
/* type a man's Official bal (LVE) on the Balances page */
export async function setOfficial(S, pid, v, fig = 'LVE') {
  const P = S.P
  await L.toWar(S).catch(() => {})
  await P.locator(T('lw-tab-balances')).click(); await sleep(400)
  await P.locator(T('bal-view-bal')).click(); await sleep(200)
  const b = P.locator(T(`bal-${fig}-${pid}`))
  await b.scrollIntoViewIfNeeded(); await b.click(); await b.fill(String(v)); await b.press('Enter'); await sleep(400)
  const got = await b.inputValue().catch(() => null)
  await P.locator(T('lw-tab-grid')).click(); await sleep(300)
  return got
}
/* the person window from his name on Balances: its tiles and its leave lines, as drawn */
export async function personWin(S, pid, label, { from = 'balances' } = {}) {
  const P = S.P
  await L.toWar(S).catch(() => {})
  if (from === 'balances') { await P.locator(T('lw-tab-balances')).click(); await sleep(500); const n = P.locator(T(`bal-name-${pid}`)); await n.scrollIntoViewIfNeeded(); if (S.phone) await n.tap(); else await n.click() }
  else if (from === 'grid') { await grid(S); const n = P.locator(T(`person-${pid}`)); await n.scrollIntoViewIfNeeded(); if (S.phone) await n.tap(); else await n.click() }
  else if (from === 'my') { const n = P.locator(T('my-leave')); if (S.phone) await n.tap(); else await n.click() }
  await P.waitForSelector(T('person-window'), { timeout: 5000 }).catch(() => {}); await sleep(600)
  const r = await P.evaluate(() => {
    const w = document.querySelector('[data-testid="person-window"]'); if (!w) return null
    const lines = [...w.querySelectorAll('.ll-row, [data-testid^="pw-leave"], li')].filter(e => e.getBoundingClientRect().width > 1).map(e => [...e.querySelectorAll('*')].filter(k => !k.children.length && k.getBoundingClientRect().width > 1 && k.textContent.trim()).map(k => k.textContent.trim()).join(' · '))
    return { text: w.innerText.replace(/\s+/g, ' ').slice(0, 700), lines }
  })
  let pic = null
  if (label) {
    /* bring the December lines into sight before the picture */
    await P.evaluate(() => { const w = document.querySelector('[data-testid="person-window"]'); const e = w && [...w.querySelectorAll('*')].find(k => !k.children.length && /Dec/.test(k.textContent) && k.getBoundingClientRect().width > 1); e?.scrollIntoView({ block: 'center' }) }); await sleep(300)
    pic = await shotWin(S, label, T('person-window'))
  }
  await P.keyboard.press('Escape'); await sleep(300)
  if (await P.locator(T('person-window')).isVisible().catch(() => false)) await P.locator(`${T('person-window')} .x, ${T('person-window')} button[aria-label^="Close"]`).first().click().catch(() => {})
  await sleep(200)
  return { ...r, pic }
}

/* file one input on the Inputs page (walker A's recipe, with the refusal read when the window stays open) */
export async function file(S, f) {
  const P = S.P
  await P.evaluate(() => window.go('inputs')); await sleep(800)
  await P.locator('#inListBtn').click(); await sleep(250)
  if (await P.locator('[data-testid="win-inputedit"]').count()) await P.locator('#inpEditCancel').click()
  const before = await P.evaluate(() => window.INPUTS.map(r => String(r.iid)))
  await P.locator('#inNew').click(); await P.waitForSelector('#inpEditSave')
  await P.selectOption('#inpEditType', f.type)
  if (f.person) await P.selectOption('#inpEditPerson', f.person)
  for (let i = 0; i < 36 && !(await P.locator(`#inpEdCal [data-iso="${f.iso}"]`).count()); i++) {
    const at = await P.locator('[data-testid="inpEdCal"]').getAttribute('data-month')
    await P.locator(`#inpEdCal button[aria-label="${at < f.iso.slice(0, 7) ? 'Next' : 'Previous'} month"]`).click(); await sleep(350)
  }
  await P.locator(`#inpEdCal [data-iso="${f.iso}"]`).click()
  if (f.endIso) await P.locator(`#inpEdCal [data-iso="${f.endIso}"]`).click()
  const span = f.span ?? 'all'
  if (await P.locator('#inpEditSpan').count()) await P.locator(`#inpEditSpan [data-span="${span}"]`).click()
  if (f.goes) await P.locator(`[data-testid="inpEdit-goes-${f.goes}"]`).click()
  if (span === 'custom' || f.goes) {
    if (f.goes && await P.locator('#inpEditAllday').isChecked().catch(() => false)) await P.locator('#inpEditAllday').uncheck()
    await P.locator('#inpEditStart').fill(f.start); await P.locator('#inpEditEnd').fill(f.end)
  }
  if (f.pic) await L.shot(S, f.pic)
  await P.locator('#inpEditSave').click()
  const nd = P.locator('[data-testid="docconf-nodoc"]')
  await nd.waitFor({ state: 'visible', timeout: 1500 }).then(() => nd.click(), () => {})
  await sleep(800)
  const after = await P.evaluate(() => window.INPUTS.map(r => ({ iid: String(r.iid), type: r.type, person: r.person ?? r.pid, s: r.sTime, e: r.eTime, half: r.half, allday: r.allday, date: r.date ?? r.d })))
  const made = after.filter(r => !before.includes(r.iid))
  let refusal = null, refusalPic = null
  if (!made.length && await P.locator('[data-testid="win-inputedit"]').isVisible().catch(() => false)) {
    refusal = await P.evaluate(() => { const w = document.querySelector('[data-testid="win-inputedit"]'); return [...w.querySelectorAll('.err, .warn, [role=alert], .inp-err, .msg, p')].filter(e => e.getBoundingClientRect().width > 1 && e.textContent.trim()).map(e => e.textContent.trim()).join(' | ') })
    refusalPic = await L.shot(S, (f.pic || 'file') + '-refused')
    await P.locator('#inpEditCancel').click().catch(() => {}); await sleep(300)
  }
  return { made, refusal, refusalPic }
}
/* an input's line on the Inputs list: open it (name side), return its window's state; leave it open */
export async function openInput(S, iid) {
  const P = S.P
  await P.evaluate(() => window.go('inputs')); await sleep(700)
  await P.locator('#inListBtn').click(); await sleep(300)
  const pt = await P.evaluate(i => { const e = [...document.querySelectorAll(`[data-iid="${i}"]`)].find(e => e.getBoundingClientRect().width > 0); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + Math.min(60, r.width * 0.15), y: r.top + Math.min(r.height / 2, 17), row: e.innerText.replace(/\s+/g, ' ') } }, iid)
  if (!pt) return null
  if (S.phone) await P.touchscreen.tap(pt.x, pt.y); else await P.mouse.click(pt.x, pt.y)
  await sleep(700)
  const w = await P.evaluate(() => { const w = document.querySelector('[data-testid="win-inputedit"]'); if (!w) return null; return { type: document.querySelector('#inpEditType')?.value, span: [...document.querySelectorAll('#inpEditSpan [data-span]')].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.span).join(','), s: document.querySelector('#inpEditStart')?.value ?? null, e: document.querySelector('#inpEditEnd')?.value ?? null } })
  return { row: pt.row, win: w }
}
/* edit an input's start/end or kind and save; returns the stored record after */
export async function editInput(S, iid, ch, pic) {
  const P = S.P
  const o = await openInput(S, iid)
  if (!o?.win) return { ok: false, why: 'window did not open', o }
  if (ch.type) await P.selectOption('#inpEditType', ch.type)
  if (ch.span) await P.locator(`#inpEditSpan [data-span="${ch.span}"]`).click()
  if (ch.start) await P.locator('#inpEditStart').fill(ch.start)
  if (ch.end) await P.locator('#inpEditEnd').fill(ch.end)
  if (pic) await L.shot(S, pic)
  await P.locator('#inpEditSave').click()
  const nd = P.locator('[data-testid="docconf-nodoc"]')
  await nd.waitFor({ state: 'visible', timeout: 1500 }).then(() => nd.click(), () => {})
  await sleep(800)
  let refusal = null
  if (await P.locator('[data-testid="win-inputedit"]').isVisible().catch(() => false)) {
    refusal = await P.evaluate(() => { const w = document.querySelector('[data-testid="win-inputedit"]'); return [...w.querySelectorAll('*')].filter(e => !e.children.length && e.getBoundingClientRect().width > 1 && /clash|over|already|can't|cannot|holds|refus/i.test(e.textContent)).map(e => e.textContent.trim()).join(' | ') })
    if (pic) await L.shot(S, pic + '-stayed')
    await P.locator('#inpEditCancel').click().catch(() => {}); await sleep(300)
  }
  const rec = await P.evaluate(i => { const r = window.INPUTS.find(r => String(r.iid) === i); return r ? { type: r.type, s: r.sTime, e: r.eTime, half: r.half, allday: r.allday } : null }, iid)
  return { ok: !refusal, refusal, rec, before: o }
}

/* one case: read the cell, LVE and day panel before; file; read after; pictures of the cell and the day panel */
export async function kase(S, c) {
  const P = S.P
  await grid(S)
  const pre = { cell: await readCell(P, c.pid, c.iso), lve: await readLve(P, c.pid) }
  pre.day = c.day === false ? null : await dayPanel(S, c.iso, null)
  const f = await file(S, { type: c.type ?? 'LL', person: c.pid, iso: c.iso, endIso: c.endIso, span: c.span ?? 'custom', start: c.start, end: c.end, goes: c.goes, pic: c.form ? `${c.id}-form` : undefined })
  await L.toWar(S); await grid(S)
  /* first frame after the save, then settled */
  await toCell(S, c.pid, c.iso)
  const first = await readCell(P, c.pid, c.iso)
  const picCell = await shotCell(S, c.pid, c.iso, `${c.id}-cell`)
  await sleep(500)
  const post = { cell: await readCell(P, c.pid, c.iso), lve: await readLve(P, c.pid) }
  post.day = c.day === false ? null : await dayPanel(S, c.iso, `${c.id}-day`, [c.pid])
  const n = x => x == null ? null : parseFloat(String(x).replace('−', '-'))
  const d = { lve: +(n(post.lve?.fb) - n(pre.lve?.fb)).toFixed(2) }
  if (pre.day && post.day) for (const k of Object.keys(post.day.figs)) { const a = n(pre.day.figs[k]), b = n(post.day.figs[k]); if (!isNaN(a) && !isNaN(b) && a !== b) d[k] = +(b - a).toFixed(2) }
  const r = { id: c.id, filed: f.made.map(m => `${m.type} ${m.s ?? ''}-${m.e ?? ''} half=${m.half} allday=${m.allday}`), refusal: f.refusal, refusalPic: f.refusalPic, iid: f.made[0]?.iid, shape: post.cell?.shape, first: first?.shape, cellText: post.cell?.text, boxes: post.cell?.boxes, away: post.day?.away?.[c.pid] ?? null, delta: d, pics: [picCell, post.day?.pic].filter(Boolean), pre, post }
  return r
}
/* the bid window on a cell (admin or member): open it, read it, choose a Duration, press a leave kind; read what happened */
export async function bid(S, pid, iso, dur, kind = 'LL', label = 'bid') {
  const P = S.P
  await toCell(S, pid, iso)
  const before = await readCell(P, pid, iso)
  const c = P.locator(T(`cell-${pid}-${iso}`))
  if (S.phone) { await c.tap(); await L.shot(S, `${label}-tap-just-after`) } else await c.click()
  await sleep(700)
  const readPick = () => P.evaluate(() => {
    const w = document.querySelector('[data-testid="bid-picker"]')
    const any = [...document.querySelectorAll('[role="dialog"], .floatwin, .sheet')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.dataset.testid || e.className.toString().slice(0, 40)) + ': ' + e.innerText.replace(/\s+/g, ' ').slice(0, 300))
    if (!w) return { open: false, any }
    const durs = [...w.querySelectorAll('.bp-dur button')].map(b => b.textContent.trim() + (b.getAttribute('aria-pressed') === 'true' ? '*' : '') + (b.disabled || b.getAttribute('aria-disabled') === 'true' ? '(off)' : ''))
    return { open: true, durs, text: w.innerText.replace(/\s+/g, ' ').slice(0, 600), any }
  })
  const w0 = await readPick()
  const p0 = await shotWin(S, `${label}-window`, T('bid-picker'))
  if (!w0.open) return { opened: false, w0, pics: [p0] }
  const db = P.locator(`${T('bid-picker')} .bp-dur button`, { hasText: new RegExp('^' + dur) }).first()
  let w1 = w0
  if (await db.count()) { if (S.phone) await db.tap(); else await db.click(); await sleep(400); w1 = await readPick() }
  const p1 = await shotWin(S, `${label}-dur-${dur.replace(/\W/g, '')}`, T('bid-picker'))
  const kb = P.locator(`${T('bid-picker')} ${T('bid-' + kind)}`).first()
  let w2 = null, p2 = null
  if (await kb.count()) {
    if (S.phone) await kb.tap(); else await kb.click()
    await sleep(600)
    w2 = await readPick()
    p2 = await L.shot(S, `${label}-after-press`)
    /* the below-zero ask: the same leave pressed again */
    if (w2.open && /below|zero|again/i.test(w2.text)) { if (S.phone) await kb.tap(); else await kb.click(); await sleep(600); w2 = await readPick(); p2 = await L.shot(S, `${label}-after-second-press`) }
  }
  if (await P.locator(T('bid-picker')).isVisible().catch(() => false)) { await P.keyboard.press('Escape'); await sleep(300) }
  const after = await readCell(P, pid, iso)
  return { opened: true, before: before?.shape + ' "' + before?.text + '"', w0, w1, w2, after: after?.shape + ' "' + after?.text + '"', afterCell: after, pics: [p0, p1, p2].filter(Boolean) }
}
export function log(S, line) { L.note(S, line) }
export const fmt = r => `${r.id}: filed [${r.filed.join('; ')}]${r.refusal != null ? ' REFUSED "' + r.refusal + '"' : ''} → cell ${r.shape} "${r.cellText}" (first frame ${r.first}) boxes ${JSON.stringify((r.boxes || []).map(b => `${b.t}@${b.top}/${b.h} ${b.fs} ${b.bg}${b.textIn ? '' : ' TEXT-OUT'}`))}; away "${r.away}"; deltas ${JSON.stringify(r.delta)}; pics ${r.pics.join(' ')}`
