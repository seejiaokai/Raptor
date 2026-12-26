# G1 fix round 6 — security read (fresh, blind; his D1411)

I read an exported copy of `d6b415164` (D:/raptor-work/325/rc7), blind: I saw no other reader's report and no handoff block,
and I opened nothing outside rc7 and my scratch folder. My one question: can this change let anyone do, see or keep
something their rights do not allow, or stop someone doing what their rights do allow?

## Verdict

No rights hole found. Nothing in this round lets a person see, change or keep anything beyond his rights, and nothing
refuses a press his rights allow. There is one finding, S1. It is about the guard's promise (typing kept), not about
rights. It is a missing call site of the same pattern item 3 adds, and I proved it with a test.

## Finding S1: a Plan or posting line of his own squadron, pressed on Help with a report typed. If the man is archived or deleted while the card stands, Discard drops the report for a tap that should open nothing

- **Where:** `raptor-port/src/ui/topstate.ts`, in openNotice:
  - the posting branch, `openAdminUsers({ person: po.who }, …, { door: 'line', ...o })` (about line 318);
  - the Plan branch, the same call (about line 332).
  - Neither hands the page door a `still` or a `gone`. Item 3 now hands both for the input line (line 349), so these are the missing call sites.
- **Setup:**
  1. Hunter (admin of 142) is on 142's Help, with a category and the report text typed.
  2. A 142 bell line comes in: "Given Plan of 142" about Outlaw, or a posting line about him.
  3. He taps the line, and "Discard what you typed?" stands.
- **Action:** while the card stands, another admin archives Outlaw (for the Plan line) or deletes him (for the posting line). Hunter presses Discard.
- **Expected:** what the tap's own first checks do for a man with no row (D1691, and the line's rule in `lineOpensNothing` / `postLine`): Help and both fields kept, the line read, nothing opened.
- **Seen** (proof `sec7-plan-from-help.test.tsx`, run on this copy, both cases fail):
  - Plan line: the page goes to Admin with Help's report gone, the line is read, and the ARCHIVED Outlaw is ringed. That is the very row the line's own rule says must not open.
  - Posting line: the page goes to Admin with the report gone, and nobody is ringed.
- **Rights:** none broken. Hunter may see 142's archived fold anyway. The harm is two typed boxes lost silently, for a press that its own rule says opens nothing (D3349, D2825). This is the brief's "above all" question 1.
- **Cause:** the page door's same-squadron card (`state/store.ts` setPage) and the kept door's card (ownFirst) only judge again a press that hands in its `still`. The posting and Plan lines hand none, so after Discard the page changes and only then does the Admin page find no row to ring. The other road has the same gap: viewing a squadron he only views, with his own 142 line. So does the landing's Tracker question after that card: "Discard them" drops the chart for the same nothing.
- **Fix, step by step:**
  1. In openNotice's posting branch, change the call's last argument to
     `{ door: 'line', ...o, still: () => stillHis(n) && !lineOpensNothing(n), gone: () => again() }`.
  2. Do the same in the Plan branch. `lineOpensNothing` already holds the Plan rule since item 2 (`planRow`) and the posting rule (deleted or placeholder man).
  3. Check that `openAdminUsers` passes `pass` through to setPage unchanged. It does, so no change is needed there.
  4. Also hand `still: () => stillHis(n)` and `gone: () => again()` to the SANS reminder's `setPage('inputs', …)` and to `openWarAt`'s opts. This covers a line that has left his bell while the card stood, for example his Plan or admin right ended: today Discard still changes the page for it.
  5. Update the roll-call, `msq-guard-rollcall.test.ts` STILL_ROLL, if it lists these callers.
  6. Add tests: my proof's two cases (Help kept, line read, nothing ringed); a control with the man still listed (Discard opens Admin → Users at his row); and the same press from a squadron he only views (the kept door's road).

## The four places asked about, judged

1. **The page door's re-check (goneSince): after its card, after a save wait, before the landing after a wait.**
   - **Can it refuse a press he may make?** No. The only `still` that reaches it from a bell line is the input line's `goes` (`me()` is the presser, the line still his, the input still in the store). The bell's OIL tap's `still` (its question still pending) and the OIL card's (the input still there) also reach it. Each is false only when the press really no longer stands. `inpById` reads the one global list of inputs, not the squadron in view, so a 142 input judged while 149 is in view is not wrongly "gone".
   - **Can it let through one he may not?** Not for the presses that hand a `still`. For those that hand none, see S1.
   - **Loops:** none. `gone` is `again()`, which first checks `stillHis(n)`. When `goes` is false and the line is still his, the input itself must be gone, because the presser and `n.to` are the same person, so the re-run stops at `lineOpensNothing`. It is read, "That input is gone" is said once, and no card appears again. When the line is not his, it only notifies.
   - **Doubled `gone`:** none. landOwn's Tracker question already judges `still`; landAfterAsk's goneSince runs once per wait.
2. **The "gone" step: does it mark read, or show anything, for a line not his?** No. The re-run goes through `again`, which runs openNotice only while `stillHis(n)` holds (`n.to === me()` and the line live). Otherwise it only notifies: nothing is marked read and nothing is said. Checked for a sign-out or person change, a right ended, and the bell switch off.
3. **planRow inside the one "opens nothing" check: right squadron, right person?** Yes.
   - It reads the man from the line's own `sqplan` part (`what[0].who`; `kindOf` reads the same `what[0]`).
   - It reads the squadron from `n.u`, which acctlines writes as the Plan's squadron. It is the same `u` that openNotice hands to enterForLine, so the squadron judged is the squadron entered.
   - It uses `hasUsersRow(n.u, today, who)`, the panel's own lists from the stored world. Nothing there depends on the viewer or the squadron in view, so a viewer cannot widen it.
   - Moving the old separate first check into `lineOpensNothing` gives the same result on the first press (read, no toast, nothing entered). It now also stops the Tracker's Save or Discard for a man gone while the question stands, as the new test claims.
4. **The day list's hold:** not a rights surface.
   - The hold only chooses which window a cell shows. The list draws each row's actions from its own `role` and `viewer`.
   - `onRelease` runs on unmount through a ref. It clears the hold only when the held key is the list's own cell, because the closure is captured at the list's last render, so another cell's hold is never cleared.
   - A mere re-draw keeps the list mounted (it is keyed by the cell), so it does not let the hold go.
   - I found nothing that keeps a list up for someone with no right to it.

## Explicit negatives

- I checked whether `planRow` could read the viewer's own visible list, or the squadron in view, instead of the line's squadron. It cannot.
- I checked whether item 2 changes what is marked read on a first press. It does not: the same line, the same read, no toast.
- I checked that `goneSince` never runs on a press's first run. Its three call sites follow a card, a save wait, or a Tracker or closing wait. landAfterAsk is reached only from a wait.
- I checked whether anything in this round writes OIL, or writes into another squadron. Nothing does: the changed lines write only read-marks and the toast, and only through the line's own first checks.
- A small note, not a finding: `pressDoor(undefined)` reuses the turn's first press (PRESSED), including its `still` and `gone`. In principle, a second door-less page change in the same synchronous turn would inherit the bell line's `gone`. I found no road that does this today.

## Not done in my time

I did not run the round's own new tests; only my proof ran. I ran no suite, build or browser. The proof is kept in my scratch folder (`D:/raptor-work/325/reads7/security-scratch/sec7-plan-from-help.test.tsx`), and its copy in rc7 is deleted.

## Tidiness note (filed, not fixed)

1. Is anything said twice? The rule "a line that opens nothing" now lives in `lineOpensNothing`, but the Plan branch still re-checks `if (!page)` and the posting branch re-checks deleted or placeholder. These are kept as belts, and that is acceptable.
2. Is a name unclear? `goneSince` reads as "time since gone". `pressNoLongerStands` would say what it judges.
3. Is it one shape everywhere? No. `still` and `gone` are handed by one caller (the input line) out of five bell-line page changes, so the pattern is opt-in per caller. A roll-call row per page-door caller saying "hands a `still`, or must not, because…" would make S1-type gaps fail a test.
