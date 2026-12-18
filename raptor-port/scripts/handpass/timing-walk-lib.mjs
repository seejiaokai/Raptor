/* The ?timing readout's walk (chat 164, 24 Nov 26 — evidence sheet docs/handpass/2026-11-24-timing-readout.md).
   A small server of the BUILT app (compressed, an ETag and "check again each time" as Vercel answers static files, so
   the readout's kept-files and downloaded rows meet real answers), real browsers, and the readers of the window.
   Settings from the first line (docs/walk-scripts.md §1): TW_DIST the build folder, TW_OUT the picture folder. */
import { finishWalk } from './walk-late.mjs'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const HERE = path.dirname(fileURLToPath(import.meta.url))
export const ROOT = path.resolve(HERE, '../..')
process.env.TW_DIST ||= path.join(ROOT, 'dist')
export const DIST = process.env.TW_DIST
const DEFAULT = 'D:/raptor-work/475/walks/2026-12-18-timing-readout'
export let OUT

// A caller names a NEW directory. Default runs and filtered re-runs never share a directory.
function outputDir() {
  const target = path.resolve(process.env.TW_OUT || DEFAULT)
  const inside = (dir, root) => {
    const rel = path.relative(root, dir)
    return !rel || (!path.isAbsolute(rel) && !rel.startsWith('..'))
  }
  // Check the existing parent too, so a junction cannot route pictures into a checkout.
  let parent = target
  while (!fs.existsSync(parent)) {
    need(path.dirname(parent) !== parent, 'No drive for ' + target)
    parent = path.dirname(parent)
  }
  const real = path.resolve(fs.realpathSync.native(parent), path.relative(parent, target))
  for (const dir of [target, real]) {
    need(!inside(dir, path.dirname(ROOT)) && !/2026-11|[\\/]202611/i.test(dir), 'Unsafe TW_OUT ' + dir)
    need(/^D:[\\/]raptor-work[\\/][^\\/]+[\\/]walks[\\/].+/i.test(dir), 'Use D:/raptor-work/<chat>/walks/<job>/<new run>')
  }
  if (process.env.TW_OUT) {
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.mkdirSync(target)
    return target
  }
  fs.mkdirSync(target, { recursive: true })
  return fs.mkdtempSync(path.join(target, 'run-'))
}

const req = createRequire(path.join(ROOT, 'package.json'))
export const { chromium, webkit } = req('playwright')

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon' }
const gz = new Map()
/** Serve `dist` on a free port: every answer compressed, with an ETag; a repeat ask with that ETag gets "unchanged". */
export function serve(dist = DIST) {
  dist = path.resolve(dist)
  const hits = []
  const server = http.createServer((q, s) => {
    let p = decodeURIComponent(q.url.split('?')[0])
    if (p === '/' || !path.extname(p)) p = '/index.html'
    const f = path.join(dist, p)
    if (!f.startsWith(dist + path.sep) || !fs.existsSync(f)) { hits.push({ p, st: 404 }); s.writeHead(404); s.end(); return }
    let body = gz.get(f)
    if (!body) { body = zlib.gzipSync(fs.readFileSync(f)); gz.set(f, body) }
    const etag = '"' + crypto.createHash('md5').update(body).digest('hex').slice(0, 16) + '"'
    if (q.headers['if-none-match'] === etag) { hits.push({ p, st: 304 }); s.writeHead(304, { etag }); s.end(); return }
    hits.push({ p, st: 200, n: body.length })
    s.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'content-encoding': 'gzip', 'cache-control': 'public, max-age=0, must-revalidate', etag })
    s.end(body)
  })
  return new Promise((r, reject) => server.on('error', reject).listen(0, '127.0.0.1', () => r({ base: 'http://localhost:' + server.address().port, hits, close: () => new Promise(c => server.close(c)) })))
}

export const DESK = { viewport: { width: 1366, height: 768 } }
export const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }

export const NAMES = { viewsched: 'View-only Sched', editsched: 'Edit Schedule', inputs: 'Inputs', quals: 'Quals', logic: 'Logic', leavewar: 'Leave War', tracker: 'Tracker', help: 'Help', admin: 'Admin' }
export const WIN = '#timingRoot .timingwin'
export const PILL = '#timingRoot .timing-pill'
export const X = WIN + ' .win-x'
export const COPY = WIN + ' .win-tools button'
export const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
export function need(ok, why) { if (!ok) throw Error(why) }

// A fresh, single-use clock. The menu opener is not the destination press. Recheck at the final frame.
export const PRESS = `(() => {
  const clock = window.__tw = { gen: 0, read: ${readTiming.toString()} }
  const capture = e => {
    if (clock.want && clock.press == null && e.isTrusted) clock.press = e.timeStamp
  }
  addEventListener('click', capture, true)
  addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') capture(e) }, true)
  clock.arm = p => {
    const gen = ++clock.gen
    clock.want = p
    clock.press = clock.done = null
    const ready = () => {
      const s = document.getElementById('page-' + p)
      return s?.classList.contains('on') && s.getClientRects().length &&
        !s.hasAttribute('aria-busy') && !s.querySelector('[data-testid="page-load-fail"]') &&
        !document.querySelector('.pgclaw:not(.gone)') &&
        (p !== 'viewsched' || s.querySelector('#vWeek .day')) &&
        (p !== 'editsched' || s.querySelector('#eWeek .day')) &&
        (p !== 'tracker' || s.querySelector('#board *, [data-testid="trk-nocourse"]'))
    }
    function tick() {
      if (gen !== clock.gen) return
      if (clock.press == null || !ready()) return requestAnimationFrame(tick)
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (gen !== clock.gen) return
        if (!ready()) return requestAnimationFrame(tick)
        clock.end = performance.now()
        clock.done = Math.round(clock.end - clock.press)
      }))
    }
    requestAnimationFrame(tick)
  }
})()`

// Each driver declares its whole inventory before opening any browser. Even a stopped run
// has a result for each requested step. Measurement-only steps must opt into RECORD.
const steps = new Map()
export function step(id, checks, run, record = false) {
  need(!steps.has(id), 'Duplicate step ' + id)
  steps.set(id, { id, checks: checks.split(' '), run, record })
}

export function verdict({ id, checks, record }, evidence, errors) {
  const missing = checks.filter(k => !Object.hasOwn(evidence, k))
  if (!checks.length || missing.length || checks.some(k => !k) || new Set(checks).size !== checks.length)
    errors.push('Checks not run or invalid declaration: ' + missing.join(', '))
  const values = Object.values(evidence)
  if (!values.length || values.some(e => typeof e.ok !== 'boolean' || typeof e.note !== 'string' ||
      !e.note.trim() || /^(?:[-–—]|\[\s*\])$/.test(e.note.trim()))) errors.push('Missing observation')
  const v = errors.length ? 'INCOMPLETE' : values.some(e => !e.ok) ? 'FAIL' : record ? 'RECORD' : 'PASS'
  return { id, v, evidence, errors }
}

export function summary(results) {
  const counts = { PASS: 0, FAIL: 0, INCOMPLETE: 0, RECORD: 0 }
  for (const r of results) counts[r.v]++
  const code = !results.length || counts.FAIL || counts.INCOMPLETE ? 1 : 0
  console.log(Object.entries(counts).map(([k, n]) => k + ' ' + n).join(' / ') + ' · exit ' + code)
  return code
}

let active
export function judge(key, ok, note) {
  need(active.checks.includes(key) && !Object.hasOwn(active.evidence, key), 'Undeclared or repeated check ' + key)
  active.evidence[key] = { ok, note }
}
export function browserError(message) { active?.errors.push(message) }

export async function runStep(spec, srv, dir) {
  const evidence = Object.create(null), errors = []
  active = { ...spec, evidence, errors, contexts: new Set(), browsers: new Set(), dir, shot: 0 }
  try {
    need(spec.run && srv, 'Step not run')
    await spec.run({ srv, base: srv.base, dir })
  } catch (e) { errors.push(String(e).slice(0, 650)) }
  finally {
    for (const resource of [...active.contexts, ...active.browsers]) {
      try { await resource.close() } catch (e) { errors.push(String(e)) }
    }
    active = null
  }
  return verdict(spec, evidence, errors)
}

export function scenario(id, checks, size, fn, { engine = 'chromium', launch, cpu, record } = {}) {
  step(id, checks, async args => {
    const browser = await browserOf(engine, launch)
    await fn({ ...args, ...await fresh(browser, size, { cpu }) })
  }, record)
}

export async function walk(name, inventory, excluded = []) {
  const only = process.env.ONLY?.split(',').map(s => s.trim()).filter(s => !excluded.includes(s))
  const expected = inventory.split(' ')
  const selected = only ? [...new Set(only.flatMap(k => {
    if (k === 'W1' && expected.includes('W1d')) return ['W1', 'W1d']
    const match = expected.includes(k) ? [k] : expected.filter(id => k && id.startsWith(k + '-'))
    return match.length ? match : [k]
  }))] : expected
  const results = []
  if (!selected.length) return finishWalk(summary(results))
  let srv
  try {
    console.log('Timing walk 2026-12-18 · ' + name)
    OUT = outputDir()
    console.log('Output ' + OUT)
    srv = await serve()
    for (const id of selected) {
      const spec = steps.get(id)
      if (!spec || !expected.includes(id)) continue
      const dir = path.join(OUT, id)
      fs.mkdirSync(dir)
      results.push(await runStep(spec, srv, dir))
    }
  } catch (e) {
    results.push({ id: 'setup', v: 'INCOMPLETE', errors: [String(e)] })
  } finally {
    try { await srv?.close() } catch (e) { results.push({ id: 'server', v: 'INCOMPLETE', errors: [String(e)] }) }
  }
  for (const id of new Set([...selected, ...[...steps.keys()].filter(k => !expected.includes(k))])) {
    if (!results.some(r => r.id === id)) results.push({ id, v: 'INCOMPLETE', errors: ['Unknown or unrun step'] })
  }
  if (OUT) {
    try { fs.writeFileSync(path.join(OUT, name + '.json'), JSON.stringify(results, null, 2), { flag: 'wx' }) }
    catch (e) { results.push({ id: 'report', v: 'INCOMPLETE', errors: [String(e)] }) }
  }
  for (const r of results) {
    console.log(r.v, r.id, r.errors.join(' | '))
    for (const [key, e] of Object.entries(r.evidence || {})) console.log(' ', key, e.ok, e.note)
  }
  await finishWalk(summary(results))
}

export async function browserOf(kind = 'chromium', opts = {}) {
  const b = await (kind === 'webkit' ? webkit : chromium).launch({ headless: true, ...opts })
  active?.browsers.add(b)
  return b
}

const touch = new WeakSet()
export async function fresh(browser, size = DESK, { cpu = 1 } = {}) {
  const ctx = await browser.newContext({ ...size })
  active?.contexts.add(ctx)
  const errors = active?.errors || []
  ctx.on('page', page => {
    if (size.hasTouch) touch.add(page)
    page.on('crash', () => errors.push('Browser page crashed'))
    const refused = text => [...(expectedRefusals.get(page) || [])].some(url =>
      ['Failed to fetch dynamically imported module: ', 'TypeError: Failed to fetch dynamically imported module: ']
        .some(prefix => text.split('\n')[0] === prefix + url))
    page.on('pageerror', e => { if (!refused(e.message)) errors.push(String(e)) })
    page.on('console', m => {
      if (m.type() !== 'error') return
      const url = m.location().url
      if (refused(m.text())) return
      if (expectedRefusals.get(page)?.has(url) && /Failed to load resource.*ERR_FAILED/.test(m.text())) return
      errors.push('console: ' + m.text())
    })
    page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()) })
    page.on('requestfailed', r => {
      if (!expectedRefusals.get(page)?.has(r.url()) || r.failure()?.errorText !== 'net::ERR_FAILED')
        errors.push(r.url() + ' ' + r.failure()?.errorText)
    })
  })
  await ctx.addInitScript(PRESS)
  const page = await ctx.newPage()
  let cdp = null
  if (browser.browserType().name() === 'chromium') {
    cdp = await ctx.newCDPSession(page)
    if (cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu })
  }
  return { ctx, page, errors, cdp }
}
const expectedRefusals = new WeakMap()
export async function refuseLeaveWar(page) {
  const urls = new Set()
  expectedRefusals.set(page, urls)
  let count = 0
  const pattern = /LeaveWarPage-[^/]*\.js/
  const abort = async route => {
    urls.add(route.request().url())
    count++
    await route.abort('failed')
  }
  await page.route(pattern, abort)
  return { count: () => count, allow: async () => { await page.unroute(pattern, abort); urls.clear() } }
}

export async function pic(page, dir, name, clip) {
  const f = path.join(dir, String(++active.shot).padStart(2, '0') + '-' + name + '.png')
  await page.screenshot({ path: f, ...(clip ? { clip } : {}) })
  return f
}
export async function press(page, target, opts) {
  const el = typeof target === 'string' ? page.locator(target) : target
  if (!touch.has(page)) return el.click(opts)
  await el.tap(opts)
  if (active?.dir) await pic(page, active.dir, 'tap')
}
export async function shown(page, sel) {
  const el = page.locator(sel)
  await el.waitFor({ state: 'visible' })
  return el
}
export const gone = (page, sel) => page.locator(sel).waitFor({ state: 'hidden' })
export const frames = page => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))))
export async function hit(page, sel) {
  return (await shown(page, sel)).evaluate(e => {
    const r = e.getBoundingClientRect()
    const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
    return !!at && e.contains(at)
  })
}
export async function tabTo(page, sel, reverse = false) {
  await shown(page, sel)
  for (let n = 1; n <= 300; n++) {
    await page.keyboard.press(reverse ? 'Shift+Tab' : 'Tab')
    if (await page.locator(sel + ':focus').count()) return n
  }
  throw Error('Keyboard never reached ' + sel)
}

export async function signIn(page, who = 'ad', lands = 'viewsched') {
  await page.fill('#luser', who)
  await page.fill('#lpass', who === 'ad' ? 'a' : who)
  await armOutside(page, lands)
  await press(page, '#loginForm button[type=submit]')
}
export async function replaced(page, control) {
  await page.evaluate(() => { window.__oldTimingDocument = true })
  await Promise.all([
    page.waitForEvent('framenavigated', frame => frame === page.mainFrame()),
    press(page, control),
  ])
  await shown(page, '#loginForm #luser')
  need(await page.evaluate(() => !window.__oldTimingDocument), 'Still on the old document')
  await shown(page, WIN + ', ' + PILL)
}
export const armOutside = (page, p) => page.evaluate(p => window.__tw.arm(p), p)
export async function outsideTime(page, p, ms = 120000) {
  need(await page.evaluate(p => window.__tw.want === p, p), 'No new clock armed for ' + p)
  await page.waitForFunction(p => window.__tw.want === p && window.__tw.done != null, p, { timeout: ms })
  const t = await page.evaluate(() => {
    window.__tw.want = null
    return window.__tw.done
  })
  need(Number.isFinite(t) && t > 0, 'No time for ' + p)
  return t
}
export async function openBy(page, p, door = touch.has(page) ? 'drawer' : 'top') {
  const drawer = door === 'drawer'
  const link = (drawer ? '#drawer.open #drawerNav' : '#topnav') + ' a[data-page="' + p + '"]'
  if (drawer) await press(page, '#burger')
  if (door === 'key') await tabTo(page, link)
  await armOutside(page, p)
  if (door === 'key') await page.keyboard.press('Enter')
  else await press(page, link)
  if (drawer) await gone(page, '#drawer.open')
}
export async function visit(page, p, door) {
  await openBy(page, p, door)
  return outsideTime(page, p)
}
export async function start(page, base, who = 'ad', query = '?timing') {
  await page.goto(base + '/' + query)
  await signIn(page, who)
  const ms = await outsideTime(page, 'viewsched')
  if (query.includes('timing')) await shown(page, touch.has(page) ? PILL : WIN)
  return ms
}

// The same reading is available synchronously in trusted event handlers, before the app responds.
function readTiming() {
  const root = document.getElementById('timingRoot')
  const visible = el => el && el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0 &&
    el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !el.closest('[hidden]') ? el : null
  const win = visible(root?.querySelector('.timingwin'))
  const pill = visible(root?.querySelector('.timing-pill'))
  const rows = win ? [...win.querySelectorAll('.tm-r')].map(r => {
    const sp = r.querySelector('span'), i = sp?.querySelector('i'), b = r.querySelector('b')
    if (![r, sp, b].every(visible) || (i && !visible(i))) throw Error('Timing row or reading hidden')
    const label = [...sp.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim()
    const tag = i ? i.innerText.trim() : '', value = b.innerText.trim()
    if (!label || !value || (i && !tag)) throw Error('Incomplete Timing row')
    return { label, tag, value }
  }) : []
  const box = el => { if (!el) return null; const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) } }
  return { root: !!root, open: !!win, pill: pill ? pill.textContent : null, rows, win: box(win), pillBox: box(pill), empty: win ? [...win.querySelectorAll('.tm-empty')].map(e => e.textContent) : [] }
}
export const readout = page => page.evaluate(readTiming)
export const duration = /^(?:under 0\.1|0\.[1-9]|[1-9]\d*\.\d) s$/
export const sizeText = /^(?:[1-9]\d{0,2}|1000) KB$|^[1-9]\d*\.\d MB$/
export function fileSize(bytes) {
  const kb = bytes / 1024
  return kb >= 1000 ? (kb / 1024).toFixed(1) + ' MB' : Math.round(kb) + ' KB'
}
export const timeText = t => t < 50 ? 'under 0.1 s' : (t / 1000).toFixed(1) + ' s'
// Adjacent frame callbacks can straddle a rounding boundary. Test the actual display buckets.
export function matchesTime(value, ms, margin = 10) {
  return Number.isFinite(ms) && ms > 0 && [ms - margin, ms, ms + margin].some(t => value === timeText(t))
}

// Boot requests the Timing bundle immediately. The first screen dismisses the loading claw.
export function watchStartup(page) {
  return page.addInitScript(() => {
    const observer = new MutationObserver(() => {
      if (document.querySelector('#bootclaw.gone') && document.querySelector('#luser')) {
        window.__firstScreen = performance.now()
        observer.disconnect()
      }
    })
    observer.observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] })
  })
}
export async function startupTimes(page, report, unavailable) {
  const outside = await page.evaluate(() => [
    performance.getEntriesByType('navigation')[0]?.responseStart || null,
    performance.getEntriesByType('resource').find(e => e.name.includes('/timingwindow-'))?.startTime,
    window.__firstScreen,
  ])
  const skipSite = outside[0] === null && !!unavailable
  need(outside.every((t, i) => (i === 0 && skipSite) || (Number.isFinite(t) && t > (outside[i - 1] || 0))),
    'Missing startup observations ' + outside)
  const start = START.slice(0, 3).map(k => row(report, k).value)
  // Adjacent marks can round to the same tenth, but never to a lower one.
  let previous = -1
  const ok = start.every((s, i) => {
    if (i === 0 && skipSite) return s === unavailable
    const value = s === 'under 0.1 s' ? s : s.startsWith('at ') && !s.includes('under') ? s.slice(3) : ''
    const bucket = value === 'under 0.1 s' ? 0 : parseFloat(value)
    if (!(bucket >= previous && matchesTime(value, outside[i], i === 0 ? 0 : 10))) return false
    previous = bucket
    return true
  })
  return { ok, note: start.join(', ') + ', outside ' + outside.join(', ') }
}
const START = ['Site answered', 'App loaded', 'Sign-in shown', 'Sign in pressed → week shown']
const END = ['Brief freezes', 'Longest freeze', 'App files used', 'Kept from an earlier visit', 'Processor · memory', 'Screen · browser']
export function row(r, label) {
  const found = r.rows.find(x => x.label === label)
  need(r.open && found?.value.trim() && !/^[-–—]$/.test(found.value.trim()), 'Missing row ' + label)
  return found
}
export function pageRows(r) {
  need(r.open && r.rows.length >= START.length + END.length, 'Timing folded or rows missing')
  for (const [i, label] of [...START, ...END].entries()) {
    need(!row(r, label).tag, 'Unexpected tag at ' + label)
    need(r.rows[i < START.length ? i : r.rows.length - 10 + i].label === label, 'Unexpected row order at ' + label)
  }
  const rows = r.rows.slice(START.length, -END.length)
  need(rows.length || r.empty.includes('No page opened yet'), 'No page rows or empty-state message')
  for (const x of rows) {
    const prefix = 'first time · downloaded '
    const download = ['Leave War', 'Tracker'].includes(x.label) && x.tag.startsWith(prefix) && sizeText.test(x.tag.slice(prefix.length))
    need(Object.values(NAMES).includes(x.label) && (x.tag === 'first time' || x.tag === 'opened before' || download) &&
      duration.test(x.value), 'Incomplete page row ' + JSON.stringify(x))
  }
  return rows
}
export async function until(read, what, ms = 30000) {
  const end = Date.now() + ms
  do {
    const result = await read()
    if (result) return result
    await sleep(50)
  } while (Date.now() < end)
  throw Error('Timed out waiting for ' + what)
}
// At 30 the count stands still. Require a new top and the prior rows shifted by one.
export async function waitRows(page, before, ms = 30000, label) {
  const previous = Array.isArray(before) ? before : null
  const n = previous ? previous.length : before
  need(Number.isInteger(n) && n >= 0 && (n < 30 || previous), 'Need the earlier rows at the cap')
  return until(async () => {
    const r = await readout(page)
    if (!r.open) return
    const now = pageRows(r)
    if (!now.length || (label && now[0].label !== label)) return
    if (n < 30) {
      if (now.length <= n) return
      if (previous && n && JSON.stringify(now.slice(-n)) !== JSON.stringify(previous)) return
      return r
    }
    if (now.length === 30 && JSON.stringify(now) !== JSON.stringify(previous) &&
        JSON.stringify(now.slice(1)) === JSON.stringify(previous.slice(0, 29))) return r
  }, 'a fresh ' + (label || 'page') + ' row after ' + n, ms)
}
export async function navigate(page, p, door) {
  const before = pageRows(await readout(page))
  const ms = await visit(page, p, door)
  const rows = pageRows(await waitRows(page, before, 30000, NAMES[p]))
  need(rows.length === Math.min(30, before.length + 1), 'Wrong row count after ' + p + ': ' + rows.length)
  return { ms, rows, top: rows[0] }
}
export async function openWindow(page) {
  await shown(page, WIN + ', ' + PILL)
  if (!await page.locator(WIN).isVisible()) await press(page, PILL)
  await shown(page, WIN)
  await shown(page, WIN + ' .tm-body')
  await frames(page)
  const r = await readout(page)
  pageRows(r)
  return r
}
export async function fold(page) {
  await press(page, X)
  await shown(page, PILL)
  await gone(page, WIN)
}
export async function drag(page, cdp, dx = -350) {
  const bar = await (await shown(page, WIN + ' .win-bar')).boundingBox()
  const x = bar.x + 30, y = bar.y + 10
  if (cdp) {
    const dy = y > 145 ? -100 : 100
    const finger = (type, i) => cdp.send('Input.dispatchTouchEvent', { type,
      touchPoints: type === 'touchEnd' ? [] : [{ x, y: y + i * dy / 10, id: 1 }] })
    await finger('touchStart', 0)
    for (let i = 1; i <= 10; i++) await finger('touchMove', i)
    await sleep(90) // rest the finger before lifting
    await finger('touchEnd')
  } else {
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + dx, Math.max(30, y - 150), { steps: 10 })
    await page.mouse.up()
  }
  await frames(page)
}

export async function copyAll(page) {
  const btn = await shown(page, COPY)
  need((await btn.innerText()).trim() === 'Copy all', 'Missing Copy all')
  await press(page, btn)
  await page.waitForFunction(s => document.querySelector(s)?.textContent === 'Copied' ||
    document.querySelector('#timingRoot .tm-refused'), COPY)
  return (await btn.innerText()).trim()
}
export async function escape(page) {
  await page.keyboard.press('Escape')
  await frames(page)
}
/** What lies on top at a point — a press there lands on it (the order's §6, a floating surface) */
export function topAt(page, x, y) {
  return page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); if (!e) return null; const w = e.closest('.floatwin, .timing-pill, .drawer, .modal, [role=dialog], #schedBoard, .save-band, .ssband, header, nav'); return (w ? (w.id || w.className.toString().split(' ').join('.')) : '') + ' > ' + e.tagName + (e.id ? '#' + e.id : '') + '.' + String(e.className).split(' ').join('.') }, [x, y])
}


export const BOARD = '#schedBoard:not([hidden])'
export const DONE = BOARD + ' #sbDone'
export const EDITOR = '.floatwin[data-winid="inputedit"]:visible:has(#inpEditPop.inped-win:visible)'
export async function board(page, di) {
  if (!await page.locator('#page-editsched.on').count()) await visit(page, 'editsched')
  const door = await shown(page, '#eWeek .sb-open[data-sbday="' + di + '"]')
  const date = (await door.textContent()).split(' · ')[0].trim()
  need(date && !await page.locator(BOARD).count(), 'Expected a date and closed board')
  await press(page, door)
  await shown(page, BOARD)
  await shown(page, DONE)
  const actual = (await page.locator(BOARD + ' #sbDate').textContent()).trim()
  need(actual === date, 'Board day ' + actual + ' expected ' + date)
  return date
}
export async function done(page) {
  await press(page, DONE)
  await page.locator('#schedBoard[hidden]').waitFor({ state: 'attached' })
  await shown(page, '#page-editsched.on #eWeek')
}
async function addField(page, control, fields) {
  const ids = () => page.locator(BOARD + ' ' + fields).evaluateAll(es => es.map(e => e.dataset.bfld))
  const before = await ids()
  await press(page, BOARD + ' ' + control)
  return until(async () => {
    const after = await ids()
    const added = after.filter(k => !before.includes(k))
    return after.length === before.length + 1 && added.length === 1 && added[0]
  }, 'a new ' + fields)
}
async function typeField(page, key, text) {
  const box = await shown(page, BOARD + ' [data-bfld="' + key + '"]')
  await box.fill(text)
  await page.keyboard.press('Tab')
  need((await box.inputValue()).replace(':', '') === text.replace(':', ''), 'Did not enter ' + key)
}
export async function editNote(page) {
  await board(page, 0)
  const key = await addField(page, '[data-nadd="0"]', '[data-bfld^="dn:0."]')
  const text = 'Timing ' + Date.now()
  await typeField(page, key, text)
  await done(page)
  await shown(page, '#eWeek [data-txt="' + key + '"]')
  need((await page.locator('#eWeek [data-txt="' + key + '"]').innerText()).includes(text), 'Missing fresh note')
  return text
}
export async function allAvailDay(page) {
  const wasOpen = (await readout(page)).open
  if (wasOpen) await fold(page)
  await board(page, 5)
  need(/^Sat/i.test(await page.locator('#sbDay').textContent()), 'Expected Saturday')
  const key = await addField(page, '[data-padd="5"]', '[data-bfld^="ap:5."][data-bfld$=".prog"]')
  const base = key.slice(0, -5)
  const slot = base.replace('ap:', 'a:') + '.+'
  const zone = '[data-fill="' + slot + '"]'
  const title = 'FAMILY DAY'
  await typeField(page, key, title)
  await typeField(page, base + '.str', '10:00')
  await typeField(page, base + '.end', '14:00')
  await press(page, BOARD + ' ' + zone)
  await shown(page, BOARD + ' ' + zone + '.armed')
  await press(page, '#sbRoster .rpuck[data-person="allavail"]')
  const count = zone + ' [data-oilsent][data-oilday="5"]'
  await shown(page, BOARD + ' ' + count)
  await done(page)
  const entry = '#eWeek .day[data-day="5"] .ah-row:has([data-txt="' + key + '"])'
  const seat = entry + ' ' + zone + ' .seat[data-slot="' + slot.slice(0, -1) + '0"]'
  const chip = seat + ' [data-oilsent][data-oilday="5"]'
  const verifyFields = async () => {
    for (const [field, text] of [['prog', title], ['str', '10:00'], ['end', '14:00']]) {
      const el = await shown(page, entry + ' [data-txt="' + base + '.' + field + '"]')
      need((await el.innerText()).trim() === text, 'Wrong Saturday ' + field)
    }
  }
  await verifyFields()
  const puck = await shown(page, seat + ' [data-person="allavail"]')
  need((await puck.innerText()).includes('ALL AVAIL'), 'Missing ALL AVAIL assignment')
  const n = (await (await shown(page, chip)).innerText()).trim()
  const partial = /^([1-9]\d*) of ([1-9]\d*) earn$/.exec(n)
  need(/^(?:0|[1-9]\d*|All [1-9]\d* earn)$/.test(n) || (partial && +partial[1] < +partial[2]), 'Unresolved Saturday count ' + n)
  if (wasOpen) await openWindow(page)
  return { chip, key, entry, verifyFields }
}

// Use this month's own dated cell, then identify the new bar by its new id and verify the saved remark.
export async function inputBar(page) {
  if (!await page.locator('#inpCal').isVisible()) await press(page, '#inCalBtn')
  const day = await shown(page, '#inpCal [data-icday].is-today')
  const date = await day.getAttribute('data-icday')
  const bars = '#inpCal .ib-bar[data-iid]'
  const ids = () => page.locator(bars).evaluateAll(es => es.map(e => e.dataset.iid))
  const before = await ids()
  await press(page, day, { position: { x: 8, y: 8 } })
  await press(page, '[data-winid="inputsday"] #icPopAdd')
  const editor = await shown(page, EDITOR)
  await editor.locator('#inpEditType').selectOption('Personal')
  const text = 'Timing ' + date + ' ' + Date.now()
  await editor.locator('#inpEditRmk').fill(text)
  await press(page, editor.locator('#inpEditSave'))
  await gone(page, EDITOR)
  const dayWin = '[data-winid="inputsday"]'
  if (await page.locator(dayWin).isVisible()) await press(page, dayWin + ' .win-x')
  await gone(page, dayWin)
  const id = await until(async () => {
    const added = [...new Set((await ids()).filter(i => !before.includes(i)))]
    return added.length === 1 && added[0]
  }, 'one new dated input')
  return async () => {
    await press(page, bars + '[data-iid="' + id + '"]')
    await shown(page, EDITOR)
    need(await editor.locator('#inpEditRmk').inputValue() === text, 'Wrong input opened')
    return text
  }
}
