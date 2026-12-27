import { test, expect, type Page, type Locator, type ElementHandle } from '@playwright/test'
import { login, go } from './app'

const typing = '[data-txt],[data-inp],[data-bfld],[data-ifld],[data-itline],[data-bombs],[data-area],[data-atime]'
const field = (page: Page, surface: string, key: string, n = 0) => page.locator(`${surface} [${surface === '#sbBoard' ? 'data-bfld' : 'data-txt'}="${key}"]`).nth(n)
async function focused(el: Locator) { await expect(el).toBeFocused(); expect(await el.evaluate(e => e.isConnected)).toBe(true) }
/* THE BOXES A PERSON CAN TYPE IN ON A SURFACE, FOUND IN ONE CALL TO THE PAGE ([CI-E2E-FLAKES-1020], 20 Oct 26). Each test
   used to ask the browser about every one of a surface's 210-odd typing elements twice (is it visible? can it be typed
   in?) — some 860 round trips before the D555 test pressed its first key — and on GitHub's slower machines that test ran
   29.4 s of its 30 (main's run of 20 Oct 26), and over it on the run that failed. The same two questions, asked inside the
   page: Playwright's own reading of "visible" (a computed visibility of visible and a box with width and height) and the
   same "can be typed in"; `ownOnly` leaves out a box inside a role question, a frozen look or a window (D597's last box).
   Document order, as the handles were. */
async function typeable(page: Page, surface: string, ownOnly = false): Promise<ElementHandle<HTMLElement>[]> {
  const list = await page.evaluateHandle(([sur, sel, own]) => {
    const vis = (e: HTMLElement) => { if (e.checkVisibility && !e.checkVisibility()) return false; if (getComputedStyle(e).visibility !== 'visible') return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
    const ok = (e: HTMLElement) => e instanceof HTMLInputElement || e instanceof HTMLTextAreaElement ? !e.disabled && !e.readOnly : e.getAttribute('contenteditable') === 'true'
    return [...document.querySelectorAll(sur as string)].flatMap(root => [...root.querySelectorAll<HTMLElement>(sel as string)])
      .filter(e => vis(e) && (!own || !e.closest('[data-role-ui],[data-role-remarks],.pv-frozen,[role="dialog"]')) && ok(e))
  }, [surface, typing, ownOnly] as const)
  const out = [...(await list.getProperties()).values()].map(h => h.asElement() as ElementHandle<HTMLElement>)
  await list.dispose()
  return out
}
async function flight(page: Page, surface: string) {
  const routes: Locator[] = [], details = ['cs','msn','rl','br','to','ld']   // D554's route, the R box before B (D1026)
  if (surface === '#sbBoard') for (let ai = 0; ai < 2; ai++) {
    routes.push(...details.map(k => field(page, surface, `ff:0.0.0.${k}`, ai)))
    routes.push(field(page, surface, `fr:0.0.0.${ai}`), page.locator(`${surface} [data-bombs="0.0.0.${ai}"]`))
  } else {
    routes.push(...details.map(k => field(page, surface, `ff:0.0.0.${k}`)))
    for (let ai = 0; ai < 2; ai++) routes.push(field(page, surface, `fr:0.0.0.${ai}`), page.locator(`${surface} [data-bombs="0.0.0.${ai}"]`))
  }
  routes.push(page.locator(`${surface} [data-area="0.0.0"]`), page.locator(`${surface} [data-atime="0.0.0"]`))
  await routes[0]!.focus()
  for (let i = 1; i < routes.length; i++) { await page.keyboard.press('Tab'); await focused(routes[i]!) }
  for (let i = routes.length - 2; i >= 0; i--) { await page.keyboard.press('Shift+Tab'); await focused(routes[i]!) }
}
async function openBoard(page: Page) {
  await page.locator('#eWeek [data-sbday="0"]').first().click()
  await expect(page.locator('#schedBoard')).toBeVisible()
}
for (const [name, viewport] of [['desktop',{width:1440,height:900}],['phone',{width:390,height:844}]] as const) {
  test.describe(`schedule Tab ${name}`, () => {
    test.use({ viewport, ...(name === 'phone' ? { isMobile: true, hasTouch: true } : {}) })
    test('D550–D556 B/reverse, repeated aircraft, empty fields and no-op silence on both pages', async ({ page }) => {
      await login(page); await go(page, 'editsched')
      const before = await page.evaluate(() => JSON.stringify([(window as any).DAYS,(window as any).INPUTS,(window as any).SCHED]))
      await flight(page, '#eWeek .day[data-day="0"]')
      await openBoard(page); await flight(page, '#sbBoard')
      expect(await page.evaluate(() => JSON.stringify([(window as any).DAYS,(window as any).INPUTS,(window as any).SCHED]))).toBe(before)
      await expect(page.locator('.mission-role-question')).toHaveCount(0)
    })
    /* ONE TEST A PAGE ([CI-E2E-FLAKES-1020], 20 Oct 26): the week and the board were one test of some 270 key presses, each
       Tab a real walk of the day's boxes in the app — 29.4 s of the 30 on main's GitHub run of 20 Oct 26 and over it on
       pull request 550's. Nothing waited on a fixed time; it was simply the work of two pages in one test's time. */
    for (const surface of ['#eWeek .day[data-day="0"]', '#sbBoard']) test(`D555 every open text family follows displayed order; closed inputs stay closed — ${surface === '#sbBoard' ? 'the board' : 'the week'}`, async ({ page }) => {
      await login(page); await go(page, 'editsched')
      {
        if (surface === '#sbBoard') await openBoard(page)
        const toggle = page.locator(`${surface} [data-pitog="0"]`)
        await toggle.click()
        const eligible = await typeable(page, surface)
        expect(eligible.length).toBeGreaterThan(40)
        await eligible[0]!.focus()
        for (let i = 1; i < eligible.length; i++) {
          await page.keyboard.press('Tab')
          expect(await eligible[i]!.evaluate(e => document.activeElement === e), `${surface} stop${i+1}`).toBe(true)
        }
        await toggle.click()
        const section = page.locator(`${surface} [data-secmove="0.inputs"]`), closed = await section.textContent()
        await flight(page, surface)
        expect(await section.textContent()).toBe(closed)
      }
    })
    test('D553 first/last exits remain on the day without next-day pan or closed-drawer focus', async ({ page }) => {
      await login(page); await go(page, 'editsched')
      const first = page.locator('#eWeek .day[data-day="0"] [data-txt^="dn:"]').first()
      await first.focus(); await page.keyboard.press('Shift+Tab')
      expect(await page.evaluate(() => (document.activeElement as HTMLElement).dataset.signday)).toBe('0')
      const last = page.locator('#eWeek .day[data-day="0"] [data-inp$=".rmks"]').last()
      await last.focus(); const pan = await page.locator('#eWeek').evaluate(e => e.scrollLeft)
      await page.keyboard.press('Tab')
      expect(await page.locator('#eWeek').evaluate(e => e.scrollLeft)).toBe(pan)
      expect(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement?.closest('#eWeek .day[data-day="0"]'))).toBe(true)
      await openBoard(page)
      await page.locator('#sbBoard [data-ifld$=".rmks"]').last().focus(); await page.keyboard.press('Tab')
      expect(await page.evaluate(() => !document.activeElement?.closest('#eWeek') && !(document.activeElement?.closest('#sbRoster') && !document.body.classList.contains('ros-open') && document.activeElement!.getBoundingClientRect().left >= innerWidth))).toBe(true)
      expect(await page.evaluate(() => (window as any).SBDAY)).toBe(0)
    })
    /* D597 (owner, 6 Oct 26 — narrows D553): where the day has NO button below its last open text box, Tab keeps the
       caret in that box — it used to land on nothing (the stack check's W14), and the next Tab went to the next day.
       The week on both sizes, and the phone's board (no button follows its last box); the desktop board still goes on
       to the first control after its boxes, as D553 ruled. */
    test('D597 Tab from the day\'s last box with no button below keeps the caret there, saves, and Shift+Tab still goes back', async ({ page }) => {
      await login(page); await go(page, 'editsched')
      const sig = () => page.evaluate(() => { const a = document.activeElement as HTMLElement | null; return a && a !== document.body ? a.tagName + JSON.stringify({ ...a.dataset }) : null })
      const lastOf = async (surface: string) => {
        return (await typeable(page, surface, true)).at(-1)!
      }
      const day = '#eWeek .day[data-day="0"]'
      const last = await lastOf(day)
      await last.focus(); const at = await sig(); expect(at).not.toBeNull()
      const pan = await page.locator('#eWeek').evaluate(e => e.scrollLeft)
      await page.keyboard.press('End'); await page.keyboard.type(' D597')
      await page.keyboard.press('Tab')
      expect(await sig(), 'the caret is still in the day\'s last box').toBe(at)
      expect(await page.locator('#eWeek').evaluate(e => e.scrollLeft), 'the week did not pan').toBe(pan)
      expect(await page.evaluate(() => { const a = document.activeElement as any; return String(a.value ?? a.textContent) }), 'what was typed is in the box').toContain('D597')
      expect(await page.evaluate(() => JSON.stringify([(window as any).DAYS, (window as any).INPUTS])), 'and was saved by that Tab').toContain('D597')
      await page.keyboard.press('Tab')
      expect(await sig(), 'a second Tab stays too').toBe(at)
      await page.keyboard.press('Shift+Tab')
      const back = await sig()
      expect(back, 'Shift+Tab goes back to another box').not.toBe(at); expect(back).not.toBeNull()
      expect(await page.evaluate(() => !!document.activeElement?.closest('#eWeek .day[data-day="0"]'))).toBe(true)
      await openBoard(page)
      const blast = await lastOf('#sbBoard')
      await blast.focus(); const bat = await sig()
      await page.keyboard.press('Tab')
      if (name === 'phone') expect(await sig(), 'the phone board has no button after its last box: the caret stays').toBe(bat)
      else {
        expect(await sig(), 'the desktop board goes on to its next control (D553)').not.toBe(bat)
        expect(await page.evaluate(() => { const a = document.activeElement; return !!a && a !== document.body && !!a.closest('#schedBoard') && !a.closest('#eWeek') })).toBe(true)
      }
      expect(await page.evaluate(() => (window as any).SBDAY)).toBe(0)
    })
    /* THE DAY STILL CATCHES UP AT THAT TAB — ON THE BOARD TOO (Astra's read of the third round, 6 Oct 26, F1). The board
       holds its whole day panel while the caret is in it, and writes it when the caret leaves text. Until D597 the last
       box's Tab was such a moment; keeping the caret there took the moment away, and a take-off typed earlier left its
       line's worked-out area time showing the old window for as long as he stayed. The week is pinned in
       ui/schedule-tab.test.tsx; this is the phone's board, where no button follows the last box. */
    test('D597 the last box\'s Tab still brings the day up to date: a take-off typed earlier shows its new area time', async ({ page }) => {
      test.skip(name !== 'phone', 'the desktop board\'s last Tab leaves text for its next control, which redraws as it always did')
      await login(page); await go(page, 'editsched'); await openBoard(page)
      const to = field(page, '#sbBoard', 'ff:0.0.0.to')
      await to.fill('1255'); await page.keyboard.press('Tab')
      expect(await page.evaluate(() => (window as any).DAYS[0].waves[0].formations[0].to)).toBe('12:55')
      const seq = await page.evaluate(() => (window as any).commandStreamLen())
      const last = (await typeable(page, '#sbBoard')).at(-1)
      await last!.focus()
      const mark = () => page.evaluate(() => { const a = document.activeElement as HTMLElement | null; return a && a !== document.body ? a.tagName + JSON.stringify({ ...a.dataset }) : null })
      const at = await mark(), scroll = await page.evaluate(() => [window.scrollY, document.querySelector('#schedBoard')!.scrollTop, document.querySelector('#sbBoard')!.scrollTop])
      await page.keyboard.press('Tab')
      expect(await mark(), 'the caret is still in the last box').toBe(at)
      const shown = await page.locator('#sbBoard [data-atime="0.0.0"]').first().evaluate(e => String((e as any).value ?? e.textContent))
      expect(shown, 'the area time on screen follows the new take-off').toMatch(/^1255-/)
      expect(await page.evaluate(() => (window as any).commandStreamLen()), 'that Tab wrote nothing').toBe(seq)
      expect(await page.evaluate(() => [window.scrollY, document.querySelector('#schedBoard')!.scrollTop, document.querySelector('#sbBoard')!.scrollTop]), 'and moved nothing').toEqual(scroll)
      await page.keyboard.press('Tab')
      expect(await mark()).toBe(at)
      expect(await page.evaluate(() => (window as any).commandStreamLen()), 'nor did a second one').toBe(seq)
    })
    /* [EDIT-SECOND-CLICK] (the Codex stack check, 5 Oct 26): a CHANGED box left by a click redrew the day while the focus
       was on its way to the box clicked — that box was replaced, and the caret was nowhere until a second click. One
       click takes the caret now, on a day not yet published and on a published one. */
    for (const published of [false, true]) test(`one click after a changed box takes the caret${published ? ' (a published day)' : ''}`, async ({ page }) => {
      await login(page); await go(page, 'editsched')
      if (published) {
        await page.evaluate(() => { const w = window as any, g = w.signOf(0); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'; w.setDayApproved(0, true); w.afterSchedMutate() })
        await page.waitForTimeout(300)
      }
      const surface = '#eWeek .day[data-day="0"]'
      const to = field(page, surface, 'ff:0.0.0.to')
      /* the mission beside it (the same wave's block) and one in the next wave (another block) */
      for (const [time, key] of [['1255', 'ff:0.0.0.msn'], ['1256', 'ff:0.1.0.msn']] as const) {
        await to.click(); await to.fill(time)
        await field(page, surface, key).click()
        await page.keyboard.type('Z')
        await focused(field(page, surface, key))
        expect(await field(page, surface, key).textContent(), `${key} took the typing`).toMatch(/Z$/)
        await page.keyboard.press('Escape')
      }
      expect(await page.evaluate(() => (window as any).DAYS[0].waves[0].formations[0].to)).toBe('12:56')
    })
    /* …by a finger too, where the phone has one: its lift and the events that move the focus come as separate steps */
    test('one finger tap after a changed box takes the caret on the Scheduler Board', async ({ page }) => {
      test.skip(name !== 'phone', 'a finger on the phone')
      await login(page); await go(page, 'editsched'); await openBoard(page)
      const box = (key: string) => page.locator(`#sbBoard [data-bfld="${key}"]:visible`).first()
      const tap = async (key: string) => { await box(key).evaluate(e => e.scrollIntoView({ block: 'center' })); const b = (await box(key).boundingBox())!; await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2) }
      for (const [time, key] of [['1255', 'ff:0.0.0.msn'], ['1256', 'ff:0.1.0.msn']] as const) {
        await tap('ff:0.0.0.to'); await box('ff:0.0.0.to').fill(time)
        await tap(key)
        await page.keyboard.type('Z')
        await focused(box(key))
        await expect(box(key), `${key} took the typing`).toHaveValue(/Z$/)
        await page.keyboard.press('Escape')
      }
    })
    /* …and the Scheduler Board's own boxes, which save on their change rather than on leaving */
    test('one click after a changed box takes the caret on the Scheduler Board', async ({ page }) => {
      await login(page); await go(page, 'editsched'); await openBoard(page)
      const box = (key: string) => page.locator(`#sbBoard [data-bfld="${key}"]:visible`).first()
      const to = box('ff:0.0.0.to')
      for (const [time, key] of [['1255', 'ff:0.0.0.msn'], ['1256', 'ff:0.1.0.msn']] as const) {
        await to.click(); await to.fill(time)
        await box(key).click()
        await page.keyboard.type('Z')
        await focused(box(key))
        await expect(box(key), `${key} took the typing`).toHaveValue(/Z$/)
        await page.keyboard.press('Escape')
      }
      expect(await page.evaluate(() => (window as any).DAYS[0].waves[0].formations[0].to)).toBe('12:56')
    })
    /* [EDIT-BUTTON-AFTER-CHANGE] (found 19 Oct 26, the D994 batch's walk, S4-05): straight after a changed box, the first
       press of a button — the week's "+ In-time", the board's "+ Line" — did nothing: leaving the box saved it and the
       redraw replaced the button under the press, so no click reached it. One press does its job now, by a mouse and
       by a finger. */
    test('one press of a button after a changed box does its job', async ({ page }) => {
      await login(page); await go(page, 'editsched')
      const press = async (loc: Locator) => {
        await loc.evaluate(e => e.scrollIntoView({ block: 'center' }))
        if (name === 'phone') { const b = (await loc.boundingBox())!; await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2) }
        else await loc.click()
      }
      const lines = () => page.evaluate(() => (window as any).DAYS[0].waves[0].intimes.length)
      const week = '#eWeek .day[data-day="0"]'
      const to = field(page, week, 'ff:0.0.0.to')
      const n0 = await lines()
      await press(to); await to.fill('1255')
      await press(page.locator(`${week} [data-itadd="0|0"]`))
      await expect.poll(lines, 'one press of "+ In-time" added its line').toBe(n0 + 1)
      expect(await page.evaluate(() => (window as any).DAYS[0].waves[0].formations[0].to)).toBe('12:55')
      await page.keyboard.press('Escape')
      await openBoard(page)
      const forms = () => page.evaluate(() => (window as any).DAYS[0].waves[0].formations.length)
      const box = page.locator('#sbBoard [data-bfld="ff:0.0.0.to"]:visible').first()
      const f0 = await forms()
      await press(box); await box.fill('1257')
      await press(page.locator('#sbBoard [data-gline="0.0"]').first())
      await expect.poll(forms, 'one press of "+ Line" added its line').toBe(f0 + 1)
      expect(await page.evaluate(() => (window as any).DAYS[0].waves[0].formations[0].to)).toBe('12:57')
    })
    test('native Board change saves once, refreshes repeated fields and settles after text exit', async ({ page }) => {
      await login(page); await go(page, 'editsched'); await openBoard(page)
      const cs = field(page, '#sbBoard', 'ff:0.0.0.cs'), seq = await page.evaluate(() => (window as any).commandStreamLen())
      await cs.fill('TAB CS'); await page.keyboard.press('Tab')
      expect(await page.evaluate(() => (window as any).DAYS[0].waves[0].formations[0].cs)).toBe('TAB CS')
      expect(await page.evaluate(() => (window as any).commandStreamLen())).toBe(seq + 1)
      for (let i = 0; i < 7; i++) await page.keyboard.press('Tab')   // one more box on the line since D1026: the R box
      await focused(field(page, '#sbBoard', 'ff:0.0.0.cs', 1)); await expect(field(page, '#sbBoard', 'ff:0.0.0.cs', 1)).toHaveValue('TAB CS')
      const input = page.locator('#sbBoard [data-ifld$=".rmks"]').first()
      await input.fill('TAB INPUT REMARK'); await page.keyboard.press('Tab')
      await expect(input).toHaveValue('TAB INPUT REMARK')
      await page.locator('#sbDone').click(); await expect(page.locator('#schedBoard')).toBeHidden()
      await openBoard(page); await expect(field(page, '#sbBoard', 'ff:0.0.0.cs', 1)).toHaveValue('TAB CS')
    })
  })
}
test('week TO→Tab leaves derived Area time live; in-time deletion readdresses its neighbour', async ({ page }) => {
  await login(page); await go(page, 'editsched')
  const surface = '#eWeek .day[data-day="0"]'
  await field(page, surface, 'ff:0.0.0.to').fill('1255')
  for (let i = 0; i < 7; i++) await page.keyboard.press('Tab')
  await focused(page.locator(`${surface} [data-atime="0.0.0"]`)); await expect(page.locator(`${surface} [data-atime="0.0.0"]`)).toHaveText('1255-1405')
  await page.keyboard.press('Tab')
  expect(await page.evaluate(() => (window as any).DAYS[0].waves[0].formations[0].atime ?? null)).toBe(null)
  const line = page.locator(`${surface} [data-itline="0|0|0"]`)
  await line.fill(''); await page.keyboard.press('Tab'); await focused(page.locator(`${surface} [data-itline="0|0|0"]`))
  await page.locator(`${surface} [data-itline="0|0|0"]`).fill('11:00 NEW RALLY'); await page.keyboard.press('Tab')
  expect(await page.evaluate(() => (window as any).DAYS[0].waves[0].intimes)).toEqual(['11:00 NEW RALLY'])
})

test('week Tab reveals a destination covered by the fixed week navigation arrow', async ({ page }) => {
  await page.setViewportSize({width:1440,height:1000})
  await login(page); await go(page, 'editsched')
  const eligible=await typeable(page,'#eWeek .day[data-day="0"]')
  await eligible[0]!.focus()
  for(let i=1;i<4;i++){
    await page.keyboard.press('Tab')
    expect(await eligible[i]!.evaluate(e=>{const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return document.activeElement===e&&(hit===e||e.contains(hit))}),`Visible focus at stop ${i}`).toBe(true)
  }
})

test('phone Desktop Board keeps each destination reachable through the visible part of wide boxes', async ({ page }) => {
  await page.setViewportSize({width:390,height:844});await login(page);await go(page,'editsched');await openBoard(page)
  await page.locator('#sbMore').click();await page.locator('#sbMoreWide').click()
  const eligible=await typeable(page,'#sbBoard')
  expect(eligible.length).toBeGreaterThan(40);await eligible[0]!.focus()
  for(let i=1;i<eligible.length;i++){
    await page.keyboard.press('Tab')
    expect(await eligible[i]!.evaluate(e=>{const r=e.getBoundingClientRect(),l=Math.max(0,r.left),rr=Math.min(innerWidth,r.right),t=Math.max(0,r.top),b=Math.min(innerHeight,r.bottom),hit=rr>l&&b>t?document.elementFromPoint((l+rr)/2,(t+b)/2):null;return document.activeElement===e&&(hit===e||e.contains(hit))}),`Reachable phone Desktop stop ${i}`).toBe(true)
  }
})
for(const exit of ['Enter','ordinary blur','final Tab'])test(`week settles Area time after TO → unchanged Landing → ${exit}`,async({page})=>{
  await login(page);await go(page,'editsched')
  const surface='#eWeek .day[data-day="0"]',to=field(page,surface,'ff:0.0.0.to'),ld=field(page,surface,'ff:0.0.0.ld')
  const before=await page.evaluate(()=>(window as any).commandStreamLen())
  await to.fill('1255');await page.keyboard.press('Tab');await focused(ld);await page.waitForTimeout(100)
  if(exit==='Enter')await page.keyboard.press('Enter')
  else if(exit==='ordinary blur')await page.locator(`${surface} .ap-h`).first().click()
  else {const last=page.locator(`${surface} [data-inp$=".rmks"]`).last();await last.focus();await page.keyboard.press('Tab')}
  await expect(page.locator(`${surface} [data-atime="0.0.0"]`)).toHaveText('1255-1405')
  await expect(to).toHaveText('12:55')
  expect(await page.evaluate(()=>(window as any).DAYS[0].waves[0].formations[0].atime??null)).toBe(null)
  expect(await page.evaluate(()=>(window as any).commandStreamLen())).toBe(before+1)
})

/* [TAB-LAST-BOX-TEST-GAPS] (Astra's owed read of D597): the caret SEEN in a real browser after his save at the day's
   last box replaces the whole day on screen (its first warning arrives with that save). Wherever the Tab goes — back
   into the box (D597) or on to the control after it (D553) — the keyboard is on that day, never on the page. */
test('the last box\'s Tab, when the save replaces the whole day: the keyboard is still on that day', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await login(page); await go(page, 'editsched')
  const di = await page.evaluate(() => [0, 1, 2, 3, 4, 5, 6].find(i => { const d = document.querySelector(`#eWeek .day[data-day="${i}"]`); return d && !d.querySelector('.dwbox') }))
  expect(di, 'the demo week has a day with no warning').toBeDefined()
  const day = page.locator(`#eWeek .day[data-day="${di}"]`)
  const last = (await typeable(page, `#eWeek .day[data-day="${di}"]`, true)).at(-1)
  expect(last).toBeTruthy()
  const firstDay = await day.elementHandle()
  await last!.evaluate((el, DI) => el.addEventListener('blur', () => {
    const w = window as any, wave = JSON.parse(JSON.stringify(w.DAYS[0].waves[0], (k, v) => k === 'rid' ? undefined : v))
    wave.formations[1].aircraft[0].p = wave.formations[0].aircraft[0].p; w.DAYS[DI].waves = [...w.DAYS[DI].waves, wave]; w.afterSchedMutate()
  }, { once: true }), di)
  await last!.focus(); await page.keyboard.press('Tab'); await page.waitForTimeout(300)
  await expect(day.locator('.dwbox')).toHaveCount(1)
  expect(await firstDay!.evaluate(e => e.isConnected), 'the day on screen really was replaced (or this test proves nothing)').toBe(false)
  expect(await page.evaluate(DI => { const a = document.activeElement; return !!a && a !== document.body && !!a.closest(`#eWeek .day[data-day="${DI}"]`) }, di), 'the keyboard is on that day').toBe(true)
})

/* his find on the walk's pictures (19 Oct 26): the board's In-time / Rally lines stood in the middle of the panel — the
   rows built for the drag (D593) inherited the block's old "centre", each shrinking to its words. Each row runs the
   panel's width and its grip sits at the panel's left, at both sizes. */
for (const size of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) test(`the board's In-time / Rally rows run the panel's width from its left (${size.width})`, async ({ page }) => {
  await page.setViewportSize(size)
  await login(page); await go(page, 'editsched')
  await page.locator('#eWeek [data-sbday="0"]').first().click()
  await expect(page.locator('#schedBoard')).toBeVisible()
  const m = await page.evaluate(() => {
    const it = [...document.querySelectorAll<HTMLElement>('#schedBoard .intimes.itdrag')].find(e => e.getClientRects().length)
    if (!it) return null
    const b = it.getBoundingClientRect(), pad = parseFloat(getComputedStyle(it).paddingLeft) + parseFloat(getComputedStyle(it).paddingRight)
    return [...it.querySelectorAll<HTMLElement>('.itrow')].map(r => { const g = r.getBoundingClientRect(); return { left: g.left - b.left, spare: (b.width - pad) - g.width } })
  })
  expect(m && m.length, 'the board draws its In-time rows (or this test proves nothing)').toBeGreaterThan(0)
  for (const r of m!) {
    expect(r.spare, 'each row runs the panel\u2019s width').toBeLessThan(2)
    expect(r.left, 'from the panel\u2019s left edge').toBeLessThan(16)
  }
})

/* A CONTROL PRESSED WITH THE CARET IN A CHANGED SCHEDULE BOX ([INTIME-GLUED-TIME], the redesign's step 2, 23 Dec 26 —
   src/ui/textedit.ts). The press leaves the caret; the click leaves the box and gives the same click to the control in one
   turn. What only a real browser can show: that React draws nothing between the save and the control, that what opens
   stands by its button once the save has been drawn, and that a second quick press does what it was pressed on. The jsdom
   half: src/ui/intimepress.test.tsx. Kept in this file, not one of its own, so no rules page has a new test to list. */
const D = (page: Page) => page.evaluate(() => { const v = (window as any).DAYS[0].waves[0]; return { to: v.formations[0].to, forms: v.formations.length, lines: v.intimes as string[] } })
const setLines = (page: Page, lines: string[]) => page.evaluate(l => { const w = window as any; w.DAYS[0].waves[0].intimes = l; w.afterSchedMutate() }, lines)
const middle = async (loc: Locator) => {
  await loc.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' }))
  const b = (await loc.boundingBox())!
  return [b.x + b.width / 2, b.y + b.height / 2] as const
}
const settled = (page: Page) => page.evaluate(() => new Promise<void>(r => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(() => r())), 30)))
/* where a thing stands from the button it belongs to, as drawn now */
const offset = (page: Page, thing: string, button: string) => page.evaluate(([t, b]) => {
  const a = document.querySelector(t!)!.getBoundingClientRect(), c = [...document.querySelectorAll(b!)].find(e => e.getClientRects().length)!.getBoundingClientRect()
  return [Math.round(a.left - c.left), Math.round(a.top - c.top)]
}, [thing, button])
const near = (a: number[], b: number[]) => Math.abs(a[0]! - b[0]!) <= 2 && Math.abs(a[1]! - b[1]!) <= 2

for (const [name, viewport] of [['desktop', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]] as const) {
  test.describe(`one press after a changed box — ${name}`, () => {
    const phone = name === 'phone'
    test.use({ viewport, ...(phone ? { isMobile: true, hasTouch: true } : {}) })
    const press = async (page: Page, loc: Locator) => {
      const [x, y] = await middle(loc)
      if (phone) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y)
    }
    const typeTakeOff = async (page: Page, root: string, time: string) => {
      const box = page.locator(`${root} [${root === '#sbBoard' ? 'data-bfld' : 'data-txt'}="ff:0.0.0.to"]:visible`).first()
      await press(page, box); await box.fill(time)
    }

    test('a menu stands by its button: C, + Block, + Wave and Templates on the board, C on the week', async ({ page }) => {
      await login(page); await go(page, 'editsched')
      let m = 10
      const check = async (root: string, sel: string) => {
        const b = page.locator(`${sel}:visible`).first()
        await press(page, b); await expect(page.locator('.wavemenu')).toBeVisible(); await settled(page)
        const plain = await offset(page, '.wavemenu', sel)
        await page.keyboard.press('Escape'); await expect(page.locator('.wavemenu')).toHaveCount(0)
        const time = `12:${++m}`
        await typeTakeOff(page, root, time); await press(page, b)
        await expect(page.locator('.wavemenu'), `${sel}: one press opens it`).toBeVisible(); await settled(page)
        expect((await D(page)).to, `${sel}: the take-off is saved`).toBe(time)
        const now = await offset(page, '.wavemenu', sel)
        expect(near(now, plain), `${sel}: by its button — ${now} from it, ${plain} with nothing typed`).toBe(true)
        await page.keyboard.press('Escape'); await expect(page.locator('.wavemenu')).toHaveCount(0)
      }
      await check('#eWeek', '#eWeek [data-stcfg="0.0.0.0"]')
      await openBoard(page)
      for (const sel of ['#sbBoard [data-stcfg="0.0.0.0"]', '#sbBoard [data-dwadd="0"]', '#sbBoard [data-wvadd="0"]', phone ? '#sbBoard [data-daytpladd="0"]' : '#sbTpl']) await check('#sbBoard', sel)
    })

    test('the board\'s "+ In-time" puts the caret in the board\'s own new line', async ({ page }) => {
      await login(page); await go(page, 'editsched'); await openBoard(page)
      const n = (await D(page)).lines.length
      await typeTakeOff(page, '#sbBoard', '1241'); await press(page, page.locator('#sbBoard [data-itadd="0|0"]'))
      await expect(page.locator(`#sbBoard [data-itline="0|0|${n}"]`)).toBeFocused()
      const d = await D(page); expect([d.to, d.lines.length]).toEqual(['12:41', n + 1])
    })

    test('a remark box changed, then one press of "+ Line"', async ({ page }) => {
      await login(page); await go(page, 'editsched'); await openBoard(page)
      const n = (await D(page)).forms, box = page.locator('#sbBoard [data-ifld$=".rmks"]:visible').first(), key = await box.getAttribute('data-ifld')
      await press(page, box); await box.fill('ONE PRESS')
      await press(page, page.locator('#sbBoard [data-gline="0.0"]').first())
      await expect.poll(async () => (await D(page)).forms).toBe(n + 1)
      await expect(page.locator(`#sbBoard [data-ifld="${key}"]`).first()).toHaveValue('ONE PRESS')
    })

    /* A TITLE THAT TURNS ITS WAVE, LEFT BY A PRESS ON ANOTHER BOX (D4459, D4425; the first walk of the typed title, 24 Dec 26):
       the old wave stood there until every box was left. The jsdom half: src/ui/titleturn-press.test.tsx. */
    const WAVE = '#eWeek [data-move="mv:w.0.0"]', RMK = '#eWeek [data-txt="fr:0.0.0.0"]'
    const wave = (page: Page) => page.evaluate(sel => { const g = document.querySelector(sel)!; return [g.querySelectorAll('[data-itline]').length, g.querySelectorAll('[data-air],[data-itadd]').length, g.querySelectorAll('.satag').length, g.querySelectorAll('.form-area').length] }, WAVE)
    const FLIES = [2, 2, 0, 2], STANDBY = [0, 0, 1, 0]
    /* the title typed over, the caret still in it; then the page brought to the box pressed next, as his hand would have it */
    const title = async (page: Page, v: string, next: string) => { const t = page.locator('#eWeek [data-txt="wl:0.0"]'); await press(page, t); await t.fill(v); await middle(page.locator(next)); await settled(page) }
    const hit = (page: Page, x: number, y: number) => phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)
    const spot = (page: Page) => page.evaluate(sel => { const e = document.querySelector(sel)!, s = getSelection()!; return { on: document.activeElement === e, at: s.focusOffset, picked: String(s), top: e.getBoundingClientRect().top, left: e.getBoundingClientRect().left } }, RMK)
    const words = (page: Page) => page.evaluate(() => (window as any).DAYS[0].waves[0].formations[0].aircraft[0].rmks as string)

    for (const published of [false, true]) test(`a wave turned by its title is drawn at one press into another box, the caret where he pressed, every letter kept${published ? ', on a published day' : ''}`, async ({ page }) => {
      await login(page); await go(page, 'editsched')
      await page.evaluate(pub => {
        const w = window as any; w.txtSet('fr:0.0.0.0', 'ABCDEFGHIJ')
        if (pub) { const g = w.signOf(0); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'; w.setDayApproved(0, true) }
        w.afterSchedMutate()
      }, published)
      const rmk = page.locator(RMK); await expect(rmk).toHaveText('ABCDEFGHIJ'); expect(await wave(page), 'the premise').toEqual(FLIES)
      const third = async () => { const b = (await rmk.boundingBox())!; const w = await rmk.evaluate(e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().width }); return [b.x + w * 0.42, b.y + b.height / 2] as const }
      /* where that press puts the caret with nothing turned */
      await middle(rmk); await hit(page, ...await third()); await expect(rmk).toBeFocused(); const plain = (await spot(page)).at
      expect(plain).toBeGreaterThan(1); expect(plain).toBeLessThan(9); await page.keyboard.press('Escape')
      for (const [v, now] of [['SC', STANDBY], ['WAVE 1', FLIES]] as const) {
        await title(page, v, RMK); const was = await spot(page)
        await hit(page, ...await third())
        await page.keyboard.type('xy')   // at once, the page given no time
        await settled(page); expect(await wave(page), `${v}: as turned, the caret still in the box`).toEqual(now)
        const is = await spot(page); expect(is.on).toBe(true); expect(is.at).toBe(plain + 2)
        expect(Math.abs(is.top - was.top), 'the box did not move under his hand').toBeLessThanOrEqual(1); expect(Math.abs(is.left - was.left)).toBeLessThanOrEqual(1)
        await page.keyboard.type('z'); const want = 'ABCDEFGHIJ'.slice(0, plain) + 'xyz' + 'ABCDEFGHIJ'.slice(plain)
        await expect(rmk).toHaveText(want); await page.keyboard.press('Enter'); await expect.poll(() => words(page)).toBe(want); await expect(rmk).toHaveText(want)
        expect(await wave(page)).toEqual(now)
        await page.evaluate(() => { const w = window as any; w.txtSet('fr:0.0.0.0', 'ABCDEFGHIJ'); w.afterSchedMutate() }); await expect(rmk).toHaveText('ABCDEFGHIJ')
      }
    })

    /* the page at its very top has nothing left to scroll by, and the lines above the box go (the re-walk of 24 Dec 26): the box
       slid up, and a second press at the same spot put a START's time in END */
    test('a wave turned with the page at its very top: the box pressed stays under his hand, and a second press lands in it too', async ({ page }) => {
      await login(page); await go(page, 'editsched')
      const t = page.locator('#eWeek [data-txt="wl:2.0"]'), to = page.locator('#eWeek [data-txt="ff:2.0.0.to"]')
      await press(page, t); await t.fill('SC'); await page.evaluate(() => window.scrollTo(0, 0)); await settled(page)
      const a = (await to.boundingBox())!, x = a.x + a.width / 2, y = a.y + a.height / 2
      expect(await page.evaluate(() => window.scrollY), 'the premise: the very top').toBe(0); expect(y, 'in sight').toBeLessThan(page.viewportSize()!.height)
      await hit(page, x, y); await expect(to).toBeFocused(); await settled(page)
      expect(await page.locator('#eWeek [data-move="mv:w.2.0"] .satag').count(), 'drawn turned').toBe(1)
      expect(Math.abs((await to.boundingBox())!.y - a.y), 'the box did not move under his hand').toBeLessThanOrEqual(1)
      await page.waitForTimeout(700); await hit(page, x, y); await expect(to, 'a second press').toBeFocused()
      await page.keyboard.press('Escape'); await page.keyboard.press('Tab'); await page.evaluate(() => (document.activeElement as HTMLElement).blur()); await settled(page)
      expect(await page.locator('#eWeek').evaluate(e => (e as HTMLElement).style.paddingTop), 'the room lent is taken back').toBe('')
    })

    test('a title that turns its wave, then two quick presses, and a press on an In-time line', async ({ page }) => {
      await login(page); await go(page, 'editsched')
      const msn = page.locator('#eWeek [data-txt="ff:0.0.1.msn"]')
      await title(page, 'SC', RMK)
      const a = (await page.locator(RMK).boundingBox())!, b = (await msn.boundingBox())!
      await Promise.all([hit(page, a.x + 8, a.y + a.height / 2), hit(page, b.x + 6, b.y + b.height / 2)])
      await expect(msn).toBeFocused(); await settled(page); expect(await wave(page)).toEqual(STANDBY)
      await page.keyboard.type('Q'); await expect(msn).toContainText('Q'); await page.keyboard.press('Escape')
      await title(page, 'WAVE 1', '#eWeek [data-txt="ff:0.0.0.to"]'); await page.keyboard.press('Enter'); await expect.poll(() => wave(page)).toEqual(FLIES)
      const lines = (await D(page)).lines, line = '#eWeek [data-itline="0|0|1"]'
      await title(page, 'SC', line); const l = (await page.locator(line).boundingBox())!
      await hit(page, l.x + 20, l.y + l.height / 2); await page.keyboard.type('9'); await settled(page)
      expect(await wave(page)).toEqual(STANDBY); expect((await D(page)).lines, 'nothing written').toEqual(lines)
    })

    if (!phone) test('letters picked out by a held mouse, and one half composed, live through the drawing of a turned wave', async ({ page }) => {
      await login(page); await go(page, 'editsched')
      await page.evaluate(() => { const w = window as any; w.txtSet('fr:0.0.0.0', 'ABCDEFGHIJ'); w.afterSchedMutate() })
      const rmk = page.locator(RMK), cdp = await page.context().newCDPSession(page); await expect(rmk).toHaveText('ABCDEFGHIJ')
      await title(page, 'SC', RMK); const b = (await rmk.boundingBox())!, y = b.y + b.height / 2
      await page.mouse.move(b.x + 1, y); await page.mouse.down(); await page.mouse.move(b.x + 20, y, { steps: 4 }); await settled(page)
      const held = await spot(page); expect(held.picked.length).toBeGreaterThan(1); expect(await wave(page), 'nothing is drawn while the mouse is held').toEqual(FLIES)
      await page.mouse.up(); await settled(page)
      expect(await wave(page)).toEqual(STANDBY); expect((await spot(page)).picked).toBe(held.picked)
      await page.keyboard.type('-'); const cut = 'ABCDEFGHIJ'.replace(held.picked, '-'); await expect(rmk).toHaveText(cut)
      await page.keyboard.press('Enter'); await expect.poll(() => words(page)).toBe(cut)
      /* a letter composed (an accent, an Asian keyboard) in the box as the wave is drawn; and the title's own last letter still composed as he presses away */
      const t = page.locator('#eWeek [data-txt="wl:0.0"]'); await press(page, t); await t.fill('WAVE '); await cdp.send('Input.imeSetComposition', { text: '1', selectionStart: 1, selectionEnd: 1 })
      await middle(rmk); await settled(page); const c = (await rmk.boundingBox())!
      await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2); await page.mouse.down(); await page.keyboard.press('End')
      await cdp.send('Input.imeSetComposition', { text: 'k', selectionStart: 1, selectionEnd: 1 }); await settled(page); expect(await wave(page)).toEqual(STANDBY)
      await page.mouse.up(); await settled(page); expect(await wave(page)).toEqual(FLIES)
      await cdp.send('Input.imeSetComposition', { text: 'ka', selectionStart: 2, selectionEnd: 2 }); await cdp.send('Input.insertText', { text: '\u304b' })
      await expect(rmk).toHaveText(cut + '\u304b'); await page.keyboard.press('Enter'); await expect.poll(() => words(page)).toBe(cut + '\u304b')
    })
  })
}

test.describe('one press after a changed box — the rest', () => {
  test('a waiting change pressed in the changes window goes to that change, the take-off typed saved with it', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await login(page); await go(page, 'editsched')
    await page.evaluate(() => {
      const w = window as any, g = w.signOf(0); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'
      w.setDayApproved(0, true); w.txtSet('fr:0.0.0.0', 'ONE PRESS'); w.txtSet('fr:0.0.0.1', 'THE OTHER'); w.txtSet('fr:0.0.1.0', 'ANOTHER FLIGHT'); w.afterSchedMutate()
    })
    await page.locator('#eWeek .day[data-day="0"] [data-pendlist]').first().click()
    const out = page.locator('.chgwin .pl-item')
    /* a flight's words count once together (D4165): the two remarks of the first are one line, the other flight's is the second */
    await expect(out).toHaveCount(2)
    await expect(out.filter({ hasText: 'ONE PRESS' })).toContainText('THE OTHER')
    const box = page.locator('#eWeek [data-txt="ff:0.0.0.to"]').first()
    await box.click(); await box.fill('1243')
    await out.filter({ hasText: 'ONE PRESS' }).click()
    await expect(page.locator('#eWeek .day[data-day="0"] .chgflash')).toContainText('ONE PRESS')
    expect((await D(page)).to).toBe('12:43')
    await expect(out, 'and the take-off is one more waiting').toHaveCount(3)
  })

  /* the save draws the panel again, and with it the name pressed */
  test('another input\'s name pressed after a remark in the same panel was changed: the remark is saved and that input opens, at the first press', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await login(page); await go(page, 'editsched')
    const [typed, other] = await page.evaluate(() => {
      for (const sec of document.querySelectorAll('#eWeek .day[data-day="0"] .sec')) {
        const box = [...sec.querySelectorAll<HTMLElement>('[data-inp$=".rmks"][contenteditable="true"]')].find(b => b.offsetWidth), id = box?.dataset.inp!.split(/[.~]/)[0]
        const name = [...sec.querySelectorAll<HTMLElement>('button[data-inpedit]')].find(b => b.offsetWidth && b.dataset.inpedit !== id)
        if (id && name) return [id, name.dataset.inpedit!]
      }
      return []
    }) as string[]
    expect(typed && other, 'Monday has a panel with two inputs in it').toBeTruthy()
    const input = (id: string) => page.evaluate(i => { const w = window as any, x = w.INPUTS.find((n: any) => n.iid === i); return { rmks: x.remarks, cs: w.PEOPLE[x.person]?.cs as string } }, id)
    const box = page.locator(`#eWeek .day[data-day="0"] [data-inp^="${typed}"][data-inp$=".rmks"]:visible`).first()
    await box.click(); await box.fill('ONE PRESS')
    await page.locator(`#eWeek .day[data-day="0"] button[data-inpedit="${other}"]:visible`).first().click()
    await expect(page.locator('#inpEditPop')).toBeVisible()
    await expect(page.locator('#inpEditPop')).toContainText((await input(other!)).cs, { ignoreCase: true })
    expect((await input(typed!)).rmks).toBe('ONE PRESS')
  })

  test('two quick presses on two ✕s on a slow page: each takes the line it was pressed on', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await login(page); await go(page, 'editsched')
    await setLines(page, ['11:00 IN TIME', '11:30 WX', '12:00 NOTAMS', '12:30 QFI', '13:00 BRIEF'])
    const line = (i: number) => page.locator(`#eWeek [data-itline="0|0|${i}"]`)
    await expect(line(4)).toBeVisible()
    await line(0).click(); await line(0).evaluate(e => { e.innerHTML = 'VL IN TIME 0900<br>RU IN TIME 1000' })
    await page.evaluate(() => {
      const hit: string[] = (window as any).__hit = []
      document.addEventListener('mousedown', e => { const x = (e.target as Element).closest('[data-itdel]'); if (x) hit.push(x.previousElementSibling!.textContent!) }, true)
    })
    const xs = page.locator('#eWeek [data-itdel^="0|0|"]')
    await middle(xs.nth(1))
    const at = [(await xs.nth(1).boundingBox())!, (await xs.nth(3).boundingBox())!].map(b => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 }))
    /* sent one behind the other, none waiting for the page to answer, as a hand presses */
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 8 })
    await Promise.all(at.flatMap(p => (['mouseMoved', 'mousePressed', 'mouseReleased'] as const).map(type =>
      cdp.send('Input.dispatchMouseEvent', { type, ...p, ...(type === 'mouseMoved' ? {} : { button: 'left' as const, clickCount: 1 }) }))))
    await expect.poll(async () => (await D(page)).lines.length).toBe(4)
    const hit: string[] = await page.evaluate(() => (window as any).__hit)
    expect(hit).toHaveLength(2); expect(hit[0]).toBe('11:30 WX')
    expect((await D(page)).lines).toEqual(['VL IN TIME 09:00', 'RU IN TIME 10:00', '11:30 WX', '12:00 NOTAMS', '12:30 QFI', '13:00 BRIEF'].filter(x => !hit.includes(x)))
  })

  test('words copied with their colour are pasted as plain words, and the typing\'s own undo takes them back', async ({ page, context }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await login(page); await go(page, 'editsched'); await setLines(page, ['11:00 IN TIME', '11:30 WX'])
    const box = page.locator('#eWeek [data-itline="0|0|0"]')
    await box.click()
    await page.evaluate(() => navigator.clipboard.write([new ClipboardItem({
      'text/plain': new Blob(['VL IN TIME 0900\nRU IN TIME 1000'], { type: 'text/plain' }),
      'text/html': new Blob(['<p>VL IN TIME 0<b style="color:red">900</b></p><p>RU IN TIME 1000</p>'], { type: 'text/html' }) })]))
    await page.keyboard.press('Control+A'); await page.keyboard.press('Control+V')
    expect(await box.evaluate(e => [e.querySelectorAll('b,p,[style]').length, (e as HTMLElement).innerText.trim()])).toEqual([0, 'VL IN TIME 0900\nRU IN TIME 1000'])
    await page.keyboard.press('Control+Z'); await expect(box).toHaveText('11:00 IN TIME')
    await page.keyboard.press('Control+A'); await page.keyboard.press('Control+V'); await page.keyboard.press('Enter')
    await expect.poll(async () => (await D(page)).lines).toEqual(['VL IN TIME 09:00', 'RU IN TIME 10:00', '11:30 WX'])
  })
})

/* the time the app uses is bold in the middle of its line (D4423), and the formation it is for with it (D4460), so a line holds
   tags where it held plain words; `time` is the last of them */
for (const surface of ['#eWeek', '#sbBoard']) test(`the caret in a line whose bold time stands in its middle: typed before it, in it and after it, split at it, and a visit writes nothing — ${surface === '#sbBoard' ? 'the board' : 'the week'}`, async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await login(page); await go(page, 'editsched'); await setLines(page, ['VL IN TIME 09:00 WX', '11:30 IN TIME']); if (surface === '#sbBoard') await openBoard(page)
  const box = page.locator(`${surface} [data-itline="0|0|0"]`), first = async () => (await D(page)).lines[0]
  const caret = () => box.evaluate(e => { const s = getSelection()!, r = document.createRange(); r.selectNodeContents(e); r.setEnd(s.focusNode!, s.focusOffset); return r.toString().length })
  const to = async (n: number) => { await box.click(); await page.keyboard.press('Home'); for (let i = 0; i < n; i++) await page.keyboard.press('ArrowRight'); expect(await caret(), 'the caret counts letters, the tag none').toBe(n) }
  const time = box.locator('b').last()
  await expect(box.locator('b')).toHaveText(['VL', '09:00'])
  /* by a click on the bold itself: the caret stays where it was put, and leaving saves nothing */
  const logged = () => page.evaluate(() => JSON.stringify([(window as any).DAYS, (window as any).SCHED]))
  const before = await logged()
  await time.click({ position: { x: 2, y: 4 } }); expect(await caret()).toBeGreaterThanOrEqual(11); expect(await caret()).toBeLessThanOrEqual(12)
  await page.keyboard.press('Tab'); expect(await logged()).toBe(before)
  await to(0); await page.keyboard.type('A '); await page.keyboard.press('Enter'); await expect.poll(first).toBe('A VL IN TIME 09:00 WX')
  await to(17); await page.keyboard.press('Backspace'); await page.keyboard.type('3'); await page.keyboard.press('Enter'); await expect.poll(first).toBe('A VL IN TIME 09:30 WX'); await expect(time).toHaveText('09:30')
  await to(18); await page.keyboard.type('H'); await page.keyboard.press('Enter'); await expect.poll(first).toBe('A VL IN TIME 09:30H WX'); await expect(time).toHaveText('09:30H')
  await to(19); await page.keyboard.press('Shift+Enter'); await page.keyboard.type('RU IN TIME 1000'); await page.keyboard.press('Enter')
  await expect.poll(async () => (await D(page)).lines).toEqual(['A VL IN TIME 09:30H', 'RU IN TIME 10:00 WX', '11:30 IN TIME'])
  expect(await page.locator(`${surface} [data-itline^="0|0|"]`).evaluateAll(l => l.map(e => [...e.querySelectorAll('b')].map(b => b.textContent).join()))).toEqual(['VL,09:30H', 'RU,10:00', '11:30'])
})

test.describe('one press after a changed box — a phone, the page then scrolled', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  test('"+ Block" after a changed take-off: its menu goes with its button', async ({ page }) => {
    await login(page); await go(page, 'editsched'); await openBoard(page)
    const box = page.locator('#sbBoard [data-bfld="ff:0.0.0.to"]:visible').first(), sel = '#sbBoard [data-dwadd="0"]'
    await page.touchscreen.tap(...await middle(box)); await box.fill('1247')
    await page.touchscreen.tap(...await middle(page.locator(sel).first()))
    await expect(page.locator('.wavemenu')).toBeVisible(); await settled(page)
    const at = () => page.locator(sel).first().evaluate(e => e.getBoundingClientRect().top), was = await at(), from = await offset(page, '.wavemenu', sel)
    await page.locator(sel).first().evaluate(e => { let p = e.parentElement; while (p && !(p.scrollHeight > p.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(p).overflowY))) p = p.parentElement; (p || document.scrollingElement!).scrollTop -= 60 })
    await settled(page)
    expect(Math.round(await at() - was), 'the page scrolled').toBe(60)
    expect(near(await offset(page, '.wavemenu', sel), from)).toBe(true)
  })
})
