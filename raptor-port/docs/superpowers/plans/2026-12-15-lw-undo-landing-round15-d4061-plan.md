# Round 15 plan, D4061 — revised

Read-only; no file changed, no test run. Paths are under `raptor-port/src/` unless said. "The plan" is `docs/superpowers/plans/2026-12-14-lw-undo-landing-round15-d4036-plan-revised.md`.

**Four things the host should know first**
- **A member's filing would be refused whole.** The commit gate (`state/perms.ts` `onlyTakesPending`, ~1251, called ~5413) lets a member's command take only a *pending* request on a day closed for him. A member filing leave on the Inputs page for a closed or past day (allowed, D1166 / D1211) over his own refused bid would be refused. Step 1 must widen the gate — a permissions change, so it needs a security read (D1411).
- **A wrong bell line would go out.** `state/store.ts` `decisionTells` (~3245–3275) would tell the man "bid deleted" (`biddel`) when an admin's bid or move clears his refused bid, and "approved" in place of D1422's "LL added and approved" under Auto-approve. Reading (5) says no new line.
- **A put-back to refused could lose every war on reload.** If the old-refusal block in `sync.ts` `decideApprovedWhy` (~713) is simply lifted, a new refusal can land beside an older one on the same half. `engine/warrecs.ts` `listProblem` then fails on load and `readRecs` throws away every war. The new rule must also keep "a newer refusal replaces the older".
- **Three doors are not in this checkout.** The day window's cards (pencil, "＋ Add"), the amber second-tap lines (D2985, D2994, D3037) and a member's approved leave going back to pending (D2898) live on the `claude/lw-day-window-*` branches. I state what they need; nothing can be tested here.

## 1. Every door a request lands by

No door clears a refused bid today. Leave lives in two kinds of record, so no single function sees every door. I choose **one pure helper, called at the two funnels**:

- **Helper**, in `engine/warrecs.ts`: `settleRefused(before, list)`.
  - For each request in `list` that is newly live (id absent from `before`, or was refused, or its code changed): cut the clashing part of every refused request in `list`.
  - For each newly refused request: drop older refusals on its halves (today's rule, moved from `decideRequest`).
  - The cut edits **in place** — same id, same `ord`, same list position. `replaceClashingBids` drops and re-adds at the end, which re-mints places (the hazard `decideRequest`'s comment at ~4566 names). `replaceClashingBids` should share the split.
- **Seat A — `state/store.ts` `putList` (~3417):** every write of a day's request list.
- **Seat B — `inputgate.ts` `apply` (~395):** every Input write. A new `clearRefusedUnder(claims)` for **leave** inputs only (`isLeave`, never a medical), run **whether or not `inDoor()`**, lenient as `replaceClashingBids` is. It writes no `NoticeRec`, calls no `noteReplacedBid`, adds nothing to `gateCuts`, and (recommended) raises no passing note.

Why not at each door: about ten callers, and the day-window branch adds more. Why not one commit-time pass: Inputs-page commands never pass the war's `gesture`, the shared commit path is the app's riskiest, and each door's own after-check would read the state before the cut. Undo and Redo pass neither seat (`applyLwRecord` ~1589 uses `withList` directly), so a restore never re-cuts.

| Door | File, function | Clears today | Needs |
|---|---|---|---|
| One-day bid window | `ui/BidPicker.tsx` ~722 → `setCell` (~3603) → `putList` | No | Seat A |
| Drag window | `ui/SelectSheet.tsx` ~317 → `setCells` → `writeMany` → `setCell` | No | Seat A |
| Pick a range | `BidPicker` ~734 → `setCellRange` → `writeMany` | No | Seat A. A refused bid never skips a day (reading 7); D3038's skip stays for leave |
| Half widened to a whole day, or re-typed | `setCell` (`replaced` = the live halves) | No | Seat A |
| Auto-approve | `placeApproved` (~4019): `writeMany`, then `DOOR.approve` | No | Seat A at the bid; Seat B again at the approval, harmless |
| Move of a bid | `moveRecords` (~6386), landing `put` → `putList` | No | Seat A. A refused bid an admin moves lands pending and clears at its landing too |
| Move of approved leave | `sync.ts` `doorMoveApproved` (~1077), `inDoor` | No — the landing check lets leave land on a refused bid | Seat B (this is why it must not be gated by `inDoor`) |
| Approve of a waiting bid | `doorApprove` (~727) | n/a | Nothing: cleared when the bid landed |
| Leave filed or changed on Inputs | Raptor inputs door → `apply` → `replaceBids` (skips refused, ~327) | No | Seat B, plus the gate widening |
| Approved leave put back to pending | `doorDecideApproved` (~1005) → `lwEditLists` → `putList`; refused today by `decideApprovedWhy` ~713 | Blocked | Seat A; drop refused requests from `blocking` |
| Refusal reconsidered | `decideRequest` (~4542) | n/a | Seat A, no effect in practice |
| Day-window cards; member's approved leave back to pending | Not in this checkout | — | They call `setCell` / the door, so the seats cover them. Their plan must note a refused bid is never "an entry replaced" |
| Course, overseas duty, Other, Attach | `fileStraight` → `doorFile` | No | Nothing: not leave |
| Medical | inputs door | No | Nothing (reading 3) |
| Undo / Redo of each | `applyLwRecord`, the inputs restore | Exact images | Nothing; tests only |

## 2. The cut

- **Part by part, per day.**
  - Refused `LL` under a new `*LL` becomes refused `LL*`: the same record — id, remarks, documents, who placed and refused it, `ord` all kept.
  - Refused `*LL` under a new `LL*`: both stay.
  - Refused whole or half fully covered: the record goes.
  - A leave with set hours claims its typed hours (`winsOf`), as rule 3 does.
- **Several days:** requests are one record a day, so only clashing days and halves go. A refused Mon–Wed run with a new Tuesday AM becomes three runs (`reqRunKey` holds the code), so its window no longer offers "All 3 days".
- **Undo / Redo:** the cut is inside the same `lw.cell` change (Seat A) or the same Inputs command (Seat B) — one step. Undo restores the before-image, remark and document ids included; I found no code that deletes a dropped request's documents. Redo takes it again.
- **Records written:**
  - the `lw.cell` change for `<war>:<person>:<date>`;
  - row `rec:<war>:<recId>` of the refused bid — deleted, or put with its half code;
  - the new request's row, or for Inputs / approval the `inputs` row.
  - No new field. `docs/data-schema.md` and `data-model.md` get the rule sentence.
- **Bell:** his "refused" line is a stored notice and stays. No new line: fix `decisionTells` so a refused request that goes outside `lw.decide` is no news and never consumes `gained`.
- **Change history:** `state/changelines.ts` `warLines` would say "deleted" for an admin (or "kind changed" if another code came) and nothing for the member; `crossLines` would say "bid taken away — an input covers it" with the `deleted` mark that draws a struck line in his person window. D4061 says the history records it, so a line of its own is needed — new words (§6).

## 3. What D4061 closes, changes, could break

**Closes or changes**
- **Fault 1 and the approve-door step:** no going-forward path leaves a refused bid beside a waiting one. I checked move (`moveRecordsProblem` answers occupied), reconsider (blocked) and Undo (same `lw.cell` record). Step 1 is replaced. I keep one narrow backstop in `approveWhy` for stored data: a *refused* bid sharing its half with a live one is not approved, in `decideWhy`'s existing words "… holds another bid at that time — decide it first".
- **Astra's old-refusal finding (`sync.ts` ~713):** closed by dropping refused requests from `blocking` plus Seat A. Not a backlog item any more.
- **Comments:** `warrecs.ts` header line 24 gains the D4061 clause; `decideRequest`'s comment and `inputgate.ts` rule 3 corrected.
- **Bug-list item 21:** now a backstop only; keep one test on hand-seeded records.
- **Round 14 fault 6 / earlier fault 6:** nothing to build, as before.

**Could break — each needs a test**
1. The closed-day gate.
2. The bell lines.
3. Put-back to refused over an older refusal. Add a standing check: after every door, `listProblem` is null.
4. **Undo across records** — Hex deletes a refused bid; Ranger files leave on the Inputs page on those hours; Hex presses Undo. The refused bid returns under the leave, since `restoreBlocker` checks only live bids. Harmless (Approve greyed by D1544), so my call is to leave it and pin it with a test.
5. **Undo with a bid placed since** — Hex deletes refused A, Ranger bids B, Hex presses Undo. It must be refused naming who (D148) and B must stay. I took the same-record conflict check on trust.
6. **Medical (reading 3):** refused whole day, medical AM, then a PM bid → the refused bid is cut to AM under the medical, Approve still greyed. `requestMovable`'s "beneath an absence" guard stays for this.
7. **Refused at the door (reading 6):** a closed day, another squadron's day (`setCell` returns false), leave over a medical — nothing cleared. But Auto-approve on a Delete posting's days leaves the bid *pending*, so the refused bid is cleared; told to him in §6.
8. **Two people:** an admin's group leave on Inputs cuts only each named man's own refused bid.
9. **Another squadron's day (A7):** `putList` allows only removals there, so the lenient Inputs seat removes a whole refused bid but leaves a half cut undone. Harmless; noted.
10. **Mixed day in a range:** the leave day is skipped (D3038) and its refused bid untouched.
11. **Approvals:** refused bids are never listed or counted, so counts hold. `state/undo-wire.ts` `requestLanding` (~152) now carries the restored refused id; the page must outline only ids that wait.
12. **Grid:** the grey struck box goes or becomes a half box. Walk every combination at both sizes (D1725).
13. **Undo across periods:** a bid moved over New Year onto a refused day is one command in two wars; the test restores both.

## 4. D4062 folded in

- **Q5 A (step 2):** already the plan's design. Delete the grey "Already approved by …" line and its tests; fix D1467's sentence in `docs/ui-contracts.md`.
- **Q7 (1) (step 2):** `setArmed(null)` whenever the page goes behind the grid, changed or not. Test first: arm, tap a line's dates, Back with nothing changed → "Approve all 3". Keep `m4page` "A4 Approve all…".
- **Q8 A (step 4):** today's `monthOnPage` reads decided rows, which go. Replace with a small set of months that had a chip and emptied while the page was up, cleared on any press of a dates chip (the lit one too), Pick dates, a period or squadron change, and leaving. Tests first:
  - rewrite e2e "D1444 on a phone deciding a month's only request keeps its chip…" — the line leaves, the next line moves up exactly one line's height, August stays dimmed, two chip rows stay, All clears it;
  - rewrite e2e "D1444 (B) … goes with its last", which leans on a greyed "No longer there" line.
- **Q9 A (step 2):** on leaving for the grid, note each waiting request's id, date and code. On Back, any waiting request not identical to the note → filter All, outline them, first into view. A look-only trip keeps filter and place. Tests: move Feb → Mar; re-type on the grid (a new id); approve then put back; a look-only trip.
- **Q10 A (step 4):** "Nothing pending in JAN - DEC 26." with the name from `ui/warname.ts`, shown when the period's list is empty and another period has requests. Line ~497's "Nothing waiting for a decision." stays for none anywhere.
- **Q1–Q4:** look only, as the D4062 row gives them. The note's words follow outcomes: "Approved 3 bids", "Approved 2 of 3 bids".

## 5. The plan, whole, test first

**Step 0** — as the plan, minus "his answers" (given). Add the §6 answers before step 1.

**Step 1 — D4061. Changes saved data and the permissions gate.** Two blind readers and a security read. D4026 (later, for this job) names Opus as builder; the general risk rule would give saved data and permissions to Fable — host's call to name.
- **1a.** `settleRefused` in `warrecs.ts`. Tests in a new `engine/warrecs-settle.test.ts`: his five-case table; set hours; remainder keeps id, `ord`, words, stamps; newer refusal replaces older; unrelated writes change nothing.
- **1b.** Seat A in `putList`; `decideRequest`'s `older` branch folds into the helper. Tests in `m4decide.test.ts`, one per door of §1, each with Undo and Redo, plus `listProblem` null after every door.
- **1c.** Seat B in `inputgate.ts`. Tests in `inputgate.test.ts`: leave filed and changed on Inputs; a medical clears nothing; course and overseas duty clear nothing; approved leave moved onto a refused day; no notice record or bell note; group leave.
- **1d.** `perms.ts`: on a closed day a member's command may take or halve his own refused request only where the same command leaves leave of his on that date. Update `docs/data-model.md` §11. Tests in `m4sec.test.ts`: the filing passes; a hand-made command removing a refused bid with no leave is refused; the stamps rule still holds.
- **1e.** `decisionTells` and the history line. Tests in `m4bell.test.ts` (no `biddel`; Auto-approve still says "added and approved"; Approve of a refused bid still says "approved") and `changelines-lw.test.ts`.
- **1f.** `decideApprovedWhy` stops blocking on refused; the `approveWhy` backstop. Test: Astra's example — refuse LL, place OL, approve, send OL back to pending and to refused.
- **Rewrite, red first:**
  - `inputgate.test.ts` "a refused bid is history and is never replaced";
  - `m4page.test.tsx` "Auto-approve over a refusal leaves that history untouched" and "old refusals restored under a whole bid…";
  - `movestandard.test.ts` FR3 (both) and FR3 (S32), keeping a "refused bid stays" case under a medical;
  - `ui/movestandard.test.tsx` "a live morning beside a refused one…";
  - `ui/msq-guard-discard-warswitch.test.tsx` "Undo and Redo ring the OL alone…".
- **Must keep working:** `ui/offertakeable.test.tsx` (D1544), `opendates-store.test.ts`, `multi-sqn-fixread17.test.ts` R1, `deletednorow` and `deleteposting-restore`, `demoworld-stored.test.ts`, `rows.test.ts`.

**Step 2** — the plan's, plus Q7's re-arm, Q9's note, and "an Undo restoring a refused bid outlines nothing".
**Step 3** — unchanged.
**Step 4** — the plan's, plus Q8's set and Q10's line.
**Step 5** — the plan's. Drop the backlog item "old-refusal block in the windows". Add D1444 / D1464's narrowing by D4062 Q8. Walk adds D4061's five cases by three doors (bid window, Auto-approve, Inputs page), each with Undo, at both sizes.

**Changed from the plan:** Step 1 replaced; the old-refusal backlog item closed by build; §4's "arming stands" gains the unconditional re-arm. All else stands.

## 6. What he must still see or be told

Before step 1 is built:
1. **Reading (2), every door** — changes what is saved. Recommend yes. Worked case: Saber drags Ranger's approved LL from Mon onto Tue, where Ranger has a refused OL; the refused OL goes and one Undo brings both back.
2. **Reading (3), a medical clears nothing.** Recommend yes.
3. **Reading (4), one tap though the refused bid has a remark or document.** Recommend yes; Undo restores them.
4. **Reading (7), each day alone.** Recommend yes. Show him a refused Mon–Wed entry becoming Mon, Tue PM, Wed.
5. **Reading (6) edge.** Saber places leave for a man on a Delete posting's days; the approval is refused but the bid stays pending, so the refused bid is cleared. Recommend: as it falls.
6. **New words — the change history's line** for the clearing, and whether his person window shows a struck line for it. Recommend a plain line and no struck line. A reading of his words goes to him first (D2611); Opus drafts, a fresh Fable adjusts (D2441).
7. **No passing note when an Inputs filing clears a refused bid** (the agent's reading of (5)). Recommend none.
8. **Q8's reading:** the dimmed chip also stays when its month empties by a withdrawal, a delete or an Undo, and clears on Back from the grid. Recommend yes.

Readings (1), (5), (8) and (9) need no question: the build follows them and nothing he sees differs from what he was told.

**Read:** the brief; the plan whole; D4061, D4062, D4036, D4013, D1444, D1464, D1467, D1420, D1544, D3037, D3044, D2957, D3038 full rows; `inputgate.ts` and `engine/warrecs.ts` whole; `store.ts` 3160–3800, 3996–4170, 4380–4620, 6205–6470; `sync.ts` 515–1195; `perms.ts` 1150–1345; `changelines.ts` 236–330; `undo-wire.ts` 128–172; `ApprovalsPage.tsx` 436–456 and searches; the e2e D1444 tests; the tests quoted above.
**Skipped or on trust:** the two blind reads, searched for "refus" only; the backlog item, searched only; D2985, D2987, D2994, D1541, D1545 from the Leave War page's lines, not their rows; the day-window branches; `state/notices.ts` beyond `noticeLive`; the Undo conflict check (D148); `dayview.ts` `barsWrite` (from comments that a refused bid bars nothing); the rest of `ApprovalsPage.tsx` and `approvals.ts`.
**Ran:** searches and file reads only. No test, no build.

Walk: not run — a read-only plan. Rulings: none made here. Files changed: none.

---

## Host's notes (chat 403, 15 Dec 26) — checked against the files, not a reader's report

- Checked and true: `state/perms.ts` `onlyTakesPending` (line 1251, called at 5413 for a member's command on a closed day); `engine/warrecs.ts` `listProblem` refuses two refused requests on one half, and a refusal there makes `readRecs` answer null and every war be dropped on load (its own comment says so); `state/store.ts` `decisionTells` sends `biddel` for a refused bid removed outside `lw.decide` (lines 3258-3275).
- Corrected: "three doors are not in this checkout … live on the `claude/lw-day-window-*` branches" — the day window (cards, pencil, "＋ Add", the amber second-tap lines of D2985 / D2994 / D3037, a member's approved leave back to pending of D2898) is **not built on any branch**; `claude/lw-day-window-198` (merged here) holds its design and questions only. By D3027 it is built after the multi-squadron batch is live. Its build must follow D4061 then; this round covers the doors that exist.
- The builder: his D4026 (this job's one-off, later and more specific than the general risk rule) names Opus as the builder of round 15, D2233 and D3941 set aside for this job. Step 1 changes saved data and a permissions gate: it keeps two blind readers and a security read (D1411).
