# G1 fifth fix round — fresh Fable code read (blind)

I read an **exported copy of `7bdca8e0d`**, blind: the brief `G1-READ-BRIEF.md`, `G1-DIFF.patch`, and the code it touches. No other reader's report, no builder brief, no handoff block (none was pasted into my context). Nothing in the copy was changed; one proof test was copied in, run, and deleted (`git status` clean after).

Time-boxed to about 30 minutes. What I did not reach is listed at the end, so nothing reads as checked that was not.

## Verdict

- **No fix opens a way to write a wrong OIL figure or into the wrong squadron or man** — nothing found.
- **One real fault in this round's own new code (F1, proven by a failing test):** the day list's "hold" outlives the list.
- **One gap in item 9 (F2, by reading, not run):** a squadron's plan line is left out of the new "target gone" check.
- **One aside (A1, older than this round, by reading):** the award editor stays usable by a man who is no longer an admin.

---

## F1 — the day list's hold is never let go when the list goes away (item 3) — PROVEN

**Place:** `raptor-port/src/leavewar/ui/Matrix.tsx` lines 314–315 (`listHeld`, cleared only when another cell opens) and line 3732 (`listKept`); set from `DayList.tsx` line 190 (`onHold`).

**What a person sees.** An admin opens a day holding an OIL award and one leave, presses "Edit…" on the award (he may Save it straight away — the hold is set the moment the editor is drawn and is never released). He deletes the leave, then deletes the award. The day is now empty, the list goes, and the ordinary one-day window opens on the same cell. From then on, **the moment the day holds any one entry again, the day's list jumps back in place of that window** — though a day of one entry never opens the list. That happens when he places a leave from that window himself, or when someone else's bid or leave lands on the day. Whatever he had typed in the one-day window (Remarks, the "till" date) goes with it, nothing asked — the very thing item 3 set out to stop, moved one step along.

**Cause.** The hold is kept by cell and dropped only when a different cell opens. The emptied day switches `listKept` off (`openView.all.length > 0`) but leaves `listHeld` set, so the first entry to arrive switches it on again. The builder's comment says "until the list is closed" — an emptied day closes the list without telling the grid.

**Proof.** `D:/raptor-work/325/reads6/fable-scratch/fable6-listheld-emptied.test.tsx` (log: `run1.log` beside it). Two cases, same steps but for the editor:
- control, editor never drawn: day emptied, one leave arrives → no list. **Passes.**
- editor drawn once and saved: day emptied, one leave arrives → the list is back over the one-day window. **Fails** (`expected true to be false`). Before the arrival the one-day window's boxes are on screen (`bid-remarks`, `bid-till`…); after, they are gone and `daylist-sheet` is drawn.

**Fix, step by step.**
1. `DayList.tsx`: add a prop `onRelease?: () => void` beside `onHold`; keep it in a ref as `holdRef` is; add `useEffect(() => () => { releaseRef.current?.() }, [])` — the list says when it is taken off the screen, for any reason.
2. `Matrix.tsx`, at the `<DayListSheet>` (line ~4437): `onRelease={() => setListHeld(null)}`.
3. Keep the existing reset on `openKey` (line 315) as the belt.
4. Add the proof file's second case to `msq-guard-discard-lw.test.tsx` under "G1-fix5 item 3"; it fails today and must pass after.
5. Re-run that file's item 3 tests: the list is keyed by cell, so a release on unmount cannot fire while the list is merely re-drawn.

---

## F2 — a squadron's plan line is not in the bell line's "target gone" check (item 9) — by reading, not run

**Place:** `raptor-port/src/ui/topstate.ts` line 251 — the check handed to `enterForLine` is `stillHis(n) && !lineOpensNothing(n)`. The tap's own first check at line 240 also stops a plan line whose man has no row left on that squadron's Admin → Users (`kindOf(n) === 'sqplan' && !planRow(n)`), and `lineOpensNothing` (lines 198–207) does not cover that case (it knows only deleted or placeholder men, not archived or off the list).

**What a person sees.** On 142 with unsaved Tracker chart changes, he taps a 149 plan line; "Save them before switching to 149?" stands. Meanwhile the man the line is about is archived or leaves 149's list. He answers "Discard them": the chart changes are dropped (or "Save them" saves them), the tap runs again, stops at line 240, marks the line read and opens nothing. This is exactly what item 9 says no longer happens ("the chart is now left exactly as it was").

**Fix.**
1. `topstate.ts` line 251: make the check `() => stillHis(n) && !lineOpensNothing(n) && !(kindOf(n) === 'sqplan' && !planRow(n))`.
2. Nothing else: `sayGone` in `state/belltap.ts` then runs the tap again and line 240 marks the line read, nothing entered.
3. Test, in `tracker/msq-bell-recheck-after-ask.test.tsx`, beside RC5-BELL-GONE: a plan line of 149, the chart dirty on 142, the question up, the man archived on 149 meanwhile, each of "Save them" / "Discard them" → still 142, `sylDirty` still true, the line read. It should fail today.

**For the host to run:** that test input; I did not build it in the time.

---

## A1 (aside, older than this round) — the award editor outlives his admin role

**Place:** `DayList.tsx` line 496 (`editing_ = editing === rec.id`, no role in it) and `leavewar/state/store.ts` line 6143 (`editAward` checks no role).

This round's own tests ("he is made a member while the card stands … the editor as typed") show the editor still drawn, Save and all, for a man who is now a member. By reading, his Save would write the award. The round did not create this — the editor stayed up after a role change with no press at all before — but it now chooses to keep the editor rather than fold it. Filed, not a finding of this round. A fix would be: draw the editor row only for an admin (`editing_ && role === 'admin'`), and have `editAward` refuse a non-admin as the belt. To confirm: add a Save press to the end of that test and read the award.

---

## Checked, nothing found

- **Item 1 (award re-read):** `openFresh` reads the award from the store when the deferred step runs, on the no-card road too; a deleted award opens nothing. No other caller still passes the record of the press (`editPress` no longer takes it).
- **Item 2 (press judged again):** each of the three presses hands a check; it is judged before the card and after Discard. Move's check uses the store's own rule (`movableRecords`), which reads the role from the store, so a member's Move of his own bid is not refused. A first check that fails does nothing — the button is drawn from the same rule, so no live button is dead.
- **Item 3, the rest:** OIL awards count as entries of the day, so a day left with only the award keeps its list. Move, ✕, Escape and another cell all drop the hold. The hold is only ever set by an admin's editor.
- **Item 4 (Create says why):** `create()` writes nothing on a refusal; it is called after Keep editing only when the dates are now taken, so the sentence is true. The schedule's "Create the … period" says its note only when a period was made meanwhile; a lost right stays silent.
- **Item 5 (Period picker, "+N pending in …"):** both hand "the period still exists"; `askWarSwitch` judges it before closing "Selected days".
- **Item 8 (undo keys):** the four sheets are drawn only as questions over the page (Input window, Inputs list's OIL chip, the OIL wait, the medical move); none holds a box to type in (the OIL question's calendar is buttons); the hold is released when the sheet goes (the effect's clean-up). Nested with a question card, both release cleanly.
- **Item 9, the rest:** a gone input or an unowned line cannot loop — the tap run again stops at its first check before reaching the Tracker's question again. The bell's own tap, the OIL list's card and an access request simply stay. His own Stay with the target still there does nothing. The check added to the page door's landing is judged after his answer, before Save or Discard acts.
- **Asks where it must not:** no new card at one box, Cancel, Save, "Done", a self-saving box or a search box in the changed lines. Item 3 asks nothing by design.

## The tests

- I ran only my own proof. **I did not run the round's new tests, nor check each against the code before the fix** — the "seen failing first" claims are unverified by me.
- By reading: the item 1, 2, 3 and 9 tests assert their premise before the press (the card standing, the change made meanwhile, the chart dirty).
- One weak spot: "G1-fix5 — Discard: that very leave picked up into the move mode" checks the banner's words ("move 1 entry"), not which record — its comment says the landing is left to the browser walk.
- No older test loosened in what I read of the patch. I did not read the war-switch test diff (items 6, 7) or the roll-call diff line by line.

## Not reached

- The roll-call test's 28 new calls and whether a check that checks nothing really fails it.
- Items 6 and 7 (test-only).
- Phone and touch roads of items 2 and 3 beyond the shared click path.
- The landing road of item 9 for a bell *line* whose input is gone: by reading he stays put and the chart is untouched, but the line is left unread and nothing is said (unlike the squadron-entry road, where D3368's "That input is gone" shows). It was the same before this round; worth one look.

## Tidiness note (filed, not fixed)

1. **Is anything said twice?** "The input still there and still his" is now written three ways (the bell's OIL tap has `oilStill` and a near-copy handed to the page door two lines below; `openInputOnPage` builds a third). One named check would do.
2. **Does any line do two jobs?** `openInputOnPage` reassigns its own `opts` argument under a lint waiver to carry the new check; a local would read plainer.
3. **Would a newcomer trip?** `DayList.tsx` line 187 (`editorDrawn`) and line 191 (`editorCount`) test "is the editor drawn" from two different reads of the same awards; and the import line 19 lost a space (`canBidOn,ownPendingOnClosedDay`).
