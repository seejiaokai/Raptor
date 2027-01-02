# The published record's look-back fixes — the evidence sheet (chat 626, 28 Dec 26)

[ASTRA-LOOK-BACK-FAULTS], branch `claude/lookback-published`. The plan: `../superpowers/plans/2026-12-28-lookback-published-rest-plan.md`.
Written as the check goes; a blank cell is a place nobody has looked at yet.

## 1. The tier: FULL
| Question | Answer |
|---|---|
| Money, earned leave | No: nothing here reads or writes OIL. The names' hold gains a value (`bl`) beside the OIL ones and leaves them alone |
| The published record | **Yes:** what reads pending on an issued day, and when the four names fall |
| Saved data | **Yes:** history lines carry new places (`mark:`, `order:`), a signature carries `bl` |
| A shared drawer | **Yes:** the bubble, the gold dots, both tabs of the changes window |
| A new gesture or mode | No: every button and drag was there; each now leaves a line |
| A new surface | No |
| Roles | No: who may press what is unchanged; no line of `perms.ts` is touched |
| The warning list | No: `faceRuleValsCompared` is read by the checks (`validate.ts`, `weekctx.ts`) only to know if a setting shows |

## 2. The rulings, each checked on the running build
| Ruling | What must be seen | Seen |
|---|---|---|
| D98 | Stores ticked and unticked back to what went out: nothing pending | PASS: W1-11 at both sizes, W2-5, W2-9 to W2-11, RET-1; an order or a time put back too (W1-7, 4-4). Beside it, all older and filed: a person put back on a shared item (3-9, and w5-a's own path: line 5), an overseas duty put back (W2-7: line 6) |
| D103 | Anything waiting takes the four names down; put back, they return | PASS: W1-7, W1-11, W1-12, 4-11, 3-11 (1) |
| D186, D4205 | A changed brief setting waits only where the day printed a suggested brief, once a day, naming the flights | PASS: W1-12 at both sizes; one line, Monday only, naming VL BFM and RU BFM |
| D99, D119, D4585 | "To go out" names whoever made the change that stands | FAIL on the first walk in four cases: W2-8, 4-20, 4-23 (mended, and right on the second walk) and W2-7 (older, line 6). On the second: one rare case, line 29. Every other case right |
| D4135 | "red box off → on", "information only no → yes", "‹list› · order changed" | PASS: W1-3, W1-5, W1-6, W1-7. In "To go out" the same mark reads "SODB → SODB · flagged" or "not flagged → flagged" (line 16) |
| D4078 | A section's sort "‹list› · Auto sorted"; Sort all one line for the day | PASS: W1-7, W1-8 |
| D4572 | A mark stands under its row's own name and a press goes to the row, as a cancel does | PASS for the heading and the press: W1-4, W2-1, W2-12. Not with OIL Earn on (§12, 11), seen again in W1-6 |
| D4203 | An Inputs calendar note's order alone writes nothing | PASS: W1-9 |
| D4204 | The new lines stand under "Affects schedule" | PASS: W1-3, W1-10; a member opens on "Everything" (W2-12) |

## 3. The roll-call
Shows it = the line, name or count is right there. Usable = the press works there. Painted = what else stands on the same spot.

| Place | Shows it | Usable | Painted there |
|---|---|---|---|
| "N pending" on the day heading, Edit Schedule | yes: u, 4-10, W2-12 | yes: opens "To go out"; ✕ and Escape close it, a press outside leaves it open | the first change adds a line to the heading and what is below moves 24 px ([SCHED-PRESS-ODDITIES]) |
| "N pending", the Scheduler Board | yes: every case of W2, 4-3, 4-18 | yes: W2-12 | the window it opens lies over the right-hand buttons of the top rows; it can be dragged away |
| "N pending", View-only Sched's working copy | yes, a member's too: `W2-12-member-09-working-draft-DECIDES` | yes: opens "To go out", nothing to edit | the line "Viewing Working draft" |
| The four sign-off names, Edit Schedule and the Board | yes, the two pages alike: W1-12 and its walker's own path 1 | yes: W1-7, W1-11, W1-12, 4-11 | nothing named. After an Undo of a publish they come back empty: known, [PUBLISH-UNDO-EMPTIES-SIGNS] |
| "To go out": who and when, a mark | yes: W2-1, 3-3 | NOT READ here: its presses were read in "All changes" (W2-1, W2-12) | nothing named |
| "To go out": who and when, a new order | yes: W1-7, W2-2, W2-3, 4-5. Wrong on a plan picked after a copy (4-23), mended; right in A5, its pick after a copy (A3) waits for Question 15 | NO: the line is not a button; two unaided tasks pressed it (u, 3 and 4) | nothing named |
| "To go out": who, a person's own part gone | yes: W2-6, 3-5, W2-9. Wrong on what is left of a leave cut by sick leave (W2-8), mended; right on the second walk (B2), a posting out that cuts a meeting too (A6, B3) | NOT READ here: w2-a pressed lines of this list in two paths of its own only | nothing named |
| "To go out": a store by its name | yes: "Stores · 2 TKS", W1-11, W2-5, 3-5 | NOT READ: no report says this line was pressed | nothing named |
| "All changes", by Item | yes: W1-1 to W1-10 | yes: W1-3, W1-4 | nothing named |
| "All changes", by Who | yes: 4-5, W1-11, W2-12 | NOT READ: ordered in W1-4, its report does not say | nothing named |
| "All changes" on View-only Sched, a member | yes: W2-12, both sizes | yes: a press goes to the working draft and says so; an order line does not press | nothing named |
| The bubble, the Board | yes: W1-3, W1-4 | yes | nothing named |
| The bubble, Edit Schedule's week | yes: W1-3, every kind of row. On Plan A it also tells a change made only on Plan B (W1-10; §12, 49) | yes | it stands over the line above its row |
| The gold dot, each marked box and day note | yes, but MISSING on an emptied box with a waiting change on the Board (W1-3): older, line 9. None on an input's own programme row: its Personal Inputs line has it (W1-5) | yes | the emptied box's own mark lies over it (line 9) |
| The phone's "Tap a gold dot" hint | yes, gone with the last dot (W1-2). It also stands where no dot is in sight (W1-1): older, line 13 | not a button | nothing named |
| Red box: flying line, duty, sim, Common Programme, Ground row | yes, all five: W1-3, pictures `W1-3-D-bubble-week-…` | yes, on and off | nothing named |
| Information only: Common Programme, Ground row | yes: W1-3, W1-6, W2-1 | yes | nothing named |
| Red box and information only on an input's own row (one line, not two) | yes, one line a press: W1-5 | yes | nothing named |
| Order by drag: jet, flying line, wave, duty row, sim, Common Programme, Ground, day note | yes: W1-4 (jet, line, wave), W1-7 (duty, sims, Common, Ground), W1-9 (day note) | yes; going down, the blue line shows one place too high: older, line 4 | nothing named |
| Order by a section's Auto sort, and by Sort all | yes: W1-7, W1-8, both sizes | yes | nothing named |
| A day note: deleted, dragged, Undo, a day template, another plan | yes: W1-9, W1-10; another plan's change is told without its plan's name (§12, 49) | yes; a deleted note's lines do not press (W1-2) | nothing named |

## 4. The size of the walk
Planned by Astra on his word, "astra can plan the walk" (D4690, 28 Dec 26): its brief `D:/raptor-work/628/walk-plan-brief.md`, thinking level high.
The order on this job, on his word as read in D4691: the code reads, their fixes, then the walk.
No new route is owed to `find-your-way.md`: every button, drag and window here was there before; only what they leave behind changes.

**Added 2 Jan 27, chat 729: the walk as it was sized and run.** The lines above stand for the day they were written; the size grew with D4882 to D4885 and D4964.
1. **The type of change:** G, D, A, C and H (saved history and publication; the same facts drawn in several places; shared calculations; real drags; each role's own face), E for the "Auto sort?" sign.
2. **What only a walk could find:** the wrong person named after the people change hands, a hidden or wrong row, a missing ring, a control out of reach, a plan that differs once reopened.
3. **What the ledger says:** the wider pending release took 86 and 61 minutes for two walkers; joined cases of several hands need more time each. Where: `../superpowers/briefs/2026-12-31-lookback-published-walk-ground.md` §C.
4. **The walk chosen:** FULL, high risk, after the reads (D4692). Ten fresh walkers in Claude's cloud on five orders, each order shared by two in worlds of their own; an eleventh for the four unaided tasks. 84 cases, the ten-minute hunt and N-3 counted; 985 minutes expected, side by side.
5. **After:** the row in `../walk-ledger.md`. Expected 985 walker-minutes; the run logs add up to about 482, all over in 82.
**No new route:** two went into `../find-your-way.md` with the build. None was added for the walk, and none for D5000, which puts nothing new on screen. The report's line: `Guide: two routes added, "Auto sort" on the Ground Programme and the "Left out" box after a load; none for the order on another plan, which has nothing new to press.`

## 5. Orders walked
**The build walked:** `5a9d9d06d5`, 2 Jan 27, 02:22 to 03:44, in Claude's cloud; eleven fresh walkers, Opus 5.6, thinking high, blind to each other, all accepted by the host. Orders: `../superpowers/briefs/2027-01-02-lookback-walk-w1.md` to `w5.md` and `-u.md`.
Reports: `D:/raptor-work/729/walks/reports/`. D = a desktop, 1536 by 864; P = a phone, 402 by 874. "Line n" is that line of [LOOKBACK-WALK-FINDS] in `OUTSTANDING.md`.

**84 cases: 68 PASS, 15 FAIL, the hunt done.** Of the 15: five mended, seven older and filed by a test or the code of both builds, one filed (line 18), one a look left to tell him, one a wrong order.
**NOT SIGNED OFF** on this build: the first walker, who alone signs off, said so for W1-3 (w1-a) and RING-1 (w1-b). What failed was mended or filed, and the later walks below passed on all they walked again; the last two walkers, on the build that goes live but for tests and notes, met no fault of this job.

| Case | What | Walker | Size | Verdict on `5a9d9d06d5` | Deciding picture | What became of it |
|---|---|---|---|---|---|---|
| W1-1 | An ordinary scheduler's round | w1-a | D, P | PASS | `W1-1-P-51-inputs-DECIDES` | Beside it, the phone's hint with no dot in sight: older, line 13 |
| W1-2 | One dot, then none | w1-a | P | PASS | `W1-2-P-21-reopened-DECIDES` | — |
| W1-3 | Every mark and its own history | w1-a | D, P | **FAIL** both: no gold dot on an emptied box | `W1-3-D-dots-SC-marked`, `W1-3-P-13-no-dot-DECIDES` | Older, filed: line 9 |
| W1-4 | Two identical flights, one jet | w1-a | D, P | PASS | `W1-4-D-18-wave-back-out-DECIDES` | — |
| W1-5 | A meeting changes programmes | w1-a | D, P | PASS | `W1-5-D-18-one-item-DECIDES` | Beside it, a note naming the wrong programme (line 10) and "→ Unavail" cut (line 11): older |
| W1-6 | A Saturday and its unanswered question | w1-a | D, P | PASS | `W1-6-D-28-no-DECIDES-b` | — |
| W1-7 | Each grip and each section sort | w1-a | D, P | PASS | `W1-7-D-04-restored-DECIDES` | — |
| W1-8 | Everything sorted at once | w1-a | D, P | PASS | `W1-8-D-07-out-DECIDES` | — |
| W1-9 | The two kinds of notes | w1-a | D, P | PASS | `W1-9-D-04-out-DECIDES` | Beside it, a person dropped on another note's person: as D689, his to decide, line 14 |
| 4-17 | Dates: Friday becomes the first day | w1-b | D | PASS | `4-17-table-step1-DECIDES` | — |
| 4-3 | Filed into a gap somebody else opened | w1-b | D | PASS | `4-3-7-sorted-DECIDES` | — |
| SIGN-1 | "Auto sort?" comes, goes and outlives the publishing | w1-b | D (the caret on P too) | PASS | `SIGN-1-1-up-DECIDES` | — |
| SIGN-2 | An early meeting still last on the phone | w1-b | P | PASS | `SIGN-2-7-AL1-DECIDES` | — |
| SIGN-3 | Equal times and missing starts | w1-b | D | PASS | `SIGN-3-9-sorted-DECIDES` | — |
| RING-1 | First acceptance, and another | w1-b | D, P | **FAIL** D, "No jump": the page below slides 62 px. P: PASS | `jump-D-chrome-off110-before`, `jump-D-chrome-off110-after-at` | Filed: line 18. Nothing found shows it pressed on the live app |
| RING-2 | Common, and the arrivals that do not ring on the week | w1-b | D, P | PASS | `RING-2-D-d-1-board-DECIDES` | — |
| BOX-1 | "Left out": his drawing, and all that ends it | w1-b | D, P | PASS | `BOX-1-D-main-2-load-board-DECIDES` | — |
| W1-10 | Template and draft plans | w1-b | D, P | PASS | `W1-10-D-template-6-board-refusal-DECIDES` | Beside it, its walker's find 2, `W1-10-D-plans-3-A-bubble1`: **not sorted yet**, §12, 49 |
| W1-11 | Stores there and back | w1-b | D, P | PASS | `W1-11-D-loaded-both-off-DECIDES` | — |
| W1-12 | Which brief was actually printed | w1-b | D, P | PASS | `W1-12-D-2-after-90-DECIDES` | — |
| W2-1 | The last hand on a mark | w2-a | D, P | PASS | `w1/W2-1a-D-3-Sclear-out-DECIDES` | — |
| W2-2 | Who reversed which pair | w2-a | D, P | PASS | `w2/W2-2b-D-2-later-back-by-S-out-DECIDES` | — |
| W2-3 | In-times by three doors | w2-a | D, P | PASS | `w3/W2-3e-D-6-back-DECIDES` | — |
| W2-4 | A drag, then another edit | w2-a | D, P | PASS | `w4/W2-4a-D-8-retyped-out-DECIDES` | — |
| W2-5 | Store names and list order | w2-a | D | PASS | `w5/W2-5c-D-2-H-B-off-out-DECIDES` | — |
| W2-6 | One person's own part deleted | w2-a | D, P | PASS | `w6/W2-6a-D-5-deleted-out-DECIDES` | — |
| W2-7 | Reject, restore, delete or move | w2-a | D, P | **FAIL** both: an overseas duty rejected and put back still waits, named for whoever put it back | `own/OWN1c-D-3-H-back-out-DECIDES` | Older, filed: line 6 |
| W2-8 | Two people, sick leave and a member | w2-a | D, P | **FAIL** both: Thursday's change, Saber's, turns to Hunter, who filed sick leave for Wednesday alone | `own/OWN2d-D-2-H-attc-Thu-out-DECIDES` | Mended, `f5693235f0`; walked again, B2: right |
| 4-18 | Dates: Thursday holds it until Friday alone | w2-b | D | PASS | `4-18-here-H-123-03-state3-day4-DECIDES` | — |
| 4-15 | The issued day loaded over a drag and a rejection | w2-b | D | PASS | `4-15-11-loaded-note-and-box-DECIDES` | — |
| 4-21 | One date in two squadrons | w2-b | D | **FAIL**: no question before a template replaces a draft day | `4-21-ask-142-03-one-press-at-once-DECIDES` | **The order was wrong:** a draft day takes a template at one press (D96). All else passed |
| RET-1 | Away and back is no change; one load after another | w2-b | D | PASS | `RET-1-05-back-DECIDES` | — |
| RET-2 | An amendment withdrawn: the marks made again | w2-b | D; P, the first row to the withdrawal | PASS | `RET-2-r1-05-withdrawn-board-DECIDES` | — |
| W2-9 | A posting's removal against one by hand | w2-b | D | PASS | `W2-9-autorun-02-ran-out-DECIDES` | — |
| W2-10 | Plans, and an issued version loaded back | w2-b | D; P in part | PASS | `W2-10-load-07-load-note-DECIDES` | — |
| W2-11 | Publish, take back, publish again | w2-b | D; P in part | PASS | `W2-11-14-AL1-withdrawn-out-DECIDES` | — |
| W2-12 | A member, switches and the last press | w2-b | D, P | D PASS, P **FAIL**: on a phone on its side the list of changes is 16 px high | `W2-12-turn-webkit-01-board-sideways-DECIDES` | Older, filed: line 12 |
| 3-1 | Inputs taken away and put back | w3-a | D, P | PASS | `3-1-12-04-H-on-B-list-DECIDES` | — |
| 3-2 | The same on a day never published | w3-a | D | PASS | `3-2-04-3-on-B-ground` | — |
| 3-3 | An input changed while a plan is parked | w3-a | D | PASS | `3-3a-12-4-S-on-B-list-DECIDES` | — |
| 3-4 | A plan's own changes, and AL1 from the other | w3-a | D | PASS | `3-4-17-7-H-on-A-list-DECIDES` | — |
| 3-5 | Two hands on one thing | w3-a | D | PASS | `3-5-1-09-4-H-accepts-on-B-list-DECIDES` | — |
| 3-6 | An older version loaded, then a plan picked | w3-a | D | PASS | `3-6a-05-box-after-the-load-DECIDES` | — |
| 3-7 | The Saturday: OIL | w3-a | D | **FAIL**: "What this day earns" goes once the crowd behind ALL AVAIL moves too | `3-7a-15-4-S-rejects-the-meeting-list-DECIDES` | Older, filed: line 3 |
| 3-8 | Postings | w3-a | D | PASS | `3-8-1-13-2-H-moved-it-to-today-16-Jul-list-DECIDES` | — |
| 3-9 | Lines alike | w3-a | D | **FAIL**: an ALL AVAIL taken off and put back leaves "order changed" | `3-9-avail-again-10-2-H-put-one-back-list-DECIDES` | Older, filed: line 5 |
| 3-10 | A clash on the issued day; a two-day meeting | w3-a | D | PASS | `3-10-1-12-at-the-end` | A meeting clashing with itself: known, [MIDNIGHT-CLASHES] 1 |
| Hunt | Does it ever name the wrong person? | w3-a | D | DONE | `hunt6-05-h6-S-puts-Cinder-in-the-jet-list-DECIDES` | No wrong name; one more road to 3-7's fault |
| 4-20 | Dates: the first date did not change | w3-b | D | **FAIL**: dates put back, both days say "earlier" for whoever did it | `t420-Hh-d2--4-20-H-here-d-cut-ext-Wed` | Mended, `e85818423b`, `b1eb9cc5ef`, `2965fbbb1f`; walked again, A1, A2, B4: right, but for A2's one line, older |
| 4-1 | A line comes back after another crossed its place | w3-b | D | PASS | `t41-a--4-1a-3-H-accepts-DECIDES` | — |
| 4-2 | The cross and Reject agree | w3-b | D | PASS | `t42--4-2-7-sort-DECIDES` | — |
| 4-22 | Saber puts it back on B, Hunter only picks A | w3-b | D | PASS | `t422-a--4-22a-5-H-picks-A-DECIDES-head` | — |
| 4-23 | A load while REVIEW is away | w3-b | D | **FAIL**: a plan picked after a copy gives the picker's time, and his name | `p7-hcopies--p7-hcopies-3-H-picks-B-DECIDES-head` | Mended, `28341fc9d7`; walked again in part, A5: right; A3 waits for Question 15 |
| BOX-2 | The long "Left out" list | w3-b | P, D | **FAIL** both, "About five show": three on a phone, one on a desktop | `box-pc--BOX-2-pc-3-at-rest-DECIDES` | New with this job, built to its order; not changed, to tell him (§12, 47) |
| 3-11 | The missing middle line, two plans and three | w3-b | D | (1) and (2) PASS, (3) **FAIL**: on a plan not picked since, a new time moves REVIEW to the top | `t311-parkedout--3-11-parkedout-02-H-picks-C` | New with this job; mended, `c39d2fba32`, then redesigned (D5000); walked again as A4, PASS |
| 4-19 | Dates: next Friday out and back, its week not open | w4-a | D | **FAIL**, the ring alone: none when the week is opened inside the six seconds | `4-19-bar-away-back-ring-DECIDES`, beside `4-19-bar-here-back-ring-DECIDES` | A gap of this job; mended, `7d606e9b71`; walked again, B1: right |
| 4-4 | A time explains somebody else's drag | w4-a | D | PASS | `4-4a-06-togo-DECIDES` | — |
| 4-5 | Two people turn different pairs | w4-a | P | PASS | `4-5-03-togo-DECIDES` | — |
| 4-6 | A member's new time on two unlike plans | w4-a | D | PASS | `4-6-07-togo-DECIDES` | — |
| 4-7 | What a sort did while a meeting was off | w4-a | P, D | PASS | `4-7a-07-togo-DECIDES` | — |
| 4-8 | Back through a different door | w4-a | P, D | PASS | `4-8b-07-board-DECIDES` | Beside it, an untrue note after an Undo: older, line 8 |
| 4-9 | Out by the Calendar, back through the window | w4-a | D | PASS | `4-9a-09-togo-DECIDES` | — |
| 4-10 | Two meetings off at once | w4-b | D | PASS | `4-10b-5-DECIDES-fri-list` | — |
| 4-11 | The member's time, four signatures, a shared meeting | w4-b | P | PASS | `4-11a-7-DECIDES-head` | — |
| 4-12 | Common Programme keeps its own rule | w4-b | D | PASS | `4-12b-7-DECIDES-b` | — |
| 4-13 | A hand still in a time box | w4-b | D | PASS | `4-13b-6-DECIDES-a` | — |
| 4-14 | New typed lines, a long finger drag and the ring | w4-b | D, P | PASS | `4-14pc-8-DECIDES-b`, `4-14ring-7-DECIDES-both` | Beside it, the blue line: older, line 4 |
| 4-16 | A version without the meeting; an order-only amendment | w4-b | D | PASS | `4-16c-12-DECIDES-R-AL2` | — |
| A-1 | The transport instruction follows the right note | w5-a | D, P | PASS | `A1D-07-B-DECIDES` | Beside it, the note after Unpublish: older, line 16. In a path of its own, a person put back on a shared item: older, line 5 |
| A-2 | A spare aircraft does not change the booking | w5-a | D | PASS | `A2D-08-B-DECIDES` | — |
| O-10 | Three amendments, one pulled back in the middle | w5-a | D | PASS | `O10D-14-V-DECIDES` | — |
| A-11 | Hunter's correction between two of Saber's | w5-a | D | PASS | `A11D-09-B-DECIDES` | — |
| A-7 | Two desks of one name, a relief who comes off | w5-a | D | PASS | `A7D-08-W-DECIDES` | — |
| A-5 | A wave replaced by a saved pattern | w5-a | D | PASS | `A5D-07-W-DECIDES` | — |
| A-6 | Standby desks added, then not needed | w5-a | D | PASS | `A6D-07-W-DECIDES` | — |
| N-3 | A new callsign keeps every In-time line's colour | w5-b | D; P, the first table | PASS | `N3a-D-15-DECIDES` | — |
| N-1 | The day's notes go by their words | w5-b | D; P, three rows | PASS | `N1-D-27-DECIDES` | — |
| N-2 | Four presses that once left a mark wrong | w5-b | D | **FAIL**, row 4: a person who stayed in a shared meeting wears a mark | `N2-r4-05-DECIDES` | Older, filed: line 1 |
| O-4 | Standby crews added, then adjusted | w5-b | D | PASS | `O4-D-16-DECIDES` | — |
| A-8 | Ranger reads the reporting order and booking | w5-b | D, P | PASS | `A8-D-19-DECIDES` | — |
| A-9 | An AMT session built, the OFT undisturbed | w5-b | D | PASS | `A9-D-16-DECIDES` | — |
| A-10 | Stores, the red box and the weather cancellation | w5-b | D | **FAIL**, steps 6 and 7: a cancelled line's changed stores go grey | `OWN-cxstores-05-DECIDES` | Older, filed: line 15 |
| A-12 | The duty holder moved to tomorrow | w5-b | D | PASS | `A12-D-09-DECIDES` | — |
| O-11 | Lines and ground items out of order and back | w5-b | D | PASS | `O11-D-39-DECIDES` | Step 5 with Ryder in place of Torch |

**The four everyday tasks, without help (walker u): 4 of 4 done.**
| Task | Size | Right at the end? | First wrong turns | Picture |
|---|---|---|---|---|
| 1. REVIEW moved to 07:00: find it, say what everyone sees, publish | P | yes: 11:00 to 12:00 named as issued, AL1 out | four swipes reached only Wednesday (line 17); pressed the grey Publish AL1, nothing said why | `t1-d-01-one-pending`, `t1-j-02-publish` |
| 2. REVIEW off and back on, STORES CHECK last | D | yes, left waiting: 1, the order | looked for a remove button and for "Accept"; let go under the last line, nothing moved (line 4) | `t2-n-05-back-on`, `t2-o-05-moved-again` |
| 3. A spare plan; what waits, who did it; the order put back | P | yes: both people named, 0 at the end | thought "+ Alt Plan" would set the spare aside; pressed the order line, which does not press; could not see who moved which | `t3-c-03-all-changes`, `t3-f-02-friday-ground` |
| 4. What is the 1 pending, who did it, put it back | D | yes: Hunter; "Auto sort?" put it right | pressed the order line; ↶ is grey for another person's change | `t4-a-03-pending`, `t4-e-03-auto-sorted` |

### The second walk, 2 Jan 27, 06:02 to 06:28, on `08e4c4c91b` (bundle `index-BxQjDJZH.js`)
Two fresh Opus walkers in Claude's cloud, thinking high, 11 cases, the order `../superpowers/briefs/2027-01-02-lookback-walk-w6.md`, cleared by two checkers before it went out. Pictures 1,431 and 485, in `D:/raptor-work/729/walks/w6-a/` and `w6-b/`, each with its `report.md`. No page error in any world.

| Case | What of the first walk it walks again | Result |
|---|---|---|
| A1 | 4-20, dates changed and put back | PASS, six runs, twice; never "earlier" |
| A2 | 4-20, the first day moved | **FAIL, one line:** the line went back to Wednesday by itself. The live app does the same (pressed by the host on both): line 28 of [LOOKBACK-WALK-FINDS] |
| A5 | 4-23, a load, the picks and a copy | PASS |
| A6 | a posting out that cuts a meeting, one person | PASS, P1 to P5: named for whoever set the posting, what was cut by hand before it stays its maker's |
| A7 | the walker's own five paths | PASS |
| B1 | 4-19, the ring opened late | PASS, desktop and phone: there at 5 seconds, gone at 7 |
| B2 | W2-8, sick leave inside a leave | PASS, desktop and phone |
| B3 | a posting, two people and more | PASS, P6 to P9 |
| B4 | dates over two weeks, the till tick | PASS |
| B5 | what must not have moved | PASS, phone, and row 1 on the desktop |
| B6 | the walker's own three paths | **FAIL, one line:** two people's changes in one line, the last named alone: line 29, a rare wrong name (D4782) |

Filed besides: lines 30 to 33, the Leave War's dates under "reduce motion" first. Pressed by the host the same morning, on this build and on the design's: the two meetings that change places at a pick (Question 15).
**The third walk, 2 Jan 27, on `927dfde6e0`, his "A" to Question 15 built (D5000):** two fresh Opus in Claude's cloud, 10:03 to 10:30, side by side; the order `../superpowers/briefs/2027-01-02-lookback-walk-w7.md`; reports and pictures `D:/raptor-work/731/walks/w7-a/` (1,130) and `w7-b/` (840).

| Case | What | Walker, size | Verdict |
|---|---|---|---|
| Q1, three forms | Question 15's own case, an admin's presses | w7-a, desktop | PASS: no two lines turned at any pick, Undo, Redo or reload, nothing waiting |
| Q2 | the same, filed by a member from another week | w7-b, phone | PASS |
| A3, four forms | another plan picked after a copy | w7-a, desktop, each twice | PASS: one line, named for who moved the meeting, never for the picker |
| A4, three forms | the same after a new time (3-11 (3)) | w7-b, desktop | PASS |
| R1 to R4 | the readers' cases: a time changed and put back; a drag on one plan; under Unavailable and back; three meetings, two of one start | both, desktop | PASS |
| Paths of their own | 28 mixed presses, plans renamed and deleted, a badly filled day, eight days of chance presses, and more | both | no pick turned two lines; **one find of this job's, both walkers apart: a day template put on one plan (§12, 55)**; lines 34 to 38 filed |

A template is the one press left that makes two plans differ in the order of meetings nobody dragged: put to him as Question 16 (§12, 55).

### The fourth walk, 2 Jan 27: a day template and the order of the meetings (D5001)

Sized by the host before it started (D607):
1. **Type:** a change to what an act saves, on a path two pages share (G, D); nothing new to press. Read first (D4692), no fault in it.
2. **What only a walk finds:** the order drawn on Edit Schedule, the Scheduler Board and View-only Sched; the amber button; a finger's drag before and after; a name half typed; the lock and the names on a day signed; what a reload and another week bring back. The fitting itself is held by 2,000 random pairs and 17 tests.
3. **The ledger:** the three walks of this job found the faults of this piece only where two acts met (a template and a pick, a time and a pick), so the cases pair acts.
4. **Chosen:** high risk, saved data: two fresh Opus, apart, on his PC, 15 cases in two parts (what he sees; what is kept, and hurried hands), phone and desktop, about 30 minutes each side by side. The cases: an Astra's 12 and a fresh Opus's 13, joined. The order: `../superpowers/briefs/2027-01-02-template-order-walk-w8.md`. Lessons of §7.11 held against it: 2 and 20 (a fast press and a fast drag: a4, b3), 10 (left and come back to: a3), 12 (a window opened from both pages: b7), 25 (not only where the demo has it: b5, b6), 57 (pressed twice: b3), 63 (a yes is no proof: every order read from the page, and after a reload); the rest speak of gestures, windows and sizes this change does not touch.
5. **After it:** 15 cases, 21 minutes each, side by side, 241 pictures (`D:/raptor-work/731/w8/a/`, `b/`), no page error. No fault in the change; one older fault, filed (row 59).

**Walked** 2 Jan 27, 14:39 to 15:00, on `dist-tpl` (`0d86244d5a`; no app file changed since), by two fresh Opus. The order was cleared by a fresh Opus before they started. The host opened a1, a2, a3, a4, a7, b1, b2, b3, b5 and b6.

| Case | What | Size | Result |
|---|---|---|---|
| a1 | A plain task: his usual day on a Monday that has two meetings | P | PASS: what such a person would expect |
| a2 | His own example, on three pages; Auto sort, Undo, Redo | P | PASS: REVIEW 13:00 over LUNCH 12:00, amber; the template is one Undo |
| a3 | A template saved out of order; another week; a reload | D | PASS |
| a4 | A finger's drags before and after; one for ALL AVAIL | P | PASS |
| a5 | Lines and meetings with no time | D | PASS; lines with no time never turn the button amber |
| a6 | Equal starts, equal names | D | PASS |
| a7 | The day goes out, the other plan is picked | D | PASS: nothing waiting; a drag then waits, and goes when dragged back |
| b1 | A member files, the admin puts the template on, twice | P | PASS |
| b2 | A filing between the template and a pick | D | PASS: only the template's own lines wait (older, line 34) |
| b3 | The template twice; two taps at once | D, P | D PASS. P **FAIL, one line:** the second tap presses what lies under the menu (row 59) |
| b4 | A time typed and not left | D | PASS |
| b5 | A rejected meeting, one of two days | P | PASS |
| b6 | A whole day | D | PASS: all sections back, the seats empty; Undo gives all 44 people back |
| b7 | A day signed, out, and taken back | D | PASS |
| b8 | The other squadron | D | PASS: each squadron lists its own templates |

## 6. Cases carried by a test
| Case | Test, in `raptor-port/src` | What it proves |
|---|---|---|
| Dates of a meeting changed and put back, in every week, and a posting that cuts it | `ui/whodid-dates-back.test.tsx` | who is named on each day; the posting's cases after the redesign: `ui/whodid-posting.test.tsx` (32) |
| A member's own line let into another squadron | `ui/whodid-dates-foreign.test.tsx` | it is not refused. Nobody can reach it today |
| What is left of a leave cut by sick leave | `ui/pendpart.test.tsx` | the change stays its maker's; nothing changed, nothing waits |
| The ring on a week opened late | `ui/ground-ring-late.test.tsx` | it shows for what is left of its six seconds, never longer, not for a new time |
| A plan picked later, the input given a new time since | `ui/ground-load.test.tsx` | it stands where it came, at the new time |
| An input takes its place on every plan as it comes on (D5000) | `ui/plan-came-order.test.tsx` (6), `ui/plan-came-sheets.test.tsx`, `ui/plan-place-random.test.tsx`, `ui/ground-cure-3.test.tsx` | a pick turns round no two inputs nobody moved and shows no "1 pending" for it: new, rejected and back, put under Unavailable and back, made ALL AVAIL and back, filed from another week, by a member, for the other squadron; Undo, Redo and a reload; random days |
| The In-time lines' colours | `ui/marks-intimes.test.tsx` | each line keeps its own amendment's colour; N-3 walked the main roads |
| The marks after an Unpublish | `ui/marks-words.test.tsx`, `ui/marks-notes.test.tsx`, `ui/al-gaps.test.tsx` | A-1 to O-11 and RET-2 walked the main roads |
These read the page drawn in a test, not the app pressed by a person. Each mended road is still to be pressed: §5, the re-walk.

## 7. Pictures
13,680 in all. Of the first walk 9,094, all in `D:/raptor-work/729/walks/<walker>/`, kept until two weeks after the job is live: u 305, w1-a 627, w1-b 715, w2-a 1,124, w2-b 912, w3-a 706, w3-b 1,176, w4-a 1,054, w4-b 748, w5-a 845, w5-b 882.
Kept with the project, `kept/2027-01-02-lookback-published/`: `N2-r4-05`, `own-unpublish-fast-01`, `t2-j-04-before-drop`, `t2-j-05-dropped`. The host added `q15-*`, `w6*`, and of the fourth walk `w8-everything-day` (the day with most kinds of row, just after a template), `w8-his-example` and `w8-plan-picked`.
The host opened, of the second walk: A2's line back on Wednesday, the Leave War's January over July, and Ranger named for "taken off".

## 8. Break tests
| List, in `raptor-port/scripts/handpass/breaks/` | Breaks | Result |
|---|---|---|
| `2027-01-01-lookback-ground.json`, the 59 | 56 now; three guarded nothing that can happen | first run: 7 not caught, 12 timed out, 2 stale. Eight tests added. The 56: 53 caught, 3 (26, 27, 30) found no line to break and were aimed again. **On `08e4c4c91b`, 2 Jan, 06:05: all 56 caught**; with D5000 in, on `68c19ad7ad`: all 56 caught again (the two that turn a load into a pick aimed again at the line as it now reads) |
| `2027-01-02-intime-colours.json` | 9 | all caught |
| `2027-01-02-row-moved.json` | 37 now | **On `08e4c4c91b`, 2 Jan, 05:55: 36 caught.** Number 27 (one meeting's line tells of another's move) was not: "till" named the same person. The test now asks with "till" not shown too, and catches it (on his PC). **With D5000 in, on `68c19ad7ad`: all 37 caught,** 19 and 20 now breaking the place an input takes on the other plans |
| `2027-01-02-template-order.json` (D5001) | 8 | 7 caught at GitHub on `0d86244d5a`; number 6 (the inputs on the Common Programme dropped) was not: it got a test of its own and is caught, on his PC |
| `2027-01-01-lookback-ground.json`, with D5001 in | 55 now | on `0d86244d5a`: all caught but 33, which broke code that went with D5001, taken out |

## 9. Errors seen
**On the page:** none, in every world whose errors a walker read (two of the eleven read them at the end, or in the final runs, only).
**Of the walk, not of the app:** a saved demo day sometimes opened with records missing (u, 2 of 105 openings; w2-b; w3-b): the test kit's putting-back, found by the sorting. Day notes laid by the script lose what is typed over them (w3-a, w5-a). 44 commands were refused by guards on the walkers' machines; only 4 were read to see why.

## 10. What was not walked, and why
- **The mends made since** (five cases above) and the posting out redesigned: walked since, §5, but a plan picked after a copy or a new time (A3, A4).
- **A real iPhone,** its letters, its on-screen keyboard (w4-b, a row typed in) and a finger in Safari's engine: the test browser has none. Finger drags ran in Chrome.
- **Fit, wrapping and exact looks:** no walker judged them, by their order. They were read from pictures only, never measured. **Done since, on his PC, 2 Jan 27, 09:54 to 10:50,** a fresh Opus, PC-1 to PC-7 with "Left out" beside its drawing (`../superpowers/briefs/2027-01-02-lookback-pc-looks.md`; 459 pictures, `D:/raptor-work/731/walks/pc/`): every mark, bubble, window and box as drawn, every landing whole, the print and the CSV as expected. What failed is on the live app too (lines 39 and 40) but for one heading, mended (§12, 57). One difference from the drawing: the names in "Left out" run A to Z, where the drawing has Ace last.
- **The ring fading:** no walker judged how it looks (motion was off in w3-a).
- **On the phone, not asked or not done:** W2-2 with the hands reversed and with titles alike; Ground's Auto sort with a new 07:00 line, Hunter's Ground drag sorted by Saber, the house order of waves and the OIL tracker (w1-a); RET-2 past the withdrawal; W2-10 and W2-11 from days dragged on a desktop; W2-12's waiting presses; N-2, O-4, A-9, A-10, A-12, O-11. So the faults of N-2, A-10 and the person put back were not tried on a phone.
- **Ranger's person window** (W1-1) was not opened; walker u found none to open. **His own ring** in 4-19: a member has no Board.
- **"Switch to this plan"** (3-7): offered nowhere the walker could reach.
- **O-11 step 5 with Torch:** he is not on the list (posted out in the demo data).
- **The ground order on the printed page** (4-16): the PDF holds flying lines alone, [PRINT-FLYING-ONLY-ASK]. **A real printer:** not used.
- **W2-2 on a draft; the ⓘ beside every list; an issued day with a renamed or removed store** (w2-a). **4-18 read on the Board only** (w2-b). **The ✕ of "Left out"** in 4-16 (w4-b); it was pressed in BOX-1.
- **A CAT change put back** on a day signed but not out; **the solid underline** of a changed time after an amendment (w3-b); **A-10's stores as Ranger** (w5-b).
- **Whether a control was hard to find** is known for a few only: several scripts brought it into sight first. **That a tap outside alone saves on a phone,** and **drop-down lists pressed open,** are not shown (w2-a).
- **Undo after every row, All changes after every press, and passing cases a second time** (w4-a): only where a case asks. **Not every picture was opened** (w2-a, w5-a, w5-b).
- **Not closed in every way** (u): the day window's own Close and ✕, the folded bar's Show and ✕. Publishing in tasks 2 to 4 was not asked. u had seen the later tasks before the first.
- **Two people at once, a second device, a person moved between squadrons:** nobody can do these today.

## 11. Gates
On his PC, one file a run, 28 Dec 26: `lint:changed` no new finding; `rulecheck` OK; `intimesplit`, `intimehide`, `putback-marks`, `rowdrag`,
`storesback` (6), `briefleadblank` (8), `pendpart` (11) green.
GitHub's run of pull request 1088 on `7c58964500`: every job green but two unit parts, one test each (§12, 2 and 3); `histjump` 171 of 171 green there.
After the mends, on his PC: `vconf-readers` (2), `marklines` (12), `interact` (50), `rowdrag` (35), `changes-kept` (60) green; the type check and `lint:changed` clean.
After the redesign (finds 4 to 10), 21 files, one a run, all green: `orderplaces` (23), `orderwho` (6), `marktold` (3), `marklines`, `notelines`, `pendpart`, `pendwho`, `pendprint`,
`changes-kept`, `interact`, `histbubble`, `changesmodel`, `unitswitch-words`, `-lines`, `-doors`, `units`, `editlog`, `audit-a-editlog`, `restore`, `storesback`, `stores-edit`, `vconf-readers`.
Not run here since: `histjump`, `changes-doors`, `putback-marks`, `intimesplit`, `intimehide`, `rowdrag` and the whole suite: GitHub's run.

**From here, 1 and 2 Jan 27 (chats 717 to 729):**
GitHub's full check: red on `60a474411b` (19 unit tests and one browser test, none a fault of the app; mended); green on `65a4c41fb1`; **green on `5a9d9d06d5`, the build walked.**
The whole unit suite at GitHub after the first mend (`e85818423b`): four of its five parts green, the fifth gave no result. After the next (chat 729's "f2" run): four parts green; in the fifth 2 failed, both tests of the plan picked after a copy, whose code was not yet in the snapshot.
On his PC, one file a run: the tests of each mend green (chat 729's notes).

| Still to come | Result |
|---|---|
| The unit tests that touch the programme, the plans or the loads (362 of the app's 1,827 test files, `histjump` left out), on `08e4c4c91b` | 9,853 passed, **12 failed, all by one cause:** the first mend of find 46 (`Came.at`), which waited for his A or B ([PLAN-ORDER-THIRD]). **With his "A" built, on `68c19ad7ad`: 9,924 passed, none failed** (2 Jan, GitHub, five parts; the same 362 files, not the whole suite: that is the full check's). Three test files were changed after it, tests alone: 113 of 113 there |
| The break lists (§8) | all 93 caught on `08e4c4c91b` and the test added after it; all 93 again on `68c19ad7ad`, his answer built |
| The last reads | Round 7, two Astras and an Opus, on everything since `fc31ad2457`: the posting's redesign is right; its finds mended, filed (lines 23 to 27 of [LOOKBACK-WALK-FINDS]) or stopped for him. Round 8, two Astras, on the two small mends after it: both hold; one older fault, on the live app too, filed: [DELETED-BACK-BY-DATES]. **Round 9, on what his "A" changes, two Astras and an Opus, blind: no fault in the app.** Both Astras found tests that could pass on nothing; mended (§12, 54) |
| The second walk (§5) | 11 cases, 9 right, two with one line wrong, both filed. A3 and A4: the third walk, PASS |
| `main` in, pull request 1088 ready, GitHub's full check on the last commit | `main` is in, level on 2 Jan 27, 15:30. This sheet is saved before the full check starts, so its result stands on the pull request's own page; nothing merges unless it is green |

## 12. What the check found, and what became of it
| # | Found by | What | What became of it |
|---|---|---|---|
| 1 | `histjump.test.tsx`, before the walk | A history line with no place at all crashed the new lookup, and with it the gold dots and Edit Schedule's week. No line the app writes or loads lacks one (it is blank, never absent); the test's own hand-made lines do | Mended in `editlog.ts noteOf`; every older reader allowed for it |
| 2 | GitHub's run of pull request 1088 (`interact.test.tsx`, "changes nothing and marks nothing on a day already in order") | Sort all on a day already in order gave rows their hidden ids, outside any command, only by looking at the order (`rowlines.ts ordersOf`). In the running app every row already has one, so nothing showed | Mended in the code, the test untouched: `ordersOf` only looks; ids are asked for in `logOrders`, once something moved |
| 3 | The same run (`vconf-readers.test.ts`) | The new read of the brief setting (`publish.ts briefBind`) was not on the list of who reads the settings held in memory | Listed, as the test asks: the schedule in view's, the same kind as the read beside it |
| 4 | Both scenario designers, blind to each other (`../superpowers/briefs/2026-12-28-lookback-published-scenarios-opus.md`, `…-astra.md`), before the walk | A new order of the day's notes: the line is written, "To go out" says "earlier" | Red first (`orderwho.test.tsx`). The fix of R2-3 had failed once, so a fresh Fable found the cause and redesigned it (D4340; `…-redesign-fable.md`): three places each kept their own list of lists. One list now, `engine/orderplaces.ts`, and a test that fails on a list with no reader |
| 5 | Both | In-time lines put in order by Auto sort or Sort all: "earlier" | Red first; the same redesign (`pendlist.ts lineOrderEdit`) |
| 6 | Both | Sort all with nothing anyone sees moved wrote "Every section on Monday sorted" | Red first; no line, and the note says "Already in order" (the host's choice, to be told him) |
| 7 | Astra | The bubble on an input's own row: a bare "off → on" | Red first (`marktold.test.tsx`); it says "red box off → on" |
| 8 | Astra | A marked jet dragged above its neighbour: the bubble still headed "#2" | Red first; headed by the row's name today, a cancelled row's too |
| 9 | Astra | Stores ticked by Hunter, then the squadron's store list put in another order: "earlier" | Red first; kept and matched by the stores' own keys |
| 10 | Fable, reading | An In-time line dragged, then another line of the wave retimed: "earlier" | Same redesign; `orderplaces.test.tsx`, "dragged by Saber, then another line retimed by Hunter" |
| 11 | Astra | With OIL Earn on, a row's name is a switch, so a mark's dot and bubble are not there | Not this job's: every name box in that mode, cancels too. The walk RECORDS it; filed, [DRAFT-COUNT-PREEXISTING] (36) |
| 12 | The Opus code reader, 28 Dec 26; each pressed again by the host | Five, on whose name shows once a plan is switched: a hidden warning; an input deleted, moved or taken off; a person deleted; a version loaded after a meeting was re-timed; an amendment taken back | He was told (D4721) and chose D4780: built 29 Dec 26, each right now (`whodid-shelves.test.tsx`) |
| 13 | The two views he asked for, a Fable's and an Astra's, blind; each pressed | Seven more: a meeting put back; its red box; a person deleted after the plan came in; one line with a part from a meeting and a part from a plan; and with no switch at all, a SANS tick for later dates, and two notes or lines with the same words | The same build |
| 14 | The second Astra code reader, 29 Dec 26; pressed | With no plan: two people give two different notes, In-time or Traffic lines the same words, and the later one is named for both; a Traffic line cleared and taken off is given to whoever clears and refills another | The same build |
| 15 | The same reader; pressed | BOMBS and STORE BOMBS shared one hidden key, so each wore the other's tick, and with one on the list the other was refused. Made by this job's own cure for BOMBS | Red first (`boxwords.test.tsx`, "BOMBS and STORE BOMBS are two stores"); BOMBS has a key no name can be turned into |
| 16 | The same reader; pressed | The standing test rule let an untold change by one person off when somebody else changed another box of that day | Red first (`record-rule.test.ts`, "it is still owed after somebody else…"). No press in the app is known to do it |
| 17 | The same reader | "To go out" says "2 TKS" where it said "tk2" for a store since taken off the list: the words of a line changed | Kept: it is the backlog's own "tk2" line, cured here, and he is told it at the close |
| 18 | The first Astra code reader, 29 Dec 26, blind; pressed | An empty note added and taken off by Hunter takes the name of Saber's earlier deletion of another note. Its other six finds are rows 12 to 17 again | The same build as row 12 |
| 19 | The builder of D4780, 29 Dec 26, by its own random check | Twelve more wrong or missing names; the last 80 of its rounds (20,930 names) met none | Cured, in the same build |
| 20 | The same builder; the app before this job does it too | An amendment can go out without a meeting that was moved away and back, and the app puts it on at once: a change waits that nobody made | Filed: [APP-PUTS-MEETING-ON] |
| 21 | The plan's checker, 29 Dec 26, blind; pressed again by the host | Two wrong names round a meeting and plans: put back by Saber, then another plan picked and the first again: Hunter; a row a plan still holds of a meeting under Unavailable, the meeting moved away and back: Hunter | He was told and chose, 29 Dec 26 (D4781, D4782, then D4783): picking a plan never changes whether a meeting is on (question 1 of 29 Dec, https://claude.ai/artifact/JjDG2pw7ajpctGsxpipGD8). Built the same day (`plan-inputs.test.tsx`) |
| 22 | The Opus code reader of that build, 29 Dec 26, blind; pressed (11 of its 16 tests fail) | Wrong: a person who moved between a meeting and another place, when the meeting is then rejected; a posting out moved to another day by a second hand. Lost: a rejected meeting's row on a plan; people changed on a meeting deleted on another plan; a posting out with "Delete" once it runs. Blank where his words ask for "earlier" | Built with row 21 (the names plan §12) |
| 23 | The second Astra reader of that build, 29 Dec 26, blind; its 12 failing cases pressed | Wrong: the first of two ALL AVAIL dragged off the row and another put on (older); an older version loaded over two In-time or Traffic lines alike with another line gone too; more than 64 ways, then two versions loaded. Lost: a line nobody else touched, beside seven pairs alike; Auto sort and Sort all with two lines alike; a placeholder put on and taken off by one person hides the next one's maker. 8,196 of the app's own tests pass; none weakened | Built with row 21 |
| 24 | The first Astra reader of that build, by its tests, pressed (7 of 10 fail); its report not in at 10:40 | Row 22's posting out moved by a second hand, and more of its kind: a posting that archives or deletes leaves the meeting's lines without a name, or with the name of whoever moved the meeting before; blank for "earlier" | Built with row 21 |
| 25 | The read of that last round, 29 Dec 26, afternoon: two Astras and an Opus, blind; the three met the same faults apart | At a pick, "1 pending" nobody made: a meeting's row at a new place among rows of one start, or a warning kept with its old place; the look at a plan with a meeting's old words; words typed on a deleted meeting's row on no line of "To go out" | Red first; mended (`drafts.ts`, `validate.ts officialDiverges`, `penditems.ts inputOfRow`) |
| 26 | The same read; on the live app too | A two-day meeting shown in conflict with itself on a published day | Mended, then taken out with row 28: [MIDNIGHT-CLASHES] |
| 27 | The same read | A meeting cut short by a posting had no name | Red first; it names who set the posting (`pendlist.ts`) |
| 28 | The read of those mends, two Astras and an Opus | **Made by the cure of row 26:** an accepted meeting of the day beside was told by nobody against work past midnight, so a published Thursday lost its clash, then a count and its four names | Its cure made false warnings (row 36), so both are out: the warnings are the live app's, [MIDNIGHT-CLASHES] |
| 29 | The first Astra of that read | **Made by the cure of row 25:** a line typed by hand between two meetings of one start, on one plan alone, moved as another plan was picked and this one again: "1 pending", the picker named, a signed plan unsigned | The cure had failed once, so a fresh Fable redesigned it (D4340); built by the host (`drafts.ts landAsLive`), 120 random rounds green |
| 30 | The same read | Two names: a meeting ended by postings; one moved and re-timed by two people | Red first; mended |
| 31 | The same read; each pressed on the live app too | Older faults of the published day's list | Filed: [BROUGHT-BACK-ROWS], [COMMON-ORDER-SILENT], [REFILED-READS-PENDING], [PICKER-WEEK-EDGE] |
| 32 | The Fable of row 29 | Three plans, one without the typed line: one "order changed" too many. The plan's checker showed it is this build's own, pressed on both by the host: the live app gives the plan back as it went out | First filed, wrongly; OPEN: a fresh Opus and a fresh Astra redesign it (D4597), [PLAN-ORDER-THIRD] |
| 33 | The last read, its Opus, 29 Dec 26, blind; pressed by the host | A Friday meeting made Thursday to Friday: "earlier", or whoever had changed its time. An ordinary press; older | Red first; it names who moved its first day (`whodid-inputs-people.test.tsx`) |
| 34 | The same | A meeting rejected and put back where it stood took the name of the later move: made by the cure of row 30 | Red first; the row's own mover is asked |
| 35 | The same | A man dragged from tomorrow's meeting onto tonight's item: the drag said he was still at it. Made by the cure of row 28 | Gone with row 28's cure |
| 36 | The last read, its second Astra; its proofs run by the host on the live code and here | Eight round midnight: a meeting in conflict with itself on an issued day, a sim's debrief judged on the wrong morning, one clash told on two days, two told as one, ALL AVAIL, SC MAIN's evening before | The parts made by rows 26 and 28 are gone with them; the rest is on the live app, the same tests failing there: filed as one job, a design first, [MIDNIGHT-CLASHES] |
| 37 | The last read, its first Astra | Nothing new on the pick; the random test checks less than it says (no road by a third plan, not the four names one by one, nothing on a dragged list) | Told to the designers of row 32 |
| 38 | Himself, 29 Dec 26, evening | Row 32, how it should work: each plan a sheet of paper, pasted as saved | D4785; to be built |
| 39 | The readers and the walk's planners, 30 Dec 26 to 2 Jan 27 | What they found on the Ground Programme's order, the loads, the marks after an Unpublish (D4964) and the In-time colours | Closed before the walk, by the handoff. Not told one by one here. Their pages, in `../superpowers/briefs/`: the order, `2026-12-31-ground-order-arrivals-read-astra.md`, `-read-astra-2.md`, `-ownership-check.md`, `-plan-read-4.md`; the loads, `2027-01-01-load-build-report.md`, `2027-01-01-load-rule-check.md`; the marks and the colours, `2027-01-01-unpublish-marks-read-3.md`, `-check-1.md`, `-check-2.md` |
| 40 | A checker of the walk's orders, then walker w3-b (4-20) | A meeting's dates cut and put back by one person: both days say "earlier" | Red first; mended (`e85818423b`). Its three readers found rare neighbours, mended too (`b1eb9cc5ef`, `2965fbbb1f`) |
| 41 | Three readers of that mend, in three rounds | A posting out that cuts a meeting short names the wrong person, or nobody | The same kind of fault a third time: patching stopped (D4856), a fresh Fable redesigned it and Opus built it (`8966dce4d0`; the names plan, §13): the run keeps what it did to each input. Three blind readers (round 7): the design right. One slip of the build, both of two people out of one meeting named for the last posting, mended (`c2f4139fe9`). One case left, with the OTHER squadron on screen as the day turns: filed, line 23, nothing more patched there (D4856), his to choose |
| 42 | The last round's readers | One Accept on a meeting that runs over the weekend: the other week's day says "earlier"; "till" unticked, dates cut and put back: "earlier"; a move with a blank name | Mended with row 41, `ui/whodid-weeks.test.tsx` |
| 43 | Walker w2-a (W2-8) | Sick leave filed by Hunter for Wednesday puts his name on Saber's change of Thursday | Red first; mended (`f5693235f0`) |
| 44 | Walker w3-b (4-23) | A plan picked after "+ Alt Plan" names its picker for an order another person left | Red first; mended (`28341fc9d7`) |
| 45 | Walker w4-a (4-19) | No just-added ring on a week opened inside the six seconds | A gap of this job (D4882); red first; mended (`7d606e9b71`) |
| 46 | Walker w3-b (3-11) | New with this job: a plan not picked since an input came on put it at the time given later | Red first; it keeps the time it came with (`c39d2fba32`). **Two readers of round 7:** with two such inputs, one given a new time between, a pick swapped them and "1 pending" showed; its mirror image is older; a version loaded the same. A mend that failed once: a fresh Fable redesigns it (D4340). The design is built on `claude/lookback-plan-order`, not read: the older fault come back, so his to choose, Question 15 (D4856). **He chose "A" (D5000, 2 Jan 27):** an input takes its place on every plan as it comes on. Built on this branch (`2f4b50e211`, `4b18339c3c`), seven older tests restated by it; read by three, no fault in the app (row 54) |
| 47 | Walker w3-b (BOX-2) | New with this job: "Left out" shows few whole lines where titles are long; at its end it loses a line's height; "ALL AVAIL" breaks over two lines | Built to its order (about five lines of text, the agent's reading in D4885). Not changed; to tell him, recommended: taller, one line of styling |
| 48 | The walkers; each pressed in a test on both builds, or read in both | Seventeen older finds. First for him: taking a person off a shared meeting marks those who stayed (1); two quick Unpublish take back two versions (2); an OIL decision hidden in "To go out" (3) | Filed: [LOOKBACK-WALK-FINDS] 1 to 17; its line 18 is RING-1's slide. Lines added to [UNDO-NAMES-PART], [BOARD-COUNT-HELD], [ASK-TWICE-AMBER], [SCHED-PRESS-ODDITIES], [LOGIN-OPENS-TODAY] and [MIDNIGHT-CLASHES]. Two of them his to decide: 13 and 14 |
| 49 | Walker w1-b (W1-10), its find 2, both sizes, every time | On Plan A the note still reads "Bravo", but its bubble, and All changes, tell "Bravo → Bravo changed on B", a change made on Plan B alone, no plan named | Pressed on both builds: older. Filed, line 22: the bubble to end with what the box holds now. All changes tells every plan's changes, as he was told (D4780) |
| 50 | Several walkers | Looked at, no fault: a template replaces a draft day at one press (D96); a thumb on a grip carries the row; Torch not on the list; missing people on a reopened day (the test kit) | None needed; the kit's cure is to be told to the next walkers |
| 51 | The helper who drew up the second walk's order, in a proof run | A meeting put back onto a day after its person was posted out with Delete from that day stands there twice. New with this job | Red first; mended (`c2f4139fe9`, `engine/overlay.ts viewOfWeek`) |
| 52 | The three readers of round 7 | Older or rare: lines 23 to 27 of the item; first of them, a leave cut in two on the Leave War loses the names of what waited on it (27) | Filed: [LOOKBACK-WALK-FINDS], [POSTING-RUN-LINES] |
| 53 | The same | Four kept tests could pass on nothing | Tightened (`d997bf0344`) |
| 54 | The three readers of round 9, 2 Jan 27, blind, on D5000 as built | No fault in the app: no line could be made to change places at a pick, a look or a copy when nobody had moved it. Both Astras: the new tests of Unavailable and back, ALL AVAIL and back, and Undo and Redo at random pressed nothing, and the older random test still put an arrival down at the pick | The tests press what they say, and the older one places an arrival at once (`76ee84f266`); 113 of 113. For the shared database alone, filed: [GROUND-LOAD-SMALL-FINDS] 11. Reports: `D:/raptor-work/731/read9/` |
| 55 | Both walkers of the third walk, apart; pressed by the host on this build and the live one | A day template put on one plan of a draft day puts that plan's meetings at their times (planned: the names plan §12, 8; `engine/daytpl.ts`; held by `ground-order`). The other plan keeps its own order, so picking it once the first is out shows two meetings nobody moved the other way round, "Order changed" among the lines. The live app shows the same list after the template, and never an order of a plan's own | By D5000's stop it was put to him, not judged here: Question 16. **He chose that a template never changes the order of the day's inputs (D5001).** A fresh Fable's design, built red first (14 of 17): the names plan, §15. Read by two blind Astras and a fresh Opus (`D:/raptor-work/731/read11/`): no fault in it; row 58. Walked, 15 cases (§5, the fourth walk): no fault in it |
| 56 | GitHub's full check on `a6e7f82814`, 2 Jan 27 | One test of all failed: the guard that counts who reads the whole list of inputs met one look-up more (`state/sched-commit.ts linesMoved`, in since `b1eb9cc5ef`) | No fault: a look-up by number, each input in its own squadron; allowed with its reason (`27ea3e7f11`), as the guard asks |
| 57 | The walker on his PC (PC-2) | New with this job: with the red box put on first and the remark typed after, the jet's bubble is headed "VL · #2 REMARKS"; the other way round "VL BFM · #1" | Red first (`marktold`); the row's name heads it wherever a mark or a cancel is in its story (`9a1f67565c`). One test of this job's own had the other heading, restated (`boxwords`, D4135). 111 of 111. Pressed again on a build of the mend, desktop and phone, both orders right (`D:/raptor-work/731/walks/pc/pics-head/`). One blind Astra: no fault in it, 16 of its 22 cases failing before and passing now, the restated test not weakened; an older find filed (line 41). `D:/raptor-work/731/read10/` |
| 58 | The three readers of D5001, 2 Jan 27, apart; pressed by the host on the real app (`D:/raptor-work/731/q17/`) | A meeting filed after a template was put on one plan can stand above another there and under it on the other plan: a pick turns the two round, "Order changed". Older than D5001; with no template too, where the typed lines differ | By D5000's stop it was put to him: Question 17. **He ruled it right, not a fault (D5002):** nothing built. The Opus also found an older OIL fault, filed (line 43) |
| 59 | The second walker of the fourth walk (b3) | A template pressed twice at once: the menu closes on the first press and the second lands on what lay under it, Auto sort or a row's ✕ among them | Older: the menu's code is the live app's, line for line (read, not pressed there). Filed: line 44 |

**Since those rows were written:** rows 32 and 38 are built, D4785 and then D4882 to D4885 (`6a16ce887e` on), and were walked in 3-11, 4-1 to 4-23 and BOX-1.

**How often, counted 29 Dec 26:** the Opus reader's random rounds 601 to 700, 27,726 names, one published Friday changed by three people without pause. The app live today: the wrong person 563 times, nobody 3,528 times where one was known.
This build: 19 and 20. The rounds hold no posting, no placeholder and no version loaded over lines alike.

**For the closing report:**
`Walk: docs/handpass/2026-12-28-lookback-published.md · 13,680 pictures · 20 surfaces · 84 cases and 4 tasks, then 11, 9 and 15 cases walked again or anew, and 7 looks on his PC · MISSING: 1, filed` (the gold dot on an emptied box).
`Not checked:` a real iPhone and its keyboard; fit and wrapping, by pictures only; what §10 lists; of the day template, a2 and a4 on a desktop, a3 and a5 to a7 on a phone, and two quick taps in the app's other menus.
