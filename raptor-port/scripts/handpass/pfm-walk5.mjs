// Chat 295 — [PAGES-FOLLOWS-MAIN] WALK ROUND 5 (his D3367: opening a preview clears every OTHER preview's saved test data,
// never the main link's, never its own; a cleared preview's next start begins again from the demo data). The brief:
// docs/superpowers/briefs/2026-12-06-pfm-walk5-brief.md. The main link M (/Raptor/) and previews P1, P2, P5 (/Raptor/pr/<n>/)
// on ONE local address (served by pfm-serve.mjs on port 4375) — one browser store, as on his phone. Every change is made with
// the app's own controls; the raw store is only READ (from a page that runs no app — the favicon). Helpers copied from
// pfm-walk4.mjs / pfm-walk3.mjs, which are left as they are.
// ONE walk-only aid (named in the report): scenarios 4 and 5 need two previews holding data at once, which the very
// clean-up under test forbids; so for those SET-UP steps a cookie `walkhold=1` makes a page's init script stretch the app's
// own 4000 ms timer to a day. The cookie is off while the clean-up itself is observed. App code is untouched.
//   node pfm-walk5.mjs <round5 picture folder> [engine filter] [scenario filter, e.g. 1,4]
import { chromium, webkit } from '@playwright/test'
import { mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const [shots, onlyEng, onlyScen] = process.argv.slice(2)
const SCEN = onlyScen ? new Set(onlyScen.split(',')) : null
const PORT = 4375, ROOT = `http://localhost:${PORT}/Raptor/`
const LINKS = { M: ROOT, P1: ROOT + 'pr/1/', P2: ROOT + 'pr/2/', P5: ROOT + 'pr/5/' }
const sleep = ms => new Promise(r => setTimeout(r, ms))
mkdirSync(shots, { recursive: true })
const FILES = join(shots, '_files'); mkdirSync(FILES, { recursive: true })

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
/* ---- the documents ---- */
async function makePng(ctx, word, file) {
  const p = await ctx.newPage(); await p.setViewportSize({ width: 320, height: 130 })
  await p.setContent(`<body style="margin:0;background:#fff"><div style="font:bold 90px sans-serif;padding:8px 14px;color:#111">${word}</div></body>`)
  writeFileSync(file, await p.screenshot()); await p.close()
}
async function fileHL(page, iso, pid, file, touch) {
  /* inputsDay opens the day already: a second press on it lands on the open day sheet on a phone (round 5's first run,
     WebKit: "covered: DIV.sd-list") */
  await inputsDay(page, iso, touch)
  await press(page, page.locator('#icPopAdd'), touch)
  await page.locator('[data-testid="win-inputedit"]').waitFor({ timeout: 8000 })
  await page.selectOption('#inpEditType', 'HL'); await sleep(300)
  if (await page.locator('#inpEditPerson').count()) await page.selectOption('#inpEditPerson', pid)
  await page.locator('[data-testid="win-inputedit"] input[type=file]').first().setInputFiles(file); await sleep(700)
  const chips = await page.locator('[data-testid="win-inputedit"] .docchip').allInnerTexts()
  await press(page, page.locator('#inpEditSave'), touch); await sleep(1500)
  return chips.map(c => c.replace(/\s*✕\s*/, '').trim())
}

/* ---------- round 5's own helpers ---------- */
const mpart = raw => Object.fromEntries(Object.entries(raw).filter(([k]) => !k.startsWith('space:') && !k.startsWith('space-live:') && !k.startsWith('space-open:') && !k.startsWith('space-cleared:')))
const spart = (raw, sp) => part(raw, sp)
/* since 471852dc9 a cleared preview is one whose token `space-live:pr-<n>` is gone (no `space-cleared:` mark any more) */
const toks = raw => Object.keys(raw).filter(k => k.startsWith('space-live:')).sort()
const live = (raw, sp) => toks(raw).includes('space-live:' + sp)
const marksOf = toks
const nM = raw => Object.keys(mpart(raw)).length
const nP = (raw, sp) => Object.keys(spart(raw, sp)).length
const counts = raw => `M ${nM(raw)} · P1 ${nP(raw, 'pr-1')} · P2 ${nP(raw, 'pr-2')} · P5 ${nP(raw, 'pr-5')} · tokens [${toks(raw).join(', ')}]`
const same = (a, b) => diffKeys(a, b).length === 0
const weekDrawn = page => page.evaluate(() => document.querySelectorAll('#eWeek .day, #vWeek .day').length)

const RUNS = [['chromium', chromium, 'desk'], ['webkit', webkit, 'phone']]
for (const [engName, eng, size] of RUNS) {
  if (onlyEng && onlyEng !== engName) continue
  const results = []
  const ok = (run, step, pass, detail) => { results.push({ run, step, pass, detail: detail === undefined ? '' : String(detail) }); console.log((pass === null ? 'RECORD' : pass ? 'PASS  ' : 'FAIL  ') + ' ' + run + ' · ' + step + (detail ? ' — ' + String(detail).slice(0, 600) : '')) }
  const run = engName + '-' + size, touch = size === 'phone'
  const dir = join(shots, run + (SCEN ? '-only-' + [...SCEN].join('_') : '')); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true })
  let n = 0
  const pic = (page, name) => page.screenshot({ path: join(dir, String(++n).padStart(2, '0') + '-' + name + '.png') }).catch(e => console.log('picture failed ' + name + ': ' + e.message))
  const browser = await eng.launch()
  const ctx = await browser.newContext(touch ? { viewport: { width: 402, height: 874 }, hasTouch: true, deviceScaleFactor: 1 } : { viewport: { width: 1536, height: 860 } })
  /* the walk-only aid: with the cookie, the app's own 4000 ms timer is stretched to a day */
  await ctx.addInitScript(() => {
    /* a blank new tab forbids reading cookies in Chromium, and the throw was recorded as a page error (round 5's
       first run): only an http page reads it */
    let held = false
    try { held = location.protocol.startsWith('http') && /(^|; )walkhold=1/.test(document.cookie) } catch { held = false }
    if (!held) return
    const o = window.setTimeout.bind(window)
    window.setTimeout = (fn, ms, ...a) => o(fn, ms === 4000 ? 86400000 : ms, ...a)
  })
  const hold = async on => { await ctx.clearCookies(); if (on) await ctx.addCookies([{ name: 'walkhold', value: '1', url: ROOT }]) }
  const errors = []
  const PREVIEW_INDEX = /\/Raptor\/pr\/\d+\/index\.html$/
  ctx.on('page', pg => {
    pg.on('pageerror', e => errors.push('page error ' + pg.url() + ' ' + e.message))
    pg.on('response', r => { if (r.status() >= 400 && !/favicon\.ico/.test(r.url()) && !(r.status() === 404 && PREVIEW_INDEX.test(r.url()))) errors.push(r.status() + ' ' + r.url()) })
    pg.on('requestfailed', r => errors.push('download failed ' + r.method() + ' ' + r.url() + ' ' + (r.failure()?.errorText || '') + ' (tab at ' + (pg.isClosed() ? 'a closed tab' : pg.url()) + ')'))
    pg.on('dialog', d => { if (d.type() !== 'beforeunload') errors.push('native dialog ' + d.type() + ': ' + d.message()); d.accept().catch(() => {}) })
  })
  const want = s => !SCEN || SCEN.has(String(s))
  const scen = async (s, name, fn) => {
    if (!want(s)) return
    const k0 = results.length, e0 = errors.length
    try { await fn() } catch (e) {
      ok(run, s + ' ' + name + ' — the scenario ran', false, 'THREW ' + String(e && e.message || e).split('\n')[0].slice(0, 300) + ' @ ' + String(e.stack || '').split('\n').filter(l => /pfm-walk5/.test(l)).slice(0, 2).map(l => l.replace(/.*pfm-walk5\.mjs:/, 'line ')).join(' | '))
      for (const [i, pg] of ctx.pages().entries()) await pg.screenshot({ path: join(dir, `s${s}-THREW-tab${i}.png`) }).catch(() => {})
    }
    ok(run, s + ' RECORD page errors / failed downloads during this scenario', null, errors.slice(e0).length ? errors.slice(e0).slice(0, 4).join(' | ') : 'none')
    console.log('  ' + run + ' scenario ' + s + ': ' + (results.slice(k0).some(r => r.pass === false) ? 'has a FAIL' : 'no FAIL'))
  }
  const closeAll = async keep => { for (const pg of ctx.pages()) if (!keep.includes(pg)) await pg.close().catch(() => {}) }
  const rec = async (label) => { const raw = await rawStore(ctx); ok(run, 'RECORD store · ' + label, null, counts(raw)); return raw }
  let rawM0 = null   // M's plain keys after scenario 1's M set-up, carried to later "M untouched" checks
  try {
    /* ---- 1. opening a preview clears the others, never M's or its own ---- */
    await scen(1, 'opening a preview clears the others', async () => {
      await hold(false)
      const m = await ctx.newPage(); await open(m, LINKS.M); await typeKey(m, NOTE, 'MAIN-NOTE'); await reloadEdit(m)
      const mn = await readKey(m, NOTE); await pic(m, 's1-M-note-after-reload')
      ok(run, '1 M: MAIN-NOTE kept after a reload', mn === 'MAIN-NOTE', JSON.stringify(mn)); await m.close()
      const p5 = await ctx.newPage(); await open(p5, LINKS.P5); await typeKey(p5, NOTE, 'P5-NOTE'); await reloadEdit(p5)
      const n5 = await readKey(p5, NOTE); await pic(p5, 's1-P5-note-after-reload')
      ok(run, '1 P5: P5-NOTE kept after a reload', n5 === 'P5-NOTE', JSON.stringify(n5)); await p5.close()
      const rawA = await rec('after P5 set-up')
      const p2 = await ctx.newPage(); await open(p2, LINKS.P2); await typeKey(p2, NOTE, 'P2-NOTE'); await reloadEdit(p2)
      const n2 = await readKey(p2, NOTE); await pic(p2, 's1-P2-note-after-reload')
      ok(run, '1 P2: P2-NOTE kept after a reload', n2 === 'P2-NOTE', JSON.stringify(n2))
      await sleep(6000)
      const rawB = await rec('P2 opened, 6 s after its reload (P2 opening may clear P5)')
      ok(run, '1 RECORD did P2 opening clear P5?', null, `P5 keys ${nP(rawA, 'pr-5')} → ${nP(rawB, 'pr-5')}; P2 keys ${nP(rawB, 'pr-2')}`)
      ok(run, '1 P2 opening left M\'s keys alone and P2\'s own note in place', same(mpart(rawA), mpart(rawB)) === true && holds(spart(rawB, 'pr-2'), 'P2-NOTE').length > 0, `M changed keys: ${diffKeys(mpart(rawA), mpart(rawB)).join(',') || 'none'}`)
      await p2.close()
      const rawBefore = await rawStore(ctx); rawM0 = mpart(rawBefore)
      const p1 = await ctx.newPage(); await open(p1, LINKS.P1); await typeKey(p1, NOTE, 'P1-NOTE'); await sleep(15000)
      const rawC = await rec('P1 opened, noted, 15 s'); await pic(p1, 's1-P1-after-15s')
      ok(run, '1 P2\'s and P5\'s keys gone', nP(rawC, 'pr-2') === 0 && nP(rawC, 'pr-5') === 0, `P2 ${nP(rawBefore, 'pr-2')}→${nP(rawC, 'pr-2')} · P5 ${nP(rawBefore, 'pr-5')}→${nP(rawC, 'pr-5')}`)
      ok(run, '1 the tokens space-live:pr-2 and space-live:pr-5 gone, P1\'s own kept', !live(rawC, 'pr-2') && !live(rawC, 'pr-5') && live(rawC, 'pr-1'), toks(rawC).join(', '))
      ok(run, '1 M\'s keys untouched and MAIN-NOTE still in them', same(mpart(rawBefore), mpart(rawC)) && holds(mpart(rawC), 'MAIN-NOTE').length > 0, `changed ${diffKeys(mpart(rawBefore), mpart(rawC)).join(',') || 'none'}`)
      ok(run, '1 P1\'s own note kept (screen and store)', (await readKey(p1, NOTE)) === 'P1-NOTE' && holds(spart(rawC, 'pr-1'), 'P1-NOTE').length > 0, JSON.stringify(await readKey(p1, NOTE)))
      for (const i of [1, 2]) {
        await reloadEdit(p1); await sleep(6000)
        const raw = await rawStore(ctx); const note = await readKey(p1, NOTE); await pic(p1, `s1-P1-after-reload-${i}`)
        ok(run, `1 P1 after reload ${i}: own note kept, never cleared itself`, note === 'P1-NOTE' && holds(spart(raw, 'pr-1'), 'P1-NOTE').length > 0 && live(raw, 'pr-1'), `${JSON.stringify(note)} · ${counts(raw)}`)
      }
      const mm = await ctx.newPage(); await open(mm, LINKS.M); const mnote = await readKey(mm, NOTE)
      ok(run, '1 M still shows MAIN-NOTE', mnote === 'MAIN-NOTE', JSON.stringify(mnote)); await closeAll([])
    })

    /* ---- 2. a preview switched back to starts again from the demo data ---- */
    await scen(2, 'a preview switched back to starts again from the demo data', async () => {
      await hold(false)
      const rawPre = await rec('before opening P5')
      const e0 = errors.length
      const p5 = await ctx.newPage(); await open(p5, LINKS.P5)
      const note = await readKey(p5, NOTE); const demoWeek = await weekDrawn(p5); await pic(p5, 's2-P5-reopened')
      const rawA = await rec('P5 reopened')
      const band = (await bandUp(p5, 'Not saved')) || (await bandUp(p5, 'Not kept'))
      ok(run, '2 P5 reopens on the demo week with no P5-NOTE', note !== 'P5-NOTE' && demoWeek > 0 && holds(spart(rawA, 'pr-5'), 'P5-NOTE').length === 0, `note ${JSON.stringify(note)} · days drawn ${demoWeek}`)
      ok(run, '2 sign-in worked, no warning band, no page error', !band && errors.length === e0, `band ${band} · new errors ${errors.slice(e0).join(' | ') || 'none'}`)
      ok(run, '2 P5 holds a fresh token space-live:pr-5', live(rawA, 'pr-5') && rawA['space-live:pr-5'] !== rawPre['space-live:pr-5'], toks(rawA).join(', '))
      await sleep(15000)
      const rawB = await rec('P5 open 15 s')
      ok(run, '2 P1\'s data now cleared by P5 opening', nP(rawB, 'pr-1') === 0 && !live(rawB, 'pr-1'), `P1 keys ${nP(rawPre, 'pr-1')}→${nP(rawB, 'pr-1')} · tokens ${toks(rawB).join(', ')}`)
      ok(run, '2 M untouched', same(mpart(rawPre), mpart(rawB)) || diffKeys(mpart(rawPre), mpart(rawB)).length === 0, `changed ${diffKeys(mpart(rawPre), mpart(rawB)).join(',') || 'none'}`)
      ok(run, '2 P5\'s own keys not cleared', nP(rawB, 'pr-5') > 0, `P5 keys ${nP(rawB, 'pr-5')}`)
      await pic(p5, 's2-P5-after-15s'); await closeAll([])
    })

    /* ---- 3. an old tab of a cleared preview (the half store) ---- */
    await scen(3, 'an old tab of a cleared preview', async () => {
      await hold(false)
      const A = await ctx.newPage(); await open(A, LINKS.P5)
      const keys = [NOTE, ...(await otherKeys(A))]; const k1 = keys[1]
      await typeKey(A, NOTE, 'P5-OLD-TAB')
      const rawA = await rec('tab A on P5 with P5-OLD-TAB')
      ok(run, '3 P5-OLD-TAB saved', holds(spart(rawA, 'pr-5'), 'P5-OLD-TAB').length > 0, `in ${holds(spart(rawA, 'pr-5'), 'P5-OLD-TAB').length} keys`)
      const B = await ctx.newPage(); await open(B, LINKS.P1); await sleep(15000)
      const rawB = await rec('tab B on P1, 15 s (P5 cleared while A stays open)')
      ok(run, '3 P5 cleared while A stayed open', nP(rawB, 'pr-5') === 0 && !live(rawB, 'pr-5'), `P5 keys ${nP(rawA, 'pr-5')}→${nP(rawB, 'pr-5')}`)
      await typeKey(A, k1, 'P5-AFTER'); await sleep(800)
      const rawC = await rec('tab A typed P5-AFTER without reloading')
      ok(run, '3 A\'s second save is dropped: the cleared space stays empty (no half store)', nP(rawC, 'pr-5') === 0 && !live(rawC, 'pr-5'), `P5 keys now ${nP(rawC, 'pr-5')}, P5-AFTER in ${holds(spart(rawC, 'pr-5'), 'P5-AFTER').length} keys`)
      await pic(A, 's3-A-before-reload')
      const e0 = errors.length
      await reloadEdit(A); await sleep(1500)
      const nA = await readKey(A, NOTE), kA = await readKey(A, k1), days = await weekDrawn(A); await pic(A, 's3-A-after-reload')
      const rawD = await rec('tab A reloaded')
      const band = (await bandUp(A, 'Not saved')) || (await bandUp(A, 'Not kept'))
      ok(run, '3 P5 starts again from the demo: neither P5-OLD-TAB nor P5-AFTER, week drawn whole', nA !== 'P5-OLD-TAB' && kA !== 'P5-AFTER' && days > 0, `note ${JSON.stringify(nA)} · ${k1} ${JSON.stringify(kA)} · days ${days}`)
      ok(run, '3 no error, no warning band', !band && errors.length === e0, `band ${band} · ${errors.slice(e0).join(' | ') || 'none'}`)
      ok(run, '3 the raw store\'s P5 keys are only a fresh demo\'s', holds(spart(rawD, 'pr-5'), 'P5-OLD-TAB').length === 0 && holds(spart(rawD, 'pr-5'), 'P5-AFTER').length === 0 && live(rawD, 'pr-5'), `P5 keys ${nP(rawD, 'pr-5')} (before the reload ${nP(rawC, 'pr-5')}); tokens ${toks(rawD).join(', ')}`)
      await closeAll([])
    })

    /* ---- 4. the main link never clears anything ---- */
    await scen(4, 'the main link never clears anything', async () => {
      await hold(true)
      const p1 = await ctx.newPage(); await open(p1, LINKS.P1); await typeKey(p1, NOTE, 'P1-S4'); await p1.close()
      const p2 = await ctx.newPage(); await open(p2, LINKS.P2); await typeKey(p2, NOTE, 'P2-S4'); await p2.close()
      await hold(false)
      const rawA = await rec('P1 and P2 both hold data (set up with the 4 s timer held)')
      ok(run, '4 set-up: P1 and P2 each hold their notes', holds(spart(rawA, 'pr-1'), 'P1-S4').length > 0 && holds(spart(rawA, 'pr-2'), 'P2-S4').length > 0, counts(rawA))
      const m = await ctx.newPage(); await open(m, LINKS.M); await sleep(15000); await pic(m, 's4-M-open-15s')
      const rawB = await rec('M open 15 s')
      ok(run, '4 no preview key removed', same(spart(rawA, 'pr-1'), spart(rawB, 'pr-1')) && same(spart(rawA, 'pr-2'), spart(rawB, 'pr-2')) && same(spart(rawA, 'pr-5'), spart(rawB, 'pr-5')), `P1 ${nP(rawA, 'pr-1')}→${nP(rawB, 'pr-1')} · P2 ${nP(rawA, 'pr-2')}→${nP(rawB, 'pr-2')} · P5 ${nP(rawA, 'pr-5')}→${nP(rawB, 'pr-5')}`)
      ok(run, '4 no preview token removed or changed', JSON.stringify(toks(rawA).map(k => k + '=' + rawA[k])) === JSON.stringify(toks(rawB).map(k => k + '=' + rawB[k])), `before [${toks(rawA).join(', ')}] after [${toks(rawB).join(', ')}]`)
      await closeAll([])
    })

    /* ---- 5. the documents drawer ---- */
    await scen(5, 'the documents drawer', async () => {
      const DAY = '2026-12-16'
      await makePng(ctx, 'MAIN', join(FILES, 'm.png')); await makePng(ctx, 'ONE', join(FILES, 'p1.png')); await makePng(ctx, 'TWO', join(FILES, 'p2.png'))
      await hold(true)
      for (const [lab, url, f] of [['M', LINKS.M, 'm.png'], ['P1', LINKS.P1, 'p1.png'], ['P2', LINKS.P2, 'p2.png']]) {
        const pg = await ctx.newPage(); await open(pg, url, 'inputs')
        const pid = await pg.evaluate(() => Object.keys(window.PEOPLE).find(id => window.PEOPLE[id].cs === 'Ranger'))
        const chips = await fileHL(pg, DAY, pid, join(FILES, f), touch); await pic(pg, `s5-${lab}-filed-HL`)
        ok(run, `5 set-up: ${lab} filed a document`, chips.length > 0, JSON.stringify(chips)); await closeWins(pg); await pg.close()
      }
      await hold(false)
      const db0 = await dbList(ctx), raw0 = await rec('three previews hold documents')
      ok(run, '5 RECORD the documents databases before', null, JSON.stringify(db0))
      if (db0.length === 1 && /no databases/.test(db0[0])) { ok(run, '5 documents drawer', null, 'NOT RUN: this browser cannot list databases'); return }
      const hasP2 = db0.includes('space:pr-2:raptor-docs')
      ok(run, '5 set-up: space:pr-2:raptor-docs exists', hasP2, JSON.stringify(db0))
      const t = await ctx.newPage(); await open(t, LINKS.P1); await sleep(15000); await pic(t, 's5-P1-open-15s')
      const db1 = await dbList(ctx), raw1 = await rec('P1 open 15 s')
      ok(run, '5 P2\'s documents database is gone', !db1.includes('space:pr-2:raptor-docs') && nP(raw1, 'pr-2') === 0, `before ${JSON.stringify(db0)} · after ${JSON.stringify(db1)}`)
      ok(run, '5 M\'s own raptor-docs and P1\'s database untouched', db1.includes('raptor-docs') === db0.includes('raptor-docs') && db1.includes('space:pr-1:raptor-docs') === db0.includes('space:pr-1:raptor-docs') && db1.includes('raptor-docs'), `after ${JSON.stringify(db1)}`)
      ok(run, '5 M\'s plain keys untouched', same(mpart(raw0), mpart(raw1)), `changed ${diffKeys(mpart(raw0), mpart(raw1)).join(',') || 'none'}`)
      await closeAll([])
    })

    /* ---- 6. the plain-user round, short ---- */
    await scen(6, 'the plain-user round', async () => {
      await hold(false)
      const e0 = errors.length
      const p1 = await ctx.newPage(); await open(p1, LINKS.P1); await sleep(6000)
      await rec('P1 after the clearing, before the round')
      // Edit Schedule: a day note
      await typeKey(p1, NOTE, 'S6-NOTE'); await pic(p1, 's6-edit-schedule-note')
      // Scheduler Board: open from day 0, drag its width (desktop) or just open and Done (phone)
      let boardW = null
      await go(p1, 'editsched'); await p1.locator('#eWeek [data-sbday="0"]:visible').first().click()
      await p1.waitForSelector('#schedBoard:not([hidden])'); await sleep(500)
      const grip = p1.locator('#schedBoard [data-sidegrip]:visible')
      if (!touch && await grip.count()) {
        const b = await grip.first().boundingBox(); const x = b.x + b.width / 2, y = b.y + b.height / 2
        await p1.mouse.move(x, y); await p1.mouse.down(); for (let i = 1; i <= 8; i++) await p1.mouse.move(x - 90 * i / 8, y); await p1.mouse.up(); await sleep(400)
        boardW = await grip.first().getAttribute('aria-valuenow')
      }
      await pic(p1, 's6-board-open-' + (boardW || 'phone'))
      await p1.locator('#schedBoard button:visible', { hasText: /Done/ }).first().click(); await p1.waitForSelector('#schedBoard', { state: 'hidden', timeout: 8000 }).catch(() => {}); await sleep(400)
      // Inputs: add an input
      await addInput(p1, '2026-12-17', 'S6-INPUT', touch); await pic(p1, 's6-inputs-added')
      // Leave War: open December for bidding
      await go(p1, 'leavewar'); await p1.waitForSelector('[data-testid="open-chip"]', { timeout: 15000 })
      const chip0 = (await p1.locator('[data-testid="open-chip"]').first().innerText()).replace(/\s+/g, ' ')
      await press(p1, p1.locator('[data-testid="open-chip"]'), touch); await sleep(500)
      const dec = p1.locator('[data-testid="od-month-2026-12"]')
      if ((await dec.getAttribute('aria-pressed')) !== 'true') await press(p1, dec, touch)
      await press(p1, p1.locator('[data-testid="open-dates-close"]'), touch)
      const chip1 = (await p1.locator('[data-testid="open-chip"]').first().innerText()).replace(/\s+/g, ' ')
      await pic(p1, 's6-leavewar-opened'); ok(run, '6 RECORD Leave War stage', null, `"${chip0}" → "${chip1}"`)
      // reload and read each back
      await p1.reload(); if (await vis(p1)) await signIn(p1); await sleep(6000)
      await go(p1, 'editsched'); const note = await readKey(p1, NOTE); await pic(p1, 's6-after-reload-edit')
      ok(run, '6 Edit Schedule: the day note kept after a reload', note === 'S6-NOTE', JSON.stringify(note))
      if (!touch) {
        await p1.locator('#eWeek [data-sbday="0"]:visible').first().click(); await p1.waitForSelector('#schedBoard:not([hidden])'); await sleep(500)
        const w2 = await p1.locator('#schedBoard [data-sidegrip]:visible').first().getAttribute('aria-valuenow'); await pic(p1, 's6-after-reload-board')
        ok(run, '6 Scheduler Board: the dragged width kept after a reload', boardW !== null && w2 === boardW, `${boardW} → ${w2}`)
        await p1.locator('#schedBoard button:visible', { hasText: /Done/ }).first().click(); await sleep(500)
      } else ok(run, '6 Scheduler Board: width kept', null, 'NOT RUN on the phone: the width grip is not drawn there; the board opened and closed with Done without error')
      const rm = await dayRemarks(p1, '2026-12-17', touch); await pic(p1, 's6-after-reload-inputs')
      ok(run, '6 Inputs: the added input kept after a reload', rm.includes('S6-INPUT'), JSON.stringify(rm))
      await go(p1, 'leavewar'); await p1.waitForSelector('[data-testid="open-chip"]', { timeout: 15000 })
      const chip2 = (await p1.locator('[data-testid="open-chip"]').first().innerText()).replace(/\s+/g, ' '); await pic(p1, 's6-after-reload-leavewar')
      ok(run, '6 Leave War: the stage kept after a reload', chip2 === chip1, `"${chip1}" → "${chip2}"`)
      ok(run, '6 no page error or failed download in the round', errors.length === e0, errors.slice(e0).slice(0, 4).join(' | ') || 'none')
      await closeAll([])
    })

    /* ---- 7. two previews opened 2 s apart: the one opened later keeps its data (chat 296's addition) ----
       (a) the later-opened preview starts with a NEW token; (b) it starts with an OLDER token than the first one's */
    await scen(7, 'two previews opened 2 s apart', async () => {
      await hold(false)
      const p5 = await ctx.newPage(); await open(p5, LINKS.P5); await sleep(15000); await p5.close()
      const raw0 = await rec('7 start: P5 opened alone 15 s, so only P5 holds a token')
      ok(run, '7 set-up: only P5\'s token left', toks(raw0).join(',') === 'space-live:pr-5', toks(raw0).join(', '))
      await hold(true)
      const s1 = await ctx.newPage(); await open(s1, LINKS.P1); await typeKey(s1, NOTE, 'P1-S7A'); await s1.close()
      await hold(false)
      const pair = async (tag, note) => {
        const a = await ctx.newPage(); const t0 = Date.now(); const oa = open(a, LINKS.P1)
        await sleep(2000)
        const b = await ctx.newPage(); const t1 = Date.now(); await open(b, LINKS.P2); await oa
        await typeKey(b, NOTE, note); const t2 = Date.now()
        ok(run, `7${tag} RECORD timing`, null, `P1 opened at 0 s, P2 at ${((t1 - t0) / 1000).toFixed(1)} s, P2's note typed by ${((t2 - t0) / 1000).toFixed(1)} s`)
        await sleep(15000)
        const raw = await rec(`7${tag} both open 15 s`); await pic(b, `s7${tag}-P2-after-15s`); await pic(a, `s7${tag}-P1-after-15s`)
        await reloadEdit(b); await sleep(1500)
        const seen = await readKey(b, NOTE); await pic(b, `s7${tag}-P2-after-reload`)
        const raw2 = await rec(`7${tag} P2 reloaded`)
        await closeAll([])
        return { raw, raw2, seen }
      }
      const A = await pair('a', 'P2-S7A')
      ok(run, '7a the later-opened (a new token) keeps its note, on screen and in the store, after a reload', A.seen === 'P2-S7A' && holds(spart(A.raw2, 'pr-2'), 'P2-S7A').length > 0 && live(A.raw2, 'pr-2'), `${JSON.stringify(A.seen)} · ${counts(A.raw2)}`)
      ok(run, '7a the first-opened P1 is cleared by it', nP(A.raw, 'pr-1') === 0 && !live(A.raw, 'pr-1'), counts(A.raw))
      const B = await pair('b', 'P2-S7B')
      ok(run, '7b the later-opened (an OLDER token) keeps its data and its new note after a reload', B.seen === 'P2-S7B' && holds(spart(B.raw2, 'pr-2'), 'P2-S7B').length > 0, `${JSON.stringify(B.seen)} · ${counts(B.raw2)}`)
      ok(run, '7b the first-opened P1 is cleared by it', nP(B.raw2, 'pr-1') === 0 && !live(B.raw2, 'pr-1'), counts(B.raw2))
    })

    ok(run, 'no page error or failed download in the whole run', errors.length === 0, errors.slice(0, 6).join(' | '))
  } catch (e) {
    ok(run, 'the run itself', false, String(e).slice(0, 300) + ' @ ' + String(e.stack || '').split('\n').filter(l => /pfm-walk5/.test(l)).slice(0, 2).join(' | '))
    for (const [i, pg] of ctx.pages().entries()) await pg.screenshot({ path: join(dir, 'THREW-tab' + i + '.png') }).catch(() => {})
  } finally { await browser.close() }
  writeFileSync(join(shots, 'results-' + engName + (SCEN ? '-only-' + [...SCEN].join('_') : '') + '.json'), JSON.stringify(results, null, 1))
  console.log(engName + ': ' + (results.filter(r => r.pass === false).length ? 'FAILS ABOVE' : 'every check passed'))
}
