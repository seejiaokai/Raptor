// Chat 293 — [PAGES-FOLLOWS-MAIN] WALK ROUND 3 (his D3356: each GitHub link keeps its own saved data). The brief:
// docs/superpowers/briefs/2026-12-05-pfm-walk3-brief.md. The main link M (/Raptor/) and previews P1, P2 (/Raptor/pr/1/,
// /Raptor/pr/2/) on ONE local address — one browser store, as on his phone — in Chromium and WebKit, phone and desktop,
// one browser context per run (one store). Every change is made with the app's own controls (a press, a typed box, a
// tap); the raw store is only READ, from a page on the same address that runs no app (the favicon). Helpers copied from
// pfm-walk.mjs (round 1 and 2), which is left as it is.
//   node pfm-walk3.mjs <site folder> <round3 picture folder> [engine filter] [scenario filter, e.g. 1,4]
import { chromium, webkit } from '@playwright/test'
import { mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { startServer } from './pfm-serve.mjs'

const [site, shots, onlyEng, onlyScen] = process.argv.slice(2)
const SCEN = onlyScen ? new Set(onlyScen.split(',')) : null
/* 4296 was another chat's preview (on ::1 — the browser reached it, not this server): a port no other chat uses */
const PORT = 4371, ROOT = `http://localhost:${PORT}/Raptor/`
const LINKS = { M: ROOT, P1: ROOT + 'pr/1/', P2: ROOT + 'pr/2/' }
const sleep = ms => new Promise(r => setTimeout(r, ms))
const srv = await startServer(site, PORT)

/* the two documents: the same file name, different contents (a picture of the word, so the viewer's picture shows it) */
const FILES = join(shots, '_files')
mkdirSync(join(FILES, 'main'), { recursive: true }); mkdirSync(join(FILES, 'one'), { recursive: true })

/* ---------- helpers (sign-in, pages, the day note, the raw store — from pfm-walk.mjs, widened for the phone) ---------- */
async function vis(page) {
  await page.waitForSelector('#luser:visible, #vWeek .day', { state: 'attached', timeout: 20000 })
  return page.locator('#luser').isVisible()
}
async function signIn(page, who = 'ad') {
  await page.waitForSelector('#luser', { timeout: 20000 })
  await page.fill('#luser', who); await page.fill('#lpass', who === 'ad' ? 'a' : 'us')
  await page.click('#loginForm button[type=submit]')
  /* the sign-in card gone and a page up — the week, or a page the app reopened by itself (the Tracker after Retry, D1635:
     the week is then not drawn, attempt 1's timeout) */
  await page.waitForFunction(() => { const l = document.querySelector('#luser'); return (!l || !l.offsetParent) && !!window.CURPAGE && !!document.querySelector('#topnav, #burger') }, null, { timeout: 20000 })
  await sleep(900)
}
/* a sign-in the app refuses (a suspended account) — the card's own words, and nothing of the app drawn */
async function refusedSignIn(page, who) {
  await page.fill('#luser', who); await page.fill('#lpass', who === 'ad' ? 'a' : 'us')
  await page.click('#loginForm button[type=submit]'); await sleep(1800)
  const words = (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 160)
  const week = await page.locator('#vWeek .day:visible').count()
  return { words, week, suspended: /access is suspended/i.test(words) }
}
async function logout(page) {
  const desk = page.locator('#logoutBtn:visible, #topbar button:has-text("Logout"):visible, button:has-text("Logout"):visible')
  if (await desk.count()) await desk.first().click()
  else { await page.click('#burger'); await sleep(300); await page.locator('#drawer').getByText(/Log ?out/i).first().click() }
  await page.waitForSelector('#luser', { timeout: 15000 }); await sleep(300)
}
/* sign in as `who`, whatever the tab shows now */
async function as(page, who) {
  if (!(await vis(page))) await logout(page)
  await signIn(page, who)
}
/* a page by its own name on the top bar (desktop) or the side menu (phone) */
async function go(page, id) {
  const tab = page.locator(`#topnav a[data-page="${id}"]:visible`)
  if (await tab.count()) await tab.click()
  else { await page.click('#burger'); await sleep(350); await page.locator(`#drawer a[data-page="${id}"]`).first().click() }
  await page.waitForFunction(p => window.CURPAGE === p, id, { timeout: 15000 })
  await sleep(600)
}
/* Admin's section by its own button — on a phone Admin opens on a menu of the three (attempt 2's "covered" press) */
async function adminTo(page, section, touch) {
  if ((await page.evaluate(() => window.CURPAGE)) !== 'admin') await go(page, 'admin')
  const btn = () => page.locator('#page-admin button:visible', { hasText: new RegExp('^\\s*' + section) })
  if (!(await btn().count())) {
    const back = page.locator('#page-admin button:visible', { hasText: /^\s*‹/ })
    if (await back.count()) { await press(page, back, touch); await sleep(400) }
  }
  if (await btn().count()) { await press(page, btn(), touch); await sleep(600) }
}
const NOTE = '#page-editsched [data-txt="dn:0.0"], [data-txt="dn:0.0"]:visible'
async function readNote(page) { return ((await page.locator(NOTE).first().textContent()) || '').trim() }
async function typeNote(page, text) {
  const box = page.locator(NOTE).first()
  await box.scrollIntoViewIfNeeded(); await box.click(); await sleep(300)
  await page.keyboard.press('Control+A'); await page.keyboard.type(text); await page.keyboard.press('Enter')
  await sleep(1200)            // past the 300 ms save coalesce
}
/* reload a link's tab, sign in if asked, back to Edit Schedule, its note */
async function noteAfterReload(page, who = 'ad') {
  await page.reload(); if (await vis(page)) await signIn(page, who)
  await go(page, 'editsched'); return readNote(page)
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
/* one link's part of the raw store: M's keys carry no `space:` name; a preview's all begin `space:pr-<n>:` */
const part = (raw, sp) => Object.fromEntries(Object.entries(raw).filter(([k]) => sp ? k.startsWith('space:' + sp + ':') : !k.startsWith('space:')))
const diffKeys = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => a[k] !== b[k])
/* a press where a person presses: brought into view, the point checked to be the control itself, then a click or a tap */
async function press(page, loc, touch) {
  const el = loc.first()
  await el.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' })); await sleep(250)
  const at = await el.evaluate(e => { const b = e.getBoundingClientRect(); const x = b.left + b.width / 2, y = b.top + b.height / 2; const h = document.elementFromPoint(x, y); return { x, y, ok: !!h && (h === e || e.contains(h)), over: h ? h.tagName + '.' + String(h.className).slice(0, 40) : 'nothing' } })
  if (!at.ok) throw new Error('covered: ' + at.over)
  if (touch) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y)
  await sleep(500)
}
/* a visible band showing these words (the failed-save "Not saved", the refused store's "Not kept") */
const bandUp = (page, words) => page.evaluate(w => [...document.querySelectorAll('.saveband, .savestat')].some(e => (e.offsetWidth || e.offsetHeight) && (e.textContent || '').includes(w)), words)

/* ---- the Tracker ---- */
async function toTracker(page) { await go(page, 'tracker'); await page.waitForSelector('#flowSvg .ball', { timeout: 20000 }); await sleep(500) }
async function tapBall(page, id, touch) {
  const pt = await page.evaluate(id => {
    const g = [...document.querySelectorAll('#flowSvg .ball')].find(x => x.dataset.id === id); if (!g) return null
    const c = g.querySelector(':scope > circle') || g
    g.scrollIntoView({ block: 'center', inline: 'center' })
    const bd = document.getElementById('board')
    if (bd) { const r = c.getBoundingClientRect(), b = bd.getBoundingClientRect(); bd.scrollTop += (r.top + r.height / 2) - (b.top + b.height / 2); bd.scrollLeft += (r.left + r.width / 2) - (b.left + b.width / 2) }
    const r = c.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2
    const h = document.elementFromPoint(x, y)
    return { x, y, ok: !!h && g.contains(h), over: h ? h.tagName + '.' + (h.getAttribute('class') || '') : 'nothing' }
  }, id)
  if (!pt) throw new Error('no ball ' + id)
  if (!pt.ok) throw new Error('ball ' + id + ' covered by ' + pt.over)
  if (touch) await page.touchscreen.tap(pt.x, pt.y); else await page.mouse.click(pt.x, pt.y)
  await sleep(500)
}
/* the picked student's stored mark on an event — read with the Export's own read-only collector */
async function markOf(page, id) {
  return page.evaluate(async id => {
    const c = window.__coreForTests; if (!c) return 'no reader'
    const aId = document.querySelector('#activeSel')?.value
    const st = await c.collectStudents()
    for (const course of Object.values(st.byCourse || {})) for (const b of Object.values(course.bySyllabus || {})) { const m = ((b.marks || {})[aId] || {})[id]; if (m) return { g: m.g, d: m.d } }
    return null
  }, id)
}
async function grade(page, label, touch) {
  const b = page.locator('#pop button:visible', { hasText: new RegExp('^\\s*' + label.replace('.', '\\.') + '\\s*$') }).first()
  if (touch) await b.tap(); else await b.click()
  await sleep(900)
  if (await page.locator('#pop:visible').count()) { await page.keyboard.press('Escape'); await sleep(300) }
}

/* ---- the Leave War ---- */
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
async function lwMonth(page, iso, touch) {
  if ((await page.evaluate(() => window.CURPAGE)) !== 'leavewar') await go(page, 'leavewar')
  await page.waitForSelector('[data-testid^="row-"]', { timeout: 20000 }); await sleep(500)
  const lab = MON[+iso.slice(5, 7) - 1]
  let b = page.locator(`[data-testid="month-${lab}"]:visible`).first()
  if (!(await b.count())) b = page.locator(`[data-testid="month-${lab}-${iso.slice(2, 4)}"]:visible`).first()
  if (await b.count()) { if (touch) await b.tap(); else await b.click(); await sleep(800) }
  await page.locator(`[data-testid="head-${iso}"]`).waitFor({ state: 'attached', timeout: 8000 }).catch(() => {})
  await sleep(300)
}
const sheetNow = page => page.evaluate(() => {
  const d = [...document.querySelectorAll('.bidsheet[role="dialog"]')].filter(e => e.offsetWidth || e.offsetHeight)
  if (!d.length) return { open: 'nothing', text: '' }
  const s = d[d.length - 1]
  return { open: s.getAttribute('data-testid'), text: (s.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 400) }
})
const cellText = (page, pid, iso) => page.evaluate(([p, d]) => { const c = document.querySelector(`[data-testid="cell-${p}-${d}"]`); return c ? (c.innerText || '').replace(/\s+/g, ' ').trim() : 'NO CELL' }, [pid, iso])
async function sheetPress(page, testid, touch) {
  const b = page.locator(`.bidsheet[role="dialog"]:visible [data-testid="${testid}"]`).first()
  if (!(await b.count())) return false
  if (touch) await b.tap(); else await b.click()
  await sleep(700); return true
}
/* the Inputs page's month calendar, one day's words */
async function inputsDay(page, iso, touch) {
  await go(page, 'inputs')
  if (await page.locator('#inMemberMode[aria-selected="false"]').count()) await press(page, page.locator('#inMemberMode'), touch)
  if (await page.locator('#inCalBtn[aria-pressed="false"]').count()) await press(page, page.locator('#inCalBtn'), touch)
  await sleep(400)
  /* the month's bars are drawn over the day boxes, not inside them (attempt 1 read the box's own words: "" with the bar on
     screen): the bars whose middle falls inside that day's box, by their own words */
  return page.evaluate(d => {
    const c = document.querySelector(`#inpCal [data-icday="${d}"]`); if (!c) return 'NO DAY'
    const b = c.getBoundingClientRect()
    const bars = [...document.querySelectorAll('#inpCal *')].filter(e => {
      const r = e.getBoundingClientRect(); if (!r.width || !r.height || e.children.length) return false
      const x = r.left + r.width / 2, y = r.top + r.height / 2
      return x > b.left && x < b.right && y > b.top && y < b.bottom && e !== c && !/^\d{1,2}$/.test((e.textContent || '').trim())
    }).map(e => (e.textContent || '').replace(/\s+/g, ' ').trim()).filter(Boolean)
    return bars.join(' | ')
  }, iso)
}

/* ---- the documents ---- */
async function makePng(ctx, word, file) {
  const p = await ctx.newPage(); await p.setViewportSize({ width: 320, height: 130 })
  await p.setContent(`<body style="margin:0;background:#fff"><div style="font:bold 90px sans-serif;padding:8px 14px;color:#111">${word}</div></body>`)
  writeFileSync(file, await p.screenshot()); await p.close()
}
async function fileHL(page, iso, pid, file, touch) {
  await inputsDay(page, iso, touch)
  await press(page, page.locator(`#inpCal [data-icday="${iso}"]`), touch)
  await page.locator('[data-testid="win-inputsday"]').waitFor({ timeout: 8000 })
  await press(page, page.locator('#icPopAdd'), touch)
  await page.locator('[data-testid="win-inputedit"]').waitFor({ timeout: 8000 })
  await page.selectOption('#inpEditType', 'HL'); await sleep(300)
  if (await page.locator('#inpEditPerson').count()) await page.selectOption('#inpEditPerson', pid)
  await page.locator('[data-testid="win-inputedit"] input[type=file]').first().setInputFiles(file); await sleep(700)
  const chips = await page.locator('[data-testid="win-inputedit"] .docchip').allInnerTexts()
  await press(page, page.locator('#inpEditSave'), touch); await sleep(1500)
  return chips.map(c => c.replace(/\s*✕\s*/, '').trim())
}
/* open Ranger's HL on that day through its card's "View the document"; the bytes the viewer shows, as base64 */
async function openDoc(page, iso, touch) {
  await inputsDay(page, iso, touch)
  await press(page, page.locator(`#inpCal [data-icday="${iso}"]`), touch)
  await page.locator('[data-testid="win-inputsday"]').waitFor({ timeout: 8000 }); await sleep(400)
  const cards = page.locator('[data-testid="win-inputsday"] .icard').filter({ hasText: 'Ranger' }).filter({ hasText: 'HL' })
  const n = await cards.count()
  if (!n) return { why: 'no Ranger HL card on the day', day: (await page.locator('[data-testid="win-inputsday"]').innerText()).replace(/\s+/g, ' ').slice(0, 300) }
  const btn = cards.first().locator('.icard-doc')
  if (!(await btn.count())) return { why: 'the card has no document button', card: (await cards.first().innerText()).replace(/\s+/g, ' ') }
  await press(page, btn, touch)
  await page.locator('#docViewPop:not([hidden]) .docview-img').waitFor({ timeout: 8000 }).catch(() => {})
  await sleep(600)
  return page.evaluate(async () => {
    const img = document.querySelector('#docViewPop:not([hidden]) .docview-img'); if (!img) return { why: 'the viewer shows no picture', pop: document.querySelector('#docViewPop')?.innerText?.slice(0, 200) }
    const buf = new Uint8Array(await (await fetch(img.src)).arrayBuffer()); let s = ''; for (const x of buf) s += String.fromCharCode(x)
    return { name: img.alt, b64: btoa(s), cards: document.querySelectorAll('[data-testid="win-inputsday"] .icard').length }
  })
}
async function closeWins(page) {
  for (let i = 0; i < 4; i++) {
    const open = await page.locator('[data-testid="win-inputedit"], [data-testid="win-inputsday"], #docViewPop:not([hidden])').count()
    if (!open) break
    await page.keyboard.press('Escape'); await sleep(300)
  }
}

/* ======================================================================================================================= */
for (const [engName, eng] of [['chromium', chromium], ['webkit', webkit]]) {
  if (onlyEng && onlyEng !== engName) continue
  const results = []
  const ok = (run, step, pass, detail) => { results.push({ run, step, pass, detail: detail === undefined ? '' : String(detail) }); console.log((pass === null ? 'RECORD' : pass ? 'PASS  ' : 'FAIL  ') + ' ' + run + ' · ' + step + (detail ? ' — ' + String(detail).slice(0, 400) : '')) }
  for (const size of ['desk', 'phone']) {
    const run = engName + '-' + size, touch = size === 'phone'
    const dir = join(shots, run + (SCEN ? '-only-' + [...SCEN].join('_') : '')); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true })
    let n = 0
    const pic = (page, name) => page.screenshot({ path: join(dir, String(++n).padStart(2, '0') + '-' + name + '.png') }).catch(e => console.log('picture failed ' + name + ': ' + e.message))
    const browser = await eng.launch()
    const ctx = await browser.newContext(touch ? { viewport: { width: 402, height: 874 }, hasTouch: true, deviceScaleFactor: 1 } : { viewport: { width: 1536, height: 860 } })
    const errors = [], blocked = [], headAfterAnswer = [], answered = new WeakSet()
    const PREVIEW_INDEX = /\/Raptor\/pr\/\d+\/index\.html$/
    ctx.on('page', pg => {
      pg.on('pageerror', e => errors.push('page error ' + pg.url() + ' ' + e.message))
      pg.on('response', r => {
        answered.add(r.request())
        /* the brief: a 404 for a missing preview's index.html is the closed-preview check doing its job */
        if (r.status() >= 400 && !/favicon\.ico/.test(r.url()) && !(r.status() === 404 && PREVIEW_INDEX.test(r.url()))) errors.push(r.status() + ' ' + r.url())
      })
      pg.on('requestfailed', r => {
        const u = r.url(); if (blocked.includes(u)) return
        /* Chromium reports the closed-preview check's HEAD as "aborted" AFTER its answer reached the page (reproduced: a
           HEAD fetched by hand got its 200 in the page and was still reported aborted; WebKit reports it finished) —
           kept apart and recorded, not counted as a failed download */
        if (r.method() === 'HEAD' && PREVIEW_INDEX.test(u) && answered.has(r)) { headAfterAnswer.push(u); return }
        errors.push('download failed ' + r.method() + ' ' + u + ' ' + (r.failure()?.errorText || '') + ' (tab at ' + (pg.isClosed() ? 'a closed tab' : pg.url()) + ')')
      })
      pg.on('dialog', d => { if (d.type() !== 'beforeunload') errors.push('native dialog ' + d.type() + ': ' + d.message()); d.accept().catch(() => {}) })
    })
    const want = s => !SCEN || SCEN.has(String(s))
    const scen = async (s, name, fn) => {
      if (!want(s)) return
      const k0 = results.length
      try { await fn() } catch (e) {
        ok(run, s + ' ' + name + ' — the scenario ran', false, 'THREW ' + String(e && e.message || e).split('\n')[0].slice(0, 300) + ' @ ' + String(e.stack || '').split('\n').filter(l => /pfm-walk3/.test(l)).slice(0, 2).map(l => l.replace(/.*pfm-walk3\.mjs:/, 'line ')).join(' | '))
        for (const [i, pg] of ctx.pages().entries()) await pg.screenshot({ path: join(dir, `s${s}-THREW-tab${i}.png`) }).catch(() => {})
      }
      console.log('  ' + run + ' scenario ' + s + ': ' + (results.slice(k0).some(r => r.pass === false) ? 'has a FAIL' : 'no FAIL'))
    }
    try {
      /* ---- 0. set-up: each link opened and signed in, a note typed on M and on P1; P2 seeded, nothing typed ---- */
      const m = await ctx.newPage(); await m.goto(LINKS.M); await signIn(m); await go(m, 'editsched')
      const demo = await readNote(m)
      await typeNote(m, 'MAIN NOTE')
      const p1 = await ctx.newPage(); await p1.goto(LINKS.P1); await signIn(p1); await go(p1, 'editsched'); await typeNote(p1, 'P1 NOTE')
      const p2 = await ctx.newPage(); await p2.goto(LINKS.P2); await signIn(p2); await go(p2, 'editsched')
      ok(run, '0 set-up: M "MAIN NOTE", P1 "P1 NOTE", P2 the demo note', (await readNote(m)) === 'MAIN NOTE' && (await readNote(p1)) === 'P1 NOTE' && (await readNote(p2)) === demo, `M ${JSON.stringify(await readNote(m))} · P1 ${JSON.stringify(await readNote(p1))} · P2 ${JSON.stringify(await readNote(p2))} (demo ${JSON.stringify(demo)})`)
      await pic(p1, 's0-P1-set-up')

      /* ---- 1. the Tracker: M grades ST-02 DCO, P1 grades it Marginal ---- */
      await scen(1, 'Tracker', async () => {
        const EV = 'ST-02'
        await toTracker(m); const demoMark = await markOf(m, EV)
        await tapBall(m, EV, touch); await pic(m, 's1-M-pop-ST-02'); await grade(m, 'DCO', touch)
        const mMark = await markOf(m, EV); await pic(m, 's1-M-graded-DCO')
        ok(run, '1 M: ST-02 graded DCO with the pop-up\'s own button', mMark && mMark.g === 'dco', 'before ' + JSON.stringify(demoMark) + ' · after ' + JSON.stringify(mMark))
        await sleep(800); const rawM1 = part(await rawStore(ctx), null)
        await toTracker(p1); const p1Before = await markOf(p1, EV)
        ok(run, '1 P1 opens on its own mark for ST-02, not M\'s DCO', JSON.stringify(p1Before) === JSON.stringify(demoMark), JSON.stringify(p1Before))
        await tapBall(p1, EV, touch); await grade(p1, 'Marginal', touch)
        const p1Mark = await markOf(p1, EV); await pic(p1, 's1-P1-graded-Marginal')
        ok(run, '1 P1: ST-02 graded Marginal', p1Mark && /marg/i.test(p1Mark.g), JSON.stringify(p1Mark))
        await sleep(800); const raw = await rawStore(ctx)
        const mDiff = diffKeys(rawM1, part(raw, null))
        ok(run, '1 raw store: P1\'s grading changed none of M\'s keys', mDiff.length === 0, mDiff.join(', '))
        const trkM = Object.keys(part(raw, null)).filter(k => /tracker/i.test(k)), trkP1 = Object.keys(part(raw, 'pr-1')).filter(k => /tracker/i.test(k))
        ok(run, '1 raw store: M\'s Tracker keys unspaced, P1\'s under space:pr-1:', trkM.length > 0 && trkP1.length > 0 && trkP1.every(k => k.startsWith('space:pr-1:')), `M ${trkM.length} (${trkM.slice(0, 3).join(', ')}) · P1 ${trkP1.length} (${trkP1.slice(0, 3).join(', ')})`)
        /* reload both */
        await m.reload(); if (await vis(m)) await signIn(m); await toTracker(m)
        const mR = await markOf(m, EV); await pic(m, 's1-M-after-reload')
        await p1.reload(); if (await vis(p1)) await signIn(p1); await toTracker(p1)
        const p1R = await markOf(p1, EV); await pic(p1, 's1-P1-after-reload')
        ok(run, '1 after reloads: M keeps DCO, P1 keeps Marginal', mR && mR.g === 'dco' && p1R && /marg/i.test(p1R.g), `M ${JSON.stringify(mR)} · P1 ${JSON.stringify(p1R)}`)
        await toTracker(p2); const p2R = await markOf(p2, EV); await pic(p2, 's1-P2-neither')
        ok(run, '1 P2 shows neither mark (the demo\'s own)', JSON.stringify(p2R) === JSON.stringify(demoMark), JSON.stringify(p2R) + ' (demo ' + JSON.stringify(demoMark) + ')')
      })

      /* ---- 2. the Leave War: the member bids on P1, the admin approves; M and P2 show nothing of it ---- */
      await scen(2, 'Leave War', async () => {
        const PID = 'bane', DAY = '2026-12-15'     // Ranger (us), Tue 15 Dec
        await go(p1, 'leavewar'); await p1.waitForSelector('[data-testid="open-chip"]', { timeout: 15000 })
        const chip0 = (await p1.locator('[data-testid="open-chip"]').first().innerText()).replace(/\s+/g, ' ')
        await press(p1, p1.locator('[data-testid="open-chip"]'), touch); await sleep(500)
        const dec = p1.locator('[data-testid="od-month-2026-12"]')
        if ((await dec.getAttribute('aria-pressed')) !== 'true') await press(p1, dec, touch)
        await pic(p1, 's2-P1-admin-opens-Dec')
        await press(p1, p1.locator('[data-testid="open-dates-close"]'), touch)
        const chip1 = (await p1.locator('[data-testid="open-chip"]').first().innerText()).replace(/\s+/g, ' ')
        ok(run, '2 RECORD the stage on P1', null, `before "${chip0}" · after the admin opened December "${chip1}"`)
        await as(p1, 'us'); await lwMonth(p1, DAY, touch)
        await press(p1, p1.locator(`[data-testid="cell-${PID}-${DAY}"]`), touch)
        let s = await sheetNow(p1)
        if (s.open !== 'bid-picker') throw new Error('the member\'s tap opened ' + s.open + ' ' + s.text)
        await sheetPress(p1, 'bid-LL', touch); s = await sheetNow(p1)
        if (s.open === 'bid-picker' && /Tap the same leave again/i.test(s.text)) { await sheetPress(p1, 'bid-LL', touch); s = await sheetNow(p1) }
        const placed = await cellText(p1, PID, DAY); await pic(p1, 's2-P1-member-bid-LL')
        ok(run, '2 P1: the member placed an LL bid on 15 Dec', s.open === 'nothing' && /LL/.test(placed), `cell "${placed}", sheet ${s.open}`)
        await as(p1, 'ad'); await lwMonth(p1, DAY, touch)
        await press(p1, p1.locator(`[data-testid="cell-${PID}-${DAY}"]`), touch)
        const ap = await sheetPress(p1, 'decide-approve', touch)
        const decided = await cellText(p1, PID, DAY); await pic(p1, 's2-P1-admin-approved')
        ok(run, '2 P1: the admin approved it (Approve offered)', ap && /LL/.test(decided), `Approve pressed ${ap}, cell "${decided}"`)
        await as(p1, 'us'); const p1Inp = await inputsDay(p1, DAY, touch); await pic(p1, 's2-P1-member-inputs')
        /* a desktop bar reads "Ranger · LL"; a phone's thin bar only "Ranger" (its kind is its colour) — any bar of
           Ranger's or any LL on that day counts, on every link alike */
        const hasIt = t => /Ranger|\bLL\b/.test(t)
        ok(run, '2 P1: the member\'s Inputs shows the approved LL on 15 Dec (the read\'s calibration)', hasIt(p1Inp), JSON.stringify(p1Inp))
        /* M and P2, after reloads: the grid and the member's Inputs */
        for (const [lab, pg] of [['M', m], ['P2', p2]]) {
          await pg.reload(); await as(pg, 'ad'); await lwMonth(pg, DAY, touch)
          const c = await cellText(pg, PID, DAY); await pic(pg, `s2-${lab}-grid-15-Dec`)
          ok(run, `2 ${lab}: no bid on Ranger's 15 Dec on the grid`, c !== 'NO CELL' && !/LL/.test(c), JSON.stringify(c))
          await as(pg, 'us'); const t = await inputsDay(pg, DAY, touch); await pic(pg, `s2-${lab}-member-inputs`)
          ok(run, `2 ${lab}: the member's Inputs shows no LL on 15 Dec`, t !== 'NO DAY' && !hasIt(t), JSON.stringify(t))
          await as(pg, 'ad')
        }
        await as(p1, 'ad')
        const raw = await rawStore(ctx)
        const holds = obj => Object.entries(obj).filter(([, v]) => /"bane"/.test(v) && /Dec 15|2026-12-15/.test(v) && /"LL"/.test(v)).map(([k]) => k)
        ok(run, '2 raw store: the LL for Ranger on 15 Dec only under space:pr-1:', holds(part(raw, 'pr-1')).length > 0 && holds(part(raw, null)).length === 0 && holds(part(raw, 'pr-2')).length === 0, `P1 ${holds(part(raw, 'pr-1')).join(', ')} · M ${holds(part(raw, null)).join(', ') || 'none'} · P2 ${holds(part(raw, 'pr-2')).join(', ') || 'none'}`)
      })

      /* ---- 3. documents: the same file name, different contents, on M and on P1 ---- */
      await scen(3, 'Documents', async () => {
        const DAY = '2026-12-16', fM = join(FILES, 'main', 'evidence.png'), f1 = join(FILES, 'one', 'evidence.png')
        await makePng(ctx, 'MAIN', fM); await makePng(ctx, 'ONE', f1)
        const bM = readFileSync(fM).toString('base64'), b1 = readFileSync(f1).toString('base64')
        const db0 = await dbList(ctx)
        await as(m, 'ad'); const pid = await m.evaluate(() => Object.keys(window.PEOPLE).find(id => window.PEOPLE[id].cs === 'Ranger'))
        const cM = await fileHL(m, DAY, pid, fM, touch); await pic(m, 's3-M-filed-HL')
        const noteM = await m.evaluate(() => document.body.innerText.match(/Couldn't save that document[^\n]*/)?.[0] || '')
        await closeWins(m)
        await as(p1, 'ad'); const c1 = await fileHL(p1, DAY, pid, f1, touch); await pic(p1, 's3-P1-filed-HL')
        const note1 = await p1.evaluate(() => document.body.innerText.match(/Couldn't save that document[^\n]*/)?.[0] || '')
        await closeWins(p1)
        ok(run, '3 the same file name attached on M and on P1', cM.includes('evidence.png') && c1.includes('evidence.png'), `M ${JSON.stringify(cM)} · P1 ${JSON.stringify(c1)}${noteM || note1 ? ' · the browser\'s note: ' + (noteM || note1) : ''}`)
        await m.reload(); await as(m, 'ad'); const dM = await openDoc(m, DAY, touch); await pic(m, 's3-M-opens-its-own')
        await closeWins(m)
        await p1.reload(); await as(p1, 'ad'); const d1 = await openDoc(p1, DAY, touch); await pic(p1, 's3-P1-opens-its-own')
        await closeWins(p1)
        if ((noteM || note1) && (!dM.b64 || !d1.b64)) ok(run, '3 each link opens its own contents — NOT RUN', null, 'NOT RUN — this test browser keeps no file in its database (walk-scripts §7 (a)): ' + (noteM || note1) + ` · M ${dM.why || 'opened'} · P1 ${d1.why || 'opened'}`)
        else {
          ok(run, '3 after a reload M opens "MAIN"', dM.b64 === bM, dM.b64 ? `${dM.name}, ${dM.b64 === bM ? 'MAIN' : dM.b64 === b1 ? 'ONE (P1\'s!)' : 'other bytes'}` : JSON.stringify(dM))
          ok(run, '3 after a reload P1 opens "ONE"', d1.b64 === b1, d1.b64 ? `${d1.name}, ${d1.b64 === b1 ? 'ONE' : d1.b64 === bM ? 'MAIN (M\'s!)' : 'other bytes'}` : JSON.stringify(d1))
        }
        const db1 = await dbList(ctx), fresh = db1.filter(x => !db0.includes(x))
        ok(run, '3 the browser\'s databases: raptor-docs and space:pr-1:raptor-docs, nothing else new', db1.includes('raptor-docs') && db1.includes('space:pr-1:raptor-docs') && fresh.every(x => x === 'raptor-docs' || x === 'space:pr-1:raptor-docs'), `before ${JSON.stringify(db0)} · after ${JSON.stringify(db1)}`)
      })

      /* ---- 4. Undo and Redo on P1, M reloaded in its own tab between each ---- */
      await scen(4, 'Undo', async () => {
        const mNote0 = await noteAfterReload(m)
        await as(p1, 'ad'); await go(p1, 'editsched'); const p1Was = await readNote(p1)
        await typeNote(p1, 'P1 UNDO NOTE'); await pic(p1, 's4-P1-typed')
        const mA = await noteAfterReload(m)
        await press(p1, p1.locator('#undoBtn:visible'), touch); await sleep(900)
        const p1U = await readNote(p1); await pic(p1, 's4-P1-after-Undo')
        const mB = await noteAfterReload(m)
        await press(p1, p1.locator('#redoBtn:visible'), touch); await sleep(900)
        const p1R = await readNote(p1); await pic(p1, 's4-P1-after-Redo')
        const mC = await noteAfterReload(m); await pic(m, 's4-M-unchanged')
        ok(run, '4 P1: Undo takes the typed note back, Redo puts it again', p1U === p1Was && p1R === 'P1 UNDO NOTE', `was ${JSON.stringify(p1Was)} · after Undo ${JSON.stringify(p1U)} · after Redo ${JSON.stringify(p1R)}`)
        ok(run, '4 M\'s note never changed (reloaded after each)', [mA, mB, mC].every(x => x === mNote0), JSON.stringify([mNote0, mA, mB, mC]))
        const p1End = await noteAfterReload(p1)
        ok(run, '4 P1 ends with the typed note, kept over a reload', p1End === 'P1 UNDO NOTE', JSON.stringify(p1End))
      })

      /* ---- 5. ?savefail on P1; M saves normally meanwhile ---- */
      await scen(5, '?savefail', async () => {
        await as(p1, 'ad'); await go(p1, 'editsched'); const p1Saved = await readNote(p1)
        const sf = await ctx.newPage(); await sf.goto(LINKS.P1 + '?savefail'); if (await vis(sf)) await signIn(sf); await go(sf, 'editsched')
        const bandBefore = await bandUp(sf, 'Not saved')
        await typeNote(sf, 'P1 SAVEFAIL'); await sleep(1500)
        const band = await bandUp(sf, 'Not saved'); await pic(sf, 's5-P1-savefail-band')
        ok(run, '5 P1 with ?savefail: the "Not saved" band after an edit', !bandBefore && band, `before the edit ${bandBefore} · after ${band}`)
        await as(m, 'ad'); await go(m, 'editsched'); await typeNote(m, 'MAIN FIVE')
        const mBand = (await bandUp(m, 'Not saved')) || (await bandUp(m, 'Not kept'))
        const mAfter = await noteAfterReload(m); await pic(m, 's5-M-saved-normally')
        ok(run, '5 M meanwhile saves normally: no band, its edit kept over a reload', !mBand && mAfter === 'MAIN FIVE', `band ${mBand} · after reload ${JSON.stringify(mAfter)}`)
        await sf.close()
        const p1After = await noteAfterReload(p1); await pic(p1, 's5-P1-last-saved')
        ok(run, '5 P1 without the switch: its last saved state', p1After === p1Saved, `${JSON.stringify(p1After)} (last saved ${JSON.stringify(p1Saved)})`)
      })

      /* ---- 6. ?nostore and ?fresh=1 on P1: nothing written to M's or P1's keys ---- */
      await scen(6, '?nostore and ?fresh=1', async () => {
        await as(p1, 'ad'); await go(p1, 'editsched'); const p1Saved = await readNote(p1)
        await sleep(800); const raw0 = await rawStore(ctx)
        const ns = await ctx.newPage(); await ns.goto(LINKS.P1 + '?nostore'); if (await vis(ns)) await signIn(ns); await go(ns, 'editsched')
        await typeNote(ns, 'P1 NOSTORE'); const nsBand = await bandUp(ns, 'Not kept'); const nsNote = await readNote(ns); await pic(ns, 's6-P1-nostore-band')
        ok(run, '6 ?nostore: the "Not kept" band, the edit made', nsBand && nsNote === 'P1 NOSTORE', `band ${nsBand} · note ${JSON.stringify(nsNote)}`)
        const fr = await ctx.newPage(); await fr.goto(LINKS.P1 + '?fresh=1'); if (await vis(fr)) await signIn(fr); await go(fr, 'editsched')
        await typeNote(fr, 'P1 FRESH'); const frNote = await readNote(fr); await pic(fr, 's6-P1-fresh-edit')
        ok(run, '6 RECORD ?fresh=1: the edit made, its band', null, `note ${JSON.stringify(frNote)} · "Not kept" band ${await bandUp(fr, 'Not kept')} · "Not saved" band ${await bandUp(fr, 'Not saved')}`)
        await sleep(1500); await ns.close(); await fr.close()
        const raw1 = await rawStore(ctx)
        const dM = diffKeys(part(raw0, null), part(raw1, null)), d1 = diffKeys(part(raw0, 'pr-1'), part(raw1, 'pr-1'))
        const stray = Object.keys(raw1).filter(k => !(k in raw0))
        ok(run, '6 raw store: neither tab wrote any of M\'s keys', dM.length === 0, dM.join(', '))
        ok(run, '6 raw store: neither tab wrote any of P1\'s keys', d1.length === 0, d1.join(', '))
        ok(run, '6 raw store: no new key anywhere', stray.length === 0, stray.join(', '))
        const p1After = await noteAfterReload(p1); await pic(p1, 's6-P1-saved-state')
        ok(run, '6 P1 without the switch shows its saved state again', p1After === p1Saved, `${JSON.stringify(p1After)} (saved ${JSON.stringify(p1Saved)})`)
      })

      /* ---- 7. the failed-download reopen note, carried across links in one tab ---- */
      await scen(7, 'reopen note across links', async () => {
        const t = await ctx.newPage()
        const chunk = /\/Raptor\/pr\/1\/assets\/TrackerPage-[^/]*\.js(\?.*)?$/
        await t.route(chunk, r => { blocked.push(r.request().url()); return r.abort() })
        await t.goto(LINKS.P1); if (await vis(t)) await signIn(t)
        await go(t, 'tracker')
        const card = t.locator('[data-testid="page-load-fail"]:visible')
        await card.waitFor({ timeout: 15000 })
        const words = (await card.innerText()).replace(/\s+/g, ' ')
        await pic(t, 's7-P1-couldnt-open-card')
        ok(run, '7 P1: the Tracker\'s download blocked shows "Couldn\'t open the Tracker"', /Couldn't open the Tracker/.test(words), words)
        await t.unroute(chunk)
        await press(t, t.locator('[data-testid="page-load-retry"]'), touch)
        await t.waitForSelector('#luser:visible', { timeout: 30000 })
        const sess = await t.evaluate(() => { const o = {}; for (let i = 0; i < sessionStorage.length; i++) { const k = sessionStorage.key(i); if (/reopen/.test(k)) o[k] = sessionStorage.getItem(k) } return o })
        await pic(t, 's7-P1-signin-after-retry')
        ok(run, '7 RECORD after Retry the sign-in card shows; the tab\'s reopen note', null, JSON.stringify(sess))
        await t.goto(LINKS.M); if (await vis(t)) await signIn(t); await sleep(2500)
        const mPage = await t.evaluate(() => window.CURPAGE); await pic(t, 's7-M-same-tab-opens-normally')
        ok(run, '7 the same tab moved to M: M opens normally, not on the Tracker', mPage !== 'tracker', 'M opened on ' + mPage)
        await t.goto(LINKS.P1); if (await vis(t)) await signIn(t); await sleep(3000)
        const back = await t.evaluate(() => window.CURPAGE); await pic(t, 's7-P1-back-signed-in')
        ok(run, '7 RECORD back on P1, signed in: does the Tracker reopen?', null, 'P1 opened on ' + back + (back === 'tracker' ? ' — the Tracker reopened' : ' — the Tracker did not reopen'))
        await t.reload(); if (await vis(t)) await signIn(t); await sleep(2500)
        const again = await t.evaluate(() => window.CURPAGE)
        ok(run, '7 RECORD and only once: P1 reloaded and signed in again opens on', null, again)
        await t.close()
      })

      /* ---- 8. Admin → Users and Admin → Data on P1 ---- */
      await scen(8, 'Admin Users and Data', async () => {
        const dots = pg => pg.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-testid^="dot-signin-"]')].map(e => [e.dataset.testid, e.getAttribute('title')])))
        const people = pg => pg.evaluate(() => (document.querySelector('#page-admin')?.innerText.match(/PEOPLE\s*·\s*\d+/i) || [''])[0])
        await as(m, 'ad'); await adminTo(m, 'Users', touch); const mDots0 = await dots(m), mPeople0 = await people(m)
        await as(p1, 'ad'); await adminTo(p1, 'Users', touch)
        await press(p1, p1.locator('#page-admin button:visible', { hasText: /^Ranger/ }), touch)
        await press(p1, p1.locator('#accEdOnOff'), touch); await sleep(600)
        const p1Dot = (await dots(p1))['dot-signin-bane']
        await p1.locator('[data-testid="dot-signin-bane"]').evaluate(e => e.scrollIntoView({ block: 'center' })); await pic(p1, 's8-P1-Ranger-suspended')
        ok(run, '8 P1: Ranger (us) suspended with the page\'s own Suspend', p1Dot === 'Sign-in suspended', p1Dot)
        /* the read's calibration: on P1 the member is now refused */
        await logout(p1); const rP1 = await refusedSignIn(p1, 'us'); await pic(p1, 's8-P1-us-refused')
        ok(run, '8 P1: us is refused there — "Your access is suspended", no week (the read\'s calibration)', rP1.suspended && rP1.week === 0, `week days ${rP1.week} · "${rP1.words}"`)
        { const so = p1.locator('button:visible', { hasText: /^\s*Sign out\s*$/ }); if (await so.count()) { await so.first().click(); await sleep(600) } }
        await m.reload(); if (!(await vis(m))) await logout(m); const rM = await refusedSignIn(m, 'us'); await sleep(600)
        const mIn = await m.locator('#vWeek .day').count(); await pic(m, 's8-M-us-signed-in')
        ok(run, '8 M lets us in', !rM.suspended && mIn > 0, `week days ${mIn} · "${rM.words.slice(0, 80)}"`)
        await as(m, 'ad'); await adminTo(m, 'Users', touch); const mDots1 = await dots(m), mPeople1 = await people(m)
        await m.locator('[data-testid="dot-signin-bane"]').evaluate(e => e.scrollIntoView({ block: 'center' })); await pic(m, 's8-M-users-unchanged')
        const dd = diffKeys(mDots0, mDots1)
        ok(run, '8 M\'s Users list unchanged (every sign-in dot, the head count)', dd.length === 0 && mPeople0 === mPeople1 && mDots1['dot-signin-bane'] === 'Can sign in', `Ranger "${mDots1['dot-signin-bane']}" · ${mPeople0} → ${mPeople1} · changed ${dd.join(', ') || 'none'}`)
        /* Admin → Data on P1: clear today's edit history (the safest clear offered: it never touches the schedule) */
        await go(m, 'editsched'); const mNote = await readNote(m); await go(p2, 'editsched').catch(async () => { await as(p2, 'ad'); await go(p2, 'editsched') }); const p2Note = await readNote(p2)
        await sleep(800); const raw0 = await rawStore(ctx)
        await as(p1, 'ad'); await adminTo(p1, 'Data', touch)
        await p1.locator('#page-admin select:visible').nth(1).selectOption('on'); await sleep(300)
        await press(p1, p1.locator('#admLogDate'), touch)
        await press(p1, p1.locator('[data-testid^="dcal-day-"].is-today:visible'), touch)
        await press(p1, p1.locator('#admLog'), touch)
        const ask = (await p1.locator('#admLog').innerText()).trim(); await pic(p1, 's8-P1-clear-asks-again')
        let done = ''
        if (/Tap again/i.test(ask)) { await press(p1, p1.locator('#admLog'), touch); await sleep(600); done = await p1.evaluate(() => [...document.querySelectorAll('.toast, [role=status], .snack')].map(e => (e.innerText || '').trim()).filter(Boolean).join(' | ')) }
        await pic(p1, 's8-P1-history-cleared')
        ok(run, '8 P1: Admin → Data "Clear edit history…" for today, its confirmation completed', /Tap again/i.test(ask), `asked "${ask}" · then ${JSON.stringify(done)}`)
        await sleep(800); const raw1 = await rawStore(ctx)
        const dM = diffKeys(part(raw0, null), part(raw1, null)), d2 = diffKeys(part(raw0, 'pr-2'), part(raw1, 'pr-2')), d1 = diffKeys(part(raw0, 'pr-1'), part(raw1, 'pr-1'))
        ok(run, '8 raw store: M\'s and P2\'s records unchanged by P1\'s clear (key counts, every value)', dM.length === 0 && d2.length === 0, `M ${Object.keys(part(raw0, null)).length}→${Object.keys(part(raw1, null)).length} keys, changed ${dM.join(', ') || 'none'} · P2 ${Object.keys(part(raw0, 'pr-2')).length}→${Object.keys(part(raw1, 'pr-2')).length}, changed ${d2.join(', ') || 'none'} · P1's own changed ${d1.length} (${d1.slice(0, 3).join(', ')})`)
        const mN = await noteAfterReload(m), p2N = await noteAfterReload(p2); await pic(m, 's8-M-note-after-clear')
        ok(run, '8 M\'s and P2\'s day notes unchanged after reloads', mN === mNote && p2N === p2Note, `M ${JSON.stringify(mN)} (was ${JSON.stringify(mNote)}) · P2 ${JSON.stringify(p2N)} (was ${JSON.stringify(p2Note)})`)
      })

      /* ---- 9. the plain-user round on P1: every page from the top bar ---- */
      await scen(9, 'plain-user round', async () => {
        const e0 = errors.length
        const u = await ctx.newPage(); await u.goto(LINKS.P1); if (await vis(u)) await signIn(u)
        const seen = []
        for (const id of ['editsched', 'viewsched', 'inputs', 'leavewar', 'tracker', 'logic', 'admin']) {
          // eslint-disable-next-line react-doctor/async-await-in-loop -- one page after another, as a person does
          try { await go(u, id); await sleep(id === 'tracker' || id === 'leavewar' ? 1500 : 600); const fail = await u.locator('[data-testid="page-load-fail"]:visible').count(); seen.push(id + (fail ? ' (couldn\'t open!)' : '')); await pic(u, 's9-P1-' + id) } catch (e) { seen.push(id + ' FAILED ' + String(e.message).split('\n')[0]); await pic(u, 's9-P1-' + id + '-FAILED') }
        }
        ok(run, '9 P1: each page opens from the top bar', seen.every(s => !/FAILED|couldn't/.test(s)), seen.join(', '))
        ok(run, '9 P1: no page error or failed download on the round', errors.length === e0, errors.slice(e0).slice(0, 4).join(' | '))
        await u.close()
      })

      ok(run, 'no page error or failed download in the whole run', errors.length === 0, errors.slice(0, 6).join(' | ') + (blocked.length ? ` (the deliberately blocked Tracker download left out: ${blocked.length})` : ''))
      ok(run, 'RECORD the closed-preview check\'s HEADs reported aborted after their answer', null, headAfterAnswer.length + (headAfterAnswer.length ? ': ' + [...new Set(headAfterAnswer)].join(', ') : ''))
    } catch (e) {
      ok(run, 'the run itself', false, String(e).slice(0, 300) + ' @ ' + String(e.stack || '').split('\n').filter(l => /pfm-walk3/.test(l)).slice(0, 2).join(' | '))
      for (const [i, pg] of ctx.pages().entries()) await pg.screenshot({ path: join(dir, 'THREW-tab' + i + '.png') }).catch(() => {})
    } finally { await browser.close() }
  }
  writeFileSync(join(shots, 'results-' + engName + (SCEN ? '-only-' + [...SCEN].join('_') : '') + '.json'), JSON.stringify(results, null, 1))
  console.log(engName + ': ' + (results.filter(r => r.pass === false).length ? 'FAILS ABOVE' : 'every check passed'))
}
srv.close()
