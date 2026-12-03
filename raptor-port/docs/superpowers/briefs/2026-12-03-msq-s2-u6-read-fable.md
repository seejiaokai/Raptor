Model: Fable 5.2 (claude-fable-5-2) — the fresh, blind Fable reader of U6's finished code.

Copy read: `D:/cx/u6r-fable` (no `.git`; **no `READ-U6.patch` at its root** — so the files were read as they stand, by the brief's list of U6's commits and files). No other reader's report and no walk report was opened (`astra.log` stands beside this file in `D:/cx/u6-read-out`; I did not open it). No handoff block was pasted into me. Nothing of the project was changed except the proof files listed at the end.

**Count: 4 findings — 0 high, 1 medium, 3 low (one of the three is his to decide). D3101: no hole found — five probes passed.**

---

## 1. Findings

### F1 — MEDIUM — on a phone, tapping the pinned search box moves the list under him

- **The failure.** Admin → Users on a phone, the list scrolled down, so the search row is stuck under the top bar (R8). He taps the search box; the keys come up. The page is scrolled back up by about 90px at once, and by as much again at each later measure in the first moments after the tap (three measures: 600 → 327 in the proof). At rest near the top (the row not yet stuck) the same tap puts the page back to its very top. The same on a tablet or a phone on its side at a desktop's width, where the desktop's stuck top row holds the search.
- **Why a walk could miss it.** It needs a real on-screen keyboard: on his PC a phone-sized Chromium raises none, so the lift never runs there.
- **The cause.** `src/ui/kbscroll.ts`: `keepAboveKeyboard` reads the root's pad (`pinnedPad`, lines 184–187) as the page's ceiling and its `pageLift` (line 361) calls `lower(page, el, pageTop)` (lines 190–196) whenever the box's top is above that line — "a box left under the pinned rows is brought down to their foot". The search box **is** the pinned row: its top is the bar + 10, always above the line (the bar + the band), and no scroll of the page moves it. So `lower` scrolls the page by `line + GAP − top` every time it is asked. U6's fix round 1 cured the browser's own version of this (the pinned part carries no scroll margin); the lift's version was left.
- **The fix, step by step.**
  1. In `kbscroll.ts`, `lower` returns 0 for a box that does not move with the page: walk from `el` up to the page and stop with 0 where an ancestor's computed `position` is `sticky` or `fixed` (the phone's `.od-topwrap`, the desktop's `#accTop`). Nothing else in the lift changes; a page with no pad still never reaches `lower`.
  2. Add the two cases of the proof to `kbscroll.test.ts` (a stuck box, one placing and three).
  3. Check on his iPhone with `?kbdebug`: scrolled halfway down Users, tap the search — the list stays.
- **Proof.** `src/ui/zz-u6read-fable-1.test.ts` — run, **2 failed**: "the page scrolled 600 down the list, the search box stuck at the bar + 10: one placing leaves the page where it is" (expected 600, received 509) and "…three placings … do not walk the page up the list" (expected 600, received 327). Text and output in §7.

### F2 — LOW — the window drawn across 821px: "Users is on his screen" is not judged again

- **The failure.** (a) Admin entered at a desktop's width on Users, then the window goes under 821px (a phone turned back upright, a window dragged narrow): his screen is now Admin's first screen, the list of cards, yet Users still counts as on his screen — the root keeps its pad and `--pin-band`, the phone's row of jumps is drawn and judged in the hidden page (and, by the same cause but older than U6, the page's "requests seen" step would still run). (b) The other way — a phone's first Admin screen, then over 820px (an iPhone 14 or 15 on its side is 844–852 wide): Users is plainly on his screen beside the column, yet it does not count — the list stands with **no jump lit**, no pad and no band are set, so a row the browser brings into view (Tab, a cleared search's open row) would stop under the bar and the stuck row, and the hairline's watcher is not started. It lasts until anything else draws the Admin page (any saved change anywhere, a press on a card or a jump).
- **The cause.** `src/ui/AdminPage.tsx` line 284: `onScreen` reads `HOOKS.isPhone()` only while the Admin page draws, and nothing draws it at a resize. `UsersPanel`'s own `useWide` (`UsersJumps.tsx` 35–43) draws UsersPanel again, but with the `shown` the Admin page last handed it (line 365). The build's own test of the resize ("the window drawn under 821px while the list stands") checks only that the list goes and comes back.
- **The fix.** In `AdminPage`, call the part's own `useWide()` and judge with it: `const wide = useWide(); const onScreen = (c) => cat === c && (drilled || wide)` — the Admin page then draws again at every crossing, and `shown` is right both ways. (Squadrons' `shown` is cured by the same line.)
- **Proof.** `src/ui/zz-u6read-fable-2.test.tsx` — run, **2 failed**: (a) received `{ pad: 'var(--topbar-h, 0px)', band: '21px', row: 2 }`, expected none of the three; (b) received `{ lit: [], pad: false, band: false }`, expected People lit and both set.

### F3 — LOW — the run's own scroll can end the hold

- **The failure.** The rule as the host reads it: the hold is "never ended by the run itself". The part decides "at rest" by two clocks, and after rest takes every scroll for his own. So: (1) a run still moving 1.5s after the press — the latest-start clock turns it to rest, its own next scroll ends the hold, and the place decides while the page is still on its way (the heading already white before it arrives); (2) a run whose first scroll comes more than 120ms after the press — a slow draw of the fold it opened, a busy frame — the same. Where the heading reaches the stopping line the place gives the same jump back, so nothing shows; in the page's last screenful, where the heading cannot reach the line, the place lights a later group instead of the one he pressed.
- **What I could not show.** Whether any browser he uses ever runs that long or starts that late. Chromium's smooth run is well under a second as I recall it; Safari's and a slow PC's are not known to me. The proof is of the part's own clocks only — so Low.
- **The cause.** `src/ui/UsersJumps.tsx`: `begin` (240–247) starts both clocks at the press; `atRest` (248–253) is reached from either; `onScroll` (375–381) ends the hold on any scroll once the phase is "rest".
- **The fix.** (1) Let the 1.5s clock only turn the heading white — not end the run: in its callback call `whiteOn` where the run is still the newest and has not marked, and leave `phase` to the 120ms clock alone. (2) Start the 120ms clock where the scroll is asked (the effect that calls `scrollIntoView`), not at the press; and treat the first scroll after that as the run's own where none has come yet inside the 1.5s. Keep the build's tests of a press that moves nothing (white at 120ms, hold kept).
- **Proof.** `src/ui/zz-u6read-fable-3.test.tsx` — run, **2 failed**: both received `['people']` lit, expected `['incoming']`.

### F4 — LOW, his to decide — a jump held on one squadron's page stays held after another squadron is picked

- **The failure.** Saber on 142's Admin → Users presses "Incoming": the page runs there and the jump is lit, held. He picks 149 in the top bar's menu. Users stays on his screen and 149's whole list is drawn; 149 also has someone arriving — so "Incoming" stays lit, held, on a page he never pressed on, wherever 149's own Incoming heading stands (in the proof the place rule says People), until his next scroll. Where the squadron picked has no such group the hold ends, as the build wrote.
- **Why "his to decide".** The host's reading lists what ends a hold (his scroll, a search hiding its group, a newer press or landing, Users left); a squadron picked is in none of them, and the read brief asks it ("the lit jump wrong after … a squadron picked"). I read a hold as belonging to the page he pressed on, so I report it; if he reads it the other way it is no fault.
- **The cause.** `src/ui/UsersJumps.tsx` 296–301: the hold is a bare key, tested only against the jumps as they stand (`holdStands`); the part is never told which squadron's page it is on (`UsersPanel.tsx` 2582–2583, 2610).
- **The fix.** Hand the part the page's squadron (`unit`); in its draw, where it differs from the last, drop the hold — and in an effect on it drop the run and its white, as "Users left" does (351–356). Not a `key` on the part: remounting it would take a still-ringing landing as new.
- **Proof.** `src/ui/zz-u6read-fable-4.test.tsx` — run, **1 failed**: received `['incoming']`, expected `['people']`.

---

## 2. Leads I could not prove here (no finding claimed)

- **D3098 on a phone with the keys up.** A search is cleared on a phone with the keys still up (he is typing in it). The open row is asked into view "nearest" (`UsersPanel.tsx` 2426–2436), which on an iPhone means the layout's foot — behind the keyboard. The build report's measure ("the whole row in sight at the window's foot") was made with no keys. Needs his iPhone: open a row low on the list, search, clear with the keys up — is the row in sight above the keys?
- **A landing taken twice.** The part remembers the last landing it saw in its own state; the phone's row is unmounted whenever Users leaves the screen. Within the six seconds a ring lasts, Back to the cards and into Users again makes the row afresh and it takes the same landing as new — its jump held again with no scroll. Too narrow a window to call a fault; the cure is to keep the last landing's number in UsersPanel.
- **A wheel that moves nothing during the run** (the page already at its end) ends the hold at once — the build's tests keep it only after rest. A few hundred milliseconds wide.

## 3. The open readings, judged

- D3101 "while the row was open" taken whole (a pick made after a change he saw, and a Save with nothing picked, refused too) — **supported**: his words are "whenever another admin changed that man while the row was open, whatever else was pressed meanwhile".
- D3101 "his access" is every line, his role, his sign-in and whether it is on; his name, callsign and seat are not — **his to decide** for the name (a renamed sign-in is a change to "that man"; the probe shows Save then writes); the rest supported.
- D3101 his own Undo counts as a change — **supported** by the note's own words ("changed while it was open"), though "another admin" in D3101 does not name it: his to confirm.
- A change made and put back before Save is no change (the code compares values) — no reading names it; **his to decide**, low stakes: nothing of the other admin's stands to be undone.
- R7's hold ending (never by the run; never by a press, tap or wheel that moves nothing) — the code keeps it except F3 and the third lead above.
- R6 (a press opens a folded group as his own press of the heading would) — **supported**: the same choice is kept in the same layer.
- R10 (the keys move after a press by the keys, stay after a pointer press) — as built; supported by its own reason.
- R3, R5, R8 need a drawn page — not judged.
- D2730's open reading (one press finding several pieces of open work changed) — not touched by U6's lines that I could find.

## 4. What I looked at and found sound (explicit negatives)

**D3101 (read as the part that touches saved data).**
- Every place a row's judgement is taken: the press that opens it, the row a landing opens, and the archived row's own Save name. No other place rebuilds it; a row carried from a fold to the block or back keeps the access it opened with. His press of his other copy opens afresh and drops the pick — a new opening, as built.
- The short row's Save: the judge first, then his access compared with what it was at opening, before anything is read to send; refusal closes the row, says the note once, writes nothing. The line buttons write nothing themselves — they only hold the pick. There is one writer on a short row. "Edit on 142 →" writes nothing.
- Probes run and passed (`zz-u6read-fable-probe-d3101.test.tsx`, 5 passed): the short row in "From other squadrons" — another admin raises a line of a squadron the row does not show, then a fold is opened, Save: nothing written, the note once, the row closed; another admin makes him a member: the row closes with the note, the pick never written; the short row in "View only" — another admin ends a line of another squadron, a fold opened, Save: nothing written, the note once; and the two readings above (put back; a rename) pinned as built.
- The whole row: its copy holds every line, his role, sign-in and whether it is on, compared on every draw and at the head of every write (the build's pin passes).

**The jumps.**
- A jump's count is read from the very group its heading draws — one object, no second count; for every viewer it is equal by construction (the build's four-viewer test passes). The empty block's jump reads 0 beside a heading with no number — ruled in the build brief.
- No jump for Waiting, View only, Archived or a squadron's fold; an empty Outgoing or Incoming has none; a search greys, never moves or removes.
- A press: opens only what is closed, by the same choice his own press of the heading keeps; folds nothing, closes no row, writes nothing, makes no Undo step. The mouse press's blur of the box the keys were in triggers nothing — I searched the Users, Squadrons, date and person-field parts for blur handlers: none.
- The newest supersedes: every delayed piece checks it is still the newest run; the old white is taken off at the next press, landing or leaving. Never two whites.
- Nothing is judged and no listener acts while Users is off his screen (except F2's stale case). The window's listeners are removed with the part.
- The pad: set only while Users is shown, removed when it is hidden or the page goes — another Admin page, another top page, the member view and a sign-out all unmount or hide it (except F2 (a)). The lift reads 0 on every page with no pad, so nothing changes there; no stylesheet sets a pad on the root (the Scheduler Board's is on its own box).
- Readers of the column's entries and of the top row's box: one, a test helper that finds an entry by its words — still finds the button.

**His answered leads.**
- D3097: the Plan line's words are exact, in the one place that says them.
- D3099, D3127: no line under "People · 0" with nothing searched or ticked; the heads kept. (With a tick set and nobody in People at all, "Nobody matches." and "Showing 0 of 0" are drawn — as D3094 built it; not named by any reading.)
- D3100, D3128: Admin → Squadrons and a fold's heading count through one rule and one posting reader; the fold lists every name; the arriving man's tag is the app's own, only in his squadron's fold. I searched for any other place that counts a squadron's people: none.
- D3098: asked only when a typed search becomes empty with a row open; asks nothing otherwise.

**Tests run as they stand:** `msq-s2-u6-page`, `msq-s2-u6-model`, `msq-s2-u6-d3101`, `kbscroll` — 198 passed.

## 5. What I could not check

- Anything that needs a drawn page: whether the rows truly stay put and nothing leaks behind them, the phone's looks at each zoom, the Filter panel's room, the column scrolling inside itself, the hairline, the smooth run and its timings, the keys' focus ring. jsdom draws no layout; I ran no browser (the brief forbids a build).
- A real phone's keyboard (F1 is proved against the lift's own code, with a stand-in for the stuck box).
- The diff's exact edges: with no patch file, I took "changed by U6" from the brief's list and the files' own comments.
- Not read: the turned older tests (`msq-s2-rejudge2/3/4/5/10`, `msq-s2-u5-*`, `msq-users-row`), `e2e/users-fit.spec.ts`, and the contract in `docs/ui-contracts.md` line by line.
- The guard rail's step KR, the Transfer step, U8's browser tests: not built — nothing to note beyond that a jump from another Admin page opens Users exactly as the Users entry does, so KR would treat the two alike.

## 6. The tidiness note (D489) — changed lines only; filed, not fixed

1. **A new responsibility in an already busy file.** `UsersJumps.tsx` holds three things: the jumps part; the page's pad, hairline watcher and "foot of what he can see" (`usePinnedTop`, used by UsersPanel, serving the Filter panel too); and `useWide`. The second is about what is pinned, not about jumps. `AdminPage.tsx` now carries Users' own 1px mark in the pane all four pages share.
2. **A feature-only branch in a shared flow.** `kbscroll.ts` — the app-wide keys' lift — now reads a pad that only Admin → Users sets (`pinnedPad`, `lower`); F1 is that branch's own gap. `todayCount` / `countToday`, which Admin → Squadrons reads, live in the Users filter's model.
3. **A helper that already exists.** The visible screen's foot is worked out twice (`UsersJumps.watchVisible`, `UsersFilter`'s fit); the frame-or-timer fallback twice (`UsersJumps.nextFrame`, `UsersFilter`'s `soon`); a squadron's number by four small functions across the files touched; the stuck figures (12 and 25, 10 and 21) stand once in the stylesheets and again as numbers in `UsersJumps.tsx`, kept equal by hand.

## 7. The proof files (all in `D:/cx/u6r-fable/raptor-port/src/ui/`), each run alone with `npx vitest run <file>`

- `zz-u6read-fable-1.test.ts` — F1 — 2 failed
- `zz-u6read-fable-2.test.tsx` — F2 — 2 failed
- `zz-u6read-fable-3.test.tsx` — F3 — 2 failed
- `zz-u6read-fable-4.test.tsx` — F4 — 1 failed
- `zz-u6read-fable-probe-d3101.test.tsx` — D3101 probes — 5 passed (negatives, not proofs of a fault)

Their outputs as run are also kept beside this file: `fable-proof-1.out.txt` … `fable-proof-4.out.txt`, `fable-probe-d3101.out.txt`. Each file's whole text and its output follow.

### zz-u6read-fable-1.test.ts — the test

```tsx
// @vitest-environment jsdom
/* U6 READ (fresh Fable) — PROOF 1: THE KEYS' LIFT MOVES THE PAGE WHEN THE BOX TYPED IN IS THE PINNED SEARCH BOX ITSELF.
   Admin → Users, a phone, scrolled down the list: the search row is stuck under the top bar (R8), so the search box stands
   at the bar + 10 whatever the page's scroll. He taps it; the keys come up; the lift (kbscroll.ts keepAboveKeyboard) reads
   the root's pad (pinnedPad: the bar + --pin-band) as the page's ceiling and, finding the box's top ABOVE that line, calls
   `lower` — "a box left under the pinned rows is brought down to their foot". But this box IS the pinned row: no scroll of
   the page moves it. So the page is scrolled back by (line + GAP − its top) at every placing — the list jumps ~90px up
   under his finger, and again at each later placing (a resize or scroll of the visible screen inside the focus window).
   The stand-in: as kbscroll.test.ts — every box given a place; the pinned box's place does NOT follow the page's scroll. */
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { keepAboveKeyboard, dropLifts } from './kbscroll'

const H = 800, KB = 340
const vvUp = { height: H - KB, offsetTop: 0, scale: 1 }
const BAR = 57, BAND = 93                       // his iPhone at 100%: the wrapper 72 + 21 (j6-p-mid)
let pageST = 0
beforeEach(() => {
  document.body.innerHTML = ''
  Object.defineProperty(document.documentElement, 'scrollTop', { configurable: true, get: () => pageST, set: v => { pageST = Math.max(0, Math.min(2000, v)) } })
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: H })
  const root = document.documentElement.style
  root.setProperty('scroll-padding-top', BAR + 'px'); root.setProperty('--pin-band', BAND + 'px')
})
afterEach(() => {
  const root = document.documentElement.style
  root.removeProperty('scroll-padding-top'); root.removeProperty('--pin-band'); dropLifts()
})

describe('U6 read, Fable 1: the pinned search box typed in with the keys up — the page must not move', () => {
  it('the page scrolled 600 down the list, the search box stuck at the bar + 10: one placing leaves the page where it is', () => {
    document.body.innerHTML = '<div id="accTop"><div class="od-topwrap" style="position:sticky"><input id="accFind" type="search"></div></div>'
    const b = document.getElementById('accFind') as HTMLInputElement
    /* stuck: its place is the bar + 10, whatever the page's scroll */
    b.getBoundingClientRect = () => ({ top: BAR + 10, bottom: BAR + 46, left: 0, right: 100, width: 100, height: 36, x: 0, y: BAR + 10, toJSON() {} } as DOMRect)
    pageST = 600
    keepAboveKeyboard(b, vvUp)
    expect(pageST, 'the list stays where he scrolled it').toBe(600)
  })
  it('…and three placings (the focus, then two moves of the visible screen inside the focus window) do not walk the page up the list', () => {
    document.body.innerHTML = '<div id="accTop"><div class="od-topwrap" style="position:sticky"><input id="accFind" type="search"></div></div>'
    const b = document.getElementById('accFind') as HTMLInputElement
    b.getBoundingClientRect = () => ({ top: BAR + 10, bottom: BAR + 46, left: 0, right: 100, width: 100, height: 36, x: 0, y: BAR + 10, toJSON() {} } as DOMRect)
    pageST = 600
    keepAboveKeyboard(b, vvUp); keepAboveKeyboard(b, vvUp); keepAboveKeyboard(b, vvUp)
    expect(pageST).toBe(600)
  })
})
```

### zz-u6read-fable-1.test.ts — its output

```
 RUN  v4.1.10 D:/cx/u6r-fable/raptor-port
 ❯ |raptor| src/ui/zz-u6read-fable-1.test.ts (2 tests | 2 failed) 127ms
     × the page scrolled 600 down the list, the search box stuck at the bar + 10: one placing leaves the page where it is 112ms
     × …and three placings (the focus, then two moves of the visible screen inside the focus window) do not walk the page up the list 12ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  |raptor| src/ui/zz-u6read-fable-1.test.ts > U6 read, Fable 1: the pinned search box typed in with the keys up — the page must not move > the page scrolled 600 down the list, the search box stuck at the bar + 10: one placing leaves the page where it is
AssertionError: the list stays where he scrolled it: expected 509 to be 600 // Object.is equality
- Expected
+ Received
- 600
+ 509
 ❯ src/ui/zz-u6read-fable-1.test.ts:37:59
     35|     pageST = 600
     36|     keepAboveKeyboard(b, vvUp)
     37|     expect(pageST, 'the list stays where he scrolled it').toBe(600)
       |                                                           ^
     38|   })
     39|   it('…and three placings (the focus, then two moves of the visible sc…
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯
 FAIL  |raptor| src/ui/zz-u6read-fable-1.test.ts > U6 read, Fable 1: the pinned search box typed in with the keys up — the page must not move > …and three placings (the focus, then two moves of the visible screen inside the focus window) do not walk the page up the list
AssertionError: expected 327 to be 600 // Object.is equality
- Expected
+ Received
- 600
+ 327
 ❯ src/ui/zz-u6read-fable-1.test.ts:45:20
     43|     pageST = 600
     44|     keepAboveKeyboard(b, vvUp); keepAboveKeyboard(b, vvUp); keepAboveK…
     45|     expect(pageST).toBe(600)
       |                    ^
     46|   })
     47| })
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯
 Test Files  1 failed (1)
      Tests  2 failed (2)
   Start at  11:38:55
   Duration  1.68s (transform 216ms, setup 171ms, import 81ms, tests 127ms, environment 1.06s)
```

### zz-u6read-fable-2.test.tsx — the test

```tsx
// @vitest-environment jsdom
/* U6 READ (fresh Fable) — PROOF 2: "USERS IS ON HIS SCREEN" IS NOT JUDGED AGAIN WHEN THE WINDOW IS DRAWN ACROSS 821px (a
   phone turned on its side and back; a desktop window dragged narrow and wide). AdminPage's `onScreen` reads the width
   (HOOKS.isPhone) only while it draws, and nothing draws it at a resize: UsersPanel's own useWide draws UsersPanel again,
   with the `shown` AdminPage last handed it. So:
   (a) Admin entered at a desktop's width on Users (never "drilled"), the window then under 821px: his screen is Admin's
       first screen — the list of cards — yet Users still counts as on his screen: the root keeps its pad and --pin-band,
       and the phone's row of jumps is drawn (in the hidden page) and judged (R7 point 0; R8 "only while Admin → Users is on
       his screen");
   (b) a phone's first Admin screen, the window then over 820px: Users IS the page on his screen beside the column, yet it
       does not count: the list stands with none lit, no pad and no --pin-band are set (a row reached by Tab, a cleared
       search's open row and a landing stop under the stuck band), until something else happens to draw the Admin page. */
import { describe, it, expect, afterEach } from 'vitest'
import { act, cleanup, render } from '@testing-library/react'
import { withThird, signInAs } from '../test-support/msq-world'
import * as K from '../test-support/msq-guard-testkit'
import { AdminPage } from './AdminPage'
import { useVersion } from './useStore'
import { HOOKS } from '../engine/hooks'
import { clearAdminOpen } from '../state/view'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
const phone0 = HOOKS.isPhone
const realRect = Element.prototype.getBoundingClientRect
afterEach(async () => {
  Element.prototype.getBoundingClientRect = realRect
  HOOKS.isPhone = phone0
  document.documentElement.style.removeProperty('--topbar-h')
  clearAdminOpen()
  await K.guardTeardown()
  cleanup()
})
function Admin() { useVersion(); return <div id="page-admin"><AdminPage /></div> }
const pad = () => document.documentElement.style.getPropertyValue('scroll-padding-top')
const band = () => document.documentElement.style.getPropertyValue('--pin-band')
const resize = async () => { await act(async () => { window.dispatchEvent(new Event('resize')) }) }
/* every heading given a box, "People" above the line — so the place rule answers "People" wherever it is asked */
function layout() {
  Element.prototype.getBoundingClientRect = function (this: Element) {
    const id = (this as HTMLElement).id
    const top = id === 'accPeopleHead' ? 60 : id === 'accOutHead' ? 300 : id === 'accInHead' ? 500 : id === 'accOtherHead' ? 700 : 0
    const height = id ? 20 : 0
    return { top, bottom: top + height, height, left: 0, right: 0, width: 0, x: 0, y: top, toJSON() { return {} } } as DOMRect
  }
  document.documentElement.style.setProperty('--topbar-h', '57px')
}

describe('U6 read, Fable 2: the window drawn across 821px — Users on his screen judged again', () => {
  it('(a) a desktop on Users, then under 821px (Admin\'s first screen, the list of cards): the root\'s pad and band gone, no row of jumps drawn', async () => {
    signInAs('kestrel'); layout()
    render(<Admin />)
    expect([pad() !== '', band() !== ''], 'the premise: on a desktop, Users on his screen, the pad set').toEqual([true, true])
    HOOKS.isPhone = () => true
    await resize()
    expect(document.querySelector('.adm-shell')!.classList.contains('drilled'), 'the premise: not drilled — his screen is the list of cards').toBe(false)
    expect({ pad: pad(), band: band(), row: document.querySelectorAll('.od-jumps [data-jump]').length }).toEqual({ pad: '', band: '', row: 0 })
  })
  it('(b) a phone\'s first Admin screen, then over 820px (Users beside the column): "People" lit in the list, the root\'s pad and band set', async () => {
    signInAs('kestrel'); layout()
    HOOKS.isPhone = () => true
    render(<Admin />)
    expect([pad(), document.querySelector('.adm-jumps')], 'the premise: a phone\'s first screen — no pad, no list').toEqual(['', null])
    HOOKS.isPhone = () => false
    await resize()
    expect(document.querySelector('.adm-jumps'), 'the premise: the list is drawn again at a desktop\'s width').not.toBeNull()
    expect({
      lit: [...document.querySelectorAll('.adm-jumps [aria-current]')].map(b => b.getAttribute('data-jump')),
      pad: pad() !== '', band: band() !== '',
    }).toEqual({ lit: ['people'], pad: true, band: true })
  })
})
```

### zz-u6read-fable-2.test.tsx — its output

```
 RUN  v4.1.10 D:/cx/u6r-fable/raptor-port
 ❯ |raptor| src/ui/zz-u6read-fable-2.test.tsx (2 tests | 2 failed) 554ms
     × (a) a desktop on Users, then under 821px (Admin's first screen, the list of cards): the root's pad and band gone, no row of jumps drawn 340ms
     × (b) a phone's first Admin screen, then over 820px (Users beside the column): "People" lit in the list, the root's pad and band set 210ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  |raptor| src/ui/zz-u6read-fable-2.test.tsx > U6 read, Fable 2: the window drawn across 821px — Users on his screen judged again > (a) a desktop on Users, then under 821px (Admin's first screen, the list of cards): the root's pad and band gone, no row of jumps drawn
AssertionError: expected { pad: 'var(--topbar-h, 0px)', …(2) } to deeply equal { pad: '', band: '', row: +0 }
- Expected
+ Received
  {
-   "band": "",
-   "pad": "",
-   "row": 0,
+   "band": "21px",
+   "pad": "var(--topbar-h, 0px)",
+   "row": 2,
  }
 ❯ src/ui/zz-u6read-fable-2.test.tsx:57:106
     55|     await resize()
     56|     expect(document.querySelector('.adm-shell')!.classList.contains('d…
     57|     expect({ pad: pad(), band: band(), row: document.querySelectorAll(…
       |                                                                                                          ^
     58|   })
     59|   it('(b) a phone\'s first Admin screen, then over 820px (Users beside…
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯
 FAIL  |raptor| src/ui/zz-u6read-fable-2.test.tsx > U6 read, Fable 2: the window drawn across 821px — Users on his screen judged again > (b) a phone's first Admin screen, then over 820px (Users beside the column): "People" lit in the list, the root's pad and band set
AssertionError: expected { lit: [], pad: false, band: false } to deeply equal { lit: [ 'people' ], pad: true, …(1) }
- Expected
+ Received
  {
-   "band": true,
-   "lit": [
-     "people",
-   ],
-   "pad": true,
+   "band": false,
+   "lit": [],
+   "pad": false,
  }
 ❯ src/ui/zz-u6read-fable-2.test.tsx:70:8
     68|       lit: [...document.querySelectorAll('.adm-jumps [aria-current]')]…
     69|       pad: pad() !== '', band: band() !== '',
     70|     }).toEqual({ lit: ['people'], pad: true, band: true })
       |        ^
     71|   })
     72| })
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯
 Test Files  1 failed (1)
      Tests  2 failed (2)
   Start at  11:38:59
   Duration  8.89s (transform 6.50s, setup 126ms, import 7.14s, tests 554ms, environment 793ms)
```

### zz-u6read-fable-3.test.tsx — the test

```tsx
// @vitest-environment jsdom
/* U6 READ (fresh Fable) — PROOF 3: THE HOLD IS ENDED BY THE RUN ITSELF WHERE THE RUN IS STILL MOVING 1.5s AFTER THE PRESS.
   The rule (the read brief §3, R7 point 2 as the host reads it): the hold is "never ended by the run itself". UsersJumps
   turns a run to "at rest" either 120ms after its last scroll, or — `LATEST_MS` — 1.5s after the press whatever the page
   is doing ("so a press that moves nothing still marks"). After that every scroll event is taken for his own: so on a run
   still moving at 1.5s (a long page on a browser whose smooth run is slow, a busy machine dropping frames), the run's own
   next scroll event ends the hold, the place decides — and the heading it is still running to is already white.
   The harness is msq-s2-u6-page.test.tsx's own (its world, its stubbed places, its fake timers). */
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, signInAs } from '../test-support/msq-world'
import * as K from '../test-support/msq-guard-testkit'
import { AdminPage } from './AdminPage'
import { useVersion } from './useStore'
import { HOOKS } from '../engine/hooks'
import { accountsLoad } from '../state/accounts'
import { unitsLoad } from '../state/units'
import { notify } from '../state/store'
import { archivePerson, restoreArchivedPerson, postOut } from '../leavewar/sync'
import { clearAdminOpen } from '../state/view'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
const realRect = Element.prototype.getBoundingClientRect
const phone0 = HOOKS.isPhone
afterEach(async () => {
  Element.prototype.getBoundingClientRect = realRect
  delete (HTMLElement.prototype as any).scrollIntoView
  HOOKS.isPhone = phone0
  document.documentElement.style.removeProperty('--topbar-h')
  clearAdminOpen()
  await K.guardTeardown()
  cleanup()
  vi.useFakeTimers({ toFake: ['Date'], now: Date.now() })
})
const reload = () => { unitsLoad(); accountsLoad() }
function kestrel149() {
  signInAs('kestrel')
  expect(postOut('rav9', '2027-01-04', 'overseas')).toBe(true)
  expect(archivePerson('her9').bad).toBeNull()
  expect(restoreArchivedPerson('her9', '2026-12-14')).toBe(true)
  reload(); signInAs('kestrel'); notify()
}
const timers = () => vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'], now: Date.now() })
const tick = async (ms: number) => { await act(async () => { vi.advanceTimersByTime(ms) }) }
/* the place rule gives "People" throughout: its heading above the line, the others below it */
function layout() {
  const BOX: Record<string, number> = { accPeopleHead: 60, accOutHead: 300, accInHead: 500, accOtherHead: 700 }
  Element.prototype.getBoundingClientRect = function (this: Element) {
    const id = (this as HTMLElement).id
    const top = BOX[id] ?? 0, height = id === 'accTop' ? 36 : id in BOX ? 20 : 0
    return { top, bottom: top + height, height, left: 0, right: 0, width: 0, x: 0, y: top, toJSON() { return {} } } as DOMRect
  }
  Object.defineProperty(window, 'innerHeight', { value: 730, configurable: true })
  Object.defineProperty(window, 'scrollY', { value: 0, configurable: true, writable: true })
  Object.defineProperty(document.documentElement, 'scrollHeight', { value: 3000, configurable: true })
  document.documentElement.style.setProperty('--topbar-h', '57px')
  ;(HTMLElement.prototype as any).scrollIntoView = function () {}
}
function Admin() { useVersion(); return <div id="page-admin"><AdminPage /></div> }
const lit = () => [...document.querySelectorAll('.adm-jumps [aria-current]')].map(b => b.getAttribute('data-jump'))
const white = () => [...document.querySelectorAll<HTMLElement>('[data-jumpwhite]')].map(e => e.id)
async function pressIncoming() {
  kestrel149(); layout(); timers()
  render(<Admin />)
  const jump = document.querySelector('.adm-jumps [data-jump="incoming"]')!
  await act(async () => { fireEvent.pointerDown(jump); fireEvent.mouseDown(jump); fireEvent.mouseUp(jump); fireEvent.click(jump) })
  expect(lit(), 'the premise: lit by the press').toEqual(['incoming'])
}
const runScroll = async () => { await act(async () => { window.dispatchEvent(new Event('scroll')) }) }

describe('U6 read, Fable 3: the run\'s own scroll never ends the hold', () => {
  it('"Incoming" pressed; the run\'s own scroll events every 50ms for 1.7s, no wheel, finger or key: "Incoming" still lit', async () => {
    await pressIncoming()
    for (let t = 0; t < 1700; t += 50) { await tick(50); await runScroll() }
    await tick(16)
    expect(lit(), 'the run has not come to rest and he has touched nothing').toEqual(['incoming'])
  })
  /* (the same clock at the run's start. NOT PROVED TO HAPPEN IN A BROWSER — said so in the report: it needs the run's first
     scroll event to arrive more than 120ms after the press, a slow draw of the opened fold or a busy frame; the code
     cannot tell that late run from his own scroll after a press that moved nothing, and by then the heading is white
     while the page is still on its way to it) */
  it('the same at the run\'s start: the run\'s first scroll event arrives 130ms after the press — still lit', async () => {
    await pressIncoming()
    await tick(130)
    expect(white(), 'what the code does by then: the heading already white, the page not yet moved').toEqual(['accInHead'])
    for (let i = 0; i < 6; i++) { await runScroll(); await tick(50) }
    expect(lit(), 'only the run has scrolled').toEqual(['incoming'])
  })
})
```

### zz-u6read-fable-3.test.tsx — its output

```
 RUN  v4.1.10 D:/cx/u6r-fable/raptor-port
 ❯ |raptor| src/ui/zz-u6read-fable-3.test.tsx (2 tests | 2 failed) 619ms
     × "Incoming" pressed; the run's own scroll events every 50ms for 1.7s, no wheel, finger or key: "Incoming" still lit 398ms
     × the same at the run's start: the run's first scroll event arrives 130ms after the press — still lit 218ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  |raptor| src/ui/zz-u6read-fable-3.test.tsx > U6 read, Fable 3: the run's own scroll never ends the hold > "Incoming" pressed; the run's own scroll events every 50ms for 1.7s, no wheel, finger or key: "Incoming" still lit
AssertionError: the run has not come to rest and he has touched nothing: expected [ 'people' ] to deeply equal [ 'incoming' ]
- Expected
+ Received
  [
-   "incoming",
+   "people",
  ]
 ❯ src/ui/zz-u6read-fable-3.test.tsx:77:78
     75|     for (let t = 0; t < 1700; t += 50) { await tick(50); await runScro…
     76|     await tick(16)
     77|     expect(lit(), 'the run has not come to rest and he has touched not…
       |                                                                              ^
     78|   })
     79|   /* (the same clock at the run's start. NOT PROVED TO HAPPEN IN A BRO…
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯
 FAIL  |raptor| src/ui/zz-u6read-fable-3.test.tsx > U6 read, Fable 3: the run's own scroll never ends the hold > the same at the run's start: the run's first scroll event arrives 130ms after the press — still lit
AssertionError: only the run has scrolled: expected [ 'people' ] to deeply equal [ 'incoming' ]
- Expected
+ Received
  [
-   "incoming",
+   "people",
  ]
 ❯ src/ui/zz-u6read-fable-3.test.tsx:88:48
     86|     expect(white(), 'what the code does by then: the heading already w…
     87|     for (let i = 0; i < 6; i++) { await runScroll(); await tick(50) }
     88|     expect(lit(), 'only the run has scrolled').toEqual(['incoming'])
       |                                                ^
     89|   })
     90| })
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯
 Test Files  1 failed (1)
      Tests  2 failed (2)
   Start at  11:39:09
   Duration  9.94s (transform 7.42s, setup 306ms, import 7.99s, tests 619ms, environment 861ms)
```

### zz-u6read-fable-4.test.tsx — the test

```tsx
// @vitest-environment jsdom
/* U6 READ (fresh Fable) — PROOF 4: A HOLD OUTLIVES A SQUADRON PICKED IN THE TOP BAR. The hold is the jump he pressed on
   ONE squadron's page — "the heading his press ran the page to" (R7 point 2). UsersJumps keeps it as a bare key
   ('incoming'): it ends at his own scroll, where a search hides its group, at a newer press or landing, and when Users
   leaves his screen — but a squadron picked in the top bar's menu (Saber, a master admin; a Plan holder) leaves Users on
   his screen and draws another squadron's whole list under the same key. Where that squadron has the same group, its jump
   stays lit, held, wherever that page's own heading stands (here: far below the line — the place rule says "People"),
   until he next scrolls. Asked in the read brief's §5: "The lit jump wrong after … a squadron picked".
   The world: 142 with Ranger arriving 14 Dec, 149 with Heron arriving 14 Dec; Saber on 142's Admin → Users. */
import { describe, it, expect, afterEach } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { withThird, signInAs, PID } from '../test-support/msq-world'
import * as K from '../test-support/msq-guard-testkit'
import { HOOKS } from '../engine/hooks'
import { accountsLoad } from '../state/accounts'
import { unitsLoad } from '../state/units'
import { notify } from '../state/store'
import { archivePerson, restoreArchivedPerson } from '../leavewar/sync'
import { clearAdminOpen } from '../state/view'
import { pageUnit } from '../state/perms'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
const realRect = Element.prototype.getBoundingClientRect
const phone0 = HOOKS.isPhone
afterEach(async () => {
  Element.prototype.getBoundingClientRect = realRect
  delete (HTMLElement.prototype as any).scrollIntoView
  HOOKS.isPhone = phone0
  document.documentElement.style.removeProperty('--topbar-h')
  clearAdminOpen()
  await K.guardTeardown()
})
const reload = () => { unitsLoad(); accountsLoad() }
/* the place rule gives "People" on every page drawn: its heading above the line, the others far below it */
function layout() {
  const BOX: Record<string, number> = { accPeopleHead: 60, accOutHead: 900, accInHead: 1500, accOtherHead: 2100 }
  Element.prototype.getBoundingClientRect = function (this: Element) {
    const id = (this as HTMLElement).id
    const top = BOX[id] ?? 0, height = id === 'accTop' ? 36 : id in BOX ? 20 : 0
    return { top, bottom: top + height, height, left: 0, right: 0, width: 0, x: 0, y: top, toJSON() { return {} } } as DOMRect
  }
  Object.defineProperty(window, 'innerHeight', { value: 730, configurable: true })
  Object.defineProperty(window, 'scrollY', { value: 0, configurable: true, writable: true })
  Object.defineProperty(document.documentElement, 'scrollHeight', { value: 3000, configurable: true })
  document.documentElement.style.setProperty('--topbar-h', '57px')
  ;(HTMLElement.prototype as any).scrollIntoView = function () {}
}
const lit = () => [...document.querySelectorAll('.adm-jumps [aria-current]')].map(b => b.getAttribute('data-jump'))
const jumps = () => [...document.querySelectorAll('.adm-jumps [data-jump]')].map(b => b.getAttribute('data-jump'))

describe('U6 read, Fable 4: a squadron picked while a jump is held', () => {
  it('Saber on 142 presses "Incoming" (held), then picks 149 in the top bar: on 149\'s page the place decides — "People" — not the jump held on 142\'s page', async () => {
    signInAs('kestrel')
    expect(archivePerson('her9').bad, 'setup: Heron archived').toBeNull()
    expect(restoreArchivedPerson('her9', '2026-12-14'), 'setup: Heron back on 149 from 14 Dec').toBe(true)
    reload(); signInAs('saber'); notify()
    expect(archivePerson(PID.ranger).bad, 'setup: Ranger archived').toBeNull()
    expect(restoreArchivedPerson(PID.ranger, '2026-12-14'), 'setup: Ranger back on 142 from 14 Dec').toBe(true)
    reload()
    layout()
    await K.app('saber')
    await K.goAdmin()
    expect([pageUnit('own'), jumps().includes('incoming')], 'the premise: 142\'s page, with an Incoming jump').toEqual(['u142', true])
    await act(async () => { fireEvent.click(document.querySelector('.adm-jumps [data-jump="incoming"]')!) })
    expect(lit(), 'the premise: lit by the press, on 142').toEqual(['incoming'])
    await K.topPick('u149')
    expect([pageUnit('own'), jumps().includes('incoming')], 'the premise: 149\'s page now, it too with an Incoming jump').toEqual(['u149', true])
    expect(lit(), '149\'s page, never pressed on: the place decides').toEqual(['people'])
  })
})
```

### zz-u6read-fable-4.test.tsx — its output

```
 RUN  v4.1.10 D:/cx/u6r-fable/raptor-port
 ❯ |raptor| src/ui/zz-u6read-fable-4.test.tsx (1 test | 1 failed) 970ms
     × Saber on 142 presses "Incoming" (held), then picks 149 in the top bar: on 149's page the place decides — "People" — not the jump held on 142's page 966ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  |raptor| src/ui/zz-u6read-fable-4.test.tsx > U6 read, Fable 4: a squadron picked while a jump is held > Saber on 142 presses "Incoming" (held), then picks 149 in the top bar: on 149's page the place decides — "People" — not the jump held on 142's page
AssertionError: 149's page, never pressed on: the place decides: expected [ 'incoming' ] to deeply equal [ 'people' ]
- Expected
+ Received
  [
-   "people",
+   "incoming",
  ]
 ❯ src/ui/zz-u6read-fable-4.test.tsx:69:71
     67|     await K.topPick('u149')
     68|     expect([pageUnit('own'), jumps().includes('incoming')], 'the premi…
     69|     expect(lit(), '149\'s page, never pressed on: the place decides').…
       |                                                                       ^
     70|   })
     71| })
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
 Test Files  1 failed (1)
      Tests  1 failed (1)
   Start at  11:39:21
   Duration  8.81s (transform 5.72s, setup 100ms, import 6.33s, tests 970ms, environment 722ms)
```

### zz-u6read-fable-probe-d3101.test.tsx — the test

```tsx
// @vitest-environment jsdom
/* U6 READ (fresh Fable) — PROBES OF D3101, NOT PROOFS OF A FAULT: every place the short row stands (a squadron's fold is
   the build's own test; here "From other squadrons" and "View only"), other kinds of change by another admin (his role, a
   line of a squadron the row does not show), a change made and put back, and a rename (the build's reading: not access).
   Each says what the code does today; the report lists them as explicit negatives or as readings.
   The world's own access (read first): Hunter — 142's admin, Plan of 149, View of 150; Ranger — 142's member, View of 149
   and of 150. */
import { describe, it, expect, afterEach, vi } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { withThird, third, signInAs, PID, ACCT, SIGN, type Who } from '../test-support/msq-world'
import { UsersPanel } from './UsersPanel'
import { useVersion } from './useStore'
import { accountById, accountsLoad, levelIn, saveAccess, sessionFor, signIn, updateAccount } from '../state/accounts'
import { SESSION, ME, setSession, setMe } from '../state/auth'
import { unitsLoad, todayIso } from '../state/units'
import { HOOKS } from '../engine/hooks'
import { changedWhileOpenWords } from './useraccess-model'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(() => cleanup())
const reload = () => { unitsLoad(); accountsLoad() }
const notes = (cs: string) => vi.mocked(HOOKS.toast).mock.calls.filter(c => c[0] === changedWhileOpenWords(cs)).length
function as<T>(who: Who, write: () => T): T {
  const ps = SESSION, pm = ME
  const s = sessionFor(signIn(SIGN[who][0], SIGN[who][1]))
  if (!s) throw new Error(`no ${who}`)
  setSession(s); setMe(s.pid)
  try { return write() } finally { setSession(ps); setMe(pm) }
}
function Live() { useVersion(); return <UsersPanel shown /> }
function page() {
  const p = render(<Live />)
  const $ = (s: string) => p.container.querySelector(s) as HTMLElement | null
  const press = async (el: Element | null) => { expect(el, 'the control is drawn').not.toBeNull(); await act(async () => { fireEvent.click(el!) }) }
  const fold150 = async () => press($(`[data-testid="acc-folds"] [data-fold="${third.u150}"]`))
  return { $, press, fold150 }
}
const lvl = (acct: string, u: string) => levelIn(acct, u, todayIso()) ?? 'none'

describe('probe: the short row in "From other squadrons" (Hunter, Plan of 149), Kestrel picks View', () => {
  async function inBlock(other: () => unknown) {
    signInAs('kestrel')
    const p = page()
    await p.press(p.$(`#accOtherList .acc-row[data-person="${PID.hunter}"] .acc-tap`))
    await p.press(p.$('.acc-edit[data-short="1"] [data-line="view"]'))
    const said = as('saber', other); reload()
    vi.mocked(HOOKS.toast).mockClear()
    await p.fold150()
    const stillOpen = !!p.$('.acc-edit[data-short="1"]')
    if (p.$('#accEdSave')) await p.press(p.$('#accEdSave'))
    reload()
    return { said, stillOpen, note: notes('Hunter'), of149: lvl(ACCT.hunter, 'u149'), of150: lvl(ACCT.hunter, third.u150), open: !!p.$('.acc-edit') }
  }
  it('Saber raises his View of 150 to Plan unseen (a line this row does not show), "▸ 150" opened, Save: 149\'s line untouched, the note once, the row closed', async () => {
    const r = await inBlock(() => saveAccess(ACCT.hunter, { grants: { [third.u150]: 'plan' } }))
    expect(r).toEqual({ said: null, stillOpen: true, note: 1, of149: 'admin', of150: 'admin', open: false })
  })
  it('Saber makes Hunter a member of 142 unseen (his role — the door drops his Plan of 149 with it): Kestrel\'s View is never written, the note once, the row closed', async () => {
    const r = await inBlock(() => saveAccess(ACCT.hunter, { role: 'main' }))
    expect({ said: r.said, note: r.note, of149: r.of149, open: r.open }).toEqual({ said: null, note: 1, of149: 'none', open: false })
  })
  it('a change made and put back (his View of 150 raised to Plan, then back to View): his access is as it was — Save writes Kestrel\'s View (a reading: no change stands to undo)', async () => {
    const r = await inBlock(() => [saveAccess(ACCT.hunter, { grants: { [third.u150]: 'plan' } }), saveAccess(ACCT.hunter, { grants: { [third.u150]: 'view' } })])
    expect(r).toEqual({ said: [null, null], stillOpen: true, note: 0, of149: 'view', of150: 'view', open: false })
  })
  it('a rename of his sign-in by Saber unseen: not his access (the build\'s reading) — Save writes Kestrel\'s View, the new name kept', async () => {
    const r = await inBlock(() => updateAccount(ACCT.hunter, { name: 'hunter.new@mail' }))
    expect([r.said, r.of149, accountById(ACCT.hunter)!.name]).toEqual([null, 'view', 'hunter.new@mail'])
  })
})

describe('probe: the short row in "View only" (Ranger, View of 149), Kestrel picks None', () => {
  it('Saber ends his View of 150 unseen, "▸ 150" opened, Save: Ranger keeps View of 149, the note once, the row closed', async () => {
    signInAs('kestrel')
    const p = page()
    await p.press(p.$('#accViewToggle'))
    await p.press(p.$(`#accViewList .acc-row[data-person="${PID.ranger}"] .acc-tap`))
    await p.press(p.$('.acc-edit[data-short="1"] [data-line="none"]'))
    expect(as('saber', () => saveAccess(ACCT.ranger, { grants: { [third.u150]: 'none' } })), 'setup: Saber ends his View of 150, unseen').toBeNull(); reload()
    expect(lvl(ACCT.ranger, third.u150), 'setup: it was written').toBe('none')
    await p.fold150()
    expect(!!p.$('.acc-edit[data-short="1"]'), 'the premise: still open after the fold').toBe(true)
    vi.mocked(HOOKS.toast).mockClear()
    await p.press(p.$('#accEdSave'))
    reload()
    expect({ of149: lvl(ACCT.ranger, 'u149'), note: notes('Ranger'), open: !!p.$('.acc-edit') }).toEqual({ of149: 'view', note: 1, open: false })
  })
})
```

### zz-u6read-fable-probe-d3101.test.tsx — its output

```
 RUN  v4.1.10 D:/cx/u6r-fable/raptor-port
 Test Files  1 passed (1)
      Tests  5 passed (5)
   Start at  11:39:31
   Duration  7.55s (transform 4.63s, setup 98ms, import 5.06s, tests 1.51s, environment 722ms)
```
