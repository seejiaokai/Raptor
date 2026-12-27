# G1-2a report — "Discard what you typed?" at the top bar's squadron menu (chat 321, 8 Dec 26)

Builder: a fresh Opus. Branch `claude/msq-s1-guard-6ae5e1`, from 37a34bb05; commits 764d92ec3 (the build) and ee242be43 (the fault the browser probe found). Not pushed. Brief: `raptor-port/docs/superpowers/briefs/2026-12-08-msq-guard-g1-2-brief.md` (Revision 2 followed), its Fable check F1–F12.

## What it does now, in plain words

With two or more boxes typed in a form (or one change in the Input window, or a holiday sheet read in), picking another squadron from the top bar's squadron menu no longer drops the typing silently. A card hangs from the row he pressed, inside the menu, which stays open under it: "Discard what you typed?", the form's name on the second line, **Discard** (left, the danger button) and **Keep editing** (right, filled, holding the keys).
- **Keep editing:** nothing moves, nothing is closed or said; the menu closes; the caret goes back to the box he typed in last; a form scrolled out of view is scrolled back just under everything pinned at the top.
- **Discard:** the pick goes on exactly as today — the form closes, its typing dropped, the other squadron comes into view.
- One box only: no card, closed quietly, as today. Two forms at risk: one card naming both ("Holiday sheet · Add a person").
- Only the top bar's menu asks. Every other press of the pick or the switch, the bell, the page door, the OIL list's card and the Undo behave exactly as before (they carry a named mark — below).

## How it is built (for the reviewers)

- **Step 3a** (`state/doorwait.ts discardFirst`): after steps 1–3 (not a change; "Not saved" → the Retry note; a save going → the one wait), before 3b/4 (the Tracker). Asked through a seam (`state/guard.ts askDiscardAt` / `setDiscardAsk`), installed by `ui/guard.ts` as the guard's refusal is: it counts the forms at risk (`formsAtRisk(skip)`, minus any the press already answered), names each (`ui/discard-names.ts`), reads the control pressed (`ui/lastpress.ts`) and calls the helper.
- **The helper** (`ui/discard.ts askDiscard({ forms, at })` → promise, true for Discard), F12's shape: counts nothing, closes nothing, knows no door. One card at a time (a second call answers the first Keep editing). Re-read on every store change: the signed-in person changed, the squadron in view moved, or none of its forms still open → Keep editing, dropped. In `ui/pops.ts`'s reset list, so a sign-in / sign-out closes it.
- **The card** (`ui/DiscardCard.tsx`, mounted once in `ui/App.tsx`): `AskCard` with the new `look="panel"` (look A, `.ac-panel` — this card only, F7; two looks stand until [QCARD-REDESIGN]). Hung from the control pressed; pressed inside the squadron menu it is portalled into `.sqm-wrap`, z-index 491 above the menu's 490 (F1). Escape: the newest entry of the app's Escape list (`escCloses`), so no menu's Escape is reached first. Tab / Shift+Tab cycle the two buttons. Keep editing holds the keys (Enter keeps).
- **Keep editing** (F2, F6): the caret goes to the box last typed or picked in (`ui/lastcaret.ts`, one capture listener on `input`/`change`/`focusout`, the shape of `lastpress.ts`) when it is inside a named form; else the first box of the first named form. The form is scrolled into view only when the box is out of view — just under everything pinned (found at the top of the screen by `elementsFromPoint`, the menu and card left out — round two's 06A), by scrolling only (Revision 2 point 3). All in the press's own handler, `focus({ preventScroll: true })` after an instant scroll — no timer, no smooth scroll (iPhone keyboard).
- **The carried answer**: `GuardOpts.discard` (row ids). Discard → the pick runs its whole order again carrying it (step 5); 3a asks again only for a form it does not name (R2-1); `afterAsk` (after the Tracker's question) runs 3a too. Never a module flag.
- **The bar's menu** (`ui/SquadronMenu.tsx`): the press no longer closes the list or moves the keys before the answer. Answered: the list closes; the keys go back to the button only after Discard (after Keep editing they are in his box); a newer card (a second row pressed by the keys) keeps the list open for itself.
- **The choke point** (F4, F19, R2-4): `state/guard.ts closeOpen(skip, pass)` tells the test set-ups' checker as the closing starts (`EntryChecker.closing`, new third check in `testing/entry-checker.ts`); the checker fails a test where a form whose count asks is open and the press carries neither Discard for it nor a named mark. No test-only branch in app code; in the app the checker is not installed. **How a press that skips 3a is caught:** every road to `closeOpen` either carries the answer (the bar's pick, after the card) or a mark naming the step that will give it a card — `'undrawn'` (the pick's other presses — the ☰ menu's row and "Edit on 142 →" — `state/pick.ts pickPress`; the switch's three presses — `state/store.ts closeThenSwitch`), `'G1-2b'` (the bell — `state/belltap.ts`; the page door — `state/store.ts landThrough`), `'G1-4'` (Undo row 21 — `state/undo-wire.ts`; the Undo's page landing — `state/store.ts stepPage` puts the mark in the kept `STEP`). A new road with neither throws in every test that has a counted form open at that press. Its limit: a road reached only with no counted form open in any test goes unseen (as the entry checker's own limit).
- `state/doorwait.ts closeThenEnter` now takes the press's opts (was `skip`), so the answer travels into the closing; `state/guard.ts warSheetKeyOf` finds a Leave War sheet's own panel for its name.

## The forms' second-line names — NEW WORDS, for a fresh Fable's review (D2441)

One table in the code: `raptor-port/src/ui/discard-names.ts` (`DISCARD_NAMES`). Drafted from W3's table (`…/briefs/2026-12-05-msq-guard-g1-0-fable-read.md`). **Read from the code** (each window's own title, each sheet's own label, each row's heading) — **not read off the running app** except "Add a person" (seen in the jsdom tests and the browser test's card).

| Form (guard row) | Line drafted | Where the words come from |
|---|---|---|
| Add a person (`addperson`) | Add a person | the form's heading |
| A man's row on Admin → Users (`userrow`) | Users: Bandit | W3; the callsign from the record the row edits |
| An archived man's row (`archrow`) | Users: Bandit | the same |
| Give access (`giveaccess`) | Give access: Newface | W3; the request's callsign |
| + New squadron (`newsqn`) | New squadron | W3 (no "+") |
| A squadron's place row (`sqnmove`) | Place of 149 | **new — W3 had no line for it** |
| A place's row (`placeedit`) | Place: Home base | W3 |
| The Input window (`inputedit`, `inputdlg`) | its own title: "New input · Wed 15 Jul" or "Ranger · Wed 15 Jul"; "New input" if none read | the window's title |
| Inputs calendar settings (`inputsset`) | Inputs calendar settings | window title (W3: "the heading that window shows") |
| SANS calendar settings (`sansset`) | SANS calendar settings | window title — **W3/W2 proposed "SANS settings"**; the title on screen kept, for Fable to choose |
| Every Monday (`everywd`) | its title, "Every Monday" | window title |
| A holiday (`holiday`) | "Add a holiday" / "Change a holiday" | window title |
| A holiday sheet read in (`holimport`) | Holiday sheet | **new — the preview shows only the file's name; the button reads "Import sheet"** |
| Quals' new qualification (`qualsnew`) | Add qualification | the box's label (its count is always 1, so it never asks today) |
| A Leave War sheet (`lwsheet`) | its own label, e.g. "New leave war", "Events" (presets) | the sheet's own label; "Leave War window" if none |
| A Tracker window (`trk`) | its heading less the dash, "ST-02 details" | W3; read from the window's `h2`; "Tracker window" if none — **unverified** (the Tracker's windows have a dark surround that a pointer press on the bar closes first, so it is rarely reachable at this door) |

## The undrawn presses — what each will need (built later, one call each)

The helper and the card are built for them; nothing of theirs changed tonight except the mark each carries.
1. **The ☰ menu's squadron row** (`ui/Drawer.tsx pick`): drop `'undrawn'` for `from: 'drawer'` in `state/pick.ts pickPress`; do not close the drawer or move the keys before the answer (`pickWillAsk` stays the Tracker's alone); add `.drawer-sqn` to `DiscardCard`'s `MENU_HOSTS` and lift a card there above the ☰ menu's layer (440); after the answer the same `discardStanding().done` pattern as the bar (Keep editing closes the ☰ menu — the planner's reading; Discard leaves it open, D2384). Undrawn for him.
2. **"Edit on 142 →"** (`ui/UsersPanel.tsx editOnPress`, a pick with no `from`): give the press its own `from` (or pass no mark) so `pickPress` lets it ask; the card hangs from the link (`lastPressed()` already finds it; drawn in Admin's page — no menu host). The open row it is pressed in is the form at risk. Undrawn.
3. **The switch's three presses** — the name badge (`ui/Shell.tsx`), the ☰ menu's switch line (`ui/Drawer.tsx` l.145 — today it closes the drawer BEFORE the door: must not), the Input window's chip (`ui/InputWindow.tsx`, `skip` its own window): add `discardFirst` to `state/store.ts switchFrom` and `afterSwitchAsk` as in the pick, and drop the `'undrawn'` mark in `closeThenSwitch`. Undrawn.
4. G1-2b (not tonight): the bell's four taps (carry the answer through each `again` — F3), the page door (`ownFirst`, before `view.setPage`, never in `landOwn` — F4), the OIL list's card; each then drops its `'G1-2b'` mark.

## A fault the browser probe found, fixed red-first (second commit)

The browser test could not run against this build (below), so I drove my own served build by a script instead. That drive showed the card working, and a jsdom probe of the same moment found one fault of mine: **when a save is still going at the press, the bar's list closes at once (as it always has), the pick waits, and the card raised once the save lands had no control to hang from — the row was gone with the list — so it stood alone at the top of the window.** Fixed: the card's ask now takes the pressed control, or, if that row is gone with its menu, the menu's own button (`ui/lastpress.ts lastPressedOrOpener` — the button whose `aria-controls` names the menu the row sat in). The card then hangs from the bar's "142 ▾" button, inside the menu's wrapper. Nothing else about the pick changed. (A first try kept the list open during the wait; it broke an existing doors test — a second press of the bar's button closed the list instead of opening it — so it was undone.)
- Test: "a save going at the press, then landing: … the card then hangs from the list's own button" — seen failing first (`scratchpad/red4.txt`: the card's control was empty), then passing.
- Left as it is: after Discard on that late card, the keys are not put back on the bar's button (the list's own tidying ran at the press). Small; named for the walk.

## Failing first — each new test seen failing on the old code

- **`src/ui/msq-guard-discard.test.tsx`** (new, now 24 tests): run against the code before the seam and the card (the seam patch held out, saved as `scratchpad/g1-2a-guard-seam.patch`): **15 failed, 6 passed** of the 21 it had then — saved whole in `scratchpad/red-discard-jsdom.txt`. The 15 are every test that expects the card, its words, its keys, its order with "Not saved" / the save wait / the Tracker, the second door replacing it, and the choke point throwing. The 6 that passed on the old code are the quiet cases, pins on purpose: one box → no card; two forms of one box each → no card; a sign-out while it stands; a named mark lets the closing through; the ☰ menu's row asks nothing; "Edit on 142 →" asks nothing.
- The two tests added after that run (the event under its presets — F8; the box that saves as it is left — F9) were seen failing with the seam switched off (`setDiscardAsk` not installed): **2 failed** — `scratchpad/red2.txt`.
- The late-card test above: seen failing before the fix — `scratchpad/red4.txt`.
- The "Not saved" test was rewritten after the red run (its first premise was wrong: a refused save left the status at "unsaved", so the pick waited). As rewritten — a save going, no card while it waits, then "Not saved" → the Retry note and no card — it **passes on the old code too**: a pin that 3a never jumps ahead of steps 2–3, not a red-first test.
- **Re-pointed tests (existing files the new choke point made fail, fixed to carry the answer, never weakened):** `src/test-support/msq-guard-closeopen-kit.ts` (its closings now carry Discard for the forms at risk — 4 failures → green), `src/ui/msq-guard-doors.test.tsx` (the bar's pick now meets the card when a form is at risk and presses Discard — 2 → green), `src/ui/msq-guard-drops.test.tsx` (`topPickDiscard`: the bar's pick, then Discard when the card stands — 4 → green), `src/ui/msq-guard-rollcall.test.ts` (the card's census entry; the door-caller line). Each failure is what the change is for: a closing with typed forms and no answer is now refused in tests.
- **`e2e/msq-guard-discard.spec.ts`** (new, F1's browser proof): NOT seen failing on the old code — it never ran against this build (next section). On the old code it cannot pass: it waits for the card, which the old code never draws.

## The browser test — NOT RUN under the lock

- Under the lock (8 Dec, about 05:45): `npm run build` **PASSED** (the type check, on the first commit). The browser file then ran, but against **another preview already on port 4297** (this chat's drawing helper's, per the coordinator): Playwright reuses a server already on its port when not on GitHub, so it tested that bundle, which has no card — all 3 tests timed out waiting for it. That run is not evidence either way. The lock was released at once; the talon chat holds it now for its long run, so it was not run again.
- **Instead (evidence, not the gate):** my own build of the first commit, served by me on 4297, driven by a script (`scratchpad/dbg-discard.cjs`, Saber at 1536 × 864: Admin → Users, "+ Add a person", Bandit / BK typed, the bar's menu, the 149 row): five runs, two of them with the page slowed 4× and 6× — every time the card stood, still 142, the form open as typed, the card inside the menu's wrapper (`.sqm-wrap`, 300 × 112 at 25,183). A run with the app's own code patched in flight to log step 3a showed the ask counting "addperson" and the pick carrying `from: 'bar'`. Not run this way at 402 × 874, and the Keep editing / middle-of-the-button checks were not driven — those are the browser file's.
- **To run it** (from `raptor-port/`, under the checks lock; port 4331 was free at hand-back — check it again first, a busy port is reused silently):
  `node scripts/gatelock.mjs exec "claude/msq-s1-guard-6ae5e1 chat 321 G1-2a browser file" -- bash -c "E2E_PORT=4331 npx playwright test e2e/msq-guard-discard.spec.ts --project=raptor --reporter=list"`
  (its own server step builds first, so this is also the type check of the second commit). Or my script, which checks the port before and after the build: `bash C:/Users/User/AppData/Local/Temp/claude/s/029082674861/scratchpad/g1-2a-locked.sh` through the same `gatelock.mjs exec`.

## Checks

All from `raptor-port/` in `D:/raptor-work/chats/Raptor/heuristic-agnesi-a3e048`, one file at a time, never the full suite.

| Check | Result |
|---|---|
| `npx vitest run src/ui/msq-guard-discard.test.tsx` | PASS 24/24 (after the second commit) |
| `npx vitest run src/ui/msq-guard-closeopen.test.tsx` | PASS 65/65 (after the second commit) |
| `npx vitest run src/ui/msq-guard-doors.test.tsx` | PASS 125 + 1 todo (after the second commit) |
| `npx vitest run src/ui/msq-guard-drops.test.tsx` | PASS 89 + 2 todo (after the second commit) |
| `npx vitest run src/ui/msq-guard-rollcall.test.ts` | **FAIL 51/53** — the 2 failing are NOT this change: `leavewar/ui/sheetcount.ts` has a comment line holding `<Sheet count=…`, which the roll-call reads as a frame no census entry maps. That file was G1-1's (3d28c2547); reported, not fixed. |
| The other files touching the bar's menu, the save wait or the pressed control (`scratchpad/files-menu2.txt`), after the second commit | PASS — msq-guard-asis 29 + 4 todo, msq-guard-g 33, msq-guard-input-sqn 70 + 1 todo, msq-guard-note 41, msq-sqn-menu 13, msq-sqnlist-escape-over-input 4, msq-s2-u6c-n2-delayed 1, tracker/msq-trk-ask-keys 3 |
| About 98 door, guard, pick, switch, bell, Undo and closing files, on the first commit (logs `scratchpad/logs/`, summaries `sum_aa/ab/ac.txt`) | PASS, except one timer test, `msq-s2-u6c-cards` "round 2: 149 picked mid-glide…", which failed once under load and passed 39/39 alone — a timing flake |
| `npm run docsize` | PASS (its size line OVER by 1535: HANDOFF and OUTSTANDING, the deferred D29 one, there before this job) |
| `npm run lint:changed` (the code check) | 1 finding of mine on the first commit (a list search in a loop in `ui/guard.ts`) fixed with a Set; 1 more on the second run (`DiscardCard.tsx`: Keep editing holds the keys by autofocus) kept with its reason in a disable comment, as the app's other autofocus lines are; 3 remain, all in G1-1's files — not mine, not touched |
| `npm run build` (the type check), under the checks lock | PASS on the first commit (764d92ec3). **NOT RUN on the second commit** (the lock held by the talon chat); the browser file's run above builds first and covers it |
| `npx playwright test e2e/msq-guard-discard.spec.ts --project=raptor`, under the lock | **NOT RUN** against this build — see above |
| `node reference/tfin.js`, the full unit suite, the whole `npm run test:e2e`, the Tracker smoke | NOT RUN — not asked; GitHub's run on the pull request is the full check |

## Open items

1. **The browser file** — to be run under the lock with the command above (the coordinator's, once the lock is free). Until then F1's "the middle of Keep editing is that button" at 402 × 874 and a desktop is not proved in a browser.
2. **The forms' names are new words** (the table above) — for a fresh Fable to review and adjust before they reach him (D2441). Two need its choice: "SANS calendar settings" (the window's title) against W3's "SANS settings"; "Holiday sheet" and "Place of 149" are new — W3 had none. The Tracker's names are unverified on the running app.
3. **The roll-call's 2 failures** (`leavewar/ui/sheetcount.ts`'s comment) — G1-1's, there before this job; one line (reword the comment or map it in the census).
4. **The code check's 3 findings in G1-1's files** (`CreditForm.tsx`, `EventSheet.tsx`, `OpenDatesSheet.tsx`, from 3d28c2547) — the same.
5. **F9's other half — a box that refuses as it is left** — reasoned, not tested: those boxes sit in the Plans window and the Leave War's sheets, whose dark surround takes a pointer press before the bar's menu can be reached, and the keys leave the box before they reach the bar; so at this door it cannot arise today. Test it when a door inside those surfaces asks (the Input window's chip, G1-2b).
6. **The late card's keys after Discard** (the fix above) — not put back on the bar's button; for the walk.
7. **Undrawn presses** (the section above) — each waits for its drawing; one call each.
8. **The walk** — not part of this build step; the bug check's walk of G1 is the coordinator's (the scenarios brief, 37a34bb05). The roll-call of where the card is drawn: one place (the bar's menu), plus the late card under the bar's button.

## Readings — each named, none settled by me

- **Keep editing closes the bar's menu** — the planner's reading, drawn in round two (05/06A), not his word.
- **Keep editing's caret when the last box typed is not inside a named form: the first box of the first named form** — my reading of Revision 2 point 4 ("the first changed box"): the app knows how many boxes changed, not which; built as the first box.
- **This question first, then the Tracker's** (Q-I) — the told reading; built so.
- **The late card hangs from the bar's button** — my reading of D1626 ("hangs from the control pressed") when the row pressed is gone: the nearest control of that press still on screen.
- **The card above the menu, z-index 491** — a technical choice so the card is never under the menu it hangs in.
- **The names** — Open item 2.
- **`row.sel` read in the app** — only to find the box for the caret and the scroll, never to decide whether to ask (the count decides).

```
Status: INCOMPLETE — built, unit-tested and committed; the browser file (F1's proof) and the second commit's type check are NOT RUN under the lock (the coordinator runs them); then READY FOR INDEPENDENT REVIEW
Changes: state/guard.ts, state/doorwait.ts, state/pick.ts, state/store.ts, state/belltap.ts, state/undo-wire.ts (the seam, step 3a, the carried answer, the marks on every other road); ui/discard.ts, ui/DiscardCard.tsx, ui/discard-names.ts, ui/lastcaret.ts (new: the helper, the card, the names, the caret); ui/guard.ts (installs the ask), ui/lastpress.ts (the menu's button when the row is gone — second commit), ui/AskCard.tsx + scheduler/27-ask-card.css (look A for this card), ui/SquadronMenu.tsx (the bar's pick waits for the answer), ui/App.tsx (mounts the card); testing/entry-checker.ts (the choke point's check); tests: ui/msq-guard-discard.test.tsx (new, 24), e2e/msq-guard-discard.spec.ts (new), playwright.config.ts (the new file in the raptor project), four re-pointed (closing kit, doors, drops, roll-call); docs/file-map.md.
Checks: the table above.
Open items: the list above.
Readings: the list above — none settled by me.
```

