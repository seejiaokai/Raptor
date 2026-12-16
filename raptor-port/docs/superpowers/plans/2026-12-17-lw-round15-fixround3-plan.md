<!-- Saved whole from the fresh Fable designer's hand-back, chat 453, 17 Dec 26 (D4128: R1 came back a third time and R2's design could not tell moves apart, so a fresh Fable rethought both). Its trial patch and probes: D:/r453c/raptor-port/src/zz-scratch-design2/ (trial.diff). The host's check against the files follows at the foot when done. -->

# Round 15, third fix round — design and build plan (for Astra)

Model: Fable 5.2 (claude-fable-5-2), fresh helper. I changed no project file.

**What was run.** I trial-built all three families on copies in `D:/r453c/raptor-port/src/zz-scratch-design2/`, swapped in for the real files by a test config there (`vt2.config.ts`). The whole trial is one patch: `zz-scratch-design2/trial.diff` (382 lines). It is a reference, never to be copied over project files: its import paths are rewritten, it uses `as any` casts, and its first SelectSheet hunk (the ReqWords import) is an artefact to ignore.

- **Readers' tests on the trial:** `astra1/check` 23 of 23, `astra2/routes` 28 of 28, `astra2/past` 5 of 5, `fable/typedback` 4 of 4, `fable/stale-line` 1 of 1, `opus/bell-adjacent-store` 1 of 1, `fable/brute` and `opus/guard-same` green.
- **Two tests still fail on the trial, by design.** `opus/bell-adjacent.test.ts` and `m4bell.test.ts` "moving both halves together" call the bell's line builder directly and need its new argument (Family 2, tests). I did not run them with the argument.
- **Neighbours, all green, one file at a time:**
  - Drag window and one-day window (26 files, run before the Family 2 changes were added): `dragwords`, `dragremarks`, `refusednote`, `g1-sheet-count-a`, `selectsheet`, `round3`, `round2`, `nightwalk`, `otherunavail`, `draggrantoil`, `nonmodal`, `ui/movestandard`, `po`, `m4page`, `awardclear`, `msq-s4-posting`, `postout-date-delete`, `bidding`, `doubletap`, `freehalf`, `heldday`, `bidwords`, `src/ui/msq-guard-discard-lw-grid`, `-undo-war`, `-names`, `docwarning-doors`.
  - Move (10 files, on the full trial): `m4bell` (54 of 55, the one above), `changelines-lw`, `deleteposting-restore`, `deletednorow`, `movestandard.test.ts`, `m4ride`, `m4sec`, `multi-sqn-fixread17`, `state/person-delete`, `state/changelines`.
- **Not run:** typecheck, build, lint, browser tests, the full suite, `msq-warfix-held-window-words`, `msq-guard-discard-warswitch`. Two items below are from reading only and are marked so.

## For the host first

1. **A new finding, older than this round (N1, reproduced by `zz-scratch-design2/n1.test.tsx`).** Over days that hold a bid, with words typed and the till tick turned (two boxes), an Undo asks nothing, closes the window and drops both. The window's count says "kept" because a door would keep them, but an applied Undo, a change of period and a change of the open dates cannot keep them (writing after a restore is forbidden, F2). This reads against D3413 and D3613. It is in the Discard guard, so I recommend its own item and its own roll-call, not this round. Shape: the window hands the guard a second count, "what an exit that cannot keep would lose", and the Undo's and the period switch's question read that one.
2. **Two product readings to put to him** are in §4.
3. **Removing `nearestFirst` deletes two test cases by name** (§3, Family 2).

## 1. The three families

### Family 1 — what the drag window writes (`leavewar/ui/SelectSheet.tsx`, `leavewar/ui/Matrix.tsx`, one type in `leavewar/state/store.ts`)

**Cause.** Two separate mistakes. (a) "Did he type this?" and "is this one entry being stretched?" were both frozen at opening. The window outlives its own writes, so both go stale: the entry is refused in the same visit (A1-1), or the window saves "Dentist" and the opening "Trip" is no longer what the records hold (F1). (b) The words are kept by a function each exit must remember to call. Five buttons and two grid drags never called it (A1-2, A2-c).

**Is the shape wrong? Yes, both halves.** Round 1 read both facts live and failed. Round 2 froze both and failed. They are different kinds of fact. Whether he typed is about his hands and the window's own saves. Which entry's words the box shows is about the records at the moment of the press.

**The rethought shape.**
- **The box is his once it differs from how it opened, and stays his once the window has saved words from it.** Until then it is only a display of the records.
- **An untouched box sends nothing of its own.** A leave press then reads the records as they stand at that press: exactly one entry, not refused, lends its remark to the stretch (D1362). Anything else sends none (D1346, D4097).
- **One way out, in two layers.** Every press that reaches the store carries the words in its own command. Every close, from inside or from the grid, passes one keeper.

**Exactly what changes — 1a, the words rule (`SelectSheet.tsx`).**
- Make the body of the `entries` memo a plain function `entriesNow()` that reads the store when called. `entries = useMemo(entriesNow, [sel, st0])`.
- `opened`: drop `several`. Delete `ownRemark`.
- Add `const wroteOwn = useRef(false)` and `const ownNow = () => wroteOwn.current || words.remarks.trim() !== opened.words.remarks.trim()`. Call it only inside handlers.
- `fillWords`: if `ownNow()`, return `words`. Otherwise `const now = entriesNow()` and return `{ ...words, remarks: now.length === 1 && !now[0].refused ? now[0].remark : '' }`.
- `fill`: after `placeApproved` and after `setCells` (not the clear), `if (written > 0 && ownNow()) wroteOwn.current = true`.
- `fileDuty`: `own = ownNow() ? words : { ...words, remarks: '' }`.
- `keepWords`: `t = ownNow() ? words.remarks.trim() : ''`. After the first guard, `if (t) wroteOwn.current = true`.
- The Discard count (`count`, `lostWords`) is unchanged. The box's display is unchanged (D1362, D4115 stay open).

**Exactly what changes — 1b, the one way out.**
- `store.ts inOneWarCommand`: widen the type to `'lw.reqmeta' | 'lw.decide' | 'lw.file' | 'lw.award'`. No body change.
- `fileDuty`: `const r = inOneWarCommand('lw.file', () => { keepWords(); return fileStraight(…) })`.
- `giveOil`: `const problem = inOneWarCommand('lw.award', () => { keepWords(); return grantOilDays(…) })`. Probe P4: each is one Undo step, and one Undo takes the filing or grant and the words back together.
- Add beside `closeKeeping`: `doneOut(changed, stay?)`, which runs `keepWords()` when `!stay` and then calls `onDone`. **Keep the call shape:** `onDone(changed)` when `stay` is undefined, else `onDone(changed, stay)`. Tests assert `toHaveBeenCalledWith(true)`.
- Replace every `onDone(` call in the component with `doneOut(`: `postNow`, `giveOil`, both in the approving fill, both in the plain fill, both in `fileDuty`, both in `del`, both in `decide`, and Post in.
- Move chip: `closeKeeping(); onMove(sel)`.
- After this, `onDone` and `onClose` are each called from one function. The keeper is a no-op when nothing changes (probes P1, P6, P7: no extra Undo step after a full fill, a Delete, or a close with nothing new).
- `Matrix.tsx`: beside `selFlushRef` add `const closeSel = (how: 'keep' | 'drop' = 'keep') => { if (how === 'keep' && selRef.current) selFlushRef.current?.(); setSel(null) }`.
  - Use `closeSel()` in `onEventSelect`, `onReqSelect`, and the three Move hand-overs (the day's list, the Events window, the one-day window).
  - `onSelect` stays as it is.
  - The effect on `[openSig, period.id, histEpoch]` and the window's own two props keep `setSel(null)`, with a comment naming them the exits that cannot keep.
- Correct the comments above `fillWords`, `keepWords`, `closeKeeping`.

**Every exit, and its way out.**

| Exit | Way out |
|---|---|
| ✕, Escape, the guard closing it at a door (page, sign-out, squadron), its drag strip's closer, a tap on a grid cell | `closeKeeping` |
| Move | `closeKeeping`, then the grid's move |
| A leave press that fills every day | the words ride the fill, then `doneOut` |
| Approve, Refuse | words in the decision's command, then `doneOut` |
| CSE, OD, ⋯ Attach, ⋯ Other | **new:** words in the filing's command, then `doneOut` |
| Grant OIL | **new:** words in the grant's command, then `doneOut` |
| Delete (second tap) | nothing left to hold words, `doneOut` |
| Post out (and its Delete ask), Post in | `keepWords`, the posting, `doneOut` |
| New drag on a person's row | `selFlushRef`, as today |
| New drag on the Event row or a Required row | **new:** `closeSel()` |
| Move… from the Events window opened over it | **new:** `closeSel()` (found by reading, not run) |
| Applied Undo or Redo, change of period, change of open dates | cannot keep; see N1 |

Not exits: a tap outside (it does not block the grid, D642), a partial press (the window stays), a page switch (it stays mounted).

**The till question in the brief.** My design does not change it. Off then on still writes "on" to every entry. See §4.

**Rulings:** D4097, D1339, D1341, D1346, D1362, D3249, D953, D3613.

### Family 2 — what a Move tells the member, and what Changes records

**Cause.** A moved bid keeps its id, so the bell knows where it went. A moved leave is cut and filed again under a new id, so the bell guessed from the person's days before and after. Different moves look the same as days. Changes has the same blindness: it drops a landed piece that sits wholly on a day the person already held.

**Is the shape wrong? Yes.** The guess cannot be made right, with any candidate order. The door that carries the leave knows each day and where it went.

**The rethought shape.** The door says what it carried. The bell and Changes both use that. The bell still checks it against before and after, so a wrong fact tells nothing new. The same facts feed Changes, because days alone cannot tell a landed piece from the untouched remainder of a split leave.

**Exactly what changes.**
- `leavewar/sync.ts doorMoveApproved`, commit path only:
  - Before `doorWrite`, build `carried = items.map(it => ({ personId, type: String(warLeaveRow(it).type), code: notationOf(contrib.code, contrib.win), from: it.date, to: addDays(it.date, delta) }))`, with `contrib` as the function already finds it. This is the same `notationOf` call `warLeaveNow` makes, so the keys agree.
  - After `ok`: `noteLeaveMoved(carried); elogWarMoved(carried)`.
  - Put the imports at the top of the file.
- `leavewar/state/store.ts`:
  - `export interface MovedDay { personId; code; from; to }`, `let MOVED: MovedDay[] = []`, `export function noteLeaveMoved(days) { MOVED.push(...days) }`.
  - `gesture`: `MOVED = []` just before `out = fn()`.
  - `tellDecisions` passes `MOVED` as a seventh argument.
  - `decisionTells(…, moved: readonly MovedDay[] = [])`: replace the `lw.move` block's source of pairs.
    - `mine = type === 'lw.move' ? moved.filter(m => m.personId === pid) : []`.
    - For each code in `mine`, `pairs` are that code's `[from, to]`.
    - Accept the code only if every pair has `beforeDays.has(from) && afterDays.has(to)` and passes the two existing tests (`afterDays.has(from) || lost.has(…)`, `beforeDays.has(to) || gained.has(…)`). It stays all or nothing per code.
    - The pushes, the deletes and the run-merging below are untouched.
  - Remove the `carriedShift` import.
  - Add one sentence to the comment block above `WarTell`: the lines are still worked out from before and after, and the Move's door only names the days it carried.
- `leavewar/engine/carried.ts`: **remove `nearestFirst`** and its comment. No caller is left. The file goes back to one order, the guard's.
- `state/changelines.ts`:
  - `const WAR_MOVED = []` and `export function elogWarMoved(days)`, which pushes and queues a microtask that empties it.
  - Also empty it at the end of a war envelope (`if (war) { …; WAR_MOVED.length = 0 }`), not in the shared `finally`.
  - In `warInputLines`' move branch: `told = env.type === 'lw.move' ? WAR_MOVED.filter(m => String(m.personId) === g.p && m.type === g.t) : []`. Where `told.length`, `toDays` are its sorted unique `to` and `fromDays` its sorted unique `from`. Otherwise today's two lines.

**Kept exactly:** `_carriedDays` and the posting guard (untouched code); a refused bid a Move replaces raises no line; the run-merging.

**Rulings:** D1142, D263, D4097, D4069, D1545.

### Family 3 — the one-day window's "could not be saved" line (`ReqWords.tsx`, `BidPicker.tsx`)

**Cause.** R3 gave the sentence its own place so the Duration press could not clear it. Nothing was given the job of clearing it when the same box later saves.

**Shape.** Not wrong, incomplete. The box that raised the line takes it back.

**Exactly what changes.**
- `LeaveWords`: new prop `onSaved?: () => void`. In `save`: `if (setLeaveRemarks(…)) onSaved?.(); else onRefused?.(…)`.
- `BidPicker`: `onSaved={() => { if (noteAt === 'words') setNote('') }}`.
- R3's own test still holds on the trial.

**Roll-call (from reading, not run).** The day's list (`DayList.tsx:328`, `onRefused={setMsg}`) has the same older gap. If the host wants it in: export the sentence from `ReqWords.tsx` as a constant and add `onSaved={() => setMsg(m => (m === THAT ? '' : m))}`. The remarks window draws no line.

**Rulings:** D1307, D850, D2030, D4112.

## 2. Build order

| Step | What | Host review before next (D4082) |
|---|---|---|
| 1 | Family 2: the door's facts to the bell and to Changes; `nearestFirst` removed | Yes. It changes what a member is told, touches the command wrapper every Leave War write passes, and trims a helper a safety guard uses |
| 2 | Family 1a then 1b, as two commits | Yes, once, after 1b. Third attempt, saved data, and step 3's window shares nothing with it but the review should not wait |
| 3 | Family 3 | No. One prop, one window, its tests cover it |
| — | N1, the day's list line | Host's call; N1 as its own item |

Rules as before: red first at the named assertion; never weaken an assertion without naming it; delete each scratch test once its lasting copy is in; delete `src/zz-scratch-*` at the end.

## 3. Tests, red first

**Family 1.** Homes: `src/leavewar/ui/refusednote.test.tsx` (D4097), `src/leavewar/ui/dragwords.test.tsx` (words by every exit), `src/leavewar/ui/nonmodal.test.tsx` (grid drags).
- Red, from `astra1` "D4097 refuse in the same window then replace" → refusednote: "D4097: a stretch's words do not outlive the entry being refused in the same window — Undo, Redo and reload".
- Red, from `fable/typedback` (the "new" half only; drop its copy of the old window) → dragwords: "D1339 D1341: words typed back to the opening words after the window itself saved others are saved (Refuse / a partial leave press)".
- Red, from `astra1` "D1341 D3249 closing with CSE/OD", its Attach / Other / Grant OIL test, and `astra2` "D1341 partial LL then new words then …" → dragwords, one `it.each` over CSE, OD, ATCH, OTH, Grant OIL: "D1339 D3249 D953: words, a file and the till reach the surviving bids when the window closes by %s — one Undo takes the press and the words back". Add the one-Undo assertion from my probe P4.
- Red, from `astra2/past.test.tsx` → nonmodal: "D1339: a new drag over the Event row or a Required row keeps what the panel held" (event-0, req-p, req-w). Keep its `cell-bane` and `put-back` rows as guards.
- Red, new, Astra to write → nonmodal or m4page: Move… from the Events window with the panel open keeps the words. If the harness cannot reach it, tell the host.
- Guards, green today, moved as lasting tables: `astra1` "edited partial > %s" (8 exits) → dragwords; `astra2` "D4097 untouched then %s" (21 exits) → refusednote.
- Guards from `zz-scratch-design2/probe1.test.tsx`, PROBE and PROBE2: P1, P6, P7 (no extra Undo step), P8 (typed words go with a leave pressed after Refuse), P9 (typed and put back with nothing saved writes nothing).
- Neighbours: the 26 files listed at the top, plus `msq-guard-discard-warswitch` and `msq-warfix-held-window-words`.

**Family 2.** Homes: `src/leavewar/m4bell.test.ts`, `src/leavewar/changelines-lw.test.ts`.
- Red → m4bell, describe "D1142 — approved leave moved onto its own old days": `opus/bell-adjacent-store` ("one leave moved past a separate leave beside it names only the day that moved"); `astra1` "D1142 only Monday moved" with its Undo, Redo and reload; `astra2` "Move of 20 to 24 leaves an independent 22 alone".
- Red → m4bell, the `decisionTells` describe: `opus/bell-adjacent.test.ts` with the seventh argument `[{ personId: 'bane', code: 'LL', from: '2026-07-19', to: '2026-07-22' }]`.
- **Calls changed, assertions not (named):** m4bell "moving both halves together" gets its four facts; "a request already told … cannot also supply a move" gets 20→21 and 23→24.
- Red → changelines-lw, describe "an approved leave changed on the Leave War": `astra1` "D263 Changes covers both days moved as two adjacent leaves".
- **Deleted by name** in `engine/carried.test.ts`: "D1142: nearest first carries both days back one day in either order", and the "nearest first" mode of the `describe.each`. The option is gone. m4bell "moving two days back one day tells the whole run" holds that behaviour end to end, and passed on the trial.
- Must pass once more before the scratch goes: `zz-scratch-fable/brute.test.ts`, `zz-scratch-opus/guard-same.test.ts`.
- Neighbours: the 10 files listed at the top, plus `ui/movestandard.test.tsx`.

**Family 3.** Home: `refusednote.test.tsx`, beside R3's test.
- Red: `fable/stale-line.test.tsx` as it stands, "D850: the 'could not be saved' line goes once the same box is saved".
- Unchanged and green: "D1307: the 'could not be saved' line survives the Duration press that blurred the box" and the D4112 tests.
- Neighbours: `bidding`, `doubletap`, `freehalf`, `heldday`, `bidwords`, `msq-warfix-held-window-words`.

## 4. To put to him

1. **What a Move's bell line says (the readers' reading of D1142).** Ranger has approved leave Mon 20 – Wed 22 Jul, and Saber moves only Monday to Thu 23. A: "Mon 20 Jul LL moved to Thu 23 Jul", what was done. B: "Mon 20 – Wed 22 moved to Tue 21 – Thu 23". **Recommend A.** This plan builds A, and Changes already reads that way.
2. **The drag window's till tick turned off and back on.** Ranger has two bids, one with its till date switched off. Saber drags over both, unticks the window's till, ticks it again, closes. A: nothing changes, since the tick looks as it opened. B, today: both bids are set to show the till date. **Recommend A**, to match how the remark box and the Discard count treat "put back". Not built either way.
3. Still open and untouched: D4115 (a refused bid's words editable in the drag window) and D1362 (the box still showing the opening words after a partial write).

## 5. Re-walk rows and lessons

Re-walk, both sizes, reading the saved bids after Undo, Redo and reload:
- One pending leave stretched, Refuse in the same window, then another leave untouched: the new bids have no remark.
- Type words, Refuse or a partial leave press, type the opening words back, close: the last words are saved.
- After a partial fill, with words, a file and the till unticked: close by CSE, OD, Attach, Other, Grant OIL. One Undo for each.
- The same, closed by a drag on the Event row, a Required row, and Move… from the Events window.
- The earlier rows again: a mixed drag left untouched through every exit; typed words through every exit.
- Move one leave past a separate one beside it; one day of a two-day leave past the other; one of two separate leaves with a gap; two separate leaves side by side together. Read the bell and Changes.
- One-day window: a refused words save, then a good save of the same box, then Duration.

Lesson kinds for §7.11:
- "A fact about how a window opened, used after the window's own writes changed what it was a fact about; walks stopped at the first write and never pressed a second, different button in the same visit."
- "A window's exits checked one door at a time, with no table of every exit against everything the window holds (words, file, tick) — the count that says 'kept' included."
- "A message worked out from before-and-after pictures where the act itself was known; tested only with one leave on the row, never with a neighbour of the same kind beside it or with part of a leave moved."
- "A warning line checked for surviving the press that raised it, not for leaving once the thing it warned about succeeds."
---

## The host's check against the files (chat 455, Opus 5.5, 17 Dec 26)

Read against the branch at `54e9c5ab85`, with the trial patch (`D:/raptor-work/453/trial.diff`) as a reference only.

**Family 2 - holds.**
- `doorMoveApproved` (`leavewar/sync.ts`) is reached only from `moveRecords` inside `gesture('lw.move')` (`store.ts`), once per move, after the requests have landed; it pushes only when its own `doorWrite` succeeded. A move the commit refuses rolls back with its bell lines (they are written inside the same command), so a buffer left full is harmless.
- `MOVED` is emptied at the start of every outermost gesture, before `fn()`. A nested gesture (`cmdIsCommitting()`) runs inline and neither clears nor reads it; `decisionTells` reads it only for an outer `lw.move`. Undo and Redo replay stored changes and never re-run `tellDecisions`, so the buffer cannot leak into them. A refused door pushes nothing.
- `WAR_MOVED` follows the proven pattern of `REASONS` in the same file: filled inside the command, read synchronously by `changeLinesFor` at the commit (`onCommit`), dropped by a microtask if no commit comes, and also emptied at the end of a war envelope.
- The keys agree: `notationOf(contrib.code, contrib.win)` is exactly what `warLeaveNow` writes after `|`; the grouping key in `warInputLines` is `leadOf(ref)` and `ref.type`, the same person and the same `warLeaveRow(it).type` the door reads.
- `nearestFirst` has one caller, `decisionTells`. `person-delete.ts` calls `carriedShift(lost, gained)` with no options, so removing the option leaves the posting guard's order untouched. Remove the `opts` parameter with it.
- A pairing whose notation changed on landing (not seen) fails the acceptance check and falls back to today's lines, the same failure mode as before. Accepted.

**Family 1 - holds, with one addition.**
- `keepWords` writes only real changes (`setRemarksOn` compares each field; the approved-leave branch compares remarks, files and till), so the second call `doneOut` makes after a press that already carried the words changes nothing.
- `lw.file` and `lw.award` both have a command permission (`store.ts` lines 1744 and 1751) and no type-specific rule in the commit gate (`state/perms.ts`). Precedent for an approved leave's words (an `inputs` change) riding inside a war command: `decide` in `lw.decide`.
- `selFlushRef` is set only by this window (`flushRef`), reassigned every render, and guarded by `selRef.current`, so `closeSel()` is safe where no drag window is open (the day list's and one-day window's Move hand-overs).
- `doneOut` keeps both `onDone` shapes; Matrix's handler is `(_changed, keepOpen) => ...`.
- **Addition (host):** after a leave press that fills every day (approving or plain) and closes the window, `doneOut` runs `keepWords`, which also writes typed words, a file or the till onto other entries on the dragged days (the other half's bid, an approved leave), as D1341 says. Today the fill and that write would be two Undo steps. Required: one Undo takes back the press and every word it wrote, whatever the days held. Prove it with a red-first test (typed words, a full-day fill of one half over days whose other half holds a bid; one Undo restores both), then make it one command if red, with the least change (for example by running the fill and the keeper inside one `inOneWarCommand` of the fill's own type).

**Family 3 - holds; the day's list is built in this round.** The same "could not be saved" line in the day's list (`DayList.tsx`, `onRefused={setMsg}`) is fixed here as the plan's roll-call describes (export the sentence from `ReqWords.tsx`; `onSaved` clears it only if it is that sentence), with its own red-first test - the same fault on a sibling surface (D850, D1307), cheaper now than a later round.

**N1** is filed as its own backlog item and roll-call, not built here.
