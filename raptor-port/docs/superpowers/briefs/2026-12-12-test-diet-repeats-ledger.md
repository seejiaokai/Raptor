# [TEST-DIET] the repeats ledger — chat 366, 12 Dec 26 (his D3950)

The corrected plan's §6 applied (`../plans/2026-12-11-test-diet-plan-corrected.md`): a test case goes only when all three
proofs hold — **the map** (every check of the case to go has an equal or stronger twin in a case that stays, at the
same point, by the same or a more real route), **the break check** (the app broken on purpose in this copy; both fail,
the kept case at its matching check) and **the records** (every ruling it names carried over). **Nothing is removed
before his word.** Branch `claude/test-diet-repeats-350`, app as at `f42417b26` (= `main` `b062753a2` + notes).

## How the candidates were found (nets, never proof)

- **(a) The same title in two or more files:** 38 titles in 24 file groups (the first plan counted 27 with a shorter
  title floor). Script: `D:\raptor-work\366-test-diet-repeats\net-a.mjs`, output `net-a.json`.
- **(b) A header that says it repeats another file:** nothing new — every hit was "harness the same as…", "mirrors the
  shape of…" or a file saying it does *not* repeat another.
- **(c) Browser cases using nothing only a browser has:** `e2e/step4-leavewar.spec.ts`.
- **Never removed, set aside first:** the two canaries; the 15 test files the register names
  (`docs/held-by-tests.md`); the 385 test files the multi-squadron chats' unmerged branches change
  (`msq-b1-screens-135`, `msq-s1-guard-340`, `lw-return-search-353`, `msq-s3-bell-next`,
  `squadron-switch-filter-clear-0b5a3c` — union of `git diff --name-only origin/main...<branch>`); the 728
  (`reference/`). No case below is the failing-first test of a fault he found (§7.11 searched by every reader).

## Who did what

- **Proof 1, twice, each blind to the other:** four fresh Opus helpers, read-only, one area each; and Astra (GPT-6.3
  Astra, named in the call — the log shows `model: gpt-6.3-astra`) on an exported copy of `f42417b26` with this
  branch's handoff block taken out, at his word ("Yes, start Astra", 12 Dec 26). Reports whole, outside the project:
  `D:\raptor-work\366-test-diet-repeats\proof1-{scheduler,engine-state,leavewar,browser-step4}.md` and `astra-proof1.md`.
  Where they differed, the stricter reading is taken and each of Astra's claimed gaps was reproduced by a break
  before it was believed (below).
- **Proof 2, by the host** in this copy, one break at a time, the app file restored by `git checkout` after each and
  checked unchanged (`break.mjs`; specs `specs-*.json`; each run's full result `breaks/<label>.json`), 20 breaks in all.
  Where a fix commit exists it no longer reverses on today's code (`git apply -R --check` failed for each tried), so
  every break is hand-made and named here, as §6 allows. A break that fails only the case to go is a gap in the kept
  case; one that fails only the kept case shows the kept case is the stronger.

## The ledger

Times are each case's own time on his PC (Vitest's per-case figure), set-up excluded.

| # | Case to go | Kept case | Verdict, both readers | Breaks — where each failed | Rulings | Before it may go | Time |
|---|---|---|---|---|---|---|---|
| 1 | `src/engine/sans-notimes-offer.test.ts` "a man who is not SANS is never asked" (under "D2585 — left as they are") | `src/engine/sans-notimes-strike.test.ts` same title (under D2573) | **REPEAT** — the same data, call and check | everyone SANS: to-go :147, kept :76 · the SANS gate and the no-times check both open: to-go :147, kept :76 | to-go sits under D2585 (named by many other cases of its file); kept under D2573 | D2585 named in a comment on the kept case | 4 ms |
| 2 | `src/leavewar/multi-sqn-fixread16.test.ts` "(control) his own refused bid cleared off the day: allowed" | `src/state/reshape-r6-refusal-stamps.test.ts` same title | **REPEAT** — harness copied whole, the same call and input | the gate refuses clearing a decided bid: to-go :203, kept :113 · the gate refuses any bid leaving the day: to-go :203, kept :113 | none either side | nothing | 34 ms |
| 3 | `src/engine/rules.test.ts` "a value outside its bounds is refused" | `src/ui/logic.test.tsx` same title (types 3h into the Logic page as an admin; register file, kept) | **NEAR** — the kept case never checks that "3h" reads as exactly 180 minutes | crew rest's floor 240→120: to-go :39, kept :257, :265 · "Nh" read a minute long an hour: to-go :38, kept :239, :254, :265 · the page's floor check removed: kept only · **"3h" alone read as 179: to-go only (:38)** — the gap | none either side | one line in the kept case: "3h" reads as 180 | 0 ms |
| 4 | `src/engine/rules.test.ts` "reset restores the standard exactly" | `src/ui/logic.test.tsx` same title (presses the real Reset) | **NEAR** — the kept case's strip leaves out the text setting, and its "switch on" comes from the case before it | Reset leaves the switches: to-go :54, kept :386 · the Reset button does nothing: kept only (:385) · **Reset leaves the In-time words changed: to-go :55, the kept case passes** — the gap | none either side | the kept case sets its own starting state and checks every setting is standard (two or three lines) | 0 ms |
| 5 | `src/leavewar/ui/creditdoor.test.tsx` "does not churn: a second pass over the same day writes nothing new" | `src/leavewar/oil-award-add.test.ts` same title | **NEAR** — the kept case makes the award without checking it was accepted, and never compares the award's own details | a confirmed pass drops the day's award: to-go :356, kept :122 · every pass rewrites: kept only (:120) · **the pass changes the award in place: to-go :356 only** — the gap | none either side | two lines in the kept case: the award is accepted; the award's details are unchanged after the second pass | 5 ms |
| 6 | `src/state/msq-undo-worlds.test.ts` "his 142 war step after his move to 149…" | `src/state/midnight-swap-undo.test.ts` same title | **NEAR** (the helper read REPEAT; Astra NEAR) — the older checks the war loaded *after* the sign-in back-and-forth, the newer only before it | midnight swap switched off: newer only (:61) · a squadron step's stamp always holds: older :151, newer :73 · **a sign-in that swaps the war back (the plan's named break): newer only (:70)** — the newer is the stronger | D2160 both | one line in the newer case: the war is still 149's after the sign-ins | 97 ms |
| 7 | same file, "his own leave filed at 23:50 is undone after midnight…" | same title in the newer file | **NEAR** (helper REPEAT; Astra NEAR) — the older checks the permissions' reading of the squadron and sets his member role before Undo | midnight swap off: newer only (:84) · an input stamped with a squadron: older :164, newer :86 | none | one or two lines in the newer case: the squadron the permissions read, and his role | 146 ms |
| 8 | same file, "Fable 4: in 149 the filing's Undo is blocked for good…" | same title in the newer file | **NEAR** — "the edit wrote 142's war too" and the late squadron check have no twin; Astra asks that the Leave War role on each side be checked equal | midnight swap off: newer only (:114) · stamp always holds: older :197, newer :117 · "never unreachable": older :197, newer :117 · input stamped: older :197, newer :117 | none | two lines in the newer case, and the role checked | 213 ms |
| 9 | same file, "Fable 4 for an admin with Plan of 142 after his move…" | same title in the newer file | **NEAR** — "the grant is the master admin's step, not his" and the late squadron check have no twin | midnight swap off: newer only (:136) · stamp always holds: older :228, newer :136 · input stamped: older :228, newer :136 · sign-in swaps the war back: newer only (:136) | D2160 both | two or three lines in the newer case | 191 ms |

**Together:** about 0.7 s of test time, 9 cases, no whole file. Their worth is fewer tests to look after, not time.
**Ready now:** 2 (rows 1–2). **Ready once lines are added to the kept case**, in an earlier commit, then the breaks run
again: 7 (rows 3–9). In every case the break check found no break that the case to go catches and a *strengthened* kept
case would miss — but the strengthened cases do not exist yet, so the breaks are run again on them before anything goes.

**Which way round** (both copies are the same case, so either could stay — the readers split, the host decides): row 1
keeps the strike file's copy, because a regular never being struck is the control of D2573, the ruling that struck
untimed SANS seats (Astra would keep the offer file's; either way the kept one names both rulings). Row 2 keeps the R6
file's copy, because R6's refusals only check "refused", so its describe needs an "allowed" control to show the gate
does not refuse everything; the other file's refusals name the reason (Astra would keep the other file's).

## Not repeats — the shared title only (both readers agree)

The Inputs and SANS settings windows (two windows, each its own guard); the flight-number mark vs the peek (different
drawing); "the Scheduler Board: the same" (two different faults); the faster-search self-check; day vs duty templates;
cancel reasons vs stores; the Leave War's day step vs the schedule's week step; the SANS "same words" pair (different
starting state); placeholder rule vs picker; the group filing door vs the hand-called rule; the three "every allowance
says why" tables; the three Tracker id upgraders; credit removed outright (different route); the two "quantity cannot
be read" windows; "refuses a range that ends before it starts" (two guards); "survives a reload" (two features); the
double-tap guard's three windows; "Escape closes it" (two components); "draws a half day as half" (the engine case alone
holds the afternoon half day — kept); the two canaries (never removed).

**The browser net:** none of the 17 browser cases of `step4-leavewar.spec.ts` is a repeat (both readers). The closest —
"the member files leave over their own bid" and "BUG: an overnight leave does not block a medical" — each files through
the real Inputs window where its unit twin calls the store: a less real route, so the map fails. Neither "BUG:" case is
his find (the scenario tester's, 20 Sep 26).

## Side finds (not removals — filed, not fixed)

- `src/engine/cxreasons.test.ts`'s "survives a corrupt JSON string without throwing" passes even if the loader never
  falls back: nothing changes the list before the load (the stores file's twin changes it first, and says why).
- `src/leavewar/multi-sqn-fixread16.test.ts`'s "(control) a new pending bid of his, placed now: allowed" checks that the
  gate *refuses* it (`not.toBeNull()`): its title and its check disagree — one of the two is wrong.
- `e2e/step4-leavewar.spec.ts`'s "clearing leave after a posting-out: LL with the PO tag…" — its title still names the
  PO tag its checks (rightly, D1728) say is not shown (Astra).

## The reads of this ledger

(to come: Astra 6.3 and a fresh, blind Opus, each blind to the other — D3471, medium risk: removing tests)
