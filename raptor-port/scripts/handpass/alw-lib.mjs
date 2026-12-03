/* [AL-LOOK] FULL walk (1 Dec 26, chat 229) — the shared driver of the walk lead and its walkers.
   Every write goes through the app's own controls: a time or a name typed into its own box, a puck put by arming its
   seat and pressing a man in the crew list, the four sign-off boxes chosen, Publish / Unpublish / the eye / the plans
   menu pressed. Reads (the version, the pending count, what is drawn) may use the page's globals and computed styles.
   Settings from the first line (docs/walk-scripts.md §1): ALW_URL (the served frozen build), ALW_OUT (the picture folder),
   ALW_TAG (a file prefix). Run from raptor-port/: node scripts/handpass/<script>.mjs */
import { createRequire } from 'node:module'
import { mkdirSync, existsSync, writeFileSync, appendFileSync } from 'node:fs'
import path from 'node:path'
const require = createRequire(process.cwd() + '/package.json')
const { chromium, webkit } = require('@playwright/test')

export const URL_ = process.env.ALW_URL || 'http://127.0.0.1:4839/'
export const OUT = process.env.ALW_OUT || path.resolve('docs/img/handpass/2026-12-01-al-look')
export const TAG = process.env.ALW_TAG || 'x'
mkdirSync(OUT, { recursive: true })
export const LOG = process.env.ALW_LOG || null
export const CLOCK = '2026-07-15T09:00:00'
const CHROMIUM = process.env.CHROMIUM || ''
const launchOpts = CHROMIUM && existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}
export const SIZES = {
  D: { eng: chromium, opts: { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1 } },
  P: { eng: webkit, opts: { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
  /* a phone-sized Chromium, for the steps WebKit's driver cannot do (a drag) — said where used */
  PC: { eng: chromium, opts: { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
}
export const wait = (p, ms) => p.waitForTimeout(ms)
export const clean = s => String(s == null ? '' : s).replace(/ /g, ' ').replace(/\s+/g, ' ').trim()
export function log(...a) { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); if (LOG) appendFileSync(LOG, s + '\n') }

/* results: one line a check, PASS / FAIL / READING / NOT WALKED, with the value judged */
export const results = []
export function check(id, ok, what, seen, pic = '') {
  const r = { id, res: ok === true ? 'PASS' : ok === false ? 'FAIL' : String(ok), what, seen, pic }
  results.push(r); log(`[${r.res}] ${id} — ${what} :: ${typeof seen === 'string' ? seen : JSON.stringify(seen)}${pic ? ' :: ' + pic : ''}`)
  return r
}
export function saveResults(file) { writeFileSync(file, JSON.stringify(results, null, 1)) }

/* a fresh world at one size: a new browser, a clean store, the clock set to a start and left running */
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
  p.on('dialog', d => d.accept())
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
  await p.keyboard.press('Escape').catch(() => {})
  await p.evaluate(() => { const b = document.getElementById('logout'); b && b.click() }); await wait(p, 900)
}
/* page switching through the app's own router (the top bar's page names call the same function) */
export async function go(p, to) { await p.evaluate(t => window.go(t), to); await p.waitForFunction(t => window.CURPAGE === t, to); await wait(p, 600) }
export const daySel = (di, page = 'e') => `#${page}Week section.day[data-day="${di}"]`
export async function weekDay(p, di, page = 'editsched') {
  if (await p.evaluate(() => window.CURPAGE) !== page) await go(p, page)
  const w = page === 'editsched' ? 'e' : 'v'
  await p.evaluate(([di, w]) => { const d = document.querySelector(`#${w}Week .day[data-day="${di}"]`); d && d.scrollIntoView({ block: 'start', inline: 'start' }); window.scrollTo(0, 0) }, [di, w])
  await wait(p, 500)
}
/* the day's own facts, read */
export const dayState = (p, di) => p.evaluate(di => ({
  als: (window.SCHED.als || []).filter(a => +a.di === di).map(a => +a.seq),
  orig: !!(window.SCHED.orig || {})[di], pend: typeof window.pendCount === 'function' ? window.pendCount() : null,
}), di)

/* type into a box of the week (a contenteditable `.txed` by its data-txt key, or any box by selector) and commit */
export async function typeKey(p, key, text, { root = '#eWeek' } = {}) {
  const el = p.locator(`${root} [data-txt="${key}"]`).first()
  if (!(await el.count())) throw new Error('no box for ' + key)
  await el.scrollIntoViewIfNeeded(); await el.click(); await wait(p, 120)
  await p.keyboard.press('Control+A'); if (text === '') await p.keyboard.press('Delete'); else await p.keyboard.type(String(text), { delay: 5 })
  await p.keyboard.press('Enter').catch(() => {})
  await p.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur()); await wait(p, 450)
}
export async function typeSel(p, sel, text, how = 'Enter') {
  const el = p.locator(sel).first()
  await el.scrollIntoViewIfNeeded(); await el.click(); await wait(p, 120)
  await p.keyboard.press('Control+A'); if (text === '') await p.keyboard.press('Delete'); else await p.keyboard.type(String(text), { delay: 5 })
  if (how === 'Enter') await p.keyboard.press('Enter')
  await p.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur()); await wait(p, 450)
}
/* the four sign-offs of a day, on the week's day head */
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
  await weekDay(p, di); await signAll(p, di, pick)
  const b = p.locator(`#eWeek [data-beak="${di}"]`).first(); await b.scrollIntoViewIfNeeded(); await b.click(); await wait(p, 900)
  return { st: await dayState(p, di), note: await note(p) }
}
export async function publishAL(p, di, pick = 1) {
  await weekDay(p, di); await signAll(p, di, pick)
  const b = p.locator(`#eWeek [data-alpub="${di}"]`).first(); await b.scrollIntoViewIfNeeded(); await b.click(); await wait(p, 900)
  return { st: await dayState(p, di), note: await note(p) }
}
export async function unpublish(p, di) {
  await weekDay(p, di)
  const b = p.locator(`#eWeek [data-unpub="${di}"]`).first(); await b.scrollIntoViewIfNeeded(); await b.click(); await wait(p, 700)
  /* the app asks no question here; a confirm is looked for only inside a dialog — walker A found that a page-wide
     "Unpublish" button match pressed ANOTHER day's Unpublish (1 Dec 26) */
  const ok = p.locator('[role="dialog"] button, [role="alertdialog"] button').filter({ hasText: /^(Unpublish|Withdraw|Yes|Confirm)/ }).filter({ visible: true }).first()
  if (await ok.count()) { await ok.click(); await wait(p, 900) }
  return { st: await dayState(p, di), note: await note(p) }
}
/* the board is in the page even while Edit Schedule shows (hidden): "is it up" is whether it has a box on screen */
export const boardUp = p => p.evaluate(() => { const b = document.querySelector('#schedBoard'); return !!b && b.getBoundingClientRect().width > 0 && getComputedStyle(b).visibility !== 'hidden' })
export async function openBoard(p, di) {
  if (!(await boardUp(p))) { await weekDay(p, di); await p.locator(`#eWeek [data-sbday="${di}"]`).filter({ visible: true }).first().click(); await wait(p, 900) }
  return boardUp(p)
}
export async function closeBoard(p) {
  if (!(await boardUp(p))) return
  const done = p.locator('#schedBoard button').filter({ hasText: /Done/ }).filter({ visible: true }).first()
  if (await done.count()) { await done.click(); await wait(p, 700) }
}
/* put a man on a seat: arm the seat by pressing it, then press him in the crew list (the week's #eRoster / board's #sbRoster) */
export async function put(p, armSel, prefs) {
  const inBoard = await boardUp(p)
  const root = inBoard ? '#schedBoard ' : ''
  const seat = p.locator(root + armSel).filter({ visible: true }).first()
  await seat.scrollIntoViewIfNeeded(); await seat.click(); await wait(p, 300)
  /* (no global tells whether the seat armed: the result is read from the seat afterwards) */
  for (const pid of prefs) {
    const r = p.locator(`${inBoard ? '#sbRoster' : '#eRoster'} .rpuck[data-person="${pid}"]`).filter({ visible: true }).first()
    if (!(await r.count())) continue
    await r.scrollIntoViewIfNeeded(); await r.click(); await wait(p, 450)
    const now = await p.evaluate(([root, sel]) => { const s = document.querySelector(root + sel); const q = s && s.querySelector('[data-person]'); return q ? q.getAttribute('data-person') : null }, [inBoard ? '#schedBoard ' : '#eWeek ', armSel])
    /* never Escape here: on the board Escape CLOSES the board (the trap the lead met, 1 Dec 26) */
    return now === pid ? pid : `FAILED ${armSel} holds ${now} after pressing ${pid} (an occupied seat does not arm: take the man off first, or press the row's "+ add")`
  }
  return 'FAILED nobody offered ' + armSel
}

/* put on the first man the crew list offers free (not struck), other than `skip` */
export async function putAny(p, armSel, skip = []) {
  const inBoard = await boardUp(p)
  const seat = p.locator((inBoard ? '#schedBoard ' : '') + armSel).filter({ visible: true }).first()
  await seat.scrollIntoViewIfNeeded(); await seat.click(); await wait(p, 300)
  const ids = await p.evaluate(([ro, skip]) => [...document.querySelectorAll(ro + ' .rpuck[data-person]')].filter(e => e.getBoundingClientRect().width > 0 && !e.classList.contains('no') && !skip.includes(e.getAttribute('data-person'))).map(e => e.getAttribute('data-person')), [inBoard ? '#sbRoster' : '#eRoster', skip])
  if (!ids.length) return 'FAILED nobody free'
  const r = p.locator(`${inBoard ? '#sbRoster' : '#eRoster'} .rpuck[data-person="${ids[0]}"]`).filter({ visible: true }).first()
  await r.scrollIntoViewIfNeeded(); await r.click(); await wait(p, 450); return ids[0]
}
/* take a man off his seat the app's desktop way: a right-click on his puck (Shell.tsx onCtx: "<callsign> removed");
   on a phone, drag him off onto nothing (Chromium at phone size — WebKit's driver cannot drag; say so) */
export async function takeOff(p, slot) {
  const inBoard = await boardUp(p)
  const seat = p.locator(`${inBoard ? '#schedBoard ' : '#eWeek '}.seat[data-slot="${slot}"]`).filter({ visible: true }).first()
  if (!(await seat.count())) return 'FAILED no seat ' + slot
  await seat.scrollIntoViewIfNeeded()
  if (p.size === 'D') { await seat.click({ button: 'right' }); await wait(p, 500); return await note(p) }
  const b = await seat.boundingBox(); const x = b.x + b.width / 2, y = b.y + b.height / 2
  await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i <= 12; i++) { await p.mouse.move(x + i * 8, y + 250 * i / 12); await wait(p, 16) }
  await wait(p, 90); await p.mouse.up(); await wait(p, 500); return await note(p)
}
export const slotVal = (p, slot) => p.evaluate(s => window.slotVal ? window.slotVal(s) : null, slot)

/* WHAT IS DRAWN — every amendment mark inside `root`, read by its computed style (anti-pattern 21: painted, not present) */
export const marks = (p, root) => p.evaluate(root => {
  const R = document.querySelector(root); if (!R) return { none: 'no root ' + root }
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
  const out = []
  for (const e of R.querySelectorAll('[data-alc],[data-aln],.algone,.alkey')) {
    if (!vis(e)) continue
    const cs = getComputedStyle(e), af = getComputedStyle(e, '::after'), r = e.getBoundingClientRect()
    out.push({
      kind: e.classList.contains('seat') ? 'puck' : e.classList.contains('algone') ? 'gone' : e.classList.contains('alkey') ? 'key' : e.classList.contains('alk') ? 'keyentry' : e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0],
      key: e.getAttribute('data-txt') || e.getAttribute('data-slot') || e.getAttribute('data-bfld') || e.getAttribute('data-fill') || '',
      st: e.hasAttribute('data-aln') ? 'wait' + e.getAttribute('data-aln') : e.hasAttribute('data-alo') ? 'old' + e.getAttribute('data-alc') : e.hasAttribute('data-alc') ? 'new' + e.getAttribute('data-alc') : '',
      text: (e.value != null && e.tagName !== 'BUTTON' ? e.value : (e.innerText || '')).trim().slice(0, 40),
      color: cs.color, deco: cs.textDecorationLine + ' ' + cs.textDecorationStyle, bgi: cs.backgroundImage === 'none' ? '' : cs.backgroundImage.slice(0, 60),
      outline: cs.outlineStyle === 'none' ? '' : cs.outlineStyle + ' ' + cs.outlineColor,
      after: af.content && af.content !== 'none' ? { c: af.content, w: af.width, h: af.height, bg: af.backgroundColor, bd: af.borderTopStyle + ' ' + af.borderTopColor, col: af.color, disp: af.display } : null,
      box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
    })
  }
  return out
}, root)
/* the key line's words as a person sees them */
export const keyLine = (p, root) => p.evaluate(root => {
  const k = [...document.querySelectorAll(root + ' .alkey')].filter(e => e.getBoundingClientRect().width > 0)[0]
  if (!k) return null
  return { text: k.innerText.replace(/\s+/g, ' ').trim(), entries: [...k.querySelectorAll('.alk')].map(e => { const cs = getComputedStyle(e); return { t: e.innerText.trim(), cls: e.className, color: cs.color, deco: cs.textDecorationLine + ' ' + cs.textDecorationStyle } }), box: (r => [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)])(k.getBoundingClientRect()) }
}, root)

/* pictures: a whole screen, or framed round an element (brought into view first, §5) */
let n = 0
export async function pic(p, name, around = null, pad = 40) {
  const file = path.join(OUT, `${TAG}-${String(++n).padStart(3, '0')}-${name}.png`)
  if (around) {
    const el = p.locator(around).filter({ visible: true }).first()
    if (await el.count()) {
      await el.scrollIntoViewIfNeeded().catch(() => {})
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
/* a phone press with its picture right after the lift (~100ms) and the settled one (D1281, lesson 30) */
export async function tapPic(p, sel, name) {
  const el = p.locator(sel).filter({ visible: true }).first()
  const b = await el.boundingBox(); if (!b) throw new Error('no box ' + sel)
  const x = b.x + b.width / 2, y = b.y + b.height / 2
  if (p.size === 'D') await p.mouse.click(x, y); else await p.touchscreen.tap(x, y)
  await wait(p, 80); const a = await pic(p, name + '-tap')
  await wait(p, 700); const s = await pic(p, name + '-settled')
  return [a, s]
}
