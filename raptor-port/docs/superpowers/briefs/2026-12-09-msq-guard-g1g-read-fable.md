# G1 — the blind Fable code read of the sixth fix round

I read an exported copy of `d6b415164` (branch `claude/msq-s1-guard-6ae5e1`), blind: no other reader's report, no builder brief, no handoff block (none was pasted into my context). I changed no file in the copy; my one proof test was copied in, run and deleted. About 25 minutes, so this is a focused read, not an exhaustive one — what I did not reach is listed at the end.

## Verdict

- **One confirmed finding (F1), run and seen failing:** the page door's new re-check after the card (fix 3) was given to the bell's *input* line only. A **Plan line or a posting line of his own squadron** still drops Help's typed report for a tap that then opens nothing.
- **One finding by reading only (F2), same cause, lower harm:** the Leave War line and the SANS reminder hand the page door no check either.
- Fixes 1 and 2 do what they claim; I found no new way to lose typing, no wrong-squadron or OIL write, and no door that newly asks where it must not.

---

## F1 (confirmed, medium) — a 142 Plan or posting line pressed on Help with a report typed: Discard drops the report for a tap that opens nothing

**Where:** `raptor-port/src/ui/topstate.ts`, the posting branch (`openAdminUsers({ person: po.who }, …, { door: 'line', ...o })`, about line 303) and the Plan branch (the same call, about line 316); the door that needs the check is `raptor-port/src/state/store.ts` `setPage` (`if (!go || goneSince(o)) return`, line 333) and `ownFirst` (line 404). `raptor-port/src/ui/adminopen.ts` `openAdminUsers` passes `pass` straight to `setPage`, with no `still` and no `gone`.

**What a person sees.** Hunter, admin of 142, is on 142's Help with "Report a problem" filled in (category and text). He taps a bell line of 142 about Outlaw — a Plan line, or a posting line. "Discard what you typed?" stands. Meanwhile another admin archives Outlaw (Plan line) or a posting deletes him (posting line). Hunter presses Discard.
- **Expected** (D3368's rule as fix 3 now applies it to an input's line; D1691 "opens nothing"): Help and both fields kept, nothing opens, the line read.
- **Actual, run:** the page changes to Admin, the report is gone (both fields no longer on screen), the line is marked read. For the deleted man nobody is ringed — he was taken to a page for nothing. A fresh tap on the same line with the man already gone opens nothing and keeps Help (my two controls pass), so the app itself says this tap should have opened nothing.

**Proof:** `D:/raptor-work/325/reads7/fable-scratch/fable7-ownline.test.tsx` — 4 tests, 2 fail, 2 controls pass. Output: `fable7-out1.txt` beside it. Observed after Discard: Plan line, man archived → page `admin`, both fields gone, line read; posting line, man deleted → page `admin`, both fields gone, line read, nobody ringed.

**Cause.** `goneSince` judges only a press that handed `still`. Only `openInputOnPage` hands one (and `gone`). The posting and Plan branches hand neither, so after Discard the page door goes straight on, and `openAdminUsers`'s `then` asks for a ring for a man with no row.

**The same cause on the other road (by reading, not run):** the same 142 line pressed while he views 149 with a form typed goes through `ownFirst`; its card's Discard also reads `goneSince(k.opts)` with no `still`, so the landing closes his windows and enters 142 for a tap that opens nothing.

**Fix, step by step.**
1. In `ui/topstate.ts` `openNotice`, add one helper beside `again`:
   `const stands = () => stillHis(n) && !lineOpensNothing(n)` — the same whole-tap test already handed to `enterForLine` as `valid` (reuse it there too, so there is one body).
2. In the posting branch, change the call to
   `openAdminUsers({ person: po.who }, () => { markNoticeRead(n.id); setBellList(false) }, { door: 'line', ...o, still: stands, gone: () => again() })`.
3. In the Plan branch, the same: `{ door: 'line', ...o, still: stands, gone: () => again() }`.
4. Nothing to change in `store.ts`: `goneSince` then returns true after Discard, runs `again`, and `openNotice`'s first check (`lineOpensNothing`) marks the line read and opens nothing. No loop: `again` only runs `openNotice` while `stillHis(n)`, and `openNotice` returns at its first check.
5. Check `openAdminUsers`'s first line, `ownPageRefused('admin')`, still takes the line's door (it does, through `PRESSED`); no change.
6. Tests, written first and seen failing: my proof file's two failing cases (Help kept, line read, no ring, no toast — a posting line says nothing, only an input's line says "That input is gone"), plus the same pair pressed from 149 with a two-box form open (the `ownFirst` road), plus a control each (man still listed: Discard opens Admin at his row, ringed).
7. Add the two calls to the roll-call's `STILL_ROLL` as "has it".

## F2 (by reading, low) — the Leave War line and the SANS reminder hand the page door no check

**Where:** `ui/topstate.ts` — the SANS branch `setPage('inputs', { door: 'line', ...o }, …)` (about line 325) and the Leave War branch `openWarAt(day, …, { door: 'line', ...o })` (about line 338).

**Failure.** Neither can turn into "opens nothing" by its subject, but either can stop being his line while the card stands: `noticeLive` drops a bidding line when a newer one covers its dates, a line of a squadron his bell's switch turns off, and an admin line whose right ends. Every other road of the tap re-runs through `again`, which stops when `stillHis(n)` is false; the page door's card does not. So: Help typed, the line pressed, the card stands, the line leaves his bell, Discard — Help's report is dropped and the Leave War (or the SANS tab) opens for a line no longer in his bell. An input's line in the same state now keeps Help (its `still` is `stillHis`).

**Fix:** hand both the same pair: `still: () => stillHis(n)` and `gone: () => again()` (which then only redraws). For `openWarAt`, check `askWarSwitch` passes `pass` on whole to `enter` so the pair reaches `setPage`. One test each, failing first. Not run by me — the host should reproduce before counting it; the simplest input is a `lwopen` line with a newer `lwopen` line of the same dates added while the card stands.

---

## What I checked and found nothing

**Fix 1 — the day list's hold (`DayList.tsx` 194–200, `Matrix.tsx` 318–319, 3736, 4421–4443).**
- The release runs on unmount only (empty dependency list), reading the newest handler through a ref; a mere re-draw does not run it. The list is keyed by cell, and the grid keeps it mounted while held and the day holds anything (`listKept`).
- On unmount the ref still holds the handler of the last render the list was in, so it names the list's own cell, never the next cell's: opening another cell cannot clear a hold it did not own, and the next list's hold is set only when its editor is drawn.
- Emptied day: `listKept` goes false at zero entries, the list unmounts, the hold goes; one entry arriving then opens the day's own window. Matches the claim.
- Not let go too early: closing, another cell, the grid leaving the page — in each the list (and its typing) is already gone by its own guarded door. A development double-mount releases before any hold exists. Not held for ever: the reset on the open cell stays.
- No new ask anywhere in it.

**Fix 2 — the Plan line in the one "opens nothing" check (`topstate.ts` 205–215, 252).**
- The tap's first check gives the same result as the old separate line (read, no toast — the toast is for an input's line only).
- The whole-tap check handed to the squadron entry now sees the Plan line's rule, so "Save them" and "Discard them" both become a Stay. A posting line was already covered there.
- A line of a squadron his pages may never be is still handled later, unchanged.

**Fix 3 — the page door's re-check (`store.ts` 199, 308–313, 333, 392, 404).**
- Never on a press's first run; only after the card, a save waited for, and the landing after a wait.
- No loop and no double message: `gone` runs `again`, which runs the tap only while the line is still his; the tap then ends at its first check. "That input is gone" is said once (the builder's test asserts it).
- Does not refuse a press that still stands: the only `still` handed to this door is `openInputOnPage`'s (same person, caller's own test, input still there). The Leave War's own `still` uses (`askWarSwitch`, the sheets) are a different helper and do not reach `goneSince`.
- The OIL list's card through `openInputOnPage` hands no `gone`: after Discard with the input gone, nothing changes and nothing is said — typing kept.
- Keep editing: unchanged, nothing runs.
- One small unevenness, not a finding (nothing is lost): where the *Tracker's* question judges an input line's `still` false, it is a Stay with the line left unread and nothing said, while the page door's card says "That input is gone" and marks it read.

**Asking where it must not:** the diff adds no call that asks; one box, Cancel, Save, self-saving boxes, search boxes and "Done" are untouched.

**Wrong squadron, man or OIL:** no write path is touched; `goneSince` only stops; the release only clears a screen hold.

**The tests.**
- Ran and passed here: `ui/msq-guard-discard-samesqn.test.tsx` (37), `tracker/msq-bell-recheck-after-ask.test.tsx` (16). `ui/msq-guard-rollcall.test.ts` was still running when I wrote this — the host should run it.
- Each new test asserts its premise before the press (the card standing, the question's words, the day emptied, the list gone, the day's window up). I did not have time to revert each fix to see each fail first.
- The roll-call's two page-door cells were re-pointed from "must not" to "hands on", each naming the fix and its source; the new cells are stricter. No older test loosened that I could see.
- `ui/msq-guard-discard-lw.test.tsx` not run (time).

## Not reached
- D3349, D3413, D3436, D3442, D3446, D3452, D2825, D2594, D2627, D1626, D2176, D642, D641: I opened D3368 and D1691 in full and relied on the brief's short form for the rest.
- `ui/guard.ts`, `state/guard.ts` beyond the patch, `state/belltap.ts`, `tracker/role.js`, `tracker/app/core.js`: not read whole. The Tracker's handling of `still` on "Save them" was taken from the builder's passing tests.
- Touch and keyboard roads, and the phone, for each fix: the fixes sit below the press (in the door and in mount/unmount), so they do not depend on the kind of press; not separately tested.

## Tidiness note (filed, not fixed)
1. *Is anything said twice?* The whole-tap test "still his and still opens something" is now written three ways in `topstate.ts` (the entry's `valid`, `openInputOnPage`'s `goes`, the first check). F1's fix should make it one helper.
2. *Does every caller get the safeguard by default?* No — `still` and `gone` are opt-in on the page door, which is how the posting and Plan lines were missed. A roll-call cell per bell branch that changes the page ("hands its `still`") would catch the next one.
3. *Do the comments match the code?* The note left at the old Plan check in `openNotice` now describes a check that sits in the line after the following comment block; it reads as a comment with no code under it.
