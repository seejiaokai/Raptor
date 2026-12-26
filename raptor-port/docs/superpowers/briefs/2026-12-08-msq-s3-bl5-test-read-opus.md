# Fresh blind read — e2e/msq-s3-bell.spec.ts (BL5): what is missing

Reader: a fresh Opus, blind to the builder's account (no HANDOFF, OUTSTANDING, handpass or briefs opened). Read only;
nothing run. Sources read: the spec; ui-contracts.md 5409–5490 (the grey mark, the number first, the Show order, the
colours); the build-1 plan §19.5 (V21/V22) and §19.13 (V38–V43); ui/topbits.tsx (BellList, BellLine, BellShowRow,
SqnBox, bellMarks, NumCol, AfterName); scheduler/02-shell.css 220–287 and 400–402; the head of
ui/msq-s3-bell.test.tsx; playwright.config.ts; 00-foundation-login.css's tokens (--accent #3BC6E8, --ink-2 #B6C0CB).

Twelve findings, most important first. 1–4 are real holes (a broken bell passes); 5–7 are loose or vacuous
assertions; 8–11 are minor; 12 is a scope note.

---

## 1. The "one column, as wide as the widest number" mechanism is never exercised — every shown number is the same width (HIGH)

**What broken bell still passes.** The column's width comes from stacking every shown number once, unseen (`.bl-sqw`),
in one grid cell under the shown one. The test's only evidence for it is "every column's left and every name's left
are equal". But:
- The only numbers on any bell in this world are 142 and 149 (all three digits), and the app loads no web font
  (no `@font-face` anywhere; `.bl-sqn`'s `'Barlow Condensed','Inter Tight',sans-serif` falls back to the machine's
  sans-serif — Arial on Windows, DejaVu on a Linux runner — whose digits are tabular). So "142" and "149" boxes are
  equal width with or without the mechanism. A bell whose `NumCol` drew no `.bl-sqw` at all (each column sized by its
  own number) passes every assertion. On his iPhone (Apple's font, proportional digits by default) the same broken
  bell would show ragged names.
- `.bl-sqw`'s `visibility:hidden` is never read. Drop that rule and every column overprints "142" and "149" on top of
  the shown number (garbled digits) — the test still passes: `num` reads only `.bl-sqn:not(.bl-sqw)`.
- Nothing checks the unseen boxes share the shown box's cell (see finding 2 for the stacking failure).

**Cause.** No line of a squadron whose number has a different width; the hidden stack's own properties are not read.

**Fix.** (a) Read the stack and assert it directly, in test 1 and test 3:
```ts
// in readBell, per line:
sqw: [...(col?.querySelectorAll('.bl-sqw') ?? [])].map(e => { const r = e.getBoundingClientRect(); return { t: (e.textContent || '').trim(), left: r.left, top: r.top, w: r.width, h: r.height, vis: getComputedStyle(e).visibility } }),
// in the test, for every line with a column:
const shownNums = [...new Set(b.lines.map(l => l.num?.t).filter(Boolean))].sort()
expect(l.sqw.map(s => s.t).sort(), `"${l.words}": the column stacks every shown number once`).toEqual(shownNums)
for (const s of l.sqw) {
  expect(s.vis, 'the stacked numbers are unseen').toBe('hidden')
  expect(Math.abs(s.left - l.col!.left)).toBeLessThanOrEqual(0.5)       // in the column's one cell
  expect(Math.abs(s.top - l.col!.top)).toBeLessThanOrEqual(0.5)
}
expect(Math.abs(l.col!.w - Math.max(...l.sqw.map(s => s.w)))).toBeLessThanOrEqual(0.5)   // as wide as the widest
```
(b) Make the widths actually differ, so "whichever number is widest" is held, not assumed: give the world a line of
a squadron whose number has a different digit count (e.g. make the new squadron "1500" or "15" instead of 150 and
have its admin give Hunter Plan of it, if the access rules allow — then Saber's bell holds 142, 149 and a 4- or
2-digit line). If the world cannot carry such a line, at minimum assert in-test that the widths differ before
trusting the equal-lefts check, so the test says when it is proving nothing:
```ts
const ws = b.lines.flatMap(l => l.sqw.map(s => s.w))
test.info().annotations.push({ type: 'widths', description: String([...new Set(ws.map(w => w.toFixed(2)))]) })
// and, once the world has a different-width number: expect(Math.max(...ws) - Math.min(...ws)).toBeGreaterThan(1)
```

## 2. Nothing holds the number on the name's row — a column that stacks its boxes in rows passes (HIGH)

**What broken bell still passes.** `.bl-col>.bl-sqn,.bl-col>.bl-sqw{grid-area:1/1}` is what puts the hidden numbers
and the shown one in one cell. Lose it (a typo, a later rule, a changed child order) and the inline-grid auto-places
three children in three ROWS: the column is three boxes tall, its first row (a hidden box) sits on the name's
baseline, and the visible number is drawn two rows below, under the name. Every horizontal assertion still holds
(same left, same width, centred, name 7px after the column). Likewise a lost `vertical-align` or a number dropping a
line is never seen: no assertion reads `top`/`bottom`, though `box()` collects them.

**Cause.** The test measures only x positions.

**Fix.**
```ts
for (const l of b.lines) if (l.col) {
  if (l.num) expect(Math.abs(l.col.h - l.num.h), `"${l.words}": the column is one box tall`).toBeLessThanOrEqual(0.5)
  const nameMid = (l.name!.top + l.name!.bottom) / 2, colMid = (l.col.top + l.col.bottom) / 2
  expect(Math.abs(colMid - nameMid), `"${l.words}": the number on the name's row`).toBeLessThanOrEqual(2)
}
// and the home number after the name, the same:
expect(Math.abs((plan149.after!.top + plan149.after!.bottom) / 2 - (plan149.name!.top + plan149.name!.bottom) / 2)).toBeLessThanOrEqual(2)
```
(For test 3, the own-account line's empty column too: `col.h` equal to the numbered line's `col.h`.)

## 3. Only the text colour is held — the box's edge (.6) and fill (.16), and the Show button's, are not (HIGH-MEDIUM)

**What broken bell still passes.** The contract's recipe is "the number and the edge the colour, the edge at .6, the
fill the colour at .16", and the switched-on Show button "by the same recipe". The test asserts `color` only. A bell
whose boxes kept the grey edge and grey wash with orange digits, or whose Show buttons stayed the app's blue wash with
an orange number (e.g. a later `.fchip.on` rule at equal or higher weight winning `background`/`border-color`), passes.
`box()` already reads `bg` and `edge` and nothing uses them; the Show-button read collects only `color`.

**Cause.** Unused reads; incomplete Show-button read.

**Fix.**
```ts
const rgba = (rgb: string, a: number) => rgb.replace('rgb(', 'rgba(').replace(')', `, ${a})`)
// per numbered line:
expect(l.num!.edge).toBe(rgba(START[l.num!.t], 0.6))
expect(l.num!.bg).toBe(rgba(START[l.num!.t], 0.16))
// the home number after the name:
expect(plan149.after!.edge).toBe(rgba(START['142'], 0.6))
expect(plan149.after!.bg).toBe(rgba(START['142'], 0.16))
// readBell's Show buttons: add  bg: getComputedStyle(b).backgroundColor, edge: getComputedStyle(b).borderTopColor
for (const n of ['142', '149', '150']) {
  const s = b.show.find(x => x.t === n)!
  expect(s.edge).toBe(rgba(START[n], 0.6)); expect(s.bg).toBe(rgba(START[n], 0.16))
}
```
(Chrome serialises these as `rgba(242, 140, 40, 0.6)` / `rgba(242, 140, 40, 0.16)`.)

## 4. "A line once read keeps its number's colour" (V38, the e3d2 drawing) is never driven; the dot check can assert nothing (MEDIUM)

**What broken bell still passes.** Every line in this world is unread when read: no assertion ever sees a read line.
The read state is exactly where the cascade changes (`.bl-line.unread .bl-t` vs the muted `.bl-t`), and a later rule
such as `.bl-line:not(.unread) .bl-sqn{color:var(--ink-3)}` or an opacity on read lines would break the approved
two-lines-read drawing — the unit test holds only the style attribute, not what the stylesheet paints, so only this
test can hold it. Separately, `if (l.unread) expect(l.dot!.bg)…` asserts nothing if no line is unread.

**Fix.** In test 1, before the loop: `expect(b.lines.some(l => l.unread), 'an unread line for the dot check').toBe(true)`.
Then press "Mark all read" and re-read:
```ts
await page.click('[data-testid="bell-markall"]')
await expect(page.locator(`${LIST} .bl-line.unread`)).toHaveCount(0)
const r = await readBell(page)
for (const l of r.lines) {
  expect(l.num!.color).toBe(START[l.num!.t]); expect(l.num!.edge).toBe(rgba(START[l.num!.t], 0.6)); expect(l.num!.bg).toBe(rgba(START[l.num!.t], 0.16))
  expect(l.dot!.bg, 'a read line has no dot').toBe('rgba(0, 0, 0, 0)')
}
const p = r.lines.find(l => l.num!.t === '149')!
expect(p.after!.color).toBe(START['142'])
// and no fading of the line itself
expect(await page.evaluate(L => [...document.querySelectorAll(`${L} .bl-line, ${L} .bl-sqn`)].every(e => getComputedStyle(e).opacity === '1'), LIST)).toBe(true)
```

## 5. "Nothing pushed past the list's edge" is vacuous (MEDIUM)

**What broken bell still passes.** `l.right` is the `.bl-line` button's own box, which is `width:100%` of the scroller
— it can never exceed the list, whatever its contents do. A title row whose number, name, home number and date
overflow (on the phone, say), or the age at the right squeezed under the title, passes.

**Fix.** Read the title row and the age, and check overflow and the list against the screen:
```ts
// per line in readBell:
t: box(l.querySelector('.bl-t')), main: box(l.querySelector('.bl-main')), ago: box(l.querySelector('.bl-ago')),
tOver: (() => { const t = l.querySelector('.bl-t') as HTMLElement | null; return t ? t.scrollWidth - t.clientWidth : 0 })(),
// and, once: vw: window.innerWidth
// in the test:
expect(l.tOver, `"${l.words}": the title row fits`).toBeLessThanOrEqual(0)
for (const x of [l.col, l.name, l.after].filter(Boolean)) expect(x!.right).toBeLessThanOrEqual(l.main!.right + 0.5)
expect(l.main!.right).toBeLessThanOrEqual(l.ago!.left)
expect(b.listRight).toBeLessThanOrEqual(b.vw)
```

## 6. "Nothing before the box" and "the names where the line starts" are held loosely (MEDIUM-LOW)

**What broken bell still passes.** Test 1 checks `num.left >= dot.right` — a stray margin before the column (the 6px
`.bl-sqn` margin leaking onto `.bl-col`, or any indent) passes as long as the name stays 7px after it. Test 2 checks
`name.left - dot.right < 20`: a 9px column gap plus a leftover 10px indent passes.

**Fix.** Measure against the title row's own start (`t` from finding 5):
```ts
// test 1 and test 3, every line with a column:
expect(Math.abs(l.col!.left - l.t!.left), `"${l.words}": nothing before the box`).toBeLessThanOrEqual(0.5)
expect(Math.abs(l.num!.w - l.col!.w), 'the box fills the column').toBeLessThanOrEqual(0.5)   // the drawing's "box filling the column"
// test 2:
expect(Math.abs(l.name!.left - l.t!.left), `"${l.words}": the name where the line starts`).toBeLessThanOrEqual(0.5)
```

## 7. The Show buttons' off look while colours are on is never held; the one-on check is "not orange" (MEDIUM-LOW)

**What broken bell still passes.** The contract: a Show button switched OFF keeps today's grey chip while others wear
colours; with one switched on, that one keeps the app's own switched-on look. Test 1 has no off button; test 2 only
asserts the one on button's colour is not 149's gold — a grey, white or 142-orange button passes, and its edge/fill
are unread. Only the browser holds this (the unit test holds the `sqc` class, not what the cascade paints).

**Fix.** Add a case with two on and one off (Saber: 142 and 149 on, 150 off), and tighten test 2. Move the mouse off
the row first — the last button pressed is still under the pointer, and `.fchip:hover` paints an off chip `--ink`:
```ts
await page.mouse.move(2, 2)   // nothing hovered (a move is not a press: the list stays open)
const off = b.show.find(s => s.t === '150')!
expect(off.on).toBe(false)
expect(off.color).toBe('rgb(182, 192, 203)')            // --ink-2, the grey chip
expect(off.bg).not.toContain('59, 130, 246')            // no 150 wash
// test 2, the one button on:
expect(on.color).toBe(DOT_BLUE); expect(on.bg).toBe('rgba(59, 198, 232, 0.16)'); expect(on.edge).toBe('rgba(59, 198, 232, 0.6)')
```

## 8. The home number's place is "somewhere right of the name"; other lines wearing one is not caught (MINOR)

`plan149.after!.left > name.right` passes at 1px or 40px; the contract says 6px after the name, the date 7px after
it. Fix: `expect(Math.abs(plan149.after!.left - plan149.name!.right - 6)).toBeLessThanOrEqual(0.5)` and, reading
`.bl-day`, `expect(Math.abs(day.left - plan149.after!.right - 7)).toBeLessThanOrEqual(0.5)`. Also
`for (const l of b.lines) if (l !== plan149) expect(l.after, \`"${l.words}" wears no home number\`).toBeNull()` — markup
the unit test mostly holds, so minor, but free here.

## 9. "Phone" is only a viewport; desktop is not his 125% (MEDIUM-LOW)

The phone runs at device scale 1, no touch, no mobile flag, a mouse click on the bell; the desktop at scale 1. His
iPhone is scale 3 with touch, and his PC runs at 125% — Chrome snaps 1px borders to whole device pixels, so box widths
and the 0.5px tolerances behave differently there, and `:hover` sticks differently under touch. Fix: run the phone
case with `test.use({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true })`
(and tap the bell and Show buttons with `locator.tap()`), and the desktop case once more with `deviceScaleFactor: 1.25`.
This needs the describe to take its sizes through `test.use`, not `setViewportSize` in `beforeEach`.

## 10. Fixed waits and unchecked set-up (LOW — flakiness, and a 142 line that could be any 142 line)

- `wait(250)` after each Show press and after opening, `wait(600)` after an input Save: on a slow machine the read can
  run before the redraw. Replace with conditions: after a Show press
  `await expect(b).toHaveAttribute('aria-pressed', String(on))`; after opening, wait for the line count to settle
  (`await expect(page.locator(`${LIST} .bl-line`)).not.toHaveCount(0)`).
- `fileDuty` never checks the Duty was kept (it only closes the window if still open), and test 1 accepts any line
  numbered 142. If the filing silently failed but some other 142 line reached Saber, test 1 still passes. Assert the
  line itself: `expect(b.lines.some(l => l.num?.t === '142' && /Hunter/.test(l.words))).toBe(true)` (or the exact
  "You were added" words the header names).
- `makeWorld`'s `expect('#sqNew').toBeVisible()` does not prove 150 was made (the button is there either way); test 1
  catches it later through the 150 Show button, so only the message is poor. Better: `await expect(page.getByText('150', { exact: true }).first()).toBeVisible()` in the squadron list.
- Six world-builds of three sign-ins each, under a 120s cap, on three CI workers sharing one preview server — watch the
  times; a retried pass in CI would hide it.

## 11. Hunter's test does not say which numbers he sees (MINOR)

`numbered.length > 0` passes whatever number is shown. Add
`expect(numbered.map(l => l.num!.t)).toContain('142'); expect(numbered.map(l => l.num!.t)).not.toContain('150')`,
and assert the own line wears no home number after its name (`expect(l.after).toBeNull()` — the unit test holds the
markup, so minor). Also hold the empty column's height (finding 2) and its unseen stack (finding 1) on his own line.

## 12. Scope note (not counted as a defect of this file)

The plan's e2e share (§19.5 "against the drawing", §19.13 "the bell and the Display page against their drawings")
is wider than this file: no figure is measured against the approved drawings (e3d, e3h) — the contract itself
records that measure as still owed — and the Display page and its sliders live in other e2e files
(msq-s3-display-touch, msq-s3-display-wrap). The kept grey mark (one squadron on, a line of another squadron about
himself, painted grey after the name, never coloured) is also not held in a browser here; its paint is a stylesheet
fact the unit test cannot hold (low priority).
