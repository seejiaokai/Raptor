<!-- Saved whole from the fresh Fable designer's hand-back, chat 447, 16 Dec 26 (D4128: A2-2 came back, so a fresh Fable rethinks the design). The host has not yet checked it against the files. -->

# Round 15, second fix round — design and build plan (for Astra)

Model: Fable 5.2. I changed no project file and trial-built no fix, so every "passes after" below is reasoning for Astra to prove red-then-green. All four causes are confirmed by reading the branch. I ran one probe, `D:/r447c/raptor-port/src/zz-scratch-design/tells.test.tsx` (built by `make.mjs` beside it), which produced the finding below.

## For the host before Astra starts

1. **Fault 2 is wider and older than the brief says.** It needs no refused bid.
   - My probe moved approved leave on 20–21 Jul one day, with nothing on the 22nd. The bell said "Mon 20 Jul LL moved to Wed 22 Jul".
   - The gapped leave (20, 21, 23 moved one day) told him "Thu 23 Jul LL deleted" and "Mon 20 Jul LL deleted".
   - So every move of approved leave that lands partly on its own old days tells the member the wrong thing (D1142). That includes the commonest move, a multi-day leave shifted by a day.
   - It is a real fault for new data, so build it. It also deserves a §7.11 lesson, because earlier walks moved leave only clear of itself.
2. **Nothing here needs to go to him as a question.** One seen oddity is left alone on purpose and belongs with his open D1362 / D4115 questions. After a partial write the Remarks box still shows the opening words ("Trip") beside a grey line for the entry that still holds them. Nothing wrong is saved; it is display only.
3. **Join test and run test: do not merge them in this fix.** They are not the same rule.
   - `same()` in `doorApprove` compares filed leave rows and deliberately lets a bid with no till choice take its neighbour's (D953).
   - `reqRunKey` compares bid records and treats "no choice" and "ticked" as different.
   - Merging means changing the high-risk join with no failing test, and neither caused fault 1.
   - Instead Astra adds one agreement test (step 1d) that fails if the two drift on remarks or documents. The merge stays a filed tidiness item.

## Build order

| Step | Fault | Files | Review before next step (D4082) |
|---|---|---|---|
| 1 | A2-2 back (high) | `leavewar/ui/SelectSheet.tsx` | Yes: second attempt, and it writes saved data |
| 2 | Move's bell lines (high) | new `leavewar/engine/carried.ts`; `state/person-delete.ts`; `leavewar/state/store.ts` | Yes: touches a safety guard's helper |
| 3 | Lost "could not be saved" line (low–medium) | `leavewar/ui/BidPicker.tsx` | No |
| 4 | Redo across New Year (low) | `state/undo-wire.ts` | No |

Rules for every step, as last round:
- Red first, at the named assertion.
- Never weaken an existing assertion without naming it to the host.
- Delete each scratch test once its lasting copy is in.
- Add the new file to `docs/file-map.md`.

---

## 1. The drag window — what "the words he typed" means (A2-2, came back)

**Cause.** `SelectSheet.tsx`: `entries`, `prefill` and `entries.length` are worked out afresh from the records on every draw. The box (`words`) is filled once, as the window opens. `fillWords`, `fileDuty` and `keepWords` decide "did he type this?" by comparing the box with today's `prefill`.

The window outlives its own first write, because `Matrix.tsx` keeps it up after a partial write to show the note. That write replaces the refused bid, the entries now differ, and `prefill` turns empty. The untouched "Trip" then reads as typed. Close, Approve, Refuse, Move, a posting, a new drag (`flushRef`) and any second leave or CSE / OD press write it.

**Was the earlier plan's shape wrong? Yes, in one sentence.** It said the three functions could stay unchanged because "they read `entries.length` and `prefill`". That treated two live values as facts about the opening. The comparison was always fragile. Counting refused bids as entries made the entry list change under the open window, which exposed it.

**The rethought shape: the opening is a frozen fact, and each of the three parts is judged by itself.**

- **Remark.** His words are the box's trimmed text where it differs from the text the window opened with (`opened.words.remarks`, which the window already keeps for its "Discard what you typed?" count).
  - This gives the window one meaning of "typed": D3613's "differs from how it opened; typed and put back is not counted".
  - It holds for the window's whole life: opening, partial write, redraw, further presses, Close.
- **Documents.** The draft opens with none, so any file in it is one he added here. No opening value to confuse it with.
- **Till.** The draft holds a choice only once he turns the tick. Same.
- **Over one entry or several** is also an opening fact. Keep `several: entries.length > 1` in the same `opened` snapshot.
- A new drag remounts the window (its `key` in `Matrix.tsx`), and an applied Undo or Redo closes it (`goesAt="restore"`). So nothing else needs refreshing.

**Exactly what changes (`SelectSheet.tsx` only).**

- `opened` initialiser: add `several: entries.length > 1`.
- One local answer, used by all three: `const ownRemark = words.remarks.trim() !== opened.words.remarks.trim()`.
- `fillWords`: `opened.several && !ownRemark ? { ...words, remarks: '' } : words`. Over one entry at opening, its untouched words still go with the fill (the stretch is unchanged).
- `fileDuty`: `own = ownRemark ? words : { ...words, remarks: '' }`.
- `keepWords`:
  - `const t = ownRemark ? words.remarks.trim() : ''`.
  - Keep the first guard (`!t && !docs.length && till === undefined` returns).
  - Delete the second guard (`t === prefill …`); it is now covered.
  - Everything below it stays.
  - This also closes a second route I found: an untouched remark with a file added or the till turned was sent along with the file or tick.
- `prefill` stays for seeding the box. `listed` and the display stay live. Correct the comments above `fillWords` and `keepWords`.
- No store change. `decide`, Move, `postNow`, Post in, `closeKeeping` and `flushRef` all go through `keepWords`.

**Tests, red first** (lasting home `src/leavewar/ui/refusednote.test.tsx`, on its `refuse` and `drag` helpers).

a. From `zz-scratch-astra1/record.test.tsx` "closing after a partial fill must not copy Trip": "D4097 D1341: Close after a partial fill writes nothing he did not type — one Undo brings the refused bid back". Keep its Undo, Redo and reload assertions.

b. From `zz-scratch-astra2/routes.test.tsx`, both tests (pending, and approved with Auto-approve on): "D4097: an untouched remark is not written after a partial fill (pending / Auto-approve)".

c. New, each red today on the same set-up as (a):
- After the partial LL, press OL (a second leave press): the new bid's remark is still empty.
- After the partial LL, press Refuse, then in a twin test Move: the new bid's remark is empty. The Refuse case also checks one Undo.
- Untick till, partial LL, Close: the new bid has `till: false` and no remark. Pattern: `dragwords.test.tsx` "the till unticked…".

d. In `src/leavewar/reqwords.test.ts`, "D1346 D4097: the bids' run and the approved leaves' join agree". For remarks and for documents:
- two next-door bids differing only in that field have different `reqRunKey`s and approve to two leaves;
- identical ones share a key and approve to one.
- Till is left out, with a comment naming D953.
- This is green today. It is the drift guard, not a red test.

**Neighbours to keep, with their guards.**
- Typed words go everywhere and replace all (D1341): `dragwords.test.tsx` whole, and `refusednote.test.tsx` "typed Dentist".
- A box typed into and emptied changes nothing: `dragwords.test.tsx` line 195.
- One entry stretched keeps its words; two same-word entries leave the days between blank: `dragremarks.test.tsx` lines 32–51.
- A file added in the drag goes on every bid and war-approved leave at close (D3249).
- The Discard count: `g1-sheet-count-a.test.tsx`.
- Also must pass: `selectsheet.test.tsx`, `round3.test.tsx`, `nightwalk.test.tsx`, `otherunavail.test.tsx`, `src/ui/msq-guard-discard-lw-grid.test.tsx`.

**Rulings:** D4097 (the new request takes none of the refused bid's words; one Undo restores it), D1341 and D1362 (typed words replace all; one entry's words shown), D1346 (entries never join by themselves), D3613 (what counts as typed).

---

## 2. A Move's bell lines (high; D1142)

**Cause.** `leavewar/state/store.ts decisionTells`, the `lw.move` block. It pairs `lost` with `gained` after dropping every day held both before and after, then demands one distance.
- 20–21 moved to 21–22 leaves 20 against 22, so the line reads "moved to Wed 22".
- 20, 21, 23 moved to 21, 22, 24 leaves 20, 23 against 22, 24. The distances are 2 and 1, so no pairing is found and both fall through to "deleted".

It is the same mistake `_carriedDays` in `state/person-delete.ts` was just cured of.

**Should they share one helper? Yes.** Both ask the same question: given only the days before and after, which days did one shift carry, and where to? The mistake has now been made twice.

**Exactly what changes.**
- New pure file `leavewar/engine/carried.ts`: `carriedShift(before: ReadonlySet<string>, after: ReadonlySet<string>): Map<string, string>`, each moved day to its landing, empty where no single shift explains it.
  - The body is `_carriedDays`' loop moved whole. Same candidate order, same chain-following. It records `day → to` instead of only `to`.
- `state/person-delete.ts`: `_carriedDays(lost, gained)` becomes `new Set(carriedShift(lost, gained).values())`.
  - Same export, same results. The guard's behaviour must not change by one case.
- `decisionTells`: replace the `if (type === 'lw.move' && lost.size && lost.size === gained.size) { … }` block.
  - Group by the leave's notation. Keys are `date|notation`, so the notation is `k.slice(11)`.
  - For each notation in `lost`, call `carriedShift` on that notation's days in `LB` and in `LA`. These are the whole before and after sets, not the leftovers.
  - Accept a pairing only if every moved day that is not also held after is still in `lost`, and every landing not held before is still in `gained`. Then nothing a request line above already claimed is told twice.
  - For each pair push `{ d: 'moved', code, date: from, dest: to }` and delete the keys from `lost` and `gained`.
  - What is left falls to "deleted", as now.
  - The run-merging below is untouched. It already makes 20→21 and 21→22 one line and 23→24 another.

**Tests, red first.**
- `src/leavewar/m4bell.test.ts`:
  - From `zz-scratch-astra1/record.test.tsx` "Move should tell the member where leave went" (both cases): "D1142 D4069: leave moved onto its own old days, over a refused bid, tells him where it went — and again after Redo".
  - New red, no refused bid anywhere: 20–21 moved one day reads "Mon 20 – Tue 21 Jul LL moved to Tue 21 – Wed 22 Jul".
  - New red, the gapped leave: two lines, never "deleted".
  - New red, asked of `decisionTells` directly, as that file's last describe does: two half-day leaves of different halves moved together give one line each.
- New `src/leavewar/engine/carried.test.ts`: the mapping for the four `_carriedDays` cases already in `state/person-delete.test.ts`.
- Move `zz-scratch-fable/carried.test.ts` (the brute-force proof) in beside it.

**Neighbours to keep.**
- `m4bell.test.ts` line 147 (one day moved), line 236 (3–5 Feb to 10–12 Feb), line 248 (a bid moved), and its `decisionTells` describe.
- `state/person-delete.test.ts` unchanged and green.
- `deleteposting-restore.test.ts` (last round's A2-5).
- Also `deletednorow.test.ts`, `movestandard.test.ts`, `ui/movestandard.test.tsx`, `m4ride.test.ts`, `m4sec.test.ts`, `multi-sqn-fixread17.test.ts`.
- The refused bid a move replaces still raises no line of its own (D4097's reading, already built).

**Rulings:** D1142 (told when approved leave moves, one line a run), D4097 and D4069 (a Move replaces the refused bid), D1545 (the guard the helper serves).

---

## 3. The "could not be saved" sentence wiped by the press that raised it

**Cause.** `BidPicker.tsx`, the Duration `onClick`: `if (noteAt === 'top' || noteAt === 'leave') setNote('')`. `LeaveWords`' `onRefused` puts its sentence at `'leave'` too. The Remarks box saves on blur, so the Duration press that blurs it raises the sentence and then clears it.

**Design.** Give the words refusal its own place rather than a flag: a line about saving words is not a leave press's line.

**Exactly what changes (`BidPicker.tsx` only).**
- `noteAt` gains `'words'`.
- `onRefused` sets `'words'`.
- The two draw sites that test `noteAt === 'leave'` (about lines 1085 and 1101) also draw `'words'`: same spot, same look, same test id.
- The Duration handler's condition stays as it is, so it never clears `'words'`.
- In that handler, move the clearing line above the `flushWords()` call, so a refusal raised inside the same press is not cleared by it.
- The sentence still goes at the next press that sets a line, as before.
- No new words on screen. The drag window has no such line and is not touched.

**Tests** (home `refusednote.test.tsx`).
- Red: `zz-scratch-fable/leavewords-note.test.tsx` as it stands (LL and LL*), "D1307: the 'could not be saved' line survives the Duration press that blurred the box".
- Must stay green, unchanged: last round's "D4112 D2994: changing Duration retires the old below-zero line" and its two companions, in both windows.
- New guard: with the sentence standing, a leave press replaces it with that press's own line.
- Also must pass: `bidding.test.tsx`, `doubletap.test.tsx`, `freehalf.test.tsx`, `heldday.test.tsx`, `bidwords.test.tsx`, `msq-warfix-held-window-words.test.tsx`.

**Rulings:** D1307 (an approved leave's words are saved from this window), D2030 / D4112 (where a leave's line stands), the design guide's rule that a refusal is always said (D850).

---

## 4. Redo across New Year on Approvals

**Cause.** `state/undo-wire.ts requestLanding`: when the step brings no request back, it returns `removed`, the first changed cell of any kind. Here that is the refused 31 Dec. Last round's pending preference was given only to restored requests.

**Exactly what changes (that function only).**
- In the loop, also work out what the step took away: `const gone = other.filter(o => !restored.some(r => sameImage(r, o)))`.
- Keep `removedPending ??= landing` where `gone` holds a pending request.
- Return `target ? { …target, requestIds: ids } : (removedPending ?? removed)`.
- `first` and `pending` are untouched. `warDestination` still feeds the guard and the switch from this one answer.

**Tests** (home `src/leavewar/m4list.test.tsx`, beside last round's New Year tests).
- Red: `zz-scratch-fable/redo-newyear.test.tsx`, both routes (Delete, the Inputs writer), "D4006 D4013: Redo across New Year stays in the period of the request that waited".
- Guard: Redo of a step that removed only a refused bid behaves as today.
- Guard: last round's Undo tests unchanged.
- Also must pass: `m4page.test.tsx`, `undoland.test.ts`, `m4ride.test.ts`, `state/undo-wire.test.ts`, `src/ui/msq-guard-discard-warswitch.test.tsx`, `msq-guard-discard-undo-war.test.tsx`.

**Rulings:** D4006 (its Redo reading, the agent's and not yet told to him — name it in the report), D4013, D672.

---

## For the walk and the reads after

Re-walk at both sizes:
- A mixed drag left untouched through a partial write, then Close, Refuse, Move and a second leave press.
- The same with a typed remark, and with the till unticked.
- A two-day and a gapped approved leave moved one day, with and without a refused bid in the way. Read the member's bell, then Undo and Redo.
- A refused words-save followed by a Duration press.
- Redo across New Year on Approvals.

Lesson kinds for §7.11, if the host agrees:
- "A value recomputed on every draw used as the record of how a window opened; checked only up to the first write, never across a window that stays open."
- "A before-and-after pairing tested only where the two do not overlap."
