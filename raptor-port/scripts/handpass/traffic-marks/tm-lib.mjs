/* Traffic-marks walk (D3278) — the walker's own driver. Chat 273's walk, 4 Dec 26. Run from raptor-port/.
   Settings from the first line: TM_URL, TM_OUT. Every write goes through the app's own controls. */
import { createRequire } from 'node:module'
import { mkdirSync, existsSync, writeFileSync, appendFileSync } from 'node:fs'
import path from 'node:path'
const require = createRequire(process.cwd() + '/package.json')
const { chromium, webkit } = require('@playwright/test')

export const URL_ = process.env.TM_URL || 'http://localhost:4293/'
export const OUT = process.env.TM_OUT || path.resolve('docs/img/handpass/2026-12-04-traffic-marks/walk')
mkdirSync(OUT, { recursive: true })
export const LOG = process.env.TM_LOG || 'C:/Users/User/AppData/Local/Temp/claude/s/627713571416/scratchpad/tm-run.log'
export const CLOCK = '2026-07-15T09:00:00'
const CHROMIUM = process.env.CHROMIUM || ''
const launchOpts = CHROMIUM && existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}
export const SIZES = {
  D: { eng: chromium, opts: { viewport: { width: 1536, height: 864 }, deviceScaleFactor: +(process.env.DPR_D || 1) } },
  P: { eng: webkit, opts: { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, deviceScaleFactor: +(process.env.DPR_P || 2) } },
  /* a phone-sized Chromium, only for a drag WebKit's driver cannot make — said where used */
  PC: { eng: chromium, opts: { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
}
export const wait = (p, ms) => p.waitForTimeout(ms)
export function log(...a) { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); appendFileSync(LOG, s + '\n') }
export const results = []
export function check(id, ok, what, seen, pic = '') {
  const r = { id, res: ok === true ? 'PASS' : ok === false ? 'FAIL' : String(ok), what, seen, pic }
  results.push(r); log(`[${r.res}] ${id} — ${what} :: ${typeof seen === 'string' ? seen : JSON.stringify(seen)}${pic ? ' :: ' + pic : ''}`)
  return r
}
export async function world(size = 'D', state = null) {
  const sz = SIZES[size]
  const b = await sz.eng.launch(sz.eng === chromium ? launchOpts : {})
  const ctx = await b.newContext({ ...sz.opts, ...(state ? { storageState: state } : {}) })
  await ctx.clock.install({ time: new Date(CLOCK) })
  const p = await ctx.newPage()
  p.size = size; p.errs = []
  p.on('pageerror', e => { p.errs.push('PAGE ' + e.message); log('PAGE ERROR', e.message) })
  p.on('console', m => { if (m.type() === 'error') { p.errs.push('CONSOLE ' + m.text()); log('console error', m.text()) } })
  p.on('response', r => { if (r.status() >= 400) { p.errs.push(r.status() + ' ' + r.url()); log('HTTP', r.status(), r.url()) } })
  p.on('dialog', d => { log('dialog:', d.message()); d.accept() })
  return { b, ctx, p }
}
export async function signIn(p, u = 'ad', pw = 'a') {
  await p.goto(URL_)
  await p.waitForSelector('#luser, #vWeek .day, #eWeek .day', { state: 'attached', timeout: 30000 })
  if (await p.locator('#luser').count()) {
    await p.fill('#luser', u); await p.fill('#lpass', pw)
    await p.click('#loginForm button[type=submit]')
  }
  await p.waitForSelector('#vWeek .day, #eWeek .day', { state: 'attached', timeout: 30000 })
  await p.addStyleTag({ content: '*{scroll-behavior:auto !important}' })
  await wait(p, 600)
}
export async function signOut(p) {
  await p.evaluate(() => { const b = document.getElementById('logout'); b && b.click() }); await wait(p, 900)
}
export async function go(p, to) { await p.evaluate(t => window.go(t), to); await p.waitForFunction(t => window.CURPAGE === t, to); await wait(p, 600) }
export async function weekDay(p, di, page = 'editsched') {
  if (await p.evaluate(() => window.CURPAGE) !== page) await go(p, page)
  const w = page === 'editsched' ? 'e' : 'v'
  await p.evaluate(([di, w]) => { const d = document.querySelector(`#${w}Week .day[data-day="${di}"]`); d && d.scrollIntoView({ block: 'start', inline: 'start' }); window.scrollTo(0, 0) }, [di, w])
  await wait(p, 500)
}
export const dayState = (p, di) => p.evaluate(di => ({
  als: (window.SCHED.als || []).filter(a => +a.di === di).map(a => +a.seq),
  orig: !!(window.SCHED.orig || {})[di], pend: typeof window.pendCount === 'function' ? window.pendCount(di) : null,
}), di)
export async function signAll(p, di, pick = 1, root = '#eWeek') {
  for (const k of ['cur', 'sked', 'plan', 'appr']) {
    const sel = p.locator(`${root} select[data-sign="${k}"][data-signday="${di}"]`).first()
    if (!(await sel.count())) continue
    const v = await sel.evaluate((s, pick) => { const o = [...s.options].filter(o => o.value); return (o[pick % o.length] || o[0] || {}).value }, pick)
    if (v) { await sel.selectOption(v); await wait(p, 200) }
  }
}
export const note = p => p.evaluate(() => { const t = document.getElementById('toastEl'); return t ? t.textContent.trim() : '' })
export async function publishDay(p, di, pick = 1) {
  await closeAir(p)
  await weekDay(p, di); await signAll(p, di, pick)
  const b = p.locator(`#eWeek [data-beak="${di}"]`).first(); await b.scrollIntoViewIfNeeded(); await b.click(); await wait(p, 900)
  return { st: await dayState(p, di), note: await note(p) }
}
export async function publishAL(p, di, pick = 1) {
  await closeAir(p)
  await weekDay(p, di); await signAll(p, di, pick)
  const b = p.locator(`#eWeek [data-alpub="${di}"]`).first(); await b.scrollIntoViewIfNeeded(); await b.click(); await wait(p, 900)
  return { st: await dayState(p, di), note: await note(p) }
}

/* ---- the Traffic window ---- */
export const airOpen = p => p.evaluate(() => { const a = document.getElementById('airpop'); return !!a && !a.hidden && a.getBoundingClientRect().width > 0 })
export async function closeAir(p) {
  if (!(await airOpen(p))) return
  await p.evaluate(() => document.getElementById('airClose').click()); await wait(p, 300)
}
/* open the wave's window from the week (root #eWeek / #vWeek) or the board (#schedBoard) by pressing its Traffic button */
export async function openAir(p, root, di, gi) {
  await closeAir(p)
  const b = p.locator(`${root} .airbtn[data-air="${di}|${gi}"]`).filter({ visible: true }).first()
  if (!(await b.count())) return 'no button'
  /* to the middle of its scroller: a button at the screen's foot sits under the week's foot bar (a press there lands
     on the bar — the walker's own trap, 4 Dec 26) */
  await b.scrollIntoViewIfNeeded(); await wait(p, 120)
  const hit = () => b.evaluate(e => { const r = e.getBoundingClientRect(); const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!t && (t === e || e.contains(t)) })
  if (!(await hit())) { await b.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'nearest' })); await wait(p, 250) }
  if (!(await hit())) log('openAir: the button is covered at its middle', di, gi)
  const bb = await b.boundingBox()
  if (p.size === 'P') await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); else await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2)
  await wait(p, 450)
  return (await airOpen(p)) ? 'open' : 'not open'
}
/* the window's rows top to bottom as a person meets them, each read by what is PAINTED on its own element */
export const airRows = p => p.evaluate(() => {
  const body = document.getElementById('airBody'); if (!body) return null
  const rows = [...body.querySelectorAll(':scope > .airrow, :scope > .airview > div, :scope > div:not(.airrow):not(.airview)')]
  const tail = [...body.querySelectorAll(':scope > div:not(.airrow), .airview > span')].filter(e => !e.classList.contains('airview')).map(e => e.textContent.trim()).filter(Boolean)
  const out = rows.filter(r => !r.classList.contains('airview')).map(r => {
    const rr = r.getBoundingClientRect()
    const box = r.querySelector('input')
    const gone = r.classList.contains('trgone')
    const el = box || r.querySelector('[data-alc],[data-aln]') || null
    const words = box ? box.value : gone ? '—' : r.textContent.trim()
    let m = '', paint = null
    const tgt = gone ? r.querySelector('.adot + span') : el
    if (tgt) {
      const cs = getComputedStyle(tgt)
      m = tgt.dataset.aln ? `n${tgt.dataset.aln}` : tgt.dataset.alc ? `${tgt.dataset.alo ? 'o' : 'c'}${tgt.dataset.alc}` : ''
      const af = getComputedStyle(tgt, '::after'), bf = getComputedStyle(tgt, '::before')
      const tb = tgt.getBoundingClientRect()
      paint = { color: cs.color, deco: cs.textDecorationLine + ' ' + cs.textDecorationStyle, decoColor: cs.textDecorationColor,
        bgi: cs.backgroundImage === 'none' ? '' : cs.backgroundImage.slice(0, 80), bg: cs.backgroundColor, bb: cs.borderBottomStyle !== 'none' ? cs.borderBottomStyle + ' ' + cs.borderBottomWidth + ' ' + cs.borderBottomColor : '',
        after: af.content && af.content !== 'none' ? { c: af.content, w: af.width, h: af.height, bg: af.backgroundColor, bd: af.borderBottomStyle + ' ' + af.borderBottomWidth + ' ' + af.borderBottomColor, br: af.borderRadius } : null,
        before: bf.content && bf.content !== 'none' ? { c: bf.content, w: bf.width, h: bf.height, bg: bf.backgroundColor, bd: bf.borderBottomStyle + ' ' + bf.borderBottomColor, br: bf.borderRadius } : null,
        cls: tgt.className || '', box: [Math.round(tb.x), Math.round(tb.y), Math.round(tb.width), Math.round(tb.height)] }
    }
    return { words, m, gone, hasBox: !!box, hasX: !!r.querySelector('.del'), airi: box ? box.dataset.airi : null, h: Math.round(rr.height), y: Math.round(rr.y), paint }
  })
  return { rows: out, tail, admin: !!document.querySelector('#airpop .airpop-foot'), title: (document.getElementById('airTitle') || {}).textContent }
})
export const rowsShort = r => r ? r.rows.map(x => `${x.gone ? '—' : x.words.slice(0, 28)}|${x.m}${x.hasBox ? '' : x.gone ? '' : ''}`) : null
/* type a line by its box index: tap, select all, type, leave (tap on the window's title) */
export async function typeLine(p, i, text, { leave = true } = {}) {
  const b = p.locator(`#airBody [data-airi="${i}"]`).first()
  await b.scrollIntoViewIfNeeded()
  const bb = await b.boundingBox()
  if (p.size === 'P') await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); else await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2)
  await wait(p, 150)
  await p.keyboard.press('ControlOrMeta+A'); await p.keyboard.press('Delete')
  if (text !== '') await p.keyboard.type(text, { delay: 3 })
  if (leave) await leaveBox(p)
}
export async function leaveBox(p) {
  const t = p.locator('#airTitle'); const bb = await t.boundingBox()
  if (p.size === 'P') await p.touchscreen.tap(bb.x + 10, bb.y + bb.height / 2); else await p.mouse.click(bb.x + 10, bb.y + bb.height / 2)
  await wait(p, 350)
}
export async function pressX(p, i) {
  const b = p.locator(`#airBody [data-airdel="${i}"]`).first(); await b.scrollIntoViewIfNeeded(); const bb = await b.boundingBox()
  if (p.size === 'P') await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); else await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2)
  await wait(p, 350)
}
export async function addRow(p) {
  const b = p.locator('#airAdd'); const bb = await b.boundingBox()
  if (p.size === 'P') await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); else await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2)
  await wait(p, 350)
}
/* make the wave's list exactly `want` through the window's own controls (✕ from the end, Add row, typing) */
export async function setLines(p, root, di, gi, want) {
  const o = await openAir(p, root, di, gi); if (o !== 'open') throw new Error('window not open: ' + o)
  for (let k = 0; k < 30; k++) { const n = await p.locator('#airBody [data-airi]').count(); if (n <= want.length) break; await pressX(p, n - 1) }
  for (let k = 0; k < 30; k++) { const n = await p.locator('#airBody [data-airi]').count(); if (n >= want.length) break; await addRow(p) }
  for (let i = 0; i < want.length; i++) { const v = await p.locator(`#airBody [data-airi="${i}"]`).inputValue(); if (v !== want[i]) await typeLine(p, i, want[i]) }
  const got = await p.evaluate(() => [...document.querySelectorAll('#airBody [data-airi]')].map(b => b.value))
  await closeAir(p)
  return JSON.stringify(got) === JSON.stringify(want) ? 'ok' : 'MISMATCH ' + JSON.stringify(got)
}
export const traffic = (p, di, gi) => p.evaluate(([di, gi]) => ((window.DAYS[di].waves[gi] || {}).traffic || []).slice(), [di, gi])
/* the wave's Traffic button as painted */
export const airBtn = (p, root, di, gi) => p.evaluate(([root, di, gi]) => {
  const b = [...document.querySelectorAll(`${root} [data-air="${di}|${gi}"], ${root} .airw`)].filter(e => e.getBoundingClientRect().width > 0)[0]
  if (!b) return null
  const cs = getComputedStyle(b)
  const m = b.dataset.aln ? `n${b.dataset.aln}` : b.dataset.alc ? `${b.dataset.alo ? 'o' : 'c'}${b.dataset.alc}` : ''
  return { tag: b.tagName, m, color: cs.color, deco: cs.textDecorationLine + ' ' + cs.textDecorationStyle, text: b.textContent.trim() }
}, [root, di, gi])

/* pictures */
export async function pic(p, name, around = null, pad = 12) {
  const file = path.join(OUT, `${process.env.PFX || ''}${name}.png`)
  if (around) {
    const el = p.locator(around).filter({ visible: true }).first()
    if (await el.count()) {
      const b = await el.boundingBox()
      if (b) {
        const vw = p.viewportSize()
        const clip = { x: Math.max(0, b.x - pad), y: Math.max(0, b.y - pad) }
        clip.width = Math.min(vw.width - clip.x, b.width + pad * 2); clip.height = Math.min(vw.height - clip.y, b.height + pad * 2)
        if (clip.width > 4 && clip.height > 4) { await p.screenshot({ path: file, clip }); return path.basename(file) }
      }
    }
  }
  await p.screenshot({ path: file }); return path.basename(file)
}
export const airPic = (p, name) => pic(p, name, '#airpop .airpop-box', 8)
export function saveResults(file) { writeFileSync(file, JSON.stringify(results, null, 1)) }

/* ---- more doors ---- */
export async function press(p, sel, { root = '' } = {}) {
  const el = p.locator(root + sel).filter({ visible: true }).first()
  if (!(await el.count())) return 'no ' + sel
  await el.scrollIntoViewIfNeeded().catch(() => {})
  const bb = await el.boundingBox(); if (!bb) return 'no box ' + sel
  if (p.size === 'P') await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); else await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2)
  await wait(p, 400); return 'ok'
}
/* a look back on Edit Schedule (or the board) through the plans selector: the menu, then the issued version's row */
export async function lookBack(p, di, ver, root = '#eWeek') {
  await closeAir(p)
  let r = await press(p, `${root} [data-planmenu="${di}"]`); if (r !== 'ok') return r
  /* `ver` a seq (0 = the Original) — the row whose version id ends "#<seq>" */
  const id = await p.evaluate(v => { const e = [...document.querySelectorAll('[data-planpv]')].find(e => e.dataset.planpv.endsWith('#' + v) && e.getBoundingClientRect().width > 0); return e ? e.dataset.planpv : null }, String(ver))
  if (!id) return 'no version #' + ver
  r = await press(p, `[data-planpv="${id}"]`); await wait(p, 300); return r + ' ' + id
}
export const planpvList = p => p.evaluate(() => [...document.querySelectorAll('[data-planpv]')].map(b => b.dataset.planpv + '=' + b.textContent.trim().slice(0, 20)))
export async function goLive(p, di) { await closeAir(p); return press(p, `[data-golive="${di}"]`) }
export async function viewWork(p, di, on) {
  await closeAir(p)
  const s = p.locator(`#vWeek select[data-vwork="${di}"]`).first(); if (!(await s.count())) return 'no select'
  await s.selectOption(on ? 'working' : 'issued'); await wait(p, 500); return 'ok'
}
export const boardUp = p => p.evaluate(() => { const b = document.querySelector('#schedBoard'); return !!b && b.getBoundingClientRect().width > 0 && getComputedStyle(b).visibility !== 'hidden' })
export async function openBoard(p, di) {
  if (await boardUp(p)) return true
  await weekDay(p, di)
  await press(p, `#eWeek [data-sbday="${di}"]`); await wait(p, 800)
  return boardUp(p)
}
export async function closeBoard(p) {
  if (!(await boardUp(p))) return
  const done = p.locator('#schedBoard button').filter({ hasText: /Done/ }).filter({ visible: true }).first()
  if (await done.count()) { await done.click(); await wait(p, 700) }
}
export async function undo(p) { const ok = await boardUp(p); return press(p, ok ? '#sbUndo' : '#undoBtn') }
export async function redo(p) { const ok = await boardUp(p); return press(p, ok ? '#sbRedo' : '#redoBtn') }
/* a compact row read: words|mark|paint */
export function rowLine(x) {
  const pt = x.paint
  const paint = !pt ? '' : x.gone ? (pt.after ? `after ${pt.after.w}x${pt.after.h} bg ${pt.after.bg} bd ${pt.after.bd} r ${pt.after.br}` : 'NO AFTER') : `${pt.color} ${pt.deco}${pt.cls ? ' .' + pt.cls : ''}${pt.after ? ' after ' + pt.after.w + 'x' + pt.after.h + ' ' + pt.after.bd : ''}${pt.bgi ? ' bgi ' + pt.bgi : ''}`
  return `${x.gone ? '— (kept place)' : x.words.slice(0, 30)} | ${x.m || 'plain'} | box:${x.hasBox ? 'y' : 'n'} x:${x.hasX ? 'y' : 'n'} h${x.h} | ${paint}`
}
export async function rowsTxt(p) { const r = await airRows(p); return r ? r.rows.map(rowLine).join('\n') + (r.tail.length ? '\n  tail: ' + r.tail.join(' / ') : '') : 'NO WINDOW' }
export async function rowsKey(p) { const r = await airRows(p); return r ? r.rows.map(x => `${x.gone ? '—' : x.words.slice(0, 22)}|${x.m}`).join(' ; ') : 'NO WINDOW' }
/* drag a board wave by its grip to land above wave `toGi` (the landing line at the top edge of the wave under) */
export async function dragWave(p, di, fromGi, toGi) {
  const before = await p.evaluate(di => window.DAYS[di].waves.map(w => w.label), di)
  const grips = p.locator('#schedBoard .wvgrip').filter({ visible: true })
  const src = grips.nth(fromGi), dst = p.locator('#schedBoard .sb-go').filter({ visible: true }).nth(toGi)
  /* the target's head to the top of the board's scroller, then the grip into view (the grip below it) */
  await dst.evaluate(e => e.scrollIntoView({ block: 'start' })); await wait(p, 200)
  await src.scrollIntoViewIfNeeded(); await wait(p, 200)
  const sb = await src.boundingBox(); let db = await dst.boundingBox()
  const x = sb.x + sb.width / 2, y = sb.y + sb.height / 2
  await p.mouse.move(x, y); await p.mouse.down(); await wait(p, 120)
  let cy = y
  for (let k = 0; k < 120; k++) {
    db = await dst.boundingBox()
    const ty = db.y + 6
    if (ty > 140) {   // the target's top edge is on screen below the bars: glide to it
      for (let i = 1; i <= 10; i++) { await p.mouse.move(x + (i % 2), cy + (ty - cy) * i / 10); await wait(p, 30) }
      db = await dst.boundingBox(); await p.mouse.move(x, db.y + 6); await wait(p, 250); break
    }
    cy = Math.max(cy - 40, 120); await p.mouse.move(x, cy); await wait(p, 90)   // near the top edge: the board scrolls up
  }
  await p.mouse.up(); await wait(p, 700)
  const after = await p.evaluate(di => window.DAYS[di].waves.map(w => w.label), di)
  return { before, after }
}
/* phone: tap with a picture ~60ms after the lift, then settled */
export async function tapPics(p, sel, name) {
  const el = p.locator(sel).filter({ visible: true }).first()
  const bb = await el.boundingBox(); if (!bb) return ['no box ' + sel]
  const x = bb.x + bb.width / 2, y = bb.y + bb.height / 2
  if (p.size === 'D') await p.mouse.click(x, y); else await p.touchscreen.tap(x, y)
  await wait(p, 60); const a = await pic(p, name + '-tap')
  await wait(p, 650); const s = await pic(p, name + '-settled')
  return [a, s]
}
