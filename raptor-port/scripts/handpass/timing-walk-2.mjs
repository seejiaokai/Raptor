/* Timing walk part 2. ONLY=W15 runs desktop WebKit. ONLY=W15-phone runs phone WebKit.
   W24 is excluded here. Use timing-walk-w24.mjs for a real hidden tab. */
import fs from 'node:fs'
import path from 'node:path'
import {
  DIST, drag, scenario, walk, fresh, duration, sizeText, matchesTime, NAMES, DESK, PHONE, WIN, PILL, COPY, start, signIn, replaced,
  outsideTime, openBy, visit, navigate, readout, row, pageRows, waitRows, openWindow, fold, press,
  shown, gone, copyAll, hit, pic, judge, sleep, frames, until, need, refuseLeaveWar, editNote,
  watchStartup, startupTimes, fileSize, timeText,
} from './timing-walk-lib.mjs'

const secs = v => Number(/([\d.]+) s/.exec(v)?.[1])
const close = (v, ms) => Math.abs(secs(v) * 1000 - ms) <= Math.max(200, ms * 0.15)
const signin = r => row(r, 'Sign in pressed → week shown').value
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b)
// Use the same delivery boundary as the app: only tasks the browser has reported by the click.
// Starting at the first Copy all would miss earlier freezes. WebKit explicitly lacks long tasks.
function watchMeasurements(page) {
  return page.addInitScript(() => {
    const types = window.PerformanceObserver?.supportedEntryTypes
    if (!types || !performance.getEntriesByType) return
    const f = { supported: types.includes('longtask'), n: 0, total: 0, max: 0, lost: false }
    if (f.supported) {
      new PerformanceObserver((list, _, options) => {
        if (options?.droppedEntriesCount) f.lost = true
        for (const e of list.getEntries()) {
          f.n++
          f.total += e.duration
          f.max = Math.max(f.max, e.duration)
        }
      }).observe({ type: 'longtask', buffered: true })
    }
    performance.addEventListener('resourcetimingbufferfull', () => { f.lost = true })
    window.__copyMeasurements = f
  })
}

// Take the expectation at the actual press. A freeze or a download can change the report between presses.
async function watchCopy(page) {
  await page.evaluate(sel => {
    window.__expected = null
    // Read the screen and the browser in one turn, both at the press and on each refresh check.
    window.__tw.computer = () => {
      const files = performance.getEntriesByType('resource').filter(e => {
        const u = new URL(e.name)
        return u.origin === location.origin && /\.(js|css)$/.test(u.pathname) && !/timingwindow|TimingReadout/i.test(u.pathname)
      }).map(e => ({ transfer: e.transferSize, body: e.encodedBodySize }))
      return { report: window.__tw.read(), files, freezes: { ...window.__copyMeasurements } }
    }
    window.addEventListener('click', e => {
      if (!e.isTrusted || !e.target.closest(sel) || !window.__copyMeasurements) return
      const snapshot = window.__tw.computer()
      const d = new Date(), two = n => String(n).padStart(2, '0')
      const stamp = [d.getDate(), d.toLocaleString('en-US', { month: 'short' }), two(d.getFullYear() % 100),
        two(d.getHours()) + ':' + two(d.getMinutes())].join(' ')
      const ua = navigator.userAgent
      const chrome = ua.match(/(?:Chrome|CriOS)\/(\d+)/)?.[1], safari = ua.match(/Version\/(\d+).*Safari\//)?.[1]
      const version = chrome || safari
      const missing = 'not given by ' + (chrome ? 'Chrome' : safari ? 'Safari' : 'this browser')
      window.__expected = { ...snapshot, stamp, version, missing, minutes: Math.max(1, Math.round(performance.now() / 60000)),
        windowSize: innerWidth + '×' + innerHeight, dpr: devicePixelRatio, width: screen.width, height: screen.height }
    }, { once: true, capture: true })
  }, COPY)
}

// The visible computer rows can lag by 500 ms. Copy all reads these four values afresh.
function computerRows({ report, files, freezes: f, missing }) {
  need(f && f.lost === false && typeof f.supported === 'boolean' && Number.isInteger(f.n) && f.n >= 0 &&
    Number.isFinite(f.total) && Number.isFinite(f.max) && files?.length,
    'Missing or dropped freeze or file observations')
  let bytes = 0, kept = 0, asked = 0, sized = true
  for (const { transfer, body } of files) {
    need(Number.isFinite(transfer) && transfer >= 0 && Number.isFinite(body) && body >= 0,
      'Missing file transfer or body size at Copy all')
    bytes += body
    if (transfer === 0 && body > 0) kept++
    if (transfer > 0 && (!body || transfer === 300 || transfer < body)) {
      kept++
      asked++
      if (!body) sized = false
    }
  }
  const total = files.length
  const values = [
    !f.supported ? missing : !f.n ? 'none' : f.n + ' · ' + timeText(f.total) + ' in all',
    !f.supported ? missing : !f.n ? 'none' : timeText(f.max),
    total + ' · ' + (bytes && sized ? fileSize(bytes) : 'size ' + missing),
    kept + ' of ' + total,
  ]
  const displayed = report.rows.slice(-6, -2)
  const rows = report.rows.slice(-6).map((r, i) => ({ ...r, value: values[i] ?? r.value }))
  return { displayed, values, rows, asked, total }
}

// The clipboard stays tied to the press. The screen must catch up with the browser,
// including any further freeze or download while we wait for the redraw.
async function waitForComputer(page, missing) {
  let difference
  try {
    await until(async () => {
      const sample = await page.evaluate(() => window.__tw.computer())
      need(pageRows(sample.report).length, 'No page rows after Copy all')
      const { displayed, values } = computerRows({ ...sample, missing })
      const i = values.findIndex((value, index) => value !== displayed[index].value)
      if (i < 0) return true
      difference = displayed[i].label + ': displayed ' + displayed[i].value + ', expected ' + values[i]
    }, 'This computer to match the browser', 5000)
  } catch (error) {
    if (difference) error.message += ' (last mismatch: ' + difference + ')'
    throw error
  }
}

async function copiedRows(page, text, expectedPages, startup) {
  const x = await page.evaluate(() => window.__expected)
  need(x && text?.trim(), 'Missing trusted copy or clipboard text')
  const pages = pageRows(x.report)
  need(pages.length, 'No page rows at Copy all')
  const computer = computerRows(x)
  const lines = ['TALON timing, ' + x.stamp + ", this computer's clock", "This computer's speed only. Nothing about any person, nothing saved."]
  const section = (head, rows) => {
    lines.push('', head)
    if (!rows.length) lines.push('  No page opened yet')
    for (const r of rows) lines.push('  ' + r.label + (r.tag ? ', ' + r.tag : '') + ': ' + r.value +
      (r.label === 'Screen · browser' && x.version ? ' ' + x.version : ''))
  }
  section('Start-up, from opening the address', x.report.rows.slice(0, 4))
  section('Pages opened, newest first', pages)
  section('This computer', computer.rows)
  lines.push('  App open for: ' + x.minutes + ' min', '  Browser window: ' + x.windowSize + ' page units',
    '  Display scale: ' + Math.round(x.dpr * 100) + "% (the screen's own scaling and the browser's zoom together)",
    '  Screen in its own pixels: ' + Math.round(x.width * x.dpr) + '×' + Math.round(x.height * x.dpr) + " (if the browser's zoom is 100%)")
  lines.push('  Asked the site again before using a kept file: ' + computer.asked + ' of ' + computer.total)
  await waitForComputer(page, x.missing)
  return text.replace(/\r\n/g, '\n') === lines.join('\n') && equal(pages, expectedPages) &&
    (!startup || equal(x.report.rows.slice(0, 4), startup))
}

// W15. Observe the real clipboard operation, including the browser's fallback, without replacing its answer.
export async function webkitRows({ page, base, dir }) {
  await watchStartup(page)
  await watchMeasurements(page)
  const weekMs = await start(page, base)
  await openWindow(page)
  const { top, ms } = await navigate(page, 'inputs')
  const r = await readout(page)
  const pages = pageRows(r)
  need(pages.length === 1 && top.label === 'Inputs' && r.rows.length === 11, 'Expected ten fixed rows and Inputs')
  const value = label => row(r, label).value
  const screen = value('Screen · browser')
  const missing = 'not given by ' + (screen.endsWith(' · Safari') ? 'Safari' : 'this browser')
  const startup = await startupTimes(page, r, missing)
  const files = value('App files used'), kept = value('Kept from an earlier visit')
  const parts = /^([1-9]\d*) · (.+)$/.exec(files)
  const counts = /^(\d+) of ([1-9]\d*)$/.exec(kept)
  const validFiles = files === missing || (parts && (sizeText.test(parts[2]) || parts[2] === 'size ' + missing))
  const validKept = kept === missing || (counts && counts[2] === parts?.[1] && +counts[1] <= +counts[2])
  judge('rows', !!(validFiles && validKept && top.tag === 'first time' && equal(pages[0], top) &&
    startup.ok && matchesTime(top.value, ms) && signin(r).startsWith('took ') && matchesTime(signin(r).slice(5), weekMs) &&
    value('Brief freezes') === missing && value('Longest freeze') === missing &&
    /^[1-9]\d*×[1-9]\d* · (Safari|not known)$/.test(screen) &&
    new RegExp('^(?:[1-9]\\d* cores|cores ' + missing + ') · memory ' + missing + '$').test(value('Processor · memory'))),
    r.rows.map(x => x.label + ' ' + x.tag + ' = ' + x.value).join(' · ') +
    ' · startup ' + startup.note + ', outside week ' + weekMs + ' ms, Inputs ' + ms + ' ms')
  await page.evaluate(() => {
    window.__copy = []
    const clipboard = navigator.clipboard
    if (clipboard?.writeText) {
      const write = clipboard.writeText.bind(clipboard)
      clipboard.writeText = text => { window.__copy.push(text); return write(text) }
    }
    document.addEventListener('copy', () => {
      const el = document.activeElement
      if (el instanceof HTMLTextAreaElement) window.__copy.push(el.value.slice(el.selectionStart, el.selectionEnd))
    }, true)
  })
  await watchCopy(page)
  const answer = await copyAll(page)
  const text = await page.evaluate(() => window.__copy.at(-1))
  need(text?.length, 'No clipboard text observed')
  const copied = await copiedRows(page, text, pages, r.rows.slice(0, 4))
  judge('copy', answer === 'Copied' && copied, answer + ', ' + text.length + ' characters')
  if (dir) await pic(page, dir, 'webkit')
}
scenario('W15', 'rows copy', DESK, webkitRows, { engine: 'webkit' })
scenario('W15-phone', 'rows copy', PHONE, webkitRows, { engine: 'webkit' })

// The demo mints keys. Boot it just once, then put the same records (including the
// document blobs) into two empty browser contexts. No saved contents enter the log.
async function storage(page, seed) {
  if (seed) await page.context().addCookies(seed.cookies)
  const saved = await page.evaluate(async source => {
    if (source) {
      for (const [k, v] of source.local) localStorage.setItem(k, v)
      for (const [k, v] of source.session) sessionStorage.setItem(k, v)
    }
    const databases = await indexedDB.databases()
    if (!source && (databases.length !== 1 || databases[0].name !== 'raptor-docs' || databases[0].version !== 1))
      throw Error('Unexpected database inventory')
    const db = await new Promise((resolve, reject) => {
      const req = indexedDB.open('raptor-docs', 1)
      req.onupgradeneeded = () => req.result.createObjectStore('docs', { keyPath: 'id' })
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
    if (db.objectStoreNames.length !== 1) throw Error('Unexpected document stores')
    const docs = await new Promise((resolve, reject) => {
      const tx = db.transaction('docs', source ? 'readwrite' : 'readonly')
      const store = tx.objectStore('docs')
      if (source) for (const { blob, ...doc } of source.docs)
        store.add({ ...doc, blob: new Blob([Uint8Array.from(blob.bytes)], { type: blob.type }) })
      const all = store.getAll()
      tx.oncomplete = () => resolve(all.result)
      tx.onabort = () => reject(tx.error)
    })
    db.close()
    for (const doc of docs) doc.blob = { type: doc.blob.type, bytes: [...new Uint8Array(await doc.blob.arrayBuffer())] }
    return { local: Object.entries(localStorage).sort(), session: Object.entries(sessionStorage).sort(), docs }
  }, seed)
  return { ...saved, cookies: await page.context().cookies() }
}
const inventory = s => [s.local.map(([k]) => k), s.session.map(([k]) => k), s.docs.map(d => d.id), s.cookies.map(c => c.name)]

for (const who of ['ad', 'us']) {
  scenario('W3-' + who, 'inventory contents traffic copy reload', DESK, async ({ base, page, ctx, dir }) => {
    await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base })
    const demo = await fresh(ctx.browser())
    await demo.page.goto(base + '/')
    await shown(demo.page, '#luser')
    await demo.page.waitForFunction(() => JSON.parse(localStorage.getItem('raptor:settings/schema'))?.initialized &&
      !localStorage.getItem('raptor:__txn') && Object.keys(localStorage).some(k => k.startsWith('raptor:inputs/')))
    const seed = await storage(demo.page)
    need(seed.docs.length, 'No seeded documents')
    await demo.ctx.close()
    const other = await fresh(ctx.browser())
    const assets = fs.readdirSync(path.join(DIST, 'assets')).filter(f => /^timingwindow-.*\.(js|css)$/.test(f))
    need(assets.length === 2, 'Missing Timing assets')
    async function compareRun(p, timing) {
      const blank = base + '/seed'
      await p.route(blank, route => route.fulfill({ contentType: 'text/html', body: '<title>Seed</title>' }), { times: 1 })
      await p.goto(blank)
      need(equal(seed, await storage(p, seed)), 'Starting storage differs')
      const traffic = []
      const url = base + (timing ? '/?timing' : '/')
      p.on('request', req => {
        const name = req.isNavigationRequest() && req.url() === url ? base + '/' : req.url()
        traffic.push(JSON.stringify([req.method(), req.resourceType(), name, req.postData()]))
      })
      await p.goto(url)
      await shown(p, '#luser')
      if (timing) await shown(p, WIN)
      const boot = await storage(p)
      await signIn(p, who)
      await outsideTime(p, 'viewsched')
      for (const dest of ['inputs', 'quals', 'leavewar']) await (timing ? navigate : visit)(p, dest)
      await gone(p, '.topbar > .savestat')
      return { boot, visited: await storage(p), traffic }
    }
    const a = await compareRun(other.page, false)
    await other.ctx.close()
    await watchMeasurements(page)
    const b = await compareRun(page, true)
    const initial = await readout(page)
    const count = b.traffic.length
    await drag(page)
    const moved = await readout(page)
    need(initial.win.x - moved.win.x > 30, 'No move before reload')
    await fold(page)
    await openWindow(page)
    await watchCopy(page)
    const answer = await copyAll(page)
    const text = await page.evaluate(() => navigator.clipboard.readText())
    const badge = (await (await shown(page, '#roleBadge')).innerText()).trim()
    const cs = badge.split('·')[0].trim()
    need(cs && badge.includes('·') && text.trim(), 'Missing account or copy')
    const named = [cs, who, 'Member', 'Admin'].filter(w => new RegExp('\\b' + w + '\\b', 'i').test(text))
    const afterActions = await storage(page)
    const pairs = [[a.boot, b.boot], [a.visited, b.visited], [b.visited, afterActions]]
    judge('contents', pairs.every(([x, y]) => equal(x, y)), 'Equal at boot, after visits, after Timing actions: ' +
      pairs.map(([x, y]) => equal(x, y)).join(', '))
    judge('inventory', pairs.every(([x, y]) => equal(inventory(x), inventory(y))),
      'Local keys ' + a.visited.local.length + ' / ' + b.visited.local.length + ', documents ' + seed.docs.length)
    const expected = assets.map(f => JSON.stringify(['GET', f.endsWith('.js') ? 'script' : 'stylesheet', base + '/assets/' + f, null]))
    need(a.traffic.length && count, 'No requests observed')
    judge('traffic', count === b.traffic.length && equal([...a.traffic, ...expected].sort(), b.traffic.sort()),
      'Ordinary ' + a.traffic.length + ', with Timing ' + count + ', during its actions ' + (b.traffic.length - count))
    const copied = await copiedRows(page, text, pageRows(initial))
    judge('copy', answer === 'Copied' && text.length > 200 && copied && !named.length,
      text.length + ' characters, personal words ' + named.length)
    await page.reload()
    await shown(page, '#luser')
    await shown(page, WIN)
    const after = await readout(page)
    judge('reload', after.win.x > 900 && Math.abs(after.win.x - initial.win.x) < 3, 'x ' + [initial.win.x, moved.win.x, after.win.x].join(' → '))
    await pic(page, dir, 'reload')
  })
}

for (const [id, size] of [['W4-desk', DESK], ['W4-phone', PHONE], ['W4-short', { viewport: { width: 1024, height: 600 } }],
  ['W4-small', { viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]]) {
  scenario(id, 'start controls subline fold pill reopen drag' + (id === 'W4-desk' ? ' cap scroll' : ''), size,
    async ({ base, page, dir, cdp }) => {
    const { width: W, height: H } = size.viewport
    await page.goto(base + '/?timing')
    await shown(page, size.hasTouch ? PILL : WIN)
    const initial = await readout(page)
    const box = size.hasTouch ? initial.pillBox : initial.win
    judge('start', box.y + box.h > H - 40 && (size.hasTouch ? initial.pill === 'Timing' && box.x < 40 : box.x + box.w > W - 40), JSON.stringify(box))
    await pic(page, dir, 'at-start')
    await signIn(page)
    await outsideTime(page, 'viewsched')
    await openWindow(page)
    const { top } = await navigate(page, 'inputs')
    await pic(page, dir, 'open-after-a-page')
    const geo = await page.evaluate(() => {
      const w = document.querySelector('#timingRoot .timingwin'); const b = e => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] }
      const x = w.querySelector('.win-x'), c = [...w.querySelectorAll('.win-tools button')][0], sub = w.querySelector('.win-ttl small')
      const hitOk = e => { const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (h === e || e.contains(h)) }
      return { win: b(w), x: x && b(x), copy: c && b(c), sub: sub && b(sub), subCut: sub ? (() => { const t = sub.closest('.win-ttl'), cs = getComputedStyle(t), wr = w.getBoundingClientRect(), sr = sub.getBoundingClientRect(); return (cs.overflow !== 'visible' && t.scrollWidth > t.clientWidth + 1) || cs.textOverflow === 'ellipsis' && t.scrollWidth > t.clientWidth + 1 || sr.right > wr.right || sr.left < wr.left })() : null, subText: sub && sub.textContent, xHit: x && hitOk(x), cHit: c && hitOk(c), vw: innerWidth, vh: innerHeight }
    })
    const inside = a => a && a[0] >= 0 && a[1] >= 0 && a[2] <= geo.vw && a[3] <= geo.vh
    need(geo.x && geo.copy && geo.sub, 'Missing a title control')
    judge('controls', inside(geo.x) && inside(geo.copy) && geo.xHit && geo.cHit, `✕ ${geo.x} pressable ${geo.xHit}; Copy all ${geo.copy} pressable ${geo.cHit}; window ${geo.win} in ${geo.vw}×${geo.vh}`)
    judge('subline', geo.subCut === false && geo.subText === 'This computer only. Shown because the address ends in ?timing', `"${geo.subText}" cut ${geo.subCut}, box ${geo.sub}`)
    await fold(page)
    const folded = await readout(page)
    judge('fold', !folded.open && folded.pill === 'Timing ' + top.value, folded.pill)
    judge('pill', await hit(page, PILL), JSON.stringify(folded.pillBox))
    await pic(page, dir, 'folded')
    const reopened = await openWindow(page)
    judge('reopen', pageRows(reopened)[0].value === top.value, JSON.stringify(reopened.win))
    await drag(page, size.hasTouch ? cdp : null)
    const moved = await readout(page)
    judge('drag', Math.abs(moved.win.x - reopened.win.x) > 30 || Math.abs(moved.win.y - reopened.win.y) > 30,
      JSON.stringify([reopened.win, moved.win]))
    await pic(page, dir, 'dragged')
    if (id === 'W4-desk') {
      for (let i = 0; i < 16; i++) for (const p of ['quals', 'logic']) await navigate(page, p)
      const rows = pageRows(await readout(page))
      judge('cap', rows.length === 30 && rows.every((x, i) => x.label === (i % 2 ? 'Quals' : 'Logic')), rows.map(x => x.label).join(','))
      const body = await shown(page, WIN + ' .win-body')
      const before = await body.evaluate(e => e.scrollTop)
      await body.hover()
      await page.mouse.wheel(0, 350)
      const after = await until(() => body.evaluate((e, n) => e.scrollTop > n && e.scrollTop, before), 'Timing body scroll')
      judge('scroll', after > before, before + ' → ' + after)
      await pic(page, dir, 'thirty-rows')
    }
  })
}

// W6 measures the departure itself in the page. A late departure cannot establish this premise.
scenario('W6', 'early return', DESK, async ({ base, page, dir }) => {
  await page.goto(base + '/?timing')
  await shown(page, WIN)
  await page.fill('#luser', 'ad')
  await page.fill('#lpass', 'a')
  await page.evaluate(() => {
    document.addEventListener('submit', () => {
      let frames = 0
      requestAnimationFrame(() => { frames++; requestAnimationFrame(() => frames++) })
      document.addEventListener('click', e => {
        if (e.isTrusted && e.target.closest('#topnav a[data-page="inputs"]'))
          window.__early = { frames, drawn: !!document.querySelector('#page-viewsched.on #vWeek .day'), t: performance.now() }
      }, true)
    }, { once: true })
  })
  await press(page, '#loginForm button[type=submit]')
  // A normal locator click waits for two stable frames, already too late here.
  const point = await page.waitForFunction(() => {
    const link = document.querySelector('#topnav a[data-page="inputs"]')
    if (!link) return
    const b = link.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2
    if (b.width && b.height && link.contains(document.elementFromPoint(x, y))) return [x, y]
  }, null, { polling: 1 })
  await page.mouse.click(...await point.jsonValue())
  await shown(page, '#page-inputs.on')
  const early = await page.evaluate(() => window.__early)
  need(early?.frames < 2, 'Departure missed the interval')
  const first = await waitRows(page, 0, 30000, 'Inputs')
  judge('early', signin(first) === 'not yet', JSON.stringify(early))
  await page.waitForFunction(() => performance.now() - window.__early.t >= 30000, null, { timeout: 45000 })
  const { top } = await navigate(page, 'viewsched')
  const r = await readout(page)
  judge('return', signin(r) === 'not yet' && top.tag === 'opened before', signin(r) + ', ' + JSON.stringify(top))
  await pic(page, dir, 'after-30s')
}, { cpu: 6 })

const fail = '#page-leavewar.on [data-testid="page-load-fail"]'
const retry = fail + ' [data-testid="page-load-retry"]'
async function failCard(page, base) {
  const blocked = await refuseLeaveWar(page)
  await start(page, base)
  await openBy(page, 'leavewar')
  await shown(page, fail)
  need(blocked.count(), 'No failed download')
  const report = await openWindow(page)
  await shown(page, retry)
  judge('card', pageRows(report).length === 0 && /^took /.test(signin(report)), JSON.stringify(report.empty) + ' ' + signin(report))
  return blocked
}

scenario('W7', 'card address landing download after', PHONE, async ({ base, srv, page, dir }) => {
  const blocked = await failCard(page, base)
  await pic(page, dir, 'the-card')
  await fold(page)
  await blocked.allow()
  await replaced(page, retry)
  judge('address', new URL(page.url()).searchParams.has('timing'), page.url())
  const h0 = srv.hits.length
  await signIn(page, 'ad', 'leavewar')
  const out = await outsideTime(page, 'leavewar')
  await openWindow(page)
  const r = await waitRows(page, 0, 30000, 'Leave War')
  const lw = pageRows(r)[0]
  judge('landing', close(lw.value, out) && signin(r) === 'not yet', JSON.stringify(lw) + ' outside ' + out)
  const files = srv.hits.slice(h0).filter(h => /LeaveWar[^/]*\.(js|css)$/.test(h.p))
  need(files.length || await page.evaluate(() => performance.getEntriesByType('resource').some(e => /LeaveWarPage-/.test(e.name))), 'No Leave War files observed')
  const sent = files.reduce((a, h) => a + (h.n || 0), 0)
  const dl = /downloaded (\d+) KB/.exec(lw.tag)
  judge('download', sent === 0 ? !dl : !!dl && Math.abs(Number(dl[1]) * 1024 - sent) <= Math.max(2048, sent * 0.1), sent + ' bytes, ' + lw.tag)
  await pic(page, dir, 'landed')
  await navigate(page, 'inputs')
  const { top } = await navigate(page, 'leavewar')
  await navigate(page, 'viewsched')
  judge('after', signin(await readout(page)) === 'not yet' && top.tag === 'opened before', JSON.stringify(top))
  await pic(page, dir, 'after')
})

// Hold a real file until the action under test. Always release even if setup stops.
async function heldFile(page, pattern, work) {
  const gate = Promise.withResolvers()
  let began, released
  await page.route(pattern, async route => {
    began = Date.now()
    await gate.promise
    released = Date.now()
    await route.continue()
  })
  try {
    await work(async (minimum = 0) => {
      need(began && !released, 'No request held for ' + pattern)
      if (minimum) await sleep(Math.max(0, began + minimum - Date.now()))
      gate.resolve()
      await until(() => released, 'release ' + pattern)
      return released - began
    })
  } finally { gate.resolve(); await page.unrouteAll({ behavior: 'wait' }) }
}

scenario('W8', 'delay figures caret', DESK, async ({ base, page, dir }) => {
  await heldFile(page, /timingwindow-[^/]*\.(js|css)$/, async release => {
    await page.goto(base + '/?timing', { waitUntil: 'domcontentloaded' })
    await signIn(page)
    const s = await outsideTime(page, 'viewsched')
    const e = await visit(page, 'editsched')
    const i = await visit(page, 'inputs')
    if (!await page.locator('#inFSearch').isVisible()) await press(page, '#inFiltersBtn')
    const box = await shown(page, '#inFSearch')
    await press(page, box)
    await page.keyboard.type('abcdefghij')
    need(!await page.locator(WIN).count() && await box.inputValue() === 'abcdefghij', 'Window already present or no initial typing')
    const duration = await release(8000)
    await shown(page, WIN)
    const focused = await box.evaluate(e => document.activeElement === e)
    await page.keyboard.type('klmno')
    const typed = await box.inputValue()
    const r = await waitRows(page, 1, 30000, 'Inputs')
    const [ins, ed] = pageRows(r)
    judge('delay', duration >= 8000, duration + ' ms')
    judge('figures', ed.label === 'Edit Schedule' && close(ins.value, i) && close(ed.value, e) && close(signin(r), s),
      JSON.stringify({ ins, ed, sign: signin(r), i, e, s }))
    judge('caret', focused && typed === 'abcdefghijklmno', typed)
    await pic(page, dir, 'after')
  })
})

scenario('W9', 'typing', DESK, async ({ base, page }) => {
  await page.goto(base + '/?timing')
  await shown(page, WIN)
  const caret = await page.evaluate(() => document.activeElement.id)
  await page.keyboard.type('ad')
  await page.keyboard.press('Tab')
  await page.keyboard.type('a')
  await page.keyboard.press('Enter')
  await page.locator('#page-viewsched.on #vWeek .day').first().waitFor()
  judge('typing', caret === 'luser', 'Initial focus ' + caret + ', week visible')
})

const lwFile = /LeaveWarPage-[^/]*\.js/
async function prefetch(page) {
  const res = await page.waitForResponse(lwFile, { timeout: 60000 })
  need(res.ok() && !await res.finished(), 'Prefetch failed')
  return res.url()
}
scenario('W10', 'inputs leavewar', DESK, async ({ base, page }) => {
  const [, file] = await Promise.all([start(page, base), prefetch(page)])
  const ins = await navigate(page, 'inputs')
  const lw = await navigate(page, 'leavewar')
  judge('inputs', ins.top.tag === 'first time', file + ' then ' + JSON.stringify(ins.top))
  judge('leavewar', lw.top.tag === 'first time', JSON.stringify(lw.top))
})

scenario('W11', 'left later aba same', PHONE, async ({ page, base, dir }) => {
  await heldFile(page, lwFile, async release => {
    await start(page, base)
    await openWindow(page)
    await openBy(page, 'leavewar')
    await shown(page, '.pgclaw[data-page="leavewar"]:not(.gone)')
    await pic(page, dir, 'claw-up')
    const out = await visit(page, 'quals')
    await Promise.all([prefetch(page), release(4000)])
    await frames(page)
    const rows = pageRows(await waitRows(page, 0, 30000, 'Quals'))
    judge('left', rows.length === 1 && close(rows[0].value, out), JSON.stringify(rows) + ', outside ' + out)
  })
  const later = await navigate(page, 'leavewar')
  judge('later', later.top.tag === 'first time', JSON.stringify(later.top))
  // Snapshot before each trusted tap. Only a visit still waiting when the next tap arrives
  // may have no row. Keep the outside observations separate from the readout's updates.
  await page.evaluate(() => {
    const taps = window.__visits = []
    window.addEventListener('click', e => {
      const p = e.target.closest('#drawer.open #drawerNav a[data-page]')?.dataset.page
      if (!p || !e.isTrusted) return
      const tap = { p, at: e.timeStamp, before: window.__tw.read() }
      taps.push(tap)
      const ready = () => document.querySelector('#page-' + p + '.on:not([aria-busy])') &&
        !document.querySelector('.pgclaw[data-page="' + p + '"]:not(.gone)')
      function watch() {
        if (taps.at(-1) !== tap) return
        if (!ready()) return requestAnimationFrame(watch)
        requestAnimationFrame(() => requestAnimationFrame(() => {
          if (taps.at(-1) !== tap) return
          if (ready()) tap.ms = performance.now() - tap.at
          else requestAnimationFrame(watch)
        }))
      }
      requestAnimationFrame(watch)
    }, true)
  })
  const route = ['inputs', 'logic', 'inputs']
  for (const p of route) {
    await openBy(page, p)
    await shown(page, '#page-' + p + '.on')
  }
  await outsideTime(page, 'inputs')
  await frames(page)
  const taps = await page.evaluate(() => window.__visits)
  need(taps.length === 3 && taps.every((t, i) => t.p === route[i] && t.at > (taps[i - 1]?.at || 0)) &&
    taps[2].ms > 0, 'Missing timed destination tap')
  const rows = pageRows(await readout(page))
  let previous = later.rows
  for (const [i, tap] of taps.entries()) {
    need(JSON.stringify(pageRows(tap.before)) === JSON.stringify(previous), 'Unexpected rows before ' + tap.p)
    const after = i === 2 ? rows : pageRows(taps[i + 1].before)
    if (!tap.ms) {
      need(JSON.stringify(previous) === JSON.stringify(after), 'Row for interrupted ' + tap.p)
      continue
    }
    const label = NAMES[tap.p]
    const tag = previous.some(r => r.label === label) ? 'opened before' : 'first time'
    need(after[0]?.label === label && after[0].tag === tag && matchesTime(after[0].value, tap.ms) &&
      JSON.stringify(after.slice(1)) === JSON.stringify(previous), 'No matching fresh row for tap ' + (i + 1) + ' ' + label + ', outside ' + tap.ms)
    previous = after
  }
  judge('aba', rows[0].label === 'Inputs', JSON.stringify(rows.slice(0, rows.length - later.rows.length)))
  await visit(page, 'inputs')
  const same = pageRows(await readout(page))
  judge('same', JSON.stringify(rows) === JSON.stringify(same), JSON.stringify(same))
}, { cpu: 4 })

scenario('W12', 'card retry again copy', DESK, async ({ base, page, dir }) => {
  const blocked = await failCard(page, base)
  await pic(page, dir, 'card-with-window')
  judge('retry', await hit(page, retry), 'Retry ' + await page.locator(retry).innerText())
  const count = blocked.count()
  await press(page, retry)
  await until(() => blocked.count() > count, 'a second refusal')
  await shown(page, retry)
  await frames(page)
  const rows = pageRows(await readout(page))
  judge('again', !rows.length, blocked.count() + ' refusals, ' + rows.length + ' rows')
  const answer = await copyAll(page)
  judge('copy', answer === 'Copied', answer)
  await pic(page, dir, 'card-again')
})

scenario('W13', 'edit held band signin', DESK, async ({ base, page, dir }) => {
  await start(page, base, 'ad', '?savefail&timing')
  await fold(page)
  const text = await editNote(page)
  const failed = await shown(page, '.topbar > .savestat.failed')
  judge('edit', (await failed.innerText()).includes('Not saved'), text + ', ' + await failed.innerText())
  await openWindow(page)
  await visit(page, 'inputs')
  await waitRows(page, 0, 30000, 'Inputs')
  await page.evaluate(() => { window.__sameDoc = true })
  await press(page, '#logout')
  await shown(page, '#luser')
  const button = '.saveband.is-screen button'
  await shown(page, button)
  const free = await hit(page, button)
  judge('band', free && await page.locator(button).innerText() === 'Retry', 'Signed out, Retry hit ' + free)
  await pic(page, dir, 'signed-out-band-up')
  await sleep(30000) // the signed-out interval under test
  const before = pageRows(await readout(page))
  need(before.length && await page.evaluate(() => window.__sameDoc), 'Lost original page or previous rows')
  judge('held', await page.locator(button).isVisible(), 'Same document after 30 s, ' + before.length + ' rows')
  await page.evaluate(() => {
    const values = window.__secondSignIn = []
    window.addEventListener('click', e => {
      if (!e.isTrusted || !e.target.closest('#loginForm button[type=submit]')) return
      const record = () => {
        const v = window.__tw.read().rows.find(x => x.label === 'Sign in pressed → week shown')?.value
        if (v !== values.at(-1)) values.push(v)
      }
      record()
      new MutationObserver(record).observe(document.getElementById('timingRoot'), { subtree: true, characterData: true, childList: true })
    }, true)
  })
  await signIn(page)
  const out = await outsideTime(page, 'viewsched')
  await frames(page)
  const r = await readout(page)
  const values = await page.evaluate(() => window.__sameDoc && window.__secondSignIn)
  need(values?.length === 3 && values[0].startsWith('took ') && duration.test(values[0].slice(5)) &&
    values[1] === 'not yet' && values[2] === signin(r), 'No renewed sign-in reading: ' + JSON.stringify(values))
  judge('signin', JSON.stringify(before) === JSON.stringify(pageRows(r)) && signin(r).startsWith('took ') && matchesTime(signin(r).slice(5), out),
    'Sign-in ' + values.join(' → ') + ', outside ' + out + ', rows ' + pageRows(r).length)
  await pic(page, dir, 'signed-in-again')
})

scenario('W14', 'first reload newtab', DESK, async ({ base, srv, page, ctx }) => {
  for (const key of ['first', 'reload', 'newtab']) {
    const p = key === 'newtab' ? await ctx.newPage() : page
    const h0 = srv.hits.length
    if (key === 'reload') await p.reload()
    else await p.goto(base + '/?timing')
    await shown(p, WIN)
    const n = await p.evaluate(() => performance.getEntriesByType('resource').filter(e =>
      /\.(js|css)$/.test(new URL(e.name).pathname) && !/timingwindow|TimingReadout/i.test(e.name)).length)
    const sent = srv.hits.slice(h0).filter(h => /\.(js|css)$/.test(h.p) && !/timingwindow|TimingReadout/i.test(h.p) && h.st === 200).length
    need(n > 0 && n >= sent && (key !== 'first' || sent > 0), 'No usable resource baseline')
    const report = await readout(p)
    const files = row(report, 'App files used').value
    const kept = row(report, 'Kept from an earlier visit').value
    judge(key, parseInt(files) === n && kept === (n - sent) + ' of ' + n && (key !== 'first' || !parseInt(kept)),
      files + ' kept ' + kept + ', browser ' + n + ', server sent ' + sent)
  }
})

for (const [id, launch, size] of [
  ['W16-125', { args: ['--force-device-scale-factor=1.25', '--window-size=1536,860'] }, { viewport: null }],
  ['W16-phone', {}, PHONE],
]) {
  scenario(id, 'scale dimensions', size, async ({ base, ctx, page }) => {
    await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base })
    await page.goto(base + '/?timing')
    await openWindow(page)
    need(await copyAll(page) === 'Copied', 'No successful copy')
    const text = await page.evaluate(() => navigator.clipboard.readText())
    const { dpr, dimensions, physical, screenSize } = await page.evaluate(() => ({
      dpr: devicePixelRatio, dimensions: innerWidth + '×' + innerHeight, screenSize: screen.width + '×' + screen.height,
      physical: Math.round(screen.width * devicePixelRatio) + '×' + Math.round(screen.height * devicePixelRatio),
    }))
    need(text.trim() && dpr === (size.hasTouch ? 3 : 1.25) && !/^0×|×0$/.test(physical), 'Wrong display setup ' + dpr)
    const lines = text.replace(/\r\n/g, '\n').split('\n').filter(l => /Display scale|Screen in its own|Screen · browser|Browser window|zoom/i.test(l))
    const once = (name, value) => lines.filter(l => l.includes(name)).length === 1 && lines.includes('  ' + name + ': ' + value)
    judge('scale', once('Display scale', Math.round(dpr * 100) + "% (the screen's own scaling and the browser's zoom together)") &&
      lines.length === 4 && !/zoom\b(?! together)/.test(lines.join(' ').replace(/the browser's zoom/g, '')), lines.join(' / '))
    judge('dimensions', once('Browser window', dimensions + ' page units') &&
      once('Screen in its own pixels', physical + " (if the browser's zoom is 100%)") &&
      lines.filter(l => l.includes('Screen · browser')).length === 1 &&
      lines.some(l => l.startsWith('  Screen · browser: ' + screenSize + ' · ')), dimensions + ', physical ' + physical)
  }, { launch })
}

scenario('W17', 'bad access replaced good', DESK, async ({ base, page, dir }) => {
  await page.goto(base + '/?timing')
  await shown(page, WIN)
  await page.fill('#luser', 'ad')
  await page.fill('#lpass', 'wrong')
  await press(page, '#loginForm button[type=submit]')
  const error = await shown(page, '#lerr')
  await frames(page)
  const bad = await readout(page)
  judge('bad', await error.innerText() === 'Incorrect username or password.' && signin(bad) === 'not yet' && !pageRows(bad).length, await error.innerText())
  await page.fill('#luser', 'kite')
  await page.fill('#lpass', 'x')
  await press(page, '#loginForm button[type=submit]')
  await shown(page, '#accForm #accCs')
  await frames(page)
  const access = await readout(page)
  await pic(page, dir, 'access-screen')
  judge('access', await hit(page, '#accOut') && signin(access) === 'not yet' && !pageRows(access).length, 'Request access, sign-in ' + signin(access))
  await replaced(page, '#accOut')
  const reset = await readout(page)
  judge('replaced', signin(reset) === 'not yet' && !pageRows(reset).length, 'New document, sign-in ' + signin(reset))
  await signIn(page)
  const ms = await outsideTime(page, 'viewsched')
  const value = signin(await readout(page))
  judge('good', close(value, ms), value + ' outside ' + ms)
})

scenario('W22', 'paste back fresh refused line', DESK, async ({ base, ctx, page, dir }) => {
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base })
  await watchMeasurements(page)
  await start(page, base)
  const inputs = await navigate(page, 'inputs')
  const paste = () => page.evaluate(() => navigator.clipboard.readText())
  const reset = () => page.waitForFunction(s => document.querySelector(s)?.textContent === 'Copy all', COPY)
  await watchCopy(page)
  const label = await copyAll(page)
  const first = await paste()
  const pasted = await copiedRows(page, first, [inputs.top])
  const firstInputs = inputs.rows.length === 1 && inputs.top.label === 'Inputs' && inputs.top.tag === 'first time'
  judge('paste', label === 'Copied' && pasted && firstInputs,
    first.split('\n')[0] + ' ' + JSON.stringify(inputs.top))
  await reset()
  judge('back', await page.locator(COPY).innerText() === 'Copy all', await page.locator(COPY).innerText())
  const quals = await navigate(page, 'quals')
  const expected = [{ ...quals.top, label: 'Quals', tag: 'first time' }, inputs.top]
  await watchCopy(page)
  const second = await copyAll(page)
  const text = await paste()
  const freshCopy = await copiedRows(page, text, expected)
  judge('fresh', second === 'Copied' && text !== first && firstInputs && freshCopy && equal(quals.rows, expected),
    second + ', new paste ' + text.length + ' ' + JSON.stringify(quals.rows))
  await reset()
  await page.evaluate(() => {
    window.__refused = []
    const write = navigator.clipboard.writeText.bind(navigator.clipboard)
    const exec = document.execCommand.bind(document)
    window.__restore = () => { navigator.clipboard.writeText = write; document.execCommand = exec }
    navigator.clipboard.writeText = () => { window.__refused.push('clipboard'); return Promise.reject(Error('refused')) }
    document.execCommand = op => { window.__refused.push(op); return false }
  })
  const answer = await copyAll(page)
  const line = WIN + ' .win-ttl .tm-refused'
  const said = await (await shown(page, line)).innerText()
  const calls = await page.evaluate(() => window.__refused.join(','))
  need(calls === 'clipboard,copy', 'Missing refusal: ' + calls)
  judge('refused', answer === 'Copy all' && said === 'Not copied. Press again, or select the rows and copy them by hand.' && await hit(page, line), said)
  await pic(page, dir, 'refused')
  const wb = (await readout(page)).win
  await pic(page, dir, 'refused-line', { x: wb.x, y: wb.y, width: wb.w, height: 140 })
  await page.evaluate(async () => {
    window.__restore()
    await navigator.clipboard.writeText('Awaiting the next copy')
  })
  await watchCopy(page)
  await press(page, COPY)
  await gone(page, line)
  await page.waitForFunction(s => document.querySelector(s)?.textContent === 'Copied', COPY)
  const next = await page.locator(COPY).innerText()
  judge('line', next === 'Copied' && await copiedRows(page, await paste(), expected), 'After refusal ' + next)
})

// W25 uses the genuine idle Leave War download, not another copy of the entry program.
scenario('W25', 'freezes files', DESK, async ({ base, page }) => {
  await heldFile(page, lwFile, async release => {
    await Promise.all([start(page, base), page.waitForRequest(lwFile)])
    const read = async label => row(await readout(page), label).value
    const f0 = await read('Brief freezes')
    await page.evaluate(() => { const t = performance.now(); while (performance.now() - t < 300) {} })
    const f1 = await until(async () => { const f = await read('Brief freezes'); return f !== f0 && f }, 'freeze refresh')
    judge('freezes', parseInt(f1) > (parseInt(f0) || 0), f0 + ' → ' + f1)
    const a0 = await read('App files used')
    const [file] = await Promise.all([prefetch(page), release()])
    const a1 = await until(async () => { const a = await read('App files used'); return parseInt(a) > parseInt(a0) && a }, 'file refresh')
    judge('files', await page.locator('#page-viewsched.on').isVisible() && !pageRows(await readout(page)).length, file + ' ' + a0 + ' → ' + a1)
  })
})

if (import.meta.main) {
  console.log('W24 EXCLUDED from part 2. Only the dedicated hidden-tab driver counts.')
  await walk('walk-part2', 'W3-ad W3-us W4-desk W4-phone W4-short W4-small W6 W7 W8 W9 W10 W11 W12 W13 W14 W15 W15-phone W16-125 W16-phone W17 W22 W25', ['W24'])
}
