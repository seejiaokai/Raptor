# Pilot: "### The Scheduler Board" (scheduler.md, "Built, stated here: their tests hold only part") — how far the tests are from holding each line whole

Read-only measure, 4 Dec 26. Repo: C:/Users/User/projects/Raptor/.claude/worktrees/chat-259-rules-homes-84e25b (raptor-port/).
Rule used: a claim is HELD only where an assertion is named that would fail if the claim were broken. A unit test (jsdom) holds
no size, position or visibility; a CSS-reading unit test holds "the stylesheet says X", not that the board applies it.
Paths below are under raptor-port/.

---

## 1. "The Scheduler Board's other glows go, each keeping its ring: the landing…" [D877, D860]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 1 | Landing flash after a drag: ring kept, no glow | HELD | src/ui/glowoff-css.test.ts "the picked-up look and the landing flash…": `expect(m![1]!.trim()).toBe('inset 0 0 0 2px var(--accent)')` + "the landing flash and every drag still wear the recipe": `expect(...'.lift'...).toMatch(/var\(--lift-box\)/)` |
| 2 | Landing flash after an Undo: same | HELD | same recipe; whole-app roll-call src/ui/noglow-css.test.ts "no rule lights its own colour…": `expect(bad, …).toEqual([])` |
| 3 | Picked-up look: ring kept, no glow | HELD | glowoff-css `--lift-box` toBe, above |
| 4 | Crew a tapped warning lights, red: ring, no glow | HELD | glowoff-css PLACES loop: `expect(bodies.join(' ')).toMatch(ring)` and `expect(blurOf(l)).toBe(0)` for `.puck.wfoc` |
| 5 | … amber | HELD | same loop, `.puck.wfoc.advf` |
| 6 | … grey | HELD | same loop, `.puck.wfoc.notef` |
| 7 | Time boxes lit red | HELD | same loop, `.badtm.wfoc` |
| 8 | Time boxes lit amber | HELD | same loop, `.badtm.wfoc.advf` |
| 9 | Time boxes lit grey keep a (grey) ring | NOT HELD | no `.badtm.wfoc.notef` rule exists in the CSS and none in PLACES. Unit (CSS read): assert a grey time-box ring rule, once it is settled whether a grey warning lights time boxes at all (see contradictions) |
| 10 | Puck earning OIL in OIL Earn | HELD | PLACES loop, `.puck.oilglow` |
| 11 | His own puck keeps its purple fill | HELD | "his own puck keeps its purple fill": `toMatch(/background-color:var\(--me\)/)` |
| 12 | His own puck keeps its purple ring, no glow | HELD | PLACES loop, `.puck.me:not(...)` → `box-shadow:0 0 0 2px #F0B6FF` |
| 13 | Puck lit by a highlight chip | HELD | PLACES loop, `.puck.hl` |

Caveat on all HELD: CSS-file tests; a glow written as an inline style in TS would pass.
**Verdict: NEEDS 1 TEST CASE** (unit: the grey time-box ring).

## 2. "On a phone on its side the Scheduler Board's Calendar, title…" [D1780, D1800]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 1 | Calendar, title, day strip, search scroll away with the list | HELD | e2e/board-layout.spec.ts "at rest the board is as before; scrolled…": `expect(s.titleBottom).toBeLessThanOrEqual(s.boardTop + 1)` and `expect(s.topBottom - s.boardTop, 'the bar about 51px').toBeLessThan(70)` (the head sits inside .sb-top, so a pinned head would break the 70) |
| 2 | Bar of buttons stays at the top | HELD | same test: `expect(s.actTop).toBeGreaterThanOrEqual(s.boardTop - 1)`, `expect(s.barHit).toBe(true)` |
| 3 | … with the keys up too | HELD | "a box low on the screen tapped with the keys up…": `expect(g.barHit).toBe(true)`, `expect(g.actTop).toBeGreaterThanOrEqual(g.boardTop - 1)` |
| 4 | … on his iPhone (real Safari keyboard) | CANNOT | the browser fakes visualViewport; D1800's own row says the test browser cannot raise the real keyboard — settled by his look |
| 5 | With keys up the list gets about 151px | HELD (lower bound only) | `expect(SIDE.height - KB - g.topBottom).toBeGreaterThan(130)` |
| 6 | Nothing jumps when the keys open | NOT HELD | Browser: sideways phone, board scrolled, record bar/head/list positions, raise the fake keys with no box needing to rise, assert every position unchanged (±1px) |

**Verdict: KEEPS A REMAINDER** — "on his iPhone" stays; plus NEEDS 1 browser case.

## 3. "On a phone the Scheduler Board's desktop layout can be pinched…" [D1107, D1109]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 1 | The desktop layout on a phone can be pinched | HELD | e2e/pinchzoom.spec.ts "the day zooms out to the whole width and in to twice…": `expect((await board(page)).z).toBeCloseTo(2, 3)` |
| 2 | The day zooms, never the bar | HELD | same: `expect([s.barW, s.barL]).toEqual([PHONE.width, 0])` |
| 3 | The bar is the phone layout's own | NOT HELD | only its width is asserted; a squeezed desktop bar would pass. Browser: after a pinch, assert the phone bar's own parts (⋯ #sbMore visible, the second row) and no desktop-only buttons |
| 4 | … at its phone size | HELD | `expect(s.barW).toBe(PHONE.width)` |
| 5 | ✓ Done stays in reach | HELD | `expect(await pressable(page, '#sbDone')).toBe(true)` (before and after the pinch) |
| 6 | The day arrows stay in reach | NOT HELD | only #sbNextDay is tapped (Playwright's own actionability), no expect; ‹ never. Browser: after pinch out and pinch in, `pressable('#sbPrevDay')`, `pressable('#sbNextDay')` |
| 7 | Out until the whole day's width fits | HELD | `expect(s.sw).toBeLessThanOrEqual(s.cw + 1)` |
| 8 | … and no further out | NOT HELD | e2e only checks it fits (smaller passes); src/ui/pinchzoom.test.ts checks the helper's floor given by a caller, not that the board passes the fit width. Browser: pinch far out, assert `s.sw >= s.cw - 2` |
| 9 | In to twice normal, no further | HELD | `toBeCloseTo(2, 3)` after two big pinches; unit `expect(PINCH_MAX).toBe(2)` |
| 10 | Opens at today's size | HELD | `expect(s.z).toBe(1)` |
| 11 | Keeps its zoom across days | HELD | `expect((await board(page)).z, 'the next day keeps it').toBeCloseTo(kept, 3)` |
| 12 | … until ✓ Done | HELD | `expect(... 'after ✓ Done it opens at today\'s size').toBe(1)` |

**Verdict: NEEDS 3 TEST CASES** (browser: phone bar's own look; both day arrows pressable; zoom-out floor = fit).

## 4. "In the pinched desktop layout on a phone a puck dragged…" [D1107, D1109]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 1 | A puck held at the left edge scrolls the board that way | HELD | e2e/pinchzoom.spec.ts "a puck held at the left edge slides the day back…": `expect(...sl).toBeLessThan(start - 150)` |
| 2 | … at the right edge | NOT HELD | Browser: board scrolled to start, puck held at right edge, assert scrollLeft grows |
| 3 | … at the top / bottom edge | NOT HELD | Browser: pinched day, puck held near the bar's foot / screen foot, assert scrollTop moves (the sideways-phone tests in boardside.spec.ts are the un-pinched layout) |
| 4 | It can be dropped anywhere (lands where let go) | HELD | same test: `expect(landed).toBe(true)` |
| 5 | "As the design guide's drag rule says" — the app's edge distance and speed, on for less motion too | NOT HELD | Browser: hold at the band's inner edge vs outside it, assert start/no start; measure speed against the app's constant; once with reduced motion |

**Verdict: NEEDS 3 TEST CASES** (browser).

## 5. "In the Scheduler Board's desktop layout on a phone, the side column…" [D1112]

No test names D1112 or measures the side column of the desktop layout at phone width.

| # | Claim | Verdict | Missing case |
|---|---|---|---|
| 1 | The issues list uses the column's width | NOT HELD | Browser: phone, desktop layout, issues open: list width = side column width less desktop margins |
| 2 | … with the desktop's margins | NOT HELD | same test: margins equal those measured at 1536 |
| 3 | The crew list's two columns share the column's width as on a desktop | NOT HELD | Browser: phone desktop layout vs desktop at 320: the two .rcol widths equal and summing to the column |
| 4 | So its reasons wrap no narrower | NOT HELD | same test: a struck man's reason box width equal to the desktop's at 320 |

**Verdict: NEEDS 2 TEST CASES** (browser).

## 6. "Over the Scheduler Board, a window that has not been moved…" [D1106]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 1 | The changes window opens just below the board's own bar | HELD | e2e/availwin.spec.ts "…the changes window opens clear of the board's preview bar, and follows it": `expect(...top).toBe(await boardBarFoot(page) + 8)`; e2e/board-layout.spec.ts (sideways phone) `expect(top).toBeGreaterThanOrEqual(foot)` |
| 2 | The ALL AVAIL window does | HELD | e2e/look-keys.spec.ts "1200 wide, over the Scheduler Board…": `expect(Math.round(m.top)).toBe(Math.round(m.barBottom + 8))`; availwin.spec.ts line 154 |
| 3 | The other windows that open below the top bar do | NOT HELD | Browser: each other floating window opened over the board (e.g. Traffic, any other un-moved window) top = board bar foot + 8 |
| 4 | Only an un-moved window: a moved one keeps its place | HELD | availwin.spec.ts "a window dragged, closed and opened again…": `expect(...left).toBe(moved.left)`; "a window he dragged is NOT moved when a preview starts under it" |
| 5 | The bell, Insights and ✓ Done stay in reach | HELD | look-keys.spec.ts: `expect(hit, \`${id} takes a press with the window open\`).toBe(true)`; board-layout.spec.ts `toEqual([true, true, true])` |

**Verdict: NEEDS 1 TEST CASE** (browser).

## 7. "On a desktop the Scheduler Board's right panel keeps its pilots…" [D1113, D1114, D1118, D2804]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 1 | Pilots and WSOs as two equal columns | NOT HELD | Browser: at 320 and widened, the two .rcol widths equal (±1) |
| 2 | Its left edge is a grip dragging it from 320 | HELD | e2e/boardside.spec.ts "the grip drags it to 40%…": `expect(await sideW(page)).toBe(320)` then `.toBe(470)` |
| 3 | … to 40% of the screen | HELD | `expect(await sideW(page)).toBe(Math.round(DESK.width * 0.4))` (after a −600 drag) |
| 4 | Remembered on that computer | HELD | after reload: `.toBe(Math.round(DESK.width * 0.4))`; unit sidegrip.test.ts `expect(localStorage.getItem(SIDE_KEY)).toBe('470')` |
| 5 | A double-click puts it back | HELD | `expect(await sideW(page)).toBe(320)` after dblclick |
| 6 | A struck man's reason sits beside his puck when there is room | HELD | "with a desk picked…": `expect(x.beside).toBe(true)` (wide) |
| 7 | … else under | HELD | `expect(x.under).toBe(true)` (at 320) |
| 8 | The threshold is 92px free | NOT HELD | Browser: set the panel so a puck's free room is 91 then 92: under, then beside |
| 9 | The strike on the puck only | HELD | `expect(Math.round(x.strike)).toBe(Math.round(x.puck) - 6)` |
| 10 | No seat picked: an ATT B man with no other task in full colour | NOT HELD | src/ui/palette.test.ts asserts the class (`toContain('grounded')`, `not.toContain('busy')`), not how .grounded is drawn. Unit (CSS read): `.rpuck.grounded` has no opacity/filter fade — or browser: computed opacity 1 |
| 11 | … with "ATT B: no flying" | HELD | palette.test.ts "is drawn in full colour…": `expect(html).toContain('ATT B: no flying')` |
| 12 | … after the free men | HELD | `pilots.slice(0, me).forEach(p => expect(p.cls.trim()).toMatch(/^(standby)?$/))`; `expect(pilots[me + 1].cls).not.toMatch(/^\s*$/)` |
| 13 | … not counted free | HELD | `expect(Number(...'Pilots · (\d+) free'...)).toBe(n0 - 1)` |

**Verdict: NEEDS 3 TEST CASES** (browser 2: equal columns, 92px; unit 1: full colour).

## 8. "On a desktop the Scheduler Board's highlighter mark is drawn as…" [D1131]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 1 | Desktop: a plain drawn mark leads the CAT / TYPE / QUALS row, as the week's | HELD | src/ui/boardnav.test.tsx "D1131: the strip leads with the highlighter mark": `expect(first.classList.contains('hl-lab')).toBe(true)`, `expect(first.querySelector('svg')).toBeTruthy()`, `expect(first.tagName).toBe('SPAN')` |
| 2 | Desktop: the boxed button by its search goes | NOT HELD | the test's own comment: "hides #sbHl, is CSS: the walk checks it". Browser at 1536: #sbHl hidden |
| 3 | Desktop: the row is shown, folding nothing | NOT HELD | same browser test: the strip visible with HLOPEN false |
| 4 | Phone: the board keeps its button | HELD | e2e/geometry.spec.ts "phone: they sit at the two edges of the day row…": `expect(m.middleBetween).toBe(true)` (reads #sbHl's rect) |
| 5 | Phone: the button folds the row away | NOT HELD | unit only toggles a class (boardnav "#sbHl flips HLOPEN…": `toContain('open')`); the fold is CSS. Browser at 390: strip hidden, tap, shown, tap, hidden |
| 6 | Phone: the week keeps its button, which folds the row | NOT HELD | none found. Browser, the same on Edit Schedule |
| 7 | SANS's "Highlight" button stays | HELD | src/ui/sanscal.test.tsx: `expect(t('sc-hl').textContent).toBe('Highlight')` |
| 8 | "another job (one man, his callsign shown)" | CANNOT | a note about future work |

**Verdict: KEEPS A REMAINDER** — "SANS's … another job (one man, his callsign shown)"; plus NEEDS 3 browser cases (2+3 as one).

## 9. "On a desktop up to 1599 wide the Scheduler Board's own bar…" [D1130]

The rule is written (src/ui/scheduler/02-shell.css, the 821–1599 block: `#sbUndo,#sbRedo,#sbHist … .bl{display:none}`, `#sbSync .synclbl{display:none}`) but no test reads it: src/ui/topbar-css.test.ts checks the same block only for `.topbar` selectors; src/ui/topbar-pair.test.tsx checks aria-label/aria-pressed, not the look.

| # | Claim | Verdict | Missing case |
|---|---|---|---|
| 1 | ≤1599: Undo, Redo, History icons only | NOT HELD | Unit (CSS read): the block hides `#sbUndo .bl`, `#sbRedo .bl`, `#sbHist .bl` |
| 2 | Their names on hover | NOT HELD | Unit: #sbUndo/#sbRedo/#sbHist carry a `title` naming them (aria-label is held, a hover title is not) |
| 3 | The sync pill its dot alone | NOT HELD | Unit CSS read: `#sbSync .synclbl{display:none}` inside the block |
| 4 | Wider, the words come back | NOT HELD | Unit CSS read: no rule outside the block hides them (or browser at 1700) |
| 5 | The board on a phone left as it is | NOT HELD | Unit CSS read: the block's media query starts at 821 and no ≤820 rule hides them |

**Verdict: NEEDS 2 TEST CASES** (unit: one CSS read, one titles).

## 10. "The Scheduler Board has a way to open Insights — on a…" [D481, D532]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 1 | The board has a way to open Insights | HELD | e2e/insights.spec.ts "D512/D515/D524/D532 default Off…": `await expect(page.locator('#insightModal')).toBeVisible()` after the board's door |
| 2 | Desktop: a button | HELD | same: `await expect(page.locator('#sbInsights')).toBeVisible()` |
| 3 | … beside the bell | NOT HELD | Unit: in .sb-actions, #sbInsights is the bell's next sibling (topbar-pair.test.tsx checks the order Undo…Done, not Insights) |
| 4 | Phone: inside the bar's ⋯ | HELD | same: `expect(#sbInsights).toBeHidden()` on the phone, then `#sbMore` → `#sbMoreInsights` opens #insightModal |
| 5 | "the place approved with the final Insights look" | CANNOT | history of the approval |

**Verdict: KEEPS A REMAINDER** ("the place approved with the final Insights look"); NEEDS 1 unit case.

## 11. "On the Scheduler Board, Escape in a take-off, landing, brief…" [D1011]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 1 | Take-off box: Escape puts the old time back | HELD | src/ui/boardescape.test.tsx "a take-off time typed then Escape…": `expect(now.value, 'D1011: the old time is put back').toBe(was)` |
| 2 | Escape saves nothing (one time box) | HELD | src/ui/boardwrap.test.tsx "D1011: Escape in a board time box…": `expect(txtGet(k), 'and nothing was saved').toBe(before)` — but it takes the FIRST box of to/ld/br/str/end, so which kind is held is left to the seed |
| 3 | Landing box: old time back, nothing saved | NOT HELD | see 5 |
| 4 | Brief box: same | NOT HELD | see 5 |
| 5 | Duty-start box: same | NOT HELD | Unit: one parametrised case over `.to`, `.ld`, `.br` and a duty's `.str`: type, Escape, value restored and txtGet unchanged after blur |

**Verdict: NEEDS 1 TEST CASE** (unit, parametrised).

## 12. "The board draws all three crew-rest rings as the edit week…" [D94]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 1 | Dotted ring on the day causing tomorrow's breach | HELD | src/ui/amendbatch.test.tsx "a man whose day causes tomorrow's…": `expect(b.every(c => /\bboxdot\b/.test(c))).toBe(true)`; src/ui/restring-copies.test.tsx "the Scheduler Board: the same…" `toMatch(/\bboxdot\b/)` |
| 2 | Dashed ring of a sanctioned late show — the crew list | HELD | restring-copies.test.tsx "the crew list and the SANS card carry the seat's dash": `expect(classesOf(el(rosterPuck(...)))[0]).toMatch(/\bboxdash\b/)` |
| 3 | Dashed ring — the board's own seats | NOT HELD | amendbatch "a sanctioned late show rings DASHED on the board" compares board with week "whatever this demo day prints" — both false passes. Unit: build '2A: LATE SHOW', `boardHTML(1)` seat puck `toMatch(/\bboxdash\b/)` |
| 4 | Solid red crew-rest ring on the board, as the week | NOT HELD | no board test asserts boxred. Unit: a breach fixture, the board seat `toMatch(/\bboxred\b/)` and equal to the week's |

**Verdict: NEEDS 2 TEST CASES** (unit).

## 13. "A sim row always shows one spare seat, even when it is…" [D50]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 1 | A full sim row still offers a spare seat | HELD | src/ui/simspare.test.tsx "OFT — both seats taken and an EVEN number…": `expect(emptiesIn(c)).toBeGreaterThan(0)` (and the no-extras and AMT cases) |
| 2 | Exactly ONE spare | NOT HELD — and apparently contradicted | the tests assert `> 0`; the drop test says "a full row opens a spare pair": `expect(keys.length).toBe(2)`. Unit: `toBe(1)` — only after the ruling and the build are reconciled |

**Verdict: NEEDS 1 TEST CASE** (unit, after the contradiction is settled).

## 14. "The board's wave header no longer says "in-time / rally HH:MM…" [D947]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 1 | The wave header has no "In-time / Rally HH:MM · N ac" | HELD | src/ui/words-r1b.test.tsx "carries no "In-time / Rally · N ac" note…": `expect(b.querySelectorAll('.sb-go-h .asd').length).toBe(0)`, `not.toMatch(/\d+ ac\b/)`; e2e/geometry.spec.ts `await expect(header.locator('.asd')).toHaveCount(0)` |
| 2 | The Ground Programme's line reads its exact words | HELD (case differs) | words-r1b "the board and the week show the one line…": `expect(GP_TAKEOFF_NOTE).toBe('To take an input off, press Reject on it in Personal Inputs below.')` |
| 3 | Phone, board: an input's button on its puck's line where there is room | NOT HELD | unit holds only the class (`expect(mine.classList.contains('accup')).toBe(true)`); the place is layout. Browser at 390: the button's top within the puck's line |
| 4 | … dropping under the people where too many leave none | NOT HELD | same browser case, two-person row: button below the pucks (unit: class `accup` false) |
| 5 | The same on the week | NOT HELD | Browser at 390 on Edit Schedule |
| 6 | Unavailable stays as it is | CANNOT | "as it is" names no state a test could hold |

**Verdict: KEEPS A REMAINDER** ("Unavailable stays as it is"); NEEDS 2 browser cases.

## 15. "On Edit Schedule and the Scheduler Board the board's nine panel…" [D940]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 1 | Board: the panel subtitles gone | HELD (eight named) | src/ui/wordspass-r1.test.tsx "no panel name carries its old subtitle…": `for (const g of GONE) expect(html).not.toContain(g)` (editable and read-only) |
| 2 | … all NINE | NOT HELD | GONE lists eight subtitles. Unit: name the ninth and add it |
| 3 | Edit Schedule: the same words gone (subtitles, fold words, press-a-card) | NOT HELD | the file says the week's half "is driven… by scripts/handpass/words-r1-walk.mjs" — a walk script, not a test. Browser (edit mode needs the page) |
| 4 | Board: a folded Personal Inputs keeps its count, no "show" | HELD | "a folded Personal Inputs keeps its count…": `toMatch(/\d+ inputs?(?: · \d+ on programme)? ⌄<\/span>/)` + GONE 'show ⌄' |
| 5 | Week: the same | NOT HELD | in the browser case of 3 |
| 6 | "tap to review" gone, both | HELD | "the issues bar says its count…": `expect(wk).not.toMatch(/tap to (?:review|collapse)/)`, same for `bd` |
| 7 | "press a card to edit" gone | HELD | GONE; src/ui/sanscards.test.tsx `expect(ed).not.toContain('press a card to edit')` |
| 8 | Board: the fold words gone, the carets staying | HELD | GONE 'tap header to hide'; `toContain('Personal Inputs <span class="sub">⌃</span>')` |
| 9 | The removed-input note's dash a full stop | HELD | `toContain('A rejected input flags nothing until accepted again. Delete it here…')`, `not.toContain('accepted again — delete')` |
| 10 | The empty amendments box says "No amendments published yet." | NOT HELD | named only in the file's header comment. Unit: a week with no AL, the box's text `toBe('No amendments published yet.')` |
| 11 | Week: carets staying | NOT HELD | in the browser case of 3 |

(Count used below: HELD 1,4,6,7,8,9 + the fold words → 7; NOT HELD 2,3,5/11 together,10 → 4.)
**Verdict: NEEDS 3 TEST CASES** (unit 2: the ninth subtitle, the amendments box; browser 1: the week's words).

## 16. "The editing hint on Edit Schedule's and the Scheduler Board's Personal…" [D938, D942]

| # | Claim | Verdict | Evidence / missing case |
|---|---|---|---|
| 1 | Board's Personal Inputs and Unavailable: the hint stays deleted | HELD | wordspass-r1.test.tsx GONE has 'type in place', 'clear a time for all day' → `not.toContain(g)` (its third part, "press the type to change it", is not listed) |
| 2 | Edit Schedule's two panels: the same | NOT HELD | Browser (edit week): neither panel holds any of the three parts |
| 3 | Not moved into the legend | NOT HELD | Unit: Edit Schedule's Legend fold's HTML holds none of the three parts |
| 4 | Nothing takes its place | CANNOT | no test can list every possible replacement |
| 5 | It is not a general lesson | CANNOT | a statement about the design guide |

**Verdict: KEEPS A REMAINDER** ("nothing takes its place; it is not a general lesson"); NEEDS 2 cases (1 browser, 1 unit).

---

## Summary

| Measure | Count |
|---|---|
| Bullets LEAVES NOW | 0 of 16 |
| Bullets NEEDS CASES (no CANNOT) | 11 — bullets 1, 3, 4, 5, 6, 7, 9, 11, 12, 13, 15 |
| Bullets KEEPS A REMAINDER (and need cases too) | 5 — bullets 2, 8, 10, 14, 16 |
| Claims | 109 |
| HELD | 62 |
| NOT HELD | 41 |
| CANNOT | 6 |
| Missing test cases | 31 — unit 12, browser 19 |

Per bullet (HELD/NOT/CANNOT → cases u+b): 1: 12/1/0 → 1+0 · 2: 4/1/1 → 0+1 · 3: 9/3/0 → 0+3 · 4: 2/3/0 → 0+3 · 5: 0/4/0 → 0+2 ·
6: 4/1/0 → 0+1 · 7: 10/3/0 → 1+2 · 8: 3/4/1 → 0+3 · 9: 0/5/0 → 2+0 · 10: 3/1/1 → 1+0 · 11: 2/3/0 → 1+0 · 12: 2/2/0 → 2+0 ·
13: 1/1/0 → 1+0 · 14: 2/3/1 → 0+2 · 15: 7/4/0 → 2+1 · 16: 1/2/2 → 1+1.

Two bullets have nothing held at all (5, D1112; 9, D1130 — built in CSS, no test reads it).

**Work estimate: MEDIUM** (31 cases; the 12 unit ones are an afternoon on existing harnesses; the 19 browser ones reuse the
existing pinch, sideways-phone and board helpers but each needs a stable fixture). Hardest two:
1. Bullet 4's edge-scroll in the pinched layout (right/up/down edges, and the app's edge band and speed, with less motion) —
   touch over CDP plus timing; flaky unless measured by distance per frame, not time.
2. Bullet 2's "nothing jumps when the keys open" (fake visualViewport; must separate the box's deliberate rise from a jump),
   with bullet 5's phone-vs-desktop side-column comparison close behind.

## Where the app or a test appears to contradict the bullet (listed, not investigated)

1. Bullet 13 — page: "A sim row always shows one spare seat, even when it is full". Test (simspare.test.tsx): "a full row opens a
   spare pair" — `expect(keys.length, 'a full row opens a spare pair').toBe(2)`. Also "a READ-ONLY board offers no spare" —
   `expect(...'.sb-slot.empty'.length, 'none anywhere').toBe(0)` against "always".
2. Bullet 1 — page: "the crew and the time boxes a tapped warning lights (red, amber, grey)". CSS has `.badtm.wfoc` (red) and
   `.badtm.wfoc.advf` (amber) only — no grey time-box rule (12-schedule-editing.css lines 328–329).
3. Bullet 14 — page: "to take an input off, press reject on it in Personal Inputs below." Test pins
   `'To take an input off, press Reject on it in Personal Inputs below.'` (capitals differ; likely the page's lower-case
   convention, but it is an exact-words claim).
4. Bullet 15 — page: "the board's nine panel subtitles are gone". The test's GONE list names eight subtitles.
5. Bullet 12 — amendbatch.test.tsx's dashed-ring test says of itself "assert the board and the week agree, whatever this demo day
   prints" — it can pass with no dashed ring anywhere.
6. Bullet 8 — boardnav.test.tsx says hiding the button on a desktop "is CSS: the walk checks it" — the page treats it as built and
   partly tested; no test checks it.
