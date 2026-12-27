# Round 15's joined plan: a fresh Opus's blind read, word for word (chat 522, 22 Dec 26)

What was taken from it: `../plans/2026-12-22-lw-round15-redesign-plan.md`, "After its two reads".

**Read of the joined plan (Opus 5.6, high).** The two shapes, one Escape list and "saved is read back", hold up. The plan is not ready as written: nine changes come first (end of report). H1 is in stage R1, and the PC lock's label says chat 522 is already running R1's tests.

Marks: **RAN** = my test, on the trial copy as it stands. **READ** = read only. My tests are in `D:/r517-d2/copy/raptor-port/src/zz-plan-d2/`. I ran nothing on the code before the trial, so every "older" or "new with the trial" below is by reading.

## 1. Holes, by harm

**H1. A Move writes a false line in the change history. RAN, fails (`move.test.ts` 1). New with the trial, stage R1.**
- Steps: Ranger has two approved leaves, LL 20 Jul "Wedding" and LL 22 Jul "Dentist". Drag both and move them two days on.
- The leaves land right, each with its own remark. The history also says "Ranger · LL 22 Jul · remarks, Dentist → Wedding". Nobody changed a remark (D263).
- Cause: `state/changelines.ts` `warInputLines`. A moved leave is re-filed under a new id, so the old 22 Jul leave "went" and the 20 Jul leave's new piece now holds 22 Jul. It is paired as a join.
- The plan's added rule ("only inside one command, keep a record's own identity") does not stop this.
- Change: no pairing when `env.type === 'lw.move'`, since Move changes no words. Keep this test, plus one for its Undo.

**H2. Refuse still drops the file he has just added, with nothing said. RAN, fails (`putback.test.tsx` 1).**
- Steps: an approved leave holds 20 files. Drag it, add one file, press Refuse. The window closes as a success. The refused bid holds the 20 old files and the new one is gone.
- Cause: Refuse is "words first", so `keep()` reads back before the act. Then `leavewar/sync.ts` `doorDecideApproved` cuts at 20.
- This is the drag window's own press, so it breaks the plan's own line "no file dropped or pushed out in silence" (D3255, D4240).
- Change: for a send-back or Refuse, refuse before the act when a leave's files plus the added ones pass 20. Or read back again after the act.

**H3. Escape is dead over a window he can see. RAN, two cases fail (`hid.test.tsx`), by real tab and top-bar presses.**
- Steps: open the Calendar, open the Leave War's day window over it, then press the Balances tab, or Help. The Calendar is on screen and two Escapes do nothing.
- Cause: the hidden day window is passed over in the list, but it is still `frontWin()`. So the Calendar's `waits: () => frontWin() !== id` holds the press. Older by reading, but R3 claims "never none" (D2112, D4258).
- Change: `waits` must ask for the newest floating window **in sight**. The "in front" mark should follow the same answer.

**H4. Rows 7 and 8's "new key for each finished drag" throws his words away. RAN, fails (`keep.test.tsx` 2, the key imitated by a wrapper).**
- Steps: damaged week, type "Private", ✕ is refused and the window stays with his words. Drag the same cells again. The save is refused again and the new window opens showing "Trip".
- By reading, today the same cells keep the same window, so "Private" survives. A new drag is not one of D4276's ways out.
- The reader's own row 8 test hides this: its `drag()` types "Private" again.
- Change: where the save before a re-drag is refused and the man and cells are the same, hand the draft to the new window. Clear only the armed Delete and the waiting close.

**H5. One Escape does two things on Edit Schedule. RAN, fails (`esc.test.tsx` A).**
- Steps: Calendar up, then arm a seat, then Escape. The seat is put down **and** the Calendar closes.
- `textedit.ts` `routeKeyDown` does not mark the press used. ALL AVAIL and Changes have `makeEscWaits` for this; `FloatWin` has nothing. Older by reading.
- Change: the armed seat joins the list as an entry of its own. That also covers a seat armed before the window opened.

**H6. A leave running through two damaged weeks still says "this week's". RAN, fails (`keep.test.tsx` 1).**
- `unreadableWeekOf(named)` gives nothing when two weeks match. The trial's comment says "the first of them names the week", but it does not (D4273).
- Change: pass only the first refused day.

**H7. A box he can type in still deadens Escape, even untouched. READ (`bal.test.tsx`, not run).**
- Balances page, Calendar in front, a click in a figure box, nothing typed: Escape does nothing. This is row 12's fault one page over, and design 1.8 accepts it "as today".
- It is also **worse than today**: with a person's window open too, the older window used to close. Now neither does. The comment in `msq-escape-over-lw.test.tsx` ("the press is never lost between the two") becomes untrue. That test stays green because the box it finds is a picker.
- `sheetfocus.ts` now holds two different answers to "does this box own Escape": `ownEscape` and `typedBoxBehind`.
- Change: a box behind owns Escape only if `ownEscape` says so or it holds unsaved typing. This turns over the "box on the page BEHIND" case in `floatwindow.test`, so name it under D4303. Otherwise put it to him as left.

**H8. A drag across the move day: some ways out now lose the remark on every day. READ (`door.test.tsx`, not run).**
- Drag 15 and 16 Jul (149's from the 16th), type "Private", then start another drag or pick another squadron. By the code, the save is refused whole and a passing note shows. "Discard what you typed?" is not asked, because `wordsHaveHome` counts a stop as a home.
- Before, his home day at least kept the remark.
- Change: on ways out that cannot wait, count the words as lost when there is a stop, so he is asked. Or add this to his questions.

**H9. The one-day window's file cut changes sides. RAN at the store, fails (`move.test.ts` 2).**
- `setCell` now keeps the old files first, so the file he has just attached is the one dropped at 20, still in silence. Before, an old one went.
- That window has no read-back. Name it in [DOC-ONE-BUTTON], or keep this line out of R2 where the caller has no read-back.

**H10. 149's input naming 142's man first and ALL AVAIL second. READ (`both.test.ts`, not run).**
- A remark change is filed by the first name, so only 142's history should show it. That is question 2's kind, but question 2 asks only about a hand-over. Widen the question.

## 2. The five disagreements
1. **The crossing bid: Opus's is right.** D4279's sentence ends "or drag that day alone", and refusing would make that advice fail. Two limits:
   - D4279 was asked about Refuse only. "Every press stops" is marked an open reading in its row, so say so at the close.
   - H8 is this choice's cost.
2. **The second cross: by D4330's letter, Astra is right.** "Even after a tap that leaves his words unchanged" covers a first tap on Delete. The built way is safer for his words, and asking him is right. Until he answers, the closing report must call it a departure from a live ruling, not "as built".
3. **A held posting: dim is a fair reading,** because "so pressing runs it" cannot happen. But `postingWouldRun` also dims a posting that **failed once this session** (`PO_REFUSED`), and D4278 says due but not run stays lit. The plan does not mention that case.
4. **The counted table is fine for the Leave War but too narrow.** It watches `src/leavewar` and three files in `src/ui`, while R3 makes the list app-wide. Add `src/ui` and `src/tracker` with their counts.
5. **The 20-file limit later: acceptable, once H2 is in.**

## 3. Stage R3: what no named test covers
- **Never answers:** H3 and H7.
- **Answers twice:** H5.
- **Wrong order (READ, `older.test.tsx` not run):** `OpenDatesSheet.tsx` takes Escape first of all while exact days are being set, wherever the keys are. With the squadron list or the Calendar opened over it, the older thing closes first. The roll-call table would approve it as "only while there is one".
  - Change: the exact-days part joins the list, or asks it first.
  - `PersonWindow` and `GradesSheet` do the same with a half-typed figure; the design admits that but never ran it.
- **A real browser only:** an open drop-down picker. The list no longer steps aside for pickers, so one Escape may shut the drop-down and the window. Add to the walk: the grid's View picker, pulled down, with the Calendar up.
- **Any keyboard-holding sheet now silences every floating window.** The one to watch is the cancel-reason dialog, which answers Escape only in its reason box. With the keys on one of its buttons, nothing closes.
- **Held up on reading:** the Discard card, the Input window beside the squadron list, ALL AVAIL and Changes, the bell's list, and Move (it joins once per move).

## 4. What a builder would copy wrongly from the trial
- `changelines.ts` pairing (H1), `setCell` file order (H9), `unreadableWeekOf(named)` (H6), `waits: frontWin() !== id` (H3), `typedBoxBehind` (H7).
- `blockedwords.ts`: the "what next" words are printed only when the note is not about lost words. At a close, `lostWords` drops them. So new sentence 1 ("drag only the days he is this squadron's") and sentence 2 ("take a file off or add fewer") will not show at ✕.
- `wordskeeper.ts` still says "Drag only the days before it" and "can't go back into". The design says so too.
- **Changed tests:**
  - `flyrows`, `eventshort` and `fixread16` lose nothing I could find.
  - `escabove`'s rewrite must keep the case "keys in a page box: something still closes". Under the trial that answer changes, so "the same cases and answers" is not true for it.
  - **Not named in the plan (D4303):** `leavewar/ui/movestandard-synced.test.tsx`. See below.

## 5. Row 3: the right list
**The list already exists:** `absenceMovable` in `leavewar/state/store.ts`, which Move uses, one record at a time. Take from each dragged day every absence that is war-approved (`lw`) and a leave code, on a row the admin may change, **by its own id**. Never use `mainAt(...).id`: with a filed afternoon on top, that is the wrong record.

| On the day | Delete | Refuse |
|---|---|---|
| Two approved halves | both | both |
| Approved half and a half filed on the Inputs page | the approved one; the filed one stays and is not counted as skipped (`clearCells` already says so, W3-F3) | the approved one |
| Approved half and a medical, course or overseas duty | the approved one only | the approved one only |
| Approved half and an OIL award | the leave, and the awards the question named (D260) | the leave; the award stays |
| Approved half and a **waiting** bid on the other half | both | **the bid only, as today** |
| A day now another squadron's, or a locked week | the door's own answer, unchanged | the same |

- **The plan's words are too wide on the fifth row.** "Refuse takes every approved half" would also refuse leave he had approved, beside a waiting bid. `setBidStates` answers the waiting bid first on purpose; RAN, passes today (`putback.test.tsx` 3). Keep it.
- **Turned-over test:** `movestandard-synced.test.tsx` pins "the block offers Move and not Delete" for an approved half beside a filed half. That flips, with D260 as its ruling. If he would rather not, limit row 3 to two war-approved halves.
- **One list for all callers:** `deletableIn`, `clearCells`, `decidableIn` and `setBidStates`, which the one-day window also uses. Also `recordTakeable`, which still says no to one half of two.
- **Count days, not halves:** the doors count items, so two halves would read "2 decided" for one day.
- **Check after:**
  - the typed remark lands on nothing that was deleted, and on both refused halves;
  - one locked half stops or skips honestly;
  - one Undo brings both halves back with their own words and files;
  - Redo and reload; the history (one line a half), the bell and the balances;
  - several men in one drag; a member's view offers no more than before;
  - Move and the day's list unchanged.

## 6. D4182
I found nothing that must come out. R6's `logout.ts` work is comments only. Two cautions:
- The readers' "Stay" tests for row 11 will keep failing and must not be brought into the kept tests.
- The overnight-posting test survives the move, so it is right to keep.

## Also
Row 10: the same "Delete …?" question hangs from two places in `BidPicker.tsx` (about lines 1258 and 1639) with no Tab handling that I can see. Fix it in the shared card, or name those two.

## Smallest changes to the plan
1. R1: no pairing in a Move.
2. R2: the 20-file check covers a leave being sent back.
3. R2: name the first damaged week, and print the "what next" words at a close.
4. R3: "in front" means in sight.
5. R3: the armed seat joins the list.
6. R3: one answer to "does this box own Escape".
7. R4: exact days joins the list, and the table also watches `src/ui` and `src/tracker`.
8. R5: carry a refused draft over the new key, and use the row 3 table above with its turned-over test named.
9. H8: ask before words that cannot be saved are lost, or put it to him.

## What I ran, and what I did not
- **Ran:** `move` (2 fail), `keep` (2 fail), `putback` (1 fails, 2 pass), `esc` (2 fail, 1 control passes; its case F is H3 without the real presses), `hid` (2 fail).
- **Refused by the PC's lock on every try, so not run:** `bal`, `older`, `both`, `door`, `award`. Please run them before trusting H7, H8, H10 and the exact-days fault. `award` only prints what Delete and Refuse take today beside an OIL award.
- **Not checked:** type-check, build, any browser or phone, real layering, speed, Undo and Redo of H1, the trial's own test counts, and Astra's design beyond a keyword search.
- I changed nothing but my own scratch tests.
