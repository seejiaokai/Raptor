# [BANNER-OLD-FINDS] — re-walk of the fixes (chat 271, 4 Dec 26) — the walker's report

Brief: `docs/superpowers/briefs/2026-12-04-bof271-rewalk-brief.md`. Branch `claude/banner-old-finds-271` at its head
(37b0eefc6). Walker: a helper (Opus), driving the app only; no code read for bugs, nothing fixed, nothing committed.

**Build and server.** `dist` was 41 s older than the head commit, so it was rebuilt under the checks lock
(`gatelock exec … npm run build`, exit 0). Port 4272 was already held by a `vite preview` serving THIS checkout's `dist`
(not started by this walker); it was proved to serve the new build — the index page it serves names `index-BmdGlvjo.js`,
the same as the fresh `dist/index.html` — and used. It was left running (not this walker's to stop).

**Script:** `scripts/handpass/bof271-rewalk.mjs` (over `bof271-lib.mjs`), one run per group, from `raptor-port/`:
`SC=R1 | R1W | R2 | R34 | R5PC | R5PH node scripts/handpass/bof271-rewalk.mjs`. Each run empties and rewrites its own
folder `docs/img/handpass/2026-12-04-banner-old-finds/rewalk/<SC>/`; the first walk's folders and `rewalk/PC-W/` (W6) are
untouched. Logs and result lines: the session scratchpad, `bof271rw/rewalk-<SC>.log|.jsonl`.

**Final runs cited (picture counts):** R1 5, R1W 2, R2 1, R34 30, R5PC 13, R5PH 21 — 72 pictures. Earlier attempts:
R1's first run threw at its first swipe (the script passed the page as the finger's x — script's fault, fixed; no
pictures kept); R2's first run found no calendar button on its side (route changed, see R2); R34 ran three times, the last
two only adding the mouse-press reads to R4 — every R3 result identical across runs. Each re-run replaced its folder.

**Worlds.** PC = Chromium STARTED at `--force-device-scale-factor=1.25`, 1536×864 window (inner 1536×864, DPR 1.25).
Phone = WebKit 402×874, touch, isMobile, DPR 3 — except R1's swipes (below). Clock 15 Jul 2026 09:00, left running.
Every fixture through the app's own controls (sign-in, Traffic window, Publish day / Publish AL, the plans menu's
"+ Alt Plan"); no bridge for any fixture.

---

## R1 — D3296, the phone's week clear of the AIRCREW tab — PASS

**Engine note (said plainly):** WebKit's test driver makes no finger scroll (walk-scripts §4), so the real swipes were
walked in **Chromium at the same phone settings** (402×874, touch, isMobile, DPR 3), **headed**, with real fingers
through the browser's own touch input (CDP `Input.dispatchTouchEvent`: 10 moves of 26 px, 16 ms apart, a 90 ms rest
before the lift). WebKit itself was then walked by the calendar (R1W).

What I did: Edit Schedule opened on Monday (scroll 12); six right-to-left swipes; at rest on Sunday measured; one more
swipe past Sunday; one swipe back; then the top bar's calendar to Mon 13 Jul and then to Sun 19 Jul.

What I saw:
- Day by day: Mon→Tue→Wed→Thu→Fri→Sat→Sun, one day per swipe (scroll 12→402→793→1183→1574→1964→2354; strip end 2355).
- **Sunday by swipes:** AIRCREW tab's left edge **373.2**; Sunday's 21 boxes/buttons in view, the right-most at **366.8**
  — **6.4 px clear**, none under the tab. Monday 378.4 wide, Sunday 378.4; **all seven days 378.4**.
- **Past Sunday:** the week crossed to 20 Jul, Monday at the left. **Swiped back:** 13 Jul week, Sunday at rest — the
  same numbers (tab 373.2, right-most 366.8, gap 6.4, all days 378.4).
- **By the calendar:** Monday reached, then Sunday — the same numbers again.
- No page or console errors.

Pictures (`rewalk/R1/`): `001-R1-sunday-by-swipes.png`, `002-R1-sunday-by-swipes-tab-edge.png` (crop at the tab),
`003-R1-past-sunday.png`, `004-R1-sunday-after-past-and-back.png`, `005-R1-sunday-by-calendar.png`.

### R1W — the same in WebKit (402×874), by real taps on the calendar — PASS
Sunday by the calendar (tap the calendar button, tap 19 Jul): tab left **373**, Sunday's 22 boxes/buttons right-most
**366** — **7 px clear**; all days **378** wide. Then a stand-in (scroll set to the strip's end — WebKit has no finger
scroll): the same numbers. Pictures: `rewalk/R1W/001-R1W-sunday-by-calendar.png`, `002-R1W-strip-end-standin.png`.

## R2 — D3296, a phone on its side (WebKit 874×402) — RECORD

At 874 wide the screen is the wide layout: the AIRCREW list is a docked panel beside the week (not the parked tab), and
the top bar's calendar is not the phone's calendar button the R1 route uses. Sunday was reached instead by six taps of the
bottom bar's "›" ("day 2 of 7" … "day 7 of 7"). At rest: Sunday from 20 to 572; its boxes/buttons right-most at 551; all
days 552 wide. The picture shows Sunday ending clear of the docked AIRCREW panel (the script's own read of the panel's
edge picked a wrong element — off screen at −1082 — so the clearance is from the picture, not a number).
Picture: `rewalk/R2/001-R2-sunday-by-calendar.png` (the name is the script's; the route was the "›" taps).

## R3 — D3295, the cyan keyboard ring on the look banner (PC) — PASS (week and board)

Fixture: Tuesday Original + AL1; Monday Original → AL1 → AL2, then one unpublished edit ("DRAFT ONE") — PASS.
Monday's look at the issued AL1 opened from the plans selector. The app's accent read as `rgb(59, 198, 232)`. The ring
measured on every keyed button: **solid, 1.6 px** (the 2 px rule drawn at 125% — whole device pixels), colour
**rgb(59, 198, 232)** = the accent, `:focus-visible` true.

**Week:**
- Keys to Back: a mouse press on the banner's own corner (not a control), then **Tab ×1** → "← Back to live copy",
  cyan ring. `001-R3-week-1-keys-on-back.png`
- Tab → "Load onto working copy", cyan ring. `002-R3-week-2-tab-to-load.png`
- Enter → armed; keys on "Keep editing", cyan ring. `003-…-now.png`, `004-R3-week-3-enter-on-load-settled.png`
- Shift+Tab → "Discard 1 edit & load — confirm", cyan ring. `005-R3-week-4-shifttab-to-confirm.png`
- **Mouse** on Keep editing → un-armed; keys on the page; **no ring** on any banner button. `006`, `007`
- **Mouse** on Load → armed; keys on the page; **no ring**. `008`, `009`
- Working copy still "DRAFT ONE" throughout.

**Board** (Scheduler Board's side column, Monday): the same results — Back, Load, Keep editing, the confirm each cyan
under the keys; after the mouse presses of Keep editing and Load, no ring. One difference in reaching Back: a mouse press
on the board banner's corner then Tab did **not** reach Back within 4 Tabs (the board redraws its banner on the press —
the first walk met the same), so the keys were put on Load by the script and **Shift+Tab** reached Back (a key press, so
the ring is a keyboard one). Pictures `010`–`018` (`010-R3-board-1-keys-on-back.png`,
`014-R3-board-4-shifttab-to-confirm.png`, `018-R3-board-6-mouse-load-settled.png`…).

## R4 — D3297, View-only Sched's day drop-down keeps the keys (PC) — PASS; the mouse pick RECORDED

Monday's drop-down: "AL2 — as issued" / "Working draft — not issued". Keys to it: a mouse press on Monday's head where no
control is, then **Tab ×1**.
- **ArrowDown** → value issued → working; keys **still on the drop-down**, cyan ring (solid 1.6 px rgb(59,198,232)).
  `020-R4-2-arrowdown-now.png`, `021-R4-3-arrowdown-settled.png`
- **ArrowUp** → back to issued without Tab; keys there, cyan. `022-R4-4-arrowup.png`
- **Alt+ArrowDown, ArrowDown, Enter** → working; keys there, cyan. `023`, `024`
- **The mouse (RECORD; partly a bridge):** keys first taken off by a mouse press on Monday's head (keys then on the page);
  a real mouse press on the drop-down → the drop-down holds the keys and **shows the cyan ring** (`:focus-visible` true)
  while its list is open; the choice itself was made by the test library's select (bridge — a headless browser's
  native list takes no mouse); after it the keys stay on the drop-down, **cyan ring showing**. `025`, `026`
  (`026-R4-8-mouse-pick-settled.png` shows the ring). See "Odd", 1.

## R5 — the rename window's refusal note — PASS (PC by mouse, phone by touch)

Fixture: Monday's plans menu → "+ Alt Plan" once → two plans, "Plan A" (not live) and "Plan B" (live). Same on both sizes.

**(a)** Plan A's pencil; name cleared; **Select** once.
- Note at ~90 ms and settled (~900 ms), the same: **"A plan needs a name · Monday is now "Plan A"."**
- Plan A is live, its name still "Plan A". The window stays open (its own line: ""Plan A" is the live Monday —
  publishing the day publishes it.").
- PC `rewalk/R5PC/001`–`003` (`002-R5a-1-select-now.png`); phone `rewalk/R5PH/001`–`003`.

**(b)** Fresh window on the plan not live (Plan B); typed "Plan A" (the live plan's name); **Delete plan** once.
- Note, both moments: **"Another plan on this day already has that name · "Plan B" plan deleted"**.
- Plan B gone; one plan left, so the list is empty and the window shows its empty state ("No plans on this day yet…").
- PC `004`–`006`; phone `004`–`006`.

**(c)** "+ Alt Plan" again (two plans: Plan A, Plan B live); Plan A's pencil; typed **"Charlie"**; **Select** once.
- Note: **"Monday is now "Charlie"."** alone (no refusal words). Charlie saved and live.
- Done → closed. Then, the plans after each press:
  - before: Plan A, Plan B (live)
  - after Select: Charlie (live), Plan B
  - Undo 1: Charlie, Plan B (live) — the switch taken back ("Undid: a change to the schedule")
  - Undo 2: Plan A, Plan B (live) — the name taken back ("Undid: renaming a saved plan")
  - Redo 1: Charlie, Plan B (live) ("Redid: renaming a saved plan")
  - Redo 2: Charlie (live), Plan B ("Redid: a change to the schedule")
- PC `007`–`013`; phone `007`–`013` (each a crop of Monday's plans selector).

No page or console errors on either size.

## Plain-user round (short) — PASS

**Phone (WebKit, taps):** Plan A's pencil → window open (`R5PH/014`); **✕** → closed (`015` at ~80 ms, `016` settled);
pencil again → **Done** → closed (`017`, `018`). Tuesday published through the app; its plans selector → "Original" →
the look opened ("Viewing the issued Original…", `019-U-PH-6-look-open.png`); **Back to live copy** → the banner gone
(`020`, `021`).

**PC:** Monday's look at AL1 up on the week (`R34/027`); the board opened (the day head carries the look's selector, so it
was opened by another day's board button, then Monday's chip) — the board shows the same look banner (`028`); board
closed by **Done** — the week's look banner still up, working copy still "DRAFT ONE" (`029`); Back to live → banner gone
(`030`).

---

## Page and console errors
None in any run (R1, R1W, R2, R34, R5PC, R5PH).

## Odd — leads, to check (not findings)
1. **View-only's drop-down shows the cyan ring after a MOUSE press too** (R4, Chromium at 125%): with the keys first
   taken off it, a mouse press on it made it `:focus-visible` with the ring, and the ring stayed after the (bridged)
   choice. D3297 speaks only of a pick by keys; whether a mouse ring here is the browser's own way with a drop-down or
   the app's is for the host. Pictures `R34/025`, `026`.
2. **On the phone the Sunday card's own outer edge runs ~5 px under the AIRCREW tab** (card right 378.4, tab left 373.2) while
   every box and button of Sunday is 6–7 px clear. The same holds for the other days at rest (the card is 378.4 wide on
   every day and Tuesday's picture in `R5PH/019` shows the tab over the card's edge alike), so Sunday now rests where the
   other days do. `R1/002-R1-sunday-by-swipes-tab-edge.png`.
3. **The board's banner cannot be reached by Tab from a press on it** (R3-board): a press on the banner's corner then Tab
   did not land on Back within 4 presses — the first walk met the same (the board redraws its banner on the press). The
   keys reached Back by Shift+Tab from Load instead.
4. **Undo's note for taking back a plan switch says "a change to the schedule"** (R5c, both sizes) where the rename's says
   "renaming a saved plan". Wording only; recorded.
5. **On its side (R2), the bottom bar's "›" stays drawn lit after the last tap** ("day 7 of 7") — seen in
   `R2/001-R2-sunday-by-calendar.png`; not measured (whether it is the tapped-hover state or a focus ring).
6. **Phone (WebKit) Tuesday look with nothing to discard still offers "Load onto working copy"** (`R5PH/019`) — as built
   (the first walk's K9 covered Load with nothing to discard); recorded only.
