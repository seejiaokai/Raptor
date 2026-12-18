/* ?timing part 4. From raptor-port/ on a built app. ONLY=W27 selects one step. */
import { DESK, PHONE, WIN, PILL, X, start, visit, openBy, outsideTime, readout, pageRows, openWindow, fileSize,
  fold, editNote, press, matchesTime, waitRows, NAMES, hit, shown, gone, escape, tabTo, until, need, pic, judge, scenario, walk } from './timing-walk-lib.mjs'

scenario('W27', 'edit rows clearance retry recovery', PHONE, async ({ page, base, dir }) => {
  await start(page, base)
  const band = '.topbar > .savestat.failed'
  const retry = band + ' button'
  // Identify Monday's day row in the denied journal. Count only successful writes during the Retry click.
  await page.evaluate(sel => {
    const state = window.__saveWalk = { denied: [], taps: 0, writes: 0 }
    const put = Storage.prototype.setItem
    Storage.prototype.setItem = function (key, value) {
      if (this !== localStorage) return put.call(this, key, value)
      if (!state.taps) {
        if (key === 'raptor:__txn') state.denied = JSON.parse(value)
        throw new DOMException('Full', 'QuotaExceededError')
      }
      put.call(this, key, value)
      if (state.event?.eventPhase && key === state.key && value === state.value && this.getItem(key) === value) state.writes++
    }
    document.addEventListener('click', e => {
      if (e.isTrusted && e.target.closest(sel)) { state.taps++; state.event = e }
    }, true)
    document.addEventListener('click', e => {
      if (e === state.event) state.inPress = state.writes
    })
  }, retry)
  const note = await editNote(page)
  await shown(page, retry)
  await page.waitForFunction(text => {
    const state = window.__saveWalk
    const matches = state.denied.filter(e => e.collection === 'weeks' && e.id.endsWith('#0') &&
      e.value && JSON.parse(e.value).d?.notes?.some(n => n.t === text))
    if (matches.length !== 1) return false
    state.key = 'raptor:weeks/' + matches[0].id
    state.value = matches[0].value
    return true
  }, note)
  judge('edit', !await page.evaluate(text => Object.values(localStorage).some(v => v.includes(text)), note), 'Refused ' + note)
  const visits = [...Array(15).fill(['inputs', 'quals']).flat(), 'logic', 'inputs']
  for (const p of visits) await visit(page, p)
  const r = await openWindow(page)
  const rows = pageRows(r)
  need(rows.length, 'No page rows')
  const expected = visits.map((p, i) => [NAMES[p], visits.indexOf(p) === i ? 'first time' : 'opened before']).slice(-30).reverse()
  judge('rows', JSON.stringify(rows.map(x => [x.label, x.tag])) === JSON.stringify(expected), JSON.stringify(rows))
  const top = await (await shown(page, '.topbar')).boundingBox()
  const box = await (await shown(page, band)).boundingBox()
  need(top && box && (await page.locator(retry).innerText()).trim() === 'Retry', 'Missing band or Retry')
  judge('clearance', r.win.y >= Math.round(Math.max(top.y + top.height, box.y + box.height)) && await hit(page, retry),
    JSON.stringify({ top, box, win: r.win }))
  await pic(page, dir, 'phone-30-rows-band')
  await press(page, retry)
  const counts = await page.evaluate(() => [window.__saveWalk.taps, window.__saveWalk.inPress])
  need(counts[0] === 1 && counts[1] != null, 'No Retry click observed')
  judge('retry', counts[1] > 0, 'Writes in the press ' + counts[1])
  await gone(page, band)
  const saved = await page.evaluate(() => {
    const { key, value } = window.__saveWalk
    return localStorage.getItem(key) === value && !localStorage.getItem('raptor:__txn')
  })
  judge('recovery', saved && (await readout(page)).open, 'Saved ' + note + ' and warning cleared')
})

// Match each completed transfer to one compressed response from this run. Only Tracker's
// own script and stylesheet count, including their transfer overhead, never Leave War's.
async function trackerDownload(page, hits) {
  const sent = hits.filter(h => /\/TrackerPage-[^/]+\.(js|css)$/.test(h.p))
  const files = await page.evaluate(() => {
    const { press, end } = window.__tw
    return performance.getEntriesByType('resource').filter(e => {
      const url = new URL(e.name)
      return url.origin === location.origin && /\/TrackerPage-[^/]+\.(js|css)$/.test(url.pathname)
    }).map(e => ({ path: new URL(e.name).pathname, body: e.encodedBodySize, transfer: e.transferSize,
      during: e.responseEnd > 0 && e.responseEnd >= press && e.responseEnd <= end }))
  })
  need(hits.some(h => /\/LeaveWarPage-[^/]+\.js$/.test(h.p) && h.st === 200 && h.n > 0),
    'No Leave War response to exclude')
  need(sent.length === files.length && ['.js', '.css'].every(ext => files.some(f => f.path.endsWith(ext))) &&
    new Set(files.map(f => f.path)).size === files.length &&
    files.every(f => f.during && f.body > 0 && Number.isFinite(f.transfer) && f.transfer > f.body && f.transfer !== 300 &&
      sent.some(h => h.p === f.path && h.st === 200 && h.n === f.body)),
    'Missing or unmatched Tracker transfers ' + JSON.stringify({ sent, files }))
  const bytes = files.reduce((sum, f) => sum + f.transfer, 0)
  return { files, tag: 'first time · downloaded ' + fileSize(bytes) }
}

scenario('W28', 'overlap ready download', DESK, async ({ page, base, srv, dir }) => {
  // Hold both responses so a fast Tracker cannot finish before the background response.
  const firstHit = srv.hits.length
  const lw = Promise.withResolvers(), tr = Promise.withResolvers()
  const held = {}
  for (const [name, gate] of [['LeaveWar', lw], ['Tracker', tr]]) {
    await page.route(new RegExp(name + 'Page-[^/]*\\.js$'), async route => {
      held[name] = { at: Date.now(), url: route.request().url() }
      await gate.promise
      await route.continue()
    })
  }
  try {
    await start(page, base)
    await until(() => held.LeaveWar, 'Leave War background request')
    need(!held.Tracker, 'Tracker already requested')
    const before = pageRows(await readout(page))
    need(!before.length, 'Unexpected rows before Tracker')
    await page.evaluate(() => {
      const root = document.getElementById('timingRoot')
      const seen = new WeakSet()
      const appearances = []
      const record = el => {
        if (!el.matches?.('.tm-r') || seen.has(el) || el.querySelector('span')?.firstChild?.textContent.trim() !== 'Tracker') return
        seen.add(el)
        appearances.push(performance.now())
      }
      const observer = new MutationObserver(changes => {
        // Include rows inserted and removed before the next observer callback.
        for (const change of changes) for (const el of change.addedNodes) {
          record(el)
          el.querySelectorAll?.('.tm-r').forEach(record)
        }
        root.querySelectorAll('.tm-r').forEach(record)
      })
      observer.observe(root, { subtree: true, childList: true, characterData: true })
      window.__holdWatch = { root, observer, appearances }
    })
    await openBy(page, 'tracker')
    await until(() => held.Tracker, 'Tracker request')
    await until(() => Date.now() - held.Tracker.at >= 6000, 'six seconds with both requests held')
    lw.resolve()
    const timing = name => page.evaluate(url => {
      const r = performance.getEntriesByType('resource').find(r => r.name === url && r.responseEnd > 0)
      return r && [r.startTime, r.responseEnd]
    }, held[name].url)
    const leave = await until(() => timing('LeaveWar'), 'Leave War response')
    const hold = await page.evaluate(() => ({ report: window.__tw.read(), ms: performance.now() - window.__tw.press }))
    need(hold.ms >= 6000 && !pageRows(hold.report).length, 'Tracker not held for six seconds without a row')
    tr.resolve()
    const ms = await outsideTime(page, 'tracker')
    const tracker = await until(() => timing('Tracker'), 'Tracker response')
    judge('overlap', leave[0] < tracker[0] && leave[1] - tracker[0] >= 6000 && leave[1] <= tracker[1],
      JSON.stringify({ leave, tracker }))
    const rows = pageRows(await waitRows(page, before, 30000, 'Tracker'))
    const appearances = await page.evaluate(() => {
      const { root, appearances } = window.__holdWatch
      return root === document.getElementById('timingRoot') ? appearances : []
    })
    need(appearances.length && appearances.every(Number.isFinite), 'No observed Tracker row')
    const shownMs = parseFloat(rows[0].value) * 1000
    judge('ready', appearances.every(t => t >= tracker[1]) && rows.length === 1 &&
      matchesTime(rows[0].value, ms) && shownMs + 50 >= hold.ms,
      JSON.stringify({ shown: rows[0].value, ms, held: hold.ms, rows: rows.length, responseEnd: tracker[1], appearances }))
    const expected = await trackerDownload(page, srv.hits.slice(firstHit))
    need(rows[0].tag.includes('downloaded '), 'Missing download reading')
    judge('download', rows[0].tag === expected.tag, JSON.stringify({ expected, row: rows[0] }))
    await pic(page, dir, 'tracker-row')
  } finally {
    lw.resolve(); tr.resolve()
    await page.unrouteAll({ behavior: 'wait' })
    await page.evaluate(() => window.__holdWatch?.observer.disconnect())
  }
})

const keysIn = (page, sel) => page.evaluate(s => !!document.activeElement?.closest(s), sel)
async function over(page, dir, key, trigger, panel) {
  await gone(page, panel)
  await press(page, trigger)
  await shown(page, panel)
  await openWindow(page)
  await shown(page, panel)
  need(await keysIn(page, WIN), 'Keys outside Timing')
  await pic(page, dir, key + '-and-timing')
  await escape(page)
  const r = await readout(page)
  const stayed = await page.locator(panel).isVisible()
  judge(key, !!r.pillBox && !r.open && stayed, 'After Escape, folded ' + !!r.pillBox + ', panel up ' + stayed)
  need(stayed, 'No panel left for the second Escape')
  await escape(page)
  await gone(page, panel)
  judge(key + '-next', !!(await readout(page)).pillBox, 'Second Escape closed ' + panel)
}
scenario('W29', 'person person-next tracker tracker-next', DESK, async ({ page, base, dir }) => {
  await start(page, base)
  await fold(page)
  await visit(page, 'leavewar')
  await over(page, dir, 'person', page.locator('#page-leavewar.on .whoedit[data-testid^="person-"]:visible').first(),
    '[data-testid="person-window"]')
  await visit(page, 'tracker')
  await over(page, dir, 'tracker', '#showAllBtn', '#showAllPanel.on')
})
scenario('W29-phone', 'tracker tracker-next', PHONE, async ({ page, base, dir }) => {
  await start(page, base)
  await visit(page, 'tracker')
  await over(page, dir, 'tracker', '#showAllTab', '#showAllPanel.on')
})

scenario('W30', 'picked released timing-first seat-next', DESK, async ({ page, base, dir }) => {
  await start(page, base)
  await visit(page, 'editsched')
  const seat = page.locator('#eWeek .seat.empty-slot[data-slot]:visible').first()
  const key = await seat.getAttribute('data-slot')
  need(key && !await page.locator('body.arming').count(), 'No unpicked seat')
  const same = '#eWeek .seat[data-slot="' + key + '"]'
  await press(page, same)
  await shown(page, 'body.arming ' + same + '.armed')
  judge('picked', (await readout(page)).open && !await keysIn(page, WIN), 'Armed ' + key + ' on the week')
  await pic(page, dir, 'picked')
  await escape(page)
  await shown(page, same)
  judge('released', !await page.locator('body.arming, #eWeek .armed').count() && (await readout(page)).open,
    'Seat ' + key + ' still present, armed count ' + await page.locator('#eWeek .armed').count())
  await pic(page, dir, 'after-escape')
  await fold(page)
  await press(page, same)
  const armed = 'body.arming ' + same + '.armed'
  await shown(page, armed)
  await openWindow(page)
  await shown(page, armed)
  need(await keysIn(page, WIN), 'Keys did not enter Timing after picking ' + key)
  await escape(page)
  await shown(page, PILL)
  const stayed = await page.locator(armed).isVisible()
  judge('timing-first', stayed && !(await readout(page)).open, key + ' still picked after folding ' + stayed)
  need(stayed, 'No seat left for the second Escape')
  await escape(page)
  await shown(page, same)
  judge('seat-next', !await page.locator('body.arming, #eWeek .armed').count() && !!(await readout(page)).pillBox,
    'Second Escape on ' + key)
})

scenario('W31', 'tab enter escape again close', PHONE, async ({ page, base, dir }) => {
  await start(page, base)
  const tabs = await tabTo(page, PILL)
  judge('tab', await keysIn(page, PILL), tabs + ' Tabs to the button')
  for (const key of ['enter', 'again']) {
    await page.keyboard.press('Enter')
    await shown(page, WIN)
    judge(key, await keysIn(page, WIN), 'Enter opened Timing, focus ' + await page.evaluate(() => document.activeElement.className))
    if (key === 'enter') {
      await escape(page)
      await shown(page, PILL)
      judge('escape', await keysIn(page, PILL) && !(await readout(page)).open, 'Folded by Escape')
    }
  }
  const n = await tabTo(page, X)
  await page.keyboard.press('Enter')
  await shown(page, PILL)
  judge('close', await keysIn(page, PILL) && !(await readout(page)).open, n + ' Tabs to close, folded by Enter')
  await pic(page, dir, 'folded-keys-on-button')
})

scenario('W32', 'viewsched editsched', DESK, async ({ page, base, dir }) => {
  await start(page, base)
  for (const [p, week] of [['viewsched', '#vWeek'], ['editsched', '#eWeek']]) {
    if (p === 'editsched') await visit(page, p)
    await openWindow(page)
    const observations = {}
    for (const state of ['open', 'folded']) {
      if (state === 'folded') await fold(page)
      await shown(page, '#hscroll.on')
      observations[state] = [await hit(page, '#hsL'), await hit(page, '#hsR')]
      await pic(page, dir, p + '-' + state)
    }
    const move = async sel => {
      const from = await page.locator(week).evaluate(e => {
        window.__weekStopped = false
        e.addEventListener('scrollend', () => { window.__weekStopped = true }, { once: true })
        return e.scrollLeft
      })
      await press(page, sel)
      await page.waitForFunction(() => window.__weekStopped)
      return [from, await page.locator(week).evaluate(e => e.scrollLeft)]
    }
    const right = await move('#hsR'), left = await move('#hsL')
    judge(p, right[1] > right[0] && left[1] < left[0], JSON.stringify({ ...observations, right, left }))
  }
}, { record: true })
for (const [width, height] of [[768, 1024], [800, 600]]) {
  scenario('W32-signin-' + width, 'username password submit', { viewport: { width, height } }, async ({ page, base, dir }) => {
    await page.goto(base + '/?timing')
    await shown(page, WIN + ', ' + PILL)
    await shown(page, '#luser')
    for (const [key, sel] of [['username', '#luser'], ['password', '#lpass'], ['submit', '#loginForm button[type=submit]']]) {
      judge(key, await hit(page, sel), sel + ' at ' + width + '×' + height)
    }
    await pic(page, dir, 'signin')
  })
}
await walk('walk-part4', 'W27 W28 W29 W29-phone W30 W31 W32 W32-signin-768 W32-signin-800')
