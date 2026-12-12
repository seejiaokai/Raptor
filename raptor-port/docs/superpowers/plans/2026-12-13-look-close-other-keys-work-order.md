# [LOOK-CLOSE-OTHER-KEYS] — Astra's work order, the Model B trial's second build (chat 377, 13 Dec 26)

The order as given to Astra (its §1–§5), made into its full form with the rules pages by `node raptor-port/scripts/astra-rules.mjs --order … --screen --item LOOK-CLOSE-OTHER-KEYS` (the full form kept outside the project, `D:/raptor-work/377/full.md`), then §6–§7 for the chat. Branch `claude/look-close-other-keys-377`.


You build this job in the working folder you were started in, on its branch `claude/look-close-other-keys-377`. Commit
nothing, push nothing, touch no other branch and no `main`; write no `HANDOFF.md` block. The Claude chat running the job
reads your diff, commits and pushes. Your last message says what you changed, what you checked and any read still owed,
ending with the footer of `.claude/rules/raptor-executor.md` (appended below with the rules).

## 1. The job

On Edit Schedule's week (desktop) and on the Scheduler Board, a look at a published day's older version or a saved plan
shows the look banner. The job before this one ([LOOK-CLOSE-KEYS], live 13 Dec 26) made four keyboard presses that close
the look put the keys on that day's plans/versions selector, `[data-planmenu="<day>"]`, on the surface pressed:
`raptor-port/src/ui/interactions.ts` — `keysAfterBanner(surface, di, button?)` and `showPlanSelector(to, surface, di)`,
called after `notify()` in the `data-golive`, `data-draftgo` and `data-restore` branches of the click handler, with
`bannerSurface` worked out before `notify()` from a KEYBOARD press only (`e.detail === 0`). Its reads and walk found four
older ways the keys still fall to the page (nothing focused; the next Tab starts at the page's top) or land under a bar.
The backlog item, whole, is appended below ("The job's backlog item"). Fix all four:

**(1) The OIL list a keyboard load or switch opens.** When "Load onto working copy" (or its armed confirm) or "Switch to
this plan" puts back an input that still needs an OIL answer, the load opens the day's OIL list
(`ui/oilputback.ts oilPutBackWatch` → `setOilList`; the window is `ui/OilDayList.tsx`, drawn in the shared
`ui/FloatWindow.tsx`). The window takes the keys — right, keep it. But `FloatWindow.tsx`'s opening `useLayoutEffect`
records `document.activeElement` as its opener, which is the pressed banner button; the repaint removes it with the look,
so on the window's close (Later, Save, ✕, Escape) `opener.isConnected` is false and the keys fall to the page.
Required: on its close, by any way, the keys go to the day's plans selector on the surface pressed (the board's when
pressed on the board, the week's when pressed on the week) — and are brought into sight as `showPlanSelector` brings it.
The reader who found it suggested a one-shot way back a window takes when its recorded opener is gone, as
`ui/sheetfocus.ts noteOpener` / `locate` do for sheets opened from a menu, set by a keyboard load or switch. You may find
a better shape; keep it small. **`FloatWindow.tsx` is every floating window's** (the Inputs calendar's day, the input
window, the SANS day, holidays, settings, the Leave War's day panel, the OIL list…): every other window must give the
keys back exactly as it does today, a fallback used ONLY when the recorded opener is gone and nothing else took the keys
meanwhile, and never by a mouse or finger press of the banner. Note `keysAfterBanner`'s own early return when the keys
are not on the page (`document.activeElement !== document.body`) — that is what leaves them in the opened window today.

**(2) "That plan is no longer available"** — the `data-draftgo` branch: when the plan was deleted meanwhile it says so and
`notify()`s, and the keys fall to the page. Required: by the keys, the day's plans selector on the surface pressed.

**(3) "That version is no longer available"** — the `data-restore` branch: when `loadVersionToWorkingCopy` refuses, the
same. Required: the same.

**(4) The banner's own landings under the folded CREW tab.** `keysAfterBanner(surface, di, 'restcancel' | 'restore')`
(L1: Load armed by the keys → the keys on Keep editing; Keep editing by the keys → back on Load) calls `to.focus()` and
leaves the scrolling to the browser — which counts a button inside the week's scrolling box as seen even when it sits
under the folded CREW tab (`.ros-collapsed .ros-rail`, fixed at the window's right edge) or the week's ‹ › arrows
(`.week-nav`). Required: on the week, the button the keys land on, and its 2px ring with its 2px offset, clear of those
bars and reachable at its centre — the same covered-or-land treatment `showPlanSelector` gives the selector (the day
brought in by `bringDayIntoView(di, { force: true })`, D2295: 20px in), or a scroll padding on the week (`#eWeek`) if that
does it more simply without changing any other landing; your call, with the tests. The board has no CREW tab.

A mouse or finger press of anything here is left exactly as it is today (a click has `e.detail > 0`; a keyboard press of
a button arrives as a click with `e.detail === 0`).

**What the blind scenario design found in the code (13 Dec 26) — each a case the build must handle or name:**
- **A. The refusals do not close the look.** (2) and (3) return before `setDayPreview(di, null)`. While a day shows a look
  its selector is drawn with class `pv` (`html.ts planSelectorHTML`), and `keysAfterBanner` looks only for
  `[data-planmenu="<day>"]:not(.pv)` — so calling it as it stands may find nothing and the keys still fall. Find out
  whether the look is still drawn after each refusal's redraw (a look at a plan or version that no longer exists), and
  put the keys on the selector that is actually drawn there.
- **B. "Switch to this plan" has three doors into one body (`board.ts switchDraft`), and each can open the OIL list
  (D865):** the banner's button (`interactions.ts`); a plan's row in the plans menu (`board.ts`, `data-plansel`), reached
  by the keys under D1646 — it passes no surface; and Select in the Manage plans window (`DraftsModal.tsx`), which
  closes itself when its switch opened the list. In each, what held the keys is gone by the time the list closes. Make
  the keyboard way back of (1) cover the two others too where it can be done without a new risk, or say why not.
- **C. The OIL list has other doors, all the same window id (`oilday`):** a sign-off box (`oilsign.ts signPick`), the
  bell's holiday line (`topstate.ts openNotice`), a holiday just declared (`leavewar/sync.ts tellHoliday`), an input
  filed for several (`sync.ts askFiledOil`). A way back set by a keyboard load or switch must never be taken by any of
  these.
- **D. A one-shot can go stale:** a keyboard load or switch that puts back nothing needing an answer opens no list. A way
  back set before knowing that must not wait for the next window (an Inputs day, a sign-off's OIL list) and send its keys
  to a plans selector the person never touched — set it only when the list actually opens, or clear it.
- **E. The list may already be open:** one window per id — if the OIL list is up already (from the bell, say) when a
  keyboard load would open it, the window does not mount again and keeps its earlier opener. Say what happens there.
- Also: the list's fifth way out, Close (`odl-close`, drawn when nothing is left to answer); and the list closing with no
  press (its `refused` effect, a page or week reset, an Undo) must not pull the keys from where they are.

**The rule:** the design guide (`raptor-port/docs/design-practices.md` §2, keyboard table, row "A window, sheet or
question"): "when it closes, the keyboard goes back to the button that opened it (or the nearest sensible place if that
is gone)" — the plans selector is what opened the look; and §2: focus is "never hidden under a bar that stays".

## 2. The proof — already written, failing

`raptor-port/e2e/lookbanner.spec.ts`, the block headed `[LOOK-CLOSE-OTHER-KEYS]`: browser tests for (1) on each surface
closed by Escape and by Later (4), (2) by the keys on each surface (2, failing) and by a mouse press (2, passing: left
as it is), (3) on each surface (2), (4) Keep editing and Load landing clear of the CREW tab (2). Run from `raptor-port/`:

    E2E_PORT=<a free port, e.g. 4393> npx playwright test e2e/lookbanner.spec.ts -g "LOOK-CLOSE-OTHER-KEYS"

The chat's red run on `main` (13 Dec 26, commit 48953173e): 9 fail — (1) all four, (2) by the keys on both surfaces,
(3) both, (4) Keep editing; 3 pass — (2) by the mouse on both surfaces (left as it is) and (4) Keep editing → Load (Load
already landed clear in that setup; it stays as a guard). All must pass, and the rest of that file must still
pass (`-g "LOOK-CLOSE-KEYS"` and `-g "L1"` above all), and `e2e/oil-uncancel-load.spec.ts`, `e2e/keys-windows.spec.ts`
and `e2e/look-keys.spec.ts` (the windows' and the look's keyboard tests). Do not change the tests' expectations; if one
is wrong, say so and why, and stop. Add a test only for a case they miss (for example the OIL list closed by Save or by
its ✕, a Switch that opens the OIL list, or another window's way back unchanged), in the same block.

## 3. The rules that apply

The rules loader appends the pages after this order. Rulings this change must keep: D1646 and D1771 (design.md — the
keyboard's ring is the app's cyan focus ring; the plans selector wears it under the keys); D3990 (look only,
[LOOK-CLOSE-KEYS] — the week's selector's cyan ring under the keys, never after a click); D3295, D3297 (look only,
[BANNER-OLD-FINDS] — the banner's buttons' cyan ring under the keys; a keyboard pick keeps the keys, a mouse pick is left
as it is); D818, D862, D865 (oil.md — what the load and the switch say and that they open the day's OIL list — untouched);
D641, D642 (these windows leave the page behind them working); D2293, D2295 (scheduler.md — the folded crew panel; a day
brought to the front rests 20px in). No open reading stands on these rulings (`npm run readings`, 13 Dec 26).
`raptor-port/CLAUDE.md` house style for `src/ui/`: ordinary TS/React, 2-space indent, no semicolons, single quotes;
comments explain WHY, in prose, above the code.

## 4. What must not change

- Nothing a person sees, save where the keys land: no new button, words, mark or layout (a new visible thing would need
  a drawing shown to him first — D1625).
- A mouse or finger press of any banner button, and every other window's way back, behave exactly as today; the L1
  landings and [LOOK-CLOSE-KEYS]'s four landings unchanged except (4)'s bringing into sight.
- What each press does to the schedule — the load, the switch, the refusals' words, the OIL list and its answers, the
  history step — is untouched.
- Only `interactions.ts`, `FloatWindow.tsx`, `sheetfocus.ts` (if a shared helper belongs there), `board.ts` and
  `DraftsModal.tsx` (for B's two other doors, if you take them), the test file and, for
  (4) only if you choose a scroll padding, `src/ui/scheduler/03-week.css` — unless the change cannot be made without
  another; then say which and why. **Another chat's branch (`claude/msq-b1-screens-135`) changes `FloatWindow.tsx` (a
  new `asks` prop and its ✕ / Escape question path, its imports) and `interactions.ts` (its imports at the top and the
  Leave War period button):** keep clear of those parts, so the later merge is easy.
- Do not commit, push, or touch `main`.

## 5. Checks you run before handing back

From `raptor-port/`: `npx tsc -b`; the browser tests in §2 (the whole `e2e/lookbanner.spec.ts`, then
`e2e/oil-uncancel-load.spec.ts e2e/keys-windows.spec.ts e2e/look-keys.spec.ts`); the unit tests of the windows and the
banner: `npx vitest run src/ui/floatwindow src/ui/sheetfocus src/ui/draftsui src/ui/reqonerow-app src/ui/board.test
src/ui/oilkeysback src/ui/winbeside src/ui/toastplace`; `npm run lint:changed`. Report each command and PASS / FAIL /
NOT RUN, and the closing footer of `raptor-executor.md`.

## 6. For the Claude chat running the job (not part of Astra's order)

- **Tier: WALK** — the evidence sheet `raptor-port/docs/handpass/2026-12-13-look-close-other-keys.md` (the eight answers: only question 4, a shared drawer, is YES).
- **Build 1:** Astra, 00:38–00:56 (18 min), 19.9k output tokens; `--against` named one file the order had not listed, `src/ui/OilDayList.tsx`, bringing `.claude/rules/decisions/inputs.md` — into the reader's brief and the next round's order. Astra left `FloatWindow.tsx` unchanged: the way back lives in the OIL list's own close (only its own close actions, never an automatic dismissal) and in `switchDraft`, which now takes the surface pressed.
- **Reads:** a fresh, blind Opus reads every Astra build and every fix round (his D3941, D3991); no security read (sign-in and permissions untouched).

## 7. The combined scenario list

Designed 13 Dec 26 before the build by a fresh, blind Fable (F) and a fresh, blind Opus (O), each blind to the other
(reports whole: `D:/raptor-work/377/scenarios/fable.md`, `opus.md`; brief `brief.md`). Combined by chat 377; where both
named a case it is one line, marked F+O. Every press a real key, the control reached by Tab or Shift+Tab. "Lands" = which
control holds the keys AND which surface it is on, read at once and about 1 s later, its rect against the top bar, the
board's bar, the CREW tab and the ‹ › arrows, and its outline (the app's cyan ring or not). Sources: GUIDE = the design
guide §2 row "A window, sheet or question" and "never hidden under a bar that stays"; MAIN = as on `main` today.

**What the code shows (both, by reading):** the refusals (2) and (3) do not close the look, so the selector drawn then may
be the look's `.pv` one, which `keysAfterBanner` skips (F 0.A); Switch has three doors — the banner, the plans menu's row
by keys, Manage plans' Select — each able to open the OIL list (F+O); the OIL list has four other doors (a sign-off box,
the bell's holiday line, a holiday saved, a filing for several) that must not take the way back (F+O); a one-shot way
back can go stale when no list opens (F+O); the list has a fifth way out, Close (F+O); every real delete closes the look
first (`prunePreviews`), so (2) and (3) are reached only by a stale banner, a fixture (O).

1. **The OIL list after a keyboard Load, each way out (F+O)** — board and week: Later, Escape, ✕ by Enter, a pick then
   Save, Close. EXPECTED (GUIDE): the day's selector on the surface pressed, in sight, the cyan ring (D1646, D1771, D3990),
   the board still open, no plans menu.
2. **The OIL list after a keyboard Switch (F+O)** — the banner's Switch; the plans menu's row picked by keys (O: today the
   page, the menu item removed before the list mounts); Manage plans' Select (F). EXPECTED (GUIDE): the day's selector.
3. **The refusals (F+O)** — "That plan is no longer available" by keys (week, board) and by mouse (MAIN); "That version is
   no longer available" unarmed and after the armed confirm (O); the sibling refusal "already the live …" (O, RECORD).
   RECORD whether the look is still drawn after each (F). EXPECTED: the selector drawn there.
4. **Under the folded CREW tab and the arrows (F+O)** — Keep editing and Load landings with the day's right end under the
   tab; under the left ‹ arrow (a 450-tall window); in the clear band (the week must not move); with the "Not saved" band
   up (`?savefail`, the tab moved down) (O). RECORD a Tab survey along the day's controls under the tab (F+O).
5. **No stale way back (F+O)** — a keyboard Load that opens no list, then another window opened and closed by keys (the
   Inputs gear, the Inputs calendar's day, a sign-off's OIL list): its keys go back to its own opener (MAIN).
6. **Mouse and finger left alone (F+O)** — a mouse Load, the list closed by a mouse Later and by Escape: MAIN. A keyboard
   Load then a mouse ✕: RECORD, no ring after a click (D3990).
7. **The keys went elsewhere meanwhile (F+O)** — list open by keys, Tab out onto a board control, then a mouse ✕: the keys
   stay there; a click into a time box behind, then Escape: the box's Escape, the list stays (MAIN).
8. **The surface or the list changed before the close (F+O)** — the board closed by ✓ Done with the list up (O); the
   board stepped to another day (O); the list already open from the bell or a sign-off when the keyboard Load opens it
   (F E, O S10): RECORD; never a hidden control or the week's copy behind the board.
9. **One press, one thing (O)** — held Enter on Later and on Save: closes once, no plans menu; Escape in the list closes
   only the list, the board stays.
10. **Every other floating window unchanged (F+O)** — Inputs calendar day, Inputs settings, SANS day, SANS settings,
    Calendar → Every weekday, a holiday form, the input window, the Leave War day panel: opened by keys, closed by Escape
    and by ✕: the keys back on the opener, as on MAIN. The OIL list's other doors (a sign-off box by keys): as on MAIN.
11. **Sizes (F+O)** — the board at 1000×700; a real window started at 125%; the phone with a keyboard (the list a foot
    panel): Later and Escape.
12. **[LOOK-CLOSE-KEYS] unchanged (O)** — its e2e block, and one hand pass of each of its four presses.
13. **Second round (F)** — after a landing, the look reopened by keys and loaded again; a third window still gives its
    keys back to its own opener.

Explicit negatives (both): View-only Sched and the next-week peek draw no Load or Switch; the issued version's Load with
nothing changed opens no list ("already at"); the ALL AVAIL and changes windows and the schedule's input window are not
`FloatWindow`'s (they find their opener again already); the CREW tab and the arrows exist only on the desktop week.
