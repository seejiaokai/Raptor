/* ?timing part 5. Desktop and touch. Each layer must be visible and identifiable at the actual press. */
import { DESK, PHONE, WIN, PILL, X, start, visit, readout, openWindow, fold, shown, gone, press, hit, escape,
  need, pic, judge, scenario, walk } from './timing-walk-lib.mjs'

async function owner(page, sel) {
  const at = await (await shown(page, sel)).evaluate(el => {
    const r = el.getBoundingClientRect()
    const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
    return top && { hit: el.contains(top), modal: !!top.closest('#daytplModal'),
      top: top.tagName + '#' + top.id + '.' + top.className, shade: top.closest('.sheetscrim')?.className }
  })
  need(at, 'No target over ' + sel)
  return at
}

for (const [device, size] of [['desk', DESK], ['phone', PHONE]]) {
  scenario('W33-' + device, 'modal close use', size, async ({ page, base, dir }) => {
    await start(page, base)
    await visit(page, 'admin')
    const control = size === PHONE ? PILL : X
    await shown(page, control)
    await press(page, page.locator('#page-admin.on .adm-cat', { hasText: 'Squadron config' }))
    await press(page, '#admDayTpl')
    await shown(page, '#daytplModal #daytplClose')
    const at = await owner(page, control)
    judge('modal', at.modal && !at.hit, JSON.stringify(at))
    await pic(page, dir, 'box-over-timing')
    const reachable = await hit(page, '#daytplClose')
    await press(page, '#daytplClose')
    await gone(page, '#daytplModal')
    judge('close', reachable, 'Day templates closed by its own button')
    const after = await owner(page, control)
    if (size === PHONE) await openWindow(page)
    else await fold(page)
    const r = await readout(page)
    judge('use', after.hit && (size === PHONE ? r.open : !!r.pillBox), JSON.stringify(after))
    await pic(page, dir, 'timing-used-after-close')
  })

  scenario('W34-' + device, 'refusal expanded clearance', size, async ({ page, base, dir }) => {
    // Exercise the browser-backend catch path. ?nostore would select memory before even trying storage.
    await page.addInitScript(() => {
      window.__denied = 0
      Object.defineProperty(window, 'localStorage', { get() {
        window.__denied++
        throw new DOMException('Storage denied', 'SecurityError')
      } })
    })
    await start(page, base)
    const band = '.topbar > .savestat.nokeep'
    const warning = await shown(page, band)
    const denied = await page.evaluate(() => window.__denied)
    need(denied > 0 && (await warning.innerText()).includes('Not kept'), 'Storage refusal not established')
    judge('refusal', !await warning.locator('button').count(), denied + ' refused reads, Not kept visible')
    await openWindow(page)
    const r = await readout(page)
    need(r.open && r.win?.w > 0 && r.win.h > 0, 'Timing must be expanded')
    judge('expanded', !r.pillBox, JSON.stringify(r.win))
    const sample = await warning.evaluate((e, sel) => {
      const a = e.getBoundingClientRect(), b = document.querySelector(sel).getBoundingClientRect()
      const inside = a.left >= 0 && a.right <= innerWidth && a.top >= 0 && a.bottom <= innerHeight
      const separate = a.bottom <= b.top || a.right <= b.left || a.left >= b.right || a.top >= b.bottom
      let seen = 0, covered = 0
      for (let x = a.left + 4; x < a.right; x += 12) for (const y of [a.top + 3, a.top + a.height / 2, a.bottom - 3]) {
        const at = document.elementFromPoint(x, y)
        if (at) seen++
        if (!at || at.closest('#timingRoot')) covered++
      }
      return { inside, separate, seen, covered, band: a.toJSON(), window: b.toJSON() }
    }, WIN)
    need(sample.seen && sample.window.width && sample.window.height, 'No band samples or window')
    judge('clearance', sample.inside && sample.separate && !sample.covered, JSON.stringify(sample))
    await pic(page, dir, 'not-kept-band-and-window')
  })
}

const sheet = '[data-testid="open-dates"]'
const picker = sheet + ' [data-testid="od-new-picker"]'
async function calendar(page) {
  await press(page, '[data-testid="open-chip"]')
  await shown(page, sheet)
  await press(page, sheet + ' [data-testid="od-more"]')
  await shown(page, picker)
  await shown(page, sheet + ' [data-testid="od-apply"]')
}

for (const first of ['calendar', 'timing']) {
  scenario(first === 'calendar' ? 'W35-a' : 'W35-b', first === 'calendar' ? 'both first second' : 'both first',
    DESK, async ({ page, base, dir }) => {
      await start(page, base)
      await visit(page, 'leavewar')
      if (first === 'calendar') await fold(page)
      else await shown(page, WIN)
      await calendar(page)
      const target = first === 'calendar' ? PILL : WIN + ' .tm-body'
      const at = await owner(page, target)
      await pic(page, dir, 'before-press')
      need(at.hit, 'Timing press blocked by ' + JSON.stringify(at))
      await press(page, target)
      await shown(page, WIN)
      await shown(page, picker)
      need(await page.evaluate(sel => !!document.activeElement?.closest(sel), WIN), 'Keys outside Timing')
      judge('both', (await readout(page)).open, first + ' first, keys in Timing over exact days')
      await pic(page, dir, 'before-escape')
      await escape(page)
      await shown(page, sheet)
      const cal = await page.locator(picker).isVisible()
      const r = await readout(page)
      judge('first', first === 'calendar' ? !cal && r.open : cal && !!r.pillBox && !r.open,
        'Calendar ' + cal + ', Timing open ' + r.open + ', folded ' + !!r.pillBox)
      if (first === 'calendar') {
        await shown(page, WIN)
        await escape(page)
        const next = await readout(page)
        judge('second', !next.open && !!next.pillBox && await page.locator(sheet).isVisible(), 'Second Escape, folded ' + !!next.pillBox)
      }
      await pic(page, dir, 'after-escape')
    })
}
await walk('walk-part5', 'W33-desk W33-phone W34-desk W34-phone W35-a W35-b')
