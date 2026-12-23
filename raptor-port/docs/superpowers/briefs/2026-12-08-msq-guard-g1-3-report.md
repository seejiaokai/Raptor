# G1-3 report — "Discard what you typed?" at Logout (chat 321, 8 Dec 26)

Builder: a fresh Opus 5.5. Branch `claude/msq-s1-guard-6ae5e1`, on top of cf144d099. Not pushed. Brief:
`2026-12-08-msq-guard-g1-3-brief.md` — its Revision 2 followed; its Fable check's fixes applied where Revision 2 says.
Built: **the Logout part only** (Revision 2 item 3). Nothing of rows 1, 2, 5–10 is built: they wait for his yes to their
drawings.

## What it does now, in plain words

With two or more boxes typed in a form (for example "Add a person" with a callsign and initials), pressing Logout no
longer signs out at once and drops the typing. A card hangs from the Logout pressed: "Discard what you typed?", the
form's name on its second line, **Discard** and **Keep editing** — G1-2a's card and words, nothing new.
- **On a desktop** the card hangs from the top bar's Logout. **On a phone** it hangs from the ☰ menu's Logout, inside
  the menu, which stays open under it.
- **Keep editing:** he stays signed in, nothing changes, the caret goes back to the box he typed in last; the ☰ menu
  closes.
- **Discard:** the ☰ menu closes first, then Logout goes on as today: the Tracker's own question about unsaved chart
  edits if there are any, then sign-out.
- One box typed, or nothing: no card, signed out as today.
- **The Input window** is left out of the card. A changed Input window is left exactly as today (its own question at
  Logout is not drawn yet). An unchanged one is now closed before the Tracker's question, so it never covers it.
- "Not saved" up: the card asks all the same; nothing else of Logout changes.
- Discard, then Stay on the Tracker's question: he stays signed in on the Tracker, the form gone, nothing stored —
  today's road, kept.

## How it is built (for the reviewers)

- `ui/logout.ts logOut(o)`: `askDiscardAt({ skip: ['inputedit', 'inputdlg'] })` first; on Discard the answer (the rows
  named) is carried into the Tracker's page change, `setPage('tracker', { discard })`, so it is never asked twice
  (row 14); an unchanged Input window is closed by its own Cancel (its guard row's close) before `trackerMayLogOut`.
  `LogOutOpts.menu` — the ☰ menu's closing, run once the card is answered either way, at once where nothing is asked.
- `ui/Drawer.tsx`: the ☰ Logout no longer closes the menu before Logout; `ui/DiscardCard.tsx MENU_HOSTS` gains
  `#drawer .drawer-panel` (a host added, the helper's behaviour unchanged); `27-ask-card.css` lifts a card there to 441.
- **The seam widened (F5):** `state/guard.ts askDiscardAt(opts, which)`, `DiscardWhich = 'all' | 'page' | rows`; the
  asker in `ui/guard.ts` hands `formsAtRisk(skip, …)` the matching filter. Default 'all', so G1-2's calls keep their
  meaning (its tests green).
- **The set-ups' page check (F10):** `state/view.ts setPage(p, pass)` tells the checker (`checkPageChange`) on every real
  page change, before anything closes; `testing/entry-checker.ts` has a fourth check, `page`: a counted form a page change
  loses (`form.page`), open with neither the press's Discard, nor a mark, nor the app's own move named, fails the test.
  Every `view.setPage` in `state/store.ts` now says what it carries: the press's answer or mark (the same-squadron door's
  one `'undrawn'` tag; the other squadron's door `'G1-2b'`; the Undo's landing `'G1-4'`) or `APP_MOVE` (a page no longer
  offered, the session's change, his rights changed, Edit Schedule no longer his, a re-entry, the landing putting back
  the page he was on). Two carry nothing, both after a closing: `landThrough`'s own page and `switchRoleBody`'s. It cost
  well under the hour F10 allowed, so it was kept.
- **Which presses each hold catches:** the roll-call (R11) catches any new caller of the store's page door, of `logOut`,
  of the Inputs tab and month setters, a store page change that carries nothing, a second `'undrawn'` tag, and the ask
  moving out of `logOut` or after the Tracker's question. The page check catches, in every test with a counted page form
  open, a page change by any road that is not the store's door (a direct `view.setPage`) carrying nothing. It does not
  see a form lost by a road that changes no page (row 6's ring, F9's Leave War line) — the roll-call and the walk hold
  those.
- **The roll-call, R11** (`ui/msq-guard-rollcall.test.ts`), every press with its row and what it does now:

| # | Press | Now |
|---|---|---|
| 1 | the top bar's page tabs | undrawn — quiet as today, the store's one 'undrawn' tag |
| 2 | the ☰ menu's page links | undrawn |
| 3 | Logout, the top bar | **asks** (built) |
| 4 | Logout, the ☰ menu | **asks** (built) |
| 5 | a bell line of the same squadron that changes page | undrawn |
| 6 | a same-squadron line ringing another man on Admin → Users already shown | MISSING today — undrawn, not built (asks in `openNotice` once drawn) |
| 7 | the bell's bug-report tap | undrawn |
| 8 | the welcome card's "Check my quals" | undrawn |
| 9 | the Calendar's "Add a leave period for …" | undrawn |
| 10 | Quals' "+ Add person" | undrawn |
| 11 | the Leave War's links into Inputs | must not — pressed on the Leave War, no counted page form there |
| 12 | Edit Schedule's "create the period" | must not — no counted page form on Edit Schedule |
| 13 | a sign-in reopening its page | must not — a fresh session holds no form |
| 14 | the Tracker brought forward at Logout | carries Logout's answer — never asks again |
| 15 | "Edit on 142 →" | must not — a pick, G1-2b's ('undrawn' in `pickPress`) |
| 16 | the Undo's own page landing | must not — G1-4's ('G1-4') |
| 17 | the Inputs tabs, List/Calendar, the month (and the SANS reminder's, F9) | must not — none loses two boxes (Q-J, his told reading) |
| 18 | `probe-bridge.ts` | must not — a test aid |
| 19 | "Sign out" on the access screens | must not — no counted form there (a test pins it) |
| 20 | the door's own re-runs | carry the opts they were given (setPage's `o`) |
| 21 | the Undo's landing after a save it waited for | must not — `'G1-4'` |

## Failing first — each new test seen failing on the old code

`src/ui/msq-guard-logout.test.tsx` (new, 21 tests) run on the code as it stood: **16 failed, 5 passed**
(`scratchpad/g1-3/red-logout.txt`). Every failure for the reason meant: no card at Logout ("Discard is drawn: expected
null"), no closing of the unchanged window, the seam ignoring `which`, no page check. The 5 that passed are pins on
purpose: one box → signed out; nothing typed at the ☰ Logout → menu closes, signed out; a changed Input window alone → no
card; the access screen's Sign out; the store's door within one squadron goes through. Failing on the old code:
- "Add a person" typed, Logout: the card, his words, the form named on its second line; still signed in, the form as typed
- Keep editing: signed in, nothing changed — the form as typed, the caret back in its box, nothing stored, no reload
- Discard: signed out — the session ended, the page reloaded (the reload seam), nothing stored
- "Not saved" up: Logout's card asks all the same, and nothing else of Logout under "Not saved" changes
- the card hangs from the ☰ menu's Logout inside the menu, which stays open under it
- Keep editing: the menu closes, signed in, the form as typed
- Discard: the menu closes first, then signed out
- Discard with unsaved chart edits: the menu is closed before the Tracker's question, never over it (F2)
- the card first; Discard; then the Tracker's question — one at a time, never one over the other
- Keep editing with unsaved chart edits: no Tracker question, signed in, the form as typed
- Discard, then the Tracker's Stay: signed in, the Tracker the page shown, the form gone, nothing stored
- a CHANGED Input window is left out of G1's card: with "Add a person" typed the card names only "Add a person"
- an UNCHANGED Input window is closed with no question before the Tracker's question
- the seam asks for the forms the press loses (F5): every form, those a page change loses, or the rows named
- a raw page change over a counted page form, carrying neither his answer nor a mark, fails the test; with either it passes
- (the check's own test) a planted checker: a page change with a page form at risk fails; a mark, an answer or the app's own move passes

R11 (8 tests) on the old code: **5 failed, 3 passed** (`scratchpad/g1-3/red-rollcall.txt`): (a) the page door's roll-call
(the Tracker line carried nothing), (b) the Logout roll-call (the ☰ Logout closed the menu first), (b) the ask inside
`logOut`, (a) the one 'undrawn' tag, (c) the store's page changes carrying nothing. Passed on the old code, pins: (d) the
tab and month setters, the rows-and-reasons check, the scan's own check.

Re-pointed, never weakened: R5's census line for Logout's Tracker call (its words changed — it now carries the answer;
its kind unchanged).

## F9's two presses — reported, nothing fixed

1. **An input's line tapped over a changed Input window on the Inputs page** — pressed in jsdom (a throwaway probe, not
   kept): the bell's list opened, the line pressed. The window's own question "This input has unsaved changes. Open
   Hunter's input and lose them?" (Discard and open · Keep editing) **does stand**, the typed window kept as typed. But in
   the same tap the bell's list closed and **the line was marked read** — so after Keep editing the line is read and gone
   from sight, and the control the question hangs from (the line) is gone with the list; where the card then stands in a
   real browser was not seen (jsdom has no layout). For the walk.
2. **A Leave War line tapped on the Leave War over a counted Leave War form** — from reading, not pressed (opening a
   drag-picked block in jsdom was beyond this step): every Leave War sheet but four is "modal", its see-through scrim at
   layer 79 over the top bar (60), so a press on the bell lands on the scrim and closes the sheet first — **G1-6's** (a
   tap outside a sheet). Of the four non-modal ones only **"Selected days"** (`SelectSheet`, a posting or a drag-picked
   block) is counted: the bell stays pressable over it, and a Leave War line for a day in **another leave period**
   selects that war, and the grid's `setSel(null)` on a period change (`leavewar/ui/Matrix.tsx`, the effect on
   `period.id`) **closes it unasked** — "a bell line of the same squadron" closing a form in place, to ask in
   `openNotice` as row 6 does (not built — undrawn). A line in the same period leaves it open (by reading). Press it at
   the walk.

## F7 — boxes held only by their page, not saved as it is left, with no guard row

- **Help's bug report** — what it is about (a pick) and its words (up to 1,000 letters): lost at a page change and at
  Logout, no row (F7's own; MISSING, put to him).
- **The Inputs page's "Default window"** (admin only) — "Weeks ahead" and "run to that week's Sunday", saved only by its
  Save button: lost at a page change, no row.
- **Admin → Data's two clear forms** ("Clear old clutter…", "Clear edit history…") — the period pick and its dates: lost
  at a page change, no row (picks, not typed words — whether they count is his).
- Not counted, by reading: the filter and search boxes (Inputs' Person / Type / Search, Quals' filter, Logic's search,
  Admin → Users' search and Filter ticks) — they choose what is shown, not work; Logic's settings and Quals' cells save as
  they are left; Admin's default arrangement saves at each press; Admin → Squadrons' forms have rows.

## Checks

All from `raptor-port/` in `D:/raptor-work/chats/Raptor/heuristic-agnesi-a3e048`.

| Check | Result |
|---|---|
| `npx vitest run src/ui/msq-guard-logout.test.tsx src/ui/msq-guard-rollcall.test.ts` | PASS 82/82 |
| `npx vitest run src/ui/msq-guard- src/ui/logout.test.ts src/tracker/msq-night-memberview.test.tsx src/tracker/retest.test.tsx src/ui/signin-hold.test.tsx src/savefail-signin.test.tsx src/engine/inputs-readers.test.ts src/state/perms-scan.test.ts` (29 files: every guard file — discard, discard-names, closeopen, doors ×4, drops, roll-call, asis and the rest — every Logout file, the two source scans) | 1296 passed, 9 todo, **1 failed — not this change:** `state/perms-scan.test.ts` flags `ui/UsersPanel.tsx` (a role compared in G1-1's count, commit 5ccb29ae7); that file is untouched here |
| `npm run lint:changed` | no new finding of mine; 3 remain, all in G1-1's files (`CreditForm.tsx`, `EventSheet.tsx`, `OpenDatesSheet.tsx`), as G1-2a reported |
| `npm run build` (the type check), under the checks lock, on the build commit | PASS |
| `E2E_PORT=4331 npx playwright test e2e/msq-guard-discard.spec.ts --project=raptor`, under the lock, port 4331 checked free first (its own server built and served this build) | PASS 5/5 — G1-2a's three and G1-3's two: on his iPhone (402 × 874) the ☰ menu's Logout, on a desktop (1536 × 864) the top bar's — the middle of Keep editing and of Discard is each button, the card wholly on screen, 9px from the Logout pressed; Keep editing closes the menu, signed in, the form as typed; Discard signs out. Not seen failing on the old code (it never draws the card, so it cannot pass there) |
| `npm run docsize` | PASS (its size line over, as before this job — HANDOFF and OUTSTANDING) |
| the full unit suite, `node reference/tfin.js`, the whole `npm run test:e2e`, the Tracker smoke | NOT RUN — not asked; GitHub's run is the full check |

## Open items

1. **Waits for his answer** (the brief's Revision 2, "Waits for his answer" 1–5): the Input window's own question at
   Logout and the two-form case; how Logout is reached on a phone with a window open (D2592 — not built, still open:
   the changed Input window still stands over the Tracker's question at Logout, today's fault); the Help page's bug report;
   Discard then Stay (told); a form that survives a page change (told); the undrawn presses.
2. `state/perms-scan.test.ts` red on G1-1's `UsersPanel.tsx` line — not this change; one line for its owner.
3. F9's two roads — for the walk (above).
4. No walk — the FULL check is later.
5. **The readings below are recorded nowhere yet.** The document check refused two code comments that named them in free
   words ("the builder's reading", "until he answers"); they now say "a choice of this build, listed in its report for
   his look", as G1-2a's do. Recording them is the coordinator's: a `READING, OPEN` mark on the ruling's full row (the
   Input window at Logout — D2592 / D3413; Discard then Stay — D3413 138 A), then `READING D<n>` on the comments in
   `ui/logout.ts` and the test file's head.

## Readings — each the builder's or the planner's, none his rule

- **An unchanged Input window is closed with no question before the Tracker's question** — the builder's reading (F3),
  and it is closed only once the card is answered Discard or nothing is asked, so Keep editing changes nothing.
- A changed Input window left as today and out of G1's card — the planner's fold until he answers.
- The ☰ menu's panel as a host for Logout's card — a host, not a behaviour.
- The store's one 'undrawn' tag until his yes — the planner's fold.
- Keep editing at the ☰ menu closes the menu — G1-2's planner's reading, carried.
- Discard at Logout, then the Tracker's Stay: today's road — a reading, told to him.
- "Not saved" up, Logout's card asks all the same — the plan's reading of D2594's doors.
- Which forms a page change loses is G1-1's `form.page` column; a form that survives is never asked about nor closed
  (narrows his 144 A — the plan's reading, told to him).
- A filter or search box is not a form (F7's list) — the builder's reading.
- The app's own page moves named in `APP_MOVE` (which are "not his press") — the builder's reading of F10.

## Coordinator's correction (chat 321, 8 Dec 26, from the G1-4 brief's re-read, its Revision 3 item 8)

Row 21 above is wrong in one point: the Undo's waited road (`state/store.ts stepPage`, its `setPage(p)` after a wait)
does not carry 'G1-4'; it carries 'undrawn' or 'G1-2b', and no test pins it. G1-4 makes it exact:
`setPage(p, { door: 'page', discard: forms ?? [] })` (the G1-4 brief, Revision 3).
