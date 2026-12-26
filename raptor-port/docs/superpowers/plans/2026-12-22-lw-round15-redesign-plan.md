# Round 15: the redesign after the seven reads (chat 517, 22 Dec 26) - the joined plan

For [LW-UNDO-LANDING-GAPS]. Status: **read by both readers and amended, 22 Dec 26 (chat 522); ready to build. "After its two reads", below, wins over everything above it.** Two designers worked apart on one order (his "ok", 22 Dec 26: Astra and a fresh Opus in Fable's place, for this job only): Astra's design is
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

## After its two reads (chat 522, 22 Dec 26): this section wins

Astra's read: `../briefs/2026-12-22-lw-round15-plan-read-astra.md` (it ran nothing: the PC's lock was held). Opus's: `../briefs/2026-12-22-lw-round15-plan-read-opus.md` (it ran five files: seven cases fail on the trial). Their tests:
`D:/raptor-work/522/held/tests-astra`, `tests-opus`. **Each point is a claim until its test has failed for the host: written first in its stage, struck here if it does not fail.** A = Astra, O = Opus.

**R1, whose history** — **REPLACED 23 Dec 26** for the remark, till date and documents by `2026-12-23-lw-round15-history-words-by-days-plan.md` (told by the day, never by the record); the last line below stands.
- No pairing of a leave that went with one that came when the command is a Move (`lw.move`): a Move changes no words, and the trial wrote "Dentist → Wedding" for a remark nobody changed (O-H1, ran). Test it with its Undo.
- The joined leave's lines carry ITS OWN days, never the whole new run: Sunday's history must not say Sunday changed (A-H6).
- The squadron of a line about ALL AVAIL, or led by it, is `inputUnitOf`, the app's one answer; the trial put the stamp first, which can be out of date beside a named man (A-H7).

**R2, was it really saved**
- **20 files, one check before the act, for every press of the drag window:** a bid, an approved leave being refused or sent back, a held bid about to be approved, and the bids one new bid replaces. Where the files already there and the ones he added pass 20, refuse with sentence 2 and change nothing
  (A-H1, A-H2, A-H3; O-H2, ran). The trial's new file order in `setCell` stays OUT: it only changes which file is lost in the one-day window, and that window's own cut is [DOC-ONE-BUTTON]'s (O-H9, ran).
- The note names the FIRST refused day's week; two damaged weeks gave no name (O-H6, ran; A-H8). The kind of lock is read from that week, never from any unreadable one.
- What to do next (sentences 1 and 2) is printed at a close too; the trial drops it there (O §4).
- `bidRun` compares WHICH squadron, not only "ours or not": two moves in one run are two ends (A §4). Approvals and the grid group a run by the same body.
- Ways out that cannot wait (a new drag of other days, another squadron): where a dragged day is another squadron's, his words count as about to be lost, so "Discard what you typed?" is asked as for any lost words (O-H8).
- A leave's words are read back as a bid's are, and the check table names both spellings of each kind (`t` / `remarks`, `docs` / `docIds`, `till`) (A §4).

**R3, Escape and what is in front**
- "In front" means the newest window IN SIGHT, for the keys and for the look alike: a hidden day window left the Calendar deaf to Escape (O-H3, ran).
- One answer to "does this box own Escape": it holds something typed and not saved. An untouched box owns nothing (A §3, O-H7). It turns over `floatwindow.test`'s "box on the page BEHIND" case: named to him (D4303).
- Joining the list: an armed seat on Edit Schedule (O-H5, ran), the SANS "Highlight" list, the Medical page's date picker, the Inputs day's question and people picker, the type legend (A §3; not run). `AvailWindow` and `ChangesWindow` lose `makeEscWaits` for the list's own order.
- `escToTop` gives a new number even to the entry already last; a box gone for a moment joins again when it returns (A §4).
- What is DRAWN in front is checked pair by pair against the list, in a real browser, before row 14 is called closed: the Legend and the red list, sheets, the Calendar, raised sheets (A §4).
- `escabove`'s rewrite: "keys in a page box: something still closes" gives a new answer, so it is a turned-over test, not "the same answers" (O §4).

**R3 as built (chat 525, 22 Dec 26), where it differs from the lines above:** a box he has typed in is OFFERED the press first; one that does nothing with Escape (a search box, a Traffic line) leaves it, and the front thing closes, so a press is
never lost. A question sheet holds a thing back only when it opened after it, for every entry. What hangs inside a floating window comes forward with it. Where a floating window stands over a blocking one, the layers are numbered from the order
(`layerOf`, 410 to 419), so three deep (Calendar, Events, OIL list) is drawn as it closes. `TypeLegend`'s `front` is handed but no longer read: `InputWindow.tsx` is chat 515's. The board's "Cancel …?" closes with the keys on its buttons.
Turned over beyond the plan's list (D4303): `inputskeys` F7's search box, `escwindows`' schedule box (words typed first now). Still to do for row 14: the Legend and the red list join in R4; the pairs in a real browser.

**R4** The exact-days part of "Open for bidding" joins the list; `PersonWindow`, `GradesSheet` and `FlyEdit` put a typed value back only while theirs is the window in front (A §3, O §3; `FlyEdit` is chat 515's: tell them). The roll-call table covers `src/ui` and
`src/tracker` too, and counts `onKeyDown` handlers that read Escape by any name (A §2, O §2).

**R4 as built (chat 529, 22 Dec 26):** the Legend, the red list, the grade list and the grid's three small boxes join by `lwPopCloses`, which also gives each its LAYER from the list: drawn on the page itself, each stood behind the window it opened over. Move, the menus, the colours, "Pick dates…", exact days, a new grade's row and the Required cell's box (`FlyEdit.tsx`, with chat 515's word) join by `lwEscCloses`. A typed figure is put back by the window itself (`Sheet.tsx` `onEscape`), so the person window and the Grades window keep no listener. **Row 12 struck:** no test fails, since the list takes an untouched box's press first. The roll-call (`ui/escape-rollcall.test.ts`) covers all of `src`, and allows no other spelling or name for the key. Turned over (D4303), the key pressed on the page's body, the same answers: `flyrows`, `eventshort`, `flytype` (twice). Still to do for row 14: the pairs in a real browser.

**R5**
- **Rows 7 and 8:** a fresh drag of the SAME cells, his words refused: the new window opens with his words in it, its Delete at rest and its cross waiting afresh. The key alone threw them away (A-H4; O-H4, ran). The readers' own row 8 test typed the words again and hid it: the kept test drags only.
- **Row 3, the list:** each dragged day's every absence that is a leave approved on the war, on a row he may change, by its own id (`absenceMovable`'s test, never `mainAt`), one body for `deletableIn`, `clearCells`, `decidableIn` and `setBidStates`:

| The day holds | Delete | Refuse |
|---|---|---|
| two approved halves | both | both |
| an approved half and a half filed on the Inputs page, a medical, a course or an overseas duty | the approved half only | the approved half only |
| an approved half and an OIL award | both, the award named first (D260) | the leave only |
| an approved half and a waiting bid | both | the waiting bid only, as today |
| another squadron's day, or a locked week | the door's own answer | the same |

  Days are counted, not halves. Members get nothing new. `leavewar/ui/movestandard-synced.test.tsx` pins "Move and not Delete" for an approved half beside a filed one: turned over by D260, named to him (D4303). Afterwards: his words on both refused halves and on nothing deleted, one Undo, Redo, reload, history, bell, balances.
- **Row 10:** the same question hangs from two places in `BidPicker.tsx`; Tab is held in the shared card, not in one window.

**R5 as built (chat 530, 22 Dec 26):** the list is `warLeavesAt`, and the whole-leave window's Delete reads it too (it left out a day where another approved half stood; its test failed first). A day of which one half goes and one stays counts as both done and skipped. The 20-file check runs before a Refuse from the drag window, for one man or several; leaves the door itself would refuse are left out of it, so its own reason is said. Every finished drag has its own number, and a fresh drag of the same cells is also given words that had nowhere to go yet (typed over empty days), as before; the Duration starts afresh, as on any new drag (a half-filled Grant OIL did too, until R7). Tab is held by `AskCard` for every question card. Turned over (D4303), by D260: `movestandard-synced`'s "a block's Delete would take nothing" and "Move and not Delete" (now both are offered); `dragpress`'s "Delete with CSE" and "with OD, approved PM and an award": the approved leave used to stay and the day read as skipped, now it goes and the course or duty alone stays.

**R7 (chat 530, 22 Dec 26): four slips the six reads found in R2 and R5, each reproduced first; eight cases seen failing.** (1) "Saved" compared his typed words with what a leave had made of them: a leave cuts "till 11 Feb" out (D948, D953), so every press over it was refused. Each entry now says how it keeps a remark (`wordskeeper.ts` `asKept`). (2) A leave is read back by its own id, so one that begins before the first period takes words too. (3) A tap on a day had already asked "Discard what you typed?", and the close asked again. (4) The same cells dragged again keep a half-filled Grant OIL. And the note says "can't go on the days in 149" (the fresh Opus's wording). The other finds, and who holds them: `D:/raptor-work/530/findings.md`.

**R8 (chat 530, 22 Dec 26): the small older faults of the six reads, each seen failing first.** R8a: a new grade put away by Escape was saved as the keys left its row (row 21). R8b: (1) a leave a damaged week keeps gives its reason, the week by name, in the drag window and in the leave's own (row 14, D4273; before, "already decided, or filed on the Inputs page"). (2) An award or a bid beside such a leave goes, one day dragged or several (row 24). (3) Two halves of a day are one day decided (row 16; **taken back 23 Dec 26 under D4410: Approve and Refuse count leaves again, two halves two, as the live app does; Delete counts days, as it always has**), and Approve takes every refused half, not only the top one (row 17). (4) `clearCells`, `clearRecords` and `setBidStates` counted what the last check then took back; they now count nothing and return `stopped`, and the leave's own window stays open with the drag window's "Blocked:" note (row 20). (5) Found by the words' reader: a one-day Delete closed without a word where one half stayed. The words were read once by a fresh Opus (D4345) and are for his look: "Only part was deleted. Some leave is still there: …", "Only part was changed. Some leave is still as it was: …", and that note in the leave's own window, where D4241 and D4273 name only the drag window (a reading). **Tests whose expected answer changed (D4303):** `m4page` "a whole bid clears both refusals" (2 decided, now 1 day: no ruling, to be put to him), `dragwords-keeper` "delete does nothing" (the untrue reason, now the week: D4273), `blockedwords` (a capital after "Blocked:"), `bothhalves` "a locked week" (the reason too, stricter). Row 19, the wrong day named by Refuse from Approvals and the day's list, waits for the join (`sync.ts`).

**After the six reads (22 Dec 26): two families came back**, Escape and what is in front, and the change history. **A fresh Opus for each finds the cause and redesigns now, in Fable's place; he runs Fable on the same faults later, blind, and the host compares the two (D4336, 22 Dec 26, in place of his "b" to wait).** Nobody patches those rows outside that design. The list, row by row: `../briefs/2026-12-22-lw-round15-six-reads-findings.md`. The small faults outside them are R8.

**Where the two readers disagreed.** The bid over 15 to 17 Jul: Opus says D4279's "drag that day alone" settles it, Astra says D1339's one entry, one remark, does. Neither ruling was asked about a man who moves in the middle. **Built as chosen above (the home days save), put to him as
question 4;** it is one body (`bidRun`), so his other answer is a small change. The second cross and the held posting: both say the build departs from his words (D4330, D4278); questions 1 and 5 say so plainly.

**Not brought into the kept tests:** the readers' "Stay" cases for row 11 (accepted, D4182).

## New sentences for the grey note (Opus drafts, another fresh Opus reviews, D4345; the 20-file one goes to him first, D3255)

1. A dragged day is another squadron's: whose he is and from which day; the remark cannot go on those days; nothing was saved; drag only the days he is this squadron's, left out when there are none.
2. The leave holds 20 files, its limit; nothing was saved; take a file off or add fewer.

## His questions (none holds up the build; put on one page with pictures of the real app)

1. The second cross after Delete was tapped once (above, 2). The agent's lean: as built, try once more, for the warning has gone from the screen.
2. 149's ALL AVAIL input handed to a man of 142 is told in 142's history alone, and so is a change of remark on 149's input that names 142's man first. Both designers: tell it in both.
3. A member's own refused bid on a day closed for bidding, dragged with a day that can take his remark: it is passed over without a word today.
4. One bid placed over 15 to 17 Jul, the man 149's from the 16th, and only the 15th is dragged and given a remark: saved on the 15th alone (built), or refused because it is one bid?
5. A posting that is due but held (it would leave no admin able to sign in), or that failed once: Post out is dimmed today, though his D4278 says due but not run stays lit. The agent's lean: keep it dim, since pressing cannot run it.
Question 1 is a departure from D4330's words as built, and is put to him as one.

## Files other chats hold

Chat 515: this plan touches `leavewar/sync.ts` only in `doorApprove`, and none of its other files (`engine/inputs.ts`, `ui/inputedit.tsx`, `InputWindow.tsx`, `FlyEdit.tsx` stay as they are). `state/changelines.ts` is ours until the join.

## After the build

The full unit suite and the browser parts on GitHub; the type-check and the code check; then the seven fresh readers (D4341: a redesign takes the seven; Fable's read is owed and may come after the other six, once its allowance is back, D4335); then the FULL walk, re-sized, with real keys on every page that has a
floating window (Inputs, SANS, Edit Schedule, Balances, Approvals, Admin → Users), and pictures of what stands in front (the Legend and the red list over each Leave War window, on a desktop and a phone).

## For the backlog (older, not this round's)

Refuse without words over an away bid says "no bid"; `ClosedNoteSheet` and `DayList` ignore a refused save of a bid's words (with D4243 and D4332); the line for a leave cut in the middle names its first piece only.
