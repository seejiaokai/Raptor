# Multi-squadron batch 1, second half — the census of what is left (chat A282, the night of 5 Dec 26)

**What this is.** His word to chat A282 (5 Dec 26, 00:43): a census of what is left of batch 1's second half — the
guard rail, the bell, the screens and the FULL check, every open fault list — each marked done, needs his answer, or
ready to build, with the evidence. Read on the batch, `claude/msq-b1-screens-135` at `c9bfd9e7e` (pull request 826,
open), by five read-only Opus helpers, one area each; their reports are kept whole below, §1–§5. The host (Fable)
checked the rows it built on, and one claim it corrected is marked so. Nothing was run by the helpers (the checks
lock was another chat's): "done" means the commit is in the batch and its test exists; "ready" means a ruling settles
the design and nothing waits on him.

## The summary

| Part | Where it stands | Left |
|---|---|---|
| **The screens of the first plan** (steps A–G of `2026-11-22-multi-sqn-b1-second-half.md`: edit rights by squadron, the Schedules menu, Request access, Admin → Squadrons, the bell's first form, the sign-in that waits) | **Done** — built 22–23 Nov, FULL-checked, in the batch | nothing; step C was rebuilt by section 2 |
| **Section 4 — the posting sheet** | **Done and live** (pull request 852, 26 Nov) | `[MSQ-S4-WALK-OLDER]`'s older points, with the next Leave War batch |
| **Section 2 — Admin → Users** (U0–U6, the card rounds) | **Done but for one step** — every branch of it is in the batch | **U7** (the note for a callsign held by another squadron's archived man — ready, about 10–14 h, in `UsersPanel.tsx`), then U8 (its browser test file); about 30 small points wait on his answer or his look |
| **Section 1 — the guard rail** (K0–K12, KR) | **About two thirds** — K0 to K10 part one are in the batch; K10-a, KR-1a and KR-2 are built but sit on the section's own branch (`claude/msq-s1-guard-6ae5e1`, 51 commits, last touched 1 Dec), never joined to the batch | KR-1b → KR-3 → KR-4 (the doors stop refusing, his D2825) → the reads → K10-c, K10-d, K10-e → KR-5…KR-8 → K11 → K12 → the twelve group-B questions put to him. About 35–40 h of building. **The batch as it stands still refuses at the doors with "Blocked:" notes** |
| **Section 3 — the bell, its colours, Admin → Display** (BL0–BL5) | **Not started** — his go was given (D2731, 26 Nov), no line of it built, no backlog item of its own | all of it, about 27 h; one small question (BL2) |
| **The one FULL check at the end** (§21.6) | **Not started** | waits on sections 1 and 3 in the batch and `main` brought in; one question on its timing |

**A count, by steps:** 37 steps are built and in the batch, 3 more are built on the guard rail's own branch, 21 are
left (12 of the guard rail, 2 of Admin → Users, 6 of the bell, and the FULL check) — **about 61% by steps (64% with
the three not yet joined)**. **By hours** about 95 hours of building and checking are left (guard rail 35–40, U7 and
U8 about 12, the bell about 27, the FULL check not measured — taken as 15–20). These are the plans' own sizes, not
measurements.

**The chain that holds most of it:** KR-1b — four rows of Admin → Users learn to close by themselves — is the next
step of the guard rail, and everything after it in that section waits on it. It is in `ui/UsersPanel.tsx`, which chat
A278 holds tonight, so the guard rail's chain could not move this night. **The host's correction to §1:** joining the
guard rail's branch to the batch meets no clash in the app's code — a trial merge (nothing written) clashed only in
the backlog and the skill-notes log; the guard rail's 51 commits do not touch `UsersPanel.tsx` (the branch brought the
batch in itself on 1 Dec).

**Ready to build, no answer needed, outside chat A278's files:**
- the bell's BL0, BL1, BL3 and BL4 (after its step-0 read, D2728);
- `[SIGNIN-ADMIN-TOLD]` (D2952), `[SAVEFAIL-SWITCH-SIGNIN]`, the straight apostrophes in the refusal lines of
  `state/accounts.ts`, the View-only admin's Traffic test (`[TRAFFIC-PERM-MSQ5]`), the re-run of the two old proofs
  K2 and K3, the walk-scripts note;
- `[LW-UNDO-POSTOUT-MASTER-WORDS]` — the helpers marked it ready; the host holds it: it puts "Only a master admin can
  do that" where the posting sheet has not shown it, and no ruling of his orders it, so it is drawn and shown to him
  first (D1625);
- K11 (the squadron number's two fades), KR-6 and `[TRACKER-PINCH-LISTENER-LEAK]` — ready, but K11 and KR-6 edit
  files the guard rail's own branch also changes, and the Tracker fix is the Tracker's own small job.

**Ready, but in chat A278's files (`UsersPanel.tsx`):** U7; KR-1b; U3's leads 1, 5, 12–14; `[UNDO-RECEIPT-REPLACED]`.

**Waiting on his answer** — the full list is in §1–§5; the ones that hold a step: the FULL check's timing (§21.6: after
these sections, or after Builds 2 and 3); BL2's "is an unsaved colour change simply dropped at a pick?" (his D2731 Q4
refused the pick, his later D2825 dropped every refusal); the Tracker press plan's three questions; and about thirty
small points of Admin → Users never put to him (held under D994 until he asks for the backlog's questions).

**Stale records found** (named for the morning; fixed where this night's work touches them):
`[MSQ-PICK-GUARD]` and `[MULTI-SQN-DESIGN]` stop at 22–25 Nov; `[MSQ-FIXREAD4-OPEN]` and `[MSQ-PLAN-AUDIT]` are
finished and can be archived; `[MSQ-FIXREAD17-OPEN]` is 30 of 35 fixed; the handoff's guard-rail block on the batch is
chat 204's of 27 Nov (the newer one is on the section's branch); U7 and the whole bell section are in no backlog item;
his opening line's "§21" is in Build 1's plan, not the plan it names.

---

## 1. The guard rail (section 1) — the helper's report, whole

CENSUS 1 — THE CORE, THE GUARD RAIL (section S1: K0-K12, KR, K10 root), read 5 Dec 26 on HEAD c9bfd9e7e (the batch)

THE ONE FACT THAT SHAPES EVERYTHING
The S1 branch origin/claude/msq-s1-guard-6ae5e1 is NOT merged into HEAD. HEAD holds S1 only up to d9c5863ee (27 Nov, 15:11; coordinator merge 397054897). 51 commits on S1 (27 Nov - 1 Dec) are outside HEAD: K10-a 613f60be8, KR's failing-first tests e9e462773 (58 red BY DESIGN until KR-4), KR-1a df9f606d9, KR-2 951e0f927, D2900's holiday line af59a7c5b, the test-kit beforeAll f20ae5657, the K10 root plan and D2904's drawn words. Verified: HEAD has no closeOpen / closeThenEnter / NO_BLOCK_DOORS / holderOf; HolidaysPanel on HEAD still says "It is kept here, and saved by itself..." (D2900's new words only on S1). Coordinator C210 agreed not to merge S1 into the batch before KR-4. S1's last commit is 1 Dec (chat 227, batch brought in at 4ed0878a3); HEAD has moved 797 commits since, including ~856 changed lines in ui/UsersPanel.tsx. So: the batch on HEAD still REFUSES at the doors with "Blocked:" notes (K4-K8 as built), which his D2825 (27 Nov) dropped. Nothing of S1 has moved since 1 Dec.

| Step | What | Status | Evidence |
|---|---|---|---|
| K0 | main in, withThird(), pins, census | DONE | eac2c9c32, d6cff4133 on HEAD; msq-guard-asis, -rollcall exist |
| K1a/b/c | Part A: guard table, component reports, Tracker windows | DONE | fa54c4c67, ef10dc277, de68dfc22 on HEAD; ui/guard.ts, state/guard.ts, ui/windrawn.ts |
| K2a | "+ Add a person" in top row, no Home box | DONE | b73d734aa, 2e98ac273 |
| K2b | Add form's report (addperson) | DONE | cd0fa9483; UsersPanel l.2405 useGuardWork('addperson') |
| K3, K3b | The "Blocked:" note, its words; out-of-sight words (D2813, D2814) | DONE (but most of it to be REMOVED by KR-5 under D2825) | cb173e78e, 382dc8d87; ui/guardnote.ts, msq-guard-note.test.tsx |
| K4a | The saver gives up after a set time | NOT BATCH 1 — struck by D2742; filed [MSQ-SAVE-GIVEUP-DB], database step | plan block "D2742"; OUTSTANDING l.723 |
| K4 | The pick's door (+ doorwait.ts) | DONE (refusing form) | dba6d4ae4, 657c19ca0; msq-guard-doors.test.tsx |
| K5 | View switch + Tracker question both ways | DONE (refusing form); D2827 A's words built | c9c731105; msq-guard-doors-switch; "switching back to the admin view" in core.js/role.js/store.ts |
| K5b | Add form at his own midnight move (D2826) | DONE — built by S2, in batch | msq-s2-d2826.test.tsx on HEAD; [ADD-FORM-MIDNIGHT-HOLD] archived |
| K6 | Bell and page door | DONE (refusing form) | d1e2e1b26; msq-guard-doors-bell |
| K7, K7b, K7c | Entry checker; Undo landing order | DONE | 69476d855, f126a13da, merge c4960e985 |
| K8, K8c | Undo/Redo changing squadron; Undo closes | DONE | 5e39ceffb, 1e5dfd5ad; msq-guard-doors-undo |
| K8b | — | NOT BATCH 1 — dropped by D2821 | HEAD handoff chat 204 block |
| K9 | Part F's list and doors, + Input / + Commitment, "150 has no SANS aircrew." | DONE | 6ffefefc6 |
| K10 part one | letOpenOn, door tests | DONE | 9ec3d3ad5 |
| K10-a | holderOf, holder-first inputSqn, Upchit Complete by filing day | DONE ON S1 ONLY, not in HEAD; code read owed | 613f60be8 + fix 610719039 (S1) |
| K10-c | Bell line enters holder's squadron (D2835), one line of topstate.ts | WAITS — on KR-4. Part of D2835 owed: the look for "someone who can only view the new one" is "drawn for him first" — no card found; K10 plan keeps today's look and makes it a question only if the press differs | K10 plan §3.2 (S1); D2835 row |
| K10-d | Root on; read-only window with D2904's line | WAITS — on K10-c. Design settled (D2899, D2904 words; drawn e0020fea4); adds a line on screen — approved | K10 plan §8-§9 |
| K10-e | K10's records | WAITS — on K10-d | K10 plan §8 |
| K10-f | refusal on date change | NOT BATCH 1 — withdrawn under D2847/D2261 | fa20d8e3b |
| KR-1a | Every closer outside UsersPanel | DONE ON S1 ONLY | df9f606d9 |
| KR-1b | UsersPanel's four rows' closers (userrow, archrow, giveaccess, addperson) | READY TO BUILD in design (D2825, D2826 closers in batch, brief written 2026-11-29-msq-s1-kr1b-brief.md on S1) — BUT TOUCHES ui/UsersPanel.tsx: blocked tonight (A278 owns it). Needs S1 to bring the batch in first (797 commits, UsersPanel heavily changed). ~2-3 h. Risk: saved records (a closer must write nothing). Nothing new on screen | KR plan §11; S1 handoff chat 227 |
| KR-2 | closeOpen, closeThenEnter, checker re-pointed | DONE ON S1 ONLY | 951e0f927 |
| KR-3 | Pick and switch stop refusing | WAITS — on KR-1b (plan order) and the bring-in. pick.ts, store.ts; re-points 205's msq-s2-rejudge3/-4, msq-s2-row lines (Admin → Users test files — flag). 5 h. Risk: saved records/permissions | KR plan §11 |
| KR-4 | Bell, page door, card, Undo/Redo stop refusing; NO_BLOCK_DOORS removed; 58 drops tests green; full suite under lock | WAITS — on KR-3. 6 h. The merge boundary into the batch | KR plan §11 |
| KR-5 | Remove what is unused (most of K3's note) | WAITS — on KR-4. 2.5 h | KR plan §11 |
| KR-6 | D2827 B: Edit chart layout closes at member-view switch at home too | READY TO BUILD (design settled D2827 B; nothing new on screen; store.ts enterRoleView, tracker/role.js, core.js; not UsersPanel; 1.5 h; risk none; own read). Plan places it after KR-4 and it edits the switch KR-3 also edits — build on S1 in order, or expect a merge clash | KR plan §9, §11 |
| KR-7 | Retry-note endings (KR-Q1) | NEEDS HIS ANSWER — dormant. [KR-Q1-HELD]: "What a stopped press says at Redo, an OIL card or a no-words press while a save has failed"; never put to him (coordinator chat 206's call: no button reaches them). Searched decisions-full, rules/decisions, DECISIONS-ARCHIVE for KR-Q1: no ruling. Until put, they stay silent; nothing to build | OUTSTANDING l.220, l.501 |
| KR-8 | Records (plan §21.1 KR block, file-map, feature-impact, [MSQ-PICK-GUARD]) | WAITS — on KR-4..6 | KR plan §11 |
| K11 | The squadron number's two fades (desktop at once; phone after ☰ closes and after a bell-opened Input window closes) | READY TO BUILD. Not built anywhere (no D2620/D2642 in src on HEAD or S1). Settled: D2620, D2628, D2638, D2639, D2642, D2655 D2 (film seen), D2729 Q5. Adds a motion he sees — approved by film, not a still drawing. Files: state/store.ts enterSquadron (counter), ui/icons.tsx MarkInner, ui/scheduler/02-shell.css, reads Drawer's open state, the Input window's close. Not UsersPanel. ~3 h with G7-G9, G9b. Risk none. Blocker: store.ts is also changed by KR-3 on S1 — whoever lands second merges | plan §18.4, l.1595; people-accounts page l.180 |
| K12 | Browser tests (e2e/msq-guard.spec.ts) and records | WAITS — on KR-4, K10-d, K11; the checks lock. File does not exist on HEAD | ls e2e |
| Closing step | Group B (Logout, Undo, refresh card, B1-B12) put to him | WAITS — on K12 (D2636); put through the coordinator, nothing built before his answers | D2636 |
| Reads owed | Code reads (Astra, fresh Opus, fresh Fable, security on part F) on K0-K10 part one, K10-a, KR-1a, KR-2, D2900, kit change; walk scenarios | WAITS — after KR-4 / the batch FULL check (another census area) | S1 handoff A211 "Reads owed" |
| [MSQ-SAVE-GIVEUP-DB] | Saver give-up | NOT BATCH 1 — database step (D2742) | OUTSTANDING l.723 |
| [MSQ-MIDNIGHT-CLOCK] | Every window at a midnight swap; which clock | NOT BATCH 1 — Transfer step / database step (D2264) | OUTSTANDING l.3502 |
| [RO-LINE-ADMIN-UNTRUE] | "or an admin" untrue for an admin reader | NOT BATCH 1 — filed on [XFER]; record exists only on S1's OUTSTANDING | a77dfe009 (S1) |
| [TRACKER-PINCH-LISTENER-LEAK] | Tracker chart leaves window listeners (found by K4) | READY TO BUILD (a fault; core.js enablePinchZoom; ~1 h; risk none; not this section's step) | OUTSTANDING l.708 |
| [MIDNIGHT-UNDO-REFUSED] | Undo after midnight refused | NEEDS HIS ANSWER — not yet put; held by D994 until he asks for backlog questions | OUTSTANDING l.713 |

NOTES
1. Stale records on HEAD: HEAD's HANDOFF S1 block is chat 204's (27 Nov, "NEXT: the round of six cards"); the real state is chat 227's block on the S1 branch (1 Dec). HEAD's [MSQ-PICK-GUARD] item still describes the guard as refusing (D2403) — D2825 reversed that; KR-8 owes its rewrite. The build plan on HEAD lacks the K10 root plan (2026-11-28-msq-s1-k10-root-plan.md exists only on S1) and KR plan's "ANSWERED" line at §12 head is only on S1's copy.
2. No ruling since 28 Nov changes the core's order. Searched decisions-full and DECISIONS-ARCHIVE rows dated 29 Nov-5 Dec for guard / pick / refus / KR / K10 / section 1: only D3003 (bring the batch in first, the guard rail first) touches S1. D2960 (S2) and D2947 (refusal-line names) are neighbours, not core steps; D2947 may bear on D2904's later "Only Ranger or an admin of 149" sentence — already filed on [XFER].
3. Model: S1 runs on Opus with fresh Fable helpers (D2905, replaces D2894).
4. The real path to finish: S1 brings the batch in (big UsersPanel clash expected), then KR-1b (UsersPanel — not tonight), KR-3, KR-4 (full suite under lock), merge into batch, KR-5, KR-6, K10-c, K10-d, K10-e, KR-8, K11, K12, reads, FULL check, then group B. Remaining size by the plans: KR-1b..KR-8 about 20 h, K10-c..e about 10.5 h, K11 ~3 h, K12 unknown (plan's share of 73 h) — roughly 35-40 h of building plus reads and walk.
5. Only K11, KR-6 and the pinch-listener leak are buildable without touching UsersPanel.tsx; KR-6 and K11 both edit store.ts, which KR-3 also edits on S1, so building them on tonight's branch means a later merge with S1. UNVERIFIED: whether S1's 58 red-by-design tests still match HEAD's UsersPanel after U4-U6 — needs the bring-in to tell.


---

## 2. Admin → Users (section 2) — the helper's report, whole

CENSUS 2 — Admin → Users across squadrons (S2), on HEAD c9bfd9e7e (claude/msq-b1-rest-282 = the batch)

Branches: all 12 origin/claude/msq-s2-* branches are 0 commits ahead of HEAD — everything S2 built is in the batch. Nothing of S2 is on main (the batch waits on his "merge live" via PR 826).

A. THE STEPS (plan §21.2 table + rounds after)

| Step | Status | Evidence |
|---|---|---|
| U0 pins | DONE | 40c3d56ec "step U0 - the pins (24…)", merged e9c9af3dd; src/ui/msq-s2-asis.test.tsx |
| U1 short row, row's own save, rejudge | DONE | eda4bd991, e1d116deb (fourth round, one guard), 7bf43e267 "U1 merged"; msq-s2-rejudge*.test.tsx (11 files), msq-s2-row.test.tsx |
| U2 Plan by own admins (Q8/D2806–D2808 whole) | DONE (merged on his D2955 with 6 gate holes filed to [DB-SECURITY-ROLES]) | fix rounds to 6af2aca1a (round 12); HANDOFF A217 "U2 MERGED into the batch"; ~40 msq-s2-u2*.test.ts files |
| U2L the four "Plan ended" lines (D2808) | DONE | U2L built/read by chats 222–223; src/state/msq-s2-u2l-lines.test.ts, src/ui/msq-s2-u2l-tap.test.tsx; leads → [MSQ-S2-U2L-LEADS] |
| D2826 Add a person at his midnight move | DONE | 50eeab247 "FULL check closed", ab94cfaae merged; msq-s2-d2826.test.tsx |
| U3 folded squadrons, "Edit on 142 →", Archived fold own men | DONE | 204205810 built, 85b35294b check closed, 79b8bf2c3 merge; msq-s2-u3-{edit,model,page} tests |
| U4 one search over every group | DONE | 867166a9b re-walk closed, ab5cc3390 merge; msq-s2-u4-model.test.ts |
| D3004–D3007 ("Nobody matches." gap, bell tap clears hiding ticks) | DONE | e47bfbf8e built, c7fa913fd WALK closed; msq-s2-d3005.test.tsx |
| [MSQ-S2-FILTER-CLIPPED] | DONE | ebd840ccf "fixed red first"; archived 1 Dec (OUTSTANDING-ARCHIVE). STALE: still listed in OUTSTANDING's priority list (line ~229, "fix first, before U5") |
| U5 From other squadrons / Outgoing / Incoming | DONE | e34d0fd16 merge after FULL check (41c921347); msq-s2-u5-{model,page} tests |
| U6 jumps, left column, phone's pinned rows (+ D3097–D3104) | DONE | 9bd2d3a7a FULL check closed, 155ec15a4 merged; msq-s2-u6-{d3101,model,page}, e2e msq-s2-u6-band/-fix2 |
| U6 round c (cards 77–84: D3166, D3169, D3222) + [PO-NEED-OUTCOME] (D3164) | DONE | 0bdc8121a, afbc75438; FULL check chats 244–248 (sheet 2026-12-04-msq-s2-u6c.md); msq-s2-u6c-cards.test.tsx, po-need-outcome.test.tsx |
| U6 round d (D3305 + D3225 press-off-card, D3286–D3290, D3314) | DONE — his look at the batch is all that is left | 327af2e35, 212d2c777; chat 276: re-walked, Astra + fresh Opus "no fault"; askcard-off-card.test.tsx, inpwin-*-xcard tests; D3292 and D3314 closed R-A and the three points |
| U7 §19.4 — another squadron's archived callsign: "142 has an archived Ace … Is this him?", "Someone new" (D2655 D8), Add person greyed till answered, the bell line to 142's admins with its gate rule (S2 d) and tap, the taken refusals naming the squadron, Q3's link "If this is him, restore him on 142 →" (D2730 Q3) | READY TO BUILD — NOT BUILT | Proof unbuilt: UsersPanel.tsx line ~200 still says the old "An archived man is already … restore him first (▸ Archived)…"; roster-add.ts:79 and quals-write.ts:124 still "…already taken — callsigns must be unique" (no squadron); no "Is this him"/"Someone new" in src. Settled by D2632→D2633→D2655 (D8), D2730 Q3 (V-Q2 answered); drawings approved on the S2 section page (s2-30 both/after/plain, d and p; "every screen as its page drew it", D2730; words read by a fresh Fable). K4 (pick door) and K6 (lineOpens) exist on HEAD. Files: ui/UsersPanel.tsx (archivedNote, Add a person, Give access) = A278's FILES; state/roster-add.ts, state/quals-write.ts, state/notices.ts (new line kind), state/perms.ts (gate rule), ui/topstate.ts lineOpens + B7/R5(d), engine/people.ts archivedHolders (port — behaviour change only). Adds things a person sees (approved drawing exists). Risk: permissions + saved records (a bell line, a gate rule) → high (Fable by his risk rule). Size ~10–14 h with its FULL check. Block: A278 holds UsersPanel.tsx tonight; "It's him" stays the Transfer step's (D2633). |
| U8 e2e/msq-s2-users.spec.ts, drawing checks, records | WAITS on U7 (partly absorbed: each step carried its own browser tests — users-fit, onedoor, msq-s2-u6-band/-fix2 — and drawing checks; the named spec file does not exist) |

B. THE OPEN-POINT LISTS

[ASKCARD-TAP-OUTSIDE] — DONE (D3225, D3286, D3292); waits only for his look and merge live.

[MSQ-S2-U6-CARDS]
- 1–3 (D3166, D3169, D3222) DONE; 4 nothing to build.
- D3305 DONE (usersfilter-model.ts, UsersJumps.tsx, msq-s2-u6c-cards.test.tsx). STALE record: priority line says "his look on the reading R2 still to come" — R2 answered by D3289.
- Card 89 (his iPhone look) — NEEDS HIS ANSWER (his look only).
- Builder's call "picked squadron opens at its top" (c75-build-d.png) — to show him at the batch look.
- Chat 248's three readings (jump beats open-row scroll F64; "Users" entry keeps a typed search; a SANS-posted man still counts after his date) — NEEDS HIS ANSWER only if he corrects one; the second overlaps D3293 (A278's).

[MSQ-S2-U1-READS-LEFT]
- (a) account door names a sign-in before the squadron check — NOT BATCH 1 (database step, per the item); cheap, state/accounts.ts.
- (b) a refusal tells 149's admin a 142 man moves tomorrow — NEEDS HIS ANSWER, never put (searched "moves squadron tomorrow" in all rulings: none).
- (c) account id in short row's markup — NOT BATCH 1 (database step; demo data, D56).
- (d) DONE (rejudge4 §16–§19).
- (e) archived man given a move / man with a move archived — NEEDS HIS ANSWER, never put (no ruling found).
- (f) DONE (D3101, msq-s2-u6-d3101.test.tsx).

[MSQ-S2-NO-HOME-ROW] — NOT BATCH 1: before the database step; words to draw first (D1625); pinned as built.

[MSQ-S2-U6-LEADS]
1. Pass readings (D3101 taken whole, A, B, C1, C2, E) — NEEDS HIS ANSWER (named at his look; the narrower D3101 way ready, ~0.5 h, if he asks).
2. 12 drawing differences — DONE (D3170, as built).
3. iPhone look (Apple font, spring, keyboard, pinch, flick) — NEEDS HIS ANSWER (his phone only).
4. 375 at 200% — DONE (D3222: left as built).
5. Search box squeezed at 150–200% page zoom (older than U6) — NEEDS HIS ANSWER (a visible change: draw first, D1625); A278's files if built.
6. Does a jump's fold-opening move the page — WAITS on the batch's FULL walk.
7a/b/e/f/g (landing holds a scroll 1.5 s; landing re-taken across 821px; WebKit end-of-scroll; untested branch; test clock) — UNVERIFIED leads; WAITS on the FULL walk / a test. 7c SANS man counts — reading for his look (same as chat 248's). 7d tidiness — NOT BATCH 1 (tidiness audit, D486/D489). 7h smallest iPhone at 200% — NOT A FINDING (D3222 left it as built).

[MSQ-S2-U5-LEADS]
1. Browser tests — DONE (run red/green by chat 232; PR 826 green on da54f6671 and later pushes). STALE: priority line still says "the browser tests unrun".
2. Incoming from another squadron, "· to 150", etc. — NOT BATCH 1 (the Transfer step).
3. Pins flipped by the refused-press rule — answered in substance by D3101 (card 66); DONE.
4. R2-2's dropped Hunter case — for his look (minor); NEEDS HIS ANSWER only if he asks.
5 (first). GROUP_LIST / .od-mk tidiness — NOT BATCH 1 (tidiness audit).
6 (first). drawings count 4 vs world 3 — NOT A FINDING.
5–7 (added): DONE — D3098 (154d074d5), D3099 (48b74deff), D3097 (493523d20), D3100 (347209bca); N1 → D3101 DONE.
8. Give access / Add opens beside a changed row with no note — UNVERIFIED: D2821 says the first's typing is dropped with no note; whether the row is left open with its pick needs a test (A278's file if a fix).
9. Escape with "What each role allows" open closes the whole row — NEEDS HIS ANSWER (no ruling found; not put).
10. Leaving Users drops typing silently — NOT A FINDING (his own act, D2825; KR).
11. Squadron admin offered Suspend/Archive/Delete on a master admin's row — NOT BATCH 1 (database-step access design).
12. Leave War grid ends 2026 — not this area (Leave War).
13. Tidiness (PressAt.listed dead etc.) — NOT BATCH 1 (tidiness audit).
14. Walk-tool note (#toastEl by id) — READY TO BUILD, docs only (docs/walk-scripts.md), ~0.2 h, no risk.
15. Rows break a few letters a line at 200% zoom — NEEDS HIS ANSWER (visible; draw first); A278's files.
16. Top bar runs off screen at 150–200% — app-wide, not this area; first question why D1518's sweep missed it.

[MSQ-S2-U4-LEADS]
1. DONE (D3005/D3007, msq-s2-d3005.test.tsx).
2. Row opened near phone's foot out of sight — NEEDS HIS ANSWER (no ruling; not put); A278's files.
3. Escape in search shuts a filled Add form — NEEDS HIS ANSWER / check vs D2825 (not put).
4. "That did not save" with no reason — NEEDS HIS ANSWER (words, D2441; not put).
5. Plan holder offered Member on a 149 admin — NOT A FINDING: D2807 presumes a Plan holder may make a 149 admin a member (its Undo is what is refused); D2806 greys only "Admin".
6. Role tick reveals another squadron's sign-in kinds — NOT BATCH 1 (database-step access design) or a question; not put.
7. "…then pick 142." words; leaving drops open work — WAITS on step KR (section 1, D2825; the guard-rail census).
8. DONE (msq-s2-u5-model.test.ts, midnight case).
9. Saber's give/archive puts no line on Kestrel's bell — UNVERIFIED (check the bell register first).
10. = U3 lead 7.

[MSQ-S2-U3-LEADS]
1. Pressed heading jumps 225px at page's foot (now 6 folds) — READY TO BUILD: D2652 "the pressed heading does not move" settles it; no new look; A278's files (UsersPanel.tsx); ~3–4 h; risk none; his iPhone look after.
2. Filter button widens when lit — NEEDS HIS ANSWER (his look).
3. "Showing n of m" — DONE/changed by U5 (counts People's own men).
4. Add form with a changed fold row open — NEEDS HIS ANSWER (D2821 does not name the add form; not put).
5. "Edit on 142 →" by keyboard lands focus at page top — READY TO BUILD (focus to the landed row; no visible change); A278's files likely (UsersPanel/topstate); ~1–2 h; risk none.
6. Archived/deleted Plan lines open nothing, say nothing — NEEDS HIS ANSWER (words; rides [BELL-WORDS-CLEAR]/wording pass).
7. Save live with nothing to save on a master admin's short row — pinned for his look; NEEDS HIS ANSWER.
8. Kestrel's Role box live for a Plan holder — NOT A FINDING (D2807, as U4-5).
9. "Ask 142's admin to give him one first" shown to 142's own admin — NEEDS HIS ANSWER (Fable's words; not put).
10. Landing runs twice — NOT A FINDING (judged afresh, no access widened).
11. Heading held open on no rows over an unsaved pick — NEEDS HIS ANSWER (his look).
12–13. Keyboard after Cancel/Save, or a row closed by its draw — READY TO BUILD as its own job (a real-browser look first); A278's files; ~3 h; no risk.
14. Whole rows' wide gap before "· Pilot" — READY TO BUILD (match U3's short-row fix; tiny visible change, same look as short rows already approved); A278's files (UsersPanel/postout.css); ~1 h.
15. Add form stays open, emptied, after "Add person" — UNVERIFIED (check D2826 family rulings).
16. Tick over held heading — NOT A FINDING (filed fold behaviour).
17. Input window "Only Osprey or an admin can change this" to another squadron's admin — NEEDS HIS ANSWER (words drawn first; not put).

[MSQ-S2-U2L-LEADS]
1. Undo refusals in generic words — NEEDS HIS ANSWER (words, D148/D2441; not put).
2. "can't be undone" on a Redo, no name — NEEDS HIS ANSWER (rides [BELL-WORDS-CLEAR] / wording pass).
3. Two squadrons' midnight runs = two runs — NOT A FINDING (agent's reading of D2990, leave as built).
4. warNoticesReversed tidiness — NOT BATCH 1 (tidiness audit).

[MSQ-S2-D2826-LEADS]
1. Door says "Only an admin can add" to an admin — NOT BATCH 1 (database step makes it reachable; D994).
2. One-second mixed screen after a phone sleeps past midnight — NEEDS HIS ANSWER (no ruling covers the frame; not put).
3. Decision (j) has no road — NOT A FINDING.
4. Smaller looks: focus after judge's close (READY, ~0.5 h, A278's); Duty templates window across midnight swap (UNVERIFIED); STRAIGHT APOSTROPHE in "Only 149's own admins…" — READY TO BUILD: state/accounts.ts lines ~563, 569, 577 use ' where the app uses ’ (line 584 already curly); not A278's file; ~0.5 h with test strings; no risk; WebKit blue ring (likely test browser — UNVERIFIED).
5. (a) "Made a member: you moved to 150" to a master admin — NEEDS HIS ANSWER (look with a picture); (b) DONE (answered by the re-walk); (c) sign-in hint cut on phone — READY only with a drawing; NEEDS HIS ANSWER; (d) own row's greyed title vs D2634 — UNVERIFIED (check which words were ruled last); (e) change history omits role/View — UNVERIFIED (check rulings); (f) "Sync · slow" — NOT this area ([APP-SPEED]).
6. D2962's note in an unruled case — NEEDS HIS ANSWER (a reading of his words first, D2611; not put).
7. (a) tidiness — NOT BATCH 1; (b) words — NOT BATCH 1 (with lead 1, database step).

OTHER ITEMS NAMING ADMIN → USERS (S2)
- [SIGNIN-ADMIN-TOLD] (D2952) — READY TO BUILD, NOT BUILT (no line in accounts.ts/approve doors; perms.ts ~2668 comment still calls it "put to the owner"). Settled by D2952; nothing new drawn (existing "Made an admin · <who>" words, D1625 not triggered). Files: state/accounts.ts addAccount, the Approve doors, state/perms.ts (madeHere, acctLineViolation) — NOT A278's (unless an Approve door lives in UsersPanel — check). Risk: permissions + saved records (gate, bell line). ~3–4 h with a check.
- [UNDO-RECEIPT-REPLACED] — READY TO BUILD (fix described; no new words): ui/toast.ts + UsersPanel.tsx useOpenWorkJudged = A278's FILES; ~2 h; risk none.
- [U2-WORDS-TWO-QUESTIONS] (1)–(3) — NEEDS HIS ANSWER, never put (searched the option words in every rulings file: none).
- [U2-UNDO-SIGNIN-WORDS] — NEEDS HIS ANSWER / words pass (Fable's words, D2441).
- [ROW-STALE-PICK-UNDER-RAISE] — NEEDS HIS ANSWER, held by D994 (not put).
- [ACCT-TOLD-OTHER-LINES], [GATE-APP-ACTOR-DOORS] — NOT BATCH 1 (security review before the database step; D2955 — a forged/console road is no finding).
- [LW-UNDO-POSTOUT-MASTER-WORDS] — READY TO BUILD (words exist: "Only a master admin can do that"; leavewar/sync.ts, Matrix.tsx — not A278's); ~1.5 h; risk low (refusal words only).
- [USERS-PANEL-SPLIT], [USERS-JUDGE-THREE-COPIES] — NOT BATCH 1 (tidiness audit, D486/D489); both A278's files.
- [USERS-SWITCH-CLEARS-FILTER] (D3293) — A278's, being built tonight; excluded.

NOTES
- The one real unbuilt step of the section is U7 (and U8 behind it). Nothing in HANDOFF or OUTSTANDING tracks U7 as an item — the plan's table is its only home; every S2 block's "next" stopped at U6's rounds. It should be filed.
- Stale records: OUTSTANDING priority list still lists [MSQ-S2-FILTER-CLIPPED] (archived 1 Dec); [MSQ-S2-U5-LEADS] priority line says "browser tests unrun" (lead 1 says run); [PO-NEED-OUTCOME] priority line says "to build" (built 4 Dec, afbc75438); [MSQ-S2-U6-CARDS] priority line says R2's look to come (D3289 answered); [SIGNIN-ADMIN-TOLD] "after U2's fix round 12" — that condition has long passed.
- The plan's §21.2 table never marks U2L/D2826/U4–U6 rounds done in the table itself (only prose notes) — newer HANDOFF lines win.
- READY rows outside A278's files tonight: [SIGNIN-ADMIN-TOLD]; the curly apostrophes (D2826-4); [LW-UNDO-POSTOUT-MASTER-WORDS]; the walk-scripts note (U5-14). Everything else READY touches UsersPanel.tsx.
- Rough tally of points listed: ~105; DONE ~32, NEEDS HIS ANSWER ~30, READY ~11 (7 in A278's files), WAITS ~5, NOT BATCH 1 / NOT A FINDING ~22, UNVERIFIED ~9.


---

## 3. The bell, the first plan's screens, the posting sheet, the FULL check — the helper's report, whole

CENSUS 3 — the bell, the earlier screens plan, the posting sheet, the one FULL check
Read-only, on HEAD c9bfd9e7e (claude/msq-b1-rest-282 = the batch claude/msq-b1-screens-135; PR 826 OPEN). No file in the checkout changed.

PART 1 — THE BELL (Build 1 plan §21.3, steps BL0–BL5)

Headline: NEVER STARTED. No src/**/msq-s3-* test, no e2e/msq-s3-bell.spec.ts, no ui/DisplayPanel.tsx, no bell/S3 branch (git branch -r shows none), no HANDOFF block of its own; coordinator chat 193 (HANDOFF ~l.652): "S3 the bell: not started; it waits on S1's K6 and his go". No OUTSTANDING item of its own either (only the plan and the coordinator lines carry it) — a gap worth filing.
His go: D2731 (26 Nov, "All four as recommended") on the section's mock-up page https://claude.ai/artifact/5rP4f1UosQRLaWbmKcVu5k (source raptor-port/scripts/handpass/n191/page/body-s3.html, draw-s3.mjs, words-s3.mjs) — so the "page seen by him before build" condition is MET and the drawing is APPROVED. Q1–Q7 answered there (no Display card for a one-squadron bell; a switched-off squadron keeps its colours; Reset/listed squadrons/one starting colour/colour Save not an Undo step; Q4 an unsaved colour refuses a pick; Q5 each admin's own look puts out only his bell; Q6 report numbers grey; Q7 "Hunter · 142" in the signed line — a published-record change). Page line: people-accounts.md l.86, l.200, l.207.
Step 0 (fresh Fable read folding D2731 into §21.3, D2728): NOT DONE.

| Step | What | Its waits per plan → now | Status |
|---|---|---|---|
| BL0 | pins for bell, Help, badge, sign-off boxes | core's K0 → MET (withThird() in src/test-support/msq-world.ts, in batch) | READY TO BUILD after step 0. Adds nothing seen. ~2 h. Risk none |
| BL1 | number first on every line in its squadron's colour; Show buttons' colours; a name's home number | K6 → MET formally (merge 29e605484 "S1's K6 — the bell and the page door"); "home first" order → ANSWERED D2730 Q1, function exists (state/units-model.ts squadronOrder/bySquadronOrder), bell's Show row (state/bellsqn.ts) not yet re-pointed — BL1's job; two-number Plan line drawn → on the approved S3 page | READY TO BUILD, with one practical wait: D2825 (27 Nov) drops every refusal; S1's KR that takes them out (KR-2 951e0f927, K10-a 613f60be8) is on origin/claude/msq-s1-guard-6ae5e1 only, NOT in HEAD (51 S1 commits not in the batch). The bell door it reworks is the file BL1 sits beside (belltap.ts, topstate.ts) — start after KR lands or expect a second bring-in. Seen by people: yes, drawing approved (D2731). Files: ui/topbits.tsx BellList, state/belltap.ts lineSqnMark (today a grey mark, built by night job 4), bell CSS, state/bellsqn.ts. ~6 h. Risk none (display) |
| BL2 | Admin → Display: sections, "Squadron colours", sliders, preview, colours saved per admin, gate rule | every §19.13 reading → ALL ANSWERED by D2731 Q1–Q3, EXCEPT the guard one: Q4 "an unsaved colour change refuses a pick" is set aside by the LATER D2825 (27 Nov: nothing refuses for open work; open closes, half-typed dropped, no note). Later wins (D90): the reading to build is "an unsaved colour is dropped at a pick" — but it is a reading, so the step-0 Fable names it and it is put to him or confirmed (D2611). Finding 3 (Admin's left column) → U6 is in the batch (c088a91f0), so BL2 adds the Display entry to the list U6 draws from | READY TO BUILD except that one reading (NEEDS HIS ANSWER, small: "D2825 overrides Q4 — colour change dropped at a pick, yes?"; searched decisions-full, rules pages, archive, OUTSTANDING for colour/Display/refuse after D2825 — nothing). Drawing approved. Files: new ui/DisplayPanel.tsx + own store, ui/AdminPage.tsx (one entry), 15-admin-help.css, state/perms.ts (gate), undo/timeline.ts NOT_STEPS, people-settings-commit.ts, people-settings-wire.ts, LOGICAL_TO_BLOB; guard.ts row now probably moot under D2825. ~8 h. Risk: saved records + a permission (write rule) — security reader required. Note old [ADMIN-DISPLAY] (D161, "do not build without his go") is a different Display idea (fold defaults); D2731 is the go for this one |
| BL3 | badge as plain words where he only views; ☰ without its switch; "Hunter · 142" in sign-off boxes, browser list kept (D2646) | K5 → MET (in batch, c9c731105); D12's check of the signed box | READY TO BUILD. Not built: Shell.tsx #roleBadge still "Admin/Member". Seen: yes, approved (D2731 Q7). Read first: D3131 (3 Dec, Edit Schedule's sign-off boxes swapped, short words) and D3120 (AL chips on the Signed line) — later rulings on the same boxes. Files: ui/Shell.tsx, ui/Drawer.tsx, ui/html.ts, state/perms.ts mayViewAsMember. ~4 h. Risk: published record (Q7 changes the signed line) |
| BL4 | bug reports saved: one collection, "seen" records, no Undo step, gate, read rule | finding 2 (after U2) → MET (U2 in batch on his D2951); "whose look puts a bell out" → ANSWERED D2731 Q5 (each admin's own) | READY TO BUILD. Today state/reports.ts is in memory only (REPORTS array, one shared "seen"). Adds nothing new to see beyond the Q6 grey number (approved). ~5 h. Risk: saved records + permissions — security reader |
| BL5 | e2e/msq-s3-bell.spec.ts, drawing checks, records | checks lock | WAITS on BL0–BL4 and the lock. ~2 h |

Cross-checks with Admin → Users: V10 (Users) vs V38 (bell) and the coordinator's J1 — see Part 4.
Total per plan ~27 h. Model: Opus high builds (D2658), Fable step-0 and a fresh Fable on any new word (D2441); readers Astra + fresh Opus + fresh Fable + security reader on BL2/BL4.

PART 2 — THE EARLIER SCREENS PLAN (2026-11-22-multi-sqn-b1-second-half.md)

All seven steps were built on the batch branch on 22–23 Nov and FULL-checked: evidence raptor-port/docs/handpass/2026-11-23-msq-b1-second-half.md (walk on 74f0d8138, tier FULL), its re-walk 2026-11-23-msq-b1-fixes.md (ad6b7dc0d), the drawing check 2026-11-23-msq-b1-drawing-check.md, then 2026-11-24-msq-night-check.md. Files on HEAD: ui/SquadronMenu.tsx, ui/SquadronsPanel.tsx, ui/AccessScreen.tsx, ui/rolestable.ts, state/bellsqn.ts, state/noticeseen.ts, Login.tsx "Saved. Press Sign in again.", msq-admin-config.test.tsx.

| Item | Status |
|---|---|
| A edit rights follow the squadron | DONE (batch; walk §2 PASS) |
| B Schedules menu, board number, pages follow the pick | DONE |
| C Admin → Users by squadron | DONE then REPLACED — rebuilt by section 2 (U0–U6, D2730 and later; U6 FULL-checked, c088a91f0). Open there: [USERS-SWITCH-CLEARS-FILTER] (D3293, A278's files: ui/UsersPanel.tsx, Users filter tests) |
| D Request access asks the squadron | DONE |
| E Admin → Squadrons | DONE |
| F the bell (Show buttons, grey mark, own-account and posting-failed lines) | DONE as a first form; the coloured number and Display are §21.3 (Part 1) |
| G sign-in waits for the last save | DONE (D2322 words built) |
| §9 F1 Squadron config follows the squadron | DONE (D2317, test pins "Squadron config · 149") |
| F2 Tracker after a pick | DONE as D2318, then REPLACED by D2395 (Tracker follows the pick) → [MSQ-TRK-FOLLOWS-PICK], OPEN, a job of its own after [MSQ-VIEWONLY-TRK-ASK] |
| F3 own-account line words | DONE (D2319) |
| F4 no sign-in, no access | DONE (D2320, msq-users-row test) |
| F5 eight squadrons on an iPhone | DONE (D2321) |
| F6 shared-computer sign-in words | DONE (D2322) |
| §15/§16 F7 window greyed at a pick | REPLACED by D2403 then D2825 (refusals dropped; KR on S1, not in batch) |
| F8 request answered only by its squadron | DONE (D2324) |
| F9 bell tap toast, F10 Undo words | DONE (D2325, D2326) |

[MSQ-NIGHT-153-OPEN], point by point:
| Point | Status |
|---|---|
| (1) security F1 (open 142 input under a "149" bar, OIL list) | REPLACED — taken over by the guard (D2403), then D2825; S1's KR not in batch → WAITS on S1 |
| (1) security F2 (bell's OIL line; window records the input's own squadron) | PARTLY: K9 "+ Input on another squadron" and state/inputsqn.ts in batch; K10-a (holderOf, inputSqn holder-first) and the K10 root (K10-d, "stays OFF") only on S1's branch → WAITS on S1 |
| (1) leads: Leave War clash note, Inputs calendar's just-saved row | UNVERIFIED — need a red test on HEAD |
| (2) security F3 (bell line opened after the Tracker question though the right ended) | UNVERIFIED — no record of a fix; check against K6/KR |
| (3) Tracker press handling (Opus F1–F4, Astra 1) | NEEDS HIS ANSWER: the reshape plan (plans/2026-11-24-trk-press-reshape.md, "plan only, nothing built", read 3 rounds) holds Q1 Undo mid-drag, Q2 a drag taken from him, Q3 a key/press mid-drag (§3.5). No ruling found (searched decisions-full, rules pages, archive for "BFM-3", "press reshape", "being dragged", Tracker press/drag rulings after D2400). No record it was ever put to him. The 24 Nov patch commits (e692dec93, bfbacadf7, 1a3a61fe4) predate the plan and are not the reshape. Risk: saved data (chart). Then build ~27 h (plan §9) |
| (4) C2 Escape with the squadron list open over an Input window | UNVERIFIED; the case changes under D2825 |
| (4) A1 the Tracker question takes no keyboard focus | LIKELY DONE — d3b3f6224 "the pick's question takes the keys on the Tracker's own tab too"; confirm by test |
| (5) a throwing storage write reported as saved | UNVERIFIED (not the same as [SAVEFAIL-SAVED-NOTE]) |
| For him: B2 Tracker bar cuts "This change could not be saved." | NEEDS HIS ANSWER, drawn first; no ruling found |
| q10 failed-switch panel words | NEEDS HIS ANSWER (may be moot: the panel cannot be raised in this build) |
| q11 phone way back from a held Input window | likely MOOT under D2825 (nothing held at a pick) — confirm |
| q12 bell line marked read on Stay | NEEDS HIS ANSWER (recommended leave) |
| q1, q2, q7 Undo words | ANSWERED D2402 (24 Nov); built? UNVERIFIED — no src cites D2402; need a test of "Undid: Made a member, Plan of 149 ended · Hunter" |
| q3, q5, q9, red cut-off words outside the guard | NEEDS HIS ANSWER; no rulings found in D2396–D2449 or later; round 2 never put (D994 — his backlog questions wait until he asks) |

PART 3 — THE POSTING SHEET (§21.4, section 4)

| Item | Status |
|---|---|
| PS0–PS4, way C on the Leave War (D2653, D2732, D2659, D2660 Undo-post-out redesign, D2727) | DONE and LIVE — PR 852 merged into main 26 Nov (34c7a6afa); evidence handpass/2026-11-26-msq-s4-posting.md; e2e/msq-s4-posting-leavewar.spec.ts in HEAD |
| msq-s4-closing-201 (one notes commit 637b55fc9) | in the batch (HEAD), NOT on main — reaches main with PR 826 |
| [MSQ-S4-WALK-OLDER] (a) choices move as the sheet grows | READY TO BUILD — answered A, room for the longest line (D2809, recorded on the batch, page line leave-war.md l.129); "built on the next Leave War batch"; D2809 is not on main yet. Seen change: small, drawn as q17 and approved. ~2–3 h. Risk none |
| (b) master admin offered "Delete Saber?" | READY TO BUILD, small fix, no new look. Risk none |
| (c) one tap outside closes card and sheet | NEEDS a choice: small fix (lesson 19) or his word to leave it — no ruling found |
| (d) mixed focus rings, Tab/Escape order | READY TO BUILD, small fixes (D1646, D1771) |
| (e) smaller: ✕ named Cancel/Close; last rows under the sheet; stale card in a second tab (database step); one-frame "PO"; Approvals' amber words; WebKit window 35 px short | mixed: the two-tab one NOT BATCH 1 (database step); the iPhone one a look for him; rest small fixes |
| (f) tidiness: unused date prop, dead postout.css rules, old walk scripts | filed, not fixed (D489) |
| Read owed: the one-line stylesheet fix after the walk had no code reader | on the reads-owed list, his call |
| Not a fault: drag window turned posting has no way back to the range | his word if wanted |
J3 (the guard's roll-call with main in, after the posting sheet shipped) — see Part 4.

PART 4 — THE ONE FULL CHECK AT THE END (§21.6; J1–J3)

| Item | Status |
|---|---|
| The batch's one FULL check (scenarios by Astra + fresh blind Fable, Opus walk, three blind reads, security reader on part F) | NOT STARTED. HANDOFF S1 block: "None started". No evidence sheet; S2's per-step walks (U2L, U2 etc.) were explicitly "folded into the batch's FULL check" — so they are owed there too. Per-step FULL checks did run for D2826, U3, U4, U5, U6 (sheets 2026-11-29 … 2026-12-05) |
| What must be true first | S1 (core) wholly in the batch — K10 root, KR (refusals out, D2825), K11, K12 still on S1's branch; S2 in (it is, through U6d); S3 the bell built and merged (not started); main brought in. Group B goes to him when K12 lands (D2636) |
| J1 (a Plan line on Saber's bell: "149" and "142" each in colour) | WAITS on BL1 (bell not built) |
| J2 (V4c, V11b's refusals with the real pick's door) | likely MOOT/REWRITTEN under D2825 (no refusals) — WAITS on KR |
| J3 (the guard's roll-call with main in, after the posting sheet) | WAITS on S1's roll-call test landing with main in; PR 852 shipped, so its precondition is met |
| §21.6 question: FULL check and "merge live" after these sections, or after Builds 2 and 3? | NEEDS HIS ANSWER. Not answered: searched decisions-full, archive, rules pages for "Build 1", "Builds 2", "first build", "group B", batch merge/FULL wording — only D2636 ("Group b I'll answer after the first build"), which does not settle it. Coordinator chat 193 (HANDOFF l.684): "stays for him at the batch's end". Until answered, §1's three conditions for merging Build 1 alone stand (plan l.144) |

What "batch 1" comprises (plans/2026-11-17-multi-sqn-build-batches.md §3, [MULTI-SQN-DESIGN]): the squadrons foundation — steps 0–4 (units, homes, grants, identity by unit, rosterOf/inputsFor, Leave War and Tracker per unit, holidays) = PR 806, MERGED 17 Nov; steps 5–6 (Admin → Squadrons, Users' home/View/admin, Request access, the "142 ▾" menu, board number, print/export names; second demo squadron) = PR 826's second half, built 22–23 Nov; then Build 1 of the pick guard (sections 1–4) on the same PR. Batches 2 (detachments), 3 (borrowing), 4 (Transfer to Sqn, Post out from Admin → Users, D2634), 5 (whole-app check) are NOT BATCH 1.
Still open in batch 1 besides sections 1–4 (from the backlog): [MSQ-VIEWONLY-TRK-ASK] (D2637 build, member-view band words — partly overtaken by D2825), [MSQ-TRK-FOLLOWS-PICK] (D2395), [MSQ-TOPBAR-LIST-KEYS], [MSQ-NIGHT-153-OPEN] (above), [ROLE-BOX-CUT-IPHONE] (likely gone with S2's Role rebuild — UNVERIFIED), [MSQ-FIXREAD17-OPEN] (35 faults, his shape question first), [MSQ-FIXREAD10-LEFT], [MSQ-FIXREAD4-OPEN] (a fresh read owed), [MSQ-PLAN-AUDIT], [MSQ-FABLE-REVIEW], [SEED-UNDO-DROPS-ACCOUNT], [ACCOUNT-STATUS-TOLD]; D2220's lines to other squadrons filed for batch 2's page. Each needs its own check against HEAD before being called open — not done here.

Records that disagree: [MSQ-NIGHT-153-OPEN] and the priority list still describe refusals (D2403) and "fix before merge live"; D2825 (27 Nov) is newer and changes points (1), q11, J2 and BL2's Q4. The plan's §21.3 still lists a guard.ts row for Display — under D2825 that row is probably not needed.


---

## 4. The fix reads' fault lists — the helper's report, whole

CENSUS 4 — the multi-squadron build's open fault lists, checked against HEAD (claude/msq-b1-rest-282 = the batch), 5 Dec 26

Method: each item in OUTSTANDING.md read whole; its evidence sheets, plan and briefs followed; every fix commit named below confirmed an ancestor of HEAD (git merge-base --is-ancestor); test files and their it / it.fails / it.skip / it.todo forms read. No test was run (lock held elsewhere), so "FIXED" = the fix commit is on HEAD and the pinning test is a plain it(...), as last recorded green by its builder/host.

Headline: all five items are stale. Of the 35 in [MSQ-FIXREAD17-OPEN], 30 are fixed on HEAD; 1 is still open (A2's Tracker half); 2 may be closed but are unverified (K2, K3); 2 are held/not faults (A3, C10). [MSQ-FIXREAD4-OPEN]'s owed read was done the same day (fix read 5). [MSQ-PLAN-AUDIT]'s two questions were both answered (D2245, D2246). The only items that really remain: A2's Tracker half, a phone browser-test flake, three small checks that were never run, and Fable's unread areas (his call).

==== 1. [MSQ-FIXREAD17-OPEN] — the 35 (plan §1 maps each)

| Id | Plain sentence | Status | Evidence |
|---|---|---|---|
| R1 | A member was offered Move on his own refused bid; it said "moved" and nothing moved | FIXED | 19608876a; leavewar/multi-sqn-fixread17.test.ts (it). Its walk on screen not found in a sheet |
| R2 | A move, then a same-day move back, took a third squadron's right from a man who never moved | FIXED | Piece B 6a3ca222d; state/reshape-r2-move-back.test.ts (it) |
| R3 | A plain admin's Undo of his own move was refused | FIXED | Piece B; state/reshape-r3-undo-move.test.ts |
| R4 | A move could keep old View or Plan | FIXED | Piece B; state/reshape-r4-no-old-right.test.ts |
| R5 | A new squadron whose first admin moves tomorrow was refused in the gate's raw words | FIXED | Piece B; state/reshape-r5-first-admin-moving.test.ts |
| R6 | A member's own command could strip who-refused and when from his refused bid | FIXED | c0a856d83; state/reshape-r6-refusal-stamps.test.ts |
| K1 | A squadron's place date was never checked (back-dated place) | FIXED | Piece B; state/reshape-k1-place-day.test.ts |
| K2 | The gate let a write through when the actor's account was missing from memory | UNVERIFIED | Held for the database step (host's call). Very likely overtaken: U2 fix round 9 (481c0e6df, on HEAD) made the gate read the actor's row and people "only from the saved world" (state/msq-s2-u2fix9-gate.test.ts, R8-3 "master mark held only in memory"). Needs the proof r-k2 (briefs/2026-11-20-multi-sqn-b1-repro/) re-run on HEAD |
| K3 | Another squadron's man could be re-made as "new" through the in-memory people list | UNVERIFIED | Same as K2; fix round 9's S8-3 case ("resyncPeopleBaseline", the exact call the K3 proof uses) is pinned. Needs proof r-k3 re-run |
| K4 | Another squadron's blue/red answer could be written; Undo with 149 in view deleted the master's answer | FIXED | state/msq-k4-mission-role.test.ts (it, 6 cases incl. View/Plan); 8fac965bb |
| A1 | After a move the old war lost his row, the new one counted him from before he came | FIXED | e89c7833a; leavewar/msq-war-a1-a7.test.ts |
| A2 | A man signed in across his move day stayed on his old squadron's war and Tracker | OPEN (Tracker half only) | War and schedule move at midnight: 548f7426a, state/reshape-a02-midnight.test.ts. The Tracker case is still it.fails (line 49: "the Tracker too: loaded as Ranger on 15 Jul (142), it is 149's at 00:05 on 16 Jul"). His later D2405 (24 Nov) rules the cure: the app stops under a "refresh" note; look approved D2591. NOT built on HEAD (no such note in src). Filed with [MSQ-PICK-GUARD]. Risk: none of the four; a person sees it (a new note, already drawn and approved). Size: small-medium. Not A278's files |
| A3 | On a shared store, people made before the first boot belong to no squadron | NOT A FINDING now (held) | Host's call: the database step's first boot. Nothing reaches it today |
| A4 | One squadron's holiday reached another at the same place (day, OIL, bell) | FIXED | 40321d9ab; leavewar/msq-holidays-own-sqn.test.tsx, holidays-by-place.test.ts |
| A5 | Another squadron's postings ran only when one of its people opened the app | FIXED | 7ada453ba; state/posting-pass-every-squadron-gate.test.ts, leavewar/msq-war-a5-a6.test.ts |
| A6 | Admin → Users' "posting could not run" line read only the loaded war | FIXED | fe6b52c6c; msq-war-a5-a6.test.ts "A6 — the held posting's amber line shows whichever war is loaded" |
| A7 | 142's war still took a leave for a 149 day after the move | FIXED | D2243 Q3 answered (refused for everyone); f12c09d56; state/war-day-not-its-squadron-gate.test.ts, msq-war-a1-a7.test.ts, msq-fix2-a7-*.test.ts |
| B1 | A delete with the other squadron in view left him on that squadron's planning calendar | FIXED | 81092264c; state/delete-strips-other-calendar-gate.test.ts, leavewar/msq-merge-foreign-delete-calendars.test.ts |
| B2 | The guest switch worked only for 142 | FIXED (by removal) | D2239 removed the guest view; f031c157f; ui/reshape-b2-no-guest-switch.test.tsx, state/reshape-b2b-… |
| B3 | Last-admin lock judged on today at the door, every date at the gate — "That did not save" | FIXED | be0dc7e13; state/reshape-b3-lock-door-vs-gate.test.ts |
| B4 | Own-squadron pages would read the picked squadron's settings | FIXED | 3208bfe7e; state/memberfile-own-unit.test.ts, ui/reshape-b04-own-pages.test.ts |
| B5 | Undo of a blue/red answer after a pick left it stale | FIXED | state/msq-b5-role-undo.test.ts (it) |
| B6 | A new or emptied squadron could be left with no admin | FIXED | be0dc7e13; state/reshape-b6-squadron-without-admin.test.ts |
| B7 | "Request access" named no squadron; 149's admin saw a 142 request | FIXED | 55e61def4; state/request-squadron.test.ts, ui/msq-squadrons-panel.test.tsx "Request access asks the squadron" |
| C1 | A leave across a move was missing from the new squadron's Inputs list | FIXED | ea7fa94cf; ui/reshape-inputs-own-lists.test.ts |
| C2 | His own input after his saved move vanished from his own page | FIXED | same file; state/inputs-squadrons.test.ts |
| C3 | An ALL AVAIL meeting followed its filer's move | FIXED | His D2243 Q1 (stays on its squadron); state/reshape-c3-allavail-stamp.test.ts, msq-meeting-stays*.test.ts (232ddab1f) |
| C4 | "Free all day" and the frozen roster read today's squadron, not the day's | FIXED | a9b64251e; engine/reshape-c4-free-all-day.test.ts |
| C5 | Sign-off boxes offered today's people for every day | FIXED | His D2243 Q2 + D2245; engine/reshape-c5-sign-boxes.test.ts |
| C6 | People pickers offered whom the save refuses | FIXED | ui/reshape-c6-pickers.test.ts, reshape-c6-window.test.tsx (76c6d4c91) |
| C7 | Sign-out's reload could sign out the next person | FIXED (likely) | Built as D2205's M2: 38172a7d7, ui/signin-hold.test.tsx (the owed reload runs before the next person is signed in). The proof c-c07 itself was not copied into a test — re-running it would confirm |
| C8 | A week read by its squadron key was worked out as the squadron in view | FIXED | ff1eb12e1; engine/reshape-c8-stash-key.test.ts |
| C9 | The roster guard could not see a people walk inside a template string | FIXED | b526f2f45; engine/roster-readers.test.ts, inputsfor-readers.test.ts |
| C10 | The squadron filter slowed per-day readers (1.9× per edit at 4×40) | NOT A FINDING (a measure) | Host's call. The plan's re-measure after Piece A (§3.5) was not found in any sheet — owed as a measure only |
| C11 | Inputs page's Person filter and rows parted past his move's midnight | FIXED | ui/reshape-inputs-own-lists.test.ts "C11" |

Also in the item:
- "Found while drawing": a Delete posting set but not yet run did not refuse an Undo putting Havoc's approved leave back on a day after the posting date — UNVERIFIED (never checked; needs a test through the Leave War's Delete and Undo).
- Phase 3's owed list — all DONE: Admin → Data's clearing by the squadron in view (a2173a803, ui/msq-clear.test.tsx); the flying plan's holidays (09602d118); the no-default-day contract (ea7fa94cf); pickStandsOn (61d2926f5); the late mark by its own squadron's cut-off (7b5a53fea); the keyowner note rewritten; the evidence sheet's "cases carried by a test" filled. Only the optional ownPart "u" stamp is unchecked (it was marked optional).
Counts: FIXED 30 · OPEN 1 (A2 Tracker) · UNVERIFIED 2 (K2, K3) · NOT A FINDING/held 2 (A3, C10) · NEEDS HIS ANSWER 0. Plus one unchecked lead (Havoc).

==== 2. [MSQ-FIXREAD10-LEFT]

| Pt | Plain sentence | Status | Evidence |
|---|---|---|---|
| 1 (F) | A bell line dated minutes ahead (a clock set back) hides for those minutes once his right is removed | NOT READY — held for the database step | Host's call: the server's clock sets every line's time there |
| 2 | A war line's content (approved vs refused) is not checked by the gate | UNVERIFIED | Still true in code: leavewar/sync.ts warLinesOwed's own note says "What the line says beyond that (approved or refused) the change does not fix". Fix reads 10–11 narrowed it (owed by a real war change, signed by the actor). Never run red; would need a forged-command proof. Risk: permissions (forged command only), bell words |
| 3a | GitHub flake: date calendar "a glide caught, held still, then dragged" | FIXED (test) | 92983f24a on HEAD and main: setup scrolls 28 rows at once. The app question (do quick presses get lost on a slow PC) lives in its own item [DATECAL-GLIDE-TEST-FLAKE] |
| 3b | GitHub flake: Leave War phone "the pinned dates row follows…" | OPEN, READY | Nothing done since; test-only steadying (D87). Not known whether it still flakes. Risk none; nothing a person sees. Small. Not A278's files |
| 4 | A filer who moved and is again an admin is told (D2228) | FIXED | 16a566d88, aa96a9a0f; read by fix read 14 |
| 5 | Walk of the bell after fix read 13 | DONE | walked 20 Nov, 0 faults; the bridge walked with FR16, 0 faults |
| 6 | The code check could not compare against main | DONE | PR 817; 0e81a165c, ab701f941 on HEAD |
| 7 | A remote edit over a local saved row could make Undo restore a stale image | NOT READY — database step | Nothing raises a remote change today |
| 8 | Leave War still drew deleted Outlaw's row | NOT A FINDING | By design, D299 (checked chat 123) |
| 9 | Does the Balances page show a deleted man's OIL for his months (D299 "Goes: his OIL balance")? | UNVERIFIED | Never checked; no ruling or later item found |

Counts: FIXED/DONE 5 · OPEN READY 1 · UNVERIFIED 2 · held (database step) 2 · NOT A FINDING 1.

==== 3. [MSQ-FIXREAD4-OPEN]

| Claim | Plain sentence | Status | Evidence |
|---|---|---|---|
| 1 | An admin's own input skipped own-input rules on another squadron's days | FIXED | ebbd4aea6; state/multi-sqn-fixread4-admin-own-input.test.ts |
| 2 | A Redo put 149's "Bidding open" back on a man moved to 142 | FIXED | 5b8357f92; leavewar/multi-sqn-fixread4-bells.test.ts |
| 3 | Undo after a moved man read a war line removed it silently | FIXED (by ruling) | D2218 |
| 4 | The posting exception could delete an older run's line | FIXED | 5b8357f92; multi-sqn-fixread3-retract-moved.test.ts |
| 5 | Desktop click during the year fill ended the exact landing | FIXED | caba6a269, ae4c632a3, 44426c5c0 |
| Q | Moved admin's "taken back" line | ANSWERED | D2218 |
| Owed | "A fresh read of the claims 1–4 fixes and of 44426c5c0" | DONE — item is stale | Fix read 5's brief (briefs/2026-11-19-multi-sqn-b1-fixread5-brief.md l.11) reads exactly d1a61dd15..8c52cc73d (claims 1–4) and ae4c632a3..44426c5c0; Astra, a fresh Opus and the security reader, all whole (not on [NO-ASTRA-LIST]); its five finds fixed |

Counts: FIXED 5 · answered 1 · read owed: none. The item can be archived.

==== 4. [MSQ-PLAN-AUDIT]

| Part | Status | Evidence |
|---|---|---|
| (1) roll-call, (2) blind read, (3) walk | DONE | sheet docs/handpass/2026-11-20-msq-plan-audit.md |
| PA1–PA3, PB1–PB5, PC1, PD1, PE1, PH1, §19b R1, R3–R7, R11 | FIXED with the reshape | state/reshape-plan-audit.test.ts, -plan-audit-read.test.ts, leavewar/msq-war-pb1-pb2.test.ts, msq-holidays-own-sqn.test.tsx (PB3–PB5, O4) |
| R8 (may a Plan holder sign 149's boxes) | ANSWERED and built | D2245; engine/reshape-c5-sign-boxes.test.ts "R8 …" |
| R12 (last-admin words for a Plan-only squadron) | ANSWERED and built | D2246 (later narrowed D2806, D2816); state/reshape-piece-c-doors.test.ts |
| The two "questions found, not ruled" | ANSWERED | D2310 (Plan taken away without a move: lines leave at once — not built, filed [MULTI-SQN-DESIGN]); D2311 (archived/overseas end View and Plan; suspended keeps them) |
| PF1, PG1, PK1, §19b R2, R9, R10; access lines per squadron (D2241) | Filed elsewhere | [MULTI-SQN-DESIGN] / the Admin → Users section (PF1 and the per-squadron access lines are A278's files tonight) |

Counts: nothing open inside the item; it can be archived once its lasting facts are pointed to (plan §19, §19b, the sheet).

==== 5. [MSQ-FABLE-REVIEW]

| Part | Status | Evidence |
|---|---|---|
| (1) sign-in kinds table, its K1–K5 (not fix read 17's K's) | FIXED | 125564253 / a4e6eec35; state/signin-kinds-{proof,fixes,cells,gate}.test.ts |
| (2) ranked list + Fable's reads of #1 Leave War, #2 Inputs, #4 OIL | DONE | briefs/2026-11-21-msq-fable-never-read.md |
| Their findings | Placed by D2268 → [FABLE-READ-FAULTS], LIVE 22 Nov | OIL F1, Inputs F1–F4, LW F1 fixed; OIL F2 built (D2294); LW F2 (ids naming nobody) still it.fails in leavewar/fablelw-nobody.test.ts — NOT A FINDING for now: D2315 waits for the database step |
| Fable's shape notes on the Leave War (S1–S6: one "who may write" verdict, retired engines, ambient flags…) | NOT FILED | No backlog item names them. S5 still true on HEAD: lwUndo/lwRedo (leavewar/state/store.ts l.2012–2015) and balanceOf (engine/counters.ts l.171) still exported. Fable ranked "S5 — delete before the database step" |
| Read #3 (screens' guards per sign-in kind) | UNVERIFIED | The table and its pinned cells exist; whether Fable read the screen code named in that brief is not recorded |
| Reads #5–#12 (Edit Schedule and amendments, Tracker, Undo before the reshape, Medical, SANS calendar, export and print, the rules engine's ~1,900 non-port lines) | OWED — his call | Never read by Fable under this item; D2259 / D1934: wider Fable reads on his word |
| (3) report to him | DONE | the findings went to him; D2268 placed them |

==== 6. [NO-ASTRA-LIST] — the multi-squadron lines (12)

| Line | What it went without | Covered later? |
|---|---|---|
| Night 18–19 Nov, job 2's twelve fixes | Sol 6.1 (his call); reads of fix read 3's fixes | Fix read 4 read fix read 3's fixes (Astra + Opus) — the second half is done; Sol stays his call |
| Fix read 8 (69a5bdb1d..f15bc3fa4) | Astra full | FR9 re-read it; Astra stopped there too — not covered by Astra whole |
| Fix read 9 (69a5bdb1d..ae1af3806) | Astra and Sol full | Not covered by them; "his to call" (security wording in brief) |
| Fix read 10, 11, 13 | Astra full each | Each "owed to the next read", which Astra also did not finish, except FR12 (whole) |
| Fix read 14; the core read (perms, notices, units at 7dbc13fd0) | Astra full report (partial, D2232) | The reshape's phase 4 read (22 Nov) had Astra whole on its shares of the reshape at 07c97a3ec, which rewrote much of those files; whether that covers the earlier ranges is unverified |
| Admin → Users U2 fix rounds 8, 9, 11, 12 (29 Nov) | Astra's code read (stopped by its service) | D2953: not run again; stands partial. Later U2L fix reads had Astra whole on later code |
Owed by his rulings (D761, D1734): the list is put to him to call or drop — none is called by the agent.

==== 7. Every msq-related expected-fail / skip / todo test on HEAD

- state/reshape-a02-midnight.test.ts l.49 it.fails — A2's Tracker half (OPEN, above).
- leavewar/fablelw-nobody.test.ts l.46, l.50 it.fails — Fable's LW F2, ids naming nobody (waits database step, D2315).
- leavewar/allavail-sans-posted.test.ts l.371 it.fails — [FABLE-READ-FAULTS] (m): SANS posting, hand untick, archive later → he drops from earlier crowds; waits his word.
- leavewar/fable-r4b.test.ts l.125 it.fails — [FABLE-READ-FAULTS] (s): SANS posting dated before a hand tick; filed.
- ui/msq-guard-asis.test.tsx P4, P10, P12, P18 it.todo; ui/msq-guard-doors-undo.test.tsx l.431, msq-guard-doors.test.tsx l.376, msq-guard-input-sqn.test.tsx l.100 it.todo — the guard rail's unwritten pins, not faults of these lists.
- ui/msq-s2-page.test.tsx l.621 it.skip — waits for section 1's KR to land (Admin → Users, A278's area).

==== Totals across the five lists

FIXED/DONE: FIXREAD17 30, FIXREAD10 5, FIXREAD4 all 5 plus its owed read, PLAN-AUDIT everything inside it, FABLE-REVIEW parts 1–3  ·  OPEN, READY: 2 (A2's Tracker refresh note; the phone pinned-row flake)  ·  NEEDS HIS ANSWER: 0  ·  UNVERIFIED: 6 (K2, K3, the war line's content, the Balances check, the Havoc Delete-posting lead, Fable read #3)  ·  NOT A FINDING / held for the database step: 6 (A3, C10, FR10 pts 1, 7, 8, LW F2)  ·  his call: Fable reads #5–#12, the Astra reads owed  ·  unfiled: Fable's Leave War shape notes S1–S6.

Recommendation for the records: archive [MSQ-FIXREAD4-OPEN] and [MSQ-PLAN-AUDIT] (nothing left inside); shrink [MSQ-FIXREAD17-OPEN] to A2's Tracker half (point to [MSQ-PICK-GUARD]/D2405), K2/K3 to re-run, the Havoc lead; shrink [MSQ-FIXREAD10-LEFT] to points 1, 2, 3b, 7, 9; file Fable's S1–S6.


---

## 5. The smaller open items, and the batch against main — the helper's report, whole

CENSUS 5 — the multi-squadron build's smaller open items (read-only; checkout plan-banner-241-479b24, HEAD = the batch claude/msq-b1-screens-135; 5 Dec 26)

A. THE BATCH BRANCH AGAINST MAIN
- HEAD is 1,185 commits ahead of origin/main and 43 behind.
- Last bring-in: a89b480b5, 4 Dec 26 18:51 (chat 272), main at e9c81160d (4 Dec 16:45), after the renumber of four clashing rulings (6a5e70afe).
- Since then main gained: pull request 895 ([BANNER-OLD-FINDS], chat 271, merged 4 Dec 16:35 UTC = 5 Dec 00:35 local) and the coordinator's notes pull requests 897–900.
- main's side changes 9 source files. 6 of them the batch also changes (overlap):
  raptor-port/src/engine/hooks.ts (4+/3-), state/sched-commit.ts (1+/1-, a comment), ui/DraftsModal.tsx (25+/10-), ui/Shell.tsx (25+/3-), ui/interactions.ts (26+/2-), ui/scheduler/09-week-responsive.css (3+).
  All six come from pull request 895 alone (the look banner's keys ring, the phone week's room after Sunday, View-only's day drop-down keeping the keys, the plans rename window's refusal batched into one toast). Chat 271's own commit says it left toast.ts alone "because the multi-squadron batch rewrites the same lines" — expect real clashes in hooks.ts (HOOKS.toastBatch) and Shell.tsx; DraftsModal.tsx's rename-window changes are the biggest.
  Main-only (no overlap): main.tsx, ui/floatwin.ts, ui/scheduler/03-week.css.
  No overlap in UsersPanel.tsx or the Users filter tests (A278's files).
- [MSQ-BATCH-BRING-MAIN] itself is ARCHIVED (30 Nov); the standing rule is D3003 (bring main in every day or two, a section chat brings the batch in before its next step). The batch's pull request 826 is still OPEN.

B. THE TABLE (item | point | status | evidence)

[MSQ-VIEWONLY-TRK-ASK]
| (1) D2637/D2388: a pick of a View-only squadron asks about unsaved chart edits | DONE, not archived | tracker/app/core.js 122–138 "Save them before switching…"; tests tracker/msq-bell-input-ask.test.tsx; commits 643b6b9d9, abbc59732; item says "archive when 826 merges" — 826 still open |
| (2) D2389: the member-view band "Member view." / "Switch back to the admin view…" | DONE, not archived | state/typing-hold.ts 73 |

[MSQ-TRK-FOLLOWS-PICK]
| D2395: the Tracker follows the pick, the two sign-out bands gone | DONE, not archived | state/msq-trk-cover.test.tsx header (bands gone, follows-pick test tracker/msq-trk-follows-pick.test.tsx); the old band text appears only in that test's comment; archive waits on 826 |

[MSQ-TOPBAR-LIST-KEYS]
| The two key faults (focus to the ticked row; Shift+Tab closes the list) | DONE, not archived | 3bb064f22 |
| The tidiness notes (D489, filed not fixed) | WAITS — tidiness only, no ruling asks a build; for the one tidiness audit before the database step (D486) | still true on HEAD: perms.ts 410–414 pageOffered → viewOnlyPick recomputes menuSquadrons per call; Drawer.tsx 220 the squadron line wears drawer-acct; the "spare" variable is no longer in SquadronMenu.tsx (that note may be stale — UNVERIFIED where it went) |

[MSQ-PICK-GUARD] (state only)
| The item's text | STALE — its newest block is chat 175 (25 Nov) "nothing built" | HEAD has the guard rail's section 1 (K0–K8, 14 msq-guard-*.test.tsx files) |
| The refusals ("Blocked:" notes) | NARROWED by D2825 (27 Nov): refused nothing for an open window or half-typed work; "Not saved" still stops until Retry (D2594); the Tracker's question stays | full row D2825; the record still describes refusals |
| The removal step "KR" | IN PROGRESS, OFF the batch: KR plan ab11fd033; KR-1a (df9f606d9) and KR-2 (951e0f927) are on origin/claude/msq-s1-guard-6ae5e1, 51 commits not on HEAD, last commit 1 Dec (chat 227 handoff); KR-3 held for U2; KR-1b brief written, not built | another helper has the steps |

[MSQ-SAVE-GIVEUP-DB]
| The give-up after a set time, and the cluster (Retry, Logout, "Leave site?") | WAITS — the database step (D2742; a save cannot hang in today's browser store) | item text; no later ruling found |

[MSQ-MIDNIGHT-CLOCK]
| (1) Roll-call of every window open at a man's own midnight move | WAITS — the Transfer step (batch 4) | item "Place" |
| (2) Which clock decides "today" | Trusted time ANSWERED by D2264 (the server's time read at sign-in); the build WAITS for the database step; the place time zone question WAITS for the detachments batch's design (batch 2) | state/units.ts todayIso still uses the device clock (as expected) |

[MSQ-S4-WALK-OLDER] (all older than the batch, all also on main)
| (a) The posting sheet keeps room for its longest line | READY TO BUILD — D2809 settles it (a departure from the approved drawing D2732 taken on purpose; he chose from pictures, question 17). Changes what he sees slightly; no new drawing needed by D2809's own words. Files: the Leave War's posting sheets and ui/postout.css. About 2–3 hours. Risk: none. Its place: "the next Leave War batch" | no D2809 in raptor-port/src |
| (b) A master admin offered "Delete Saber?" | READY TO BUILD (small; removes a card that can't succeed — nothing new to see). About 1 hour. Risk: none (the Delete already refuses) | state/accounts.ts 1272 still holds the refusal; whether Post out still raises the card UNVERIFIED on HEAD |
| (c) One tap outside closes the card and the sheet together | PROBABLY DONE by D3225's build (a press off any question card closes it as its Cancel, the press reaching nothing else — ui/AskCard.tsx useOffCard, on HEAD) — UNVERIFIED for the posting sheet's own card | if that card is not an AskCard, it stays READY TO BUILD under lesson 19 |
| (d) Mixed focus rings, Tab order, Escape on the posting sheets | READY TO BUILD (small; the cyan ring is ruled, D1646, D1771). About 2 hours | not checked line by line — UNVERIFIED |
| (e) Smaller: ✕ named "Cancel" vs "Close"; last rows under the sheet on a phone; stale card in a second tab; one-frame "PO"; Approvals' amber words into the LL box; WebKit window 35 px short | mixed: the second-tab one WAITS for the database step; the screen-reader name is NOT A FINDING by D3071 (no screen-reader words from now); the rest READY TO BUILD small, the phone ones need an iPhone look | item text |
| (f) Tidiness (unused date prop, two dead CSS rules, old walk scripts pressing postout-place/postin-place) | WAITS — tidiness, filed not fixed (D489) | scripts/handpass/ab/rw-w3-03-postings.mjs 61 still presses postin-place |
| "Not a fault": no way back from a drag-window posting to the range's leave buttons | NEEDS HIS ANSWER only if he wants one; recorded for him, not yet put | item text |

[MULTI-SQN-VIEW-ONLY-TABS]
| D2381–D2384: a View holder sees only View-only Sched and Help; the ☰ menu's TALON drop-down | DONE, not archived | perms.ts 409 VIEW_ONLY_PAGES; ui/msq-view-only-menu.test.tsx; FULL check closed 13841f8b8; place "before 826's merge live" |

[MULTI-SQN-DESIGN] (the umbrella)
| What it says is built | Its own text stops at 22 Nov (chat 138: batch 1's second half planned, steps A–G). On HEAD steps A (edit rights by squadron), B (the Schedules menu / View-only tabs), C (Admin → Users, U1–U6), F (the bell lines, acctlines.ts) are built; D/E/G not checked by me — UNVERIFIED | the item is stale |
| Order | Batches (D2190): 1 squadrons foundation (in progress, 826) → 2 detachments → 3 borrowing and shared waves → 4 Transfer to Sqn and Post out from Admin → Users → 5 whole-app check; each batch's mock-up shown to him before it starts (D2188) | full rows |
| Round 3's open questions Q2, Q3, R1, R3; the borrowing rule D2332; the Plan audit's step-5 points P1 (picture 1c's words), P2 (a shared place's time zone), P4 (two questions) | WAIT — batches 2/3, put to him with each batch's design | item text; Q2 probably overtaken by the built Schedules menu — UNVERIFIED |

[TRAFFIC-PERM-MSQ5]
| The Traffic window's edit check | Code DONE on HEAD: ui/Modals.tsx 121 airEditable uses canEditSched() = maySchedEditPage() (state/auth.ts 44) | — |
| The View-only admin test the item asks for | READY TO BUILD — a test only, about 1 hour, risk permissions (a test, no change). Also note: a View holder can no longer reach Edit Schedule at all (D2381), so the case is doubly closed | no such test found among the traffic tests |

[ACCOUNT-STATUS-TOLD] (D2251)
| A man told on his own bell when his access changes | DONE on the batch (step F), not archived — the record still says "draw first, then build" | leavewar/msq-acct-lines.test.ts, state/acctlines.ts, commit 6945accb5 and later; drawn on docs/mock/2026-11-22-msq-b1-screens f3a/f3b |

[SIGNIN-ADMIN-TOLD] (D2952)
| A man given a new sign-in as an admin is told "Made an admin · <who>" | READY TO BUILD — D2952 settles it; existing words, no drawing (D1625: nothing new). Its precondition, U2 fix round 12, is done (6af2aca1a). Files: state/accounts.ts (addAccount, the Approve doors), state/perms.ts (madeHere, acctLineViolation, the comment at 2660–2670), msq-s2-u2fix9-gate.test.ts re-pointed. Not UsersPanel.tsx. About 3–4 hours. Risk: PERMISSIONS (the commit gate) — FULL check with the security read | perms.ts 2668 "THE KNOWN CASE, not closed here" |

[SAVEFAIL-SWITCH-SIGNIN]
| The ?savefail switch no longer gets past sign-in | READY TO BUILD (a test switch; nothing he sees in real use). About 2 hours. Risk: saved records (the sign-in waits on the last person's pending save, D2205 — touch carefully) | no fix commit after 27 Nov; a sibling filed 4 Dec, [SAVEFAIL-SAVED-NOTE] |

[TRACKER-PINCH-LISTENER-LEAK]
| The Tracker chart's window listeners never removed | READY TO BUILD — no ruling needed, nothing he sees. tracker/app/core.js 4171 enablePinchZoom: window listeners at 4241, 4332, 4333, never removed (the el.__pinch guard is per element). About 2 hours. Risk: none (Tracker; its own small job) | code on HEAD |

[MIDNIGHT-UNDO-REFUSED]
| Should the midnight run's own writes block an Undo? | NEEDS HIS ANSWER — not yet put; held under D994 until he asks for the backlog's questions | no ruling found by subject (searched "midnight" + "Undo" in the full rows; D148 and D2593 are the general rules, neither answers the app's own write) |

[ROW-STALE-PICK-UNDER-RAISE]
| Should an open Users row refuse a pick made before another admin raised the same right? | NEEDS HIS ANSWER — not yet put (D994); reachable only at the database step | touches UsersPanel.tsx (A278's files) |

[KR-Q1-HELD]
| What Redo / an OIL card / a no-words press says while a save has failed | NOT A FINDING TODAY — no button reaches them; held, put only if one becomes reachable | item text |

[XFER]
| Transfer with all his data; D2842, D2845–D2847 (upchits, leave, Tracker course at a move); D2634 postings on Admin → Users | WAITS — batch 4 (Transfer) and the database step; each drawn first | item text |
| D3304 (5 Dec): Outgoing tag says "to 149" | another helper's ([MSQ-S2-U6-CARDS]) | — |

C. NOTES
1. Five items here are built but still listed open because the batch's pull request 826 has not merged: VIEWONLY-TRK-ASK, TRK-FOLLOWS-PICK, TOPBAR-LIST-KEYS (its two faults), MULTI-SQN-VIEW-ONLY-TABS, ACCOUNT-STATUS-TOLD. They archive when 826 merges (the tidiness half of TOPBAR-LIST-KEYS should be split off first, so it is not lost).
2. Stale records: MSQ-PICK-GUARD (stops at 25 Nov; D2825 since removed the refusals), MULTI-SQN-DESIGN (stops at 22 Nov), ACCOUNT-STATUS-TOLD ("draw first" — built), TRAFFIC-PERM-MSQ5 (code already moved).
3. Ready to build unattended (no new drawing, no answer needed): SIGNIN-ADMIN-TOLD (permissions — FULL check), TRAFFIC-PERM-MSQ5's test, TRACKER-PINCH-LISTENER-LEAK, SAVEFAIL-SWITCH-SIGNIN, MSQ-S4-WALK-OLDER (a), (b), (d). None touches UsersPanel.tsx.
4. Waiting on him: MIDNIGHT-UNDO-REFUSED and ROW-STALE-PICK-UNDER-RAISE (both held under D994, never put).
5. The bring-in would meet pull request 895's six files; chat 271 expected the toast-batch lines in hooks.ts to clash.

