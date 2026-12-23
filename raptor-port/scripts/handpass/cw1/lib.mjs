import { mkdirSync } from 'node:fs'
import { chromium, webkit } from '@playwright/test'
export const OUT = new URL('../../../docs/handpass/cloud-walk/', import.meta.url).pathname
mkdirSync(OUT, { recursive: true })
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export const PORT = process.env.LIVE ? 4611 : 4610
export const TAG = process.env.LIVE ? 'live-' : ''
/* kind: desk | wk (WebKit phone) | cr (Chromium phone, real CDP finger) */
export async function world(kind = 'desk', who = 'ad') {
  const phone = kind !== 'desk', eng = kind === 'wk' ? webkit : chromium
  const browser = await eng.launch({ headless: true, ...(eng === chromium ? { executablePath: '/usr/bin/google-chrome' } : {}) })
  const ctx = await browser.newContext({ timezoneId: 'Etc/GMT-8', ...(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }) })
  const page = await ctx.newPage(), errors = []
  page.setDefaultTimeout(8000)
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)) })
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message.slice(0, 200)))
  const w = { browser, ctx, page, errors, kind, phone }
  if (kind === 'cr') w.cdp = await ctx.newCDPSession(page)
  await page.goto(`http://localhost:${PORT}/`); await login(w, who); return w
}
export async function login(w, who = 'ad') {
  const p = w.page
  await p.addStyleTag({ content: '*{scroll-behavior:auto !important}' })
  await p.waitForSelector('#luser')
  await p.fill('#luser', who); await p.fill('#lpass', who === 'ad' ? 'a' : 'us')
  await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#vWeek .day', { state: 'attached' }); await sleep(500)
}
export async function reload(w, who = 'ad') {
  await w.page.waitForFunction(() => !/Saving/.test(document.body.innerText), null, { timeout: 15000 }); await sleep(600)
  await w.page.reload(); await sleep(700)
  if (await w.page.locator('#luser').isVisible().catch(() => false)) await login(w, who)
  else await w.page.addStyleTag({ content: '*{scroll-behavior:auto !important}' })
  await sleep(400)
}
export const go = async (w, to) => { await w.page.evaluate(p => window.go(p), to); await w.page.waitForFunction(p => window.CURPAGE === p, to); await sleep(400) }
export const root = s => s === 'board' ? '#schedBoard' : '#eWeek'
export async function closeBoard(w) {
  if (!(await w.page.locator('#schedBoard').count())) return
  const x = w.page.locator('#schedBoard').getByRole('button', { name: /Close/ }).first()
  if (await x.count()) await x.click(); else await w.page.keyboard.press('Escape')
  await sleep(500)
}
export async function show(w, s, di = 0) {
  if (s === 'board') {
    const at = await w.page.evaluate(() => document.querySelector('#schedBoard') ? window.SBDAY : null)
    if (at === di) return
    await closeBoard(w)
    if (await w.page.evaluate(() => window.CURPAGE) !== 'editsched') await go(w, 'editsched')
    await w.page.locator(`#eWeek [data-sbday="${di}"]:visible`).first().click(); await w.page.waitForSelector('#schedBoard'); await sleep(500)
  } else { await closeBoard(w); if (await w.page.evaluate(() => window.CURPAGE) !== 'editsched') await go(w, 'editsched') }
}
export const L = (w, sel) => w.page.locator(sel).locator('visible=true').first()
export async function centre(w, loc) { await loc.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' })); await sleep(250) }
/* one press at a point. hold in ms. Mouse on the desktop, a touch on phones */
export async function pressAt(w, x, y, hold = w.phone ? 80 : 100) {
  if (w.kind === 'cr') {
    await w.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(hold)
    await w.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  } else if (w.kind === 'wk') await w.page.touchscreen.tap(x, y)
  else { await w.page.mouse.move(x, y); await w.page.mouse.down(); await sleep(hold); await w.page.mouse.up() }
}
/* fx: where across the control (0..1) */
export async function press(w, sel, { fx = .5, fy = .5, hold, noscroll, pic } = {}) {
  const loc = typeof sel === 'string' ? L(w, sel) : sel
  await loc.waitFor({ state: 'visible' }); if (!noscroll) await centre(w, loc)
  /* never press what stands over it: wait for the control itself to be under the point */
  let x, y, hit, ok = false
  for (let i = 0; i < 12 && !ok; i++) {
    const b = await loc.boundingBox(); if (!b) { await sleep(200); continue }
    x = b.x + b.width * fx; y = b.y + b.height * fy;
    [ok, hit] = await loc.evaluate((e, [x, y]) => { const t = document.elementFromPoint(x, y); return [!!t && (e.contains(t) || t.contains(e) && t.closest('button,label') === e.closest('button,label') && t.tagName === 'LABEL'), t ? t.tagName + '.' + String(t.className).slice(0, 40) : null] }, [x, y])
    if (!ok) await sleep(250)
  }
  if (!ok) throw new Error('COVERED by ' + hit + ' for ' + sel)
  await pressAt(w, x, y, hold)
  if (pic) { await sleep(60); await shot(w, pic + '-100ms') }
  await sleep(450); return hit
}
export const shot = async (w, name, clip) => { const f = `${OUT}${TAG}${name}.jpg`; await w.page.screenshot({ path: f, type: 'jpeg', quality: 60, scale: 'css', ...(clip ? { clip } : {}) }); return f }
export async function shotAround(w, name, sel, padT = 90, padB = 200, wide = 620) {
  const loc = typeof sel === 'string' ? L(w, sel) : sel; await centre(w, loc)
  const b = await loc.boundingBox(), v = w.page.viewportSize(), x = Math.max(0, b.x - 30), y = Math.max(0, b.y - padT)
  return shot(w, name, { x: w.phone ? 0 : x, y, width: w.phone ? v.width : Math.min(v.width - x, Math.max(b.width + 60, wide)), height: Math.min(v.height - y, b.height + padT + padB) })
}
export const active = w => w.page.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return null; const d = a.dataset || {}; return d.txt || d.bfld || (d.itline && 'it:' + d.itline) || (d.bombs && 'bombs:' + d.bombs) || (a.isContentEditable ? 'editable ' : '') + a.tagName + '.' + String(a.className).slice(0, 30) })
export const lineSel = (s, d, g, i) => `${root(s)} [data-itline="${d}|${g}|${i}"]`
export const key = (w, k) => w.page.keyboard.press(k)
export const blankSel = (s, d) => s === 'board' ? '#schedBoard .sb-wtitle, #schedBoard .sb-go-h' : `#eWeek .day[data-day="${d}"] .go-tab`
/* text: a string, or a list of rows (Shift+Enter between). leave: Tab Enter Escape blank button stay */
export async function typeLine(w, s, d, g, i, text, leave = 'Tab') {
  await press(w, lineSel(s, d, g, i))
  if (text != null) { await key(w, 'Control+A'); const rows = [].concat(text); for (let r = 0; r < rows.length; r++) { if (r) await key(w, 'Shift+Enter'); await w.page.keyboard.type(rows[r], { delay: 5 }) } }
  if (leave === 'blank') await press(w, blankSel(s, d), { fx: .02, fy: .1 })
  else if (leave === 'button') await press(w, `${root(s)} [data-stcfg="${d}.${g}.0.0"]`)
  else if (leave !== 'stay') await key(w, leave)
  await sleep(400)
}
export const read = (w, s, d = 0, g = 0) => w.page.evaluate(([r, d, g]) => {
  const W = window.DAYS[d].waves[g], vis = e => !!e.getClientRects().length
  const L = [...document.querySelectorAll(`${r} [data-itline^="${d}|${g}|"]`)].filter(vis), blk = L[0]?.closest('.intimes')
  return { stored: (W.intimes || []).slice(), drawn: L.map(e => e.textContent), bold: L.map(e => [...e.querySelectorAll('b')].map(b => b.textContent).join('+')),
    note: (blk?.querySelector('[data-reporting-feedback]')?.textContent || '').trim() }
}, [root(s), d, g])
export const undoB = (w, s) => press(w, s === 'board' ? '#sbUndo' : '#undoBtn', { noscroll: true })
export const redoB = (w, s) => press(w, s === 'board' ? '#sbRedo' : '#redoBtn', { noscroll: true })
let P = 0, F = 0
export function check(id, seen, want) { const a = JSON.stringify(seen), b = JSON.stringify(want), ok = a === b; ok ? P++ : F++; console.log(`${ok ? 'PASS' : 'FAIL'} ${id}${ok ? ' = ' + a.slice(0, 400) : `\n   seen   ${a}\n   wanted ${b}`}`); return ok }
export const rec = (id, v) => console.log(`RECORD ${id}: ${typeof v === 'string' ? v : JSON.stringify(v)}`)
export async function run(name, kinds, fn) {
  const only = process.env.KIND ? process.env.KIND.split(',') : kinds
  await Promise.all(only.map(async k => {
    let w
    try { w = await world(k); await fn(w, k) }
    catch (e) { F++; console.log(`BROKE ${name} ${k}: ${String(e.stack).split('\n').slice(0, 7).join(' | ')}`); if (w) await shot(w, `zz-broke-${name}-${k}`).catch(() => {}) }
    finally { if (w) { rec(`${name} ${k} errors`, w.errors); await w.browser.close() } }
  }))
  console.log(`TOTAL ${name} ${P} PASS ${F} FAIL`)
}

/* MON1 left with these In-time lines only, typed through the app: lines dropped by their own cross, the first typed over */
export async function mon1(w, s, lines, d = 0, g = 0) {
  await show(w, s, d)
  for (;;) { const n = (await read(w, s, d, g)).stored.length; if (n <= 1) break; await press(w, `${root(s)} [data-itdel="${d}|${g}|${n - 1}"]`) }
  if (!(await read(w, s, d, g)).stored.length) await press(w, `${root(s)} [data-itadd="${d}|${g}"]`)
  await typeLine(w, s, d, g, 0, lines, 'Enter'); await sleep(200)
  return read(w, s, d, g)
}
/* the R and B columns as drawn for one formation */
export const RB = (w, s, d, g, l) => w.page.evaluate(([r, k]) => {
  const g = f => { const e = [...document.querySelectorAll(`${r} [data-txt="${k}.${f}"], ${r} [data-bfld="${k}.${f}"]`)].find(e => e.getClientRects().length); return e ? (e.value || e.placeholder || e.textContent).trim() : null }
  return [g('rl'), g('br')]
}, [root(s), `ff:${d}.${g}.${l}`])
/* four names signed on the page in view, then published */
export async function publish(w, s, d = 0) {
  const sel = w.page.locator(s === 'board' ? '#schedBoard .signoff select' : `#eWeek .day[data-day="${d}"] .signoff select`).locator('visible=true')
  const n = await sel.count()
  for (let i = 0; i < n; i++) { const o = await sel.nth(i).locator('option').evaluateAll(os => os.map(o => o.value).filter(Boolean)); if (!(await sel.nth(i).inputValue())) await sel.nth(i).selectOption(o[Math.min(i, o.length - 1)]); await sleep(200) }
  await sleep(300)
  const b = L(w, `${root(s)} [data-beak="${d}"], ${root(s)} [data-alpub="${d}"]`), t = (await b.textContent()).trim()
  await press(w, b); await sleep(600)
  const ok = w.page.getByRole('button', { name: /^(Publish|Yes|Confirm)/ }).locator('visible=true')
  return [n, t, (await L(w, `${root(s)} ${s === 'board' ? '' : `.day[data-day="${d}"] `}.verchip`).textContent().catch(() => 'no chip')).trim(), await ok.count()]
}
/* when each formation's crew is in, as crew rest has it: VL (Saber's), RU (Drifter's) on Monday's first wave */
export const inAt = w => w.page.evaluate(() => ['stiff', 'slipway'].map(p => { const e = (window.EVD[0][p] || []).find(e => String(e.slot || '').startsWith('0.0.')); return e && e.report != null ? String(Math.floor(e.report / 60)).padStart(2, '0') + ':' + String(e.report % 60).padStart(2, '0') : null }))
/* what the day says of its waiting changes, its signed names, and any colour or dot on the In-time lines */
export const pend = (w, s, d = 0) => w.page.evaluate(([r, s, d]) => {
  const at = s === 'board' ? document.querySelector('#schedBoard') : document.querySelector(`#eWeek .day[data-day="${d}"]`), vis = e => e.getClientRects().length
  const its = [...at.querySelectorAll(`[data-itline^="${d}|0|"]`)].filter(vis), blk = its[0]?.closest('.intimes')
  return { btn: [...at.querySelectorAll('button')].filter(vis).map(b => b.textContent.trim()).filter(t => /pending|Publish|changes?/i.test(t)).slice(0, 4), signed: [...at.querySelectorAll('.signoff select')].filter(vis).filter(e => e.value).length,
    marks: [...new Set([...its, blk].filter(Boolean).concat(...[...at.querySelectorAll('[data-alc],[data-aln]')].filter(vis)).filter(e => e.hasAttribute('data-alc') || e.hasAttribute('data-aln')).map(e => (e.dataset.itline || e.dataset.txt || e.dataset.bfld || String(e.className).slice(0, 24)) + ':' + (e.getAttribute('data-alc') || '') + '/' + (e.getAttribute('data-aln') || '')))].slice(0, 8) }
}, [root(s), s, d])
