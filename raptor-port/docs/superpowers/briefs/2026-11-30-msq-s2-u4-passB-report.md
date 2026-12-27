# U4 Pass B: the page

**Model:** Opus 5.5. **Worktree:** D:/wt/a225-u4, branch `claude/msq-s2-u4-225`, on top of `09547812c`. Nothing committed, staged or pushed. No lock, no full suite, no build, no browser test.

## Status
Done. Admin → Users is now drawn from the model's ordered list of groups.
- While a search is typed, a group with no match is not drawn, and when nothing matches "Nobody matches." stands alone. This holds with requests waiting, with an archived man, with a Filter tick and with the Add form open (D3092–D3095).
- The page has its two rules, and Waiting has its own heading id.
- The Archived fold keeps his choice across his searches.
- Folding the Archived fold over an open archived row during a search says nothing and keeps the row's work.
- The page uses no words that were not there before.

## Changes, file by file
- **`raptor-port/src/ui/usersfilter-model.ts`**: one export, `withPage(view, query, page)`.
  - The page works out where the open row stands from the rows before it knows which fold that keeps open. So it asks for the view once and lays its own state (requests waiting, folds, open row's place) over it with this function.
  - It uses the same rule as before, with no second walk of the people and no second search match.
  - A model test proves it gives exactly what `usersView` gives with the same input: 24 cases.
- **`raptor-port/src/ui/UsersPanel.tsx`**:
  - **State.** `archOpen` is gone. The Archived fold's two layers (his choice with no search, his press during the current search) live in the folds state under `ARCHIVED`; `Folds` is now the model's `FoldChoices`.
    - Typing in the search no longer wipes his no-search choice; it lets go only of his presses during the old search. This fixes A5.
    - The Archived fold's button press is `pressArch`: during a search it holds until the search changes; with no search it is his tap.
  - **One open rule.** The page's own fold rule is deleted. Every fold, the Archived one included, reads `open` from the model.
    - The view is `withPage(usersView(unit, today, q, filt), q, { waiting: waitingHere().length, folds, held: heldPlace })`. The held place is the open row's group with no search and no tick, as before.
    - `archOpenNow` is now the Archived group's `open`.
    - `stillListed` reads the same rule through the new helper `archOpenIn`, from the folds as they stood. The old second copy of the formula is gone.
  - **The open-row checks.** `PageAt` loses `arch`; its `fold` now carries the Archived layers too, so `hisOwnAsBefore` compares them. `ListAt.arch` becomes the folds as they stood. `toggle` and the judge record the folds there.
  - **Landings (`landWrites`).** They write the Archived fold's no-search choice and let go of its search-time press. **One point to note:**
    - A landing on an archived man opens the fold, so clearing a later search keeps it open (R9).
    - A landing for any other man shuts it, **exactly as before U4**. rejudge4 §22 ("…a bell line for a man on the roster lands and shuts the fold…") pins that, and turned red when I first kept his choice through landings. I kept the old behaviour; only his own searches keep his choice across them.
  - **The page's drawing, from the model's list:**
    - Waiting (heading now `#accWaitHead`; no new class, since `msq-guard-g` G3 pins the Add form's heading to its exact class) is drawn only where it shows.
    - Rule A where `rules.a`.
    - The page-level `#accNoMatch` "Nobody matches." where `nobody`.
    - People's heading and Showing line only where People shows.
    - People's own in-list "Nobody matches." under its column heads only where People shows with no rows, which is only possible with no search typed. Never two.
    - The Archived fold where it shows, its list where open.
    - **Rule B (new markup, an `hr.adm-sep` as drawn in j6) where `rules.b`.**
    - Only the squadron folds that show.
    - The Add form and its own rule are untouched. "People" is still a plain heading.
    - When People is hidden, `data-testid="acc-groups"` stays as an empty container that draws nothing. No other hook a test reads was renamed or removed.
  - Comments are updated to the narrowed decision 3 and to R3a. No new complexity-rule exception was added.
- **`raptor-port/src/ui/postout.css`**: one rule, `#page-admin .od-top + #accWaitHead { margin-top: 18px }`.
  - It applies to the Waiting heading only, and only where it follows the top row directly.
  - It meets the top row's own 12px, so it adds 6px.
  - With the Add form open, the form's own rule stands above Waiting, unchanged.
  - `.od-top` and the admin stylesheet `15-admin-help.css` were not touched.
- **Tests:** a new file, `src/ui/msq-s2-page.test.tsx`; re-points in `msq-s2-u3-page.test.tsx` and `onedoor-users.test.tsx`; one model test added to `msq-s2-u4-model.test.ts`.

## Red first: the record
I put Pass A's page (the page and its stylesheet at 09547812c) back in place, ran the new and re-pointed page tests against it, then restored the new files (checked byte-identical).
- **Result on Pass A's page:** `25 failed | 57 passed | 1 skipped`. The 25 are every new non-pin test and every re-point.
  - All failures were behaviour assertions; no setup step failed. The l.311 re-point failed on its U4 premise, as intended (People and 150 still drawn).
- The new model test, `withPage`, failed first on Pass A's model ("withPage is not a function").
- **New page tests that failed first (`msq-s2-page.test.tsx`):**
  - V31: Kestrel; Hunter; Saber on 142.
  - The two rules: Hunter / Ranger / Osprey / "zzqq"; requests waiting with Ranger.
  - V35: Ranger; "▾ 142" pressed during the search, then cleared; "zzqq" alone; the one-matcher check with Ranger's sign-in renamed; "ad2" with and without Pilots; Saber on 150.
  - D3092; nobody waiting while searching; D3093; D3094 (a); D3095.
  - R3a: the Archived fold opened by hand survives a search.
  - R7: Hunter's short row hidden with 142 by "zzqq"; Osprey's whole row hidden with People.
- **Pins (passed on Pass A's page as well, named "pin:"):**
  - "People" does not fold.
  - D3094 (b): Personnel ticked with no search, as today.
  - R3a: closed, a matching search opens it, cleared closes it again.
  - The coordinator's test: his open archived row folded away by his press on "▾ Archived" during a matching search is held, still counted, with no note, and its typing is still there when reopened.
    - This passed on Pass A's page too: the old Archived state was already compared as his own act.
    - It now guards the new two-layer state.
- **Skipped, with its reason:** "after KR has landed only…" (KR has not landed).
- **Re-points (each with a comment citing U4 / D2647 / D2652 N13 and his D3092–D3095), all failed first:**
  - u3-page l.177 (V13): 150 hidden while searching; cleared, still open.
  - u3-page l.198: "ad2" hides 142; "Nobody matches.".
  - The "decision 3" describe renamed: "decision 3, as narrowed at U4 — the group holding his open row is never folded by the search; hidden by a search with no match in it, it comes back open".
  - u3-page l.300 (was l.296): "Osprey" hides 142, the row held.
  - u3-page l.315 (was l.311): **new scenario.** "Saber", another 142 man, keeps 142 drawn and open on Saber alone; People and 150 are hidden; the fold press still cancels the hidden row.
  - u3-page l.332 (was l.328): 142 hidden while searching; folded when cleared. The "pin:" prefix was dropped, since it now fails first.
  - `onedoor-users` "outlaw": People hidden, no "Nobody matches.", Casper in the Archived fold. Its comment says his answers reversed the brief's "unchanged (F2)".

## Checks: what each printed
- **The new and re-pointed tests on the new page** (`msq-s2-page`, `msq-s2-u3-page`, `onedoor-users`, `msq-s2-u4-model`): all green. The new page file alone: `Tests 23 passed | 1 skipped (24)`.
- **Every unit test file that imports `UsersPanel`, `usersfilter-model` or `userslist-model`** (30 files, found by grep, one call): `Test Files 30 passed (30)`, `Tests 737 passed | 1 skipped (738)`.
  - The first run had one failure, rejudge4 §22's premise, fixed as described under Landings.
- **The App-level and guard files the brief's §8 names** (`onedoor-users`, `postout-landing`, `accounts-ui`, `admin`, `msq-bell-tap`, `msq-sqn-menu`, `edit-rights-readers`, `roster-readers`, and every `msq-guard-*` file, read only and not edited):
  - The first run gave `Test Files 1 failed | 22 passed (23)`, `Tests 1 failed | 972 passed | 7 todo (980)`.
  - The one failure: `msq-guard-g` G3 "pressed: the form under the top row…" pins that the Add form's heading has **exactly** the Waiting heading's class ("expected 'adm-sub' to be 'adm-sub od-waithead'").
  - That file belongs to another section, so I did not edit it. Instead I **dropped the new class from the Waiting heading**: it keeps only the id `#accWaitHead`, and the stylesheet rule reads `#page-admin .od-top + #accWaitHead`.
  - Re-run of `msq-guard-g`, `msq-s2-page`, `msq-s2-asis` and `msq-s2-u3-page` after the change: `Test Files 4 passed (4)`, `Tests 117 passed | 1 skipped (118)`.
  - The other 22 files of the batch were green on the first run. The change touched only the heading's class, so I did not re-run them.
- **`npx tsc -b`** (from raptor-port/): exit 0, nothing printed, both before and after the heading change.
- **`npm run lint:changed -- --base HEAD --include-untracked`:** "Code check: no new finding (7 changed files read against HEAD)."

## What the host's drawing check and walk should look at
1. **Rule B** (new markup) against `j6-d-A-149-crop`, `j6-p-149-crop`, `j6-d-A-142-crop`, `j6-p-142-crop` and `j6-d-A-fold-crop`.
   - It is an `hr.adm-sep` (margins 18 above, 14 below), followed by the first fold's own 12px top margin.
   - I left the gap below the rule untouched, so measure it against the drawing. If it is too wide, the fix is one stylesheet rule on the first fold after the rule.
   - U3's drawings (`s2-21-*-master-foot`, `u6-*-folded`) show the page's foot without this rule. Name the difference at his look.
2. **The Waiting gap** (`s2-10-{d,p}-waiting`): 6px added above the Waiting heading when it stands straight under the top row. Check the Add form's place (the core's K2a drawing), which this must not move.
3. **The collapsed page while searching:**
   - `s2-07-{d,p}-nobody`: "Nobody matches." alone under the top row.
   - `s2-06-{d,p}-search`: a fold alone under the top row, with no rule.
   - `q1-rec-{d,p}-{nobody,osprey}`: requests, rule A, then the line or People.
   - `q2-recA-{d,p}-{osprey,merlin,nobody}`: the Archived fold alone under the top row, open on Merlin.
   - `q3-rec-{d,p}-a`: Pilots ticked; "Filter · 1" lit; 142 alone.
   - `q4-rec-{d,p}-{nobody,osprey}`: the form, its own rule, then the line or People.
4. **Walk scenarios** (U4's share of the batch's FULL check):
   - every case in item 3;
   - the Archived fold's choice across a search: opened, searched, cleared;
   - a row hidden with its group (Hunter's short row under 142 hidden by "zzqq"): no note, counted, back on clearing;
   - the one-matcher check with a renamed sign-in, which shows nothing on 149's page;
   - a bell landing with a search typed: the Archived fold opens for an archived man and shuts for any other man, as before;
   - the plain-user round on desktop and phone.

## Doubts and things to name
- **The Waiting heading has an id only, no class.** You said "an id (and class)", but a class breaks a pinned test in `msq-guard-g`, a file another section owns. I chose the id so that file stays untouched. If you want a class too, S1 must agree to re-point that line.
- **Landings shut the Archived fold for a non-archived man**, as before (rejudge4 §22). I kept today's behaviour rather than let a landing keep his choice. If you want landings to keep it too, that is a one-line change, and that pin's premise would be re-pointed with it.
- **The gap under rule B** is not tuned (item 1 above).
- **The ring landing with a search typed (brief §7, R9)** got no new test. The existing landing tests in `postout-landing`, rejudge4 §22 and rejudge5 §31 still pass.
- `UsersPanel` remains past React Doctor's complexity limit under its existing exceptions; no fourth exception was added, and the code check printed no new finding.

## Rulings
None this pass.
