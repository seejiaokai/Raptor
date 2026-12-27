<!-- Saved whole from the fresh Fable designer's hand-back (extra thinking, ~507k tokens), chat 458, 17 Dec 26 (D4128: Family 1 came back and two readers said its design needed correcting, so a fresh Fable rethought it from the four readers' reproduced failing tests). Its trial patch and probes: D:/r458c/raptor-port/src/zz-scratch-design4/ (trial.diff, RESULTS.txt). The host's check against the files follows at the foot when done. Questions for him in its §8 (1 and 2 govern parts of stage 1b; 2 is a new line he will see — a picture first, D1625). -->

# Round 15, fourth fix round — design and build plan (for Astra)

Model: Fable 5.2 (claude-fable-5-2), fresh helper. Thinking: extra. I changed no project file; the project folder is clean at `8a8cce7935`. My context was compacted once mid-task; I re-read the files in hand before changing any copy.

The brief's first line: `# Brief — rethink and plan round 15's FOURTH fix round of the Leave War's Undo landing gaps (chat 458, 17 Dec 26)`
The brief's last line: `Last line of this brief: the host checks the plan against the files before Astra builds.`

**What was run.** I trial-built the whole design on copies in `D:/r458c/raptor-port/src/zz-scratch-design4/new/`, served in place of the real files by a test config there (`vt4.config.ts`; `NOSWAP=1` serves the real files for a "before" run). The trial is one patch, `zz-scratch-design4/trial.diff` (793 lines, about 430 changed lines, 6 files and 1 new file). It is a reference, never to be copied over project files: it was not type-checked. Every result line is in `zz-scratch-design4/RESULTS.txt`. One file at a time throughout.

- **The 34 failing tests the host reproduced, on the finished trial: 33 pass.**
  - Opus `filerefused` 2 of 2. Astra 1 `oil` 1, `posting` 1, `more` 2, `day` 1. Astra 2 `limits` 9 of 9, `rows` 1, `carry` 1, `proof` 17 of 18. Fable `half-move` 2, `till` 2, `refused-press` 2, `daylist-other-box` 1.
  - The one left is Astra 2's "a rejected Move and a different Move in the same turn". The leak it reports is gone (the line now names 11 Feb → 13 Feb only). Its last assertion reads the log's `wend` and `end`, which the Changes log saves only for a span longer than one day (`engine/editlog.ts logAction`), so it could never pass as written. My copy reads `wend ?? wdate` and `end ?? date` and passes. This is a correction of the test's form, named here; the leak is still asserted.
- **Readers' guards that turn over by design: 11, all pinning today's "a refused press saves the typed words".** Astra 1 `past-buffers` 5 ("the deliberately kept edits on an invalid OIL grant…", "all-skipped CSE / OD / ATCH / OTH keeps one reversible words step…"), Astra 2 `past-misses` 5 ("one Undo reverses only the words saved by refused oil / CSE / OD / ATCH / OTH"), Fable `host-questions` 1 ("after a refused Grant OIL, one Undo takes back exactly the words it saved"). They are the other answer to question 1 in §8. I trialled that other answer as one line: all 11 then pass and the readers' "nothing saved" tests fail. The line is out of the trial again.
- **Readers' other files on the trial:** Astra 1 `overseas` 1, `past-gate-short` 1, `past-outer` 7, `retry` 2, `roundtrip` 21, and in `past-buffers` the refused-Move test that failed before now passes. Astra 2 `deleteaward` 3, `exits` 15, `gate` 4, `returns` 5; `more` 11 of 12 (the same Move test). Fable `brute2` (failed before, passes now), `half-debug`, `move-mixed` 6, `probe1` 2.
- **Fail the same before and after, not this round's:** Astra 2 `delete` (over two war-approved halves the window offers no Delete at all — the design's own rule, §7), Astra 2 `report` (a superseded draft whose Delete test fails at its own setup), Fable `probe2` and `probe3` (cases share state; Fable's own note says one at a time).
- **My own probes:** `t-design4.test.tsx` 12 of 12 on the trial (on today's code 9 fail, 3 are guards); `t-member.test.tsx` 2 of 2 (on today's code the member's Delete fails: two Undo steps).
- **Neighbours, round 3's list (40 files): 39 green**, among them `dragwords` 43, `refusednote` 77, `round3` 83, `selectsheet` 25, `nonmodal` 19, `daylist` 25, `m4bell` 59, `changelines-lw` 35, `deleteposting-restore` 24, `deletednorow` 44, `state/person-delete` 28, `state/changelines` 23. The fortieth, `msq-guard-discard-warswitch`, is 124 of 126: its two roll-call tests scan `src/` and counted my trial copies of `sync.ts` as extra files. That is my folder, not the design.
- **A wider ring, 28 more files, all green:** `state/store.test.ts` 221, `m4decide` 95, `m4list` 107, `sync` 24, `undoland` 26, `undoaudit` 30, `timeline` 26, `inputgate` 54, `multi-sqn-fixread13`–`16`, `person-delete.wire`, `reqwords`, `whoplaced`, the two `scenarios`, `doubletap-more`, `doubletap-windows`, `msq-guard-discard-lw`, `oilsign` and others.
- **Not run:** typecheck, build, lint, browser tests, the full suite. `warswitch`, the Move batch and most of the wider ring ran before my last small window edit (the window closes only on a saved command); every file that draws the drag window or the day's list was run again after it, except `warswitch`.

## His answers since (chats 461 and 484, 17–20 Dec 26) — read before building; they win over the plan below

- **§8 question 1 — A** (D4240): as the plan recommends; Post out and Post in wait too.
- **§8 question 2 — not the plan's amber line** (D4241): the grey "Blocked:" note with its reason and next step, the words kept;
  drawn and shown to him before stage 1b's part of it is built.
- **§8 question 3 — the rule itself dropped** (D4242): §3.6 and stage 3 are overtaken. A Delete posting refuses nothing until he is
  deleted; what goes and what stays is in the backlog item [LW-UNDO-LANDING-GAPS].
- **§8 question 4 — later** (D4243): §3.7 and stage 4 are not built in this round — [LW-DAYLIST-WORDS-REFUSED].

## For the host first

1. **Delete `src/zz-scratch-design4/` before any full run on that copy.** It holds copies of source files, which source-scanning roll-call tests count.
2. **I wrote in Fable's scratch folder by running its tests.** Fable's probe files (`brute2`, `half-debug`, `move-mixed`, `probe1`–`3`) append to their own logs (`out*.txt`) when run; my two runs of them added lines there. I edited nothing by hand and did not run them again once I saw it.
3. **Question 1 in §8 decides 11 readers' tests.** The plan builds the recommended answer; the other is a one-line switch.
4. **Two roll-call rows from reading, not run:** the one-day window and the day's list still judge a press by the store's own answer, so a save the app refuses at the last step would close them as done (§7); the Inputs page's own Changes lines still read leave by whole days (§7).
5. **Two notes for the skill log** (I may not write it): a brief that forbids writing in other scratch folders should say which reader tests write logs; trial copies of source belong outside `src/` or under a non-source extension.

## 1. Cause — and is round 3's design wrong?

Several causes, one of them the root of the fault that came back.

**The root (F1, A1-3 / A2-2 / Fb-3, A2-1): the window has no single place that knows how a press ended.** `store.ts gesture` runs the work inside a command and returns what the work said, whether or not the command then committed; on a refusal it only repaints. Three store functions made up for that by reading the store after their own command (`fileStraight`, `setRequestWords`, `moveRecords`). Round 3 then wrapped each press and the keeper in an outer command (`inOneWarCommand`). That moved every such after-check to before the commit (F1: a CSE the commit refused closed the window as filed; Grant OIL had the same blindness; `writeFill` even closed the window from inside the command). It put the keeper ahead of presses that can still say "nothing to do", with no way to take its writes back (A1-3). And it left a second keeper in `doneOut` that ran after the command, plus Delete outside any shared command, so Delete over a day where something stays wrote the words in a second step (A2-1).

**Is round 3's Family 1 wrong? In part.** 1a, the words rule, is right and stays. It was given to the remark only; the till tick beside it kept the old "write only what the draft holds" rule, so a tick put back after the window saved it unticked is never written (Fb-2). 1b, "one way out in two layers", is the wrong shape: two layers means two places that write, and neither knows the command's answer. The right shape is one place every press goes through, which gets the answer after the command.

**Second cause (A1-1, A1-2, Fb-1): things that read a command by its changes were written for commands that do one thing.** Round 3 made a press carry its words in its own command. The posting guard's Undo test ("a request gone, beside a war-approved leave written") had only ever meant the Undo of a send-back; it now also matches the Undo of a bid placed beside an afternoon whose remark the same press rewrote (A1-1). Changes groups a man's leave by whole days: a morning approved beside the same kind's afternoon is "no new day", so the approval goes unsaid, the bid reads "deleted", and the afternoon's remark, file and till lines are swallowed with the group (A1-2). The same day-level reading meets half-day Moves: the door's facts were only asked after a day-level test a half-day Move fails (Fb-1).

**Third cause (A2-4): the Move's door hands its days to Changes through a module list** that is emptied only when a commit is delivered or a moment later. A Move the commit refuses delivers nothing, so the next Move of the same turn reports both.

**Fourth cause (A1-4 / A2-5 / Fb-4): the day's list has one message line and no record of whose it is.**

**The two readers' starting points, weighed and trialled.** Astra 2's "the one keeper must know whether the action succeeded" is the root fix, and is what `press` below is. Fable's "what this window last wrote, for words and tick" is right and built as a second remembered flag. Fable's "keeper-first only for Approve" I did not take: it needs a take-back for Approve anyway, so there would be two mechanisms; and a filing replaces bids, whose notices keep the bid's words, so changing the order would change what those notices keep, which round 3 walked. I kept each press's order and gave every press the same take-back. Fable's "judge what landed after the command returns" is met more simply: the command's own answer, not a re-read of the store per press.

## 2. The right shape

1. **One press, one command, one answer.** Every button of the drag window that writes goes through one function, `press`. The press's own write and the keeper run inside one command. The window acts only on the command's answer:
   - saved: the press and its words stand as one Undo step; the window closes (or stays with its note on a partial write) and writes nothing more;
   - taken back: the press itself did nothing (a wrong amount, every day skipped, nothing to decide or delete), so the whole command is rolled back, the words it carried too; the window stays, says the press's own reason, and the words are still in the box;
   - refused: the commit refused it; nothing was written; the window stays and says "This change could not be saved."
2. **The keeper only writes.** It never closes, never remembers, never runs after a press. A close (✕, Escape, a tap outside, a new drag, Move…) runs it as its own one command.
3. **What the window remembers is set only by a command that saved,** for the remark and the till alike.
4. **A reader of a command's changes reads hours, not days, and asks the door first.** Changes reads leave by half-days; a record only edited beside a decision keeps its own lines; the posting guard refuses an Undo only when it puts approved time back.
5. **A note about a command lives on that command.** The Move's days are kept against the command's own envelope, as `notices.ts` keeps a replaced bid's words.
6. **A message line remembers whose it is.**

## 3. Exactly what changes

### 3.1 `leavewar/state/store.ts`

- **`gesture` → `gestureAnswer` plus a thin `gesture`.** Same body; it returns `{ out, saved }`. `saved` is false when `cmdCommit` answers `ok: false` (today's `REFUSED?.(); rawNotify()` stays on that path). Inline (joined to a running command, or before the war is ready) it returns `{ out: fn(), saved: true }`. `gesture(type, fn, opts)` becomes `return gestureAnswer(type, fn, opts).out as T`, so every other caller is unchanged. Remove `MOVED = []` from the body (3.2).
- **New `warPress`, beside `inOneWarCommand` (which stays, unchanged, for its other callers and the keeper):**

```ts
export type WarPressType = 'lw.reqmeta' | 'lw.decide' | 'lw.file' | 'lw.award' | 'lw.edit' | 'lw.placeApproved' | 'lw.clear'
export type WarPressed<T> = { saved: true; out: T } | { saved: false; why: 'nothing'; out: T } | { saved: false; why: 'refused' }
export function warPress<T>(type: WarPressType, fn: () => T, nothing: (out: T) => boolean = () => false): WarPressed<T> {
  const own = !cmdIsCommitting() && LW_READY && !LW_RESTORING
  let got: { out: T } | null = null
  let none = false
  const a = gestureAnswer(type, () => {
    const out = fn()
    got = { out }
    if (nothing(out)) { none = true; if (own) throw new CmdRefused('lw: the press did nothing — taken back whole') }
  })
  const g = got as { out: T } | null
  if (none && g) return { saved: false, why: 'nothing', out: g.out }
  if (!a.saved || !g) return { saved: false, why: 'refused' }
  return { saved: true, out: g.out }
}
```

  `CmdRefused` is the command layer's silent refusal (import it from `'../../command'`); thrown inside the reducer it rolls back both stores, the war's and the Inputs', as `moveRecords` already relies on. Where there is no command of its own, nothing is thrown and the answer is the work's own.
- **New `clearCommandOf(cells, awardIds?)`**: returns `'lw.clear'` where the Delete takes an award, else `'lw.edit'` — `clearCells`' own choice, lifted out (it sets and restores `CLEAR_ONLY` around the question). `clearCells` calls it for its own gesture. The window needs the name for `warPress`, because the commit's gate, the bell and Changes read it.
- **`setRemarksOn`, the till line:** `if (till !== undefined && (r.till ?? true) !== till) p.till = till ? null : false`. A tick put back is the default again and nothing is stored for it (D953), so the run still reads as one run.
- **The Move's days:** delete `let MOVED`, `noteLeaveMoved` and the `MovedDay` interface; add `export { noteLeaveMoved, type MovedDay } from './moved'` and `import { movedIn, type MovedDay } from './moved'`; `tellDecisions` passes `movedIn(activeEnvelope())` to `decisionTells` (import `activeEnvelope` from `'../../command'`). `decisionTells` itself is untouched.

### 3.2 New file `leavewar/state/moved.ts`

It imports only `activeEnvelope` from `'../../command'`. `MovedDay` is `{ personId, type, code, from, to }` (`type` the Inputs kind, which Changes groups by; `code` the grid's notation, which the bell says). A `WeakMap<object, MovedDay[]>` keyed by the envelope. `noteLeaveMoved(days)` appends under `activeEnvelope()` and does nothing outside a command. `movedIn(cmd)` returns that command's days or an empty list. Nothing is ever emptied by hand. Add its row to `docs/file-map.md`.

### 3.3 `leavewar/sync.ts`

`doorMoveApproved`: drop the `elogWarMoved` import and call; `noteLeaveMoved(carried)` stays; `carried` is `MovedDay[]`.

### 3.4 `leavewar/ui/SelectSheet.tsx`

`Matrix.tsx` needs no change (`flushRef` now points at `saveWords`).

- Imports: `warPress, clearCommandOf, type WarPressType, type WarPressed` from the store; `TILL_DEFAULT` from `./reqdraft`. A module constant `NOT_SAVED = 'This change could not be saved.'`.
- **What the window has saved of its own:**

```ts
const wroteOwn = useRef(false)
const wroteTill = useRef(false)
const ownNow = () => wroteOwn.current || words.remarks.trim() !== opened.words.remarks.trim()
const tillOf = (d: ReqDraft) => (typeof d.till === 'boolean' ? d.till : TILL_DEFAULT)
const ownTill = () => wroteTill.current || tillOf(words) !== tillOf(opened.words)
const carried = () => ({ t: nPeople === 1 && ownNow() ? words.remarks.trim() : '', till: nPeople === 1 && ownTill() ? tillOf(words) : undefined })
```

- **`keepWords`** takes `{ t, till }` from `carried()`; the line `if (t) wroteOwn.current = true` goes. The rest is as today.
- **`press`, `remember`, `saveWords`; `doneOut` is deleted:**

```ts
const press = <T,>(type: WarPressType, run: () => T, did: (out: T) => boolean): WarPressed<T> => {
  const c = carried()
  const r = warPress(type, run, out => !did(out))
  if (r.saved) remember(c)
  return r
}
const remember = (c: { t: string; till: boolean | undefined }) => {
  if (c.t) wroteOwn.current = true
  if (c.till !== undefined) wroteTill.current = true
}
const saveWords = () => { const c = carried(); if (warPress('lw.reqmeta', keepWords).saved) remember(c) }
if (flushRef) flushRef.current = saveWords
const closeKeeping = () => { saveWords(); onClose() }
```

- **Each press. The window calls `onDone` only when the command saved.**
  - `giveOil`: `const r = press('lw.award', () => { keepWords(); return grantOilDays(…) }, problem => !problem)`; not saved → `setOilErr(r.why === 'refused' ? NOT_SAVED : r.out ?? NOT_SAVED)` and return; else `onDone(true)`.
  - `fill`: after the below-zero ask, `const own = ownNow()`; `press(!code ? clearCommandOf(sel.cells) : approving ? 'lw.placeApproved' : 'lw.edit', () => { const out = writeFill(code); if (out.written > 0) keepWords(); return out }, out => out.written > 0)`. Refused → `setNote(NOT_SAVED)`. Else read `r.out`; `if (code && written > 0 && own) wroteOwn.current = true`; saved with nothing skipped or pending → `onDone(true)`; otherwise today's notes, then `if (r.saved) onDone(true, true)`.
  - `writeFill` becomes a pure write that returns `{ written, skipped, pending, why, whyBy }`: no note, no close, no flag.
  - `fileDuty`: `press('lw.file', () => { keepWords(); return fileStraight(…) }, out => out.done > 0)`; refused → `setNote(NOT_SAVED)`; then today's note logic, closing only when saved.
  - `del` (second tap): `const ids = delAwardIds.current`; `press(clearCommandOf(sel.cells, ids), () => { const out = clearCells(sel.cells, ids); if (out.written > 0) keepWords(); return out }, out => out.written > 0)`; same pattern.
  - `decide`: `press('lw.decide', () => { keepWords(); return setBidStates(sel.cells, bid) }, out => out.decided > 0)`; refused → `setNote(NOT_SAVED)` (this also covers a refusal thrown inside the door, which today closes the window); then today's notes.
  - `postNow` and Post in: `saveWords()` where `keepWords()` was, `onDone(true)` where `doneOut(true)` was.

### 3.5 `state/changelines.ts`

- Delete `WAR_MOVED`, `WarMovedDay`, `elogWarMoved` and the `WAR_MOVED.length = 0` in `changeLinesFor`. Import `movedIn` and `portionOf`.
- `warInputLines`: beside the day sets, keep half-day sets per group (`wasH`, `nowH`, keys like `2026-07-20|am`). `halvesOf(inp, man)` reads the Input as the war does: `inputPeople([inp])` → `contribsOfInput(line)`, skipping `spill` tails, `portionOf(k.win)`; an Input the war gives nothing for counts both halves of each of its days. Each change records `same` (its halves equal before and after).
- `gone` = days that lost a half and gained none; `fresh` = days that gained a half and lost none. A day that did both is a leave changed in place and is left to its own line, as today.
- `told = env.type === 'lw.move' ? movedIn(env).filter(this man, this kind) : []`, asked before the skip test: `if (!gone.length && !fresh.length && !told.length) continue`.
- `said` takes only the changes that are not `same`, so a record merely edited beside the decision falls to `inputLines` and gets its remark, file and till lines. `holds` prefers a change that is not `same`; `iids` lists only those; the line's record is the one holding `told`'s landing days when there are any.
- The moved branch runs on `told.length || (gone.length && fresh.length)`. Its wording and the other two branches are unchanged. `approvedFor` and `backToBid` are filled from the new `fresh` and `gone`, which is what stops `warLines` saying "deleted" for a bid that was approved.

### 3.6 `state/person-delete.ts`, `replaysApproval`

Hoist `winsOn` and `covered` out of the Redo branch, unchanged, so both branches use them. The Redo branch and `takenDays` are untouched. The Undo branch keeps its two tests and gains a third:

```ts
if (!takenDays().size) return false
if (!(changes || []).some(ch => !!ch && ch.collection === 'inputs' && ch.op === 'put' && lwDays(ch.after) > 0)) return false
const had = winsOn('before'), has = winsOn('after')
return [...has].some(([d, list]) => d >= from && list.some(([a, b]) => !covered(had.get(d) ?? [], a, b)))
```

The Undo is refused only when, on some day from his posting date, his war-approved leave holds a time after the Undo that it did not hold before it. This is the old answer AND one more condition, so it can only let through an Undo the old rule refused, and only one that adds no approved time from that date. I read the brief's "the posting guard unchanged by one case" as "unchanged but for this one case". If the host meant "not changed at all": A1-1 cannot be closed without either this or putting the words back into a second Undo step.

### 3.7 `leavewar/ui/DayList.tsx`

`msg` becomes `{ text, by }`, `by` the entry that raised it. Three helpers: `say(text, by)` takes the line; `ok(by)` (an action went through) clears it unless it is another entry's words refusal; `wordsSaved(by)` (a leave's remarks box saved) clears only that entry's own words refusal and leaves any other line, which keeps round 3's rule that a remarks save never clears the award warning (`daylist.test.tsx` "D850: saving leave remarks keeps the day list's warning about the award"). `act(fn, fail, by)` and `actOn(id)` give every row button, `BidWords`' `onDone` and the "Add to the …" chip their own entry id; `LeaveWords` gets `onRefused={why => say(why, c.id)}` and `onSaved={() => wordsSaved(c.id)}`; the award editor uses `say(…, rec.id)` and `ok(rec.id)`. The line is drawn where it is today.

### 3.8 Documents

`docs/file-map.md`: `leavewar/state/moved.ts` and the new test file. Search `ui-contracts.md`, `feature-impact.md` and the Leave War seams page by subject ("drag window", "Changes", "moved") and correct what they state; I did not re-read them for this.

## 4. Every exit and its way out

| Exit | Command | Order inside | Saved | Taken back | Commit refused |
|---|---|---|---|---|---|
| A leave, pending | `lw.edit` | the leave, then the keeper | closes; partial: stays with the note | "Nothing could be written…"; nothing saved | "This change could not be saved." |
| A leave, Auto-approve on | `lw.placeApproved` | the same | closes; stays with "kept pending — …" | the same | the same |
| CSE, OD, Attach, Other | `lw.file` | the keeper, then the filing | closes; partial: stays | the door's reason ("already holds…") | the same |
| Grant OIL | `lw.award` | the keeper, then the grant | closes | the amount's reason, in the OIL line | the generic words, in the OIL line |
| Approve, Refuse | `lw.decide` | the keeper, then the decision | closes; partial: stays | "Nothing to decide…" and the like | the generic words |
| Delete, second tap | `lw.clear` or `lw.edit` | the Delete, then the keeper onto what stays | closes; partial: stays | "Nothing could be deleted…" | the generic words |
| Post out, Post in | the words as their own `lw.reqmeta` step, then the posting's own command | — | closes | the posting's reason; the words are already saved (unchanged, see question 1) | — |
| ✕, Escape, a tap outside, a tap on a grid day, Move… | `lw.reqmeta` (`saveWords`) | the keeper | closes | — | closes without the words, as today (§7) |
| A new drag, a drag on the Event or a Required row, a Move started from another window | `lw.reqmeta` through `flushRef` | the keeper | — | — | as above |
| An applied Undo or Redo, a change of period or open dates | nothing kept | — | — | — | N1, filed, not this round |
| The first tap of a below-zero ask or of Delete | nothing written | — | — | — | — |

In every row a partial press that saved has already carried the words, so the close that follows writes nothing and makes no step.

## 5. Tests — red first, lasting homes, guards

Rules as before: red first at the named assertion; never weaken an assertion without naming it; delete each scratch test once its lasting copy is in; delete `src/zz-scratch-*` at the end.

**New home `src/leavewar/ui/dragpress.test.tsx`** ("the drag window: one press, one command, one answer"), wired as `dragwords.test.tsx` is:
- F1: Astra 2 `proof` "final gate refuses %s" × 10 (red today at `[done.mock.calls, bid remarks, steps]`), with my added assertions that the note line (or the OIL line) reads "This change could not be saved." and the box still holds the words. Opus `filerefused` × 2. Fable `host-questions`' two commit tests (they refuse by the records changed, not by the command's name). My "the retry is ONE step; one Undo".
- A1-3 / A2-2 / Fb-3: Astra 2 `proof` "refused %s leaves the bid alone" × 5 and "correcting an invalid grant then Undo…"; Astra 2 `limits` (bad amounts 0, 366, 'bad'; good 0.5, 365; one duplicate and one new filing); Astra 1 `oil`; Fable `refused-press` × 2; mine: the words written onto an approved leave are taken back too. Red today at the saved remark and the step count.
- A2-1: Astra 2 `proof` "Delete with Inputs AM, approved PM and an award" (red today at `[2, 0]` for `[1, 1]`); mine: a member's Delete (red at the step count).
- Mine: a partial fill carries the words in its own step (red at the leave's remark).
- A1-1: Astra 1 `posting` (red at `globalUndo().ok`), with `overseas` as its guard.
- A1-2: Astra 1 `more` × 2 (red at the approved line's dates and the remarks line; red at the "deleted" lines).
- Guards worth keeping if round 3's files do not already hold them (builder checks, names any it drops): Astra 2 `exits` 15, `gate` 4, `returns` 5, `deleteaward` 3; Astra 1 `past-outer` 7, `past-gate-short` 1, `roundtrip` 21.

**`src/leavewar/ui/dragwords.test.tsx`** — Fb-2: Fable `till` × 2 (red at `bid.till ?? true`); mine: the till put back reaches an approved leave; untouched, a bid whose till is off is not rewritten.

**`src/leavewar/state/store.test.ts`** (or a small `warpress.test.ts`) — `warPress`: saved; taken back (a bid's words and an Input edited through the door both unchanged, no step, `out` returned); the commit refuses; the work throws; joined to a running command nothing is thrown.

**`src/leavewar/changelines-lw.test.ts`** — Fb-1: Fable `half-move` × 2 (red at one line, "moved … 20 Jul → 21 Jul"; the bell assertion stays in). A2-4: Astra 2's two-Moves test with the corrected read, and Astra 1 `past-buffers`' refused-Move pair (same turn, and after a moment). Guard, mine: a morning sent back beside the same kind's afternoon reads "approval taken back" (green today, must stay green under the half-day reading).

**`src/leavewar/m4bell.test.ts`** — a guard: after a Move the commit refused, the next Move's bell line names only its own day. Expected green on today's code too; if it is red, stop and tell the host.

**`src/state/person-delete.test.ts`** — the Undo rule on built changes: a request taken off beside a war-approved leave rewritten with the same hours passes (red today); the same with new hours from the posting date is still refused.

**`src/leavewar/ui/daylist.test.tsx`** — Fable `daylist-other-box` (Astra 1 `day` and Astra 2 `rows` are the same case; dropped as duplicates, named); Astra 2 `carry`; mine: another row's good action leaves the refusal, the same box's good save clears it; what a later action says takes the line. Astra 1 `retry` × 2 as a guard if not already held.

**Not brought in:** the 11 guards that turn over (above); Astra 2 `delete` and `report`; Fable's probe files.

## 6. Build order

| Stage | What | Host review before next (D4082) |
|---|---|---|
| 1a | The store: `gestureAnswer`, `warPress`, `clearCommandOf`, the till line; `warPress`' own tests | No, with 1b |
| 1b | The drag window: `press`, `saveWords`, `carried`, `remember`, `wroteTill`, every press; `dragpress` and `dragwords` tests | Yes. Fourth attempt at this window, saved data, and `gesture` is the wrapper every Leave War write passes |
| 2 | The Move's days kept with their command (`moved.ts`, store, sync), then Changes by half-days with the door asked first — two commits | Yes. It changes what Changes records about decisions, and touches the command wrapper again |
| 3 | The posting guard's Undo rule | Yes. A safety guard (D1545): it decides what Undo may put back for a man being deleted |
| 4 | The day's list's line | No. One component; its tests cover it |

Then the gates and the fix's reads. This round touches a guard and a refusal and fixes a fault that came back, so Fable and Opus join both Astras.

## 7. What is NOT changed

- The words rule 1a (`entriesNow`, `fillWords`, `ownNow`), and each press's order.
- `inOneWarCommand` and `gesture` for every other caller; the after-checks inside `fileStraight`, `setRequestWords` and `moveRecords` (other windows use them).
- What Delete takes and leaves. `clearCells` still leaves a war-approved leave that stands beside a leave filed on the Inputs page (the design's rule: a day holding two leaves is changed one at a time from the day's list — `warEditable`), and still closes without saying so when the award or bid beside it went; over two war-approved halves the window offers no Delete. Astra 2 calls this an older weakness. It needs his call (§8, 5); only the two-step Undo is fixed here.
- Post out and Post in: the words are saved first, as their own step.
- The one-day window, the closed-day window and the day's list's actions. They still act on the store's own answer, so a commit refusal there is not said. From reading, not run; no on-screen route is known. I recommend a filed item to move them to `warPress`.
- A close whose words-only save the commit refuses still closes without the words; the keeper still ignores a leave whose words the Inputs gate refuses. No reader reported either.
- The Discard guard and its count; N1.
- `ReqWords.tsx`, `BidPicker.tsx`, `Matrix.tsx`; the bell's line builder; `_carriedDays`; the guard's Redo branch.
- The Inputs page's own Changes lines (`crossLines`) still read by whole days. Not examined for the half-day case.
- The manning bubble's "last filed" marker is still set before the commit decides (a view aid; nothing shows without a manning change).

## 8. Questions for him

1. **A press the app refuses: are the typed words saved at that moment, or do they wait?** Saber (admin) drags over Ranger's pending LL of 10–11 Feb, whose remark is "Trip". He changes the remark to "Private", opens Grant OIL, types 0.3 days and presses Give. The window says "Days come in halves" and stays open with "Private" still in the box.
   - A (built, recommended): nothing is saved yet. When he corrects it to 1 and presses Give, the award and "Private" are saved together and one Undo takes both back. If he closes the window instead, "Private" is saved by the close.
   - B (today): "Private" is saved onto Ranger's bid at the refused press, as an Undo step named for Grant OIL. Correcting the grant is a second step, and one Undo then removes the award and leaves "Private".
   - The same choice covers a filing where every day already holds the thing, and Approve, Refuse or Delete with nothing to do. Under B I would save the words as their own "words" step; it is one line, trialled.
   - One part is not built either way: a refused Post out or Post in still saves the words first, as today. Under A it should wait too; say if wanted.
2. **A new line on this window when the app cannot save a press.** The window stays open and says "This change could not be saved.", the sentence the Move banner and the Balances page already use. No route on screen reaches it today; it will first show at the database step, when two people change the same day at once. Today the window closes as if done. Recommend as built. It is a line he will see, so it may need his look first (D1625).
3. **Reading, the posting guard (D1545).** Ranger has approved afternoon LL on 20–21 Jul, "Trip", and a posting out on 18 Jul with the Delete outcome. Saber drags both days, Auto-approve off, AM, types "Wedding", presses OL: two morning bids, and the afternoons now read "Wedding". He presses Undo. Today it is refused as if it approved leave. Built: it goes through — the bids go, "Trip" comes back; the afternoons were approved before and after. An Undo that would put an approval back from the 18th is still refused. Recommend as built.
4. **Reading, the day's list (D850).** A day holds a morning LL and an afternoon OL. The morning's remark cannot be saved and the list says so. Saber then presses "OK, seen" on a notice, or saves the afternoon's remark. Built: the line stays until the morning's own remark saves, or something newer is said. Today either clears it. Recommend as built.
5. **Found, not fixed: Delete beside a leave filed on the Inputs page.** Ranger has a morning LL filed on the Inputs page, an afternoon OL approved on the war and an award on 10 Feb. Saber drags the day and deletes. The award goes, the afternoon OL stays, and the window closes as done without saying so. Should Delete take the afternoon OL, or say that it stayed? Not built; to file.
6. Still open and untouched: D4115, D1362, and Fable's question of a box emptied after the window's own save (the saved words stay). Round 3's till question is settled by the build as its option A: off then on with nothing saved between writes nothing; put back after the window saved it, it is written back.

## 9. Re-walk rows and lessons

Re-walk, both sizes, reading the saved records after Undo, Redo and reload:
- Words, a file and the till unticked, then Grant OIL with 0.3, 0 and 366: the bid unchanged, no new Undo step; correct to 1, Give, one Undo brings everything back. The same with CSE, OD, Attach and Other where every day already holds it.
- After each refused press, close with ✕: the words are saved, one "words" step.
- Delete over a morning LL filed on the Inputs page, an afternoon OL approved on the war and awards, with words typed: one Undo brings the award and the remark back.
- A member: Delete over his bids beside his own approved leave, words typed: the note says what stayed; one Undo.
- A leave placed over three days where one is taken, words typed: one Undo.
- Untick the till, Refuse (the window stays), tick it again, close: the bid shows its till date again.
- With a Delete posting booked earlier: a morning bid placed beside approved afternoons with words typed, then Undo goes through; the Undo of a send-back from the posting date is still refused.
- Approve a morning beside the same kind's afternoon with words: Changes shows the approval on both days and the afternoon's remark line, and no "deleted". Move a morning away from beside its afternoon: Changes and the bell both say moved, Mon to Tue.
- The day's list with two leaves: where a refused remarks save can be reached on screen, save the other box and press another row's button; otherwise NOT REACHABLE, covered by `daylist.test.tsx`.
- NOT REACHABLE, covered by `dragpress.test.tsx`: every press the commit refuses; a refused Move followed by another in the same turn (`changelines-lw.test.ts`).
- Round 3's rows again: every exit keeps typed words; an untouched mixed drag through every exit.

Lesson kinds for §7.11:
- "A press checked only where it works: no row pressed a button the app refuses (a wrong amount, a day that already holds the thing) with words typed, then read the saved records and counted the Undo steps."
- "A command that began to carry a second kind of change, while everything that reads a command by its changes — Changes, the bell, a posting's guard on Undo — was checked only against commands that do one thing."
- "Leave read by whole days where a day can hold a morning and an afternoon of the same kind; tested with whole-day leave only."
- "A note passed between two parts of the app through a shared list, tested one action at a time; never two in one turn with the first refused."
- "A rule given to one box of a row (the remark) and not to its neighbour (the till tick); the walk never turned the tick back after a press had saved it."
- "One message line shared by several rows, checked with one row on the day."
- "Delete checked only where everything can go; never over a day where something must stay, followed by Undo."
- "A refusal only the last save step can give has no route on screen; each window's presses need a test of it, because the walk cannot reach it."