# Round 15: the redesign after the seven reads (chat 517, 22 Dec 26) - the joined plan

For [LW-UNDO-LANDING-GAPS]. Status: **the plan, before its two reads.** Two designers worked apart on one order (his "ok", 22 Dec 26: Astra and a fresh Opus in Fable's place, for this job only): Astra's design is
`../briefs/2026-12-22-lw-round15-redesign-astra.md`, Opus's `../briefs/2026-12-22-lw-round15-redesign-opus.md`, both word for word. The faults: `../briefs/2026-12-22-lw-round15-reads-findings.md`.
**This page wins over both; where it is silent, the Opus design's steps hold** (its trial was built and run: `D:/raptor-work/517/held/design-d2-trial.diff`, a guide for the builder, never applied unread).

## What both say went wrong

A fact known in one place was dropped and worked out again somewhere else: who is in front, whether a write was taken, which week refused it, whose line it is. So one owner for each fact, and nobody else guesses.

## What was chosen, kind by kind

| Kind | Rows | Chosen | Why | Taken from the other |
|---|---|---|---|---|
| 1. Escape and what is in front | 4 9 12 13 14 | Opus's steps 1 to 7 | the same shape in both (one ordered list, for the keys and the eye); Opus's is built, tried on about 50 test files and takes out as much code as it adds | Astra's extra tests, below |
| 2. Was it really saved? | 15 2 6, 20 files, Q1 | Opus's steps 1 to 6 | the same contract in both (a refusal carries its reason; "saved" is read back); a refusal that throws needs no planning pass, since the command takes everything back | Astra's extra tests; its warning on callers that ignore a "no" |
| 3. Whose history, and a joined leave | 1 5 | Opus's, by half-days, with `told` | tried; it found two traps in the readers' fix (a false second line, a line said twice) | Astra's rule: match only inside one command, and keep a record's own identity where it goes on |
| 4. Logout | 11 | **not built** | accepted under D4182: no Logout of its own in the Microsoft build | the reason in a comment for `ui/logout.ts` line 17, and its untrue comments mended |

## Where they disagreed, and the ruling followed

1. **A bid over 15 to 17 Jul, the man 149's from the 16th, only the 15th dragged.** Astra: refuse, it is one bid. Opus: the bid's run ends at the move, so the 15th saves. **Opus's.** D4279 stops a press when the remark cannot be
   saved on a day he PICKED, and tells him to "drag that day alone": Astra's reading would make that advice fail. An approval already splits at the move.
2. **The second cross after another tap has replaced the grey note** (Delete tapped once, a below-zero first tap, a bad OIL amount, "Nothing to decide"). Astra: D4330's letter, it closes. Built: it tries to save again, since the
   note that warned him is no longer on screen. **Not changed here: his to decide** (question 1).
3. **A posting that is due but held** (the last admin). Astra: lit, by D4278's letter. Built: dim, since pressing cannot run it. **Left as built**, named to him at the close.
4. **How deep the source check goes.** Astra: read the syntax tree. Opus: a counted table of files. **Opus's, with its third table** (every `keydown` listener under `leavewar/`): plain, and it fails on any new one.
5. **The 20-file limit when leaves JOIN or are put back.** Astra: now. **Not now:** [DOC-ONE-BUTTON] has it (D3255). Here only what the drag window's own save needs: no file dropped or pushed out in silence.

## The build, in order; each a commit, its failing tests first

| Stage | What | Rows | Risk |
|---|---|---|---|
| R1 | Kind 3: `state/changelines.ts` (`unitFor`; the joined leave paired by half-days) | 1 5 | medium |
| R2 | Kind 2, whole: `leavewar/state/store.ts`, `leavewar/sync.ts` (`doorApprove`, two lines), `state/store.ts` (`protectedTouched`, `runInputWrite`), `blockedwords.ts`, `wordskeeper.ts`, `SelectSheet.tsx`, `reqdraft.ts` | 15 2 6, 20 files, Q1 | high |
| R3 | Kind 1, steps 1 to 4 as one change: `ui/sheetfocus.ts`, `floatwin.ts`, `winorder.ts`, `FloatWindow.tsx`, `leavewar/ui/lwescape.ts` (new), `Sheet.tsx` | 4 14 | high |
| R4 | Kind 1, steps 5 to 7: the lists, menus, Move, the grade list, the figure box; the roll-call test with its three tables | 9 12 13 | medium |
| R5 | The host's four. **3:** the block's Delete, and Refuse, take every approved half the person may take, by a list of their own, never the "exactly one" rule. **7, 8:** a new key for each finished drag. **10:** Tab held in the "Delete …?" question | 3 7 8 10 | high (3), low |
| R6 | `ui/logout.ts`: the reason for `flushSync`, the comments. A posting that comes due overnight with its form open (Fable's Q2): a test; mend it only if it fails | - | low |

`keep()` gets what was heard as an argument, never through a module variable. `wordsMissingOn` is the one list of the kinds of word; a test holds that every key of `TypedWords` is in it.

**Tests added from Astra's design:** two neighbouring bids that become alike once the first is written; a refusal at the first, the middle and the last day of a run; a write that leaves out one field; both opening orders of
every pair, three windows, a close that refuses while something stands over it, the Legend hidden behind another tab and shown again; a second damaged week that has nothing to do with the press. After every refusal: both stores,
the history, Undo, the bell and the draft as before. After every success: Undo, Redo, reload.

**Tests turned over (D4303), each to be named to him:** `ui/escabove.test.tsx` rewritten on the new functions, the same cases and answers; `flyrows.test` and `eventshort.test` press the key on the page's body, not the window,
the same answers; `leavewar/multi-sqn-fixread16.test.ts` types over his two leaves only, by D4279.

## New sentences for the grey note (Opus drafts, another fresh Opus reviews, D4345; the 20-file one goes to him first, D3255)

1. A dragged day is another squadron's: whose he is and from which day; the remark cannot go on those days; nothing was saved; drag only the days he is this squadron's, left out when there are none.
2. The leave holds 20 files, its limit; nothing was saved; take a file off or add fewer.

## His questions (none holds up the build; put on one page with pictures of the real app)

1. The second cross after Delete was tapped once (above, 2). The agent's lean: as built, try once more, for the warning has gone from the screen.
2. 149's ALL AVAIL input handed to a man of 142 is told in 142's history alone. Both designers: tell it in both.
3. A member's own refused bid on a day closed for bidding, dragged with a day that can take his remark: it is passed over without a word today.

## Files other chats hold

Chat 515: this plan touches `leavewar/sync.ts` only in `doorApprove`, and none of its other files (`engine/inputs.ts`, `ui/inputedit.tsx`, `InputWindow.tsx`, `FlyEdit.tsx` stay as they are). `state/changelines.ts` is ours until the join.

## After the build

The full unit suite and the browser parts on GitHub; the type-check and the code check; then the seven fresh readers (D4341: a redesign takes the seven; Fable's read is owed and may come after the other six, once its allowance is back, D4335); then the FULL walk, re-sized, with real keys on every page that has a
floating window (Inputs, SANS, Edit Schedule, Balances, Approvals, Admin → Users), and pictures of what stands in front (the Legend and the red list over each Leave War window, on a desktop and a phone).

## For the backlog (older, not this round's)

Refuse without words over an away bid says "no bid"; `ClosedNoteSheet` and `DayList` ignore a refused save of a bid's words (with D4243 and D4332); the line for a leave cut in the middle names its first piece only.
