# The full-row audit — the numbers that may join the scheduler page's "Built, held by tests" line (5 Dec 26)

**Corrected after the last read of the notes (5 Dec 26, both readers; `…-notes2-read-astra.md`, `…-notes2-read-opus.md`) — where this audit and these lines differ, these lines stand:** D478 does NOT join — its sentence on "the same on every page" is held for changes waiting on a published day, not for a day not yet published beyond Edit Schedule; line 542 stays on the page. D525 does NOT join — a time typed inside the DS wording asks again, an open reading put to the owner, and no test fixes it (the note "pinned (the probe)" below is wrong: the probe was temporary); line 540 stays. D516 does NOT join — its sentence on standby lines that fly is held for an SC line only; line 543 stays. Joining: D513, D517, D527.

Each full row read sentence by sentence from `.claude/decisions-full/scheduler.md` (the shell's grep). Claim ids are the
register's (`register-work.md`, the working copy of `raptor-port/docs/held-by-tests.md`). "Limit of approval" = a
sentence that only says what the ruling did not approve or authorise, or what was left to the design, or the scope of a
build at the time ("kept as it was"). A number with any NOT HELD sentence must not join.

## D478 — joins

| # | Sentence | Mark |
|---|---|---|
| 1 | **Insights counts each day's latest published version — the original, or the latest amendment (AL1, AL2 …) — and the working copy only for a day not yet published; changes waiting on a published day are not counted until they go out.** | held by 542.1, 542.2, 542.3, 542.6–542.13 |
| 2 | **— NARROWED 3 Oct 26 BY D530: a Blue/Red mission-role answer is not a change waiting on the day — it counts at once, published days included, with no amendment; a change to Mission or Remarks wording still waits.** | held by 542.5, 541.1–541.4, 541.5a, 541.5b, 541.6a, 541.6b |
| 3 | One rule, day by day, the same on every page — so D477's question of "which page" falls away: the agent's reading, told to him, is that this holds on Edit Schedule and the Scheduler Board too (…), and on the pages with no schedule on them. | held by 542.4a, 542.4b |
| 4 | Every figure of the window follows it (sorties, formations, hours, issues by day and by type), | held by 542.6 (week sorties), 542.7 (week formations), 542.8 (a man's sorties), 542.11 (by day), 542.12 (hours), 542.10 (by type), 542.13 (week issues); who is not flying, the register's addition: 542.9 |
| 5 | and a hidden warning is not counted (D472) — by the hides that version went out with. | held by 542.10, 542.11, 542.13 (a hide waiting moves no issue count; once it goes out, each is one fewer) |
| 6 | It sets aside two of D477's readings: "Edit Schedule and the board count the working copy" and "a day View-only Sched shows as its working draft is counted as that". | history or pointer |
| 7 | NOT BUILT YET — `[INSIGHTS-WHICH-COPY]`, its own small job after `[WARN-HIDE-KEPT]` merges. | history or pointer |

## D513 — joins

| # | Sentence | Mark |
|---|---|---|
| 1 | **Insights initially shows the first twelve flying people, with a show all option for the rest.** | held by 530.1–530.5, 530.8 |
| 2 | Preserve the existing total-descending/callsign ordering. | held by 530.6, 530.7 |
| 3 | The owner's choice allows the whole list to be seen without making the initial window longer; | history or pointer (the reason) |
| 4 | the exact Show all/Show less visual and control behaviour belongs to the design. | limit of approval |
| 5 | No new date range, sort or work-hours collapse is authorized. | limit of approval |

## D516 — joins

| # | Sentence | Mark |
|---|---|---|
| 1 | **SC, AVALON and BB standby duties do not count as flying load.** | held by 543.1, 543.2, 543.3 |
| 2 | **SC main counts towards work hours.** | held by 543.5 |
| 3 | This clarifies the existing Insights eligibility while planning the mission mix. | history or pointer |
| 4 | A duty is not a blue sortie merely because its wording lacks Red/DS. | held by 543.6, 543.7, 543.8 (new, the rescue round) |
| 5 | Preserve the difference between sortie counts and report-to-debrief work hours; | held by 543.1 with 543.5 (an SC MAIN standing by: no sortie, his hours count) |
| 6 | this does not decide other duties' hours, change earned leave, or approve a Blue/Red control. | limit of approval |
| 7 | His concern about adding controls is a design constraint, not approval of an extra saved category. | limit of approval |
| 8 | **— NARROWED 19 Oct 26 BY D1042: a standby line that actually flies counts as flying load, once built ([STANDBY-FLIES]).** | held by 543.4, 543.4b, 543.4c, 543.4d (D1042 is another line's subject for its OIL and warnings) |

Note: what a flying standby line adds to the split bar (a third, grey part) is not in D516's row; it is line 528's open question (D523: "No third category is approved").

## D517 — joins

| # | Sentence | Mark |
|---|---|---|
| 1 | **Blue/red mission role applies to the whole formation; its aircraft are not on different sides.** | held by 531.2, 531.3 |
| 2 | A cue in an aircraft's Remarks may trigger the question, | held by 531.1 |
| 3 | but the answer categorizes the formation's eligible aircraft and their cockpit crew. | held by 531.2, 531.3, 531.4 |
| 4 | No per-aircraft role choice is needed. | limit of approval |
| 5 | This does not change sortie eligibility or SC/AVALON/BB exclusions. | held by 531.4, 543.1–543.3 |

## D525 — joins

| # | Sentence | Mark |
|---|---|---|
| 1 | **Remember the chosen formation role until its mission or relevant DS/red support wording changes;** | held by 540.1, 540.2, 540.3, 540.4, 540.5, 540.7 |
| 2 | **crew and timing changes do not ask again.** | held by 540.6, 540.7 |
| 3 | Keeps D520's question out of routine edits. | history or pointer (the reason) |
| 4 | Relevant context changes invalidate the answer without guessing the replacement; | held by 540.3 (unanswered again, no longer Red), 540.4 |
| 5 | D526 saves the edited wording while the new role is unresolved. | another ruling's subject (D526) — held by 539.1 |
| 6 | Case/space normalization and stable identity are implementation details, | limit of approval |
| 7 | not permission to infer the role from support direction. | held by 533.10, 533.11 |
| 8 | When tracking is off, no question appears. | held by 533.12 |

Note (Noted under line 540): a time typed inside the DS clause (`DS FOR VL REJOIN 1430` → `…1440`) counts as a change of the relevant wording and asks again; D525's record reads either way on it — told to the owner 5 Dec 26. Not a NOT HELD sentence: the app's behaviour is pinned (the probe), the question is which reading he means.

## D526 — MUST NOT JOIN

| # | Sentence | Mark |
|---|---|---|
| 1 | **Save completed remarks even if the blue/red question is unanswered;** | held by 539.1 |
| 2 | **keep ordinary total bars until the role is chosen.** | held by 539.2, 539.3 |
| 3 | **— NARROWED 3 Oct 26 BY D530: a Blue/Red answer on an issued day no longer waits for its amendment; it counts at once and leaves the sign-offs alone. Wording edits on an issued day still wait.** | held by 541.1–541.4, 541.5a–541.6b |
| 4 | Replaces the unselected unsaved-or-revert alternatives. | history or pointer |
| 5 | Save the wording normally on leaving its editor. | held by 539.1 |
| 6 | If relevant context changed, invalidate a stale role with that edit; no guessed Blue and no retained stale colour. | held by 540.3, 540.4 |
| 7 | A later answer is a separate saved action/Undo step. | held by 539.4 (Undo; its second assertion, the wording kept, not proved by a break of its own), 541.7 (saved) |
| 8 | Unresolved roles are legitimate saved data for all forward writers; | **NOT HELD** in part — held for a Remarks save (539.1) and the one creation route (539.5); the other routes that write a formation (a wave template, a plan switch, loading an issued version, an Undo or Redo, another person's change) leave formations unanswered only in set-up assertions of 538.5's cases, never proved by a break |
| 9 | do not require a role before creation commits | held by 539.5 |
| 10 | or add a publication block. | held by 539.6 |
| 11 | Issued-day working edits/answers still wait for their amendment under D478; | wording edits: held by 541.5a, 541.5b, 541.6a, 541.6b; answers: replaced by D530's narrowing (sentence 3) — history |
| 12 | this does not backfill issued snapshots. | limit of approval |

## D527 — joins

| # | Sentence | Mark |
|---|---|---|
| 1 | **Offer change mission role temporarily while editing relevant remarks so a chosen blue/red answer can be corrected without rewriting the wording.** | held by 535.1, 535.2, 535.3, 535.4, 535.5, 535.8, 535.9 |
| 2 | Applies to D518's conditional role for another Mission with DS/RED support wording. | held by 535.9, 535.7 |
| 3 | Named DS/RED/RED AIR Missions remain automatic red and get no role override. | held by 535.6 (the three new engine cases, a valid stored Blue answer), 535.7 (no button or question on the screen; RED and RED AIR's button assertions not proved by a break of their own) |
| 4 | No permanent line indicator or always-visible role field is introduced (D519). | line indicator: another ruling's subject (D519, stated on the page's own line "No red mark is added to the schedule's lines…", which stays); always-visible role field: held by 535.8, 534.11 (the control is temporary) |
| 5 | The same formation-wide question | held by 531.2 |
| 6 | and existing schedule-edit permission apply. | held by 535.10 (a member's answer refused, proved with the permission taken away in all three places; the correction's assertions not proved by a break of their own — the same gate) |

## Result

- Join: D478, D513, D516, D517, D525, D527.
- Must not join: D526 — sentence 8, "Unresolved roles are legitimate saved data for all forward writers", is NOT HELD beyond the Remarks save and the day-template creation route.
