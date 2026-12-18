/* Timing walk part 2. ONLY=W15 runs desktop WebKit. ONLY=W15-phone runs phone WebKit.
   W24 is excluded here. Use timing-walk-w24.mjs for a real hidden tab. */
import {
  scenario, walk, fresh, DESK, PHONE, WIN, PILL, COPY, start, signIn, replaced,
  outsideTime, openBy, visit, navigate, readout, row, pageRows, waitRows, openWindow, fold, press,
  shown, gone, copyAll, hit, pic, judge, sleep, frames, until, need, refuseLeaveWar, editNote,
} from './timing-walk-lib.mjs'

const secs = v => Number(/([\d.]+) s/.exec(v)?.[1])
const close = (v, ms) => Math.abs(secs(v) * 1000 - ms) <= Math.max(200, ms * 0.15)
const signin = r => row(r, 'Sign in pressed → week shown').value
const copiedRows = (rows, text) => rows.length > 0 && rows.every(x =>
  text.includes('  ' + x.label + (x.tag ? ', ' + x.tag : '') + ': ' + x.value))

// W15. Observe the real clipboard operation, including the browser's fallback, without replacing its answer.
export async function webkitRows({ page, base, dir }) {
  await start(page, base)
  await openWindow(page)
  const { top } = await navigate(page, 'inputs')
  const r = await readout(page)
  const pages = pageRows(r)
  need(pages.length === 1 && top.label === 'Inputs' && r.rows.length === 11, 'Expected ten fixed rows and Inputs')
  const bad = r.rows.filter(x => !x.value.trim() || /undefined|NaN|null|^0$|^0 KB| 0 KB/.test(x.value + ' ' + x.tag))
  judge('rows', !bad.length && /^took /.test(signin(r)) && /not given by (Safari|this browser)/.test(row(r, 'Brief freezes').value),
    r.rows.map(x => x.label + ' ' + x.tag + ' = ' + x.value).join(' · '))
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
  const answer = await copyAll(page)
  const text = await page.evaluate(() => window.__copy.at(-1))
  need(text?.length, 'No clipboard text observed')
  judge('copy', answer === 'Copied' && copiedRows(r.rows, text), answer + ', ' + text.length + ' characters')
  if (dir) await pic(page, dir, 'webkit')
}
scenario('W15', 'rows copy', DESK, webkitRows, { engine: 'webkit' })
scenario('W15-phone', 'rows copy', PHONE, webkitRows, { engine: 'webkit' })

// Compare keys across fresh sessions, then values within one session (fresh demo records can differ).
// Keep contents in memory. The report only gets counts and the result of the comparison.
for (const who of ['ad', 'us']) {
  scenario('W3-' + who, 'inventory contents traffic copy reload', DESK, async ({ base, page, ctx, dir }) => {
    await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base })
    const inventory = p => p.evaluate(async () => ({
      local: Object.keys(localStorage).sort(), session: Object.keys(sessionStorage).sort(),
      idb: (await indexedDB.databases()).map(d => d.name).sort(), cookie: document.cookie,
    }))
    const other = await fresh(ctx.browser())
    await start(other.page, base, who, '')
    for (const p of ['inputs', 'quals', 'leavewar']) await visit(other.page, p)
    const a = await inventory(other.page)
    await other.ctx.close()
    await start(page, base, who)
    for (const p of ['inputs', 'quals', 'leavewar']) await navigate(page, p)
    const initial = await readout(page)
    const contents = async () => JSON.stringify([
      await ctx.storageState({ indexedDB: true }),
      await page.evaluate(() => Object.entries(sessionStorage).sort()),
    ])
    const snapshot = await contents()
    const traffic = []
    page.on('request', request => traffic.push(request.method()))
    await drag(page)
    const moved = await readout(page)
    need(initial.win.x - moved.win.x > 30, 'No move before reload')
    await fold(page)
    const report = await openWindow(page)
    const answer = await copyAll(page)
    const text = await page.evaluate(() => navigator.clipboard.readText())
    const badge = (await (await shown(page, '#roleBadge')).innerText()).trim()
    const cs = badge.split('·')[0].trim()
    need(cs && badge.includes('·') && text.trim(), 'Missing account or copy')
    const named = [cs, who, 'Member', 'Admin'].filter(w => new RegExp('\\b' + w + '\\b', 'i').test(text))
    const b = await inventory(page)
    need(a.local.length && b.local.length, 'No saved records to compare')
    judge('contents', snapshot === await contents(), 'Compared local and session values, cookies and IndexedDB across drag, fold and copy')
    judge('traffic', traffic.length === 0, 'Requests during those actions ' + traffic.length)
    judge('inventory', JSON.stringify(a) === JSON.stringify(b), 'Local keys ' + a.local.length + ' / ' + b.local.length + ', databases ' + b.idb.join(','))
    judge('copy', answer === 'Copied' && text.length > 200 && copiedRows(report.rows, text) && !named.length,
      text.length + ' characters, personal words ' + named.length)
    await page.reload()
    await shown(page, '#luser')
    await shown(page, WIN)
    const after = await readout(page)
    judge('reload', after.win.x > 900 && Math.abs(after.win.x - initial.win.x) < 3, 'x ' + [initial.win.x, moved.win.x, after.win.x].join(' → '))
    await pic(page, dir, 'reload')
  })
}

async function drag(page, cdp) {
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
    await page.mouse.move(x - 350, Math.max(30, y - 150), { steps: 10 })
    await page.mouse.up()
  }
  await frames(page)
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
  for (const p of ['inputs', 'logic', 'inputs']) {
    await openBy(page, p)
    await shown(page, '#page-' + p + '.on')
  }
  await outsideTime(page, 'inputs')
  const rows = pageRows(await waitRows(page, later.rows, 30000, 'Inputs'))
  const added = rows.slice(0, rows.length - later.rows.length)
  need(added.length, 'No row for final Inputs')
  judge('aba', added.length <= 3 && added[0].label === 'Inputs' && added.every(x => ['Inputs', 'Logic'].includes(x.label)), JSON.stringify(added))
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
  await signIn(page)
  const out = await outsideTime(page, 'viewsched')
  const r = await readout(page)
  judge('signin', await page.evaluate(() => window.__sameDoc === true) && JSON.stringify(before) === JSON.stringify(pageRows(r)) && close(signin(r), out),
    'Sign-in ' + signin(r) + ', outside ' + out + ', rows ' + pageRows(r).length)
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
    const { dpr, dimensions } = await page.evaluate(() => ({ dpr: devicePixelRatio, dimensions: innerWidth + '×' + innerHeight }))
    const lines = text.split('\n').filter(l => /Display scale|Screen in its own|Screen · browser|Browser window|zoom/i.test(l))
    need(lines.length && dpr === (size.hasTouch ? 3 : 1.25), 'Wrong display setup ' + dpr)
    judge('scale', !/zoom\b(?! together)/.test(lines.join(' ').replace(/the browser's zoom/g, '')) &&
      text.includes('Display scale: ' + Math.round(dpr * 100) + '%'), lines.join(' / '))
    judge('dimensions', text.includes('Browser window: ' + dimensions + ' page units'), dimensions)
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
  await start(page, base)
  await navigate(page, 'inputs')
  const paste = () => page.evaluate(() => navigator.clipboard.readText())
  const reset = () => page.waitForFunction(s => document.querySelector(s)?.textContent === 'Copy all', COPY)
  const r = await readout(page)
  const label = await copyAll(page)
  const first = await paste()
  need(first.length && pageRows(r).length, 'No paste or page rows')
  judge('paste', label === 'Copied' && copiedRows(r.rows, first) && /TALON timing, \d+ \w{3} \d\d \d\d:\d\d, this computer's clock/.test(first), first.split('\n')[0])
  await reset()
  judge('back', await page.locator(COPY).innerText() === 'Copy all', await page.locator(COPY).innerText())
  await navigate(page, 'quals')
  const second = await copyAll(page)
  const text = await paste()
  judge('fresh', second === 'Copied' && /Quals, first time/.test(text) && text !== first, second + ', new paste ' + text.length)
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
  await page.evaluate(() => window.__restore())
  await press(page, COPY)
  await gone(page, line)
  await page.waitForFunction(s => document.querySelector(s)?.textContent === 'Copied', COPY)
  const next = await page.locator(COPY).innerText()
  judge('line', next === 'Copied', 'After refusal ' + next)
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
