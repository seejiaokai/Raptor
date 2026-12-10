// Chat 294 — [PAGES-FOLLOWS-MAIN] WALK ROUND 4 (his D3356: each GitHub link keeps its own saved data). The brief:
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
const PORT = 4372, ROOT = `http://localhost:${PORT}/Raptor/`
const LINKS = { M: ROOT, P1: ROOT + 'pr/1/', P2: ROOT + 'pr/2/', P5: ROOT + 'pr/5/' }
const sleep = ms => new Promise(r => setTimeout(r, ms))

/* pfm-serve.mjs's server (one address, a missing path a 404), plus two switches for scenario 5: a path the server now
   answers 404 for (a closed preview) and a path it answers 301 → /Raptor/ for (a redirect) */
const away = new Set(), redirect = new Set()
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' }
const srv = await new Promise(res => {
  const s = createServer(async (req, resp) => {
    const url = new URL(req.url, 'http://x')
    if (!url.pathname.startsWith('/Raptor/')) { resp.writeHead(404); resp.end('not found'); return }
    const sub = url.pathname.slice('/Raptor/'.length)
    for (const a of away) if (sub.startsWith(a)) { resp.writeHead(404); resp.end('not found'); return }
    for (const a of redirect) if (sub.startsWith(a)) { resp.writeHead(301, { location: '/Raptor/' }); resp.end(); return }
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
  const dir = join(shots, run + (SCEN ? '-only-' + [...SCEN].join('_') : '')); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true })
  let n = 0
  const pic = (page, name) => page.screenshot({ path: join(dir, String(++n).padStart(2, '0') + '-' + name + '.png') }).catch(e => console.log('picture failed ' + name + ': ' + e.message))
  away.clear(); redirect.clear()
  const browser = await eng.launch()
  const ctx = await browser.newContext(touch ? { viewport: { width: 402, height: 874 }, hasTouch: true, deviceScaleFactor: 1 } : { viewport: { width: 1536, height: 860 } })
  const errors = [], cancelled = []
  const PREVIEW_INDEX = /\/Raptor\/pr\/\d+\/index\.html$/
  ctx.on('page', pg => {
    pg.on('pageerror', e => errors.push('page error ' + pg.url() + ' ' + e.message))
    pg.on('response', r => { if (r.status() >= 400 && !/favicon\.ico/.test(r.url()) && !(r.status() === 404 && PREVIEW_INDEX.test(r.url()))) errors.push(r.status() + ' ' + r.url()) })
    pg.on('requestfailed', r => {
      /* the brief: a cancelled check when a tab moves away is not a finding — kept apart and counted */
      if (r.method() === 'HEAD' && (PREVIEW_INDEX.test(r.url()) || r.url() === ROOT)) { cancelled.push(r.url()); return }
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
    /* ---- 1. two tabs at once ---- */
    await scen(1, 'two tabs at once', async () => {
      const A = await ctx.newPage(), B = await ctx.newPage()
      await open(A, LINKS.M); await open(B, LINKS.P1)
      const keys = [NOTE, ...(await otherKeys(A))]
      const [k0, k1, k2] = keys
      const a0 = await vals(A, keys), b0 = await vals(B, keys)
      ok(run, '1 RECORD the three boxes used', null, keys.join(', ') + ' · M ' + JSON.stringify(a0) + ' · P1 ' + JSON.stringify(b0))
      let navs = 0; A.on('framenavigated', f => { if (f === A.mainFrame()) navs++ })
      await typeKey(B, k0, 'B-NOTE'); await typeKey(B, k1, 'BB1'); await typeKey(B, k2, 'BB2')
      const b1 = await vals(B, keys); await pic(B, 's1-P1-three-edits')
      await typeKey(A, k0, 'A-EDIT'); const a1 = await readKey(A, k0)
      await press(A, A.locator('#undoBtn:visible'), touch); await sleep(900)
      const aU = await vals(A, keys); await pic(A, 's1-M-after-Undo')
      await press(A, A.locator('#redoBtn:visible'), touch); await sleep(900)
      const aR = await vals(A, keys); await pic(A, 's1-M-after-Redo')
      await go(A, 'viewsched'); await go(A, 'editsched'); const aBack = await vals(A, keys)
      const bandA = (await bandUp(A, 'Not saved')) || (await bandUp(A, 'Not kept')); const navsBeforeReload = navs
      await reloadEdit(A); const aEnd = await vals(A, keys); await pic(A, 's1-M-after-reload')
      const anyB = o => Object.values(o).some(v => /B-NOTE|BB1|BB2/.test(v))
      ok(run, '1 M: Undo took back only M\'s own edit; Redo put it again', aU[k0] === a0[k0] && aU[k1] === a0[k1] && aU[k2] === a0[k2] && aR[k0] === a1, `after Undo ${JSON.stringify(aU)} · after Redo ${JSON.stringify(aR)} · typed ${JSON.stringify(a1)}`)
      ok(run, '1 M never shows anything of P1\'s (untouched tab, after a page change, after reload)', !anyB(aU) && !anyB(aR) && !anyB(aBack) && !anyB(aEnd), JSON.stringify({ aBack, aEnd }))
      ok(run, '1 M ends with its own edit and the demo values of the other boxes', aEnd[k0] === a1 && aEnd[k1] === a0[k1] && aEnd[k2] === a0[k2], JSON.stringify(aEnd))
      ok(run, '1 M: no warning band, and no reload of its own before the reload we pressed', !bandA && navsBeforeReload === 0, `band ${bandA} · own navigations ${navsBeforeReload}`)
      let raw = await rawStore(ctx)
      ok(run, '1 raw store: P1\'s three edits only under space:pr-1:, M\'s only in M\'s keys', holds(part(raw, 'pr-1'), 'B-NOTE').length > 0 && holds(part(raw, null), 'B-NOTE').length === 0 && holds(part(raw, null), 'A-EDIT').length > 0 && holds(part(raw, 'pr-1'), 'A-EDIT').length === 0, `P1 has B-NOTE in ${holds(part(raw, 'pr-1'), 'B-NOTE').length} keys; M has B-NOTE in ${holds(part(raw, null), 'B-NOTE').length}; M has A-EDIT in ${holds(part(raw, null), 'A-EDIT').length}, P1 in ${holds(part(raw, 'pr-1'), 'A-EDIT').length}`)
      ok(run, '1 P1\'s tab (never reloaded) still shows its own three', JSON.stringify(await vals(B, keys)) === JSON.stringify(b1), JSON.stringify(await vals(B, keys)))

      /* swap: A left open on P1, B moved to M and writes */
      await open(A, LINKS.P1); const aP1 = await vals(A, keys)
      await open(B, LINKS.M); await typeKey(B, k0, 'M-SWAP'); await typeKey(B, k1, 'MS1')
      const aStill = await vals(A, keys)
      await typeKey(A, k2, 'A-ON-P1'); await press(A, A.locator('#undoBtn:visible'), touch); await sleep(900)
      const aSU = await vals(A, keys); await press(A, A.locator('#redoBtn:visible'), touch); await sleep(900)
      const aSR = await vals(A, keys); await go(A, 'viewsched'); await go(A, 'editsched'); await reloadEdit(A); const aSE = await vals(A, keys); await pic(A, 's1-swap-P1-tab-after-reload')
      const anyM = o => Object.values(o).some(v => /M-SWAP|MS1/.test(v))
      ok(run, '1 swap: A on P1 (left open) never shows M\'s new edits; Undo/Redo touch only its own', !anyM(aStill) && !anyM(aSU) && !anyM(aSR) && !anyM(aSE) && aSU[k2] === aP1[k2] && aSR[k2] === 'A-ON-P1' && aSE[k0] === 'B-NOTE', JSON.stringify({ aP1, aStill, aSU, aSR, aSE }))
      await reloadEdit(B); const mE = await vals(B, keys); await pic(B, 's1-swap-M-tab-after-reload')
      ok(run, '1 swap: M keeps its own two edits and none of P1\'s', mE[k0] === 'M-SWAP' && mE[k1] === 'MS1' && !/A-ON-P1/.test(mE[k2]), JSON.stringify(mE))
      raw = await rawStore(ctx)
      ok(run, '1 swap raw store: "A-ON-P1" only under P1, "M-SWAP" only in M', holds(part(raw, 'pr-1'), 'A-ON-P1').length > 0 && holds(part(raw, null), 'A-ON-P1').length === 0 && holds(part(raw, null), 'M-SWAP').length > 0 && holds(part(raw, 'pr-1'), 'M-SWAP').length === 0, 'ok')

      /* two tabs of one link: the edit shows after the other reloads — P1, then M */
      for (const [lab, url] of [['P1', LINKS.P1], ['M', LINKS.M]]) {
        const X = await ctx.newPage(), Y = await ctx.newPage()
        await open(X, url); await open(Y, url)
        await typeKey(X, k1, 'TWO-' + lab); await reloadEdit(Y); const seen = await readKey(Y, k1); await pic(Y, `s1-${lab}-second-tab-after-reload`)
        ok(run, `1 two tabs of ${lab}: an edit in one shows in the other after its reload`, seen === 'TWO-' + lab, JSON.stringify(seen))
        await X.close(); await Y.close()
      }
      ok(run, '1 RECORD both links agree (see the two lines above)', null, 'two tabs of P1 and two tabs of M each carried the edit across')
      await closeAll([])
    })

    /* ---- 2. leaving right after an edit ---- */
    await scen(2, 'leaving right after an edit', async () => {
      const base = await ctx.newPage(); await open(base, LINKS.P2); const demo = await readKey(base, NOTE); await base.close()
      const T = await ctx.newPage(); await open(T, LINKS.P1)
      /* the note typed and Enter pressed, then at once the address typed — no wait for the save */
      await typeKey(T, NOTE, 'LEAVE-P1-NOTE', 0); await pic(T, 's2-P1-typed-just-before-leaving')
      await T.goto(LINKS.M); if (await vis(T)) await signIn(T); await go(T, 'editsched')
      const mBefore = await readKey(T, NOTE)
      ok(run, '2 M opens without P1\'s note', !/LEAVE-P1-NOTE/.test(mBefore), JSON.stringify(mBefore))
      await typeKey(T, NOTE, 'LEAVE-M-NOTE'); await T.goto(LINKS.P2); if (await vis(T)) await signIn(T); await go(T, 'editsched')
      const p2 = await readKey(T, NOTE); await pic(T, 's2-P2-after-leaving')
      ok(run, '2 P2 has neither note', p2 === demo, `${JSON.stringify(p2)} (demo ${JSON.stringify(demo)})`)
      const expect = { M: 'LEAVE-M-NOTE', P1: 'LEAVE-P1-NOTE', P2: demo }
      const where = () => T.url().includes('/pr/1/') ? 'P1' : T.url().includes('/pr/2/') ? 'P2' : 'M'
      const here = async () => { if (await vis(T)) await signIn(T); if ((await T.evaluate(() => window.CURPAGE)) !== 'editsched') await go(T, 'editsched'); return readKey(T, NOTE) }
      for (const [step, nav, exp] of [['Back', () => T.goBack(), 'M'], ['Back', () => T.goBack(), 'P1'], ['Forward', () => T.goForward(), 'M'], ['Forward', () => T.goForward(), 'P2']]) {
        await nav(); await sleep(1500); const w = where(); const note = await here(); await pic(T, `s2-${step}-on-${w}`)
        ok(run, `2 ${step}: the tab is on ${exp}`, w === exp, T.url())
        ok(run, `2 ${step} on ${w}: its own world, never another link's`, note === expect[w], `${JSON.stringify(note)} (should be ${JSON.stringify(expect[w])})`)
        await T.reload(); const note2 = await here()
        ok(run, `2 ${step} then reload on ${w}: still its own`, note2 === expect[w], JSON.stringify(note2))
      }
      const raw = await rawStore(ctx)
      ok(run, '2 raw store: P1\'s note only under P1, M\'s only in M, neither under P2', holds(part(raw, 'pr-1'), 'LEAVE-P1-NOTE').length > 0 && holds(part(raw, null), 'LEAVE-P1-NOTE').length === 0 && holds(part(raw, null), 'LEAVE-M-NOTE').length > 0 && holds(part(raw, 'pr-1'), 'LEAVE-M-NOTE').length === 0 && holds(part(raw, 'pr-2'), 'LEAVE-').length === 0, `P1 note in ${holds(part(raw, 'pr-1'), 'LEAVE-P1-NOTE').length} keys (M ${holds(part(raw, null), 'LEAVE-P1-NOTE').length}); M note in ${holds(part(raw, null), 'LEAVE-M-NOTE').length} (P1 ${holds(part(raw, 'pr-1'), 'LEAVE-M-NOTE').length}); P2 ${holds(part(raw, 'pr-2'), 'LEAVE-').length}`)
      await closeAll([])
    })

    /* ---- 3. an old tab left open ---- */
    await scen(3, 'an old tab left open', async () => {
      const DAY = '2026-12-17'
      /* the same seed input on each link first (the demo has none), made with the page's own controls */
      for (const [lab, url] of [['M', LINKS.M], ['P1', LINKS.P1], ['P2', LINKS.P2]]) {
        const s = await ctx.newPage(); await open(s, url, 'inputs'); await addInput(s, DAY, 'SEED', touch); const r = await dayRemarks(s, DAY, touch)
        ok(run, `3 set-up: ${lab} holds the seed input`, r.length === 1 && r[0] === 'SEED', JSON.stringify(r)); await s.close()
      }
      /* three tabs opened before anything changes, each on the Inputs page */
      const TM = await ctx.newPage(), T1 = await ctx.newPage(), T2 = await ctx.newPage()
      await open(TM, LINKS.M, 'inputs'); await open(T1, LINKS.P1, 'inputs'); await open(T2, LINKS.P2, 'inputs')
      await changeInput(TM, DAY, 'M-CHANGED', touch); await pic(TM, 's3-M-changed')
      await changeInput(T1, DAY, 'P1-CHANGED', touch); await go(T1, 'viewsched'); await go(T1, 'inputs'); await pic(T1, 's3-P1-changed-and-back')
      await changeInput(T2, DAY, '', touch, true); await pic(T2, 's3-P2-deleted')
      await go(TM, 'editsched'); await typeKey(TM, NOTE, 'M-UNRELATED'); await pic(TM, 's3-M-old-tab-unrelated-edit')
      const out = {}
      for (const [lab, pg, url] of [['M', TM, LINKS.M], ['P1', T1, LINKS.P1], ['P2', T2, LINKS.P2]]) {
        await pg.reload(); if (await vis(pg)) await signIn(pg)
        out[lab] = await dayRemarks(pg, DAY, touch); await pic(pg, `s3-${lab}-after-reload`)
      }
      await go(TM, 'editsched'); const mNote = await readKey(TM, NOTE)
      ok(run, '3 after reloads: M keeps M-CHANGED, P1 keeps P1-CHANGED, P2 has none', out.M.join() === 'M-CHANGED' && out.P1.join() === 'P1-CHANGED' && out.P2.length === 0, JSON.stringify(out))
      ok(run, '3 M\'s unrelated edit from the old tab is kept', mNote === 'M-UNRELATED', JSON.stringify(mNote))
      const raw = await rawStore(ctx)
      ok(run, '3 raw store: each version only under its own link', holds(part(raw, null), 'P1-CHANGED').length === 0 && holds(part(raw, 'pr-1'), 'M-CHANGED').length === 0 && holds(part(raw, 'pr-2'), 'CHANGED').length === 0 && holds(part(raw, 'pr-1'), 'M-UNRELATED').length === 0, 'M-CHANGED in ' + holds(part(raw, null), 'M-CHANGED').length + ' M keys; P1-CHANGED in ' + holds(part(raw, 'pr-1'), 'P1-CHANGED').length + ' P1 keys')
      await closeAll([])
    })

    /* ---- 4. view choices ---- */
    await scen(4, 'view choices', async () => {
      /* the side panel is the Scheduler Board's: opened from Edit Schedule's day 0, read, dragged, closed with its Done */
      const panel = async (page, dx) => {
        await go(page, 'editsched'); await page.locator('#eWeek [data-sbday="0"]:visible').first().click()
        await page.waitForSelector('#schedBoard:not([hidden])'); await sleep(500)
        const g = page.locator('#schedBoard [data-sidegrip]:visible')
        if (!(await g.count())) { await closeBoard(page); return null }
        if (dx) { const bb = await g.first().boundingBox(); const x = bb.x + bb.width / 2, y = bb.y + bb.height / 2; await page.mouse.move(x, y); await page.mouse.down(); for (let i = 1; i <= 8; i++) await page.mouse.move(x + dx * i / 8, y); await page.mouse.up(); await sleep(400) }
        const w = await g.first().getAttribute('aria-valuenow'); await pic(page, 's4-board-panel-' + w); await closeBoard(page); return w
      }
      const closeBoard = async page => { await page.locator('#schedBoard button:visible', { hasText: /Done/ }).first().click(); await page.waitForSelector('#schedBoard', { state: 'hidden', timeout: 8000 }).catch(() => {}); await sleep(400) }
      const expandPressed = async (page, t) => { await go(page, 'inputs'); if (await page.locator('#inMemberMode[aria-selected="false"]').count()) await press(page, page.locator('#inMemberMode'), t); if (await page.locator('#inCalBtn[aria-pressed="false"]').count()) await press(page, page.locator('#inCalBtn'), t); await sleep(400); return page.locator('[data-testid="ib-expand"]').first().getAttribute('aria-pressed') }
      const drag = async (page, dx) => {
        const g = await gripOf(page); if (!g) return false
        const b = await g.boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2 + dx, b.y + b.height / 2, { steps: 8 }); await page.mouse.up(); await sleep(500); return true
      }
      const M = await ctx.newPage(), P = await ctx.newPage()
      await open(M, LINKS.M)
      let mW = null
      if (!touch) {
        await panel(M, 0); mW = await panel(M, -120)
        ok(run, '4 M: the side panel dragged wider', Number(mW) > 320, 'width ' + mW)
      } else ok(run, '4 M: drag the side panel wider', null, 'NOT RUN on the phone: the grip is not drawn at a phone\'s width (the column is a drawer)')
      const e0 = await expandPressed(M, touch); await press(M, M.locator('[data-testid="ib-expand"]'), touch); const e1 = await M.locator('[data-testid="ib-expand"]').first().getAttribute('aria-pressed'); await pic(M, 's4-M-month-expanded')
      ok(run, '4 M: the Inputs month opened out with its own button', e0 === 'false' && e1 === 'true', `${e0} → ${e1}`)
      await M.reload(); if (await vis(M)) await signIn(M)
      const eR = await expandPressed(M, touch); await pic(M, 's4-M-month-after-reload')
      let mWR = null; if (!touch) mWR = await panel(M, 0)
      ok(run, '4 M after reload: choices kept', eR === 'true' && (touch || mWR === mW), `expand ${eR}${touch ? '' : ' · width ' + mWR + ' (was ' + mW + ')'}`)
      /* P1 opens on defaults */
      await open(P, LINKS.P1)
      let pW0 = null; if (!touch) pW0 = await panel(P, 0)
      const pe0 = await expandPressed(P, touch); await pic(P, 's4-P1-defaults')
      ok(run, '4 P1 opens on the defaults, not M\'s choices', pe0 === 'false' && (touch || pW0 === '320'), `expand ${pe0}${touch ? '' : ' · width ' + pW0}`)
      let pW1 = null
      if (!touch) { pW1 = await panel(P, -60); ok(run, '4 P1: the panel set to a different width', Number(pW1) > 320 && pW1 !== mW, 'width ' + pW1) }
      await expandPressed(P, touch); await press(P, P.locator('[data-testid="ib-expand"]'), touch)   // P1 opens the month out too, so its own key exists
      await M.reload(); if (await vis(M)) await signIn(M)
      let mW2 = null; if (!touch) mW2 = await panel(M, 0)
      const me2 = await expandPressed(M, touch)
      ok(run, '4 M after P1\'s choices: unchanged', me2 === 'true' && (touch || mW2 === mW), `expand ${me2}${touch ? '' : ' · width ' + mW2 + ' (was ' + mW + ')'}`)
      const raw = await rawStore(ctx)
      const mk = Object.keys(part(raw, null)).filter(k => /sbSideW|calexpand/.test(k)), pk = Object.keys(part(raw, 'pr-1')).filter(k => /sbSideW|calexpand/.test(k))
      ok(run, '4 raw store: each choice under its own link\'s keys', mk.length > 0 && pk.length > 0 && (touch || (part(raw, null)['raptorLocal:sbSideW'] === String(mW) && part(raw, 'pr-1')['space:pr-1:raptorLocal:sbSideW'] === String(pW1))), `M ${mk.map(k => k + '=' + raw[k]).join(', ')} · P1 ${pk.map(k => k + '=' + raw[k]).join(', ')}`)
      await closeAll([])
    })

    /* ---- 5. the closed-preview clean-up, on the final code ---- */
    await scen(5, 'closed-preview clean-up', async () => {
      const mk = async (url, text) => { const p = await ctx.newPage(); await open(p, url); await typeKey(p, NOTE, text); return p }
      const p1 = await mk(LINKS.P1, 'CLEAN-P1'), p5 = await mk(LINKS.P5, 'CLEAN-P5'), p2 = await mk(LINKS.P2, 'CLEAN-P2'), m = await mk(LINKS.M, 'CLEAN-M')
      await sleep(1000); await closeAll([])
      const keysOf = (raw, sp) => Object.keys(part(raw, sp)).length
      const raw0 = await rawStore(ctx), db0 = await dbList(ctx)
      ok(run, '5 set-up: P5 has data (keys, and its documents database)', keysOf(raw0, 'pr-5') > 0, `keys M ${keysOf(raw0, null)} · P1 ${keysOf(raw0, 'pr-1')} · P2 ${keysOf(raw0, 'pr-2')} · P5 ${keysOf(raw0, 'pr-5')} · databases ${JSON.stringify(db0)}`)
      /* P5 answers "not found" now */
      away.add('pr/5/')
      const t = await ctx.newPage(); await t.goto(LINKS.P1); if (await vis(t)) await signIn(t); await sleep(15000); await pic(t, 's5-P1-open-15s-P5-gone-from-server')
      const raw1 = await rawStore(ctx), db1 = await dbList(ctx)
      const dm = diffKeys(part(raw0, null), part(raw1, null)), d2 = diffKeys(part(raw0, 'pr-2'), part(raw1, 'pr-2')), d1 = diffKeys(part(raw0, 'pr-1'), part(raw1, 'pr-1'))
      ok(run, '5 P5\'s keys are gone', keysOf(raw1, 'pr-5') === 0, `P5 keys ${keysOf(raw0, 'pr-5')} → ${keysOf(raw1, 'pr-5')}`)
      ok(run, '5 P5\'s documents database is gone', !db1.includes('space:pr-5:raptor-docs'), `before ${JSON.stringify(db0)} · after ${JSON.stringify(db1)}` + (db0.includes('space:pr-5:raptor-docs') ? '' : ' (note: P5 had no documents database before either)'))
      ok(run, '5 M\'s, P1\'s and P2\'s data untouched (every key and value)', dm.length === 0 && d2.length === 0 && d1.length === 0 && db1.includes('raptor-docs') && db1.includes('space:pr-1:raptor-docs') && db1.includes('space:pr-2:raptor-docs') === db0.includes('space:pr-2:raptor-docs'), `changed M ${dm.join(',') || 'none'} · P1 ${d1.join(',') || 'none'} · P2 ${d2.join(',') || 'none'} · counts M ${keysOf(raw0, null)}→${keysOf(raw1, null)}, P1 ${keysOf(raw0, 'pr-1')}→${keysOf(raw1, 'pr-1')}, P2 ${keysOf(raw0, 'pr-2')}→${keysOf(raw1, 'pr-2')}`)
      /* P2 answers through a redirect: "could not tell" */
      redirect.add('pr/2/index.html')
      await t.goto(LINKS.M); await sleep(500); await t.goto(LINKS.P1); if (await vis(t)) await signIn(t); await sleep(15000); await pic(t, 's5-P1-open-15s-P2-redirects')
      const raw2 = await rawStore(ctx), db2 = await dbList(ctx)
      const e2 = diffKeys(part(raw1, 'pr-2'), part(raw2, 'pr-2')), em = diffKeys(part(raw1, null), part(raw2, null))
      ok(run, '5 P2 answering through a redirect: nothing removed (keys and documents database)', keysOf(raw2, 'pr-2') === keysOf(raw1, 'pr-2') && keysOf(raw2, 'pr-2') > 0 && e2.length === 0 && em.length === 0 && db2.includes('space:pr-2:raptor-docs') === db1.includes('space:pr-2:raptor-docs'), `P2 keys ${keysOf(raw1, 'pr-2')} → ${keysOf(raw2, 'pr-2')} · databases ${JSON.stringify(db2)}`)
      /* control: P2 plainly gone (404) is removed, so the redirect result is not just a clean-up that never runs */
      redirect.clear(); away.add('pr/2/')
      await t.goto(LINKS.M); await sleep(500); await t.goto(LINKS.P1); if (await vis(t)) await signIn(t); await sleep(15000)
      const raw3 = await rawStore(ctx)
      ok(run, '5 control: P2 answering a plain 404 is then removed (the clean-up does run on this run)', keysOf(raw3, 'pr-2') === 0 && diffKeys(part(raw2, null), part(raw3, null)).length === 0, `P2 keys ${keysOf(raw2, 'pr-2')} → ${keysOf(raw3, 'pr-2')}`)
      away.clear(); await closeAll([])
    })

    ok(run, 'no page error or failed download in the whole run', errors.length === 0, errors.slice(0, 6).join(' | '))
    ok(run, 'RECORD cancelled closed-preview checks (a tab moved away) — not counted', null, String(cancelled.length))
  } catch (e) {
    ok(run, 'the run itself', false, String(e).slice(0, 300) + ' @ ' + String(e.stack || '').split('\n').filter(l => /pfm-walk4/.test(l)).slice(0, 2).join(' | '))
    for (const [i, pg] of ctx.pages().entries()) await pg.screenshot({ path: join(dir, 'THREW-tab' + i + '.png') }).catch(() => {})
  } finally { await browser.close() }
  writeFileSync(join(shots, 'results-' + engName + (SCEN ? '-only-' + [...SCEN].join('_') : '') + '.json'), JSON.stringify(results, null, 1))
  console.log(engName + ': ' + (results.filter(r => r.pass === false).length ? 'FAILS ABOVE' : 'every check passed'))
}
srv.close()
