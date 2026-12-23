// d-lib v1 (chat 219, re-walker D - desktop Chromium 1536x864, 29 Nov 26) - the re-walk of D2826's fix rounds 1-2.
// Brief: docs/superpowers/briefs/2026-11-29-msq-s2-d2826-rewalk-brief.md. COPIED from the first walk's working scripts
// (scripts/handpass/n218/a/a-lib.mjs - mk with a planted move, gapAt, pick, openAdd, typeCs, fullForm, findUsers,
// whereFound; a-multi.mjs's request/openRanger/openGive; walker C's whereIs), those files left untouched, pointed at
// the frozen build on port 4862. Nothing here writes the app's code; no toast is raised by this file: every note read
// is the app's own. The move ONLY is planted (the host's call 1) into the saved data before the first load.
import { mkdirSync, existsSync, writeFileSync, readFileSync, appendFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT = resolve(HERE, '../../../..')
const { chromium } = createRequire(resolve(ROOT, 'package.json'))('playwright')
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
const LAUNCH = existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}
export const URL_ = 'http://localhost:4862/'
export const BUNDLE = 'index-RtqFkKNb.js'
export const OUT = resolve(ROOT, 'docs/img/handpass/2026-11-29-msq-s2-d2826/rd'); mkdirSync(OUT, { recursive: true })
export const TMP = resolve(ROOT, '.tmp/n219-d'); mkdirSync(TMP, { recursive: true })
export const VERSION = 'd-lib v1 (29 Nov 26)'
const LOG = resolve(TMP, 'run-log.txt')
export function say(...a) { const s = a.join(' '); console.log(s); try { appendFileSync(LOG, s + '\n') } catch {} }
export const T = s => new Date(/[zZ]|[+-]\d\d:\d\d$/.test(s) ? s : s + '+08:00')
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export const J = JSON.stringify
export const N1 = (to = '150', cs = 'Bandit', on = '142') => `You are ${to}’s from today, so ${cs} was not added to ${on}.`
export const N2 = (to = '150', on = '142') => `You are ${to}’s from today, so no one was added to ${on}.`
export const MEM = (sq = '149', cs = 'Bandit') => cs ? `You are a member of ${sq} from today, so ${cs} was not added.` : `You are a member of ${sq} from today, so no one was added.`
export const NEWDAY = 'It is a new day, so Post in now shows today. Check it, then press Add person again.'
export const ROWN = cs => `${cs}’s row changed while it was open, so nothing was saved. Open it again.`
export const RECEIPT = cs => new RegExp('^' + cs + ' added to the roster')
say(VERSION)

/* the note's write log, installed before any page script runs; `n` counts writes, `at` is the page clock */
const NOTE_INIT = () => {
  window.__nl = []; let n = 0
  const rec = (t, why) => {
    const cs = getComputedStyle(t), r = t.getBoundingClientRect()
    window.__nl.push({ n: n++, why, at: new Date().toISOString(), text: (t.textContent || '').replace(/\s+/g, ' ').trim(), op: t.style.opacity, cop: cs.opacity, box: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] })
  }
  const watch = t => {
    if (t.__nlw) return; t.__nlw = 1; rec(t, 'made')
    new MutationObserver(ms => { for (const m of ms) rec(t, m.type === 'attributes' ? 'style' : 'words') }).observe(t, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['style'] })
  }
  const go = () => {
    const t0 = document.getElementById('toastEl'); if (t0) watch(t0)
    new MutationObserver(() => { const t = document.getElementById('toastEl'); if (t) watch(t) }).observe(document.documentElement, { childList: true, subtree: true })
  }
  if (document.documentElement) go(); else document.addEventListener('DOMContentLoaded', go)
}

let browser = null
export async function closeAll() { if (browser) await browser.close().catch(() => {}); browser = null }

export async function mk({ clock = '2026-07-15T23:40:00', state = undefined, move = null } = {}) {
  if (!browser) browser = await chromium.launch(LAUNCH)
  let st = state
  if (st && move) st = plant(st, move)
  const ctx = await browser.newContext({ timezoneId: 'Asia/Singapore', locale: 'en-GB', storageState: st, viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1 })
  await ctx.addInitScript(NOTE_INIT)
  if (clock) await ctx.clock.install({ time: T(clock) })
  const page = await ctx.newPage()
  const s = { ctx, page, P: 'd', errs: [] }
  page.on('pageerror', e => { const m = `PAGEERROR ${String(e).slice(0, 200)}`; say(m); s.errs.push(m) })
  page.on('console', m => { if (m.type() === 'error') { const t = `CONSOLE ${m.text().slice(0, 200)}`; say(t); s.errs.push(t) } })
  page.on('response', r => { if (r.status() >= 400) { const t = `HTTP${r.status()} ${r.url().slice(0, 120)}`; say(t); s.errs.push(t) } })
  page.on('dialog', d => { say(`DIALOG ${d.type()}: ${d.message()}`); (d.type() === 'beforeunload' ? d.accept() : d.dismiss()).catch(() => {}) })
  await page.goto(URL_)
  await page.waitForSelector('#luser', { timeout: 30000 })
  const js = await page.evaluate(() => [...document.scripts].map(x => x.src).find(x => /index-/.test(x)) || '')
  if (!js.includes(BUNDLE)) throw new Error('not the frozen bundle: ' + js)
  return s
}

/* the move, PLANTED into the saved data before the app first loads (host's call 1) */
function plant(stateFile, { pid, to, day = '2026-07-16', from = 'u142' }) {
  const st = JSON.parse(readFileSync(stateFile, 'utf8'))
  const o = st.origins.find(x => x.origin.startsWith('http://localhost:4862'))
  const ls = o.localStorage
  let toId = to
  if (!/^u/.test(String(to))) {
    for (const { name, value } of ls) { if (!name.startsWith('raptor:settings/unit:')) continue; try { const v = JSON.parse(value); if (String(v.num) === String(to)) toId = v.id } catch {} }
  }
  if (!/^u/.test(String(toId))) throw new Error('plant: no unit id for ' + to)
  const has = ls.some(({ name, value }) => { if (!name.startsWith('raptor:settings/home:')) return false; try { return JSON.parse(value).pid === pid } catch { return false } })
  const id = n => 'h' + (Date.now() + n).toString(36) + Math.random().toString(36).slice(2, 6)
  if (!has) { const a = id(0); ls.push({ name: 'raptor:settings/home:' + a, value: JSON.stringify({ id: a, pid, unit: from, from: '2026-01-01' }) }) }
  const bb = id(1); ls.push({ name: 'raptor:settings/home:' + bb, value: JSON.stringify({ id: bb, pid, unit: toId, from: day }) })
  const f = resolve(TMP, `state-moved-${pid}-${to}-${day}-${Math.random().toString(36).slice(2, 7)}.json`)
  writeFileSync(f, JSON.stringify(st))
  say('  PLANTED move (host call 1)', J({ pid, from, to: toId, day, hadHomeRow: has }))
  return f
}

export async function signIn(s, u, p) {
  const { page } = s
  await page.waitForSelector('#luser', { timeout: 20000 })
  await page.fill('#luser', u); await page.fill('#lpass', p)
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached', timeout: 30000 })
  await page.waitForTimeout(900)
}
export async function signOut(s) {
  const b = s.page.locator('#logout').filter({ visible: true }).first()
  if (await b.count()) await b.click()
  else await s.page.getByRole('button', { name: /sign out|log ?out/i }).filter({ visible: true }).first().click()
  await s.page.waitForSelector('#luser', { timeout: 20000 }); await s.page.waitForTimeout(700)
}
export const vis = (s, sel) => s.page.locator(sel).filter({ visible: true })
export async function hit(s, l, ms = 400) {
  l = typeof l === 'string' ? vis(s, l).first() : l
  await l.scrollIntoViewIfNeeded().catch(() => {})
  await l.click({ timeout: 8000 })
  await s.page.waitForTimeout(ms)
}
/* a press with its picture right after it (the moment after a press, the order's 7.10), then the settled picture */
export async function pressShot(s, l, name, settle = 600) {
  l = typeof l === 'string' ? vis(s, l).first() : l
  await l.scrollIntoViewIfNeeded().catch(() => {})
  const b = await l.boundingBox()
  await s.page.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
  const t0 = Date.now(); await s.page.mouse.down(); await s.page.mouse.up(); const t1 = Date.now()
  await s.page.screenshot({ path: `${OUT}/${name}-press-d.png` }); const t2 = Date.now()
  await s.page.waitForTimeout(settle)
  await s.page.screenshot({ path: `${OUT}/${name}-settled-d.png` })
  say(`  pressShot ${name}: up->picture ${t2 - t1} ms`)
  return { ms: t2 - t1, pics: [`${name}-press-d.png`, `${name}-settled-d.png`] }
}
export async function shot(s, name, clip = null) {
  const file = `${OUT}/${name}-d.png`
  if (clip) {
    const vp = s.page.viewportSize(); const x = Math.max(0, clip.x - 12), y = Math.max(0, clip.y - 12)
    const c = { x, y, width: Math.max(20, Math.min(vp.width, clip.x + clip.w + 12) - x), height: Math.max(20, Math.min(vp.height, clip.y + clip.h + 12) - y) }
    await s.page.screenshot({ path: file, clip: c })
  } else await s.page.screenshot({ path: file })
  return `${name}-d.png`
}
export const barSq = s => s.page.evaluate(() => {
  const shown = e => { if (!e) return false; const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 }
  const m = [...document.querySelectorAll('.topbar .mark, .drawer-sqn .mark, #sqnMenuBtn')].find(shown)
  const t = m ? m.textContent.replace(/\s+/g, ' ').trim() : ''
  return (t.match(/\d{3}/) || [null])[0]
})
export const badge = s => s.page.evaluate(() => document.querySelector('#roleBadge')?.textContent.replace(/\s+/g, ' ').trim() ?? null)
export const curPage = s => s.page.evaluate(() => window.CURPAGE ?? null)
export const navTabs = s => s.page.evaluate(() => [...document.querySelectorAll('#topnav a[data-page]')].filter(a => a.getBoundingClientRect().width > 0).map(a => a.dataset.page))
/* the note as DRAWN now: words, opacity, box inside the screen */
export const noteNow = s => s.page.evaluate(() => {
  const t = document.getElementById('toastEl'); if (!t) return { shown: false, text: '' }
  const c = getComputedStyle(t), r = t.getBoundingClientRect()
  const shown = c.display !== 'none' && c.visibility !== 'hidden' && parseFloat(c.opacity) > 0.05 && r.width > 1
  return { shown, text: shown ? t.textContent.replace(/\s+/g, ' ').trim() : '', op: c.opacity, box: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }, inside: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight }
})
export const noteLog = s => s.page.evaluate(() => window.__nl || [])
export const saidAny = log => log.filter(e => (e.why === 'words' || e.why === 'made') && e.text).map(e => e.at.slice(11, 23) + ' ' + e.text)
export const saidTexts = log => log.filter(e => (e.why === 'words' || e.why === 'made') && e.text).map(e => e.text)
export async function go(s, name) { await hit(s, vis(s, `#topnav a[data-page="${name}"]`).first(), 900) }
export async function adminCat(s, label) {
  if (await curPage(s) !== 'admin') { await go(s, 'admin'); await s.page.waitForTimeout(600) }
  if (await vis(s, '.adm-back').count()) await hit(s, '.adm-back', 500)
  await hit(s, vis(s, '#page-admin button.adm-cat').filter({ hasText: new RegExp('^' + label) }).first(), 800)
}
export async function pick(s, num) {
  await hit(s, '#sqnMenuBtn', 500)
  const row = vis(s, '#sqnMenu .sqm-row').filter({ has: s.page.locator('.sqm-num', { hasText: new RegExp('^' + num + '$') }) }).first()
  await hit(s, row, 1000)
}
export const formNow = s => s.page.evaluate(() => {
  const f = document.querySelector('#accAddBlock')
  const v = id => document.querySelector(id)?.value ?? null
  const op = document.querySelector('#accAddOpen'); const ob = op?.getBoundingClientRect()
  return { open: !!(f && f.getBoundingClientRect().height > 0), cs: v('#accAddCs'), ini: v('#accAddIni'), seat: v('#accAddSeat'), cat: v('#accAddCat'), signin: v('#accAddName'), postIn: document.querySelector('#accAddPostIn')?.getAttribute('data-value') || '', postInText: document.querySelector('#accAddPostIn .datebox-txt')?.textContent?.trim() || document.querySelector('#accAddPostIn')?.textContent?.replace(/\s+/g, ' ').trim() || '', opener: !!(ob && ob.height > 0) }
})
export async function openAdd(s) {
  await hit(s, '#accAddOpen', 700)
  const f = await formNow(s); if (!f.open) throw new Error('the add form did not open')
  return f
}
export async function typeCs(s, cs) {
  const l = vis(s, '#accAddCs').first(); await l.scrollIntoViewIfNeeded(); await l.click()
  await s.page.keyboard.type(cs); await s.page.waitForTimeout(200)
}
export async function setSeatCat(s, seat = 'FCP', cat = 'C') {
  await s.page.selectOption('#accAddSeat', seat)
  await s.page.selectOption('#accAddCat', cat).catch(async () => { const v = await s.page.evaluate(() => [...document.querySelector('#accAddCat').options].map(o => o.value).find(v => v)); if (v) await s.page.selectOption('#accAddCat', v) })
  await s.page.waitForTimeout(200)
}
export async function fullForm(s, cs = 'Bandit') {
  await typeCs(s, cs)
  const ini = vis(s, '#accAddIni').first(); if (await ini.count()) { await ini.fill('BD') }
  await setSeatCat(s, 'FCP', 'C')
}
export async function pickDay(s, iso) {
  await hit(s, '#accAddPostIn', 600)
  await s.page.locator(`[data-testid="dcal-day-${iso}"]`).first().click()
  await s.page.waitForTimeout(500)
}
/* the clock */
export const clockNow = s => s.page.evaluate(() => new Date().toString().slice(0, 24) + ' +' + (Date.now() % 1000) + 'ms')
export async function ffTo(s, iso) { const now = await s.page.evaluate(() => Date.now()); const j = T(iso).getTime() - now; if (j > 0) await s.page.clock.fastForward(j) }
export async function gapAt(s, iso = '2026-07-16T00:00:00.300') {
  await ffTo(s, '2026-07-15T23:59:58')
  await s.page.clock.pauseAt(T(iso))
  say('  gap: paused at', await s.page.evaluate(() => new Date().toISOString()))
}
/* the clock left to RUN in real time until the page clock reads `iso` */
export async function waitClock(s, iso, max = 40000) {
  const t0 = Date.now(); while (Date.now() - t0 < max) { if (await s.page.evaluate(x => Date.now() >= x, T(iso).getTime())) return true; await sleep(100) } return false
}
/* search Users for a callsign; returns the names in view */
export async function findUsers(s, q) {
  const f = vis(s, '#accFind').first(); await f.fill(q); await s.page.waitForTimeout(500)
  const r = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.querySelector('.acc-name')?.textContent.replace(/\s+/g, ' ').trim()))
  const nm = await vis(s, '#accNoMatch').count()
  await f.fill(''); await s.page.waitForTimeout(300)
  return { rows: r, noMatch: nm > 0 }
}
export async function qualsHas(s, cs) {
  await go(s, 'quals'); await s.page.waitForTimeout(900)
  return s.page.evaluate(cs => [...document.querySelectorAll('#page-quals *')].some(e => e.children.length === 0 && e.textContent.trim() === cs && e.getBoundingClientRect().width > 0), cs)
}
/* where a callsign stands on the Users lists and Quals of the squadrons named (picked through the top bar's picker) */
export async function whereFound(s, cs, nums = ['142', '150']) {
  const out = {}
  for (const n of nums) {
    if (await barSq(s) !== n) await pick(s, n)
    const b = await barSq(s)
    if (b !== n) { out[n] = 'not reached (bar ' + b + ')'; continue }
    await adminCat(s, 'Users')
    const f = await findUsers(s, cs)
    const users = f.rows.filter(r => r && r.split(' ')[0].toLowerCase() === cs.toLowerCase()).length
    const quals = await qualsHas(s, cs)
    out[n] = { users, quals }
  }
  return out
}
/* where a callsign stands in the saved data: each Leave War profile (its squadron and post-in) - walker C's read */
export const whereIs = (s, cs) => s.page.evaluate(cs => {
  const out = []
  for (const k of Object.keys(localStorage)) {
    const m = /^raptor:leavewar\/([^@]+)@profile:(.+)$/.exec(k); if (!m) continue
    try { const v = JSON.parse(localStorage.getItem(k)); if (v?.post?.callsign === cs) out.push({ unit: m[1], pid: m[2], from: v.post.from }) } catch {}
  }
  return out
}, cs)
/* a stranger's Request access to 142 from the sign-in card (a-multi.mjs) */
export async function request(s, user, cs) {
  const { page } = s
  await page.fill('#luser', user); await page.fill('#lpass', 'x'); await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#accForm', { timeout: 15000 })
  await page.selectOption('#accSqn', 'u142')
  await page.fill('#accCs', cs); await page.fill('#accIni', cs.slice(0, 2).toUpperCase())
  await page.selectOption('#accSeat', 'FCP')
  const c = await page.evaluate(() => [...document.querySelector('#accCat').options].map(o => o.value).filter(Boolean)); await page.selectOption('#accCat', c[0])
  await page.click('#accSend'); await page.waitForTimeout(1200)
  const sent = (await page.locator('body').innerText()).replace(/\s+/g, ' ')
  await page.getByRole('button', { name: /sign out/i }).first().click()
  await page.waitForSelector('#luser', { timeout: 15000 }); await page.waitForTimeout(600)
  return /Waiting for an admin/i.test(sent)
}
const rowSelects = s => s.page.evaluate(() => {
  const ed = document.querySelector('#accEdSave')?.closest('.acc-row, .acc-ed, [data-person]') || document.querySelector('#accEdSave')?.parentElement?.parentElement
  return [...(ed?.querySelectorAll('select') || [])].map(x => ({ id: x.id, val: x.value, opts: [...x.options].map(o => o.value) }))
})
export async function openRanger(s) {
  const r = s.page.locator('[data-person="bane"] .acc-tap').first(); await r.scrollIntoViewIfNeeded(); await r.click()
  await s.page.waitForSelector('#accEdSave', { timeout: 8000 }); await s.page.waitForTimeout(300)
  const sel = await rowSelects(s)
  const role = sel.find(x => x.opts.some(v => /admin/i.test(v)))
  if (!role) throw new Error('no role box in Ranger\'s row: ' + J(sel))
  const to = role.opts.find(v => v !== role.val && /admin/i.test(v)) || role.opts.find(v => v !== role.val)
  await s.page.selectOption('#' + role.id, to)
  return { role: role.id, from: role.val, to }
}
export async function openGive(s, cs) {
  const b = s.page.locator('.acc-row.req').filter({ hasText: cs }).locator('[data-approve]').first()
  await b.scrollIntoViewIfNeeded(); await b.click()
  await s.page.waitForSelector('#apvGo', { timeout: 8000 }); await s.page.waitForTimeout(300)
  const c = await s.page.evaluate(() => { const x = document.querySelector('#apvCat'); return x ? { val: x.value, opts: [...x.options].map(o => o.value).filter(Boolean) } : null })
  if (!c) throw new Error('no CAT box in Give access')
  const to = c.opts.find(v => v !== c.val)
  await s.page.selectOption('#apvCat', to)
  return { from: c.val, to }
}
export const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
export const want = k => !ONLY.length || ONLY.some(o => k === o || k.startsWith(o))
/* one scenario run: a fresh world; fn returns { ok: true|false|null|'NE', saw, pics } (null = RECORD) */
export async function scen(id, { move = null, user = ['ad', 'a'], clock, state } = {}, fn) {
  if (!want(id)) return
  say(`\n=== ${id} ===`)
  const s = await mk({ state, move, clock })
  s.id = id
  try {
    if (user) await signIn(s, user[0], user[1])
    const r = await fn(s)
    const v = r.ok === null ? 'RECORD' : r.ok === 'NE' ? 'NOT EXERCISED' : r.ok ? 'PASS' : 'FAIL'
    row(id, v, r.saw + (s.errs.length ? ' | ERRS ' + J(s.errs) : ' | errs none'), r.pics || [])
  } catch (e) {
    row(id, 'NOT EXERCISED', 'script stopped: ' + String(e).split('\n')[0].slice(0, 300) + ' | ERRS ' + J(s.errs))
    await s.page.screenshot({ path: `${TMP}/${id}-error.png` }).catch(() => {})
  } finally { await s.ctx.close().catch(() => {}) }
}
const ROWS = []
export function row(id, verdict, saw, pics = []) {
  const r = { id, verdict, saw: String(saw).replace(/\s+/g, ' ').slice(0, 1600), pics: [].concat(pics).filter(Boolean) }
  ROWS.push(r); say(`ROW ${verdict} | ${id} | ${r.saw} | ${r.pics.join(', ')}`)
  appendFileSync(resolve(TMP, 'rows.jsonl'), JSON.stringify(r) + '\n')
}

/* THE WORLD, made once by Saber's presses (a-lib's world): 150 made (first admin Kestrel), Hunter -> 149: Plan */
const WORLD = resolve(TMP, 'state-world.json')
export async function world() {
  if (existsSync(WORLD) && !process.env.FRESH) return WORLD
  const s = await mk({ clock: '2026-07-15T21:00:00' })
  const { page } = s
  await signIn(s, 'ad', 'a')
  await adminCat(s, 'Squadrons')
  await hit(s, '#sqNew', 500)
  await page.fill('#sqNewNum', '150'); await page.selectOption('#sqNewPlace', 'p1').catch(() => {})
  await page.selectOption('#sqNewAdmin', { label: 'Kestrel · 149' })
  await hit(s, '#sqNewSave', 1200)
  say('world: 150 made', (await page.locator('#sqList').first().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 160))
  await adminCat(s, 'Users')
  const r = page.locator('[data-person="prowler"] .acc-tap').first(); await r.scrollIntoViewIfNeeded(); await r.click()
  await page.waitForSelector('[data-testid="acc-sq"]', { timeout: 8000 }); await page.waitForTimeout(300)
  const b = page.locator('[data-testid="acc-sq"] [aria-label="Access to 149"] button[data-line="plan"]')
  if ((await b.getAttribute('aria-pressed')) !== 'true') await b.click()
  await page.locator('#accEdSave').click(); await page.waitForTimeout(900)
  say('world: Hunter row:', (await page.locator('[data-person="prowler"]').first().innerText()).replace(/\s+/g, ' ').slice(0, 160))
  await go(s, 'viewsched'); await page.waitForTimeout(800)
  writeFileSync(WORLD, JSON.stringify(await s.ctx.storageState()))
  say('world errs', J(s.errs))
  await s.ctx.close()
  return WORLD
}
