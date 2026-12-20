# Design and build plan — two pieces for the Leave War (chat 485's fresh Fable designer)

**Piece A:** D4242 "Drop it" — a Delete posting refuses none of his leave until the delete has run (replaces round-4 plan §3.6).
**Piece B:** [LW-DRAG-UNDO-DROPS-WORDS] — the drag window ("Selected days") loses typed words and a turned till at an Undo without asking.

- **Written against:** the anchors were last checked in commit `ebba687e4c` (stage 1c). Piece A was trialled on `c60ee1d94d`/`3a09f0d439` and again on the committed stage 1b; Piece B on both the pre-1b code and the committed stage 1b (`82a93cbd22`).
- **Nothing in the project was changed or committed.** All trials ran from copies under `D:\raptor-work\485\fable\` through a scratch test config that serves trial copies in place of the project's files.
- **Thinking level (D4227):** the one the host set at launch — I cannot read the setting from inside. I worked it as a high-risk design: every claim below marked "by run" was run before it was written.

---

## 0. For the host first

1. **Piece A works as the brief says, with one extra fix needed.** Gating the live door on "the delete has run" and removing the not-yet-run restore guard turns over exactly 16 unit tests (named in A.7) and nothing else in a 35-file ring.
2. **Point 4: yes, the wrong refusal of an Undo still happens for a man already deleted.** It is reachable now that stage 1b puts a bid and the words in one step. Shown by run in the realistic order (the press, then his delete, then Undo). The smallest safe fix is the third test in the Undo branch; by run it frees the two wrong cases and keeps the Undo of a send-back refused.
3. **The backlog's list of tests to turn over was wrong in three places.** `m4decide` and `m4page` do not turn over (their postings have run, or the door is stubbed). `engine/carried.test.ts` needs nothing. `ui/refusednote.test.tsx` does turn over and was not listed.
4. **Piece B: the earlier designer's shape is half right.** The second count is right for Undo and Redo, which cannot keep the words. It is wrong for the period switch and the open dates: those are his own presses, made before anything is restored, so the window can simply be closed by its own close first, which keeps the words. Asking "Discard what you typed?" there would be asking about words the app is able to save.
5. **Three more quiet losses found on the roll-call, all shown by run today:** the View box with fewer than two countable boxes, Logout, and the Open for bidding window. The first two are fixed by a keeping close. The third needs his answer (QB2).
6. **Only one existing test turns over for Piece B:** `msq-guard-discard-warswitch.test.tsx`, "D4005 Selected days closes by the restore without writing draft remarks into an existing bid".
7. **Not verified by run:** the held last admin (D306, D4247). My probe world could not build the fixture (a step answered "Only a master admin can do that"). It is verified by reading only, and is a required red-first test (A.6, T-A5).
8. **Nothing new appears on screen in either piece.** Piece A removes two refusal sentences. Piece B shows the already-approved "Discard what you typed?" card at more moments, and (if QB2 is answered A) hanging from one new control, the Open for bidding chip.

---

# PIECE A — D4242

## A.1 Cause

Today the live door `leavewar/sync.ts postingOutWhy` refuses a man's leave from his Delete posting's date as soon as the posting is **set** ("He posts out on …"), and in the past tense once the date has **arrived** (`postedOutBy`), whether or not he has been deleted. A second guard, `state/person-delete.ts postingRestoreProblem`, makes Undo and Redo agree with that for a man not yet deleted. D4242 removes the rule for every posting that has not run.

## A.2 The right shape

- One question decides everything: **has his delete run?** (`deletedMan`: his deleted mark on the people list, or the war's 'gone' mark.)
- The live door (`approveWhy` → `postingOutWhy`) and the restore guard (`deletedRestoreProblem` → `refusedFrom`) both already read `deletedMan`. So Approve, Approve all, the windows' Auto-approve, Undo and Redo agree by construction, including for a last admin whose Delete waits past its date: he is not deleted, so nothing is refused.
- The not-yet-run guard (`postingRestoreProblem`) and its three helpers have nothing left to do and go.

## A.3 Exact changes

**`src/leavewar/sync.ts`**

1. `postingOutWhy` becomes (as trialled):
```ts
function postingOutWhy(personId: string, date: string): string | null {
  if (!deletedMan(personId)) return null
  const w = getState().postOuts[personId] || getState().people.find(p => p.id === personId)
  if (!w || outcomeOf(w) !== 'delete') return null
  const from = postingOutFrom(personId)
  if (!from || date < from) return null
  return `He posted out on ${dayMon(from)}: refuse or delete it`
}
```
2. Delete `postingRefusedFrom`, `postingOutIds`, `postingRestoreWhy` with their comments.
3. Rewrite the comment above `postingOutWhy` (it states D1541 reading 1 and D1545) for D4242. The long history block above `postingOutFrom` stays as history. `refusedFrom`'s and `deletedMan`'s comments stay true as written.

**`src/state/person-delete.ts`**

1. Import line: drop `postingOutIds, postingRefusedFrom, postingRestoreWhy`.
2. Delete `postingRestoreProblem` and its comment block ("A DELETE POSTING NOT YET RUN").
3. `replaysApproval`: hoist `winsOn` and `covered` out of the Redo branch (they read only `changes` and `id`); the Redo branch uses them unchanged. The Undo branch's last two lines become:
```ts
  if (!takenDays().size) return false
  if (!(changes || []).some(ch => !!ch && ch.collection === 'inputs' && ch.op === 'put' && lwDays(ch.after) > 0)) return false
  /* …and only where the Undo leaves his war-approved leave holding a time it did not hold (D4242, A.4) */
  const had = winsOn('before'), has = winsOn('after')
  return [...has].some(([d, list]) => d >= from && list.some(([a, b]) => !covered(had.get(d) ?? [], a, b)))
```
4. `replaysApproval`'s head comment: drop the half about a posting not yet run.

**`src/state/undo-wire.ts`** — import becomes `import { deletedRestoreProblem } from './person-delete'`; in `restoreRefusal` remove `postingRestoreProblem(changes as any, dir, entry?.scope?.module, entry?.type) ||`; delete the three-line comment above it naming [LW-DELETE-POSTING-RESTORE].

**`src/undo/timeline.ts`** — comment only (the note on `restoreRefusal`'s `entry` names `postingRestoreProblem`).

**Importers, checked by search of `src`, `e2e`, `scripts`:** the three sync helpers are imported only by `person-delete.ts`; `postingRestoreProblem` only by `undo-wire.ts`; no test imports any of the four.

## A.4 Point 4 — the wrong refusal for a man already deleted

**It still happens.** The step: an approved half-day of his, and one press that places a bid on the other half and rewrites the approved half's remark (one step since stage 1b). Then he is deleted. Then Undo.

By run, on today's code:
| Case | Undo today |
|---|---|
| Delete posting dated 12 Jul, run 15 Jul; the day is 13 Jul (kept between date and run day) | refused, for good: "A later change touches the same thing and can't be undone." |
| Deleted on Admin → Users; a past day, 10 Jul | the same |
| Control: approved 13 Jul sent back, posting runs late, Undo | refused (rightly) |

Why: the Undo branch asks only "does it take a request off, and write war-approved leave for him from the refused day on?" The rewritten remark is such a write, though it approves nothing. The refusal is the kind decided once and kept, so the step is passed over for good and blocks the older steps under it.

**The fix** is A.3 item 3: also require that, on some day from the refused day on, his war-approved leave holds a time after the Undo that it did not hold before. It is the old answer and one more condition, so it can only let more through. What newly passes is exactly the Undo that adds no approved time on a refused day.

By run with the fix: both wrong cases go through (the bid is taken off, the remark is back to "Trip"); the send-back control is still refused; `deletednorow.test.ts` 44 passed, `state/person-delete.test.ts` 28 passed, `person-delete.wire.test.ts` 3 passed.

Redo needs nothing: by reading, the Redo of that step adds a pending bid and no approved days.

## A.5 What stays — each shown by a named test (all green on the trial with the fix)

In `src/leavewar/deletednorow.test.ts`:
- **A man deleted on Admin → Users, every door:** "Approvals' Approve is refused with the delete's words; no leave is written; Refuse still works"; "the bid windows' door refuses the same, with the same words"; "Approve all over a mixed list…"; "the live door, for comparison: Auto-approve on his past day after his delete lands pending".
- **Undo and Redo for him:** "(a) approve, Undo, delete him, Redo: refused"; "(b) approve, the second tap sends it back, delete him, Undo: refused"; "Approve → Refuse (D1428), then delete him, Undo: the approval is not put back".
- **A Delete posting that has run:** "the live door, for comparison: after the posting ran, his day before the date approves"; "the live door, for comparison: his 13 Jul refused, his 10 Jul approved"; "the posting's own date, 12 Jul: refused live and on Redo; 11 Jul approves"; "Redo of an approval of his 13 Jul after the posting ran: refused"; "Undo of a send-back of his 13 Jul after the posting ran: refused"; "Redo of a place-and-approve on his 13 Jul: refused".
- **Moves agree with Move:** "D1545 D4069 — Redo carries approved leave onto the refused 13 Jul after the posting ran late"; "moved 10 → 13 Jul, Undo, the posting runs late, Redo: the move goes back".
- **Nothing the delete erased comes back:** "an input of his lengthened past his cutoff, Undo, he is deleted, Redo: refused".

In `src/leavewar/deleteposting-restore.test.ts` (the 12 that stay green): "the Delete posting has RUN (dated before today): he is deleted, and the Redo is refused"; "a SANS posting keeps his leave (D283)"; "an Overseas Sqn posting, or one stored with no outcome…refuses nothing"; the three "D1545 D4069" move tests and the block-move tests.

Locked week, a medical or leave holding the hours, and another squadron's day are untouched code (`m4decide` 95, `m4list` 107, `multi-sqn-fixread13` 31 passed on the trial).

## A.6 Tests to write red first

| # | Home | Test | Fails today because |
|---|---|---|---|
| T-A1 | `deleteposting-restore.test.ts` | Delete posting set for 18 Jul, not run: Approve of his 20 Jul bid approves | door answers "He posts out on 18 Jul: refuse or delete it" |
| T-A2 | same | approve, Undo, Delete posting set, Redo: goes back | "Can't redo that — Ranger posts out on 18 Jul…" |
| T-A3 | same | approve, sent back, Delete posting set, Undo: the approval comes back | the same sentence, "undo" |
| T-A4 | same | place-and-approve (Auto-approve on) after the posting is set: lands approved, no "kept pending" | lands pending with the reason |
| T-A5 | `postout-outcomes.test.ts`, beside "delete: the last admin of his squadron is not deleted" (its fixture makes the held state) | Hunter's Delete dated in the past waits; his bid on a day after the date: Approve approves, Undo sends it back, Redo approves again; then another admin can sign in, the posting runs, and all three are refused for days from the date | Approve answers "He posted out on …" while he is not deleted. **Not run by me** — see 0.7. |
| T-A6 | `deletednorow.test.ts` | the two A.4 cases in the realistic order, through the store's own one-step press (`warPress`): Undo goes through, the bid off, the remark back | Undo refused |
| T-A7 | `deletednorow.test.ts` | pin: approved 13 Jul sent back, posting runs late, Undo: still refused; and the same-day swap (afternoon approved in exchange) still refused | passes today — a guard for the fix |
| T-A8 | `state/person-delete.test.ts` | `deletedRestoreProblem` directly on a hand-made step: remark-only change beside a taken request → null; an added half → the sentence | first half fails today |
| T-A9 | `deleteposting-restore.test.ts` | pin: the posting comes due with the app open and the first press is Approve of his day after it: no leave is written and he is deleted | passes after the change (by run: the press answers "Couldn't decide that…", nothing written). A safety pin, not red-first. |

Where it is cheap, give each turned-over scenario a tail: run the posting, and show the same press is then refused.

## A.7 Existing tests to turn over — by run, on the trial

- **`deleteposting-restore.test.ts` — 12:** "after a Delete posting is set, Approve refuses his day from its date…"; "approve, Undo, post him out (Delete), Redo: refused…"; "the posting taken back…"; "the posting moved LATER…"; "the posting's outcome changed from Delete to Overseas Sqn…"; "a place-and-approve (Auto-approve on)…refused"; "an approval of two days, one each side of the date: refused whole"; "D4069 — a refused AM really approved in exchange for a PM is no Move"; "Undo, the Delete posting set, Redo: refused — the morning is not approved"; "the same-day mixed step…Undo: refused"; "Approve, then Refuse (D1428), the Delete posting set, Undo: refused"; "approve, the second tap sends it back, post him out (Delete), Undo: refused". Each becomes "goes through"; the file's head comment is rewritten.
- **`ui/msq-s4-reads.test.tsx` — 3:** the two "R3b" tests become "lands approved, nothing kept pending", as their Overseas twins beside them. "Approve refused ("not approved: He posts out…"), then ⋯ → Post out" needs another reason for its refusal (a locked week) to keep its purpose.
- **`ui/refusednote.test.tsx` — 1 (missing from the backlog's list):** "D4090 — a Delete posting's day, where the new bid really lands pending". Re-seat on a locked week, the door's other reason to keep a placed bid pending.
- **`e2e/leavewar.spec.ts` — 2 browser tests, read not run:** "…the reason it stays pending is on screen (R3b)" and "the 'kept pending' note is said once… (R3c-2)", with the comment block above `PO_DATE`. R3b becomes the approved twin; R3c-2 needs a locked week or is retired with its reason.
- **Do not turn over (the backlog said they would):** `m4decide.test.ts` (95 passed) and `m4page.test.tsx` (83 passed). Tighten their `post(s|ed)` patterns to "posted" and reword the titles "once it has run". `engine/carried.test.ts` (16 passed): titles only.

## A.8 Screen lines, comments and documents that still say the old rule

- **Screen:** two sentences stop appearing — "He posts out on <date>: refuse or delete it" (Approvals, the day's list, and the windows' "kept pending — …" note) and "Can't undo/redo that — <callsign> posts out on <date>, so leave from that day can't be approved". "He posted out on …" and "Posted out — refuse or delete it" stay for a deleted man. The Approvals line's tag ("posting out 18 Jul · auto delete") is unchanged and now sits beside a working Approve.
- **Code comments using the dropped sentence as their example:** `leavewar/state/store.ts` (three, near `placeApproved` and the decide door), `ui/BidPicker.tsx` (four), `ui/Matrix.tsx` (one), `ui/SelectSheet.tsx` (three), `engine/carried.ts` (cites D1545). Comment-only; `store.ts` and `SelectSheet.tsx` are in the other session's hands, so batch them with its next commit.
- **Test titles citing D1545:** `state/person-delete.test.ts` "D1545 D4069 — days carried…", `m4page.test.tsx` "D4013 D1545 — a blocked approval…", `ui/wholeleave.test.tsx` comment.
- **Documents:** `docs/ui-contracts.md` (the line naming "the three restored browser tests… R3b, D1541's and R3c-2"); `docs/file-map.md` (the `engine/carried.ts` row citing D1545, the rows for `person-delete.ts` and `deleteposting-restore.test.ts`, and a dated line for this change); `OUTSTANDING.md` [LW-UNDO-LANDING-GAPS]' D4242 paragraph (correct its test list as in A.7); the round-4 plan's §3.6 and stage 3 (mark overtaken by this plan). `docs/handpass/**`, `docs/superpowers/**`, `docs/archive/**` hits are history and stay.
- **The rulings pages already state D4242.** Only their "not built" marks change, and those lines are Astra's (D4037).

---

# PIECE B — [LW-DRAG-UNDO-DROPS-WORDS]

## B.1 Cause

- The window hands the guard one count: what a **door** would lose. A door closes the window by its own close, which saves one man's remark, till and files onto the bids and war-approved leave of his days. So over days that hold an entry, those three boxes count as zero. That is right for doors.
- An applied Undo or Redo is not a door. It drops the picked days by the restore's own signal (`Matrix.tsx`, the effect on the open dates, the period and the restore counter) and may not call the window's close: by run, a close made after the restore writes the draft onto whatever the restore left.
- So the Undo's question read a count of 0, asked nothing, and the restore dropped the window with the words (N1; by run: no card, the bid still "Old", "Family trip" stored nowhere).
- The same drop-without-keeping is reached by three presses of his own that never needed to drop anything: the View box when the door count is under two, Logout, and the Open for bidding window.

## B.2 The right shape

1. **A second count, for the Undo's and Redo's question only:** "what an exit that cannot keep would lose" = the door's count plus the draft a close would still save (remark, till, a file added), less what a press of this window has already saved. Read by the step question for a sheet a restore drops, including an Undo that lands in another period (D4005). Keep editing: the Undo is not made. Discard: the Undo is made, the restore drops the window, nothing is written.
2. **Every press of his own that would drop the window closes it first by its own close,** as every squadron door already does. Then the door's count is true there. This covers the period switch (all six callers go through `askWarSwitch`; the new-period Create through `askOtherSheets`) and Logout.
3. **Correction to the earlier shape:** the period-switch and open-dates questions do **not** read the second count. Evidence: today, when the View box does ask (two countable boxes) and he answers Discard, the window is already closed by its own close and the words are saved. Only the not-asked path dropped them (by run: the bid kept "Old"). By his D1339 and D4240 the window's close saves the words; D3613 says a box whose window keeps its words never counts. QB1 puts this reading to him if the host wants it confirmed.
4. **Open for bidding (admin):** close "Selected days" as the window opens, asking first only by the door's count. Needs his answer (QB2); built last.
5. **Fewer than two boxes still closes quietly (D3613). A file added always asks.**

## B.3 Exact changes (as trialled)

**`src/state/guard.ts`**
```ts
export type WarSheet = { showOnly: boolean; close: () => void; key?: object; count?: () => FormCount | null; lost?: () => FormCount | null; goesAt?: 'restore'; closeOnSignOut?: boolean }

/** what the Undo's question weighs for this sheet: for one every applied Undo or Redo drops, what an exit
 *  that cannot keep would lose — its `lost` count where it hands one — else its own count */
export const warSheetLostAtRestore = (c: FormCount): FormCount => {
  const s = sheetOf(c)
  if (s?.goesAt !== 'restore') return c
  try { return s.lost?.() ?? c } catch { return c }
}
/** the picked-days panel closed by its own close — which keeps its words — before a press of his own that would drop it */
export function closeWarPicked(commit: (fn: () => void) => void = fn => fn()): boolean {
  for (const s of sheetsNow().filter(x => x.goesAt === 'restore')) commit(() => s.close())
  return !sheetsNow().some(x => x.goesAt === 'restore')
}
```
- One deliberate difference from the trial: on a throw, return `{ boxes: c.boxes, always: true }` (asked, never lost silently — the rule the handed-in judges follow). Give it a unit test.
- Correct `closeWarWork`'s comment: skipping the picked-days panel is right for the Undo's landing only; his own switch has closed it already.

**`src/ui/guard.ts`**
- `formsAtRisk(skip, which, weigh = (_row, c) => c)`; the filter becomes `countAsks(row, weigh(row, c))`. The entry pushed stays `{ row, count: c }`, so the card's name and Keep editing still find the window by its own count.
- `stepAtRisk`: `for (const f of formsAtRisk(skip, undefined, (row, c) => (row.id === 'lwsheet' ? warSheetLostAtRestore(c) : c)))`. The `lwsheet` line below it is unchanged. Still never in `after`.
- Import `warSheetLostAtRestore`.

**`src/leavewar/ui/Sheet.tsx`** — new prop `lost?: () => FormCount | null`; `const lostRef = useRef(lost)` kept current in a layout effect beside `countRef`; the mark gains `lost: () => lostRef.current?.() ?? null`.

**`src/leavewar/ui/SelectSheet.tsx`** — four small hunks; anchors stand in `ebba687e4c`:
```ts
const kept = useRef<{ t: string; till: boolean | undefined; docs: readonly string[] }>({ t: '', till: undefined, docs: [] })   // after wroteTill

const carried = () => ({ t: …, till: …, docs: nPeople === 1 ? words.docIds : [] })        // one field added

const remember = (c: ReturnType<typeof carried>) => {
  if (c.t) wroteOwn.current = true
  if (c.till !== undefined) wroteTill.current = true
  kept.current = { t: c.t || kept.current.t, till: c.till ?? kept.current.till, docs: [...new Set([...kept.current.docs, ...c.docs])] }
}

const lost = (): FormCount | null => {                                                     // after `count`
  if (nPeople !== 1 || !wordsKeptOn(sel.cells)) return null
  const c = carried()
  const docs = c.docs.some(id => !kept.current.docs.includes(id))
  const n = (c.t && c.t !== kept.current.t ? 1 : 0) + (c.till !== undefined && c.till !== kept.current.till ? 1 : 0) + (docs ? 1 : 0)
  return n ? { boxes: count.boxes + n, ...(docs || count.always ? { always: true } : {}) } : null
}
```
and `<Sheet … count={count} lost={lost} goesAt="restore" closeOnSignOut>`. `lost` is called when the question is asked, never at a draw, so no ref is read during a draw (React Doctor).

**`src/leavewar/ui/sheetask.ts`**
```ts
const keepPicked = (): void => { closeAsADoor(() => { closeWarPicked(flushSync) }) }
```
- `askWarSwitch`, the not-asked path: `if (!a) { if (differs) keepPicked(); go(pass); return }`.
- `askOtherSheets`, the not-asked path: `if (!risk.length) { keepPicked(); return null }`.
- New `askPicked(at, go)` (for QB2): the risk is `warSheetCounts().filter(c => warSheetGoesAt(c) === 'restore' && sheetCountAsks(c))`; none → `keepPicked(); go()`; else the card at `at`, and on Discard `keepPicked(); go()`. Forms named as `askOtherSheets` names them.
- Imports: `warSheetGoesAt, closeWarPicked`.

**`src/leavewar/ui/Chrome.tsx`** (QB2, last step) — the chip: `onClick={e => { if (role === 'admin') askPicked(e.currentTarget, () => setPicking(true)); else setPicking(true) }}`. A member's chip opens his read-only list and leaves his window alone.

**`src/leavewar/ui/Matrix.tsx`** — comment only, on the dropping effect: after this change it is reached with typed work only by an applied Undo or Redo (asked first) and by a change he did not press.

## B.4 Every exit of the window — today and after

"Words" = one man's remark, till and added files over days that hold a bid or war-approved leave. "Other boxes" = Duration, Grant OIL's reason, giver and amount, the posting's outcome and dates; and the words too where his days hold no entry.

| # | Exit | Today | After |
|---|---|---|---|
| 1 | Head ✕, Escape, a click on a grid day | asks at two other boxes; words kept | same |
| 2 | A press in the window that goes through (a leave, Approve, Refuse, Delete, Grant OIL, CSE/OD/Attach/Other, Post out, Post in) | words saved with it (D4240) | same |
| 3 | Move… | words saved, then it closes | same |
| 4 | Another squadron picked, the member-view switch, another squadron's bell line, an Undo that changes the squadron | asks at two other boxes; closed by its own close: words kept | same |
| 5 | A page change within the squadron; the war's Approvals, Balances, Rearrange and OIL tabs | the window stays | same |
| 6 | Applied Undo or Redo, same period, from the Leave War or another page | asks only at two other boxes; otherwise **drops the words quietly** | asks when two boxes would be lost, the words counted; Discard drops, nothing written; under two, quiet |
| 7 | Undo or Redo landing in another period (D4005) | as 6 | as 6 |
| 8 | Undo or Redo of mission roles alone | the window stays | same |
| 9 | The View box to another period | asked: Discard closes by its own close, words kept. Not asked: **words dropped quietly** | not asked: closed by its own close first, words kept |
| 10 | Approvals' "+N pending in <period>", the clash line, a bell line into another period, the schedule's "Create the period" | as 9 (one helper) | as 9 |
| 11 | The new-period window's Create | as 9 | as 9 |
| 12 | Logout | asked: words kept. Not asked: the window is not closed, **words dropped quietly** | closed by its own close while he is still signed in: words kept |
| 13 | Open for bidding (admin): the chip, then a month tapped or dragged, Apply, Close stretch | **nothing is ever asked; the first change drops everything**, two other boxes included | QB2 answer A: at the chip, asked by the door's count, then closed by its own close; words kept |
| 14 | A new drag on the grid; a drag on the Events or Required row | words kept; **other boxes dropped with no question even at two** | unchanged — found, not fixed (§F1) |
| 15 | A change he did not press (another admin's open dates or period; the shared database) | dropped, nothing asked | same (D3413's reading) |

By run today: rows 1, 6 (both pages), 7, 9, 12, 13, 14. By run on the trial: 1, 6, 7, 9, 12, 13. Rows 2–5, 8, 10, 11, 15 by reading, and by their existing tests staying green on the trial.

## B.5 The count after stage 1b's memory

- 1b's `wroteOwn` and `wroteTill` say only **that** the window has saved words. The count needs **what** it saved, or everything typed would count forever after the first saving press. Hence `kept`, filled in `remember`.
- By run on the committed 1b, a real partial press (approved LL on 20 Jul, the window over 20–21 Jul, "Family trip" typed, till turned, OL pressed; the window stays):
  - before the press: door's count 0, second count 2;
  - after the press: second count 0, and an Undo asks nothing — it takes back the OL and its words together (D4240), and Redo puts both back;
  - typed again and the till turned again: second count 2, the Undo asks;
  - put back to what the press saved: 0 again.
- Reading to note: words a press saved are not counted even when the Undo is of that very press. They go back with it by D4240 and return on Redo.

## B.6 Tests to write red first

| # | Home | Test | Fails today because |
|---|---|---|---|
| T-B1 | `src/ui/msq-guard-discard-undo-war.test.tsx` | N1: bid "Old" on 20 Jul, an unrelated newest step, the window over 20–21 Jul, "Family trip" typed, till turned, Undo → the card, second line "Selected days" | no card; the step is undone and the window gone |
| T-B2 | same | …Keep editing: nothing undone, the box still "Family trip". Undo again, Discard: undone, window gone, **the bid still "Old", "Family trip" stored nowhere**, Redo works | follows T-B1 |
| T-B3 | same | Redo asks the same | no card |
| T-B4 | same | one box only (the remark): no card, the window closes (D3613) | passes — a pin |
| T-B5 | same | a file added, nothing else, over a bid: Undo asks | no card |
| T-B6 | same | Undo pressed from the Inputs page: asks | no card |
| T-B7 | `src/leavewar/ui/dragpress.test.tsx`, beside "a partial fill carries the words onto the skipped leave in the same step" | after that press `warSheetLostAtRestore(warSheetCounts()[0])` equals the door's count; typed again and till turned: two more | the function does not exist; then the count |
| T-B8 | `src/ui/msq-guard-discard-warswitch.test.tsx` | View box, words and till over a bid: no card, the period changes, **the bid holds "Family trip" and the till** | the bid keeps "Old" |
| T-B9 | same | the same at the new-period Create | the same |
| T-B10 | `src/ui/msq-guard-logout.test.tsx` | Logout, words and till over a bid: no card; after sign-out the bid holds them, saved as his change | the bid keeps "Old" |
| T-B11 | `src/ui/msq-guard-discard-lw-grid.test.tsx` (QB2) | admin taps the chip: words kept, the window opens. Two boxes with nowhere to go: the card at the chip; Keep editing opens nothing; Discard closes the panel and opens the window. A member's chip leaves his window open | today nothing closes or asks |
| T-B12 | `src/ui/msq-guard-rollcall.test.ts` | every `<Sheet` in `src` carrying `goesAt="restore"` also carries `lost=` and `closeOnSignOut` | SelectSheet carries neither |
| T-B13 | `src/ui/msq-guard-count.test.tsx` | a planted sheet whose `lost` throws is asked about | new |

## B.7 Existing tests to turn over

- **One, by run on both trial shapes and on 1b:** `msq-guard-discard-warswitch.test.tsx`, "D4005 Selected days closes by the restore without writing draft remarks into an existing bid". It pins the quiet loss (count `[1]`, no card). After: the card comes; Keep editing undoes nothing; Discard changes the period. Its last assertion (the bid's remark still empty) stays — it is the no-write-after-restore guard.
- Everything else stayed green on the final trial (B.9).
- The N1 probe under `docs/superpowers/briefs/2026-12-17-n1-undo-drops-drag-words/` is evidence and stays.

## B.8 Documents

`docs/file-map.md`: the rows for `state/guard.ts`, `ui/guard.ts`, `ui/sheetcount.ts`, and a dated line. The backlog item, archived by the script once live. The round-4 plan §4's last row ("N1, filed, not this round") marked done here.

---

## 1. Build order, and which steps the host reviews

Piece A and Piece B share no file and can be built in either order.

| Step | What | Host review |
|---|---|---|
| A1 | T-A1 to T-A8 red; the 12 + 3 + 1 turned over in the same commit as A2 | — |
| A2 | `sync.ts`, `person-delete.ts` (the removals), `undo-wire.ts`, `timeline.ts` comment | **Yes** — a safety guard is removed; check the deleted-man tests of A.5 still pass and T-A5 is real |
| A3 | `replaysApproval`'s third test (the hoist) | **Yes** — the deleted man's guard; T-A7 and T-A8 must be green |
| A4 | the browser tests, comments, documents | — |
| B1 | T-B1 to T-B7, T-B12, T-B13 red | — |
| B2 | `state/guard.ts`, `ui/guard.ts`, `Sheet.tsx`, `SelectSheet.tsx` (`kept`, `lost`); turn over the D4005 test | **Yes** — the guard seam every form shares |
| B3 | `sheetask.ts` keeping close at a period switch; T-B8, T-B9 | — |
| B4 | `closeOnSignOut`; T-B10 | — |
| B5 | the Open for bidding chip; T-B11 — only on his answer to QB2 | — |
| B6 | comments, documents | — |

Before A2 and B2 the host checks what it promised chat 486 about shared files. `SelectSheet.tsx` was still being committed to by the other session while I worked (stage 1c landed at the end).

## 2. What is NOT changed

- Every refusal for a man whose delete has run; the whole refusal of a man deleted on Admin → Users; a locked week, a medical, leave holding the hours, another squadron's day; Move and its Undo and Redo; Refuse.
- `postedOutBy` and the Approvals line's tag; the posting sheets; when a Delete posting runs and what it clears.
- The door's count of the window; what Discard does at a squadron door (its own close: the words are saved, the other boxes go); the card's words; Keep editing; the quiet close under two boxes.
- The dropping effect in the grid; the rule that nothing is written after a restore.
- A new drag replacing the window (§F1); a change he did not press.

## 3. Re-walk rows

Piece A (Leave War, admin; a phone and a desktop):
1. Delete posting set for a later date. Approvals: Approve a day after the date → approved, no refusal line; Approve all includes it.
2. The same man, the one-day window and the drag window with Auto-approve on: the leave lands approved, no "kept pending" note.
3. Approve, Undo, Redo around setting the posting: all go.
4. Let the posting run: his leave from the date is gone; a leftover bid on a kept day refuses with "He posted out on …"; Refuse and Delete still work.
5. A man deleted on Admin → Users with a leftover bid: "Posted out — refuse or delete it" in every door.
6. The A.4 step, then his delete, then Undo: goes through.

Piece B:
7. N1 on a desktop and a phone: the card, Keep editing, Discard, Redo.
8. The remark alone, then Undo: closes quietly.
9. A file added, then Undo: asks.
10. A partial press, then Undo: nothing asked, the press and its words back together; Redo.
11. Typed over a bid, then the View box, the Approvals "+N pending in…" link, and the new-period Create: the words are on the bid afterwards.
12. Logout with words typed: sign in again, the words are on the bid.
13. (QB2) The Open for bidding chip, with words over a bid and with two boxes that have nowhere to go.
14. Undo pressed from the Inputs page with words typed.

**Kinds of lesson to check at sizing:** a count that is right for one kind of exit and wrong for another; two doors meant to agree (the live Approve and the restore); a refusal said in another step's words; an exit nobody listed.

## 4. Questions for him

**QA1 — the open reading of D4242 (the plan builds answer A).**
When it happens: rarely — a squadron's last admin is posted out with Delete and no other admin can sign in yet.
Example: Hunter is 142's only admin. His Delete posting is dated Sun 12 Jul. It cannot run until another admin can sign in, so on Wed 15 Jul he is still signed in. He approves his own leave for Mon 20 Jul.
- **A (recommended):** it approves. Nothing is refused until the delete actually runs, which then clears his leave from 12 Jul. This is the rule's own wording, "unless Delete has run".
- **B:** refused from 12 Jul, the date itself, with "He posted out on 12 Jul: refuse or delete it" — while he is still there.

**QB1 — my reading; put to him only if the host doubts it.**
When it happens: often — an admin types in the drag window and then changes the year.
Example: Saber (admin) drags Ranger's (member) 20–21 Jul, which hold a pending LL with the remark "Old". He types "Family trip", turns the till tick, then picks JAN – DEC 27 in the View box.
- **A (recommended, built):** the window closes and saves "Family trip" and the till on the bid, as its ✕ does. Nothing is asked.
- **B:** "Discard what you typed?" comes first, and Discard throws the words away.

**QB2 — needs his answer before step B5.**
When it happens: occasionally — an admin has the drag window open and goes to change the open dates.
Example: the same typed window. Saber taps the "Open for bidding" chip. Today the window opens over the panel, and his first month tap closes the panel and drops everything in it without a word.
- **A (recommended):** as Open for bidding opens, "Selected days" closes the way its ✕ does — the words saved on the bid. The question comes first only if two boxes with nowhere to go would be lost, hanging from the chip.
- **B:** the panel stays until a date really changes, and the question hangs from the month tapped, inside the other window.
- **C:** leave it as today.
The card is the approved one. Under A it hangs from a control it has not hung from before; a picture of the real app comes with the evidence. He should say if he wants a drawing first (D1625).

## 5. Found, not fixed — for the host to file

- **F1.** A new drag on the grid, or a drag on the Events or Required row, replaces the window with no question even when two boxes with nowhere to go are lost. By run: two boxes, a new drag, no card, a fresh empty window. Reads against D3349.
- **F2.** Keep editing at an Undo pressed from another page leaves him on that page; the window stays out of sight on the Leave War. By run, on today's code. D3413's card 142 A says Keep editing scrolls the form back into view.
- **F3.** When an Undo is rightly refused for a deleted man, the sentence shown is "A later change touches the same thing and can't be undone." — the older step's sentence, not the delete's. By run; today's behaviour.

## 6. What I ran, and what I only read

All through `D:\raptor-work\485\fable\vt.config.ts`, one file a process, never more than two processes. One run was refused once by the PC lock (the host's own test run) and retried later.

**Piece A, by run**
- Harness check on today's code: `deleteposting-restore.test.ts` 24 passed.
- Trial (the A.3 changes without the third test): `deleteposting-restore` 12 failed / 12 passed; `deletednorow` 44; `m4decide` 95; `m4page` 83; `ui/msq-s4-reads` 3 failed / 18; `engine/carried` 16; `state/person-delete` 28; `undo/timeline` 26; `ui/wholeleave` 33; `ui/refusednote` 1 failed / 76; `ui/postout-date-delete` 17; `onedoor` 35; `postout-outcomes` 34; `d2328-read` 16; `postout-takeback` 31; `ui/msq-s4-posting` 16; `whoplaced` 30; `changelines-lw` 41; `m4bell` 60; `ui/round3` 83; `undoland` 26; `undoaudit` 30; `sync` 24; `m4list` 107; `person-delete.wire` 3; `ui/bidding` 23; `ui/selectsheet` 25; `ui/nonmodal` 19; `multi-sqn-fixread13` 31; `allavail-sans-posted` 30 + 1 expected fail.
- With the third test added: `person-delete` 28, `deletednorow` 44, `deleteposting-restore` the same 12, `person-delete.wire` 3, `m4decide` 95. Again on the committed 1b: `deleteposting-restore` the same 12, `deletednorow` 44, `person-delete` 28, `msq-s4-reads` the same 3, `refusednote` the same 1.
- Probe `probes-lw\a4.test.ts`: the A.4 cases in both half orders and both press orders, on today's code and on the trial; a Delete posting whose date arrives with the app open (today: "He posted out on 18 Jul…" while he is not deleted; on the trial the press writes nothing and he is deleted).
- `ui/dragwords` failed 2 and `ui/dragpress` failed 4 at different moments, with and without my trial: they were the other session's uncommitted test edits running against the committed window. `dragwords` was 49 passed once 1b was committed.

**Piece A, read only:** the held last admin; the two browser tests; every comment and document in A.8.

**Piece B, by run**
- Probe `probes-ui\b1.test.tsx` (18 cases): on today's code, on a first trial shape, on the plan's shape before 1b, and on the plan's shape over the committed 1b (18 passed, logs under `out\`).
- First trial shape, 17 files: only the D4005 test failed (`warswitch` 1 failed / 125).
- The plan's shape, 25 files: `msq-guard-discard-undo-war` 8; `g1-sheet-count-a` 19; `g1-sheet-count-b` 25; `msq-guard-logout` 28; `-discard-newperiod` 7; `-discard-lw-grid` 13; `nonmodal` 19; `-rollcall` 82; `-count` 28; `chrome` 16; `window` 37; `scrim` 38 + 3 skipped; `phonehead` 39; `settingssheet` 39; `deciding` 39; `doubletap-more` 30; `selectsheet` 25; `-discard-names` 21; `-discard-lw` 62; `-discard-undo` 28; `-doors-undo` 22 + 1 todo; `-discard` 24; `-doors` 125 + 1 todo; `-pagedoor` 41; `-discard-warswitch` 1 failed / 125 (the D4005 test; this file ran after the rebuild on 1b).
- On the committed 1b with the plan's exact SelectSheet hunks: `dragwords` 49; `warpress` 7; `selectsheet` 25; `g1-sheet-count-a` 19; `-discard-undo-war` 8; `-logout` 28; `-discard-lw-grid` 13; `-rollcall` 82.

**Piece B, read only:** the squadron doors (row 4), the Approvals link, the clash line, the bell line and the schedule's "Create the period" (one helper, covered by the existing roll-call tests); a real browser; a phone. The `always: true` on a throw (B.3) differs from what was run.

**Not run at all:** the whole suite, a build, a browser test, a preview.

## 7. The scratch folder

`D:\raptor-work\485\fable\` holds: the trial builders (`mk-a.mjs`, `mk-a4.mjs`, `mk-b2.mjs`, `mk-b3.mjs`; `mk-b.mjs` is the first, superseded shape), the trial copies (`new\`), the committed copies served under them (`base\`, and `base-before-1b\`), the two probes (`probes-lw\a4.test.ts`, `probes-ui\b1.test.tsx`), every run's output and probe log (`out\`), `run-list.sh`, `vt.config.ts`, four git copies of the two shared files, and three small helper scripts.

**The `node_modules` link I made there is removed** (the link only; the project's own folder counted 96 entries before and after). To run the probes again, recreate it as a junction to `raptor-port\node_modules`, and unlink it before the folder is ever deleted.

The scratch config ran the project's `scripts/pc-record.mjs` as its global set-up on every run, as the project's own config does.

## The host's check of this plan (chat 485, 20 Dec 26)

- Read against the code at `ebba687e4c`: `postingOutWhy`, its three helpers and their only importers, `restoreRefusal`, `replaysApproval`, `stepAtRisk`, `askWarSwitch` and `askOtherSheets` stand as the plan says. Both shapes hold.
- **QA1** is an open reading of D4242 (its full row). Built as its own rule sentence reads ("unless Delete has run"), marked `READING D4242`, and put to him. Chat 486's talk with him on a last admin's handover may remove the case.
- **QB1** is not asked: D1339 and D4240 already say the window's own close saves the words.
- **QB2** goes to him with pictures before step B5. B1 to B4 do not wait for it.
