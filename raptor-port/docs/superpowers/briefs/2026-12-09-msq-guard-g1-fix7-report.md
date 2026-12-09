# G1's seventh fix round — every bell press says whether it still stands, by default: the builder's report (chat 325, 9 Dec 26)

The brief: the coordinator's prompt (chat 325, `D:/raptor-work/325/g1-fix7-builder-prompt.md`), four items over the four blind
reads of fix round 6 (`D:/raptor-work/325/reads7/g1g-read-{astra,opus,fable,security}.md`) and their proofs, and **item 5**,
sent by the coordinator during the round from its full unit run on `d6b415164`. Built by a fresh Fable 5.2 (his D2233: a fault
a fix meant to close, come back, is Fable's to fix) on `claude/msq-s1-guard-6ae5e1`, in `D:/raptor-work/chats/guard-323`, from
`d6b415164`. Nothing pushed.

## Status

**All five: READY FOR INDEPENDENT REVIEW.** Items 1, 2, 4 and 5 reproduced red first; none was a false positive. Item 3 is a
roll-call: its own plants are its red (below).

## What it does now, in plain words

1. **A bell line about a man (a squadron's Plan line, a posting line), pressed on Help with "Report a problem" typed** —
   "Discard what you typed?" stands; meanwhile the man is archived or deleted. Now Discard keeps Help and both fields as typed,
   opens nothing, and the line is read (nothing is said — only an input's line says "That input is gone"). Before, Discard left
   Help, the report gone, for Admin → Users with nobody to show. The same from a squadron he only views: he stays there.
   With the man still listed, Discard opens Admin → Users at his row, as before.
2. **The lit bell's access request**, pressed the same way, the request answered by another admin while the card stands — now
   Discard keeps Help as typed and says nothing. Before: Admin, the report gone, "0 waiting for access to 142". Still waiting:
   Admin and "1 waiting for access to 142", as before.
3. **A Leave War line and his SANS reminder**, the line gone from his bell while the card stands (a right ended, a newer line
   in its place, the squadron switched off in his bell) — now Discard keeps what he typed and opens nothing. Before: the page
   changed for a line no longer in his bell. Still his: its page opens, as before.
4. **The bell's bug-report tap** over a half-typed form, the reports seen meanwhile (his other device) or his right to read
   them gone — now Discard keeps the form and says nothing. Before: Help, and "1 new bug report" with none new.
5. **The Calendar's count of asks** no longer rides from one person's session into the next (item 5).

Why it should not come back: the test "does this tap still stand" is now written once and **built into the press itself** by
the bell's own code, so no branch spells it and none can leave it out; and in every test the page door fails a bell press that
arrives without it.

## Changes, item by item (commits)

| Item | Commit | What changed | Its tests |
|---|---|---|---|
| 1, 2 | `baf0a8dd3` | `ui/topstate.ts` — `tapStands(n)` (`stillHis && !lineOpensNothing`), built once into `openNotice`'s opts `o` as `still`, with `gone` (the tap again); every branch hands `o` on whole — posting, Plan, SANS reminder, Leave War line, holiday's line, input's line — and the entry's whole-tap check is the same function; the bug-report tap hands `still: bugAlert`. `state/belltap.ts` — `openBellRequest` builds `still` (the request still waiting, the same person) into the opts it hands to `open`; no `gone`. `leavewar/sync.ts` — `openWarAt`'s own question judges the press's `still` before the Leave War windows close, its `gone` run instead. `state/guard.ts` `STILL_DOORS`, `checkPress`; `testing/entry-checker.ts` its fifth check `press`; `state/store.ts` `setPage` and `ownSquadronFirst` tell it first thing — a press by `'line'`, `'bell'` or `'card'` with no `still` fails the test it happens in (nothing in the app) | new `ui/msq-guard-tap-stands.test.tsx`, 18: the four proofs taken in, each with its control; the same from 150 (the page door's other road), the access request there too; the Leave War line, the SANS reminder, the bug-report tap; the loud check (2) |
| 3 | `b89ad7aa3` | `ui/msq-guard-rollcall.test.ts` — `STANDS_ROLL`: a row for each of the 17 page-door calls and the 14 helper calls — "hands" (the text on the call that carries it, and the exact place it is built) or "must not", with its reason; a call naming a bell door must be "hands" | +4 in the roll-call: the rows; the page door tells the checker first thing; one body, one `still` and one `gone` in `openNotice`; the plants |
| 4 | `da4240573` | `state/store.ts` `landOwn` — after its Tracker question answered as a Stay, a press that no longer stands runs its `gone` | `tracker/msq-bell-input-ask.test.tsx` +2 (Discard them, Stay) |
| 5 | `0f72b2112` | `ui/pops.ts` — `DAYSWIN_ASK`'s entry in `POPS_RESET` (back to 0) | `ui/pops.test.ts` — the standing test, +1 |
| — | this report's commit | this report; `docs/file-map.md` | — |

Older tests touched, none loosened: two tests that name a bell door at the page door by hand (`msq-guard-pagedoor.test.tsx`,
`msq-guard-discard-bell.test.tsx`) now hand `still: () => true`, as every bell press does; four roll-call rows that quote a
call's exact text were re-pointed to the new text (the bug-report tap twice, the two `enterForLine` calls), each row's kind
unchanged; the door helpers' row for `openWarAt`'s question went from "must not" to "hands on" (its reason was untrue for a
line that leaves his bell).

## Failing-first evidence

Logs in `D:/raptor-work/325/gfix7/`.
- **1, 2** (`i1-red.txt`, on `d6b415164`'s code): 9 of 16 failed — every "gone" case (`['admin', null, null]` for the Plan and
  posting lines; `['u142', 'admin', …]` from 150; "0 waiting…" for the request; `'leavewar'` and `'inputs'` for the two lines;
  Help for the bug-report tap); the 7 controls passed. Green after (`i1-green.txt`, 16). The loud check (`i2-red.txt`): 2 of 2
  failed; green after (`i2-green.txt`, 18).
- **The readers' own proof files, as written** (`proofs.txt`): 4 files, 11 passed.
- **3**: the code was already in when the roll-call was written, so its rows never ran red; its fourth test plants the four
  failures (a new caller, a Plan line without the bell's opts, the opts without their `still`, a "must not" for a bell press)
  and each is reported.
- **4** (`i4-red.txt`, on the code without its one line): 2 of 2 failed — "the line read: expected true to be false". Green
  after (`i4-green.txt`, 5). (The first red run also had a set-up gap — the line was not in his bell's store, so it could not
  be marked read; fixed, then run red again without the line of code.)
- **5** (`i5-red.txt`): the standing test failed, "DAYSWIN_ASK: expected […] to include 'DAYSWIN_ASK'". Green after
  (`i5-green.txt`, 5). The added test was not run red by itself.

## The builder's readings (none is his rule; none tagged in the code)

1. **The Leave War line and the SANS reminder are handed the same `still`** (the readers differed). Their subject cannot turn
   into "opens nothing", but the line can leave his bell while the card stands, and every other road of the tap already stops
   for that (`again`, the Tracker's question). A line no longer in his bell: nothing changes, nothing is marked, nothing said.
2. **The access request, the bell's OIL tap, the OIL list's card and the bug-report tap hand no `gone`**: after Discard with
   the target gone he stays where he was, nothing said. Running the bell again would open something else (its list).
3. **The bug-report tap was given a `still`** though no reader named it: the same shape (a toast and a page for something no
   longer new). Its door was left unnamed, as built — so the checker's rule does not see it; its roll-call row holds it.
4. **The tap's first check stays `lineOpensNothing` alone**, not the whole `tapStands`: a first press comes from a line drawn
   in his bell, and `again` already asks "still his" before every re-run; adding it to the first run would change what a
   direct call does for a hand-made line in the tests.
5. **The loud check is for the three bell doors only** (`'line'`, `'bell'`, `'card'`), and lives in the test set-ups; in the
   app a press with no `still` goes on as before, never refused.
6. **Item 4 is reachable by no press today** (the held draft is made only by the raw switch — the test file's own note). Built
   anyway, one line, so "a `gone` step after every wait" is true on that road too. It also runs after his own Stay when the
   press no longer stands — as the bell's door already does for a line (fix round 5).
7. **Item 5**: the count goes back to 0, its start value. Nothing reads it between sessions — the Calendar window itself is
   closed by the entry above it.

## Not changed, noted

- **The Calendar's "Add a period for …" buttons** (`ui/HolidaysPanel.tsx`, two calls of `openNewPeriod`) are page-door
  callers that hand no `still`. Not a bell press. By reading: if another admin makes a period over those dates while "Discard
  what you typed?" stands, Discard still leaves the page (its form gone) and opens the New-period window for dates now covered;
  the window's own Create then refuses. Their roll-call rows say so. Not built, not red-tested — for the coordinator to file.
- The tidiness notes' rename of `goneSince` (it acts as well as asks): not done — four tests pin its name.

## Re-walk steps for the coordinator (phone = his iPhone 402 × 874, desktop = 1536 × 864)

1. *Desktop and phone, two admins*: Hunter on 142's Help, a category picked and "KEEP THIS REPORT" typed; press a "Given Plan
   of 142" line about Outlaw → the card under the line; the other admin archives Outlaw; Discard. Expected: Help with both
   fields as typed, nothing opened, the line read, nothing said. Again with a posting line and Outlaw deleted. With Outlaw left
   listed: Discard opens Admin → Users at his row.
2. *Desktop*: the same from 150 (which Hunter only views), Help typed there. Expected after Discard with the man gone: still
   150, Help as typed, the line read. With the man listed: 142, Admin → Users at his row.
3. *Desktop and phone, two admins*: a request to join 142 lights Hunter's bell; Help typed; press the bell → the card; the
   other admin declines the request; Discard. Expected: Help as typed, no "waiting for access" message. Left waiting: Admin →
   Users, "1 waiting for access to 142".
4. *Desktop, two admins*: Help typed; press a Leave War line (or his SANS reminder) → the card; the other admin takes Hunter's
   admin right away (or, for a bidding line, opens bidding again over the same dates); Discard. Expected: Help as typed,
   nothing opened. Unchanged: the Leave War (or the SANS calendar) opens.
5. *Desktop*: Saber on Admin → Users, "Add a person" with a callsign and initials typed, a new bug report lighting his bell;
   press the bell → the card; on a second device as Saber open Help; Discard. Expected: "Add a person" as typed, no "new bug
   report" message.

## Checks, with real counts

All from `raptor-port`; logs in `D:/raptor-work/325/gfix7/`.

| Check | Result |
|---|---|
| Each item's new tests, alone | PASS (`i1-green.txt`, `i2-green.txt`, `i3-green.txt` — the roll-call, 78 — `i4-green.txt`, `i5-green.txt`) |
| The readers' four proof files as written (`proofs.txt`) | PASS — 11 passed |
| The neighbours by path filter, under the checks lock, after all items — `src/ui/msq-guard-`, `src/state/`, `src/tracker/msq-`, `src/ui/topstate`, `src/leavewar/`, `src/ui/msq-`, `src/ui/pops` (`final-neigh.txt`) | PASS — 730 files: 11773 passed, 5 expected fail, 21 skipped, 9 to-do, **0 failed** |
| Under the lock: `npm run build` (`final-build.txt`) | PASS |
| Under the lock: `e2e/msq-guard-discard.spec.ts`, every project (`final-e2e.txt`) | PASS — 62 passed, port 4393 |
| `npm run lint:changed` (`lint.txt`) | PASS — "no new finding" |
| `npm run docsize` (`docsize.txt`) | PASS — "docsize OK — every record accounted for" (its standing note, "OVER by 1586, deferred (D29)", is the branch's, not this round's) |
| The full unit suite | NOT RUN, as briefed (the coordinator runs it) |

No browser case was added: every case is held by unit tests that press the real controls in jsdom.

## Lesson for the walks (D1297)

**"A safeguard a caller must remember to ask for will be missed by the next caller — build it into the one place every caller
passes, and make its absence fail a test."** Filed here for the coordinator to write into the order's §7.11 if he keeps it.
(Not written into the order by the builder.)
