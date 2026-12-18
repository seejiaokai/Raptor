/* Timing walk part 3. ONLY=W19 runs the Timing case, W19-without the same actions with no switch.
   W21 now runs independently on desktop and phone. */
import {
  scenario, walk, fresh, DESK, PHONE, WIN, PILL, X, BOARD, DONE, EDITOR, NAMES,
  start, signIn, replaced, outsideTime, visit, navigate, readout, pageRows, waitRows,
  openWindow, fold, shown, gone, press, hit, escape, pic, frames, until, need, judge,
  allAvailDay, board, done, inputBar, drag,
} from './timing-walk-lib.mjs'

const AVAIL = '.availwin:not([hidden])'
const CHANGES = '.chgwin:not([hidden])'
const BELL = '[data-testid="bell-list"]'
const CHIP = '[data-testid="open-chip"]'
const DATES = '[data-testid="open-dates"]'
const keysIn = page => page.evaluate(() => !!document.activeElement?.closest('.timingwin'))
const opened = async page => (await readout(page)).open
const describe = x => JSON.stringify(x)

scenario('W18', 'off open folded', DESK, async ({ base, ctx }) => {
  for (const mode of ['off', 'open', 'folded']) {
    const { page, ctx: trial } = await fresh(ctx.browser(), DESK, { cpu: 4 })
    await start(page, base, 'ad', mode === 'off' ? '' : '?timing')
    if (mode === 'folded') await fold(page)
    const times = { editsched: [], viewsched: [] }
    for (let i = 0; i <= 5; i++) for (const p of Object.keys(times)) {
      const ms = await visit(page, p)
      const r = await readout(page)
      need(mode === 'off' ? !r.root : mode === 'open' ? r.open : !!r.pill, 'Wrong Timing state ' + mode)
      if (i) times[p].push(ms)
    }
    const samples = Object.entries(times).map(([p, values]) => {
      need(values.length === 5, 'Missing sample ' + p)
      const sorted = [...values].sort((a, b) => a - b)
      return { p, values, median: sorted[2], spread: sorted[4] - sorted[0] }
    })
    judge(mode, samples.length === 2, describe(samples))
    await trial.close()
  }
}, { record: true })

async function openBellList(page) {
  // Higher priorities can consume the tap. Wait for the destination and retry only a known transition.
  for (let n = 0; n < 4; n++) {
    const current = await page.locator('.page.on').getAttribute('id')
    const lit = await page.locator('#notifyBell').evaluate(e => e.classList.contains('on'))
    await press(page, '#notifyBell')
    await frames(page)
    if (await page.locator(BELL).isVisible()) return
    const next = await page.locator('.page.on').getAttribute('id')
    const cleared = lit && !await page.locator('#notifyBell.on').count()
    need(cleared || (current !== next && ['page-admin', 'page-help', 'page-inputs'].includes(next)), 'Bell list did not open')
    console.log('Bell priority', current, next, 'light cleared', cleared)
    if (next === 'page-inputs') {
      await shown(page, EDITOR)
      await escape(page)
      await gone(page, EDITOR)
    }
  }
  throw Error('Bell never opened the list')
}

// Find a genuinely exposed part of the requested surface, excluding controls.
async function blank(page, sel) {
  const point = await (await shown(page, sel)).evaluate(el => {
    const r = el.getBoundingClientRect()
    for (let y = Math.max(0, r.top) + 5; y < Math.min(innerHeight, r.bottom); y += 8) {
      for (let x = Math.max(0, r.left) + 5; x < Math.min(innerWidth, r.right); x += 8) {
        const e = document.elementFromPoint(x, y)
        if (e && el.contains(e) && !e.closest('button, a, input, select, label, summary, [role=button], [contenteditable], [data-day], [data-icday], .ib-bar, .ib-week, .win-tools, .win-x')) return [x, y]
      }
    }
  })
  need(point, 'No exposed area of ' + sel)
  await page.mouse.click(...point)
  await frames(page)
  return point
}

for (const enabled of [true, false]) {
  const id = enabled ? 'W19' : 'W19-without'
  scenario(id, 'plain search avail changes bell board editor dates' + (enabled ? ' timing-first' : ''), DESK, async ({ page, base, dir }) => {
    const same = async () => {
      const r = await readout(page)
      return enabled ? r.open : !r.root
    }
    const close = async (key, sel, twice = false) => {
      await shown(page, sel)
      need(await same(), 'Timing setup changed before ' + key)
      await pic(page, dir, key)
      await escape(page)
      const closed = !await page.locator(sel).isVisible()
      const stayed = await same()
      if (twice) await escape(page)
      judge(key, closed && stayed && !await page.locator(sel).isVisible() && await same(),
        'First Escape closed ' + key + ': ' + closed + ', Timing unchanged ' + stayed + ', presses ' + (twice ? 2 : 1))
    }
    await start(page, base, 'ad', enabled ? '?timing' : '')
    const { chip } = await allAvailDay(page)
    await visit(page, 'viewsched')
    await blank(page, '#page-viewsched.on')
    need(await same() && !await keysIn(page), 'Expected keys outside Timing')
    await escape(page)
    judge('plain', await same(), 'Timing open ' + await opened(page))
    const search = await shown(page, '#searchV')
    await press(page, search)
    await page.keyboard.type('ab')
    need(await search.inputValue() === 'ab', 'No typing in week search')
    await escape(page)
    judge('search', await same() && await search.inputValue() === 'ab', 'Search after Escape "' + await search.inputValue() + '"')
    await search.fill('')
    await visit(page, 'editsched')
    await press(page, chip)
    await close('avail', AVAIL, true)
    if (enabled) {
      await press(page, chip)
      await shown(page, AVAIL)
      await blank(page, WIN)
      need(await keysIn(page) && await page.locator(AVAIL).isVisible(), 'Both windows and keys in Timing required')
      await escape(page)
      await shown(page, PILL)
      const still = await page.locator(AVAIL).isVisible()
      await escape(page)
      judge('timing-first', still && !await page.locator(AVAIL).isVisible() && !await opened(page), 'ALL AVAIL survived first Escape ' + still)
      await openWindow(page)
    }
    await press(page, '#histBtn')
    await close('changes', CHANGES)
    await openBellList(page)
    await close('bell', BELL)
    await board(page, 5)
    await close('board', BOARD, true)
    await visit(page, 'inputs')
    const open = await inputBar(page)
    await open()
    await close('editor', EDITOR)
    await visit(page, 'leavewar')
    await press(page, CHIP)
    await close('dates', DATES)
  })
}

for (const [suffix, size] of [['desk', DESK], ['phone', PHONE]]) {
  const phone = size === PHONE
  scenario('W20-' + suffix, 'board folded done windows sheet' + (phone ? ' drawer' : ''), size, async ({ page, base, dir }) => {
    await start(page, base)
    await openWindow(page)
    const { chip } = await allAvailDay(page)
    if (phone) {
      await press(page, '#burger')
      await shown(page, '#drawer.open')
      const over = await (await shown(page, X)).evaluate(e => {
        const b = e.getBoundingClientRect()
        return !!document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)?.closest('#drawer.open')
      })
      await pic(page, dir, 'drawer-over')
      await press(page, '#drawer.open', { position: { x: size.viewport.width - 5, y: 200 } })
      await gone(page, '#drawer.open')
      judge('drawer', over && await opened(page), 'Menu above Timing ' + over)
    }
    // Open a different day from the one we filled. The date and Done work even on an empty day.
    const date = await board(page, 6)
    judge('board', await hit(page, X), 'Board ' + date + ', Timing open ' + await opened(page))
    await pic(page, dir, 'over-the-board')
    await fold(page)
    const pill = await hit(page, PILL), doneHit = await hit(page, DONE)
    await pic(page, dir, 'folded-on-the-board')
    await openWindow(page)
    await shown(page, DONE)
    await fold(page)
    judge('folded', pill && doneHit && await hit(page, DONE), 'Corner hit ' + pill + ', Done hit ' + doneHit)
    await done(page)
    judge('done', !!await page.locator('#schedBoard[hidden]').count(), 'Done closed ' + date)
    if (!phone) await openWindow(page)
    await press(page, chip)
    const ax = AVAIL + ' .win-x'
    const inFront = await hit(page, ax)
    await pic(page, dir, 'avail')
    if (phone) {
      const owner = await (await shown(page, PILL)).evaluate(e => {
        const b = e.getBoundingClientRect()
        return !!document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)?.closest('.availwin')
      })
      await press(page, ax)
      await gone(page, AVAIL)
      await openWindow(page)
      judge('windows', inFront && owner && await opened(page), 'ALL AVAIL above button ' + owner + ', close hit ' + inFront)
    } else {
      const point = await blank(page, WIN)
      need(await keysIn(page), 'Timing did not receive the press')
      const still = await hit(page, ax)
      const behind = await page.evaluate(() => +getComputedStyle(document.querySelector('.timingwin')).zIndex <
        +getComputedStyle(document.querySelector('.availwin:not([hidden])')).zIndex)
      await pic(page, dir, 'timing-pressed-stays-behind')
      await press(page, ax)
      await gone(page, AVAIL)
      const free = await hit(page, X)
      await fold(page)
      judge('windows', inFront && still && behind && free, describe({ point, inFront, still, behind, free }))
      await openWindow(page)
    }
    await pic(page, dir, 'timing-after-avail')
    await visit(page, 'leavewar')
    await press(page, CHIP)
    await shown(page, DATES)
    await shown(page, '.sheetscrim.raised')
    const close = DATES + ' [data-testid="open-dates-close"]'
    const free = await hit(page, close)
    const covered = await (await shown(page, X)).evaluate(e => {
      const b = e.getBoundingClientRect()
      return !!document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)?.closest('.sheetscrim.raised, [data-testid="open-dates"]')
    })
    await pic(page, dir, 'lw-sheet')
    await press(page, close)
    await gone(page, DATES)
    judge('sheet', covered && free && await opened(page), describe({ free, covered }))
  })

  scenario('W21-' + suffix, 'month restore close', size, async ({ page, base, dir }) => {
    await start(page, base)
    await visit(page, 'leavewar')
    await openWindow(page)
    await press(page, CHIP)
    await shown(page, DATES)
    const target = page.locator(DATES + ' [data-month-ix]:enabled:is([data-state="open"],[data-state="closed"])').first()
    await target.waitFor()
    const id = await target.getAttribute('data-testid')
    const month = page.getByTestId(id)
    const before = await month.getAttribute('data-state')
    const after = before === 'open' ? 'closed' : 'open'
    const toggle = async (key, state) => {
      await press(page, month)
      await shown(page, '[data-testid="' + id + '"][data-state="' + state + '"]')
      judge(key, await month.getAttribute('aria-pressed') === String(state === 'open') && await opened(page), id + ' ' + state)
    }
    await toggle('month', after)
    await pic(page, dir, 'month-changed')
    await toggle('restore', before)
    await escape(page)
    await gone(page, DATES)
    judge('close', await opened(page), 'Timing open ' + await opened(page))
  })
}

// W23. A known waiting request gives the bell a specific destination independent of list order.
scenario('W23-admin', 'top keyboard admin member bell', DESK, async ({ base, page, dir }) => {
  // Seed through the form before the admin signs in. No access is granted.
  await page.goto(base + '/?timing')
  await page.fill('#luser', 'walkkite')
  await page.fill('#lpass', 'x')
  await press(page, '#loginForm button[type=submit]')
  await page.fill('#accCs', 'TwKite')
  await page.selectOption('#accSeat', 'GND')
  await press(page, '#accSend')
  await shown(page, '#accessWaiting #accAsked')
  await replaced(page, '#accOut')
  await signIn(page)
  await outsideTime(page, 'viewsched')
  await shown(page, '#notifyBell.on')
  await shown(page, '#topnav [data-page="admin"] .navbadge')
  const door = async (key, target, control) => {
    const before = pageRows(await readout(page))
    await press(page, control)
    await shown(page, '#page-' + target + '.on')
    const rows = pageRows(await waitRows(page, before, 30000, NAMES[target]))
    judge(key, rows.length === before.length + 1 && rows[0].label === NAMES[target], describe(rows[0]))
  }
  await door('bell', 'admin', '#notifyBell')
  await page.locator('#admWaiting').filter({ hasText: /TwKite/i }).waitFor()
  await pic(page, dir, 'bell-users')
  for (const [key, p, route] of [['top', 'quals'], ['keyboard', 'logic', 'key'], ['admin', 'admin']]) {
    const { top } = await navigate(page, p, route)
    judge(key, top.label === NAMES[p], describe(top))
  }
  await navigate(page, 'editsched')
  await door('member', 'viewsched', '#roleBadge.admin')
  await shown(page, '#roleBadge:not(.admin)')
  await press(page, '#roleBadge')
  await shown(page, '#roleBadge.admin')
})
scenario('W23-back', 'back', DESK, async ({ page, base }) => {
  await page.goto(base + '/?previous')
  await start(page, base)
  await navigate(page, 'quals')
  const before = page.url()
  await page.goBack()
  await shown(page, '#luser')
  need(page.url() !== before, 'Back did not navigate')
  judge('back', page.url() === base + '/?previous', before + ' → ' + page.url())
}, { record: true })

const destinations = ['inputs', 'quals', 'logic', 'leavewar', 'tracker', 'help', 'viewsched']
scenario('W23-member-phone', 'inventory ' + destinations.join(' '), PHONE, async ({ page, base }) => {
  await start(page, base, 'us')
  await openWindow(page)
  await press(page, '#burger')
  const pages = await page.locator('#drawer.open #drawerNav a[data-page]:visible').evaluateAll(es => es.map(e => e.dataset.page))
  need(pages.length && pages.some(p => p !== 'viewsched'), 'No member destinations')
  judge('inventory', describe([...pages].sort()) === describe([...destinations].sort()), pages.join(', '))
  await escape(page)
  await gone(page, '#drawer.open')
  for (const p of destinations) {
    const { top } = await navigate(page, p)
    judge(p, top.label === NAMES[p], describe(top))
  }
})

scenario('W26', 'scroll undo editor-x editor-escape outside close changes-x changes-escape tracker signout errors',
  DESK, async ({ page, base, dir, errors }) => {
  await start(page, base)
  const left = () => page.locator('#vWeek').evaluate(e => e.scrollLeft)
  const initial = await left()
  if (!await hit(page, '#hsR')) await drag(page, null, -960)
  await press(page, '#hsR')
  const moved = await until(async () => { const x = await left(); return x > initial && x }, 'week scroll')
  judge('scroll', await opened(page), 'Week moved ' + initial + ' → ' + moved)
  const { chip, entry, verifyFields, key } = await allAvailDay(page)
  await shown(page, chip)
  await pic(page, dir, 'saturday-filled')
  await press(page, '#undoBtn')
  await gone(page, chip)
  await verifyFields()
  const remaining = await page.locator(entry).locator('.seat, [data-person], [data-oilsent]').count()
  judge('undo', remaining === 0 && await opened(page), key + ' remaining seats, people and counts ' + remaining)
  await pic(page, dir, 'saturday-undo')

  await visit(page, 'inputs')
  const open = await inputBar(page)
  const close = async (key, win, byKey) => {
    await shown(page, win)
    need(await opened(page), 'Timing folded before ' + key)
    if (byKey) await escape(page)
    else await press(page, win + ' .win-x')
    await gone(page, win)
    judge(key, await opened(page), key + ' closed, Timing open ' + await opened(page))
  }
  await open()
  await close('editor-x', EDITOR, false)
  await open()
  await close('editor-escape', EDITOR, true)
  await open()
  const point = await blank(page, '#page-inputs.on')
  const wins = await page.locator('.floatwin:not(.timingwin):visible').count()
  judge('outside', wins === 1 && await page.locator(EDITOR).isVisible() && await opened(page), 'Outside ' + point + ', other windows ' + wins)
  await pic(page, dir, 'inputwin-after-press-outside')
  await close('close', EDITOR, false)
  await visit(page, 'editsched')
  for (const byKey of [false, true]) {
    await press(page, '#histBtn')
    await close(byKey ? 'changes-escape' : 'changes-x', CHANGES, byKey)
  }
  await pic(page, dir, 'edit-schedule-with-window')
  const { top } = await navigate(page, 'tracker')
  judge('tracker', top.label === 'Tracker' && await opened(page), describe(top))
  await pic(page, dir, 'tracker-with-window')
  await replaced(page, '#logout')
  judge('signout', await opened(page) && !pageRows(await readout(page)).length, 'New sign-in document at ' + page.url())
  judge('errors', !errors.length, 'Browser errors ' + errors.length)
})

await walk('walk-part3', 'W18 W19 W19-without W20-desk W20-phone W21-desk W21-phone W23-admin W23-back W23-member-phone W26')
