// Chat 294 — [PAGES-FOLLOWS-MAIN] WALK ROUND 4, SCENARIO 5b (the clean-up's new rule: only pr/<n>/closed.txt = "pull request closed" removes) (his D3356: each GitHub link keeps its own saved data). The brief:
// docs/superpowers/briefs/2026-12-05-pfm-walk4-brief.md. The main link M (/Raptor/) and previews P1, P2, P5 (/Raptor/pr/<n>/)
// on ONE local address — one browser store, as on his phone. Five cases no earlier round walked: two tabs at once, leaving
// right after an edit, an old tab left open, the view choices, the closed-preview clean-up. Every change is made with the
// app's own controls; the raw store is only READ (from a page that runs no app — the favicon). Helpers copied from
// pfm-walk3.mjs, which is left as it is.
//   node pfm-walk4.mjs <site folder> <round4 picture folder> [engine filter] [scenario filter, e.g. 1,4]
import { chromium, webkit } from '@playwright/test'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, extname, normalize } from 'node:path'
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'

const [site, shots, onlyEng, onlyScen] = process.argv.slice(2)
const SCEN = onlyScen ? new Set(onlyScen.split(',')) : null
const PORT = 4374, ROOT = `http://localhost:${PORT}/Raptor/`
const LINKS = { M: ROOT, P1: ROOT + 'pr/1/', P2: ROOT + 'pr/2/', P5: ROOT + 'pr/5/', P9: ROOT + 'pr/9/' }
const sleep = ms => new Promise(r => setTimeout(r, ms))

/* pfm-serve.mjs's server (one address, a missing path a 404) with overrides per folder: mode 'away' answers 404 for
   everything under it; a mode with a `note` leaves only closed.txt (the closing job's note: `note` as its words, or a 301
   to /Raptor/closed-ok.txt when `redirect`), every other file 404 */
const over = new Map(); let hung = 0
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain' }
const srv = await new Promise(res => {
  const s = createServer(async (req, resp) => {
    const url = new URL(req.url, 'http://x')
    if (!url.pathname.startsWith('/Raptor/')) { resp.writeHead(404); resp.end('not found'); return }
    const sub = url.pathname.slice('/Raptor/'.length)
    if (sub === 'closed-ok.txt') { resp.writeHead(200, { 'content-type': 'text/plain' }); resp.end('pull request closed\n'); return }
    for (const [prefix, o] of over) if (sub.startsWith(prefix)) {
      if (o.mode === 'away' || sub !== prefix + 'closed.txt') { resp.writeHead(404); resp.end('not found'); return }
      if (o.mode === 'hang') { hung++; return }   // never answered
      if (o.redirect) { resp.writeHead(301, { location: '/Raptor/closed-ok.txt' }); resp.end(); return }
      resp.writeHead(200, { 'content-type': 'text/plain' }); resp.end(o.note); return
    }
    const rel = normalize(decodeURIComponent(sub))
    if (rel.startsWith('..')) { resp.writeHead(404); resp.end(); return }
    let file = join(site, rel)
    try { if ((await stat(file)).isDirectory()) file = join(file, 'index.html') } catch { resp.writeHead(404); resp.end('not found'); return }
    try { const body = await readFile(file); resp.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' }); resp.end(body) }
    catch { resp.writeHead(404); resp.end('not found') }
  })
  s.listen(PORT, () => res(s))
})

/* ---------- helpers (from pfm-walk3.mjs) ---------- */
async function vis(page) {
  await page.waitForSelector('#luser:visible, #vWeek .day', { state: 'attached', timeout: 20000 })
  return page.locator('#luser').isVisible()
}
async function signIn(page, who = 'ad') {
  await page.waitForSelector('#luser', { timeout: 20000 })
  await page.fill('#luser', who); await page.fill('#lpass', who === 'ad' ? 'a' : 'us')
  await page.click('#loginForm button[type=submit]')
  await page.waitForFunction(() => { const l = document.querySelector('#luser'); return (!l || !l.offsetParent) && !!window.CURPAGE && !!document.querySelector('#topnav, #burger') }, null, { timeout: 20000 })
  await sleep(900)
}
async function logout(page) {
  const desk = page.locator('#logoutBtn:visible, #topbar button:has-text("Logout"):visible, button:has-text("Logout"):visible')
  if (await desk.count()) await desk.first().click()
  else { await page.click('#burger'); await sleep(300); await page.locator('#drawer').getByText(/Log ?out/i).first().click() }
  await page.waitForSelector('#luser', { timeout: 15000 }); await sleep(300)
}
async function as(page, who) { if (!(await vis(page))) await logout(page); await signIn(page, who) }
async function go(page, id) {
  const tab = page.locator(`#topnav a[data-page="${id}"]:visible`)
  if (await tab.count()) await tab.click()
  else { await page.click('#burger'); await sleep(350); await page.locator(`#drawer a[data-page="${id}"]`).first().click() }
  await page.waitForFunction(p => window.CURPAGE === p, id, { timeout: 15000 })
  await sleep(600)
}
/* a tab opened on a link: signed in if asked, on a page */
async function open(page, url, id = 'editsched') {
  await page.goto(url); if (await vis(page)) await signIn(page)
  if ((await page.evaluate(() => window.CURPAGE)) !== id) await go(page, id)
}
async function rawStore(ctx) {
  const p = await ctx.newPage(); await p.goto(ROOT + 'favicon.svg')
  const r = await p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k) } return o })
  await p.close(); return r
}
async function dbList(ctx) {
  const p = await ctx.newPage(); await p.goto(ROOT + 'favicon.svg')
  const r = await p.evaluate(async () => typeof indexedDB.databases === 'function' ? (await indexedDB.databases()).map(d => d.name).sort() : ['(the browser lists no databases)'])
  await p.close(); return r
}
const part = (raw, sp) => Object.fromEntries(Object.entries(raw).filter(([k]) => sp ? k.startsWith('space:' + sp + ':') : !k.startsWith('space:')))
const diffKeys = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => a[k] !== b[k])
const holds = (obj, word) => Object.entries(obj).filter(([, v]) => v.includes(word)).map(([k]) => k)
async function press(page, loc, touch) {
  const el = loc.first()
  await el.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' })); await sleep(250)
  const at = await el.evaluate(e => { const b = e.getBoundingClientRect(); const x = b.left + b.width / 2, y = b.top + b.height / 2; const h = document.elementFromPoint(x, y); return { x, y, ok: !!h && (h === e || e.contains(h)), over: h ? h.tagName + '.' + String(h.className).slice(0, 40) : 'nothing' } })
  if (!at.ok) throw new Error('covered: ' + at.over)
  if (touch) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y)
  await sleep(500)
}
const bandUp = (page, words) => page.evaluate(w => [...document.querySelectorAll('.saveband, .savestat')].some(e => (e.offsetWidth || e.offsetHeight) && (e.textContent || '').includes(w)), words)

/* ---------- Edit Schedule's typed boxes (day 0): the day note and others, by their own key ---------- */
const BOX = k => `#page-editsched [data-txt="${k}"], [data-txt="${k}"]:visible`
const NOTE = 'dn:0.0'
async function readKey(page, k) { return ((await page.locator(BOX(k)).first().textContent()) || '').trim() }
async function typeKey(page, k, text, wait = 1200) {
  const box = page.locator(BOX(k)).first()
  await box.scrollIntoViewIfNeeded(); await box.click(); await sleep(300)
  await page.keyboard.press('Control+A'); await page.keyboard.type(text); await page.keyboard.press('Enter')
  if (wait) await sleep(wait)             // past the 300 ms save coalesce
}
/* two more typed boxes of day 0, free text: scheduler notes first (pn, dtn, sn, gn), then any other */
async function otherKeys(page) {
  const all = await page.$$eval('#page-editsched [data-txt]', els => els.filter(e => e.offsetParent && e.isContentEditable).map(e => e.dataset.txt))
  const pri = all.filter(k => /^(pn|dtn|sn|gn|ap):/.test(k) && k !== NOTE)
  const rest = all.filter(k => !pri.includes(k) && k !== NOTE)
  return [...pri, ...rest].slice(0, 2)
}
const vals = async (page, keys) => Object.fromEntries(await Promise.all(keys.map(async k => [k, await readKey(page, k)])))
async function reloadEdit(page) { await page.reload(); if (await vis(page)) await signIn(page); await go(page, 'editsched') }

/* ---------- the Inputs calendar: one seed input, a day's cards ---------- */
async function inputsDay(page, iso, touch) {
  await go(page, 'inputs')
  if (await page.locator('#inMemberMode[aria-selected="false"]').count()) await press(page, page.locator('#inMemberMode'), touch)
  if (await page.locator('#inCalBtn[aria-pressed="false"]').count()) await press(page, page.locator('#inCalBtn'), touch)
  await sleep(400)
  await press(page, page.locator(`#inpCal [data-icday="${iso}"]`), touch)
  await page.locator('[data-testid="win-inputsday"]').waitFor({ timeout: 8000 }); await sleep(400)
}
async function closeWins(page) {
  for (let i = 0; i < 4; i++) {
    const open = await page.locator('[data-testid="win-inputedit"], [data-testid="win-inputsday"]').count()
    if (!open) break
    await page.keyboard.press('Escape'); await sleep(300)
  }
}
async function dayRemarks(page, iso, touch) {
  await inputsDay(page, iso, touch)
  const r = await page.locator('[data-testid="win-inputsday"] [data-testid="idy-rmk"]').allInnerTexts()
  await pic0(page, 'x'); await closeWins(page); return r
}
const pic0 = async () => {}   // placeholder replaced per run below
async function addInput(page, iso, rmk, touch) {
  await inputsDay(page, iso, touch)
  await press(page, page.locator('#icPopAdd'), touch)
  await page.locator('[data-testid="win-inputedit"]').waitFor({ timeout: 8000 })
  await page.selectOption('#inpEditPerson', 'bane'); await page.selectOption('#inpEditType', 'Meeting'); await page.fill('#inpEditRmk', rmk)
  await press(page, page.locator('#inpEditSave'), touch); await sleep(1200); await closeWins(page)
}
async function changeInput(page, iso, rmk, touch, del = false) {
  await inputsDay(page, iso, touch)
  await press(page, page.locator('[data-testid="idy-open"]'), touch)
  await page.locator('[data-testid="win-inputedit"]').waitFor({ timeout: 8000 })
  if (del) {
    await press(page, page.locator('#inpEditDel'), touch)
    await sleep(500); if (await page.locator('[data-testid="win-inputedit"] #inpEditDel').count()) await press(page, page.locator('[data-testid="win-inputedit"] #inpEditDel'), touch).catch(() => {})
  } else { await page.fill('#inpEditRmk', rmk); await press(page, page.locator('#inpEditSave'), touch) }
  await sleep(1200); await closeWins(page)
}

/* ======================================================================================================================= */
const RUNS = [['chromium', chromium, 'desk'], ['webkit', webkit, 'phone']]
for (const [engName, eng, size] of RUNS) {
  if (onlyEng && onlyEng !== engName) continue
  const results = []
  const ok = (run, step, pass, detail) => { results.push({ run, step, pass, detail: detail === undefined ? '' : String(detail) }); console.log((pass === null ? 'RECORD' : pass ? 'PASS  ' : 'FAIL  ') + ' ' + run + ' · ' + step + (detail ? ' — ' + String(detail).slice(0, 500) : '')) }
  const run = engName + '-' + size, touch = size === 'phone'
  const dir = join(shots, '5c-' + run); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true })
  let n = 0
  const pic = (page, name) => page.screenshot({ path: join(dir, String(++n).padStart(2, '0') + '-' + name + '.png') }).catch(e => console.log('picture failed ' + name + ': ' + e.message))
  over.clear()
  const browser = await eng.launch()
  const ctx = await browser.newContext(touch ? { viewport: { width: 402, height: 874 }, hasTouch: true, deviceScaleFactor: 1 } : { viewport: { width: 1536, height: 860 } })
  const errors = [], cancelled = []
  const PREVIEW_INDEX = /\/Raptor\/pr\/\d+\/closed\.txt$/
  ctx.on('page', pg => {
    pg.on('pageerror', e => errors.push('page error ' + pg.url() + ' ' + e.message))
    pg.on('response', r => { if (r.status() >= 400 && !/favicon\.ico/.test(r.url()) && !(r.status() === 404 && PREVIEW_INDEX.test(r.url()))) errors.push(r.status() + ' ' + r.url()) })
    pg.on('requestfailed', r => {
      /* the brief: a cancelled check when a tab moves away is not a finding — kept apart and counted */
      if (r.method() === 'GET' && (PREVIEW_INDEX.test(r.url()) || /closed-ok\.txt$/.test(r.url()))) { cancelled.push(r.url()); return }
      errors.push('download failed ' + r.method() + ' ' + r.url() + ' ' + (r.failure()?.errorText || '') + ' (tab at ' + (pg.isClosed() ? 'a closed tab' : pg.url()) + ')')
    })
    pg.on('dialog', d => { if (d.type() !== 'beforeunload') errors.push('native dialog ' + d.type() + ': ' + d.message()); d.accept().catch(() => {}) })
  })
  const want = s => !SCEN || SCEN.has(String(s))
  const scen = async (s, name, fn) => {
    if (!want(s)) return
    const k0 = results.length
    try { await fn() } catch (e) {
      ok(run, s + ' ' + name + ' — the scenario ran', false, 'THREW ' + String(e && e.message || e).split('\n')[0].slice(0, 300) + ' @ ' + String(e.stack || '').split('\n').filter(l => /pfm-walk4/.test(l)).slice(0, 2).map(l => l.replace(/.*pfm-walk4\.mjs:/, 'line ')).join(' | '))
      for (const [i, pg] of ctx.pages().entries()) await pg.screenshot({ path: join(dir, `s${s}-THREW-tab${i}.png`) }).catch(() => {})
    }
    console.log('  ' + run + ' scenario ' + s + ': ' + (results.slice(k0).some(r => r.pass === false) ? 'has a FAIL' : 'no FAIL'))
  }
  const closeAll = async keep => { for (const pg of ctx.pages()) if (!keep.includes(pg)) await pg.close().catch(() => {}) }
  try {
    /* ---- 5b. the closed-preview clean-up, the new rule: only pr/<n>/closed.txt, "pull request closed", removes ---- */
    await scen('5b', 'closed-preview clean-up (new rule)', async () => {
      const mk = async (url, text) => { const p = await ctx.newPage(); await open(p, url); await typeKey(p, NOTE, text); await sleep(800); await p.close() }
      for (const [u, w] of [[LINKS.P1, 'CLEAN-P1'], [LINKS.P5, 'CLEAN-P5'], [LINKS.P2, 'CLEAN-P2'], [LINKS.P9, 'CLEAN-P9'], [LINKS.M, 'CLEAN-M']]) await mk(u, w)
      const keysOf = (raw, sp) => Object.keys(part(raw, sp)).length
      const t = await ctx.newPage()
      const visit = async name => { await t.goto(LINKS.M); await sleep(500); await t.goto(LINKS.P1); if (await vis(t)) await signIn(t); await sleep(15000); await pic(t, name) }
      const snap = async () => ({ raw: await rawStore(ctx), db: await dbList(ctx) })
      const summary = (a, b) => `keys M ${keysOf(a.raw, null)}→${keysOf(b.raw, null)}, P1 ${keysOf(a.raw, 'pr-1')}→${keysOf(b.raw, 'pr-1')}, P2 ${keysOf(a.raw, 'pr-2')}→${keysOf(b.raw, 'pr-2')}, P5 ${keysOf(a.raw, 'pr-5')}→${keysOf(b.raw, 'pr-5')} · databases ${JSON.stringify(a.db)} → ${JSON.stringify(b.db)}`
      const same = (a, b, sp) => diffKeys(part(a.raw, sp), part(b.raw, sp)).length === 0
      const dbHas = (s, n) => s.db.includes('space:pr-' + n + ':raptor-docs')
      let s0 = await snap()
      ok(run, '5b set-up: M, P1, P2, P5 each hold data and a documents database', keysOf(s0.raw, null) > 0 && keysOf(s0.raw, 'pr-1') > 0 && keysOf(s0.raw, 'pr-2') > 0 && keysOf(s0.raw, 'pr-5') > 0 && dbHas(s0, 5), summary(s0, s0))
      /* (a) P5's folder answers 404 for everything */
      over.set('pr/5/', { mode: 'away' }); await visit('s5b-a-P5-all-404'); let s1 = await snap()
      ok(run, '5b (a) P5\'s folder all 404: P5\'s keys and database KEPT', same(s0, s1, 'pr-5') && keysOf(s1.raw, 'pr-5') > 0 && dbHas(s1, 5) && same(s0, s1, null) && same(s0, s1, 'pr-2'), summary(s0, s1))
      /* (b) only closed.txt with the closing note */
      over.set('pr/5/', { mode: 'note', note: 'pull request closed\n' }); await visit('s5b-b-P5-closed-note'); let s2 = await snap()
      ok(run, '5b (b) P5 serves closed.txt "pull request closed": P5\'s keys and database REMOVED; M, P1, P2 untouched', keysOf(s2.raw, 'pr-5') === 0 && !dbHas(s2, 5) && same(s1, s2, null) && same(s1, s2, 'pr-1') && same(s1, s2, 'pr-2') && dbHas(s2, 2), summary(s1, s2))
      /* (c) P2's closed.txt other words */
      over.set('pr/2/', { mode: 'note', note: 'closed' }); await visit('s5b-c-P2-other-words'); let s3 = await snap()
      ok(run, '5b (c) P2 serves closed.txt "closed": P2 KEPT', same(s2, s3, 'pr-2') && keysOf(s3.raw, 'pr-2') > 0 && dbHas(s3, 2) && same(s2, s3, null), summary(s2, s3))
      /* (d) P2's closed.txt a 301 to a URL serving the right note */
      over.set('pr/2/', { mode: 'note', redirect: true }); await visit('s5b-d-P2-redirect-to-right-note'); let s4 = await snap()
      ok(run, '5b (d) P2\'s closed.txt answers a 301 to a URL serving the right note: P2 KEPT', same(s3, s4, 'pr-2') && keysOf(s4.raw, 'pr-2') > 0 && dbHas(s4, 2) && same(s3, s4, null), summary(s3, s4))
      /* (e) reopened: P5's bundle whole again, no closed.txt; seeded again through the app */
      over.clear(); await mk(LINKS.P5, 'CLEAN-P5-AGAIN'); const s5 = await snap()
      ok(run, '5b (e) set-up: P5 seeded again through the app', keysOf(s5.raw, 'pr-5') > 0, summary(s4, s5))
      await visit('s5b-e-P5-reopened'); const s6 = await snap()
      ok(run, '5b (e) P5 reopened (folder whole, no closed.txt): P5 KEPT, others untouched', same(s5, s6, 'pr-5') && keysOf(s6.raw, 'pr-5') > 0 && dbHas(s6, 5) && same(s5, s6, null) && same(s5, s6, 'pr-2'), summary(s5, s6))
      /* (f) P5 holds the closing note, P9's closed.txt is held open without an answer */
      over.clear(); over.set('pr/5/', { mode: 'note', note: 'pull request closed\n' }); over.set('pr/9/', { mode: 'hang' })
      const s7 = await snap(); const hung0 = hung
      await t.goto(LINKS.M); await sleep(500); const tStart = Date.now(); await t.goto(LINKS.P1); if (await vis(t)) await signIn(t)
      let goneAt = null
      for (let i = 0; i < 15 && goneAt === null; i++) { await sleep(1000); const r = await rawStore(ctx); if (keysOf(r, 'pr-5') === 0) goneAt = Math.round((Date.now() - tStart) / 100) / 10 }
      const hungSeen = hung - hung0
      await sleep(Math.max(0, 15000 - (Date.now() - tStart))); await pic(t, 's5c-f-P5-closed-P9-hangs'); const s8 = await snap()
      const errsF = errors.length
      ok(run, '5c (f) P5 removed within the 15 s while P9 request hangs', goneAt !== null && goneAt < 15 && keysOf(s8.raw, 'pr-5') === 0 && !dbHas(s8, 5), `P5 keys ${keysOf(s7.raw, 'pr-5')}→${keysOf(s8.raw, 'pr-5')}, first seen gone at ${goneAt} s after P1 opened; the server received ${hungSeen} hanging closed.txt request(s) for P9 · databases ${JSON.stringify(s8.db)}`)
      ok(run, '5c (f) P9 kept, M/P1/P2 untouched', same(s7, s8, 'pr-9') && keysOf(s8.raw, 'pr-9') > 0 && dbHas(s8, 9) && same(s7, s8, null) && same(s7, s8, 'pr-2') && same(s7, s8, 'pr-1'), summary(s7, s8) + ` · P9 ${keysOf(s7.raw, 'pr-9')}→${keysOf(s8.raw, 'pr-9')}`)
      ok(run, '5c (f) no page error', errsF === 0, errors.slice(0, 4).join(' | '))
      over.clear(); await closeAll([])
    })

    ok(run, 'no page error or failed download in the whole run', errors.length === 0, errors.slice(0, 6).join(' | '))
    ok(run, 'RECORD cancelled closed-preview checks (a tab moved away) — not counted', null, String(cancelled.length))
  } catch (e) {
    ok(run, 'the run itself', false, String(e).slice(0, 300) + ' @ ' + String(e.stack || '').split('\n').filter(l => /pfm-walk4/.test(l)).slice(0, 2).join(' | '))
    for (const [i, pg] of ctx.pages().entries()) await pg.screenshot({ path: join(dir, 'THREW-tab' + i + '.png') }).catch(() => {})
  } finally { await browser.close() }
  writeFileSync(join(shots, 'results-5c-' + engName + '.json'), JSON.stringify(results, null, 1))
  console.log(engName + ': ' + (results.filter(r => r.pass === false).length ? 'FAILS ABOVE' : 'every check passed'))
}
srv.closeAllConnections?.(); srv.close()
