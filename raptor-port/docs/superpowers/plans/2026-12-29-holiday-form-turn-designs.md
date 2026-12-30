# The Holidays form after a phone is turned: the two blind designs (chat 651, 29 Dec 26; D4597)

Both on extra thinking (`xhigh`), neither seeing the other; the same rule from both. The first, the fresh Opus's, is built (`6ccc99e8ec`); from the second the scroll bar's cure was taken, done without its empty strip (`277cbab900`). Word for word.

## The fresh Opus

BEGIN-MARK 651-DS-O

**1. Cause**

The form works out its empty space as "tallest message − this message". It uses heights it reads only when React paints (`HolidaysPanel.tsx`, the `useLayoutEffect` writing `--said` and `--room`; `23-days.css` `.hol-gap`, `.hol-form`). A turn re-wraps the words without a paint, so the form is 121 too long (real 177, said 56). The next tap paints, takes the 121 back, and at the very end the browser pulls everything down.

874 escapes by luck: its turn crosses 820 px (`DaysWindow.tsx` `NARROW`), which repaints the form. 750 to 402 crosses nothing.

**2. The rule**

**What is said lies over the form and takes no room in it. The form keeps one figure, the tallest message so far, and that only deepens the swipe below the last date.**

`--said` goes. The message hangs above the buttons, out of the flow, so its coming, going or re-wrapping changes no layout. The figure only grows, and growth below everything moves nothing, however late it arrives. Styles alone cannot remember a past height, so that one figure stays, read by a `ResizeObserver`.

**3. What must hold** (thought through; the styles have not run in a browser)

| Case | Why it holds |
|---|---|
| Turned either way, twice, message up or not, at the end or half way | The observer reads the new height in the turn's own frame. The browser may re-place the scroll at the turn, but no finger is on a date then. |
| Message comes, goes, grows or shrinks at the end | The form's length does not contain it. |
| iPhone keyboard | No layout change. |
| Keyboard that shortens the page | Under 500 high the sideways cap applies. The window loses more than the space does, so nothing is pulled. |
| Dragged, resized, zoomed, larger text, late font | Any re-wrap reaches the observer. Taller buttons are in the flow, as today. |
| Closed and reopened | New element, no figure. |
| "Save and add another"; changing a holiday | Same foot. |
| Five or six weeks | The calendar always draws six rows. |
| Never shrinking | The figure only rises. |

**The other way up:** keep the tallest, but on its side the space is capped at the most a message may take there. Without the cap, an upright 177 leaves a blank stretch on its side taller than the strip of form in sight. With it he sees at most 56 (340 high). Upright again, the 177 is back without measuring. Forgetting at a turn would need a "was that a turn?" test, and the form's width barely tells (378 against 380).

**4. Flicker and loops**

- The observer reports after layout and before paint, so the old figure is never painted. `--room` does not feed the message's height, so there is no loop.
- One exception: a PC scrollbar appearing can re-wrap the words once. That settles a frame later, unseen, as the figure only rises.
- Today's code reads the height while the old figure still stands, so for an instant the form is short. Chromium recovers; I cannot say Safari does. That instant disappears.
- The app uses `ResizeObserver` widely, guarded by `typeof`. The unit tests' browser has none, so tests stub it.

**5. What he sees differently**

No jump, and less blank on its side after a tall upright message. Otherwise it should look the same.

**6. The code**

`HolidaysPanel.tsx`: replace the effect and its comment. The markup is unchanged.

```tsx
  /* WHAT IS SAID LIES OVER THE FORM AND TAKES NO ROOM IN IT (his D4741), so nothing moves as it comes, goes or wraps anew. The one figure kept is the tallest it
     has been in this opening: the empty space under the dates, so the last of them can be swiped out from under it. It only grows, and growing there moves nothing.
     Read whenever the message's own height changes, not when the form is drawn: a phone turned draws nothing (29 Dec 26). ui/scheduler/23-days.css `.hol-form` */
  const form = useRef<HTMLDivElement>(null), room = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const f = form.current, r = room.current
    if (!f || !r || typeof ResizeObserver === 'undefined') return
    let tallest = 0
    const ro = new ResizeObserver(() => {
      if (r.offsetHeight <= tallest) return
      tallest = r.offsetHeight
      f.style.setProperty('--room', `${tallest}px`)
    })
    ro.observe(r)
    return () => ro.disconnect()
  }, [])
```

`23-days.css` (rewrite the comment above to the rule in 2):

```css
.holwin .hol-form{--hold:max(52px,var(--room,0px));margin-bottom:calc(52px - var(--hold))}
.holwin .hol-gap{height:var(--hold)}
.holwin .hol-foot{position:sticky;bottom:0;z-index:1;background:var(--panel)}
.holwin .hol-room{position:absolute;left:0;right:0;bottom:100%;background:var(--panel)}
/* :not(:empty), > * and > * + * as they are */
@media (max-height:500px){
  .holwin .hol-form{--most:56px;--hold:max(52px,min(var(--room,0px),var(--most)))}
  @supports (height:1dvh){.holwin .hol-form{--most:max(56px,calc(100dvh - 300px))}}
  .holwin .hol-room{display:flex;flex-direction:column;gap:8px;max-height:var(--most);overflow-y:auto}
  /* the other three as they are */
}
```

`kbscroll.ts` `keptClear`: the foot's own box is now the buttons alone, so the keyboard's lift and "Keep editing" must count what hangs above it:

```ts
    if (s.position === 'sticky' && s.bottom !== 'auto') {
      /* from the top of what it draws: the Holidays form's messages hang above its buttons and cover as much (D4741) */
      const r = f.getBoundingClientRect(), drawn = [...f.children].map(c => c.getBoundingClientRect()).filter(c => c.height > 0)
      foot = r.bottom - Math.min(r.top, ...drawn.map(c => c.top)); break
    }
```

`docs/ui-contracts.md`, the D4741 bullet: "sticks to the top of the buttons" becomes "hangs above the buttons, over the form".

**Unit test.** It replaces "the space above the foot gives up…" in `holidaystatus.test.tsx`. I ran it: today it fails at "turned upright" (56px, not 177px); with the new effect the whole file passes (32).

```tsx
  it('the space under the dates is as tall as what is said has ever been', () => {
    let tall = 0
    const told = new Set<() => void>()
    vi.stubGlobal('ResizeObserver', class {
      cb: () => void
      constructor(cb: () => void) { this.cb = cb }
      observe(e: Element) { if (e.matches('.hol-room')) told.add(this.cb) }
      unobserve() {}
      disconnect() { told.delete(this.cb) }
    })
    const high = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) { return this.matches('.hol-room') && this.childElementCount ? tall : 0 })
    const stands = (h: number) => { tall = h; told.forEach(cb => cb()); return document.querySelector<HTMLElement>('.hol-form')!.style.getPropertyValue('--room') }
    try {
      press('hol-cancel'); press('hol-add')
      pick(jan(4)); tall = 56; press('hol-save')
      expect(stands(56), 'said with the phone on its side').toBe('56px')
      expect(stands(177), 'turned upright: the same words, taller, nothing pressed').toBe('177px')
      pick(jan(5)); expect(q('hol-waiting')).toBeNull()
      expect(stands(42), 'the amber box gone: its room stays').toBe('177px')
      press('hol-cancel'); press('hol-add')
      expect(stands(0), 'opened again: nothing kept').toBe('')
    } finally { high.mockRestore(); vi.unstubAllGlobals() }
  })
```

**One row for an existing table** (not a new test), in `keep-editing-who-scrolls.test.tsx`, "the short name %s": `['under what is said, which hangs above the buttons from 500: brought out from under it', 520, 550, 160, 500]`. The fifth value places `.hol-room` from there to 578. It fails on today's `keptClear` (100, not 160). With the change that file (51) and `kbscroll.test.ts` (47) pass.

**Browser test**, after "held sideways" (not run):

```ts
/* A PHONE TURNED WITH A MESSAGE UP (29 Dec 26): the same words are 56 high on its side and 177 upright. The form went on with the height read before the turn, so a date
   tapped at the form's very end dropped every date 121 under the finger */
test('the Holidays form on a phone turned with a message up: swiped to its very end, a date tapped leaves the dates, Save and the window on the same pixel', async ({ page }) => {
  test.skip(!isPhone(), 'a phone turned')
  const turn = async (width: number, height: number) => { await page.setViewportSize({ width, height }); await page.waitForTimeout(300) }
  await turn(402, 700)
  await lwRole(page, 'admin')
  await raptorRole(page, 'admin')
  const tid = (id: string) => page.locator(`[data-testid="${id}"]`)
  await page.evaluate(() => { const w = window as any; w.loadWeek('03/01/2028'); Object.assign(w.signOf(1), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' }); w.setDayApproved(1, true) })
  await tid('settings-open').tap(); await tid('settings-days').tap()
  await tid('days-tab-holidays').tap(); await tid('hol-add').tap()
  for (let i = 0; i < 40 && !(await tid('holcal-day-2028-01-04').count()); i++) await tid('holcal-next').tap()
  await tid('holcal-day-2028-01-04').tap()
  const at = () => page.evaluate(() => {
    const y = (id: string) => document.querySelector(`[data-testid="${id}"]`)!.getBoundingClientRect().top
    const w = document.querySelector('[data-testid="win-holiday"]')!.getBoundingClientRect()
    return [y('holcal-day-2028-01-12'), y('hol-save'), w.top, w.bottom]
  })
  const moved = async (from: number[]) => (await at()).some((v, k) => Math.abs(v - from[k]!) >= 1)
  /* swiped to its very end: the blank between the calendar and what is said (or the buttons); below 0, dates still under it */
  const end = () => page.evaluate(() => {
    document.querySelector('[data-testid="win-holiday"] .win-body')!.scrollTop = 9999
    return document.querySelector('[data-testid="hol-room"]')!.getBoundingClientRect().top - document.querySelector('.hol-cal')!.getBoundingClientRect().bottom
  })
  await turn(750, 340)
  await tid('hol-save').tap(); await expect(tid('hol-waiting')).toBeVisible()
  await turn(402, 700)
  expect(await end(), 'turned upright: the last dates clear of what is said').toBeGreaterThanOrEqual(-0.5)
  let from = await at()
  await tid('holcal-day-2028-01-19').tap(); await expect(tid('hol-waiting')).toHaveCount(0)
  expect(await moved(from), 'the amber box gone at the very end').toBe(false)
  /* said upright, then gone; on its side no more blank than a message may take there; upright again, still */
  await tid('hol-save').tap(); await expect(tid('hol-waiting')).toBeVisible()
  await tid('holcal-day-2028-01-20').tap(); await expect(tid('hol-waiting')).toHaveCount(0)
  await turn(750, 340)
  expect(await end(), 'on its side, the blank under the dates').toBeLessThanOrEqual(56.5)
  await turn(402, 700); await end()
  from = await at()
  await tid('hol-save').tap(); await tid('holcal-day-2028-01-19').tap()
  expect(await moved(from), 'turned twice').toBe(false)
})
```

Today this fails at "the amber box gone at the very end" (121). With that line passed, it fails at the blank (177).

**Must change with it:** the older D4741 test's `clear` line reads `.hol-foot`'s top. Point it at `[data-testid="hol-room"]`, or it proves nothing.

**7. Weighed and set aside**

- An observer that keeps both figures: the form is still short between the message going and the reading, so it jumps.
- A `resize` listener: misses fonts and text size.
- Unseen copies of past messages as the spacer: no measuring, but doubled buttons and a growing pile.
- The space inside the foot, see-through: no script for growth, but it needs taps let through, and "Keep editing" would count empty space as covering.
- The buttons outside the scrolling part: clean, but rebuilds the window and its tests.
- A fixed large space: a permanent blank.

**Where the builder may go wrong**

- Leaving out the message's own background: dates show through it.
- Leaving out the `keptClear` change: a box can stop behind a message.
- Keeping the per-paint reading "as well": that is the second figure again.
- Writing `--hold` on any element but `.hol-form`: `--room` is set there.
- Moving the message out of the foot: it would no longer hang on the buttons, and the line-hiding rule needs the two side by side.
- Trusting this page for the styles. Repeat your table at 700 (19 Jan should stay at 254) and 874, and look for a hairline between message and buttons, on a real iPhone too.

My trial files are in `D:/raptor-work/651/readers/DS-O/raptor-port/src/zz-651-DS-O/`. No app file was changed.

FINDS (from reading only, not pressed or seen):
FIND 1 | TODAY | an admin, on a PC whose browser is about 860 or more high and whose scrollbars take room ; the Calendar window, Holidays ; + Add, a date in a year with no leave period, Save: the window's scrollbar should appear with the message and push the dates and Save sideways by its width. This design does not cure it. `scrollbar-gutter:stable` on `.holwin .win-body` would, but leaves an empty strip he would see. Test browsers may hide scrollbars, so look on a real PC | D4741: breaks it

END-MARK 651-DS-O

## GPT-6.3 Astra

BEGIN-MARK 651-DS-A

## 1. Cause

`HolidaysPanel.tsx:405–413` measures the message only when the form draws again, whereas `23-days.css:154–170` changes its height independently, and `FloatWindow.tsx:123–135` and `floatwin.ts:311–324,382–403` can reposition the window without redrawing the form. At the end of the scroll, the tap reduces the space occupied from 177 to 56 pixels, so the browser takes back 121 pixels of scroll and the dates drop exactly that far.

Halfway down, the old scroll position remains possible. At 874 high, the form had already caught up.

## 2. One rule

**The message must have no part in deciding where the dates or buttons stand. Remember only the greatest height needed to uncover the last date.**

Remove `--said`. Let the browser place the message immediately above the sticky buttons, outside the ordinary flow of the form. Keep the full remembered space after the calendar. Only the actual message paints over dates or intercepts presses.

The existing negative margin still excludes everything above 52 pixels from the window's opening height.

## 3. How it holds

| Change | What happens |
|---|---|
| Turn either way, twice, empty or speaking | The browser places the message correctly on every turn. Its measured height can increase the remembered space. No redraw of the form is required. |
| Halfway down or at the end | A message appearing or growing permits more scrolling. Disappearing or shrinking never takes scrolling away. No correction of the user's scroll position. |
| Keyboard rises or goes | A shorter window retains the same rule. On iPhone, the existing visible-screen handling brings up a covered input. An already visible input stays where it is. |
| Drag, desktop resize, zoom, larger letters, late font | Moving alone changes nothing. Rewrapping changes the measured box. The buttons keep their natural height, including when their words wrap. |
| Close and reopen | A fresh form starts at 52 pixels (`DaysWindow.tsx:335`). |
| Save and add another | Only the calendar starts afresh (`HolidaysPanel.tsx:372–377,460`). Keep the space. |
| Change a holiday | Delete, Cancel and Save use the same naturally sized row. |
| Five or six weeks | `DateCal.tsx:491–493` already draws 42 places. A genuine calendar height change belongs to the calendar and must remain independent of the message. |

**My choice on turning.** Remember the greatest height across both orientations. Limit its use sideways to the same height allowed for the message. Restore it upright. Keeping all 177 pixels in the 340-high view could leave the last date above an otherwise empty screen at the very end. Forgetting the height on each turn would lose the protection on returning.

Only a change in available screen space may reduce the usable allowance. A message disappearing never does.

## 4. No flicker or loop

Measure before paint on each form redraw and observe the message's actual border box between redraws. Write only an increase. The measurement changes the gap, never the measured box. Reserve the scrollbar's width so that acquiring a scrollbar cannot wrap the message again.

`topbarvar.ts:10–42` already uses fractional heights and a guarded border-box observer. Its deferred update addresses a change to an observed ancestor. Here the window's height remains constant, so avoid that extra frame. `InputsCal.tsx:637–659` supplies the resize precedent.

The fake browser has neither real layout nor a native `ResizeObserver`. Simulate notifications explicitly. The resize fallback alone cannot detect every late font change.

## 5. Visible difference

The reported jump disappears. A longer message can still cover dates until the next swipe, exactly as approved. A desktop with permanent scrollbars may have a slightly narrower usable form. Extreme enlargement that makes the buttons and message taller than the available window remains a physical limit.

## 6. Exact changes

`src/ui/HolidaysPanel.tsx:41,405–413,469`

```tsx
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
```

```tsx
  // D4741: only the distance needed to uncover the last date is remembered.
  // The message stands above the buttons without taking any space in the flow.
  const form = useRef<HTMLDivElement>(null), room = useRef<HTMLDivElement>(null)
  const grow = useCallback(() => {
    const f = form.current, r = room.current
    if (!f || !r) return
    const height = Math.max(52, r.getBoundingClientRect().height)
    if (height > (parseFloat(f.style.getPropertyValue('--room')) || 0)) {
      f.style.setProperty('--room', `${height}px`)
    }
  }, [])

  useLayoutEffect(grow)
  useLayoutEffect(() => {
    const r = room.current
    if (!r) return
    if (typeof ResizeObserver === 'function') {
      const watch = new ResizeObserver(grow)
      watch.observe(r, { box: 'border-box' })
      return () => watch.disconnect()
    }
    const vv = window.visualViewport
    window.addEventListener('resize', grow)
    vv?.addEventListener('resize', grow)
    return () => {
      window.removeEventListener('resize', grow)
      vv?.removeEventListener('resize', grow)
    }
  }, [grow])
```

```tsx
      <div className="hol-room" data-testid="hol-room" data-above-foot="" ref={room}>
```

`src/ui/scheduler/23-days.css:154–160` replace, retaining the existing rules from 161 onward.

```css
/* D4741: the message paints above the buttons. The gap alone supplies
   the scroll distance. Its excess over 52px never grows the window. */
.holwin .hol-form{
  --held:var(--room,52px);
  margin-bottom:calc(52px - var(--held))
}
.holwin .hol-gap{height:var(--held)}
.holwin .hol-foot{position:sticky;bottom:0;z-index:1;background:var(--panel)}
.holwin .hol-room{
  position:absolute;left:0;right:0;bottom:100%;
  background:var(--panel)
}
```

Replace line 167 inside the existing short-screen rule. Keep 168–170, including refusal first.

```css
  .holwin .hol-form{
    --cap:56px;
    --held:min(var(--room,52px),var(--cap))
  }
  @supports (height:100dvh){
    .holwin .hol-form{--cap:max(56px,calc(100dvh - 300px))}
  }
  .holwin .hol-room{
    display:flex;flex-direction:column;gap:8px;
    max-height:var(--cap);overflow-y:auto
  }
```

Replace line 180.

```css
.holwin .win-body{
  padding-bottom:0;scrollbar-gutter:stable;overflow-anchor:none
}
@supports not (scrollbar-gutter:stable){
  .holwin .win-body{overflow-y:scroll}
}
```

`src/ui/kbscroll.ts:162` must still count the visible message for both keyboard clearance and Keep editing.

```ts
    if (s.position === 'sticky' && s.bottom !== 'auto') {
      foot = f.getBoundingClientRect().height
      const above = f.firstElementChild
      if (above?.matches('[data-above-foot]:not(:empty)')) {
        foot += above.getBoundingClientRect().height
      }
      break
    }
```

### One unit test

Replace `src/ui/holidaystatus.test.tsx:189–202`. Today's failure is **56 instead of 177.375** after a supplied height change without a redraw. Retain the empty, green, waiting and dismissed cases. The former assertion about the stored current height disappears with that duplicate figure.

```tsx
  it('the room grows without a redraw, stays when the message goes, and starts afresh on reopening', () => {
    press('hol-cancel')
    let resize: (() => void) | undefined
    vi.stubGlobal('ResizeObserver', class {
      fn: () => void
      constructor(fn: () => void) { this.fn = fn }
      observe(e: Element, options?: ResizeObserverOptions) {
        if (e === q('hol-room') && options?.box === 'border-box') resize = this.fn
      }
      unobserve() {}
      disconnect() { if (resize === this.fn) resize = undefined }
    })
    try {
      press('hol-add')
      const m = el('hol-room')
      const at = () => el('hol-room').closest<HTMLElement>('.hol-form')!
        .style.getPropertyValue('--room')
      let high = 56
      const height = () => !m.childElementCount ? 0
        : m.querySelector('.hol-wait') ? high : 47
      vi.spyOn(m, 'offsetHeight', 'get').mockImplementation(height)
      vi.spyOn(m, 'getBoundingClientRect').mockImplementation(
        () => ({ height: height() } as DOMRect)
      )
      press('hol-kind-off')
      expect(at()).toBe('52px')
      press('hol-kind-ph')
      pick(jan(4))
      expect(at()).toBe('52px')
      press('hol-save')
      expect(at()).toBe('56px')
      high = 177.375
      resize?.()
      expect(at()).toBe('177.375px')
      high = 56
      resize?.()
      expect(at()).toBe('177.375px')
      pick(jan(5))
      expect(q('hol-waiting')).toBeNull()
      expect(at()).toBe('177.375px')
      press('hol-cancel')
      expect(resize).toBeUndefined()
      press('hol-add')
      expect(at()).toBe('52px')
    } finally {
      vi.restoreAllMocks()
      vi.unstubAllGlobals()
    }
  })
```

### Browser test

Strengthen `e2e/leavewar.spec.ts:4793` because the message now extends above the sticky box.

```ts
  const clear = await page.evaluate(() =>
    document.querySelector('.hol-cal')!.getBoundingClientRect().bottom -
    document.querySelector('.hol-room')!.getBoundingClientRect().top)
```

After line 4907, use the existing setup at 4870–4878 unchanged in each direction.

```ts
for (const upright of [true, false]) {
  test(`the Holidays form turned ${upright ? 'upright' : 'sideways'}: at the very end a date pressed stays under the finger, and Save stays put`, async ({ page }) => {
    test.skip(!isPhone(), 'a phone turned with a holiday kept waiting')
    await page.setViewportSize({ width: 402, height: 700 })
    await lwRole(page, 'admin')
    await raptorRole(page, 'admin')
    const tid = (id: string) => page.locator(`[data-testid="${id}"]`)
    await page.evaluate(() => {
      const w = window as any
      w.loadWeek('03/01/2028')
      Object.assign(w.signOf(1), {
        cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump'
      })
      w.setDayApproved(1, true)
    })
    await tid('settings-open').tap()
    await tid('settings-days').tap()
    await tid('days-tab-holidays').tap()
    await tid('hol-add').tap()
    for (let i = 0; i < 40 && !(await tid('holcal-day-2028-01-04').count()); i++)
      await tid('holcal-next').tap()

    const up = { width: 402, height: 700 }
    const side = { width: 750, height: 340 }
    const day = upright ? '19' : '31'
    const turn = async (size: typeof up) => {
      await page.setViewportSize(size)
      await page.waitForTimeout(300)
    }
    const finger = async (id: string) => {
      const p = await tid(id).evaluate(e => {
        const b = e.getBoundingClientRect()
        const x = b.left + b.width / 2, y = b.bottom - 4
        return { x, y, hit: e.contains(document.elementFromPoint(x, y)) }
      })
      expect(p.hit, `${id} under the finger`).toBe(true)
      await page.touchscreen.tap(p.x, p.y)
    }

    await turn(upright ? side : up)
    await tid('holcal-day-2028-01-04').evaluate(e => {
      const b = e.closest('.win-body')!
      b.scrollTop += e.getBoundingClientRect().top -
        b.getBoundingClientRect().top - 5
    })
    await finger('holcal-day-2028-01-04')
    await finger('hol-save')
    await expect(tid('hol-waiting')).toBeVisible()
    await turn(upright ? up : side)

    const body = tid('win-holiday').locator('.win-body')
    await body.evaluate(b => { b.scrollTop = b.scrollHeight })
    const at = () => page.evaluate(day => {
      const rect = (id: string) =>
        document.querySelector(`[data-testid="${id}"]`)!.getBoundingClientRect()
      const w = rect('win-holiday'), m = rect('hol-room')
      const b = document.querySelector('[data-testid="win-holiday"] .win-body')!
      return {
        place: [rect(`holcal-day-2028-01-${day}`).top,
          rect('hol-save').top, w.top, w.bottom, b.scrollTop, b.scrollHeight],
        left: b.scrollHeight - b.clientHeight - b.scrollTop,
        clear: document.querySelector('.hol-cal')!.getBoundingClientRect().bottom - m.top
      }
    }, day)
    const before = await at()
    expect(before.place[4]).toBeGreaterThan(0)
    expect(Math.abs(before.left)).toBeLessThan(1)
    expect(before.clear).toBeLessThanOrEqual(0.5)
    await finger(`holcal-day-2028-01-${day}`)
    await expect(tid('hol-waiting')).toHaveCount(0)
    await expect(tid('hol-outdate')).toBeVisible()
    await expect(tid('hol-dates')).toHaveAttribute('data-to', `2028-01-${day}`)
    const after = await at()
    expect(after.place.map((v, i) => Math.abs(v - before.place[i]!) < 1),
      'the date, Save, both window edges, the scroll and its extent')
      .toEqual([true, true, true, true, true, true])
    expect(Math.abs(after.left)).toBeLessThan(1)
  })
}
```

Upright fails today by the measured 121 pixels. Sideways should expose the opposite error, a scroll extent growing when the old upright measurement is replaced. That second failure is predicted. Keep 874 as a passing control. Check the first painted frame as well as settled positions, and watch for observer-loop warnings.

## 7. Set aside

- Resize listeners alone miss font changes and independent wrapping.
- Observing both old figures preserves the possibility of disagreement.
- Styles alone cannot remember the tallest previous message.
- Restoring the scroll after a tap risks a visible jump and fights the user's swipe.

```text
FIND 1 | TODAY | admin ; Settings → Calendar → Holidays ; Add, turn sideways, pick published 4 Jan 2028 without a leave period, Save, turn upright, swipe to the end, tap 19 Jan | D4741: breaks it
```

Rulings: None made in this session.  
Walk: NOT DONE — design only.  
Not checked: Proposed code and tests have not run. I used the supplied measurements and this copy only. No other designer's conclusion encountered. No files changed.

**Where may the builder go wrong?** Measuring the entire scrollable message instead of its visible box, forgetting keyboard clearance, or letting the browser test automatically scroll the date before tapping it. That last mistake could conceal the very fault being fixed.

END-MARK 651-DS-A
