// THE LOOK-BACK'S PUBLISHED-RECORD WALK ([ASTRA-LOOK-BACK-FAULTS], D4780, D4781, D4783; chat 650, 29 Dec 26) — the days a walker starts from, and the presses
// every case repeats. The days are laid by script (the localhost bridge, plain rows only); plans, inputs, signing and publishing are pressed on the app's own controls,
// through wr4-lib's helpers. Run from raptor-port/:
//   WR4_OUT=<picture folder> WR4_NEW=<the built dist folder> node --import=file://<raptor-port>/scripts/pc-browser.mjs scripts/handpass/lbp-check.mjs
import { readFileSync } from 'node:fs'
import * as W from './wr4-lib.mjs'

export const { press, sleep, log, go, signIn: signInRaw, fileInput, editInput, answerAsks, recOf, ids, finish, facts, OUT, NEW_DIR } = W
export const WEEK = '20/07/2026'
/** a day of that week: 0 is Mon 20 Jul 2026, 5 is Sat 25 Jul */
export const iso = di => `2026-07-${20 + di}`
export const WHO = { S: 'ad', H: 'ad2', R: 'us' }

/* the passwords, read from the project's own seed file; never printed */
const SEED = readFileSync(new globalThis.URL('../../src/state/accounts.ts', import.meta.url), 'utf8')
const passOf = u => { const m = SEED.slice(SEED.indexOf('const SEED_PASS')).match(new RegExp(`\\bac${u}: '([^']*)'`)); if (!m) throw new Error('no seeded password for ' + u); return m[1] }

export const SIZES = { desk: { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1 }, phone: { viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } }
/** a new browser page on Wed 15 Jul 2026 (or `day`), `at` o'clock at UTC+08:00, the clock running; `state`: the saved world of the page before */
export async function open(size = 'desk', state = null, at = '10:00', day = '2026-07-15') {
  const ctx = await W.browser.newContext({ ...SIZES[size], timezoneId: 'Etc/GMT-8', reducedMotion: 'reduce', ...(state ? { storageState: state } : {}) })
  await ctx.clock.install({ time: new Date(`${day}T${at}:00+08:00`) })
  await W.serve(ctx, NEW_DIR)
  const page = await ctx.newPage(); page.errs = []
  page.on('pageerror', e => { page.errs.push(String(e).slice(0, 200)); log('errors', String(e).slice(0, 200)) })
  page.on('console', m => { if (m.type() === 'error') { page.errs.push(m.text().slice(0, 200)); log('errors', m.text().slice(0, 200)) } })
  await page.goto(W.URL)
  await page.waitForFunction(() => document.querySelector('#luser') || document.querySelector('#vWeek .day'))
  await page.addStyleTag({ content: '*{scroll-behavior:auto !important}' })
  return { ctx, page, tap: size === 'phone', size }
}
/** S, H or R signs in (whoever was in is signed out first) and stands on the walk's week, on Edit Schedule (R: View-only Sched) */
export async function as(w, who) {
  const { page } = w
  if (!(await page.locator('#luser').isVisible().catch(() => false))) { await sleep(700); await page.evaluate(() => document.getElementById('logout').click()); await page.locator('#luser').waitFor() }
  await page.fill('#luser', WHO[who]); await page.fill('#lpass', passOf(WHO[who])); await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' }); await sleep(500)
  await week(w, who === 'R' ? 'viewsched' : 'editsched'); w.who = who
}
export async function week(w, page = 'editsched') {
  await go(w.page, page)
  await w.page.evaluate(v => { if (window.CURWEEK !== v) window.loadWeek(v) }, WEEK); await sleep(500)
}
/** the same world in a new page: what a reload and a fresh sign-in show; with `day`, on a later date (a posting out runs on its own) */
export async function again(w, who, size = w.size, at = '14:00', day = undefined) { await sleep(1300); const st = await w.ctx.storageState({ indexedDB: true }); await w.ctx.close(); const n = await open(size, st, at, day); await as(n, who); return n }

/** the plain day of every case, laid on day `di`: SODB and MASS BRIEF, two flying waves, two Ground items at one start time, three notes, two In-time lines */
export async function lay(w, di, extra = {}) {
  await w.page.evaluate(([di, extra]) => {
    const d = window.DAYS[di], P = Object.keys(window.PEOPLE).filter(k => { const p = window.PEOPLE[k]; return p && !p.deleted && !p.archived && !p.special && !p.pers && !p.san })
    const jet = (rid, p) => ({ rid, p, w: '', rmks: '', area: null, atime: null, opts: {} })
    const wave = (n, cs, to, ld, br) => ({ rid: `lb${di}w${n}`, label: 'WAVE ' + n, night: false, intimes: [], traffic: [], formations: [{ rid: `lb${di}f${n}`, cs, msn: 'BFM', to, ld, br, rl: '', aircraft: [jet(`lb${di}j${n}`, P[n])] }] })
    d.waves = [wave(1, 'VL', '10:00', '11:00', '08:30'), wave(2, 'RU', '14:00', '15:00', '12:30')]
    d.waves[0].intimes = extra.twins ? ['VL IN TIME 0700', 'VL IN TIME 0700'] : ['VL IN TIME 0700', 'RU IN TIME 1100']
    d.allhands = [{ rid: `lb${di}s`, prog: 'SODB', str: '07:00', end: '07:30', who: [] }, { rid: `lb${di}m`, prog: 'MASS BRIEF', str: '07:45', end: '08:15', who: [P[3]] }, ...(extra.allhands || [])]
    d.ground = [{ rid: `lb${di}g1`, prog: 'ACADEMICS', str: '09:00', end: '10:00', who: '', rmks: '' }, { rid: `lb${di}g2`, prog: 'STORES CHECK', str: '09:00', end: '09:30', who: '', rmks: '' }, ...(extra.ground || [])]
    d.notes = extra.twins ? ['BRING MAPS', 'BRING MAPS', 'RAIN LIKELY'] : ['BRING MAPS', 'GATE 2 CLOSED', 'RAIN LIKELY']
    window.afterSchedMutate()
  }, [di, extra]); await sleep(400)
}
export const dayAt = async (w, di, root = '#eWeek') => { await w.page.evaluate(([di, r]) => document.querySelector(`${r} .day[data-day="${di}"]`)?.scrollIntoView({ block: 'start', inline: 'start' }), [di, root]); await sleep(350) }
/* ---- plans ---- */
const menu = async (w, di, root) => { await dayAt(w, di, root); await press(w, w.page.locator(`${root} [data-planmenu="${di}"]:visible`)); await sleep(200) }
export const planName = async (w, di, root = '#eWeek') => (await w.page.locator(`${root} [data-planmenu="${di}"]:visible`).first().innerText()).replace(/\s+/g, ' ').trim()
/** "+ Alt Plan" */
export async function copyPlan(w, di, root = '#eWeek') { await menu(w, di, root); await press(w, w.page.locator('[data-plandup]:visible')); await sleep(400); return planName(w, di, root) }
/** the plans list, a plan pressed by its name ("Plan A"); the passing note it raised */
export async function pick(w, di, name, root = '#eWeek') {
  await menu(w, di, root); await press(w, w.page.locator('[data-plansel]:visible').filter({ hasText: name })); await sleep(300)
  const said = await W.shownToast(w.page); log('note', `${name}: ${said}`); return said
}
/* ---- signing and publishing ---- */
export async function sign(w, di, root = '#eWeek') {
  for (const k of ['cur', 'sked', 'plan', 'appr']) {
    const s = w.page.locator(`${root} select[data-sign="${k}"][data-signday="${di}"]`).first()
    const v = await s.evaluate(e => ([...e.options].find(o => o.value) || {}).value); await s.selectOption(v); await sleep(200)
  }
}
export async function publish(w, di, al = false) {
  await dayAt(w, di); await sign(w, di); await press(w, w.page.locator(`#eWeek [${al ? 'data-alpub' : 'data-beak'}="${di}"]:visible`)); await sleep(400)
  const asked = await answerAsks(w), said = await W.shownToast(w.page); log('note', `published ${di}: ${said} ${asked}`); await sleep(500); return said
}
export const amend = (w, di) => publish(w, di, true)
/* ---- an input's own buttons, under Personal Inputs (folded until its heading is pressed) or on its row under Unavailable: g Accept / -> Ground, u -> Unavail, x Reject ---- */
export async function acc(w, di, iid, dest, root = '#eWeek') {
  await dayAt(w, di, root)
  const b = () => w.page.locator(`${root} [data-acc="${dest}"][data-acck="${iid}"][data-accd="${di}"]:visible`).first()
  if (!(await b().count())) { const t = w.page.locator(`${root} [data-pitog="${di}"]:visible`).first(); if (await t.count()) await press(w, t); await sleep(250) }
  if (!(await b().count())) throw new Error(`no ${dest} button for ${iid} on day ${di}`)
  await press(w, b()); await sleep(350)
  const asked = await answerAsks(w), said = await W.shownToast(w.page); log('note', `${dest}: ${said} ${asked}`); return said
}
/* ---- a version looked at, then loaded: the day's plans button, the version, "Load onto working copy", its confirm where edits wait ---- */
export async function load(w, di, name = 'Original', root = '#eWeek') {
  await menu(w, di, root); await press(w, w.page.locator('.wavemenu [data-planpv]:visible').filter({ hasText: name }).first()); await sleep(400)
  const b = () => w.page.locator(`${root} .day[data-day="${di}"] .dprev-bar [data-restore]:visible`).last()
  await press(w, b()); await sleep(700); if (await b().count()) await press(w, b()); await sleep(400)
  const asked = await answerAsks(w), said = await W.shownToast(w.page); log('note', `loaded ${name}: ${said} ${asked}`); return said
}
/** words typed in a box of the Board, by its key (gr:<day>.<row>.str), then left */
export async function typeOn(w, di, key, text) {
  await dayAt(w, di); await press(w, w.page.locator(`#eWeek [data-sbday="${di}"]:visible`).first()); await w.page.locator('#sbDone').waitFor(); await sleep(400)
  const b = w.page.locator(`#schedBoard [data-bfld="${key}"]:visible`).first(); await b.scrollIntoViewIfNeeded(); await b.click(); await b.fill(text); await w.page.keyboard.press('Tab'); await sleep(400)
  await press(w, w.page.locator('#sbDone')); await sleep(400)
}
/* ---- what waits: "To go out", as a person reads it ---- */
export async function waiting(w, di, root = '#eWeek') {
  await dayAt(w, di, root)
  const chip = w.page.locator(`${root} .day[data-day="${di}"] .day-head .dpend:not(.dhist):visible`).first()
  const count = (await chip.count()) ? (await chip.innerText()).trim() : '0'
  if (count === '0') return { count, lines: [] }
  await press(w, chip); await w.page.locator('.chgwin:not([hidden])').waitFor(); await sleep(300)
  const lines = await w.page.evaluate(() => [...document.querySelectorAll('.chgwin:not([hidden]) .pl-item')].map(r => {
    const t = s => (r.querySelector(s)?.textContent || '').replace(/\s+/g, ' ').trim()
    return `${t('.pl-where')} · ${[...r.querySelectorAll('.pl-chg')].map(c => c.textContent.trim()).join(' ')} · ${t('.pl-who') || 'NO NAME'}`
  }))
  return { count, lines }
}
export const closeList = async w => { const x = w.page.locator('.chgwin:not([hidden]) .win-x:visible, .chgwin:not([hidden]) [data-winx]:visible').first(); if (await x.count()) await press(w, x) }
/** the Ground Programme and Common Programme rows, as drawn on the week */
export const rows = (w, di) => w.page.evaluate(di => { const d = window.DAYS[di]; return ['ground', 'allhands'].flatMap(k => d[k].map(r => `${k === 'ground' ? 'G' : 'C'} ${r.str || '--'} ${r.prog}${r.src ? ' *' : ''} [${[r.who, ...(r.more || [])].flat().filter(Boolean).map(i => window.PEOPLE[i]?.cs || i)}]${r.rmks ? ' "' + r.rmks + '"' : ''}`)) }, di)
export const shot = (w, name) => w.page.screenshot({ path: `${OUT}/${name}.png` })
/** one day ready for a case: laid, Plan B copied, back on Plan A, published from it (S is signed in) */
export async function ready(w, di, { extra, before, out = true } = {}) {
  await lay(w, di, extra); if (before) await before()
  await week(w); await copyPlan(w, di); await pick(w, di, 'Plan A'); if (out) await publish(w, di)
}
