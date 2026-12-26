# G1 sixth fix round: blind code read (fresh Opus)

**I read an exported copy of `d6b415164`, blind.** I read only `D:/raptor-work/325/rc7` and my own scratch folder. No handoff block was pasted into my context, and I read none. I changed no file in the copy: each proof test was copied into `src/__proof__/`, run as one file, and deleted, and `git status` is clean.

Read: `G1-DIFF.patch`, plus the whole of each touched function and the code it calls: `ui/topstate.ts` (bell tap, `openNotice`, `openInputOnPage`, `lineOpensNothing`, `planRow`), `state/store.ts` (the landing, the page door, `ownFirst`, `goneSince`), `state/guard.ts`, `state/belltap.ts`, `tracker/role.js` (`trackerSwitchAskAtDoor`), `leavewar/ui/DayList.tsx` (the hold and release), `leavewar/ui/Matrix.tsx` (`listHeld` / `listKept` / `listOpen` and the list's mount), `leavewar/ui/sheetask.ts`, `ui/adminopen.ts`, and the four changed test files. Ruling checked in full: D3368.

## Findings (most important first)

### F1 — MISSING CALL SITE: a same-squadron POSTING line or PLAN line, its man gone while "Discard what you typed?" stands — Discard drops Help's "Report a problem" for a tap that now opens nothing (proved)
- **Where:** `raptor-port/src/ui/topstate.ts`, lines 303 and 316. The posting branch calls `openAdminUsers({ person: po.who }, …, { door: 'line', ...o })` and the Plan branch calls `openAdminUsers({ person: who }, …, { door: 'line', ...o })`. Neither hands the page door a `still` or a `gone`. Fix round 6 item 3 added both only to the input line (line 349).
- **Setup:** Hunter, admin of 142, on Help. "Report a problem" has a category and some text typed (two boxes). He taps a 142 bell line about Outlaw — a posting line (`po`) or a Plan line (`sqplan`).
- **Action:** the card stands under the line ("Report a problem"). Meanwhile another admin deletes Outlaw (posting line) or archives him (Plan line). Hunter presses Discard.
- **Expected** (the fix's own rule for the input line, and D3368's "a bell line that opens nothing … he stays where he was with his open work kept, the line read"): Help stays, both boxes as typed, the line is read, nothing opens.
- **Seen (proof, run):** the page becomes Admin → Users with nobody ringed, and the report is gone (`['admin', null, null]`); the line is read. Control: the same line tapped *after* the man is gone (a fresh tap) keeps Help as typed, raises no card and reads the line — so the app's own first check judges this line as "opens nothing". The tap waited for the card does not.
- **Cause:** the page door's new re-check (`goneSince`) works only for a press that hands `still` in its opts. Only `openInputOnPage` does. The posting and Plan branches reach `setPage('admin', …)` through `openAdminUsers` with no `still`, so after Discard `goneSince` returns false and the page changes.
- **Fix, step by step:**
  1. In `ui/topstate.ts` `openNotice`, posting branch (line 303), change the last argument to `{ door: 'line', ...o, still: () => stillHis(n) && !lineOpensNothing(n), gone: () => again() }`.
  2. Make the same change in the Plan branch (line 316).
  3. Leave `openAdminUsers` unchanged: it spreads `pass` into `setPage`, so `still` and `gone` reach both the same-squadron card (`setPage` → `goneSince(o)`) and the other road (`ownFirst` → `goneSince(k.opts)`, the save wait, and `landAfterAsk`). On the other road the same `still` also reaches the landing's Tracker question (`kept.opts.still`), which is what we want.
  4. `gone: () => again()` re-runs the tap. Its first check, `lineOpensNothing`, then reads the line and says nothing (a posting or Plan line has no toast — D1691). This cannot loop: `still` is false only when the line has left his bell (then `again` only notifies) or when `lineOpensNothing` is true (then the first check returns).
  5. Add a red-first test next to the "G1-fix6 item 3" block in `ui/msq-guard-discard-samesqn.test.tsx`. Assert the premise (the card stands), then delete or archive Outlaw, then Discard. Expect `['help', BUG_CATS[1], 'KEEP THIS REPORT']` and `isUnread(n) === false`, for both `postLine(OUTLAW)` (`deleted`) and `planLine(OUTLAW)` (`archived`). My proof file holds both cases and their controls: `D:/raptor-work/325/reads7/opus-scratch/opus7-sameSqnGone.test.tsx` (2 fail, 2 controls pass, on `d6b415164`).
  6. Add the two call sites to the roll-call table of `still` holders, if the roll-call is meant to list who hands `still` to the page door.

### F2 — The same gap on the lit bell's ACCESS REQUEST: the request answered while the card stands — Discard drops Help and says "0 waiting for access to 142" (proved)
- **Where:** `raptor-port/src/state/belltap.ts` `openBellRequest`, the call `open(() => { … toast(...) }, o)`, and `ui/topstate.ts` line 89 (`openAdminUsers({}, then, { door: 'bell', ...o })`). Neither hands a `still`. The Tracker-question road already judges "the request still waiting" (the `valid` passed to `enterForLine`); the same-squadron page card does not.
- **Setup:** Hunter on 142's Help, "Report a problem" with two boxes typed. A request to join 142 lights the bell.
- **Action:** he taps the bell and the card stands. Another admin declines the request. He presses Discard.
- **Seen (proof, run):** the page becomes Admin, the report is gone, and the toast says **"0 waiting for access to 142"**.
- **Expected:** Help kept as typed and nothing said. A fresh bell tap at that moment finds no request.
- **Cause:** the same as F1 — no `still` reaches `setPage`, so `goneSince` cannot stop it.
- **Fix:** in `openBellRequest`, pass `{ ...o, still: () => bellRequests().some(x => x.id === rq.id) }` to `open(...)`. Add it only to that call, not to the `o` handed to `enterForLine` and `ownPageRefused`. Give it no `gone`: re-running the bell tap with nothing left would open the bell's list, as the comment in `enterForLine` already warns. Then the door does nothing and the toast is not said. Add a red-first test. Mine: `D:/raptor-work/325/reads7/opus-scratch/opus7-accessGone.test.tsx` (fails on `d6b415164` with `['admin', null, null, ['0 waiting for access to 142']]`).
- **Ranked below F1:** he lands on the right page, only an empty one, and the toast is wrong rather than harmful.

### F3 (low) — the landing's Tracker question with the input gone leaves the line UNREAD and says nothing: the "gone" step is missing on that road
- **Where:** `raptor-port/src/state/store.ts` `landOwn`, line 168, then `done = asked.then(go => go ? landAfterAsk(...) : false)`. `trackerSwitchAskAtDoor(…, kept.opts.still)` returns false when `still` fails (`tracker/role.js` line 125), so `landAfterAsk` never runs and neither does `goneSince`, so `o.gone` is never called.
- **Effect:** an own-squadron input line pressed while the Tracker is held on another squadron he only views (the member view's held draft), with the input deleted while "Save them before switching to 142?" stands. The chart is kept and nothing opens, which is right. But the line stays unread and "That input is gone" is not said, where D3368 says "the line read, 'That input is gone' said".
- **Reach:** the existing test file says this road is reached "by no press since D2627 A20" (the held draft is made only by the raw switch). So this is a gap in the claim "a 'gone' step after every wait", not a fault a person can reach today.
- **Fix:** in `landOwn`'s `asked.then`, when `go` is false and `kept?.opts.still && !kept.opts.still()`, call `kept.opts.gone?.()` before returning false. A refactor that sends both paths through `goneSince` does the same.

## Each fix judged against its claim
1. **The day list's hold** (`DayList.tsx` `onRelease`, called when the list unmounts; `Matrix.tsx`, which clears the hold for its own cell): correct.
   - The list is keyed by cell (`dl-${open.id}-${open.date}`), so a mere re-draw keeps it mounted and the hold stays. The PIN test covers this.
   - The list unmounts only when `open && listOpen` turns false, and while held `listKept` keeps `listOpen` true for any non-empty day. So the release fires only when the day empties, the list is closed, or another cell opens.
   - The closure compares against the openKey of the list's own last render, so a release can never clear another cell's hold.
   - A strict-mode cleanup at the first mount fires before any hold exists, so it is harmless.
   - Nothing here depends on mouse, touch or keys, or on desktop versus phone.
   - I checked and found no other road that leaves the hold set after the list has gone.
2. **The Plan line inside `lineOpensNothing`:** correct and the same as before for the fresh tap — the old separate check (read, no toast) is now the shared first check, still with no toast for a non-input kind. The Tracker question's `valid` now sees it: "Discard them" and "Save them" act as Stay, and `sayGone` re-runs the tap, which reads the line. No save, no write, nothing entered.
3. **The page door re-judges after its card, a save wait, and the landing after a wait:** correct for the input line on both roads (`setPage` within one squadron; `ownFirst` across squadrons). `gone` → `again()` cannot loop (see F1, step 4). `goneSince` never runs on a press's first run: it is called only inside `.then` of a card, of a save wait, and of `landAfterAsk`, which is reached only after a wait. Callers that hand `still` without `gone` now do nothing after Discard when the press no longer stands, and Help stays. That is an improvement over the old behaviour, where the page changed and then nothing opened:
   - the bell's OIL tap (`oilStill`);
   - the OIL list's card (`openInputOnPage` with no line).

## Explicit negatives
- No changed line writes OIL, an input, an account, or the chart. In item 2, "Save them" with the target gone is a Stay and saves nothing. I checked for writes into the wrong squadron, man or OIL record and found none.
- No new ask was added anywhere. I checked one box, Cancel, Save, self-saving boxes, search boxes and "Done" and found no door that asks where it must not.
- Leave War lines: `warLine` always opens the Leave War, so a Leave War line can never turn into "opens nothing". Not a gap.
- The SANS reminder: what it opens reads only the line's own days, as the comment says, so I found nothing.
- I found no loop or double toast in `goneSince` → `gone` → `again` → `openNotice`: the toast is said once and the line marked read once.
- I found no road where the re-check refuses a press that still stands: `goes`, `stillHis` and `!lineOpensNothing` stay true for a press that still stands.
- `lineOpensNothing` is called only in `openNotice` (its first check, and the `valid` handed to `enterForLine`), so the Plan rule added to it changes no other reader.

## The tests
- **Item 1:** both new tests assert their premises (the day emptied, the list gone, the day's own window up) before the arrival. They would go red on the old code, where `listHeld` stayed on the cell and `listKept` reopened the list at one entry. I did not run them against the old code, because that would mean changing files. The PIN covers the "mere re-draw" half.
- **Item 2:** the tests assert the question was asked and still stands, and that the chart and the squadron are unchanged. They do **not** assert the claim "the line is read" (no `isUnread` check), nor that nothing was said. A small gap — add `expect(isUnread(line)).toBe(false)` and a check of the toast.
- **Item 3:** the behaviour tests cover only the same-squadron road. The other road (`ownFirst` after its card), the save wait, and `landAfterAsk` are held only by a test that searches the source text (`msq-guard-rollcall.test.ts`). That is weak: it pins the words, not the behaviour. I recommend one behaviour test on the `ownFirst` road — a 142 input line pressed while Hunter only views another squadron, with Help typed.
- **Re-pointed test:** two rows of `STILL_ROLL` moved from "must not" to "hands on", with the reason named ("Astra's read of fix round 5, finding 2", and D3368 in the reason). No older assertion was loosened.

## Tidiness note (filed, not fixed)
1. `goneSince` is named like a question but acts: it runs `gone()` and `notify()`. A name such as `stopIfGone` would say so at the four places it is called.
2. The whole-tap check `() => stillHis(n) && !lineOpensNothing(n)` is now written once inline (line 262) and is needed at three more places (F1, and line 349 in another form). One small helper, `tapStands(n)`, would give each road the same check.
3. The new comments repeat the same story in four places (`guard.ts`, `store.ts` twice, `topstate.ts`). One pointer each would do.

Proof files (scratch only): `D:/raptor-work/325/reads7/opus-scratch/opus7-sameSqnGone.test.tsx`, `D:/raptor-work/325/reads7/opus-scratch/opus7-accessGone.test.tsx`; run logs `opus7-run3.log` and `opus7-run4.log` in the same folder.
