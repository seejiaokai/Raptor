Model: Fable 5.2 (claude-fable-5-2). Worked only in `D:/wt/a223-u3`. Nothing committed, pushed, built or locked; no full suite; no record file touched.

## Result
A–E all fixed, each red first. 35 test files run one at a time after the fixes, all green (list at the end). **Type-check not run** (no build allowed, and `tsc --noEmit` is hollow here) — the host's build is the first type-check of these changes.

One thing for the host to rule on before the look: **fault C's second proof conflicts with U3's own R4** (see C).

## A (HIGH) — a Plan holder's row opened under his home's heading got past both guards
- **Cause, as found:** as the readers said. `listedNow` and `stillListed` in `src/ui/UsersPanel.tsx` compared only the open row's place; under a heading the place is the same before and after his Plan goes.
- **Chosen between the two fixes:** Opus's shape (the fact held with the page record), because Fable's alone leaves case (a) open. `listedNow` is symmetric as Fable wrote it, so the safe side holds.
- **Changed (`UsersPanel.tsx`):**
  - `PageAt` and `ListAt` gain `people` (was the man on People on the screen shown); new helper `onPeople`.
  - `stillListed`: a put-away row whose man was on People and no longer is → not still listed (closes silently).
  - `listedNow`: the open row's press is refused unless he is on People now exactly as the drawn screen showed (new `rowOnPeople`) — a Plan taken or given unseen.
  - `useOpenWorkJudged`, `toggle` and the judge's call carry `people`.
- **Tests:** `zz-fable-1` (1 of 3 failed), `zz-opus-1` (1 of 2), `zz-opus-2` (1 of 2) seen failing, then all passing. Lasting: a new describe in `src/ui/msq-s2-rejudge10.test.tsx`, "§60, at U3 — …", 5 tests: Save under "▾ 142" refused; control on People; a man GIVEN Plan unseen refused; put-away under "▾ 150" brought back closed; its People control. Run on the code as built: the 3 non-control tests failed (wrote View / reopened with View), the 2 controls passed. Now 26/26.
- **Note on the "given Plan" test:** the readers' example (Ranger given Plan) cannot be set up — the door refuses Plan for a member ("Plan is for admins only."). I used Hunter with his Plan ended first, then given back unseen. As built that Save lowered the new Plan to View with no note.

## B — no role words on a desktop short row; uneven gap
- **Cause:** `.od-rw` is drawn in two places only, both in `UsersPanel.tsx`: the whole row's line (`PersonSub`) and the short row's (`ShortSub`). It is hidden on a desktop because a whole row wears the role badge in its right-hand column; a short row has no such column, so its role vanished. **Posting in/out's rows do not use `.od-rw`** — nothing else on `#page-admin` draws it. The gap: the line is a flex row with an 8px gap, and a piece's leading space is dropped at the head of a flex item.
- **Changed:** `ShortSub` gets class `od-ssub`; `src/ui/postout.css` gets four rules scoped to it: role word shown at every width; no gap between pieces, each piece keeping its own space; the "you" tag keeps its 8px. Whole rows untouched.
- **Checked by eye:** a still picture from the two real style sheets (no build): "Pilot · CAT IP · admin · also plans 149", every dot evenly spaced; `D:/wt/a223-u3/raptor-port/.tmp/fix1-ssub.png`. Not seen in the running app.
- **Test:** `msq-s2-u3-page.test.tsx` "fix round 1, B" — the two style sheets loaded into the test page, computed style read. Failed as built, passes now.

## C (P2) — a search hiding the open row's man folded his group
- **Cause:** as Astra said — the open row's place was worked out from the searched list, so it was null once the search hid him.
- **Changed (`UsersPanel.tsx`, panel body):** new `heldPlace` — the row's place with no search and no tick, used only when the searched list does not hold him. `isOpen` keeps that group open; `pressFold` closes the row as Cancel when that heading is pressed, seen or not. The hidden man is not drawn.
- **A choice the host should check:** Astra's second proof ends by expecting "▸ 142" to stay folded after the search is cleared. U3's R4 says a press during a search holds only until the search changes, then "each heading is again as he left it" — which would re-open a heading he had tapped open earlier. The host's reproduction stopped at an earlier line, so this was never reached. To make the proof pass as written I made **a fold pressed over his open row** also count as his lasting fold. Only that case changes; every other press during a search is as built (V13's tests still pass). If the host prefers R4 strictly, drop the `over ? … : fo.tap` part in `pressFold` and change one expectation in the lasting test.
- **Tests:** `zz-astra-1` 2 of 2 failed, then passed. Lasting: `msq-s2-u3-page.test.tsx` "fix round 1, C", 3 tests (two failed as built; one pin — a row opened on People holds no group open).

## D (P2) — CAT choices left out the page's own archived men
- **Changed:** `src/ui/usersfilter-model.ts usersView` — `all.archived` added to the CAT population. That list is the page's own archived men only, so no other squadron's.
- **Tests:** `zz-astra-2` failed, then passed. Lasting: `msq-s2-u3-page.test.tsx` "fix round 1, D" (Finch through the form), and `msq-s2-u3-model.test.ts` under decision 14 (offered on his own squadron's page; pin: not on another's). Both failed as built.

## E (P3) — Escape gave the keys to the wrong copy
- **Cause:** after closing, the row was found by the man alone, so the first copy on the page (People) won.
- **Changed (`UsersPanel.tsx`):** the row is named to Escape by place and man; new `escRowAt` finds the row in that list (People, the group, or the Archived fold), falling back to wherever he is drawn. `sheetfocus.ts` untouched.
- **Tests:** `zz-astra-3` failed, then passed. Lasting: `msq-s2-u3-page.test.tsx` "fix round 1, E", 2 tests (one failed as built; one pin for People).

## Files changed
- `raptor-port/src/ui/UsersPanel.tsx`
- `raptor-port/src/ui/usersfilter-model.ts`
- `raptor-port/src/ui/postout.css`
- `raptor-port/src/ui/msq-s2-rejudge10.test.tsx` (+5 tests, two imports)
- `raptor-port/src/ui/msq-s2-u3-page.test.tsx` (+7 tests, two imports)
- `raptor-port/src/ui/msq-s2-u3-model.test.ts` (+1 test, one import)

The six `zz-` files are deleted. Left behind, untracked, in `raptor-port/.tmp/`: my `fix1-*` logs, scripts and the picture.

## What a person will now see differently
- **Short rows, desktop:** the role in words — "· admin", "· master admin, full access".
- **Short rows, desktop and phone:** even spacing round every dot (the phone had the same wide gap).
- **Search hiding a man whose row is open under a heading:** the heading stays open (possibly on no rows). Pressing it cancels the hidden row; that heading then stays folded after the search is cleared.
- **Save on a row under a heading after his Plan was taken or given unseen:** refused with the existing note. Put away and brought back: closed.
- **Filter:** a CAT only an archived man of the page holds is offered.
- **Escape:** the keys return to the row that was open.
- No new words.

## Tests run after the fixes, one file at a time, all green
`msq-s2-rejudge` and 2–11 (rejudge10 26/26, rejudge5 83/83), `msq-s2-u3-model` 20, `msq-s2-u3-page` 24, `msq-s2-u3-edit` 14, `msq-s2-u2l-tap`, `msq-s2-asis`, `msq-s2-d2826`, `msq-s2-lists`, `msq-s2-row`, `msq-s2-u2-row`, `msq-s2-u2fix4-signin-box`, `msq-users-filter`, `msq-users-row`, `msq-fix2-users-moved-admin`, `msq-fix3-users-one-save`, `msq-guard-rollcall` 49, `msq-bell-tap`, `postout-landing`, `reshape-b2-no-guest-switch`, `rolestable`, `roster-readers`, `edit-rights-readers`, `msq-s2-plan`, and the two source-text scans `engine/inputs-readers` and `state/perms-scan`.

## Leads, unfixed
1. **Wrapped short-row line:** where the line wraps on a narrow phone, a wrapped piece starts with its kept space — about 3px in before "· also plans 149". Visible in the picture's "narrow" example. For the phone walk.
2. **Whole rows keep the old wide gaps** ("osprey  · Member  · Pilot"). Not in the brief, left as built.
3. **A stale comment** in `msq-s2-rejudge10.test.tsx` (over the "control, re-pointed at U3" test) still says `listedNow` "asks the open row's place too"; true but no longer the whole story. Left.
4. **The fix-1 brief names proofs `zz-astra-1/2/3`, but the proofs folder holds none** — I cut them from Astra's report text. `zz-security-1.test.txt` is in the folder and was not part of A–E; I did not run it.