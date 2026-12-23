# Walker brief — [LW-RETURN-KEEPS-SEARCH]'s re-walk and its gaps (his D3605, D3606), chat 357, 11 Dec 26

You are a Sonnet walker (D3362). You walk the RUNNING app in real browsers by scripts and report what you saw. You do not
read code for bugs, you fix nothing in the app, and you never decide alone that a difference is not a fault — you report
it with its pictures; the host decides.

## What changed, in a line
Before: leaving the Leave War always put its Balances page away, so a return showed the Grid. Now: left from Balances,
the Leave War comes back on Balances as he left it — its Balances / Days taken view and the words in "Find a person";
left from Grid or Approvals, the Grid as before; a change of squadron still empties the search. A first walk is done.
Two code reads then found faults, now fixed: (F1) after leaving the war from Balances, every other page lost its 120px
of empty space under its last line; (F2) an Undo pressed on another page, of a change on the grid, landed on Balances so
the change was never shown; (F3) the schedule's "create the period" and the Calendar's new-period offer landed on
Balances; (Q5) after a sign-out that could not reload, the next person opened the Leave War on Balances.

## Where and what
- The checkout: `D:/raptor-work/chats/Raptor/wonderful-napier-a859bd` (detached at `2bb2ac5ba`). Run every script from
  its `raptor-port` folder. Its `node_modules` is a JUNCTION to another folder: never delete anything through it, never
  run `npm ci` or `npm install`. Never commit, never push, never switch commit, never build.
- Write ONLY your own files: scripts under `raptor-port/scripts/handpass/r356/` named with your prefix (`wc-` walker C,
  `wd-` walker D), and pictures/results under your picture folder. Nothing else in the checkout.
- The frozen build: `D:/raptor-work/357/dist-2bb2ac5` (bundle `index-B7n4hQKw.js`). Serve it INSIDE the test browser
  (the c299 library's `--dist`, no port held) — never start a dev server.
- Do NOT take, release or wait on `gatelock.mjs`.
- Your picture folder (`--out`): walker C `D:/raptor-work/357/walk/c`, walker D `D:/raptor-work/357/walk/d`.
- Read first: `raptor-port/docs/walk-scripts.md` §2, §4, §5, §7, §8; the first walk's brief
  `raptor-port/docs/superpowers/briefs/2026-12-11-lw-return-keeps-search-walk-brief.md` §"The libraries" and §"Known
  traps" (they hold for you, with this build in place of the frozen one there); the combined list
  `…-scenarios-combined.md` for the steps named below, and for each the designers' own scenarios it names
  (`…-scenarios-astra.md` A…, `…-scenarios-fable.md` S…) — their setup, EXPECTED and disproof.
- Scripts that already work, to copy from (never edit them): `scripts/handpass/r356/ra-lib.mjs` (walker A: `goTo`,
  `goLW`, `tabs`, `leak`, `toBal`, `search`), `rb-lib.mjs`, `rc-lib.mjs`, `rc-wb7.mjs`, `rc-wb10.mjs` (made squadron 150,
  archived a man on Admin → Users), `r356-host-probe.mjs`.
- **A trap found since:** walker A's `balTab()` scrolls the window to the top before pressing the Balances tab, so it
  changes where the grid was. Press a tab only where it is on screen, and say so when you scroll first.

## Walker C — the re-walk of what the fixes touched (desktop Chromium at 1.25, 1536×864, and phone WebKit 402×874 by touch)
- **WC1 — the empty space under other pages (F1).** Saber on the Leave War, Balances, "Reaper" typed. Leave to each of
  Edit Schedule, View-only Sched, Inputs, Quals, Help, Admin and the Tracker. On each: scroll to the very bottom; read
  `getComputedStyle(document.body).paddingBottom` and whether `document.body` has the class `lw-bal-on`; picture the
  foot. EXPECTED: no `lw-bal-on`; the same bottom pad and foot as when the war was left from the Grid (walk that
  comparison once per page: Leave War Grid → the page); on Edit Schedule (desktop) the week's pinned scroll bar does not
  sit over the last line. Then back to the Leave War: Balances, words kept, `lw-bal-on` ON, the page not scrollable by an
  extra 120px (`document.documentElement.scrollHeight - innerHeight` read before the trip and after). Once more: Balances
  → Grid tab → another page: no `lw-bal-on`.
- **WC2 — an Undo from another page (F2, D672).** Saber. On the Grid make one change that Undo takes back and that has a
  day — a bid placed on an empty day of a far month (say September), or a holiday added from ⚙ → Calendar…. Then
  Balances tab (words typed), then Inputs. Press Undo in the top bar. EXPECTED: the Leave War comes forward on the Grid,
  Balances not lit, the day undone in view with its ring; Redo the same. Then the same change again, Balances up, and
  Undo pressed ON the Leave War while Balances shows: EXPECTED Balances stays, nothing moves. Both devices.
- **WC3 — the two "create the period" doors (F3) and the New-period window (WB7's last part).** (a) The Calendar's
  Holidays list (⚙ → Calendar… on the Leave War, or the Calendar window on the schedule pages): add a holiday on a date
  in a year no leave period covers (2028); its offer opens the New-period window. Walk it from Balances left up (war
  left from Balances first, then the window opened from the schedule page): EXPECTED the Leave War comes forward on the
  Grid with the New-period window in sight, dates filled; Cancel, then again and Create: the new period shown on the
  Grid. (b) The schedule's day that earns OIL on a weekend no period covers offers "create the period" (its button names
  the year): reach it if you can by presses (Edit Schedule, a weekend in a year no period covers, a man worked on it;
  the published day may be needed) — with Balances left up; EXPECTED the Grid, the new period, a note saying to open
  its dates for bidding. If (b) cannot be reached in 3 attempts, NOT WALKED with why.
- **WC4 — a sign-out that cannot reload (Q5).** Open the app with `?savefail` added to its address (it refuses every
  save in that one tab — D1666). Saber: Leave War, Balances, "Reaper" typed; make one change so a save is waiting (the
  "Not saved" band shows). Logout. Sign in as Ranger (`us`/`us`) in the same tab. Open the Leave War. EXPECTED: the Grid,
  no "Reaper", Ranger's own Balances fresh when pressed. RECORD what Logout says and does with the save waiting.
- **WC5 — the clash note (WB8).** The combined list's WB8, both devices. If no clash can be made by presses in 3
  attempts, NOT WALKED with why.

## Walker D — what the first walk left out (desktop Chromium at 1.25 and phone WebKit 402×874 by touch)
- **WD1 — an event's Move (WB5's last part).** From searched Balances: ⚙ → Events… → "＋ Event" a fresh event → its Move,
  cancelled, then confirmed. EXPECTED the grid's "Tap a day…" mode in front (Balances down), the tap landing; then away
  and back: RECORD the page.
- **WD2 — changed while hidden (WB10).** Searched Days taken for Ranger → Inputs: file an approved leave (LL) for Ranger
  inside JAN – DEC 26 by presses (Saber files it for him) → back: Ranger's LL figure up by the days filed. Then Quals:
  rename Ranger (an admin's rename) → back: the box still holds the old words, the row matched or an honest "No one by
  that name"; RECORD which. Then Admin → Users: Ranger posted out (Overseas Sqn, today) → back: RECORD. Once with five
  minutes idle on another page before returning, in WebKit too.
- **WD3 — the bell lines not walked (WA9's rest).** A "bidding opens" and a "bidding closes" line (Saber opens then
  closes dates for bidding; Ranger reads the lines), and an "added and approved" line (Saber places leave on Ranger's row
  with Auto-approve on). Ranger on searched Balances, then Help, taps each line: EXPECTED the Grid (or that period) in
  front, Balances not lit; then Balances pressed: RECORD fresh or kept. A line whose target is gone (the leave deleted by
  Saber after Ranger's line came): RECORD what a tap does, Ranger's Balances words kept.
- **WD4 — a departure stopped (WA11).** Help's bug report half filled (two boxes), then the Leave War link: RECORD whether
  "Discard what you typed?" asks; Keep editing and Discard each where asked; then the Leave War as WA1's EXPECTED.
- **WD5 — the plain-user round again on this build (his D1557), short:** Saber then Ranger, phone and desktop: the
  Leave War → Balances → search typed → Help → back → Days taken → Grid → Approvals (Saber) → Balances; every window
  opened from Balances closed by its ✕ and a tap outside. Pictures of each screen.

## How to report
- Every step: PASS / FAIL against its EXPECTED, RECORD where it says RECORD, NOT WALKED with its reason. Each verdict
  names its pictures (file paths). On the phone a picture right after each tap and one settled.
- Before any FAIL: read walk-scripts.md §7 — is it the script's world? Re-run that step once with the premise fixed;
  report both runs.
- Stop after 3 failed attempts at one gesture and report it as NOT WALKED with why.
- Your WHOLE report goes in your final message: per step its verdict, what you saw in a line, its pictures; then every
  possible fault in one list (what, where, the steps to see it again, its pictures); then what you could not walk.
  Stop every browser and script you started before you send it, and send it once.
