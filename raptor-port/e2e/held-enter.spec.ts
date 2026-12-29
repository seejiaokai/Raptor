/* ONE ENTER, ONE PRESS, IN A REAL BROWSER ([HELD-KEY-MOVES]; the plan docs/superpowers/plans/2026-12-30-one-enter-one-press-build.md, Task 4;
   the rule: src/ui/escape.ts). Enter held longer than D4416's half second is one press: it never answers the question it raised (D287 (3)), never
   saves or clears a second time, and a fresh press always works. A second `keyboard.down` with no `up` between is a true repeat: the browser
   marks it so and presses the button again, which no unit test does.
   WHAT MUST NOT HAPPEN IS LOOKED FOR AFTER EVERY REPEAT, never only at the end: a thing deleted and put back, or a window shut and opened
   again, ends where it began.
   The Input window's questions (D3413, D4761): inputs-shared-delete.spec.ts. The Leave War's: held-enter-leavewar.spec.ts. */
import { expect, test, type Page } from '@playwright/test'
import { go, login, openTracker, pickDate } from './app'

/* one long press: the first down, then `more` repeats at a keyboard's own pace; `each` looks after every one */
const hold = async (page: Page, { key = 'Enter', more = 16, each = async () => {} }: { key?: string; more?: number; each?: (n: number) => Promise<void> } = {}) => {
  await page.keyboard.down(key); await each(0)
  for (let n = 1; n <= more; n++) { await page.waitForTimeout(40); await page.keyboard.down(key); await each(n) }
}
/* let go, and wait past half a second: a fresh press must count also once D4416 is built */
const letGo = async (page: Page, key = 'Enter') => { await page.keyboard.up(key); await page.waitForTimeout(600) }
const CLOCK = new Date('2026-07-06T09:00:00+08:00'), TODAY = '2026-07-06', OFF = '2026-07-29'
const WEEK = '#eWeek .day[data-day="0"]'

test.use({ viewport: { width: 1536, height: 864 } })
test.beforeEach(async ({ page }) => { test.setTimeout(90_000); await page.clock.setFixedTime(CLOCK) })

async function admin(page: Page, cat: string) {
  await page.evaluate(() => (window as any).go('admin'))
  await page.waitForFunction(() => (window as any).CURPAGE === 'admin')
  await page.locator('#page-admin .adm-cat', { hasText: cat }).first().click()
}
/* what is typed in one of the week's boxes, and saved with Enter */
async function edit(page: Page, key: string, words: string) {
  const el = page.locator(`#eWeek [data-txt="${key}"]`)
  await el.scrollIntoViewIfNeeded(); await el.click(); await page.keyboard.press('Control+a'); await page.keyboard.type(words); await page.keyboard.press('Enter')
  await expect.poll(() => page.evaluate(k => (window as any).txtGet(k), key)).toBe(words)
}
const history = (page: Page) => page.evaluate(() => (window as any).ELOG.rows.map((r: any) => r.lineId) as string[])

for (const archived of [false, true]) test(`D287 (3): Enter held on an ${archived ? 'archived person\'s' : 'active person\'s'} Delete only asks; a fresh one deletes him`, async ({ page }) => {
  await login(page); await admin(page, 'Users')
  await page.locator('#accList [data-person="rocky"] .acc-tap').click()
  if (archived) {
    await page.click('#accEdArchive'); await page.click('#accArchToggle')
    await page.locator('#accArchList [data-person="rocky"] .acc-tap').click()
  }
  const btn = archived ? '#accArDel' : '#accEdDel', his = `${archived ? '#accArchList' : '#accList'} [data-person="rocky"]`, del = page.locator(btn), row = page.locator(his)
  /* read as they stand, never waited for: a button that has gone is a fault */
  const now = () => page.evaluate(([b, r]) => [document.querySelector(b!)?.textContent ?? null, document.querySelectorAll(r!).length], [btn, his])
  await del.focus()
  await hold(page, { each: async n => { expect(await now(), `held, ${n}`).toEqual(['Tap again to delete Hex', 1]) } })
  await letGo(page); await expect(del).toHaveText('Tap again to delete Hex')
  await page.keyboard.press('Enter'); await expect(row, 'a second press of its own').toHaveCount(0)
})

test('Admin → Data: Enter held on "Clear edit history…" only asks and clears nothing; a fresh one clears (D287 (3)\'s own reason: a second press)', async ({ page }) => {
  await login(page); await go(page, 'editsched')
  await edit(page, 'fr:0.0.0.0', 'one'); await edit(page, 'fr:0.0.0.1', 'two')
  await admin(page, 'Data')
  await page.selectOption('#admLogMode', 'on'); await pickDate(page, '#admLogDate', TODAY)
  const before = await history(page), log = page.locator('#admLog')
  expect(before.length, 'the premise').toBeGreaterThanOrEqual(2)
  await log.focus()
  await hold(page, { each: async n => { expect([(await log.textContent())!.replace(/\d+/, 'n'), await history(page)], `held, ${n}`).toEqual(['Tap again to clear n entries', before]) } })
  await letGo(page); expect(await history(page)).toEqual(before)
  await page.keyboard.press('Enter'); await expect(log).toHaveText('Clear edit history…')
  const after = await history(page)
  expect([after.filter(id => before.includes(id)), after.length], 'those lines gone, one new one saying so').toEqual([[], 1])
})
test('Admin → Data: Enter held on "Clear old clutter…" the same', async ({ page }) => {
  await login(page)
  /* a day's title three weeks off: the week in view is never cleared */
  await go(page, 'inputs'); if (await page.locator('#inCalBtn[aria-pressed="false"]').count()) await page.click('#inCalBtn')
  await page.click(`#inpCal [data-icday="${OFF}"]`); await page.fill('#icRmkEdit', 'Sports day'); await page.locator('#icRmkEdit').press('Enter')
  await expect(page.locator(`#inpCal [data-ichead="${OFF}"]`)).toContainText('Sports day')
  await admin(page, 'Data')
  await page.selectOption('#admWipeMode', 'on'); await pickDate(page, '#admWipeDate', OFF)
  const wipe = page.locator('#admWipe'); await wipe.focus()
  await hold(page, { each: async n => { expect(await wipe.textContent(), `held, ${n}`).toBe('Tap again to clear 1 item') } })
  await letGo(page); await page.keyboard.press('Enter'); await expect(wipe).toHaveText('Clear old clutter…')
  await expect(page.locator('#toastEl')).toHaveText('Cleared 1 item')
  /* the form still holds its two picks, so leaving asks first */
  await page.evaluate(() => (window as any).go('inputs')); await page.click('[data-testid="discard-go"]')
  await expect(page.locator(`#inpCal [data-ichead="${OFF}"]`)).not.toContainText('Sports day')
})

/* (green before the rule: what must go on working) */
test('Help: Enter held in "What happened" makes line after line', async ({ page }) => {
  await login(page); await page.evaluate(() => (window as any).go('help'))
  const box = page.locator('#bugText'); await box.fill('one'); await box.press('End')
  await hold(page); await letGo(page)
  await expect(box).toHaveValue('one' + '\n'.repeat(17))
})

/* (green before the rule: Shift+Enter must go on making lines, and a box left at the first Enter has no keys to save again with) */
test('a note on Edit Schedule: Shift+Enter held makes lines; Enter held saves it once', async ({ page }) => {
  await login(page); await go(page, 'editsched')
  const note = page.locator('#eWeek [data-txt="pn:0"]').first(), saved = () => page.evaluate(() => String((window as any).txtGet('pn:0') ?? ''))
  await note.scrollIntoViewIfNeeded(); await note.click(); await page.keyboard.press('Control+a'); await page.keyboard.type('word')
  const was = await saved(), lines = (await history(page)).length
  const tall = () => note.evaluate(e => e.getBoundingClientRect().height), one = await tall()
  await page.keyboard.down('Shift'); await hold(page, { more: 6, each: async n => { expect(await saved(), `held, ${n}`).toBe(was) } }); await letGo(page); await page.keyboard.up('Shift')
  expect(await tall(), 'lines were made').toBeGreaterThan(one * 3)
  await hold(page, { each: async n => { expect([(await saved()).startsWith('word'), (await history(page)).length], `held, ${n}`).toEqual([true, lines + 1]) } })
  await letGo(page); expect((await history(page)).length).toBe(lines + 1)
})

test('the Tracker: Enter held in Find goes round the matches; held on an event it opens the marking window once and marks nothing (D980); a fresh one marks', async ({ page }) => {
  await openTracker(page)
  const find = page.locator('#hSearch'), stat = page.locator('#hSearchStat')
  if (!(await find.isVisible())) await page.click('#hSearchBtn')
  await find.fill('ST'); await expect(stat).toHaveText(/^1 of \d+$/)
  const of = +(await stat.textContent())!.split(' of ')[1]!
  expect(of, 'the premise').toBeGreaterThan(4)
  /* (this half green before the rule) */
  await hold(page, { more: 3, each: async n => { await expect(stat, `held, ${n}`).toHaveText(`${n + 2} of ${of}`) } })
  await letGo(page); await page.keyboard.press('Escape')

  await page.evaluate(() => {
    const w = window as any; w.opened = 0
    new MutationObserver(ms => { for (const m of ms) for (const x of m.addedNodes) if ((x as Element).id === 'pop' || (x as Element).querySelector?.('#pop')) w.opened++ }).observe(document.body, { childList: true, subtree: true })
  })
  const marks = () => page.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([k]) => /track|ocu|trk/i.test(k)).sort()))
  await page.locator('#board').focus()
  const was = await marks(), pop = page.locator('#pop')
  await hold(page, { each: async n => {
    if (!n) await expect(pop).toBeVisible()
    expect([await pop.count(), await page.evaluate(() => (window as any).opened), await marks() === was], `held, ${n}`).toEqual([1, 1, true])
  } })
  await letGo(page)
  await expect(pop.locator('button[data-g="0"]'), 'the keys inside').toBeFocused()
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter')
  await expect.poll(async () => await marks() === was).toBe(false)
})

/* Ranger's two briefs on one day, the Inputs list in view */
async function twoBriefs(page: Page) {
  await login(page, 'user'); await go(page, 'inputs')
  if (await page.locator('#inListBtn[aria-pressed="false"]').count()) await page.click('#inListBtn')
  const file = async (title: string) => {
    await page.click('#inNew'); await page.selectOption('#inpEditType', 'Meeting')
    await page.click(`#inpEdCal [data-iso="${OFF}"]`); await page.click(`#inpEdCal [data-iso="${OFF}"]`)
    await page.fill('#inpEditOwnTitle', title); await page.click('#inpEditSave'); await expect(page.locator('[data-testid="win-inputedit"]')).toHaveCount(0)
  }
  await file('First brief'); await file('Second brief')
}
test('Space held on a heading of the Inputs list sorts it once (D1719); on a button it acts once, at the let-go', async ({ page }) => {
  await twoBriefs(page)
  const head = page.locator('th[data-sort]').filter({ visible: true }).nth(1), sort = () => head.getAttribute('aria-sort'), was = await sort()
  await head.focus(); let turned: string | null = null
  await hold(page, { key: 'Space', each: async n => { if (!n) turned = await sort(); expect([await sort(), await sort() === was], `held, ${n}`).toEqual([turned, false]) } })
  await letGo(page, 'Space'); expect(await sort(), 'turned once').toBe(turned)

  /* (green before the rule) */
  const cal = page.locator('#inCalBtn'); await cal.focus()
  await hold(page, { key: 'Space', each: async n => { expect(await cal.getAttribute('aria-pressed'), `held, ${n}`).toBe('false') } })
  await letGo(page, 'Space'); await expect(cal).toHaveAttribute('aria-pressed', 'true')
})
test('Space held on another input\'s card, words typed in the window (D3413): the question stands, held and let go; then spaces are typed in Remarks', async ({ page }) => {
  await twoBriefs(page); await page.click('#inCalBtn')
  await page.locator(`#inpCal [data-icday="${OFF}"]`).press('Enter')   // by the keys: a mouse meets the inputs' own bars
  const card = (title: string) => page.locator('[data-testid^="idy-row-"]').filter({ hasText: title }).locator('[data-testid="idy-open"]').first()
  await card('First brief').click(); await page.locator('#inpEditRmk').fill('draft')
  const ask = page.locator('[data-testid="inped-swap"]')
  await card('Second brief').focus()
  await hold(page, { key: 'Space', each: async n => { if (!n) await expect(ask).toBeVisible(); expect(await ask.count(), `held, ${n}`).toBe(1) } })
  await letGo(page, 'Space'); await expect(ask, 'the let-go answers nothing either').toBeVisible(); await expect(ask.locator('.abtn.primary')).toBeFocused()
  await page.keyboard.press('Space'); await expect(ask, 'a fresh one is "Keep editing"').toHaveCount(0)
  await expect(page.locator('#inpEditOwnTitle')).toHaveValue('First brief')
  const rmk = page.locator('#inpEditRmk'); await rmk.focus(); await rmk.press('End')
  await hold(page, { key: 'Space', more: 4 }); await letGo(page, 'Space'); await expect(rmk).toHaveValue('draft     ')
})

/* ONE FRESH PRESS, IN TWO HALVES: a control hears the key go down, then the browser does its own half (a button pressed, a line, a space) on
   whatever has the keys BY THEN. The app had two places at fault: the Leave War's rename (held-enter-leavewar.spec.ts) and a cancel reason
   changed on the Scheduler Board (below). Here a box of the test's own, for the next one built: it moves the keys at once, a step later, or keeps the key from the page, and never stops the browser */
test('one fresh Enter, or Space, does nothing to what it moved the keys to; where they stay, the browser does its half', async ({ page }) => {
  await login(page)
  await page.evaluate(() => {
    const at = document.createElement('div'); at.id = 'planted'; at.style.cssText = 'position:fixed;left:0;top:0;z-index:99999'
    at.innerHTML = '<input id="pFrom"><button id="pBtn">0</button><textarea id="pLong"></textarea><input id="pLine">'
    document.body.append(at)
    const el = (id: string) => document.getElementById(id)!, plant = { to: '', how: '', changes: 0 };
    (window as any).plant = plant
    el('pBtn').addEventListener('click', e => { const b = e.currentTarget as HTMLElement; b.textContent = String(+b.textContent! + 1) })
    el('pFrom').addEventListener('change', () => { plant.changes++ })
    el('pFrom').addEventListener('keydown', e => {
      const { to, how } = plant; if (!to) return
      if (how === 'kept from the page') e.stopPropagation()
      if (how === 'a step later') void Promise.resolve().then(() => { el(to).focus() }); else el(to).focus()
    })
  })
  const read = () => page.evaluate(() => ['pBtn', 'pLong', 'pLine'].map(id => { const e = document.getElementById(id) as HTMLInputElement; return e.value || e.textContent }))
  const from = page.locator('#pFrom')
  for (const how of ['at once', 'a step later', 'kept from the page']) for (const [key, to] of [['Enter', 'pBtn'], ['Enter', 'pLong'], ['Space', 'pBtn'], ['Space', 'pLong'], ['Space', 'pLine']] as const) {
    await page.evaluate(([to, how]) => { Object.assign((window as any).plant, { to, how }) }, [to, how])
    const was = await read(); await from.focus(); await page.keyboard.press(key)
    await expect(page.locator('#' + to), 'the premise: the keys were moved').toBeFocused()
    expect.soft(await read(), `${key}, moved ${how} to ${to}`).toEqual(was)
  }
  /* (green before the rule) */
  await page.evaluate(() => { (window as any).plant.to = '' })
  await from.fill(''); await from.pressSequentially('word'); await page.keyboard.press('Enter')
  expect(await page.evaluate(() => (window as any).plant.changes), 'the browser says "changed" at Enter: how a Logic box saves').toBe(1)
  await page.keyboard.press('Space'); await expect(from).toHaveValue('word ')
  const btn = page.locator('#pBtn'), long = page.locator('#pLong'), n = +(await btn.textContent())!
  await btn.focus(); await page.keyboard.press('Enter'); await page.keyboard.press('Space'); await expect(btn).toHaveText(String(n + 2))
  await long.fill(''); await page.keyboard.press('Enter'); await expect(long).toHaveValue('\n')
})
/* (green before the rule: these two save by a fresh Enter that no box stops, the first by the browser's own half) */
test('a fresh Enter in a Logic box, and in the cancel reason, still saves, once', async ({ page }) => {
  await login(page); await go(page, 'logic'); await page.click('#lgEdit')
  const box = page.locator('#lgBody input[data-lgset="reportLead"]'), lead = () => page.evaluate(() => (window as any).VCONF.reportLead as number)
  await box.fill('1h10'); await box.press('Enter'); await expect.poll(lead).toBe(70)
  await page.click('#lgDone')
  await go(page, 'editsched'); await page.evaluate(() => (window as any).openScheduler(0))
  const cx = page.locator('#sbBoard [data-lcx]').filter({ visible: true }).first(), was = (await history(page)).length
  await cx.scrollIntoViewIfNeeded(); await cx.click(); await page.fill('#cxReason', 'WX'); await page.keyboard.press('Enter'); await page.waitForTimeout(600)
  await expect(page.locator('#cxPop')).toBeHidden(); expect((await history(page)).length).toBe(was + 1)
  await expect(cx).toHaveClass(/\bon\b/)
})

/* the line is cancelled already, so the board is not drawn again: CX itself has the keys back, and the browser's half of that Enter pressed it */
test('the reason of a cancelled line changed on the Scheduler Board: one Enter, fresh or held, saves it once and the window stays closed', async ({ page }) => {
  await login(page); await go(page, 'editsched'); await page.evaluate(() => (window as any).openScheduler(0))
  const cx = page.locator('#sbBoard [data-lcx]').filter({ visible: true }).first(), box = page.locator('#cxReason'), pop = page.locator('#cxPop')
  await cx.scrollIntoViewIfNeeded(); await cx.click(); await box.fill('WX'); await page.click('#cxSave'); await expect(pop).toBeHidden()
  const reason = () => page.evaluate(() => { const [d, w, f, a] = document.querySelector<HTMLElement>('#sbBoard [data-lcx]')!.dataset.lcx!.split('.').map(Number); return (window as any).DAYS[d!].waves[w!].formations[f!].aircraft[a!].cxr as string })
  expect(await reason(), 'the premise').toBe('WX')
  const lines = (await history(page)).length
  /* read as they stand: the window up or not, the reason kept, the lines of history */
  const now = async () => [await pop.isVisible(), await reason(), (await history(page)).length]

  await cx.click(); await box.fill('Crew sick'); await page.keyboard.press('Enter')
  expect(await now()).toEqual([false, 'Crew sick', lines + 1])
  await page.waitForTimeout(600); expect(await now(), 'and still').toEqual([false, 'Crew sick', lines + 1]); await expect(cx, 'the keys back on it').toBeFocused()

  await page.keyboard.press('Enter'); await expect(box, 'a press of its own').toHaveValue('Crew sick'); await box.fill('No jet')
  await hold(page, { each: async n => { expect(await now(), `held, ${n}`).toEqual([false, 'No jet', lines + 2]) } })
  await letGo(page); expect(await now()).toEqual([false, 'No jet', lines + 2])
})

/* (green before the rule: the button goes as it is pressed, so a repeat finds nothing. It stands guard over what a publish may one day open) */
test('Enter held on "Publish day": one version goes out, and nothing it opens is answered', async ({ page }) => {
  await login(page); await go(page, 'editsched')
  for (const role of ['cur', 'sked', 'plan', 'appr']) {
    const sel = page.locator(`${WEEK} select[data-sign="${role}"][data-signday="0"]`).first()
    const opts = await sel.locator('option').evaluateAll(os => os.map(o => (o as HTMLOptionElement).value).filter(Boolean))
    await sel.selectOption(opts[0]!)
  }
  const pub = page.locator(`${WEEK} [data-beak="0"]`).first(); await pub.focus()
  const said = await history(page), look = () => page.evaluate(() => ({ ok: (window as any).dayApproved(0), als: (window as any).SCHED.als.length, up: document.querySelectorAll('[role="dialog"]:not([hidden]), [role="alertdialog"]').length }))
  let first: Awaited<ReturnType<typeof look>> | null = null
  await hold(page, { each: async n => { first ??= await look(); expect(await look(), `held, ${n}`).toEqual(first) } })
  await letGo(page)
  expect(first).toMatchObject({ ok: true, als: 0 }); expect((await history(page)).filter(id => !said.includes(id)).length).toBeLessThanOrEqual(1)
  await expect(page.locator(`${WEEK} .verchip`).first()).toContainText('ORIG')
})

test('Enter held on Undo takes back one change: a button that steps, steps once', async ({ page }) => {
  await login(page); await go(page, 'editsched')
  const K = ['fr:0.0.0.0', 'fr:0.0.0.1', 'fr:0.0.1.0'], read = () => page.evaluate(ks => ks.map(k => String((window as any).txtGet(k) ?? '')), K), was = await read()
  for (const [i, k] of K.entries()) await edit(page, k, `remark ${i}`)
  await page.locator('#undoBtn').focus()
  await hold(page, { each: async n => { expect(await read(), `held, ${n}`).toEqual(['remark 0', 'remark 1', was[2]]) } })
  await letGo(page); await page.keyboard.press('Enter'); await expect.poll(read, 'a fresh one, one more').toEqual(['remark 0', was[1], was[2]])
})
test('Enter held on the Excel button saves one file', async ({ page }) => {
  await login(page); await go(page, 'editsched')
  let files = 0; page.on('download', () => { files++ })
  await page.locator('#exportSched').focus(); await hold(page); await letGo(page); await page.waitForTimeout(500)
  expect(files).toBe(1)
})
