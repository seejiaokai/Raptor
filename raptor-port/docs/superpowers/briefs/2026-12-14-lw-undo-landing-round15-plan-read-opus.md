# Fresh Opus check of the round 15 plan

How I worked: read-only. I changed no file and ran no test. I read the plan, the faults sheet and the read-14 tests, then the code the plan names (`ApprovalsPage.tsx`, `approvals.ts`, the decide and stale parts of `store.ts`, the approve door in `sync.ts`, `lwnav.ts`, `LeaveWarPage.tsx`, the landing in `undo-wire.ts`, and the not-a-step list in `timeline.ts`). I also read the full rows of the eight rulings, the Leave War rules page lines on Approvals, `m4page.test.tsx` and the Back test in `e2e/leavewar.spec.ts`. Every claim below comes from reading the code, not from running it.

## 1. Is the shared cause right?

Mostly yes. Approvals keeps a remembered copy of its lines and repairs it by chasing record ids, and that is the family behind faults 2–5, 7 and 8. Two parts of the plan's account are wrong or missing:

- **Section 1, point 2 is wrong.** It says the commit listener runs `followDecision` "while the page waits behind the grid". In fact the branch `if (!restoring || !shown)` also runs on every `lw.decide` or `lw.placeApproved` commit **while the page is up**, including the page's own Approve and Refuse presses.
  - At that moment `visit` has not been marked yet, so `replayWar` is undefined and `followDecision` re-points the neighbouring lit lines to the new leave id.
  - This is how a lit Wed stays working after Tue is approved between Mon and Wed (the approve door joins the three into Mon's leave and drops Wed's old id), or after Tue is refused out of a Mon–Wed leave (Wed becomes a new piece with a new id).
  - So `followDecision` is not only a slim-bar repair. The plan deletes it outright. See finding F1.
- **`visitPieces` also serves the page-up path.** It splits a lit line when a change arrives while the list is up. Removing it means one changed day greys the whole lit line on the page. That is rare today, but it is the database step's case (another admin's change).

## 2. Does the plan, built as written, close each fault and the seven extra cases?

| Item | Closed? | Why |
|---|---|---|
| Fault 1 | Yes (step 1) | — |
| Fault 2 | Yes | Disarm on going to the grid. |
| Fault 3 | Only if Q-B picks (1) | Under Q-B (2) a grid Redo shows grey "Already approved by Saber" with both buttons off. That is the fault 3 screen exactly. See F5. |
| Fault 4 | Yes | Two lit lines, no Tue line. |
| Fault 5 (a), as reported | No | After the first fresh Back there is no Tue line left to tap, so "reopen the grid" must go through another man's line. The Undo at the bar then brings Tue's approval back, but Back shows only that other line, so Tue's approval appears nowhere. The plan's test changes the steps (Undo before the first Back). |
| Fault 5 (b), as reported | No | Steps: Refuse Tue, tap its dates, move it to Wed, Back. The fresh list shows Wed pending. Tap Wed's dates (so the line he opened is now Wed), Undo, Back. Nothing stands on Wed, and the refused bid back on Tue is not pending, so **the list is empty**. Read-14's "bar undo of moving a refused bid after Back" still fails. |
| Fault 6 | Only with care | Step 3 as worded can put two lines on one day. See F8. |
| Fault 7 | Yes under Q-B (1) | Under Q-B (2) the plan must also work out figures for grey lines, because the `rows` memo skips figures for a grey line. |
| Fault 8 | Yes | — |
| Cases 1, 2, 3, 4, 5, 6 | Yes | Case 1 only under Q-B (1). |
| Case 7 | No | Grey lines still keep old figures. The `if (r.msg?.kind === 'stale') return r` line in the `rows` memo stays, and a grey line can still arise while the list is up. No step touches it. |

## 3. What the plan misses or breaks, ranked

**F1 — High. Deleting `followDecision` breaks the list's own neighbouring lines while the page is up.**
- Steps: on Approvals, three LL lines Mon, Tue (with a paper), Wed. Approve all. Refuse Tue. Wed now reads "No longer there", grey, with both buttons off. Approving Mon and Wed, then Tue, does the same: Wed greys.
- Cause:
  - `apply` in `ApprovalsPage` updates only the pressed rows.
  - The neighbours' leave ids are re-pointed only by the listener's `followDecision`, which the plan removes. With the page up, the plan's listener "touches nothing else".
  - `visitRows` then greys the neighbour through `lineStale` / `staleWhy`: its old leave id is gone, so it reads "No longer there".
- Tests that break for real (they guard working behaviour, so they must not be rewritten):
  - `m4page.test.tsx`: "Approve all with a middle attachment, split after replay false", "join in order … split, rejoin and open both papers" (all three orders), and "grid approval replayed, refusing Tuesday keeps Wednesday working". The plan wrongly files the last one as a carry-across test.
- Fix to the plan: keep the page-up re-pointing (`followDecision` without the replay argument, or an address-based re-read of lit approved lines on each page-up decision commit). Delete only the replay, the displaced-lines memory and the `visit` map.

**F2 — High. `standingRows` reads whatever stands on the dates he opened, not what he changed.**
- (a) Old approved days get pulled in, and one Refuse puts them all back.
  - Steps: Ranger has an approved LL from 2 to 8 Feb, approved last month. He bids LL on Mon 9 Feb. Saber taps 9 Feb's dates, approves on the grid, presses Back.
  - Because the approve door extends the old leave (`doorApprove` joins the adjoining same-kind leave and keeps its id), the "leave's own run of days in the period" is 2–9 Feb. Back shows one lit "Approved" line "2 – 9 Feb".
  - One tap on Refuse (D1428) puts back eight days he never touched. That changes saved leave records and sends bell lines to the member.
  - Today's page line would carry only 9 Feb.
- (b) An old refusal appears as if he had just decided it.
  - Steps: Tue holds Ranger's LL, refused last month (kept as history), and a pending whole-day OL on the same hours. Saber taps the OL's dates, approves it on the grid, presses Back.
  - Back shows the OL lit "Approved" **and** the old LL lit "Refused" with a live Approve. Pressing that Approve is refused: "OL holds 10 Feb, so the bid can't be approved".
  - Refused runs grouped by `linesOfWar(war, true)` can also join an old refusal to a new one.
- Fix: build the standing lines only from records the trip changed, plus the opened line's own days. Clip every line to those days, never to the leave's whole run. The hidden commits' changes give the addresses, as `requestLanding` in `undo-wire.ts` already reads them.

**F3 — Medium. Back follows only the line he opened, so the trip's own Undo, Redo or move is lost.**
- This is fault 5 (a) and (b) above.
- A second case: tap Tue's dates, approve it on the grid, then move the approved leave to Thu, then Back. Nothing stands on Tue, so his decision is shown nowhere: no line, no outline.
- Fix: take the same address set as F2, including each hidden Undo's or Redo's requests. Outline the opened line if it still stands, otherwise the first changed one.

**F4 — Medium. "Any commit of any type" counts looks as changes.**
- The command stream carries look-only commands. `timeline.ts` lists them as `NOT_STEPS`: the bell's "seen" (`notices.seen`), My leave's "seen" (`lw.seen`), "OK, seen" (`lw.ack`), the changes window's "Mark all as seen" (`changes.seen`), `display.colours`, `lw.apprseen` and `bell.squadrons`. Background `lw.sync` projections are on it too.
- Steps: approve A, tap B's dates, open the bell (or My leave) to look, close it, Back. A's lit line is gone. C promises it stays, and to him this will look random.
- Fix: count only commits that are Undo steps (not on the `NOT_STEPS` list, and not a projection), or only commits whose changes touch the war's cells or war-approved leave.
- The e2e test "on a PC the list keeps its own place across 'Back to Approvals', the decided line still lit" is the real-browser check that a look commits nothing. Name it as must-stay-green.

**F5 — Medium. Q-B (2) quietly brings fault 3 back.**
- Under (2), any grid decision shows grey. That includes a Redo at the bar of his own page decision (fault 3, case 1), fault 5's expectations and fault 7's working "Refused".
- The plan's fault 3 test, "expectation unchanged", holds only under (1).
- Q-B must tell him that (2) brings back the screen of fault 3. Otherwise (2) needs the "was it the page's own" memory again, which is the `visit` map the plan deletes.

**F6 — Medium-low. `opened` is set only by `openAt` from a line.**
- Other ways onto the slim bar never set or clear it:
  - a person window's leave line over Approvals (`Matrix.tsx` `onGo` sets the slim bar);
  - an "Also since you last looked" line (also `openAt`);
  - the Approvals tab or the clash note's "Decide it in Approvals ›" used as a Back.
- Steps: tap Ranger's dates, Back (look only), open a person window, tap its leave line, change something, Back. Ranger's old line is the one outlined and brought into view.
- Fix: clear `opened` whenever the page goes behind the grid; set it only in `openDates`.

**F7 — Medium-low. The fresh start is done in an effect on `shown`, after the first render.**
- The first render after Back draws the old copy: its lit lines, with grey ones where things changed (the plan's own fault 7 picture). Then it flips to the fresh list. That is one visible flash, and on a PC the saved list place is applied to the old copy.
- The clash note's "Decide it in Approvals ›" pressed from the slim bar: its ring effect (`[navV, shown]`) can read `rowsRef.rows = []` and drop the ask. The ask is taken once, so that request is never ringed.
- Fix: reset the copy inside the commit listener when the hidden change arrives (the page is hidden, so nothing flashes), so Back draws fresh at once. Take the ring ask only after the fresh rows are drawn.

**F8 — Low-medium. Step 3, "collect every former bid", can make two lines for one leave-day.**
- An AM bid and a PM bid have different run keys, so `linesOfWar` gives each its own line, both mapped to the same leave part. That breaks "D4013 — two half bids become one whole approval with one decision" (expects 1 line) and read-14's phone "whole day replaces two halves".
- Fix: keep one bid per leave-day as the line's anchor, and take the earliest Placed time and placer across all of them, or read the leave's own saved placement (`lwAt` / `lwBy`).

**F9 — Low.**
- The step 1 refusal is not greyed in the windows. D1544 greys a refused bid's Approve "while a medical or leave holds that time", and its reading (2) calls this the war's one approve refusal. The new reason will instead be pressable and then refused. The plan leaves `bidHeldWhy` untouched without asking him (see the missing question in §4).
- Scroll on Back: on a phone, `LeaveWarPage.tsx` puts back the old window scroll (`apprY`, a passive effect); on a PC the `fits` effect puts back `listY`. The outlined line wins only if the landing effect runs after both. That probably holds, but it is not proven. Step 2 needs a test at 360, 402 and desktop size, not only the walk.
- Approve all and auto-approve against step 1: I found no path that breaks. `setCell` replaces live bids on the same half, so two undecided bids never share hours. "LL retyped OL" (`placeApproved` over a pending LL) is the right existing test to prove it.

## 4. Rulings and the questions to him

- C changes D1421's reading ("the lit lines survive Back"). Q-A names this.
- Q-B (1) changes the standing line of D1467 (Leave War rules page: "Approvals' line after a decision made in the window shows greyed, 'Already approved by Saber'"). Q-B names this.
- Step 1 narrows D1428. Q-C names this.
- I found no other ruling contradicted. D1506 (the OIL tracker over Approvals keeps the visit) is kept, because the page stays up. D4006 and D4013 are kept. D1464's chip follows its line, as it already does under D4013.
- **Q-A** is fair, but the cost should say that **any** change at the bar counts: another man's day, a ⚙ setting, the period picker (each is a saved change). It should also say what will count as a look (F4).
- **Q-B** is not fair as written: it must say that option (2) brings back fault 3's grey line after a Redo at the bar (F5).
- **Q-C** and **Q-D** are fair.
- **Missing Q-E:** an Undo or Redo pressed on the grid at the slim bar — on Back, is its request shown as it now stands and outlined, as D4013 does on the page? Recommended yes; it closes fault 5 as reported (F3).
- **Missing Q-F:** should the bid window's and the day's list's Approve on a refused bid be greyed for the new reason too, as D1544 greys it for leave or a medical (F9)? Or fold it into Q-C.

## 5. Build order and the test-first list

- The order is sound. Step 1 can stand alone. Step 2 must be split: keep the page-up re-pointing (F1), and remove only the replay and the displaced-lines memory.
- **Tests that break and are not on the plan's list:**
  - Must stay green (they guard real behaviour): "Approve all with a middle attachment, split after replay false" and the three "join in order … split, rejoin" cases (F1).
  - Must be rewritten under C and Q-B (1): "a grid decision inside one run greys only its day, previously approved true and false", and the "refused" case of "Back before undoing grid … still allows the original approval on return". Both expect D1467's grey line after Back.
  - Depends on dropping `opened` on a period change, which the plan has only under Risks and must move into step 2: "a round trip between periods at the bar ends the old visit".
- Wrongly listed: "grid approval replayed, refusing Tuesday keeps Wednesday working" guards page-up behaviour; it is not a carry-across test (F1). `m4ride.test.ts` does not import any of the deleted functions (it imports `decisionRows`, `figuresOf`, `linesOfWar`, `pendingCount`, `pendingElsewhere`).
- Each of F2, F3, F4, F6 and F7 needs a test that fails before the fix, written before it is fixed.

Files read: `D:/raptor-work/396/copy15/PLAN-15.md`, `FAULTS-14.md`, `READ14-TESTS.tsx`; under `raptor-port/src/`: `leavewar/ui/ApprovalsPage.tsx`, `leavewar/approvals.ts`, `leavewar/state/store.ts` (in part), `leavewar/sync.ts` (in part), `leavewar/ui/lwnav.ts`, `leavewar/LeaveWarPage.tsx`, `state/undo-wire.ts` (in part), `undo/timeline.ts` (in part), `command/commit.ts` (in part), `leavewar/m4page.test.tsx`; `raptor-port/e2e/leavewar.spec.ts` (in part); `.claude/rules/decisions/leave-war.md`; the full rows of D4013, D4006, D1421, D1428, D1467, D1444, D1506 and D1544.