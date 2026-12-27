# Evidence sheet — the Leave War's round 15: a refused bid replaced by leave, and the pending-only Approvals list

Laid down by chat 417 on 15 Dec 26 before the rest of the build (the checklist's step 4); filled during the walk.
The job: `OUTSTANDING.md` [LW-UNDO-LANDING-GAPS] round 15; the plan
`docs/superpowers/plans/2026-12-15-lw-undo-landing-round15-d4069-plan.md`; his rulings D4036, D4061, D4062, D4069,
D4090–D4098, D4185, D4112–D4120 (the Leave War page). Branch `claude/msq-s1-guard-340`.

## The eight answers and the tier

| # | Question | Answer, with its reason |
|---|---|---|
| 1 | Money — what a man is owed, OIL included, or how many count as present | YES — a refused bid gone or kept changes no balance by itself, but leave placed over it lowers manning and his War bal; the Approvals list's figures and "Approve all" decide leave |
| 2 | The published record | NO — nothing here publishes or changes an issued day; leave filed on Inputs over a published week keeps today's lock (a locked week is a guard case) |
| 3 | Saved data | YES — refused bids removed in the same step as the leave, their remarks and files, the bell and "Changes" lines, Undo's refusal (D4093) |
| 4 | A shared drawer | YES — the bid windows, the day's list and the input's own window are drawn by shared code across the war and the Inputs page |
| 5 | A new gesture or mode | YES — the note's tap and its Undo, the slide's guard, the dimmed month chips, the card's links |
| 6 | A new surface | YES — the note in the bid window (approved drawing D4118), the note after a decision on Approvals, the empty-period card's links |
| 7 | Roles | YES — the closed-day permission rule (a member's own refused bid taken only under his own new leave) |
| 8 | The warning list — what warnings say, how a rule is read | YES — the clash rules on the Inputs page (absence rules), the replacement lines in the bell and "Changes" |

**Tier: FULL** (YES to 1, 3, 7, 8).

## The roll-call — every place the app draws a refused bid, its replacement, or a pending request

Each cell YES / NO-because / MISSING, no blanks at the close.

Drafted from the code by a fresh Opus helper for chat 434 (16 Dec 26), read only; the host checked three of its
claims against the code (the bid window never holds a refused bid's box — `BidPicker.tsx` `heldAny`; the day's list lets an
admin edit a refused bid's words — `DayList.tsx` `canWords`; only the bid window is marked `closeOnSignOut`). A cell's
YES here is the code's answer; each row still gets its mark by being SEEN and OPERATED on its own surface in the walk
(§7.3) — the walk column is added as the walk fills it.

### 1. Main roll-call
THE THING: a refused bid that new leave replaces (and the leave that replaces it), and a pending request on Approvals.

| # | Surface | SHOWS the result | Gesture USABLE | What else is PAINTED there |
|---|---|---|---|---|
| 1 | Grid day cell (phone, desktop) | YES. `engine/dayview.ts dayView` reads the list `state/store.ts putList → engine/warrecs.ts settleRefused` wrote. The struck box goes; the new dashed or filled box shows (`ui/matrixrowparts.ts entryFill`). | YES. Tap opens the bid window only when the refused bid is alone (mark `''`). Drag opens `SelectSheet`. Move goes through `moveRecords` → `putList` (seat A). No note on drag or Move, by his ruling (plan §4). | Corner mark from `dayView` `more`. **A refused bid beside any other record gives "+1", so `ui/Matrix.tsx listOpen` sends the tap to the day's list, not the bid window.** Also the cyan ring and the drag outline. |
| 2 | One-day bid window (note D4185–D4116) | YES. `ui/BidPicker.tsx` `standing = refusedNote(noteFacts(replacedBids(...)))` in `.bp-refnote` above Duration. `ui/PlacedLine.tsx PlacedLed` and `RefusedWordsLine` (D4113–D4115, D4119). | YES. Leave → `setCell` → `bidLanding` → `putList`. Combined below-zero line: `refusedBelowZero`, `noteAt 'top'` (D4112). A Duration press clears a press line. `ui/keepbelow.ts useKeepBelowStill` holds the row. No note on a posting or no-leave window (`noteCells`). | Same amber `note warn` line: a press line (`pressLine`) takes its place. Also the midnight band (`warBand`), the D1544 greyed Approve, and the D2881 lit Refuse. Remarks and Document are now the new bid's (`papers.pick`, preview store `state/docs.ts draftDocuments`). |
| 3 | Drag window (picked block, several people) | YES. `ui/SelectSheet.tsx` `standing` note. `refusedLines` uses `PlacedLed` with the name first (D4120), only for men whose bid goes (D4116). | YES. `setCells` / `placeApproved` → `writeMany` → `setCell` (seat A). Combined line. **Not marked `closeOnSignOut`** (see §3). | D4120 lines above `DayLine`. Note above Duration, held by `useKeepBelowStill`. Words-box only when one person. |
| 4 | Whole-leave window ("All n days") | YES. Same `BidPicker`; `noteCells = selCells()` covers every day of the leave; words "all n days of …" (`ui/refusedwords.ts replacedWords`). | YES. `setCellRange` → `setCell` per day; skips match `bidLanding`. | `PlacedLine` is drawn for the tapped day only, while the note speaks for all n days (doubt 10). |
| 5 | The day's list (several entries) | YES. `ui/DayList.tsx` lists `recordsAt`, so the refused bid is gone after a replacement. `PlacedOne`, no leave lead (READING D4114). | NO-because the list has no leave buttons and no note. Leave over its refused bid comes only by drag, by Move (`onMove` → `moveRecords`, seat A, YES) or by the Inputs page. Approve of a refused bid → `doorApprove` (seat B told to skip). Refuse toggled back → `decideRequest` → `putList`. | Struck `ref` line, lit Refuse, greyed Approve. **`BidWords` lets an admin edit a refused bid's remark and files** (`canWords = deciding`), against D4115's read-only line in the bid window (doubt 4). |
| 6 | Approvals page | YES. `approvals.ts linesOfWar` lists pending only; a refused bid is never listed and the replacing bid comes in as a pending line. Note: `ui/apprnote.ts useDecisionNote`. Slide: `ui/apprmotion.ts useListMotion`. Dimmed chips: `ApprovalsPage keptMonths/monthShown`. Card: `emptyPeriodWords`. | YES. Approve / Refuse → `apply` → `decideRequests` (`lw.decide`). Note Undo → `ui/topstate.ts undoDecision(step)` → `globalUndo(onlyStep)`. Guard: `apprmotion` window capture. | Note is fixed, z 70, at the foot. List keeps 96px padding (`approvals.css`). Also the red `.appr-why`, the ring, the New dot, the header `appr-elsewhere` links and the Pick dates popover. |
| 7 | Slim Approvals bar and Back | YES. `SlimBar` reads `VISIT.pending` (rows of the period). | YES. Back → `setApprMode('page')`; on Back the layout effect runs `trip.current` (filter All, ring, recheck red reasons); `guardRows()` on coming up. | Same fixed place as the note (z 70, bottom 22). Never both up: the note needs `shown`, the bar needs page hidden. A bid sheet (z 79/80) covers it. |
| 8 | My leave | YES. `ui/myleave.ts` counts non-refused leave; the new leave counts, a refusal never did. | NO-because read-only. | NO-because nothing else is drawn on its figures. |
| 9 | Person window (his leave list) | YES. `ui/personleave.ts` builds runs from records, so only the new leave shows. The replacement "Changes" line has no `fld`, so no struck line (`state/changelines.ts replacementLines`; `markCands` reads `fld` only). | YES. A leave line → `Matrix onGo` → grid ring (bar mode if Approvals is up). | Struck "deleted" lines for real deletes. **An admin's newer refusal over an older refused bid still writes `fld:'deleted'`** (`warLines`), and the overlap test is now by hours (doubt 9). |
| 10 | The bell (his line; the admin's Undo line) | YES. His "refused" notice is untouched. Removal sends nothing: `leavewar/state/store.ts decisionTells` skips `replaced` (`replacedRefusals`), and seat B's `lwEditLists` runs no tells. Door lines unchanged. The admin's Undo refusal is a toast (`runUndo`), not a bell line. | YES. Line → `sync.ts` go → grid ring. The day it opens now shows the new leave, not the refusal it names (D4098 keeps the line). | NO-because nothing new is drawn on a bell line. |
| 11 | "Changes" | YES. `state/changelines.ts replacementLines`: one line a day, "refused bid(s) replaced by new leave". `warLines` / `crossLines` skip `replaced`. | NO-because read-only history. | The door's own line stays beside it (plan §3 reading). |
| 12 | Inputs page — the list | YES. The new input row. The refused bid is a war record the Inputs list never draws (no `ui/` file reads `kind==='request'`). Nothing said for a refused bid; "This replaces …" stays pending-only (`inputgate.ts replaceBids`). | YES. File or edit → `state/store.ts runInputWrite` → `inputgate.ts apply` → `clearRefused` → `sync.ts leaveReplacements` (seat B). Member on a closed day: `state/perms.ts closedDayBase` + `withoutKeptRefusals`. | Cut / over-work / replace warnings unchanged. |
| 13 | Inputs page — the input's own window (group leave) | NO-because no note here, the agent's reading (plan §6 item 5: D4069 names the bid window); open for his answer. The result still lands. | YES. Nested writes judged once, from the outer write's first rows to its last (`runInputWrite` `inputWriteDepth`, fix B2); seat B per man and day. | Its own warnings. `ui/InputWindow.tsx DocField` defaults to `docPick`, unchanged. |
| 14 | Inputs calendar — the day | YES for the new leave (`ui/InputsCal.tsx` reads inputs and `unitDayFacts`). NO-because a refused bid is never drawn there. | YES. Day → input window (seat B). | Unchanged. |
| 15 | The schedule — Unavailable, the day's leave | YES for leave that lands approved (an Input). NO-because pending and refused war bids are never read by the schedule. | YES. The board's + Add files an Input → seat B. | Unchanged. |
| 16 | Balances (War bal, Pending) | YES. `engine/leaveyear.ts isApprovedOrPending`: a refusal counts nothing; new pending goes to Pending, approved to War bal. | NO-because no new gesture; the name and OIL links are unchanged. | Unchanged. |
| 17 | Undo / Redo in the top bar (refusal line, D4093) | YES. `undo/timeline.ts recordConflict` → `hooks.leaveConflict` (`state/undo-wire.ts leaveConflict / leaveWriter / leaveConflictWords`). Sticky pass-over; his own change is `OWN_CHANGE`, not sticky. A restore skips both seats (`applyLwRecord`). | YES. `topstate runUndo/runRedo`, shared by the top bar, the board and the Events window. **The note's Undo skips `oilUndoBoundary`** (doubt 5). | The refusal toast takes the Approvals note down (`toast.ts onToast`); `saidByGuard`. |
| 18 | ClosedNoteSheet (member's closed day) | NO-because pending bids' words only and no leave buttons; no note by plan §4. | NO-because nothing can be placed; his door after close is the Inputs page (perms closed-day rule). | Unchanged. |
| 19 | Grid joined bar of a several-day refused leave | YES. A run by `reqRunKey`; one day replaced splits it (rule 2). The note's days come from `ui/refusedfacts.ts runOf`. | as row 1 | as row 1 |
| 20 | Manning / Avail counts, day panel | YES. `dayview` `removing` / `payers` leave refused out; `state/daypanel.ts` main skips refused. New leave lowers manning. | NO-because read-only. | Unchanged. |
| 21 | Refused bid's files, opened from its quiet line | YES. `PlacedLine RefusedWordsLine` → `openInputDocs(requestDocRow)`, read only. | YES | Opens over the bid window; layer not walked (doubt 11). |
| 22 | Approvals "Also since you last looked" | NO-because it reads `fld:'withdrawn'` only; a replacement is nobody's news (D4098). | — NO-because no line | — |
| 23 | Undo landing on Approvals | YES. `undo-wire requestLanding / askApprStep` outlines a restored pending request; a restored refusal outlines nothing (plan §5). | YES | Ring for 6s; period switch (D4006). |

### Doors that can put leave over a refused bid

| Door | Seat / check | Note before | Who may |
|---|---|---|---|
| One-day window, Pick a range, re-type, half widened | A: `setCell → bidLanding → putList` | YES (`BidPicker`) | `canEditRow`, `dayWritable` |
| Drag window | A: `setCells` / `placeApproved` | YES (`SelectSheet`) | same |
| Whole-leave window | A: `setCellRange` | YES | same |
| Auto-approve | A at the bid (`placeApproved` writes first), then `doorApprove` | YES ("Placing leave…") | admin |
| Move or drag of a bid | A: `moveRecords` | NO-because no window (his ruling) | as today |
| Move of approved leave | B: `doorMoveApproved` → inputs gate | NO-because no window | admin |
| Inputs page / input window / group leave | B: `apply → clearRefused`; closed day `perms closedDayBase` | NO-because reading §6 item 5 | member's own (D-closed-day) or admin |
| Approved leave back to pending | A: `doorDecideApproved` → `lwEditLists`; `decideApprovedWhy` no longer blocks on a refused bid | NO-because no leave tap | admin |
| Approve a refused bid | `doorApprove` passes `approving` ids, so seat B skips them | n/a: an approval, not a replacement | admin |
| Undo / Redo | neither seat (verbatim); `leaveConflict` refuses an overlap; `perms` + `timeline verifiedWarRestore restoresOnlyRefused` for a member after close | — | — |
| Redo of a Move onto a Delete-posting day | `person-delete.ts replaysApproval(type 'lw.move')`, only a proven Move | — | — |
| Day's list | NO-because no leave door; Move only | — | — |
| Medical / CSE / OD / OTH / ATCH / OIL | none (`bidLanding` `isMedical`; `fileStraight`) | NO-because removes nothing | — |

### 2. Rows by kind of change

**a. Floating surfaces**
- **Approvals note** (`.appr-note`: fixed, z 70). It shows only while `shown && !isOilUp()`. What it can open over:
  - the Approvals list (desktop scroll card, phone page): padding 96px both;
  - the slim bar's place: never both;
  - the phone home indicator: safe-area inset;
  - a toast: `replaceToast` on show, `onToast` closes it;
  - the Pick dates popover: the click closes the note;
  - the top bar and the phone Drawer menu: is the Drawer a `[role=dialog]`? unknown;
  - the bell list (`[data-testid=bell-list]`): MutationObserver closes it;
  - a bid, list or person window (`[role=dialog]`, `.floatwin`, z 79+): observer closes it;
  - the OIL tracker: `isOilUp` pings via `lwnav`.
  - **MISSING: a real-browser `elementFromPoint` test on each surface beneath** (§6). The existing tests (`e2e/leavewar.spec.ts` ~9777–9842) check the last row clears the note and that Undo is tappable, not each layer.
- **Bid-window note**: in-flow inside the sheet, not its own layer. It pushes what is above it upward (D2030). When the window is full height it scrolls the contents (`keepbelow.ts`). It sits over the grid, and over the grid with the slim bar when opened from Approvals' dates. **The sheet versus the slim bar at the foot (z 79/80 vs 70) is not walked.** Tests: `e2e/refusednote-leavewar.spec.ts` (D4185, D4112, D4113–D4116, D4119, D4120).

**b. Wording / one writer**

| Words | The one writer | Every place drawing them |
|---|---|---|
| Replacement line in "Changes" | `state/changelines.ts replacementLines` | Changes page (log rows). Not the person window (no `fld`). Not alsoSince. Tests: `changelines-lw.test.ts`, `m4bell.test.ts`. No other copy in `scripts/`. |
| Undo refusal lines | `state/undo-wire.ts leaveConflictWords` (filed / approved / refused / changed), `undo/timeline.ts changedByWords`, `OUT_OF_BAND`, `OWN_CHANGE` | Toast from `topstate runUndo/runRedo` (top bar, SchedBoard, Events window), the note's Undo. `scripts/handpass/n199/words-s2q.mjs` also holds "can't be undone now": check it is not stale. |
| Bid-window note and combined line | `ui/refusedwords.ts refusedNote / refusedBelowZero` | `BidPicker` and `SelectSheet` `.bp-refnote` (being reworded by the other worker) |
| Approvals note and empty card | `ui/apprnote.ts decisionWords / emptyPeriodWords` | `ApprovalsPage` only (being reworded by the other worker) |

**c. Navigating actions** (is he still on the page he started from?)
- Request dates `appr-dates` → `openAt`: NO, the grid and slim bar by design (8.5).
- "Also since" dates: the same.
- Paperclip → `openRequestDocs`: YES.
- Period link `appr-elsewhere` → `askWarSwitch` → `selectWar`: YES. The visit resets (`setVisit`), the note's visit key changes so the note retires.
- The empty-period card: **no link of its own**; it relies on the header's links (doubt 6).
- Back ▴: back to Approvals. Slim ✕: leaves.
- Note Undo → `undoDecision` → landing via `askApprStep`: YES, may switch period (D4006).
- Openers of the page: the tab (`Chrome` 165), the clash note "Decide it in Approvals ›" (`Chrome` 352). Each of these leaves Approvals: the person window's leave line (`Matrix` 4732, bar), the bell line (`sync.ts` go, off), `showWarGrid` from an Undo on another page (off), Events move and Rearrange (`Matrix` 4815/4867, off).

**d. Removed / replaced control** (Approvals' old list, admin only, phone and desktop)

| Old behaviour (removed code) | What gives it now |
|---|---|
| Decided line stays lit; a second tap sends it back to pending (D1421) | Line leaves; the note's one-step Undo (D4062) |
| The other button on a lit line changes his mind (D1428) | Undo then decide again, or the grid window / day's list (lit Refuse toggles back) |
| Stale line saying what happened (B8, `lineStale`) | Gone by ruling (D4036, plan §7): it just leaves |
| Approved / Refused words, lit box (`s-a` / `s-r`), `aria-pressed` | Gone (D4036; D3162 for the spoken state) |
| Grid decision greys the line across Back (D1467) | Off the list after Back (D4062) |
| Undo landing outlines the decided line (`decisionRows`) | Restored pending only (plan §5) |
| Month chip kept while a line of it stands (`monthOnPage`) | `keptMonths` (D4091) |

- Below a removed line: the lines slide up and are guarded (`apprmotion`).
- Pop-ups placed against the screen: the note.
- What else ran on the old commit listener: replaced by `onWarCommit` (measure, trip ids, disarm on coverage change, clear stale red reasons).

**e. Listeners above their own component**
- `apprnote`: document `click` capture, body MutationObserver, `subscribeUndo`, `onToast`, 6s timer. Alive only while `current` (shown, not OIL, same visit).
- `apprmotion`: window `pointerdown`, `pointercancel`, `keydown`, `click` capture. Alive whenever `shown`, also while a bid or person window, the bell list, a toast or the Pick dates popover covers the page. It acts only on buttons inside the page (`el.contains`), so a modal sheet portaled elsewhere is untouched.
- Its repeat-Enter refusal covers `.appr-ok`, `.appr-no`, `.appr-all`, `.appr-undo` only.
- **A test is owed for each covered state** (§6): the bell list open, a person window open from a no-row man, and Pick dates open.

**f. Storage writers** (on first write, does each write only what its own action changed?)
- `putList` + `settleRefused`: the day's list row and the removed bids' `rec:` rows. Yes, plus the displaced refusal, which is the action's own effect by D4069. **Not a plain yes, so a two-tab step is owed:** tab 2 opened before tab 1's replacement, then tab 2 edits or refuses on that day (the old W3-2 "stale tab brings back a deleted record" shape).
- Seat B `clearRefused` → `lwEditLists` drop: yes.
- `decideRequest` (now the whole list through `putList`): yes.
- `applyLwRecord`: verbatim.
- `logAction` replacement line: yes.
- `draftDocuments.keep` → `savePick`: only the attached files; the rest discarded on unmount.
- Fix H `noteKeptName` at `askReload`: the name only.

**g. New answer to an existing question**
- "Is this bid refused / does this leave clear it?"
  - **Same overlap test** (`wouldClear` over `requestWin`) in: `settleRefused`, `refusedToClear` (via `bidLanding`), `leaveReplacements.removed` (seat B and `closedDayBase`), `replacedRefusals` (bell and Changes), `leaveConflict` (Undo).
  - **Answers on their own:** `perms withoutKeptRefusals`, `sync decideApprovedWhy` (no longer blocks on a refusal), `person-delete takenDays`.
- "Is the box held for the refused bid?"
  - BidPicker: NO (`refused` excluded from `heldAny`, D4115).
  - SelectSheet keepWords: NO (non-refused only).
  - **DayList `BidWords`: YES for an admin.** That is two answers, so MISSING until he rules (doubt 4).

**h. Skipped calls** (each with what the skip leaves out)
- Restore skips `putList` and its settle: the comment is there; `leaveConflict` does the check.
- `doorApprove` skips seat B for its own ids: comment present.
- `apply` with no changed claim runs only `clearRefused` and skips the cut / vet / replace warnings: comment present.
- `decisionTells`, `warLines` and `crossLines` skip `replaced`: comments present.
- **`runUndo(onlyStep)` skips `oilUndoBoundary`:** the comment does not say OIL Earn stays armed after the note's Undo.
- **`closeWarBidsOnSignOut` reaches only sheets marked `closeOnSignOut`** (BidPicker); SelectSheet, DayList and ClosedNoteSheet are not marked.

### 3. The sign-in card after a sign-out (fix H)

| Way in | What the card shows while a save waits | Press usable? | What else is painted |
|---|---|---|---|
| Top bar Logout (`Shell #logout`), phone Drawer Logout, AccessScreen Sign out: all go through `ui/logout.ts logOut → signOut` | A press takes `ui/Login.tsx submit` `signedOutHere() && changeSettling()`: "Signing in…" greyed, line `HELD_WAITING`, or `HELD_NOT_YET` once refused (`saveRefused`). On `onReloadAsked` → `release`: the kept card (name, empty password, "Saved. Press Sign in again."). | NO while held (D2205, D2322). YES after release: a fresh press re-asks the gate (`signInWaitsForReload` → `reAskReload`). | "Not saved" band with Retry (`useBandUp`). The document warning kept for its time (`keepToast`), hushed once someone else presses (`otherPressed`). **While held with no save settling but `signOutStillWaiting()` (sending, owed, warning timer), the greyed button has no line under it** (doubt 8). Before the card: `closeWarBidsOnSignOut` saves a bid window's held words under its author. |
| A second tab | NO-because sessions live in memory per page (`state/auth.ts SESSION`). One tab's sign-out never signs the other out; that tab's card has `SIGNED_OUT` false and is never held. | YES | Unchanged |
| A reload | A fresh page: `SIGNED_OUT` false, so `signedOutHere()` is false. A save waiting at startup never holds Sign in (D2205). The kept name from `askReload` gives the kept card. | YES | The band if a startup save failed |
| Idle | NO-because there is no idle sign-out (only `logout.ts` and `powerapps/signin.ts` call `resetSession(null)`). | — | — |
| Power Apps build | NO-because `logOut` returns false there. | — | — |
| Sign-out stopped (Keep editing, Tracker Stay) | NO-because he stays signed in. | — | — |

### Every MISSING and doubt, most serious first
1. **MISSING, two-tab step for `putList`'s settle:** the writer removes refusals beyond the bid it writes (§6 storage rule).
2. **MISSING, layering tests for the Approvals note:** one `elementFromPoint` test per surface beneath it (list, slim bar place, toast, Pick dates, Drawer, bell list, sheets, OIL tracker).
3. **A day holding a refused bid plus any other record** (a pending half, an OIL award) opens the day's list on a tap: no leave buttons, no note. The replacement then comes only by drag, Move or Inputs, never by the note's window. Plan §4 does not name it; a question for him or the walk.
4. **MISSING until ruled:** the day's list lets an admin edit a refused bid's remark and files; the bid window makes them read-only (D4115). Two answers to one question (§6, lesson 32).
5. **The note's Undo skips the OIL Earn boundary**, and the comment beside the skip does not say what it leaves out (§6 skipped-call rule).
6. **Empty-period card (D4096):** no link inside it; the plan says "beside the link to each such period". Check against the drawing.
7. **`closeOnSignOut` is only on the bid window.** Whether the drag window, day's list or closed-day window can lose typed words at sign-out (F5's shape) is unchecked.
8. **Fix H:** the held button can stand greyed with no words while sign-out is still sending, owed or waiting on the warning, but no save is settling.
9. **An admin's newer refusal over an older refused bid** writes "deleted" with the struck mark in his person window. Before this round the same happened half by half; the overlap test is now by hours. The "Changes" words for this case are not stated in plan item 6.
10. **Whole-leave window:** the Placed line shows the tapped day only, while the note names all n days.
11. **Not walked:** the refused bid's file viewer layered over a raised bid window; the bid window against the slim bar.
12. **No note on the Inputs page window** is the agent's reading (plan §6 item 5), still open for his answer.
13. **The bell's "refused" line opens a day now showing the new leave.** This matches D4098; noted for the walk's eye only.


## The roll-call, part two: fix rounds 3 and 4, and the join with main (chat 499, 20 Dec 26)

The job's rulings since the first list: D4240, D4241, D4242, D4271 to D4276; main's D4258 meets them at the join.
**The host's check:** find 1 PROVED by a failing test (✕ and Escape, four rounds each, never close; a tap on another day
closes on the second press, as ruled). Find 3 PROVED as built for Move, ruled by nothing: a question for him. The causes
given for finds 2 and 5 agree with the code, not yet run. Every other line is the helper's reading. The proof:
`D:/raptor-work/499/mk-proof.mjs`.

> Host's note (chat 499, 20 Dec 26): drafted by a fresh Opus helper, reading only; "chat 497" below means chat 499. The host has read the code behind finds 1, 2 and 5 and agrees with the cause given; none is yet run.

### Roll-call additions, chat 497, HEAD 4d1a60d7a3 (working tree: only the two test files are modified)

**Basis**
- Reading only. No build, test, browser or server was run, and no find below is reproduced.
- Every file and the main functions named below were checked to exist at HEAD.
- Paths are under `raptor-port/src/` unless they start with `e2e/`.
- NOT read:
  - fix round 4 plan: the end of section 5, and sections 6 to 8
  - the full diffs of the round 3 and round 4 commits (I read the resulting files)
  - D4242 tests: I listed the files, not their bodies

**Short names**
- SS = `leavewar/ui/SelectSheet.tsx` (the drag window); BP = `leavewar/ui/BidPicker.tsx` (one-day window); DL = `leavewar/ui/DayList.tsx`; CN = `leavewar/ui/ClosedNoteSheet.tsx`; AP = `leavewar/ui/ApprovalsPage.tsx`
- "words" = remark, till tick and added files together
- "boxes" = what the Discard card counts

**The three that matter most** (detail in part 5)
1. With two or more other boxes filled AND the save of his words refused, ✕ and Escape look as if they can never close the drag window.
2. The one-day window and the closed-day window lose refused words with nothing said.
3. A finishing press or Move in the drag window drops a half-filled Grant OIL or Duration with no question.

---

### 0. Corrections to the existing sheet, by row

| Row | What changed | Corrected cell |
|---|---|---|
| 2 (one-day window) | D4242 | The "kept pending" reason no longer says "He posted out on ..." for a posting that has not RUN. `leavewar/sync.ts postingOutWhy` returns null until he is a deleted man. |
| 3 (drag window) | Sheet says "Not marked closeOnSignOut" | Now marked: `<Sheet testid="select-sheet" ... closeMayStay modal={false} count lost goesAt="restore" closeOnSignOut>`. Also painted there: grey note `sel-blocked`, Delete's question `sel-note`. |
| 5 (day's list) | A clearing step was added | Its LEAVE_WORDS_REFUSED line now clears when the same words save (DL, `LeaveWords onSaved`). Still one line for the whole list, not one per entry. |
| 6, 23, doors "Auto-approve", "Approved back", "Undo/Redo" | D4242 | A dated Delete posting that has not run blocks none of them. Once run, it blocks from its date only (`approveWhy`; `state/person-delete.ts deletedRestoreProblem`, `replaysApproval`). |
| 10, 11 (bell, Changes) | Move carries its own days | Both read `leavewar/state/moved.ts movedIn`, filled by `sync.ts doorMoveApproved` through `noteLeaveMoved`. |
| 17 (Undo's question) | A second count was added | Undo counts by SS `lost()`: remark, till and files each add one, on top of the door's count. `[LW-DRAG-UNDO-DROPS-WORDS]` looks closed by this; run its two-box case before archiving it. |
| Doors row 76 ("Delete posting") | Words | Reword to "a Delete posting that HAS RUN". |
| Section 2h | "closeWarBidsOnSignOut reaches only BidPicker" | Out of date. It reaches BP and SS, and stops at the first that stays (`state/guard.ts`). DL and CN are still not marked. |
| Doubt 7 | Partly closed | Drag window done. Day's list and closed-day window still open. |

---

### 1. Main roll-call rows

#### 1a. The grey "Blocked:" note, each place it stands in the drag window

| Surface | SHOWS the result | Gesture USABLE | What else is PAINTED there |
|---|---|---|---|
| Above the title (refused close) | YES, SS `closeKeeping` -> `sayBlocked('head')` | YES by all seven ways, except ✕ / Escape with 2+ boxes: MISSING (find 1) | Title strip. It is drawn before the sticky `.bidsheet-hd`, so it scrolls away on a full-height sheet; `holdRow` keeps the row still. |
| Above Approve / Refuse / Move / Delete | YES, SS `blockedRow('acts')` | YES | Delete's question uses the same place. `sayBlocked` clears the question first, so never both. |
| Above the leave buttons (leave, CSE, OD, Attach, Other) | YES, SS `sayBlocked('leave')` | YES | Amber refused-bid line above Duration; DayLine. |
| Above Days (Give FO / HO) | YES, SS `giveOil` -> `sayBlocked('oil')` | YES | `oilErr` ("Type how many days") is cleared by `begin` and by `sayBlocked`. |
| Above Post out / Post in's foot | YES, SS `postNow`, `finishPosting` | YES | The posting's own amber refusal at the foot ("end"); never both from one press. |
| Posting done, nothing left to hold the words | YES, above the remarks row, "Copy it before closing." (`finishPosting`, `canRetry` false) | YES: the words stay in the box | The leave window is back with the draft. |
| Passing note: squadron pick, new drag, Event or Required drag, Move from another window | YES, SS `flushWords` -> `HOOKS.toast(..., 'blocked')` | NO-because the window goes; this is the only notice | `ui/toast.ts` |
| Passing note as well as the window's own | YES, `closeKeeping`, when the Leave War is off screen or the way is Create | YES, the window stays | Create: the "New leave war" window is in front of the note's place. |
| Midnight band's Close | Passing note only: no way name, so `closeKeeping` takes the `!way` branch (`leavewar/ui/Sheet.tsx useMoveBand`) | NO-because it closes on the first press (find 6) | The band |
| Phone | YES, same code; room kept above the sheet by `leavewar/ui/cellinsight.ts keepCellAboveSheet({room})` | YES | `releaseCellRoom` on close. The one-day and posting windows get no such room (filed, `[LW-DRAG-WINDOW-LEFTOVERS]` 8). |
| Desktop | YES; the grid scrolls only when the note or question makes the window cover the first picked day | YES | Row beside the window: no scroll (test D1290 "beside"). |
| Spoken to a screen reader | NO-because his D3071 / D3162 strike new screen-reader words | NO-because same | - |

**When the note goes** (D4271, test N14)

| It goes at | It stays through |
|---|---|
| a new press; leaving the Leave War page; close | typing; a Duration tap; the Auto-approve switch; a till tick |

#### 1b. Delete's question

| Surface | SHOWS | USABLE | Also painted |
|---|---|---|---|
| Drag window, first tap | YES, "Tap Delete again", above the row (SS `del`, `noteAt==='sel'`) | YES. A second tap under 500 ms does nothing (`leavewar/ui/secondtap.ts`); a held Enter is ignored (`SheetActions.tsx DeleteChip`). | Shares the place with the grey note. |
| Drag window, refused | YES: question gone, note in its place, plain "Delete" at the grown height (`held`) | YES, needs two taps again | - |
| Question left up after a Duration tap or typing | The question stays, armed | UNSETTLED whether he wants it disarmed; no ruling found | Settle with one picture. |
| One-day window | Asks only where an award goes; no half-second wait (BP) | YES | NO-because D4272 names the drag window only. |
| Day's list / closed-day window | No question: one tap (DL, CN) | YES, with Undo | NO-because same. |
| Phone / desktop | Same code. The button grows upward (D1387). | YES | Pinned by `e2e/leavewar-blocked.spec.ts` at both sizes. |

#### 1c. Open for bidding with the drag window open

| Surface | SHOWS | USABLE | Also painted |
|---|---|---|---|
| Admin, nothing refused | YES: closes as the cross, words saved, then opens (`leavewar/ui/Chrome.tsx` -> `sheetask.ts askPicked`) | YES | The Required panel closes too. |
| Admin, 2+ boxes | Discard card at the chip | YES | The card hangs outside the panel, so find 1 does not apply (test N17 N19 covers it). |
| Admin, words refused | Note "Tap Open for bidding again" | YES, second tap | On a phone, is the chip still in reach behind the window? UNSETTLED: one phone walk step. |
| Member | Window stays, dates window opens over it | YES | NO-because D4274's reading. |

#### 1d. Other presses from the drag window

"One step" = the press and his words go together, one Undo.

| Press | Words with it | Refused | Other filled boxes when it succeeds |
|---|---|---|---|
| Leave, Clear | YES, one step (`warPress`) | Note 'leave', window stays | Dropped, no question (find 3) |
| CSE, OD, Attach, Other | YES, one step (`fileDuty`, `lw.file`) | Same place as leave | Same |
| Approve / Refuse | YES (`decide`) | Note 'acts' | Same |
| Delete | YES (`del`) | Note 'acts' | Same |
| Grant OIL | YES (`giveOil`, `lw.award`) | Note 'oil' | Duration dropped |
| Move | Words saved FIRST as their own step (`saveWords`); the Move lands later | Refused words: note 'acts', Move not started | Same. If he then cancels the move, the words stay saved with their own Undo; D4240 says only "one Undo where Undo applies". UNSETTLED, a small reading. |
| Move that lands badly | Banner words (`Matrix.tsx moveReason`), not the grey note | Window already gone | UNSETTLED: what the banner says when the LAST step refuses. D4241 lists Move among the presses that keep the window open; by the code it cannot. Refuse `lw.move` in the browser and read the banner. |
| Post out | Posting first, then words as a second step | Posting refused: grey note if the last step, amber if a rule. Words refused: "<who> was posted out from <date>. Your remark wasn't saved. Tap ✕ to try saving it." | Outcome and date no longer count afterwards (`savedPosting`). |
| Post in | Same, via `warPress('lw.edit')` | Same | Same |

#### 1e. The same gestures in the other windows

| Gesture | Drag window | One-day window | Day's list | Closed-day window | Approvals |
|---|---|---|---|---|---|
| Refused press saves nothing | YES (D4240) | NO-because BP `flushWords` saves words first as their own step; ruled for the drag window only | Each box saves by itself | Each box saves by itself | No words there |
| Grey note in place | YES | NO-because D4241 / D4271 name the drag window; amber or nothing | NO-because D4243 is drawn first, not built | MISSING or unruled: amber for a file, nothing for words | NO-because per-line red words `appr-why`; D4241's note leaves them |
| Last save step refused, what he reads | Why, and what to do | The window may simply close (find 2) | "Couldn't change that", or the door's sentence | Nothing (find 2) | "Couldn't decide that — the week is locked, or something else refused it" (`store.ts decideRequests`) |
| First refused close waits | YES (D4276) | MISSING by effect; his to rule, filed (`[LW-DRAG-WINDOW-LEFTOVERS]` 4) | Not settled (D4243 says so) | MISSING, unruled, NOT filed | No words |
| Damaged week named | YES (`blockedwords.ts unreadableWeekOf`) | "this week's" (filed, 6) | same | same | same |
| "That posting date was not taken." | Replaced where the last step refuses | Still said (filed, 5) | n/a | n/a | n/a |
| Saved at Logout | YES, can hold Logout | YES, but a refusal is silent | MISSING, not marked `closeOnSignOut` | MISSING, not marked | n/a |

#### 1f. What a Delete posting now lets through (D4242, D4275)

| Surface | Posting dated, NOT run | Posting RUN |
|---|---|---|
| Approvals: Approve, Approve all | Lets through every day, including days after the date, no question (`decideRequests` -> `approveWhy`) | Days before the date approve. From it: "He posted out on <date>: refuse or delete it". Other lines in Approve all still go. |
| Approvals' line under his name | "posting out <date>" | "posted out <date>" |
| One-day window, Auto-approve | Approved as placed | Kept pending, with the reason |
| Drag window, Approve, Auto-approve | Same | Amber reasons, one per man; never grey, as it is a rule and not a last-step refusal |
| Day's list Approve | Same door (`approveWhy`) | Same |
| Undo / Redo of an approval | Lets through (`refusedFrom` null) | Refused from the date, by half of the day (`replaysApproval`) |
| Undo / Redo of a Move | Lets through | Follows Move (agent's reading in D4242) |
| Move onto days after the date | Lets through | Lets through: `doorMoveApproved` asks no posting question. Ruled. |
| Man deleted on Admin -> Users | n/a | Every day refused (`refusedWhole`), unchanged |
| Last admin whose Delete waits past its date | Lets through: the test is "deleted", not the date | - |
| Wrong sentence on a refused Undo | n/a | Says "A later change touches the same thing..." (filed, `[LW-DRAG-WINDOW-LEFTOVERS]` 3) |
| Phone / desktop | Same code | Same code |

#### 1g. After a Move of approved leave

| Surface | SHOWS | USABLE | Also painted |
|---|---|---|---|
| His bell line | YES, one "moved" line a run, from and to, code with its half (`store.ts decisionTells`, type `lw.move`) | Tap goes to the NEW days (`ui/topstate.ts` -> `openWarAt`) | A refused bid cleared by the landing has a line of its own. |
| A move overlapping its old days (9-11 to 10-12) | YES: `movedIn` pairs, not lost / gained days | YES | - |
| Two kinds moved at once | YES, one line a kind | YES | Bell groups by code and half, Changes by leave type (`state/changelines.ts warInputLines`). One move of LL (AM) + LL (PM) may be two bell lines and one Changes line; by design in `moved.ts`. |
| Changes line | YES, "<who> · <type> moved on the Leave War · <from> → <to>" | Points at the record holding the landing days | A remark or file changed in the same step keeps its own line (D263). |
| A pending bid moved | Bell: not traced. Changes: `warInputLines` reads only approved leave, so a different line writer answers. | UNSETTLED | Move one pending LL and read both. |
| Refused Move | NO-because `noteLeaveMoved` is keyed to the command, so nothing carries to the next one | - | - |
| Undo of the Move | Bell line taken back with the step | - | UNSETTLED: the words Changes shows for the undone move; read once on screen. |
| Phone | Same lines; the list is full width | YES | - |

---

### 2. Every way out of the drag window

**How to read the table**
- The "words" columns assume one man whose days hold a bid or war-approved leave.
- If his days hold nothing, the words have nowhere to go: remark and till each count as a box, a file always asks, and nothing is saved.
- "Asks at 2" = the Discard card comes up at two or more lost boxes. One box is dropped quietly, as ruled.
- A remark box he EMPTIED is never saved and is treated as nothing to save, on every way (`carried()`).

| Way out | Words, save goes through | Words, save REFUSED | Duration | Grant OIL's boxes | Posting outcome and dates |
|---|---|---|---|---|---|
| ✕ | Saved | Stays, head note; second press closes. With 2+ boxes: NEVER closes (find 1) | Asks at 2 | Asks at 2 | Asks at 2 |
| Escape | Saved | Same; "Press Escape again". A new way, so it does not spend ✕'s first press. Same fault with 2+ boxes. | Asks at 2 | Asks at 2 | Asks at 2 |
| Tap a day on the grid | Saved, day opens | Stays; the day does not open. Second tap opens. | Asks at 2 (card at the day) | same | same |
| Another period in View | Saved, then switch | Stays, "Choose that period again" | Asks at 2 | same | same |
| Create a new period | Saved, then made | Stays, nothing made; note and passing note | Asks at 2 | same | same |
| Open for bidding, admin | Saved | Stays; second tap | Asks at 2 | same | same |
| Open for bidding, member | Window stays | n/a | Kept | n/a | n/a |
| Logout | Saved while still signed in | Stays signed in; second Logout goes. Phone: menu opened again. | Asks at 2 | same | same |
| Bell line, Approvals link, clash line, schedule's button, to ANOTHER period | Saved | Stays, "Tap it again to go there"; the bell line stays unread | Asks at 2 | same | same |
| The same, to the SAME period | Window stays | n/a | Kept | Kept | Kept |
| Another page of the app | Window kept; note, question and first press forgotten | n/a | Kept | Kept | Kept |
| Squadron picked or changed | Saved | Passing note, closes, never waits (tested) | Asks at 2 | same | same |
| New drag on the grid | Saved (`flushWords`) | Passing note, words LOST | Dropped, no question (filed) | same | same |
| Event-row or Required-row drag | Saved | Same | Dropped, no question (filed) | same | same |
| Move started from the day's list or another window | Saved (`closeSel`) | Passing note, words LOST | Dropped, no question | same | same |
| Midnight band's Close | Saved if the gate allows | Passing note, closes at once | Dropped, no question | same | same |
| Undo / Redo that applies | Not saved. Asks at 2 by `lost()`; a file always asks. | n/a | Counted with the words | same | same |
| Open dates or period change without his press | Dropped in silence (`Matrix.tsx` effect on `openSig, period.id, histEpoch`); ruled D3413 / D4005 | n/a | Dropped | Dropped | Dropped |
| A finishing press that went through | Saved with it | Press refused, window stays | Dropped, no question (find 3) | Dropped unless it is Grant OIL | Dropped |
| A press that did only some days | Saved with it, window stays | - | Kept | Kept | Kept |
| Move chip | Saved first | Note 'acts', no Move | Dropped, no question (find 3) | same | same |
| Post out / Post in went through | Saved after | Note, stays; ✕ retries | No longer the posting's | - | Counted as saved |
| Browser reload or tab closed | UNSETTLED: no leave-page guard for this window was looked for. Settle by reloading with words typed. | - | - | - | - |

---

### 3. Section 6 rows by kind of change

| Kind | Row | Cell |
|---|---|---|
| Floating surface | Grey note and question in the sheet's flow | YES, `position: static` (`bidpicker.css .bp-blocked.in-sheet`); wraps, no cut |
| | Passing note over a raised window or behind a sheet | UNSETTLED for Create and for a board or Timing window in front. Look at both sizes. |
| | Bell list open when a bell line is refused | UNSETTLED (doubt 8): list is fixed, z 500; the sheet is z 80. |
| Wording, one writer | All drag-window notes | YES, `leavewar/ui/blockedwords.ts` only; drawn by `BlockedNote.tsx` |
| | Same refusal in BP, DL, CN, AP | NO-because D4241 limits it; three other sentences stay (1e) |
| | "Tap the day again to open it" after tapping an Event, Required or Available cell | MISSING (small): `again.day` has one sentence for all four kinds of cell |
| Navigating action | View, link, Create, Open, Logout, bell | YES: nothing moves until the window has closed (`keepPicked`, `askWarSwitch`) |
| | Logout, words refused, other forms open | MISSING (find 5) |
| | Keep editing at an Undo pressed on another page | Leaves him there (filed, 2) |
| Skipped call | `told` reset on every non-✕ click in the panel | MISSING exception: the Discard card's own button (find 1) |
| | Bell signal after a direct `setBellList(false)` | Doubt 12 |
| Dry-run save | `warPress` rolls back a press that did nothing, both stores | YES, only when it owns the command |
| | Wait mark and "Saving..." for a rolled-back press | UNSETTLED: look at the sync dot after a nothing-done press |
| Writer's "nothing happened" | `setRemarksOn` returns 0; `setLeaveRemarks` refuses | MISSING: SS `keepWords` reads neither (find 4) |
| | `giveOil` with no reason text | YES, note 'oil' with the fallback words |
| Listener above its component | SS click capture on `.bidsheet`; keydown on document | Removed on unmount: YES. Catches things drawn INSIDE the panel (the Discard card): the cause of find 1. |
| | `ui/escape.ts` on window, imported first in `main.tsx` | YES; swallows a held Escape for the whole app. Any other hold-Escape use: UNSETTLED, none met. |
| | `useGridDayClose`, capture on `.mx-wrap` | YES; stops the day opening when the window stays |
| Second home | A file added in the window, saved once, then retried | YES, `kept` ref stops a second write |
| | Same facts for bell and Changes after a Move | YES, one home (`moved.ts`) |
| Replaced record address | `doorMoveApproved` re-files leave with a new id | Changes points at the landing record: YES. A viewer or My leave row holding the old id: UNSETTLED; move with My leave open. |
| Waiting across actors and orders | Window waiting for a second press while another person changes the days | UNSETTLED in this build (one browser). Nearest test: apply an Undo between the presses. |
| | Posting runs at midnight while the drag window is open on him | UNSETTLED: `onPostOut` goes undefined, so `posting` is null and the window turns back to leave with its date boxes still counted. Pass midnight with Post out open. |
| | Admin loses his right between the presses | YES for Open and Logout (`still`); the Refresh card takes the rest (`closeWarWork`) |
| Removed control | The old amber "This change could not be saved." and "Tap Delete again" at the foot | YES, gone from the drag window; bare sentence remains elsewhere by ruling |
| Second answer to a question already answered | "May this leave be approved?" | One answer, `approveWhy`, for AP, BP, DL, SS; Undo / Redo share `refusedFrom` |
| | "Would this window lose anything?" | TWO counts on purpose: `count` for doors, `lost()` for Undo |
| | "What is on top for Escape?" | THREE answers: `sheetfocus.ts topSheet`, `boardescape.ts overBoard`, BellList's `questions()`. Leave War sheets are in none of them (they use their own check in Sheet.tsx). |

---

### 4. The join

#### 4a. Hand-settled app files

| File | This branch's side | main's side | Where they meet |
|---|---|---|---|
| `leavewar/ui/Sheet.tsx` | Tap outside goes through `leave()` and asks first | `#timingRoot` exempt from the shield | Timing window over a Leave War window on a phone |
| `main.tsx` | Branch boot lines | `ui/escape.ts` imported first | Escape order everywhere |
| `state/store.ts` | `resetSession` resets the branch's move and landing marks | `endTimingSession()` | Every Logout |
| `state/view.ts` | Page door `checkPageChange`, pass | Timing's page mark | Every page change. Does a REFUSED change leave a mark? UNSETTLED, developer-only. |
| `tracker/App.jsx` | No keys while `locked` | One `shortcut` handler; Escape, then nothing for keys in `#timingRoot` | Member view over held chart edits, where `tracker/TrackerPage.tsx` answers Escape with Stay: YES |
| `ui/FloatWindow.tsx` | `asks` at ✕ / Escape | `bystander`, `quietOpen` | A form window beside Timing |
| `ui/Login.tsx` | Held sign-in (HELD_WAITING, KEPT_SAVED) | Timing 'signin' mark in `enter()` | Mark is made before the gate can refuse; the same on main; developer-only |
| `ui/Shell.tsx` | Branch pages | Claw lifts at `trk-nocourse` too | Selector matches `tracker/App.jsx` at HEAD: YES |
| `ui/boardescape.ts` | `.bell-list:not(.bl-preview)` | `.floatwin:not([data-bystander])` | Board + bell + Timing |
| `ui/msq-guard-discard-bell.test.tsx` | Test only | Test only | Holds Escape for both questions over the open list |
| `ui/sheetfocus.ts` | `useEscRow` and others | `sheetVersion`, `topSheet(after)` | A sheet raised after the bell opened |
| `ui/topbits.tsx` | Show buttons, Discard card in the list | `escapeFirst`, closes on outside press or typing | `questions()` added by the join |
| `ui/topstate.ts` | Direct `setBellList(false)` at each door | `updateBellList` and its own signal | Doubt 12 |

#### 4b. Pairs that can be open together

| Pair | Escape closes | Press on an answer | Press off it |
|---|---|---|---|
| Bell list + Discard card hung from its line | The card = Keep editing, and the list with it (`DiscardCard.tsx keepEditing`; BellList `questions()` steps aside) | Keep editing: list closes, line unread. Discard: goes on; the landing closes the list. | Outside the list: list closes and card = Keep editing. Inside the list, off the card: Keep editing only (`AskCard.tsx`). |
| Bell list + Tracker's question | The question = Stay, in one press; the list stays | Stay / Save / Discard: the press is outside the list, so the list closes first (doubt 7) | On the shade: Stay; list closes too |
| Tracker's question, member view over his held edits | Stay, by `TrackerPage.tsx` | As above | As above |
| Bell list + squadron list | Cannot both stay: a press on either closes the other (`topbits.tsx`, `SquadronMenu.tsx`) | - | By keys: `used` / focus leaving closes one. UNSETTLED whether Tab alone leaves both up for an instant. |
| Squadron list + Discard card | The card; both use `escCloses`, newest first | Keep editing / Discard | Keep editing |
| Discard card + drag window (✕) | The card = Keep editing; Sheet steps aside for `.askcard` | Discard: find 1 when words are refused | Keep editing, window stays |
| Bell list + drag window | The list, window untouched (D4258) | A line press: see part 2 | Press in the window closes the list and does its work |
| Bell list + half-typed or held sign-in | Cannot meet: no bell on the sign-in screen | - | - |
| Held sign-in + `?timing` | Keys in Timing: Timing only. Otherwise nothing. | Sign in is held as before | - |
| Board + bell list | List first, then the board (`overBoard` includes BELLLIST) | Line press runs, board closes by its own door | List closes, board stays |
| Board + raised window | The window (`overBoard`, OVER) | - | Window stays, board works |
| Board + Timing | The board. Timing only when the keys are in it (`ui/timing.ts timingEscape`). | Timing's buttons work | Board works |
| Raised window + bell list | The list first, unless the keys are in a bystander window | - | List closes |
| Raised window + Timing | The front window; Timing only with keys in it | - | - |
| Drag window + Timing | Keys in Timing: Timing. Else the drag window. | - | A press in Timing does not close the drag window (Sheet exempts `#timingRoot`). |
| Timing folded to its pill | The app gets Escape | - | - |
| Two question cards | The newest | - | Closes as its Cancel (D3292 order) |
| Input window's own card + bell | The card. `.inped-xask` is NOT in `questions()`, but pressing its window closes the list first, so they should not stand together. | - | UNSETTLED; one key-only try |

---

### 5. Every MISSING, UNSETTLED and doubt, most serious first

"Filed" = already in OUTSTANDING.

**1. MISSING, strong by reading: ✕ and Escape never close the drag window.**
- When: two or more other boxes would be lost AND his words are refused.
- He sees: ✕, "Discard what you typed?", Discard, the note "Tap ✕ again to close without saving it." He does exactly that, presses Discard again, and gets the same note every time.
- Cause: the card is drawn INSIDE `.bidsheet` (`ui/AskCard.tsx` FRAME). SS's click-capture listener (`pressed`) forgets the first press for any click not on `[data-sheet-x]`, so pressing Discard wipes `told`, and `closeKeeping` tries the save again.
- Ways out today: tap a day, View, Create, Open for bidding, Logout (card hangs outside the panel), or undo one box.
- Coverage: "after Discard" is tested for the day, Open, View, Create and a bell line, not ✕ or Escape. N15 / N17 in `dragblocked.test.tsx` press no Discard.
- Shortest proof: in `ui/msq-guard-discard-lw-grid.test.tsx`, add ✕ to the N17 N19 table (remark, AM, Grant OIL reason, refuse `lw.reqmeta`). Press ✕ then Discard twice, 600 ms apart, and expect the window closed and one save attempt. Repeat with Escape.

**2. MISSING: refused words lost in silence in the sibling windows.**
- One-day window: BP `closeKeeping` ignores the save's answer at ✕, outside tap, unmount and Logout. A one-day leave whose final save is refused also closes as if done. The close is filed (4); the leave press is NOT.
- Closed-day window: CN `closeKeeping` ignores `setRequestWords`' answer; its Delete ignores the answer too. NOT filed.
- He sees: remark typed, window closed, remark gone next time he opens the day.
- Proof: refuse `lw.reqmeta` (or the leave's command) in each window's test, close, expect a message. Whether they wait as D4276 does is his to rule; losing words silently needs no ruling to file.

**3. MISSING or a reading: a finishing press or Move drops other filled boxes with no question.**
- Example: "Night duty" typed as Grant OIL's reason and a giver, then Approve (or Move) tapped. The window closes and both are gone.
- Where: SS `onDone(true)` after each press; the Move chip calls `onClose()` with no count asked. D3349 asks at doors; whether a finishing press is one is not stated. NOT filed.
- Proof: `dragpress.test.tsx`, two OIL boxes, Move, expect the card or a ruling.

**4. MISSING: an approved leave's refused words counted as saved.**
- SS `keepWords` ignores `setLeaveRemarks`' answer, so the window closes as if the remark was kept.
- Filed (7). Proof: a leave the Inputs page's own check refuses, type a remark, ✕, reopen.

**5. MISSING: Logout refused after other work is already thrown away.**
- With two forms open and the words refused, `ui/logout.ts signOut` closes the other forms he agreed to discard, then stays signed in. With no card, the Tracker's question is answered (edits saved or discarded) before the refusal.
- He sees: still signed in, the note up, the other form empty or the chart edits gone. NOT filed.
- Proof: `msq-guard-logout.test.tsx`, Help form typed + refused drag words.

**6. Doubt: the midnight band's Close.**
- Closes on the first press with only a passing note, though it is his own press (`Sheet.tsx useMoveBand` gives no way name). Not among D4276's seven ways. NOT filed.
- Proof: raise the band in a test, refuse the words, press Close.

**7. Doubt: an answer to the Tracker's question closes the bell list.**
- D2627 A11 says a stopped line stays unread with its list open; D4258 (later) closes the list at a press elsewhere. Line stays unread either way.
- Settle: decide by D90 that the later one wins, and write it down.

**8. UNSETTLED: head note hidden under the open bell list.**
- Press a Leave War bell line to another period with words refused: the list stays open (z 500) and the note is at the top of the window under it.
- Proof: one picture at each size.

**9. UNSETTLED: Move refused at its last step.**
- The window is already gone, so D4241's "keep the window open" cannot hold for the landing; the banner has only `moveReason`'s words.
- Proof: refuse `lw.move`, read the banner, both sizes.

**10. Filed, still open:**
- new drag drops boxes unasked
- Keep editing leaves him on the other page
- wrong sentence for a deleted man's Undo
- other posting doors' sentence
- "this week's" elsewhere
- last row on a phone
- day's list words (D4243)

**11. MISSING, small words: "Tap the day again to open it" after an Event, Required or Available cell.**
- `blockedwords.ts again.day`; the grid's `gridDay` matches all four. NOT filed.
- Proof: refuse words, tap an Event cell.

**12. Doubt: bell list closed without its own signal.**
- `topstate.ts` calls `setBellList(false)` directly at 109, 116, 171, 344, 365, 378, 389, 402 and 412. main's BellList redraws on its own signal, so each relies on a following `notify()`. I saw one after 116 and 344; not traced for every road.
- He would see a list still drawn after the page moved. Proof: one test per kind of line, "list gone".

**13. UNSETTLED: Post out's form open as midnight runs his posting.**
- The form closes by itself while its date boxes still count. Proof: fake clock over midnight.

**14. UNSETTLED: an emptied remark.**
- Clearing the box and closing keeps the old remark, with nothing said. Looks deliberate ("An empty box leaves the remarks alone"), but he would think it was cleared. Find the ruling, or ask.

**15. Small, unsettled or developer-only:**
- pending bid's Move lines
- Undo of a Move in Changes
- reload with words typed
- Delete's question staying through a Duration tap
- "Saving..." after a rolled-back press
- My leave holding a moved leave's old id
- words saved when a Move is cancelled
- Open chip within reach on a phone
- passing note behind Create
- timing marks at a refused page change or sign-in

**16. For the walk's design, not a fault:**
- No one can reach a last-step refusal by ordinary presses. A walker needs `lwRefuseNext(type)` / `lwRefuseOff()` (`probe-bridge.ts`, developer's PC only, not on the GitHub link).
- `lwRefuseNext` refuses ONE command by default, so a retry succeeds. To walk find 1, pass a count: `lwRefuseNext('lw.reqmeta', 9)`.

**17. Records, not the app:**
- The Leave War page still says "Not built" on D4240, D4241 / D4271, D4272, D4273, D4274, D4276, and "not built" on the Delete question in the look-over line. The branch builds them. HANDOFF names only the last.

**Plan against code**
- The plan's "Press Post out again" is not in the code, rightly; it says to tap ✕.
- The screen-reader words were struck.
- The plan's table of ways out has no row for the midnight band's Close (find 6).

## The five sizing lines (§7.0)

**Sized again by the host (chat 499, Opus, 20 Dec 26), after the roll-call's part two. These lines rule; the first walk's, below, are its record.**

1. **The type of change:** G (saved data and Undo: what a refused press, a way out, a Move and a Delete posting leave saved), C (the
   second press, Delete's half second), B (the grey note), D (one refusal told by several windows), H (who may approve around a Delete
   posting), E (Escape and presses where main's bell rule meets this branch's cards).
2. **What only a walk could find here:** whether the note is in sight and the button stays under the finger at both sizes; every way out
   pressed for real, twice; what stands over what when the bell's list, a card, the Tracker's question, a Leave War window and `?timing`
   are open together; every other screen telling the same story after Undo, Redo and a reload. Nothing of fix rounds 1 to 4 has been walked.
3. **What the ledger says:** D found a fault every time (10 of 10), C 8 of 15, G 4 of 7, H 2 of 2. This job's earlier walks have no row of their own,
   so their cost is not measured; the nearest, the `?timing` walk of 19–20 Dec 26, took about 5 minutes a scenario.
4. **The walk chosen:** `docs/superpowers/briefs/2026-12-20-lw-round15-the-walk.md`: 117 rows, 752 sub-cases. Ten Sonnet walkers, each its own world and
   port, in two waves of five (1, 2, 3, 4, 7: this round and the join; then 5, 6, 8, 9, 10: rounds 1 to 3), Sonnet signing off (D3362); an Astra walker beside them
   on 20 rows, saved data, permissions and Undo (D4001). Phone 402 x 874 in WebKit, desktop 1440 x 900 in Chromium, one desktop pass started at 125%. **One saving taken:** the rows that differ
   only in what is saved (G1-20 to 22, 25 to 28, 30, 38, 39, 41 to 45, 66, 67) run every sub-case at one size, and the first and the deciding one at the other: the same buttons in
   the same window, the repeats held by `dragpress.test.tsx` and `refusednote.test.tsx`. Never for the refused presses, Delete, the notes or the join. **Estimate: about
   4 hours of walking**, the host's opening of pictures, fixes and re-walks on top and not measured. The lessons of §7.11 are placed in the list's Part D (c).
5. **After the walk:** its row in `docs/walk-ledger.md`, with its measured time, before the closing report.

**The first walk's lines (chat 434):**

Written by the host (chat 434, Opus) on 16 Dec 26, after the roll-call and before any walker starts.

1. **The type of change:** G (saved data and Undo — refused bids removed in the same step as the leave, restored by one
   Undo, the refusal line), D (the replacement drawn by many screens, each by its own code: grid, bid windows, day's
   list, person window, My leave, bell, "Changes", Inputs, Balances, the schedule), B (new surfaces: the bid window's
   note, Approvals' note and empty card), C (new controls: the note's Undo, the slide's guard, dimmed chips, the card's
   links, the keyboard on Approvals) and H (the closed-day permission; the sign-in card's hold, fix H).
2. **What only a walk could find here:** the note in each bid window at his iPhone's size in WebKit and a desktop's,
   against what stands over it; every door that can land leave on a refused bid pressed on screen (one-day, drag,
   whole-leave, Pick a range, Move, the Inputs page, a group leave, Auto-approve); every other screen telling the same
   story after it; Approvals' slide and 0.6 s guard under real presses, the note's layers, Back, the chips, the card;
   Undo across two people in two tabs; the sign-in hold on one shared computer. **Already covered:** the rule's table
   and the seats (`m4decide`, `m4group`, `m4sec`, `inputgate`, `movestandard`), the note's words and cases
   (`refusednote.test.tsx`, `e2e/refusednote-leavewar.spec.ts`), Approvals (`m4list.test.tsx`, `e2e/leavewar.spec.ts`),
   fix H (`signout-join.test.tsx`); the code reads come after the walk.
3. **What the ledger says:** walks of a mark drawn in several places (D) found a fault every time (10 of 10); new controls
   (C) 8 of 15; saved data and Undo (G) 4 of 7; who may do what (H) 2 of 2. A measured Sonnet walker cost 360–613
   thousand tokens.
4. **The walk chosen:** the combined scenario list `docs/superpowers/briefs/2026-12-16-lw-round15-walk-scenarios.md`
   (Astra's 86 and a fresh Fable's 81, designed blind to each other, merged by a fresh Opus helper and checked by the
   host; 59 merged, 18 Fable's alone, 26 Astra's alone, 5 added from the roll-call). **Three Sonnet walkers, each its own
   port and world:** G1 the bid windows, their note and sign-in (38), G2 Approvals (34), G3 the rule across doors and
   every other screen with Undo / Redo (35), each with its plain-user round (§7.0a); **an Astra walker** to its own brief,
   G4 (31 — the saved-data, permission and Undo-across-people subset), Sonnet's walk signing off (D4001). Sizes: WebKit
   402 × 874 and Chromium 1440 × 900 everywhere; a desktop browser started at 125% for Approvals' list and note (lesson
   31); 360 wide for the bid window (plan §9). Two-person scenarios are [2TAB] — two tabs in one context, the edit
   proved to reach the other tab first, else RECORDED and carried by the test named on its line, never a hook in place
   of the press. **Carried by tests only** (no control reaches them): TC-1 to TC-4 in that list, each with its test and
   what it proves. The approved drawing of step 5 gets the drawing check as well (its record made 16 Dec 26 from the
   drawing's own build; see the drawing check below). **Estimate:** about 3–4 hours with the four walkers at once.
   Every §7.11 lesson is placed in the list's lessons table (c), with a scenario or why it cannot apply.
5. **After the walk:** its row in `docs/walk-ledger.md`, before the closing report.

## The orders walked — what the screen said, what the counts said

## The cases carried by a test — each with its test and what it proves

## The drawing check — step 5's note beside his approved drawing (D1494, D4118)

- **The record (chat 434, 16 Dec 26):** made from the drawing's own build — `f41291f6de` archived and built, byte for byte
  the build the pictures were drawn on — by the drawing's own scripts (r5, r9; scratch copies with this PC's paths); all
  15 states (open, morning, admin, document, all, balance at phone and desktop; tall-phone; pair at both) replayed
  IDENTICAL to the approved pictures. The part list's drawing selectors were corrected to the drawn nodes (three fixes,
  named in its header). Records: `docs/mock/2026-12-15-lw-refused-note/drawcheck/`.
- **The comparing fixed:** the words measure joined every text node with a space, so the quiet line read "“ Wedding ”"
  where the screen draws "“Wedding”" — a new `drawn` measure joins text the way the browser draws it (`lib.mjs`,
  `compare.mjs`); four self-test cases added, `selftest.mjs` 29 PASS. M5a's report cannot change (its records carry no
  `drawn`; the old words check still counts its one kept difference).
- **The world brought to the drawing's:** run 1 (75 differences) measured the phone in Chromium and reached the states by
  other doors; every state's `reach` now copies the drawing's — the phone in WebKit, the bid placed by the window's own
  leave button, refused on Approvals, the demo's own balances, the tall window's and the pair's own scenes. One
  departure: the drawing attached the document to the refused bid after the refusal, a door the build no longer has
  (D4115), so the phone attaches it before bidding as the desktop does.
- **Run 2 (build of `aa71720b67`'s app code, 16 Dec 26 14:13): RED, 24 differences, 0 kept, 0 not checked.** All words
  match; 11 states match whole (open, morning, admin, all, balance at both sizes; tall-phone). The 24 come from two
  causes, each a few pixels: **D (document, both sizes)** — the quiet line sits 6px under the Placed line where the
  drawing has 3px (`bidpicker.css` `.bidsheet .bp-placed { gap: 2px }` plus `.bp-refwords { margin-top: 4px }`), and its
  paperclip is 30 tall where the drawing's is 28 (`.bp-refclip { min-height: 30px }`, the Add button's height): the
  window about 5px taller; **P (two people, both sizes)** — the drawing keeps 6px under the refused person's line before
  the day line, the build none: the window about 6px shorter. Every part below moves with them; the note keeps its
  place against Duration. **Seen but not measured:** in the several-people window on the phone the drawing keeps
  "Refused Saber · Mon 5 Jan, 09:15" together on one line; the build breaks it between "Refused" and "Saber".
  Report and pictures: `D:/raptor-work/434/drawcheck/run2/` (to copy into `docs/img/handpass/2026-12-16-lw-refused-note/drawcheck/`
  for his look). **Disposition:** each goes to him side by side at his look (D1426) — the host's recommendation: build
  D and P and the kept-together refusal to the drawing (a few pixels; the drawing is his approved look), unless he keeps
  the build's.
- **Not drawn by the drawing, so carried by the walk:** the 360-wide window, a desktop at 125%, every press in each state
  (§7.0: a drawing proves appearance, never reachability).

## The pictures

## The break tests

## Errors seen

None counted in any walker's lot (G1, G2, G4 — every lot's ERRORS row 0 console errors, 0 page errors, 0 4xx). The
test WebKit's "Couldn't save that document" note on a phone is the test browser's (walk-scripts §7 (a)), listed, never
counted. G3 the same (every final lot 0).

## What was NOT walked, and why

Chat 435, all four walkers in: every [2TAB] row (G1-15, G2-31, G2-32, G3-27–G3-33) — two tabs of one
browser context do not show each other's war changes without a reload, so each is NOT WALKED and carried by the test on
its line; Approvals' blocked-line rows (G2-07, part of G2-13/14) — no door made a refused Approve in the demo world
(to retry in the re-walk with a Delete-outcome posting, D1541); Move from Approvals (G2-19) and per-day splits (G2-16,
G2-24); the phone's on-screen keyboard (G1-25), the document warning at sign-out (G1-32–G1-36: no warning arises in the
test browsers; `signout-join.test.tsx` U3/U4 carry it); `?savefail` retry and put-back (G1-29: the switch cannot be
undone in a tab; U2/U5 carry it); G1-23's closed day / held day / posting sheet set-up.

## The gate counts

**After the second fix round (chat 450, 16 Dec 26, head `9c4798e6bc`, on his PC under the checks lock):** build and
type check green; unit suite 1357 files, 23,123 tests passed, 1 failed — `ui/quals.test.tsx` "dropping it moves the
column and flashes the frame where the column landed", which passes alone on this code and on the code before the fix
(83/83 each: a timing failure under load, nothing the fix touches); the original app's checks (`reference/tfin.js`) 728
passed, 0 failed; React Doctor no new finding (Astra, each stage). GitHub's run: none — the branch has no pull request.

## What the walk found, and each disposition

**Chat 435's walk (frozen build of `b6b3e8a9e9` at `D:/raptor-work/435/build-b6b3e8a9e9`, served inside the test
browser; host route probe `scripts/handpass/r435/r15-host.mjs` PASS both sizes; walkers' scripts `scripts/handpass/r435/`
g1-/g2-/g3-/g4-; reports `D:/raptor-work/435/walks/<g>/report.md`; pictures there, D3374).** G1 (Sonnet, 38 rows, ~6 h),
G2 (Sonnet, 34, ~2 h), G4 (Astra, 31, ~43 min), G3 (Sonnet, 35, ~3 h 20 min) — the walk DONE, the checks lock released. Each finding, as the host
reproduced or judged it (host notes `D:/raptor-work/435/host-notes.md`):
- **G2-04 (FAIL as walked) — not a fault.** A second click 31 px away at 650/800 ms decided a second line. Host run
  `host-g204.mjs`: sent as a click the browser counts as a double (detail 2) it is refused at 650 and 800 ms; sent as a
  separate click (detail 1) it goes through. Plan §8 refuses only "a click the browser counts as a double"; the walk's
  EXPECTED dropped those words.
- **G4 F1 / G1 phone viewer ("No document on file") — not a finding:** Windows WebKit keeps no file (walk-scripts §7 (a));
  desktop opened both originals after Delete and Undo (G1-17 PASS on desktop, G4 picture i/654, i/657).
- **G4 F2 ("C (AM) holds 10 Feb, so the bid can't be approved", row expected "ATT C …") — not a fault:** host opened
  `D:/raptor-work/435/c-f2.png` — Approve greyed, Refuse and Delete stay, the day's list draws the medical as the war's
  own "C" box; D1544 names what holds the day in the war's code ("OML holds 11 Nov…"), D1525 the half.
- **G4 F3 / G1-10b, G1-10d (RECORD) — a question for him:** a drag of Tue–Wed over a Mon–Wed refused LL, words and a
  file typed, then ✕ (no question), Approve or Move: the refused bid's remark and files change on MONDAY too (one entry,
  one remark, D1339) while the bid window keeps a refused bid's remark read-only (D4115) and words typed apply to the
  days dragged (D1341, D1362). Same family as the roll-call's doubt 4 (the day's list lets an admin edit a refused bid's
  remark and files — seen in c-f2.png). Two answers to one question (lesson 32): to him with pictures, not fixed unasked.
- **G1 F1 (typed words only, then ✕ / Escape / a tap outside, on a refused day: no question, words gone) — as ruled:**
  one changed box closes quietly, two ask (D3349, D3613); a file plus words asked, as the walk showed.
- **G1 F2 (Delete of a refused bid on one press, no "Delete — sure?") — not a fault:** the bid window's Delete asks
  twice only where the day holds an OIL award it names (D260; `SheetActions.tsx DeleteChip armed`), else one press and
  Undo, as built before this round; the row's "two steps" had no ruling behind it.
- **G1 F3 (the bell's "LL refused" line opened no window) — RECORD:** D1142 has a tap take the grid to the day, not open a
  window; whether the grid landed on the day with its ring was not recorded — to the re-walk.
- **G1 F4 (on the sign-out question, Discard closed the window but the person stayed signed in; a second Logout signed
  out) — ACCEPTED, not fixed (his D4182, D4183, 16 Dec 26: TALON's own Logout goes at the move to the database; the
  cause, a fresh Fable's: every Leave War window's see-through cover over the top bar takes the press as a tap outside,
  `leavewar/ui/Sheet.tsx`, built so since Aug 26). REPRODUCED by the host on desktop** (`g1-e.mjs` re-run into `D:/raptor-work/435/walks/host/f4/`: Logout with
  words and a file on a refused day → "Discard what you typed?" → Keep editing → Logout → Discard: 2.4 s later still
  signed in, the window closed, nothing changed; a second Logout signs out at once, no question). **Chat 436 ran it
  wider (`scripts/handpass/r435/g1-f4.mjs` v2, both sizes; logs and pictures `D:/raptor-work/436/f4/`, `f4b/`): the
  fault is any open bid window, not only the question** — Discard on the FIRST question (words + file): still signed in
  at 1.5 s and 6 s, desktop and phone; Keep editing then Discard: the same; words typed, no file: NO question, the
  window closes, the words gone, still signed in; nothing typed: the window closes, still signed in; a second Logout
  always signs out. `ui/logout.ts signOut` reads as going on after Discard
  (the forms closed, the Tracker's question, `closeWarBidsOnSignOut`, the session end), so the cause is not plain:
  **a fresh Fable finds it, Astra fixes, red first (sign-in is high risk, D3991, D4128)** — a FAULT of fix H's area.
- Also recorded, not faults by any ruling found: G1-14 (S's typed words and picked file gone when he taps the lit
  "Refused" — the bid goes back to pending with its own "Wedding"); G1-27b (words typed in a pending bid's box saved on
  sign-out, no question); G1-26 (the window gone after midnight, nothing placed — clock jumped, not real time).
- **G3 (all four walkers in).** PASS as walked: Move onto a refused day by all three kinds (G3-01), Inputs filings
  over refused halves (G3-02), a group leave moved with a man taken out, Undo, Redo, reload (G3-05), a member's own
  later leave never touching another man's refused bid (G3-13), the person window and My leave (G3-18), the bell's
  refusal kept with no removal line (G3-19, G3-12), Undo and Redo of a replacement (G3-23, G3-25), Undo from Inputs
  (G3-24). Judged:
  - **G3-34 (FAIL as walked, both sizes) — two live tabs:** tab 2 opened before tab 1 replaced Ranger's refused LL by
    OL; tab 2, never reloaded, typed in the refused bid's box and pressed Approve; after a reload the day holds OL AND
    an approved LL, the war's clash line "The input is OL, but the bid is approved LL." The legend's rule 4 says a FAIL
    seen with two live tabs is reproduced in one tab before it is filed — by its nature it cannot be; two tabs are two
    devices that never sync (walk-scripts §3). **Not filed as this round's fault by the host; put to the four readers
    in their past-misses list, and to the next chat to judge beside the earlier "stale tab brings back a deleted
    record" fault's disposition (the database step's one-editor model, [DB-SYNC-MODEL]).**
  - **G3-10(a) (no "replaces your LL bid" bell line when Ranger files leave himself over his own waiting bid) — RECORD,
    not a fault on the walk's evidence:** D2957's line is for a bid another person's filing replaces; nobody is told of
    his own act (the agent's reading, as D148's "the one who pressed Undo gets nothing"). For the readers to confirm.
  - **G3-03 (set hours 08:00–12:02 over a refused AM and PM: both refusals go, the new leave drawn as AM only)** — as
    ruled: any overlap of hours clears the whole refused bid on that half (D4069, D4097), and a leave of six hours or
    less counts a half on the side of noon its middle falls on (D2968). Shown to him as a case of the rule, a picture.
  - **G3-22 B (the day's list lets an admin edit a refused bid's remark; the single window shows it read-only)** — the
    roll-call's doubt 4 confirmed on screen: **a question for him**, with G4 F3 above.
  - **G3-35 (a tap outside the Inputs window closes nothing; an Undo on Inputs brought the Leave War forward)** — as
    ruled: those windows leave the page working (D641, D642); an Undo pressed on another page brings the war forward at
    the day undone (D3610).
  - NOT WALKED, with carrying tests named in G3's report: G3-06–G3-08, G3-09 (b)–(d), G3-14–G3-16, G3-26–G3-33; the
    "Changes" lines (G3-01, G3-02, G3-12, G3-17 — no Leave War line found in the Changes window; to the re-walk).
- **Chat 425's known faults:** (ii) checked landed before the walk — `src/ui/msq-guard-discard-warswitch.test.tsx`'s
  `earlier()` stands an earlier pending line on Approvals in every February case and the July one. (i) fix H walked as
  fixed: G1-29/G1-31 PASS (sign-in held with its words for 20 s, never signed in by itself), G4 G1-29/30 the same.

## The four blind reads (D4128) — what each found, and each disposition (chat 437, 16 Dec 26)

**Readers** (blind to each other and to the walk, on the reader's copy `D:/r435c` of `b6b3e8a9e9`; past misses given only
after each open read): Astra 1 (the saved record), Astra 2 (every route, every refusal), a fresh Fable (safety, lost work,
the design), a fresh Opus (security, his rulings, weakened tests). Reports, saved whole: `D:/raptor-work/436/reads/`
(`report-astra1.md`, `report-astra2.md`, `report-fable-open.md`, `report-fable-misses.md`, `report-opus-open.md`,
`report-opus-misses.md`; the Astras' past-misses reports `report-astra*-misses.md`); each failing test in the copy's
`src/zz-scratch-<seat>/`. **Not yet reproduced by the host** — each FIX below is reproduced (its scratch test run red on
this branch) before it counts, in the next chat. His D4182 (16 Dec 26): a fault whose harm lives only in parts of the web
build that go at the move to the database is ACCEPTED with its reason, never fixed.

**Chat 439 (16 Dec 26): every to-fix finding below REPRODUCED by the host** — each reader's scratch test run on this branch fails at the assertion its reader named (Astra 2's D4091 case is not a finding: its own reader excluded it, the rule not asking for it). **The seven A2 findings FIXED by Astra, red first**, from a fresh Fable's plan (`raptor-port/docs/superpowers/plans/2026-12-16-lw-round15-fixround-plan.md`): sessions S1/S1b (A2-1, A2-5), S2 (A2-2, A2-7), S3 (A2-3, A2-4, A2-6); reports `D:/raptor-work/438/astra/report-S*.md`. The fix round's reads and the re-walk (`raptor-port/docs/superpowers/briefs/2026-12-16-lw-round15-fixround-rewalk-scenarios.md`) are next. A1-5 and Fable F1 go to him as questions; A1-2 (to the database step) and A1-3 to be filed.

**To fix (the harm survives the move):**
- **A2-1 (High, saved data):** a refused bid's PDF comes back on a new Auto-approved leave next to a day approved alone —
  `leavewar/sync.ts doorApprove` (the adjoining-leave join ignores documents). D4097, D4115.
- **A2-2 (High, saved data):** the drag window hides a refused bid's remark and file, and pre-fills another day's remark
  that is then saved onto the new bid untouched — `SelectSheet.tsx` `entries`/`prefill`/`refusedLines`. D1362, D4115, D4097.
- **A2-3 (High):** "Approve all" stays armed after a request it covers changes (remark or document) — D1420, D4062.
- **A2-4 (High):** a click the browser counts as a double, 650 ms after arming, approves all — `apprmotion.ts`; D4062
  ("a double tap approves nothing"). Check beside G2-04's disposition (that was a line's decide, not Approve all).
- **A2-5 (Medium):** Redo of a lawful Move refused after a Delete posting — `person-delete.ts`; D1545.
- **A2-6 (Medium):** Undo on Approvals opens the refused bid's year, not the restored pending request's — `undo-wire.ts
  requestLanding`; D4006, D4013.
- **A2-7 (Medium):** a Duration change leaves the old below-zero line beside the new one — `BidPicker.tsx`, `SelectSheet.tsx`;
  D4185, D4112, D2994.
- **A1-5 (Low):** two refused halves give one selected man two Placed / Refused lines in the drag window — D4120.
- **A1-2, A1-3 (Medium as read, low in effect):** a document left in storage with no record using it (a refused
  Auto-approve — no routine press found; a range bid closed after picking a file — "stored at the pick", as filed before).
  No one sees it; the cause (store before the command lands) survives the move. Fix with A2-1 if small, else file.

**A question for him (two answers to one question — lesson 32):** Fable F1 — words or a file typed beside a refused bid,
then Approve / Refuse / Move on that bid: dropped unasked (D4115's open reading); with G4 F3 / G3-22 B / roll-call doubt
4 (the drag window and the day's list let an admin edit a refused bid's remark and files, the bid window does not).

**Accepted under D4182 (web build only — TALON's own sign-in card, Logout, and per-browser storage go at the move):**
G1 F4, the sign-out fault (D4183); Opus F1 (a save left unsent at startup no longer holds the next sign-in — the
platform question is try E3 of [DB-LIMITS-TEST]); A1-4 (the kept name lost when only a document is saving); C7 (other
war windows at sign-out — unreachable, refused saves); C8 (the held Sign in greyed with no words); the Astras'
past-misses C7 (the drag window, which has no cover, loses typed words and a file's link at Logout — both Astras) and
Astra 2's A1/U2 (a held press leaves the password in its box until release).
**Filed for the database step, not fixed in the web build:** A1-1 (High as read) — Undo / Redo in a stale second tab
saves two answers for the same hours; with G3-34 / past-misses E (a stale tab decides a cleared refused bid) —
confirmed by both Astras' past-misses reads in five shapes (approve or edit a cleared refusal, a half day, an older
approval over a newer return to pending, a fresh bid over an unseen refusal; `later.test.ts`, `two-tabs.test.ts`). The cause in
the web build is two tabs of one browser on one store (goes at the move); what survives is the need for the database's
revision check at commit (the one-editor model, [DB-SYNC-MODEL]).

**Checked and sound:** no high security finding (Opus); permissions all through `state/perms.ts`; the closed-day gate's
four probes held; tests rewritten only where a ruling says (D4036, D4069, D4097, D4115), save `signin-hold`'s (Opus F1,
accepted). Opus F2 (D1263 narrowed for refused bids) — the plan's §6 item 11 says it was told him; the host to confirm.

## The fix round's four blind reads (D4128) — A2-1 to A2-7's fixes (chat 447, 16 Dec 26)

**The fix:** `9da364bfd6` (chat 439, Astra from a fresh Fable's plan `docs/superpowers/plans/2026-12-16-lw-round15-fixround-plan.md`),
13 files. **Readers** (blind to each other and to the walk, given ONLY the fix — D4128; all four seats, as the round
touches a guard and a refusal): the readers' copy `D:/r447c` (the branch after `main` came in, every handoff block, this
sheet, the walk and re-walk lists, chat 425's held review and the item's progress line withheld), the fix's start
`D:/r447b` (`4f807b6c47`'s `src` and `e2e`); brief `D:/raptor-work/447/read-brief.md`; past misses
`D:/raptor-work/447/past-misses.md` (chat 435's list plus §The four blind reads above), each reader given it only after
its open read. Reports saved whole in `D:/raptor-work/447/reads/`. Every finding below REPRODUCED by the host on the
branch's code (the copy) before it counted.

| Fix | Astra 1 (saved record) | Astra 2 (every route) | Fable (safety, design) | Opus (security) | The host |
|---|---|---|---|---|---|
| A2-1 papers join | fixed | fixed | fixed — a change he will see (Q below) | fixed | fixed; Q to him |
| A2-2 drag window's words | **still broken** | **still broken** | fixed (a design note) | fixed | **still broken — came back (D4128: a fresh Fable rethinks the design)** |
| A2-3 Approve all armed | fixed | fixed | fixed | fixed | fixed |
| A2-4 slow double-click | fixed | fixed | fixed | fixed | fixed |
| A2-5 Redo after a Delete posting | fixed; a neighbour (R2) | fixed | fixed | fixed | fixed; R2 to fix |
| A2-6 Undo across New Year | fixed | fixed | fixed for Undo; Redo mirror open (R4) | fixed | fixed; R4 to fix |
| A2-7 stale below-zero line | fixed | fixed | **fixed but broke something else** (R3) | fixed | fixed but broke R3 |

**To fix (all survive the move to the database):**
- **R1 (High — A2-2 back; Astra 1 and Astra 2, two routes):** the drag window over a refused bid "Trip" and another
  entry "Trip" (pending, or approved with Auto-approve on), a day skipped so the window stays open: LL untouched files a
  blank new bid, then Close writes "Trip" onto it as a second command (one Undo leaves it pending). `SelectSheet.tsx`
  `prefill` is recomputed after the partial write while the box keeps the opening words, so `keepWords` takes them as
  typed. Tests: `zz-scratch-astra1/record.test.tsx` "partial fill", `zz-scratch-astra2/routes.test.tsx` "partial".
- **R2 (High — Astra 1):** moving approved leave onto a refused bid tells the member "deleted" or the wrong day; Redo and
  reload keep the wrong bell lines. `store.ts decisionTells` drops the common days before working out the move — the
  date mistake `_carriedDays` just fixed. Test: `zz-scratch-astra1/record.test.tsx` "tell the member".
- **R3 (Low–medium — Fable; a break the A2-7 fix made, proved from its diff):** the bid window's Duration press now
  clears the line at "leave" too, wiping "That could not be saved — change it on the Inputs page." raised by the same
  press's blur — a typed remark lost without a word. Test: `zz-scratch-fable/leavewords-note.test.tsx`.
- **R4 (Low — Fable):** Redo across New Year pressed on Approvals switches to the refused bid's year
  (`undo-wire.ts requestLanding`, the `removed` fallback lacks the pending preference). Test:
  `zz-scratch-fable/redo-newyear.test.tsx`.

**For him (his look):** A2-1's change — two approved leaves next to each other now stay separate when their documents
differ; D1346's line says a join keeps the kept leave's document. The fix plan's decision 1, accepted by chat 439 on the
host's word, not his: put to him (Fable's `zz-scratch-fable/extend-with-paper.test.ts` pins today's D1346 reading).
Fable's design note (a mixed drag shows "Trip" in the box that is not saved on the new days) joins the grey-lines
question with A1-5 and Fable F1.

**Checked and sound:** no security finding, no rights hole, no test weakened (Opus, every changed test file compared);
nothing new from any past-misses pass. Test gap (Fable): the New Year Undo tests have one pending line only. Astra 1
asks the host again to confirm D1263's reading (Opus F2 above). Readers' tidiness notes, filed: the sorted-papers key
written twice in `same()` and compared two ways beside the run grouping; the Duration line identical in two windows; the
dead papers union in `doorApprove`; `remember` exported as `pressed`; `_carriedDays` adds to a Set while looping it.

## The second fix round — R1 to R4 built (chat 450, 16 Dec 26)

**Why a redesign:** R1 was A2-2 coming back, so under D4128 the patching stopped and a fresh Fable (5.2) rethought the
design and wrote the build plan, saved whole: `docs/superpowers/plans/2026-12-16-lw-round15-fixround2-plan.md`. The host
checked it against the files (every cause confirmed in the code) and added one correction (below). GPT-6.3 Astra built it
in three stages (step 1; step 2; steps 3–4), the host reviewing and committing each and re-running every new test on the
old code (`23b8e29a7b`, a copy) — all red there.

| Fault | The fix | Tests red on the old code (all green now) |
|---|---|---|
| R1 — the drag window wrote the untouched opening words after a partial fill (A2-2 back) | `SelectSheet.tsx`: "typed" is judged against the words the window opened with (`ownRemark`), and "several entries" is an opening fact; `fillWords`, `fileDuty`, `keepWords` all ask it (D3613, D4097, D1341, D1362, D1346) | 9 in `ui/refusednote.test.tsx` (Close + Undo/Redo/reload; pending and Auto-approve; second press; Refuse + one Undo; Move; till unticked; a file added; a course filed) |
| R2 — a Move onto its own old days told "deleted" or the wrong day | new pure `leavewar/engine/carried.ts carriedShift` (the guard's search moved whole); `store.ts decisionTells` asks it per notation over the whole before/after days; `person-delete.ts _carriedDays` calls it unchanged (D1142, D1545) | 7 in `m4bell.test.ts` (over a refused bid ± gap, with Redo; forward; gapped; back one day; three days forward two; both halves) |
| R3 — the Duration press wiped "That could not be saved…" | `BidPicker.tsx`: the words refusal has its own place (`'words'`), and the old Duration line is cleared before the press's own save (D1307, D850, D4112) | 2 in `ui/refusednote.test.tsx` (LL and LL*) |
| R4 — Redo across New Year on Approvals landed in the refused bid's year | `undo-wire.ts requestLanding`: with nothing restored, the cell where a pending request was taken away wins (D4006's Redo reading — the agent's, to name to him; D4013, D672) | 2 in `m4list.test.tsx` (Delete; the Inputs writer) |

**The host's correction to the plan (step 2):** where leave overlaps its own old days, more than one single shift can
explain the same days, and the guard's search takes the first in the order it is handed. A two-day LL on Tue 21 – Wed 22
moved back one day would have read "Wed 22 Jul LL moved to Mon 20 Jul" — the very kind of wrong line R2 is. So the bell
tries the nearest shift first (`nearestFirst`); the posting guard keeps its exact order, and its six cases and the
brute-force proof pass unchanged (`engine/carried.test.ts`).

**Guards, green before and after:** the bids' run and the approved leaves' join agree on remarks and documents
(`reqwords.test.ts`, D1346 / D953 — the merge of the two tests stays a filed tidiness item); an Undo with the drag window
open writes nothing as it closes and leaves Redo; a refusal-only Redo lands as before; D4112's three Duration-line cases
in both windows. Every "must pass" file the plan names passed in Astra's runs (single files); the host's build, whole unit
suite and the original's checks: §The gate counts.

**Left for his look (both scenario designers raised it):** when the same final days could come from different moves —
two separate one-day leaves side by side with only one moved, or one day of a longer leave moved away — the bell
describes the nearest shift; he still holds the days it names. Shown to him with both wordings; the walk RECORDs it.
**The re-walk's added rows** (a fresh Fable and Astra, blind; combined by a fresh Opus — 30 rows):
`docs/superpowers/briefs/2026-12-16-lw-round15-fixround2-rewalk-additions.md`, walked with the first fix round's list.
**Still to do:** the fix's four blind reads (all four seats — a refusal line and a fault that came back, D4128), the
re-walk, the records, his look.

## The second fix round's four blind reads (D4128) — R1 to R4's fixes (chat 453, 16–17 Dec 26)

**The seats (all four — a fault that came back and a refusal line):** two separate GPT-6.3 Astra sessions (Astra 1 the
saved record; Astra 2 every route, button to record, and every refusal), a fresh Fable (safety, lost work, the design)
and a fresh Opus (who may act, his rulings, weakened tests — the security read). Fix only: `23b8e29a7b..9c4798e6bc`,
`raptor-port/src`, 11 files. Each read a blinded export of the branch head (`119b9aeed7`; every handoff block, this
sheet, the walk and re-walk lists, the held review, the item's progress paragraph and [SIGNOUT-JOIN-UNPROVEN] withheld),
the same brief, then the host's list of past misses after its open read. Each quoted the brief's first and last lines.
The host re-ran every claimed failing test on the new code AND on a copy of the code before this fix round
(`23b8e29a7b`): "regression" = passes before, fails now; "older" = fails on both. Briefs, reports and logs:
`D:/raptor-work/453/` (D3373).

| Fault | Astra 1 | Astra 2 | Fable | Opus |
|---|---|---|---|---|
| R1 — the drag window's untouched words | still broken (A1-1) | still broken (A2-a) | fixed but broke something else (F1) | fixed |
| R2 — a Move's bell lines | fixed but broke something else (A1-3) | fixed but broke something else (A2-b) | fixed | fixed but broke something else (O1) |
| R3 — "could not be saved" | fixed | fixed | fixed; a neighbour widened (M1) | fixed |
| R4 — Redo across New Year | fixed | fixed | fixed | fixed |

**What they proved, each reproduced by the host:**
- **R1's own case is closed by every route Astra 2 traced** (15 presses and exits with the opening words untouched:
  all fail on the old code, all pass now). But:
  - **A1-1 (high — R1 back a third time):** a partial LL, then Refuse inside the same window, then OL untouched → both
    OL bids carry the opening "Trip"; Undo, Redo, reload keep it (`fillWords`: the one-entry stretch exception, frozen at
    opening, outlives that entry being refused). Fails on both codes.
  - **F1 (medium — regression):** the window saves typed "Dentist" (Refuse or a partial leave press) and stays; he
    types the opening "Trip" back and closes → "Trip" is dropped (D1339, D1341). Passes before, fails now.
  - **A1-2 / A2-a (high — older):** after a partial fill, typed words, a new file and an unticked till never reach the
    surviving bids when the window closes by CSE, OD, ⋯ Attach, ⋯ Other or Grant OIL (`fileDuty`, `giveOil` skip
    `keepWords`) (D1339, D1341, D3249, D953).
  - **A2-c (high — older, from the past-misses list):** the same three are lost when a new drag starts on the Event row
    or a Required row (`Matrix.tsx onEventSelect` / `onReqSelect` skip the old window's flush).
- **R2's overlapping and gapped moves now read right**, but the bell still guesses the move from days alone:
  - **O1, A1-3, A2-b (high — regression; each passes before):** separate leaves on the 19th and the 20th–21st, only
    the 19th moved +3 → "Sun 19 – Tue 21 moved to Mon 20 – Wed 22"; 20–21 approved, only Monday moved to Wed 22 → "Mon
    20 – Tue 21 moved to Tue 21 – Wed 22"; separate 20 and 22, only the 20th moved to the 24th → two lines, one about
    the untouched 22nd. The leave saved is right every time; the member is told the wrong thing (D1142). All three
    readers: carry the Move's real records and distance to the bell.
  - **A1-4 (medium — older):** two separate adjacent leaves moved together one day — the bell is right, Changes
    records only "20 moved to 22", losing Tuesday at both ends (`changelines.ts warInputLines`, D263).
- **M1 (low — regression, Fable, from the past-misses list):** the "could not be saved" sentence now outlives a later
  successful save of the same box (Duration no longer clears it). No ordinary door was found that refuses then accepts.
- **Nothing found on who may act:** the posting guard's answers are identical (Opus, over 90,000 cases; Fable over
  100,000; `_carriedDays` keeps its order); no test weakened; nothing web-only met. R4 rests on D4006's Redo reading —
  the agent's, still to be named to him.

**Disposition:** R1 came back again and R2's design cannot tell moves apart from days, so under D4128 the patching
stopped: a fresh Fable rethinks both families (with A1-2, A2-c, A1-4 and M1 beside them) and writes the plan; Astra builds
it red first; the readers' tests move to lasting homes. Brief: `D:/raptor-work/453/redesign-brief.md`. The tidiness
notes (filed, not fixed — D489): `decisionTells`' pairing check is dense and knows the key's shape twice; `prefill`'s
name and the comments above `keepWords`, `fileDuty`, `requestLanding` and `_carriedDays` are stale; `BidPicker.tsx`
cites D2031 beside D2030 for the same line.

## The fourth fix round's and the join's four blind reads (D4128): what each found (chat 500, 20 Dec 26)

**The seats (all four: refusals, a guard, and faults that came back):** two separate GPT-6.3 Astra sessions (Astra 1 the saved record; Astra 2 every
route and every refusal), a fresh Fable (safety, lost work, the design) and a fresh Opus (who may act, his rulings, weakened tests: the security read),
all at high thinking, each blind, on its own copy of `8bb369604b` (the app's code is the same at `cc2d8199e8`), fix rounds `c527339a29..3ca25fe61b`
and the join with `049576c396`. Each gave its open read first, then read the host's list of past misses. GitHub's full run was green throughout on
`cc2d8199e8` before they started. The host ran the 271 affected unit files once for the two Astras (280 matched, 6,574 passed, 0 failed), as their
sandbox cannot take the PC's heavy turn. Every row below was reproduced by the host: the reader's failing test run on the branch. Briefs, reports,
logs, and the list as it grew: `D:/raptor-work/500/` (`findings.md`, `reads/`, `t/`).

**Verdicts:** both Astras HOLD; Opus: no access fault, no test weakened without a ruling; Fable: the core right, "forget the first press" and "kept by the
close" wrong in shape.

| # | Fault | Found by | Rulings |
|---|---|---|---|
| 1 | In a week whose saved copy cannot be read, the Inputs save refuses an approved leave's words and the drag window takes it as saved: ✕ closes and loses them, Move starts, Give FO and Refuse save half with a false "Nothing was saved" (filed before as [LW-DRAG-WINDOW-LEFTOVERS] (7), read only) | Astra 1, Astra 2, Opus | D4276, D4273, D4240, D4241, D4271 |
| 2 | Auto-approve over days already bid, none approved: the words save all the same, with an Undo step | Astra 1, Astra 2 | D4240 |
| 3 | The same Post in or Post out pressed again, nothing changed: the words save | Astra 1, Astra 2 | D4240 |
| 4 | A posting gone through, then its words refused twice: the words can no longer be seen or copied | Astra 1, Astra 2 | D4276 |
| 5 | ✕ or Escape with two other boxes filled and the words refused never closes (the roll-call's find 1) | chat 499, Astra 2, Fable | D4276 |
| 6 | A member's remark and till over his refused bid on closed days go at ✕ with nothing saved, asked or said (older than fix round 4, by two readers' comparison) | Opus, Astra 2, Fable | D3349, D3613 |
| 7 | Changes leaves out the remark, till and document lines of an approved leave that an approval extends | Astra 1 only | D263, D4240 |
| 8 | A till date turned back on is lost when the approval joins a neighbour whose date is hidden | Astra 1 only | D953, D4240 |
| 9 | Escape on the Tracker's question, over the bell's list, over a drag window: the window closes and saves; the question stays | Astra 2 only | D4258 |
| 10 | Escape with the squadron list open over a drag window: both close and the words save | Astra 2 only | D4258 |
| 11 | A file picked, the press refused, the drag replaced: the file stays stored with nothing pointing to it ([DOC-ONE-BUTTON]'s) | Astra 1 only | D3249, D3250 |
| 12 | Copying the refused words: a click in the Remarks box cancels the first ✕, so it takes a third | Fable only | D4276 |

Rows 1 to 12 all fail on this branch before the join too (`3ca25fe61b`): **the join brought in none of them.** Whether rows 1 to 5 and 7 to 10 are older
than fix round 4 was not settled: the tests do not load on `c527339a29`.

**His to decide, not faults:** ✕ and Escape pressed in turn never close (the note names the right press each time); a refused Logout after his other forms have
closed; Delete beside a leave filed on Inputs. **Second passes:** nothing new from Astra 1, Astra 2 or Opus; the day's list's shared "could not be saved" line
is still open on purpose (D4243).

**Why no patch:** "a refused press saves nothing" and "no typed words are lost" have come back for the third round, so under D4128 a fresh Fable (extra
thinking) rethinks the design before Astra fixes rows 1 to 10 and 12.

## Before the build — the faults found during it (for the record)

- **Astra's HIGH (the blind Astra read of 1a–1c and fix B1, chat 413):** a group leave moved onto a day where two men
  hold refused bids, one man taken out in the same save, erased the removed man's bid. Reproduced red by chat 417
  (`src/leavewar/m4group.test.ts`); its cause found by a fresh Fable helper — the absence rules ran in an inner save
  that saw the new date with the old people (`D:/raptor-work/417/fable/cause-report.md`); wider than the refused bids:
  a pending bid of the man leaving wrongly replaced, a lawful save wrongly refused. Fix B2 by Astra.
- **The fresh Fable safety read of the rule and the closed-day permission (chat 417, the rule's high-risk Fable read;
  `D:/raptor-work/417/fable/safety-report.md`):** no hole in the member's closed-day allowance; the two seats and the
  gate agree. One finding, proven in a throwaway copy: an Undo or Redo that puts leave back leaves a bid refused since
  standing under it (Ranger files and deletes LL on Inputs, the admin places and refuses an LL bid there, Ranger's
  Undo). That is D4093's "way 2", planned as task 1h's cases (e)–(h) — its exact case goes into 1h's tests. Not
  checked by it, for the scenarios: a refusal in another squadron's war on a day of this war's leave; a posted-out man
  with no squadron on the day.
- **The narrow fresh Opus read of fix B2 and 1d (chat 417, `D:/raptor-work/417/reads/opus-B2.md`):** no high or medium;
  the depth count proven restored after every throw, refusal and tried save. Two LOW, each proven, neither reachable by
  any door today — to file in `OUTSTANDING.md` with the round's records: L1 one command changing a man's leave AND
  filing a medical over its new hours is now refused in both orders (only one order passed before); L2 an absence
  refusal of a `commitInput` nested inside a door's own save (`saveBatchX`, `reqdoor`) reads amber, not D1669's grey
  "Blocked:". Weak test spots: the tried-save test never sees the decision made inside the trial (to Astra, order C);
  the OIL-award guard cannot fail (kept as a guard). Its bonus: a two-segment medical save over a three-day LL, refused
  before, now saves and cuts the leave both days.
- **The fresh Opus read of 1e + 1f (chat 420, `D:/raptor-work/420/reads/opus-C.md`):** no fault in 1e (bell and
  "Changes"); four in 1f, each proven by the reader: F1 (medium) a course, overseas duty, Other or Attach filed from a
  refused bid's window lost its picked file (the entry pointed at nothing); F2 (medium) a file picked on a refused bid
  lost when the bid stopped being refused under the window; F3 (low) words typed on a refused morning lost when he bid
  the free afternoon; F4 (low) a Delete over a range kept a picked file nothing points to. Unproven then, proven real
  since: a leave whose approving squadron changes with its hours unchanged gave "Changes" a wrong "bid taken away" line.
  Three test gaps in 1e named. **A fresh Fable helper found the cause** (`D:/raptor-work/420/fable/cause-report.md`): one
  root cause — "is this box held apart for a refused bid?" answered in five places from two readings — and two more
  faults: F2-M (the same loss through the leave tap) and F5 (medium; sign-out with the window open lost what it held,
  nothing asked). Every road out of the window tabled. **Fix C1 by Astra** (`fb1c0f2cd3`): the host ran the 17 new
  fault tests on the old code (a copy at `9267eb6830`) — all 17 failed — and they pass on the fix. Kept as built, the
  host's choice: a file picked into a NEW bid's box on a refused bid's day is stored at the pick, as on any other day
  (D3250's "a close keeps no file" is [DOC-ONE-BUTTON]'s, not built). The cause report's reading, kept: words typed in
  the refused bid's box, then Pick a range and a leave → the new bids are clean and those words go with the refused bid
  (the screen had shown him an empty box).
- **The fresh Astra review of the "Changes" line's words (his D4127, chat 420):** kept "refused bid replaced by new
  leave"; "bids" where one leave replaces two separate half-day refused bids (`65b01b7c86`). Its note, kept as the app
  works: a new pending bid has never had a "Changes" line of its own — only decisions, moves and deletions do — so a
  bid placed over a refused one shows the replacement line alone.
- **The fresh Opus read of 1g + 1h + step 3 (chat 420, `D:/raptor-work/420/reads/opus-D.md`):** no high; 1g cannot let an
  approval through. One medium, proven: an approval by another admin since the step gave a nameless "Leave was filed…"
  line where D148 wants who did what. Three low: his own later refusal treated as someone else's, the Redo passed over
  for good; two kinds of apostrophe in one line; a guard test that could not fail. A note for step 4: OIL Earn armed
  swallows a note's "only this step" Undo. **Fix D1 by Astra** (the commit after `fb1c0f2cd3`): the approving admin
  named ("Saber approved the bid on Tue 10 Feb after your action — it can’t be undone now."), his own later change
  refused for now and never passed over, a named conflict preferred to a nameless one, the curly apostrophe, the guard
  made real; the host ran its tests on the old code — they fail — and they pass on the fix.
- **The fresh Astra review of steps 4's and 5's words (his D4127, chat 434, `D:/raptor-work/434/astra/report-words.md`):**
  every line kept — Approvals' note ("Approved Ranger's LL · Thu 12 Feb", the half, "Approved 3 bids", "Approved 2 of 3
  bids"), the empty card ("Nothing pending in JAN - DEC 26."), and the builder's lines of the bid window's note not in
  the drawing ("Placing AM leave replaces…", "N days of Ranger's refused LL (…)", "Their remarks and Documents won't
  carry over.", "Refused bid’s Document / Documents", "his" in the combined line); no objection to any approved word;
  no file changed; `refusednote.test.tsx` 29 passed, `m4list.test.tsx` 88 passed. One read of this round's wording
  (D3470): this one.

## Chat 564: the change history's eight faults, the last thirteen walks and the seven reads (23 to 24 Dec 26)

The night of 23 Dec, high risk, all on high thinking. Design: a fresh Fable and a fresh Opus apart, one base (D4485). Build: a fresh Opus. Notes and reports: `D:/raptor-work/564/`.

### The orders walked

Opus 5.6 walkers, thinking high, each in its own world. W19 on his PC, the twelve others in Claude's cloud. W19 to W24 walked `7b1d8cd8b5` (before the change-history build), the others `8c89805701` (with it).

| Walk | What | Result | Pictures |
|---|---|---|---|
| W19 | a member's drag, 9 | 8 PASS, 1 order wrong | about 4,900 |
| W20 | the windows' answers and Undo, 15 | 10 PASS, 5 judged, none new | 1,456 |
| W21 | words, bells, Changes, 12 | all judged, one fault of this work: "Keep editing" after a file | 1,344 |
| W22 | refusals and moves, 6 | 3 PASS, 3 judged | 1,439 |
| W23 | Approvals and phones, 14 | 12 PASS, 2 judged | 1,117 |
| W24 | landing and going to a day, 11 | 10 PASS, 1 judged | 1,270 |
| W25 | six rows left over | 5 PASS, 1 judged | 1,574 |
| W26 | H1 to H8 and the everyday round of the change history, 10 | 9 PASS, CH-4 judged | 662 |
| W27 | the re-walks, Escape, a failed posting, "Keep editing", 12 | 8 PASS, 4 judged | 764 |
| W7 | Changes lines and decisions, 11 | 8 PASS, 3 judged | 1,014 |
| W16 | shared leave and refusals, 8 | 4 PASS, 4 judged | 1,356 |
| W6 | a leave of two men, two of one day, hours, 6 | 3 PASS, 3 judged | 1,797 |
| W8 | people of two squadrons, the notice rules, the rules that stop one half, 8 | 5 PASS, 3 judged | 1,022 |

### What the walks found, and each disposition

Judged by a fresh Opus against the rulings, the backlog and the code (`walks/sorted.md`, `sorted-more.md`, `sorted-w19.md`, `sorted2.md`, `sorted3.md`), its tests run by the host where a cure followed. Brought by this branch:

| Find | Walks | Disposition |
|---|---|---|
| "Keep editing" jumps the page after a file | W21, W27 | cured twice; below |
| Two refused leaves of one morning: the first one's remark and file lost, "deleted" said | W6 H-05, W16 | HIS QUESTION 4; holds the going live |
| Undo of those two wrongly refused, "Leave was added" | W6 H-05 | built in `7eae21bcfc`; its read found that three in turn still stick: open |
| An older line of 142's headed by the man who stayed, leading nowhere | W8 and W16 H-13 | built in `2e8437dfd2` |
| 142 not told that a 149 man was taken out of its meeting | W26 CH-4 | his question 5 |

Every other find is older than the branch, by the code compared with `main`, or as he ruled, or the order was wrong: [R15-LAST-WALKS-FINDS] and the sorted files name each.

- Filed from W19 to W24: [R15-LAST-WALKS-FINDS]; additions to [LW-SLIMBAR-HIDES-MOVE], [LW-DRAG-WINDOW-LEFTOVERS], [LW-REFUSAL-NOTE-PLACE], [LW-UNDO-LANDING-GAPS].
- "Keep editing" after a file: cured once in `0b290812d5` (the hidden file box was remembered); W27 found the page still jumps 243px in the one-day window on a computer, so the first cure failed and a fresh Fable took the cause (D4340). Cause: the shade behind the window was counted as a thing pinned over the page. Built in `400c7fe084` with a browser test that scrolls the page first; tried by Fable in a real browser on the walked code (420 stays 420). The new build itself has not been walked.

### The seven blind reads (D4341, the multi-squadron redesign)

Fable in the two Astra seats (its allowance is out until 27 Dec, D3464: nothing owed), Fable on safety and the design, Opus on security, three fresh Opus beside. All seven reported; the host ran each failing test.

| Find | Seats | Weight | Disposition |
|---|---|---|---|
| An older line of a squadron the man has left is headed by, and opens, what the input became, when his move was saved, taken back or put off after the line was written | A, C, D, E | High; no man can be moved on screen today | built in `793555eb5b` and `0bb3280aa5`, designed by a fresh Fable; read again by four, below |
| His own leave turned into something else, or an appointment into leave, across his move: nobody or the wrong squadron told | C, E, G | Medium | the same build |
| An input handed over and moved in one save: a line with no name | F, G | Medium | the same build |
| A leave's old hours printed on the meeting it became | E | Low | the same build |
| "Edit input", the bell's line and the OIL card leave the window behind; the keys lost at the Board, the menu, Traffic | B, F, G | Low | the same build |
| His own window strikes 1 of 3 days of a leave deleted across his move | C | Low, older | filed |
| `describeFor` asks today's roster at Undo time | D, Fable's design | no press reaches it | filed |
| A refused delete answers "done" | C, E | no press reaches it | filed |
| His own appointment on his next squadron's days; the filer's bell; the Undo of a bid's new kind | A, B, C, E, G | questions | put to him, 24 Dec |

No reader found a weakened test or a way to write into another squadron beyond the permission.

### The read of the fixes by four (`7eae21bcfc`, 24 Dec 26)

Fable in the two Astra seats and on safety, Opus on security. Every find run red by the host; all go into one more design (D4340), none cured yet.

| Find | Seat | Weight |
|---|---|---|
| Three leaves of one morning refused in turn: the second Undo refused | D | Medium |
| Undo or Redo refused though the man only re-worded a leave that stood all along | C | Medium |
| A line standing in on some of its days opens nothing on those days | A | Medium, new in this build; needs a man between squadrons |
| A line marked as standing in follows the input for good, its new title too | A, D | Medium, older; the same |
| A hand-over's remark told on a day the new man never had | D | Low, older |
| "Keep editing" leaves Remarks out of sight where the window's own list was scrolled | C | Low, older |
| Leave written by no command of the session (another tab) no longer refuses the Undo | B | web-only (D4182) |

The permission holds against every forged line tried. No test loosened; the standing check asks less in three named places (rules 1, 4 and 9), read by two seats, nothing let through that a ruling forbids.

### Tests that now expect something else (D4303)

`history-rule.test.ts`: a planted fault that rule 4 alone reported is now reported by rules 4 and 13: stricter (D4432). No older test of the second build had its expected answer turned over.

### What was NOT walked, and why

- This night's second build (the readers' fixes): nobody has pressed it yet: "Keep editing" on a computer, a window asked for again by every door, the keys after the Board, the menu, Traffic and the week calendar, Undo and Redo of two refusals. Its tests, and a try of the page jump on the older code, are all there is.
- On a real iPhone: opening a kept file, the font, the keyboard, W24's drags by a real finger: the test phone cannot keep files or drag.
- Fit, wrapping and exact looks in every cloud walk: only his PC judges them.
- Refuse, and some of W19's later cases, on a phone (G1-21, G1-22 b, G1-25 b to e, G1-26 to G1-28, G1-30): walked on a computer only.
- G2-06 (b) and G2-05 at 125% zoom; G1-53 (b), "Add to the …" (the world was made wrongly); G2-21 with several men on a phone; the Inputs list on a phone (G1-32, G1-33 h).
- "Your access is suspended" seen once by a good admin at a first start (W23): not met again.
- Two people signed in at once: not before the shared database.

The pictures kept in the project are chosen at the job's close, after the last walk; until then all are in `D:/raptor-work/564/walks/`.

Walk: this sheet · about 19,700 pictures · 13 walks, thinking high · the second build NOT walked · MISSING: question 4 open, the rest cured, ruled or filed

### The gate counts

- Full run on `8c89805701` (the first build): 21 jobs green, two red. One strict-type test in the Leave War, cured in `991dcf9e54`; the group "raptor 3/6" ran into its 20 minute limit just as its 3,457 tests had passed, the evening's new files having no times in `src/testing/unit-times.ts`, now given.
- The second build, sent to GitHub in groups by its builder, all green: history 483 tests, Undo 387, on its last code; windows and keys 1,044, guard doors 470, Undo and person window 498, before the three additions. Type check and code check clean at `edb9dfd1e0`.
- The full run on the pushed tip is read on the pull request.
- 17 breaks in the first build and 25 in the second, each put in and taken out: all caught but one, the jump to a date (`ui/WeekCal.tsx`), where no press was found that shows the fault.

## Chats 596 and 599: Undo and Redo by the squadron on screen, two redesigns, and why it stopped (25 to 26 Dec 26)

High risk, all on high thinking, the second redesign on extra. Opus 5.6 hosts, builds and walks; Astra out of allowance until 27 Dec, a fresh Opus in its seats (reads owed). Notes and reports: `D:/raptor-work/596/` and `D:/raptor-work/599/`.

**STOPPED on 26 Dec 26 at 04:03 (D4551, his own order for the night): the same kind of Undo fault is there after the second redesign. Not ready for "merge live". He chooses between three ways (`raptor-port/docs/superpowers/briefs/2026-12-26-undo-across-squadrons-ways.md`); nothing in Undo is patched meanwhile.**

### What was built
- Undo and Redo reach only the squadron on screen, inputs, sign-ins and access too (D2593, D4248, D4249, D4252). Plan: `raptor-port/docs/superpowers/plans/2026-12-25-undo-by-squadron-plan.md`.
- A third quick tap on "Refuse" places no leave; "Open your 24 Jul" to a man about his own day.
- The small Undo cures of before were judged by a reader who had not built them: one stays, those only another person's change can reach came out whole (`raptor-port/docs/superpowers/briefs/2026-12-25-undo-cures-taken-out.diff`, D4568).

### The walks (Claude's cloud, fresh Opus walkers)

| Walk | Commit | What | Result | Pictures |
|---|---|---|---|---|
| a | `f57e721577` | the squadron on screen, first walker, 9 | 9 PASS | 2,118 |
| b | `f57e721577` | the awkward orders, second walker, 10 | 9 PASS, 1 find: "+ New squadron" could never be undone once its Tracker was used | 1,131 |
| c | `f57e721577` | the grey arrow's tap, the pad, 8 | 7 PASS, 1 the order's own mistake (D4360) | 1,249 |
| d, e | `3a49a9ce12` | what the first cure changed, 7 | 7 PASS | 1,071 |
| f | `7dc9d1f472` | what the one rule changed, 3 | 3 PASS | 474 |
| g | `7dc9d1f472` | its awkward orders and free play, 4 | 3 PASS; 1 could not be done as ordered (another squadron's Users page offers no sign-in name), three nearest chains PASS; 1 find: a Redo lost to another man's sign-in change | 1,616 |
| h | `9c65ceb563` | the second redesign, first walker, 4 (desktop; one on a phone too) | 4 as designed; two parts marked FAIL by the walker were the order's own wrong expectations | 1,031 |
| i | `9c65ceb563` | its awkward orders and free play, second walker, 4 (two on a phone too) | 3 PASS; 1 FAIL, older and the same on the live app: an archive after a changed right stops Undo for good ([UNDO-LIST-MOVES-ON]). Small, new: a note offers "Press Redo again for" a press that is then refused | 1,105 |

### The blind reads (four fresh readers each time)

| Read | Of | What it found | What became of it |
|---|---|---|---|
| 1 (`596/read14/`) | `f57e721577` | the rule itself right, no data lost, no permission hole; a refusal across squadrons that did not say where to go; 151's Tracker | cured, `3a49a9ce12` |
| 2 (`596/read15/`) | `3a49a9ce12` | the cure's list too coarse: circles between two squadrons, a Redo that hid others; **151 could go in silence with a saved chart** | redesigned by Fable (D4340), then one rule over it, `f0b02ec174` |
| 3 (`596/read16/`) | `7dc9d1f472` | the chart safe in every order run; over 1,100 random runs, no wrong saved record, no circle, no permission hole; the same kind of refusal again: a Redo behind one passed over is lost, a wrong squadron named, a rule only the save gate knew | a fresh Opus on extra thinking redesigned it (D4551), `596/redesign2.md` |
| 4, by seven (`599/read17/A.md` to `G.md`) | the second redesign, `9c65ceb563` | the same kind of fault again. **New, everyday, one squadron:** Monday's note typed twice, Undo, Monday published, Redo, then Undo is refused at every press and Unpublish does not free it. **New, four presses:** Hunter's (142's admin) Plan of 149 ended on 142, given again on 149, Undo on 142 names no squadron and the next press takes an older change. Many changes elsewhere: no squadron named. A refused press may hold the page about 3 seconds. No wrong record saved, no permission or disclosure fault | the worst two reproduced by the host as failing tests; STOPPED (D4551) |

Seat A's four alarms of read 3 ("151 went with work on it") were run down by the host: every chart step had been taken back, and what stayed were the lines the app ships with (`tracker/data/layouts.js`).

### Tests that now expect something else (D4503)
- `msq-s2-u6-d3101.test.tsx`, four starting points: they expected no sign-in stored after an Undo; now the others stay stored as the app read them, because an Undo puts back his own change alone (D148). What each test claims about Hunter is unchanged.
- The files in the plan's table "What it turns" (`2026-12-25-undo-by-squadron-plan.md`): an Undo of a 142 step pressed with 149 on screen used to go; now it waits on 142 (D2593, D4248, D4249).
- `msq-fix4-undo-plan-master.test.ts` keeps its words as they were.

### What was NOT walked, and why
- On a real iPhone: the grey arrow's note, the font.
- Two people signed in at once; a man moved between squadrons: not possible on screen yet (D4568).
- Schedule and Leave War steps mixed at random with access changes: by tests of each, not together at random.
- The way he chooses for Undo: not built, so not walked. All of Undo and Redo is walked again after it.
- The second ring on one place (`ui/interactions.ts`, below): by a test only.

### The gate counts
- GitHub's full run on `3a49a9ce12` green; on `7dc9d1f472` three reds, cured in `aa515df3de`; on that green at the second attempt (two tests that have nothing to do with Undo: one crossed midnight, one is a timing test of the In-time notes: [UNIT-TESTS-UNSTEADY-596]).
- On `9c65ceb563` and after, every red was read: a checker's list, the strict-type and list-helper rules, all cured. On `2fd0a17c6c` one red, `histjump.test.tsx` "a man SWAPPED for another": real and tiny, not Undo. Two lines of "To go out" that lead to one place, tapped within 1.6 seconds: the first ring's timer took the second ring off. Failing test first, then cured (chat 599).
- The random walks of the redesign: two leftovers, both named in its design; nothing unexpected.

The pictures kept in the project are chosen once his way is built and walked; until then all are in `D:/raptor-work/596/walks/` and `599/walks/`.

Walk: this sheet · about 9,700 pictures · 9 walks, thinking high · STOPPED, not ready · MISSING: the way he chooses for Undo, its read and its walk
