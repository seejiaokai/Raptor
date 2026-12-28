# C10 (his D4637), redesigned: a Plan holder made a master admin goes on counting

Read at `f385764e26` in `D:/raptor-work/622/c10/read-opus`. Paths are under `raptor-port/src/` unless said. Names: Saber, master admin of 142. Ranger, 142's admin and 150's first admin. Hunter, 142's admin. Kestrel, 149's admin. R = "Ranger is 150's last admin. Make another admin of 150 first." H = the same with Hunter.

**What was run:** the planner's prototype (plan A) and then this design's rule, each put into my copy and pressed through the app's own doors; 26 nearest test files with this design's rule in, one at a time, all green; `npx tsc -b`, no error in the app's files. No browser, no full suite. Logs and probes: end of this page.

## 1. The IMPORTANT findings, judged

| Finding | Real? | Why |
|---|---|---|
| Opus 1: a Delete posting saved ahead, the man then made a master admin, stays silent on the bell | **Real, and on today's app** | `leavewar/sync.ts` 3390, 3460 and 3705 skip the bell whenever `lastAdminLock(id)` is not null, whatever reason was said; `deleteBlocked` says the master admin's sentence first. Today: a squadron's only own admin (Kestrel). C10 adds Ranger. Read in the code, not run. Cured in commit 3 |
| Opus 2, Astra 8: the tests are written after the rule; "fails today" is wrong; eight tests have no break | **Real** (of the plan) | Commit 1 put the rule in before T was run. §6 below replaces the order |
| Astra 1: two press orders, one saved state, opposite answers | **Real. Shown** | Both orders saved the same two accounts (both master admins, both `kept` naming 150, Hunter's mark the later, no Plan row). Plan A answered Hunter in both. In order A Ranger is the one who took 150 over and Hunter never counted. The moment Hunter was enabled is saved nowhere, so no rule over these rows can tell them apart |
| Astra 2: the order of two `masterAt` is not the order of taking over | **Real** | `stander` sorts by `masterAt`, then by id; the plan's own §5 moves the test clock to hide the tie; the gate takes a moment anywhere inside the clock's slack |
| Astra 3: an Undo rests 150 on a master admin who never stood in | **Real. Shown** | Ranger marked beside a second Plan holder, Hunter given Plan, the second archived: taking Hunter's Plan by hand gave H; Undo took it; then R |
| Astra 4: one joined step passes without a sole holder | **Real as a fault of the rule; no presses** | The rule alone passed "Ranger marked and Hunter's Plan gone" in one step (shown). No door joins two men's changes. A hand-made command was refused, but by another rule (a bell line owed), not by this one |
| Astra 5: D4590 does not settle the Undo | **Real** (of the plan) | The plan built an Undo-only pass on a reading nobody was told. Settled in §4 without a question |
| Astra 6: the PC's date set back a day between two saves | **Real in the code; not this job** | `keptPlans` and `rightsDropped` read the Plans holding today; the rule also judges a Plan's later start day. It ends in a refusal, nothing lost. In FINDS |

Of the small ones: Opus 3, 4's Undo half and 5 (the three saves) go away with the design below. Opus 6, 9 and 10 are taken into §5 to §7. Opus 8 (`undo-contract.md` line 401) needs no change now: no Undo gets a pass of its own.

## 2. The cause, and three ways weighed

**The cause, in a sentence:** D4637's untold reading, "counts him until it has another who counts", makes who counts depend on an event, the moment another admin began to count, that no saved row records; plan A tried to rebuild that event from `kept` and the order of two `masterAt`, which record other facts, so two histories that save the same rows had to get one answer, and an Undo needed a pass of its own.

| Way | What it takes | Judged by D754 |
|---|---|---|
| **A, mended** | Nothing new stored | **Cannot be mended.** Astra 1 is not a slip in the rule: the fact asked for is not in the rows. Every mend is a new record, which is the next row |
| **B′, a record of who took each squadron over** | A new saved row for each squadron, `{ account, pid }`, written only in the command that sets the mark, by the mark's one body (`markWith`'s neighbour); never cleared. The gate lets it change only there, and only to the man who was that squadron's one counted Plan holder before the command (asked of the one rule). The rule reads it only when nobody else counts, and only for a man who also counted before the step, so it cannot come back by hand | Right for the strict reading, but heavy: a new row, loader, gate rule, Undo image and database column; an Undo pass through two hand-overs, or no way back from a wrong Plan; one answer by hand and another by Undo; a question for him on that Undo |
| **S, the simpler rule (chosen)** | Nothing new stored, no flag, no clock. One function changes | **Clearest:** one sentence, below. **Same everywhere:** being made a master admin never changes the answer to "who is 150's last admin"; by hand, Undo and Redo get the same answer because the rule reads only the saved rows. **Fewest places for a bug:** no writer, gate rule or hand-over is added. **Its cost:** it changes two of D4637's readings that he was never told, in one case a person can see (§4) |

S is the rule Astra 4 points to: plan A already let a man through who was not the only holder. Opus weighed it (its question 4) and set it aside for one reason only, the untold reading "other master admins still do not count". The People & accounts page already says it S's way: "a Plan holder counts only where it has none … (made a master admin, he still counts)".

## 3. The design

**The rule in words.** For the last-admin check, a master admin goes on counting for each squadron he held Plan of at the save that made him a master admin, exactly as a Plan holder counts (only where the squadron has no admin of its own, only while he can sign in), for as long as he is a master admin. A master admin who held no Plan of it, Saber included, counts only at home, as today.

- **What is stored, and by whom:** nothing new. `kept` on his account already names those squadrons. It is written by `accounts.ts markWith` in the command that sets the mark, at its two doors (`saveAccess`, `setMaster`); carried unchanged by the one row writer (`stampMoments`); read back by the loader (`keptOf`). The rule becomes its second reader; the bell was the first. `masterAt` is not read.
- **Begins:** at the save that makes him a master admin (the same command ends his Plan rows).
- **Ends:** with the mark (Member, or Admin with or without Plan), or when his sign-in is linked to another man (`stampMoments` drops `kept`). Suspended or archived he does not count, as any admin; enabled or restored he counts again, as his full access returns.
- **Undo and Redo:** no rule of their own. They restore the row whole, `kept` with it, and the same rule judges the step. Shown: Undo and Redo of the mark, of "Admin with Plan of 150" in one Save and of giving Hunter Plan; Undo of a re-link and of taking the mark off while Hunter counts.
- **Marked again later holding no Plan:** `kept` is empty, so he no longer counts for 150. Shown: H.
- **An older saved file:** a master admin with no `kept` counts only at home, as today. No squadron can be waiting on him: the old rule refused it. No migration (D56).
- **The gate:** no change to its code. `lastAdminViolation` asks the same body. `momentsViolation` already holds `kept`: only with the mark set now, each entry a Plan he held before that command; unchanged while the mark stands; none without it. Left out, he does not count and the step is refused: it fails closed. Shown, each in the gate's own words: the mark by hand with no `kept` ("left with no admin of its own"), `kept` naming 149 ("a squadron kept that he held no Plan of"), `kept` added to a standing master admin ("kept squadrons changed").
- **What a person newly sees: nothing.** No new sentence, mark or control (D1625: no drawing). Existing sentences come at new moments: R on a master admin's own row (Role, Suspend, Archive) and on the posting sheet.

**The rule as code, `state/lastadmin.ts` (whole diff: `D:/raptor-work/622/c10/fable/rule.diff`):**

```ts
export interface LockAccount { …; kept?: Record<string, number> }

// in lastAdminBreach, replacing `plan`:
const acctBById = new Map(w.acctB.map(y => [y.id, y] as const))
const heldPlan = (x: LockAccount, u: string) => {
  const b = acctBById.get(x.id)
  return !!x.kept && Object.prototype.hasOwnProperty.call(x.kept, u) && !!b && String(b.pid) === String(x.pid)
}
const plan = (x: LockAccount, u: string, d: string, r: UnitRows) =>
  !atHome(x, u, d, r) && (x.master === true ? heldPlan(x, u) : levelFrom(asLevel(x), u, d, r, w.fallback) === 'admin')

// the "Plan holder after" pass: a squadron new in this step is never begun on a master admin
if (!homeB.length && ableA.some(x => !(made && x.master === true) && plan(x, u.id, d, w.rowsA))) continue

// the local `kept` (who of the counted stays) is renamed `stays`
```

Nothing else in the body changes: `planB`, the pass for a home admin who still counts by Plan, `counted`, `gone`, the dated cause and `own` all read `plan`. The same-man test (`b.pid === x.pid`) is needed because the re-link door judges its draft before `stampMoments` drops `kept`: with it broken on purpose the door passed and the screen said "That did not save" (shown).

Head comment, WHO COUNTS: "A master admin counts as an admin AT HOME in his own squadron; away from home only for the squadrons `kept` names, those he held Plan of when he was made one, as the Plan holder he was (his D4637), never for any other." THE RULE: "…none at home but a Plan holder (a master admin `kept` names among them)…"; "A squadron NEW in this step needs an admin at home or a Plan holder who is not a master admin".

**Every door, with the rule in (✓ ran through the real doors). "Today" is the same press today, Ranger still on Plan where he cannot yet be marked:**

| Door | Today | After |
|---|---|---|
| Ranger made a master admin: Save on his row; `setMaster` ✓ | R | saved, his Plan ended, `kept` names 150 |
| Undo, Redo of it; Undo and Redo of "+ New squadron" behind it ✓ | cannot arise | all work |
| Mark off: Member; Admin with no Plan; `setMaster` off ✓ | cannot arise | R |
| Admin **with Plan of 150 in the same Save**; its Undo and Redo ✓ | cannot arise | saved; both work |
| Suspend, Archive ✓ | R | R |
| Delete account ✓ | R | "Ranger is a master admin, so he can't be deleted" |
| His sign-in linked to another man ✓ | R | R at the door; while Hunter counts it is taken and `kept` goes; its Undo brings both back |
| Overseas Sqn posting ✓ | waits | waits; the wait ends once Hunter holds Plan (that it then runs is T9's to show: not run here) |
| Hunter given Plan ✓ | saved | saved; Ranger may then be suspended or unmarked |
| Hunter's Plan then taken **by hand**, or by **Undo** ✓ | saved | **saved both ways** (plan A: H by hand, taken by Undo) |
| Ranger suspended, then Hunter's Plan taken or Hunter suspended ✓ | H | H |
| Ranger and Hunter both hold Plan; Ranger marked; Hunter's Plan taken ✓ | H | **saved**; then R on Ranger's row (§4) |
| …Hunter marked too; Astra's two orders; both marks in one millisecond ✓ | H | saved; either may go, the second is refused naming him; the same in both orders |
| Astra's Undo past an archive ✓ | H | taken, by hand and by Undo alike |
| Mark off while Hunter counts, then marked again ✓ | – | he counts no more; H |
| 150 given an admin of its own ✓ | saved | only its own count (D2247); Ranger is free |
| One mark, 150 and 151: Admin with Plan of 150 only ✓ | – | "Ranger is 151's last admin. Make another admin of 151 first." |
| Reload ✓ | – | the same answers |
| Hunter, not a master admin, on Ranger's row ✓ | "Only a master admin can do that" | the same |
| A squadron new in the step with only a named master admin (the rule alone) ✓ | refused | refused |
| A Transfer of Ranger (no screen: `man-moved`) | – | left; no test, no line written for it |

## 4. His to decide: one question

His words and the bold rule of D4637 are kept whole. The rule differs from two of the agent's readings in its row, neither told to him ("until it has another who counts", "other master admins still do not count"), in one case a person can see. By `DECISIONS.md`, "A reading", that is his.

**Q1. When it happens:** two admins of 142, Ranger and Hunter, are both given Plan of the new squadron 150 to stand it up. Later Saber makes Ranger a master admin, then takes Hunter's Plan of 150 away.
- **A (recommended): saved.** 150's admin is Ranger. From then on, taking master admin off Ranger, suspending or archiving him says "Ranger is 150's last admin. Make another admin of 150 first." A Plan holder who is made a master admin goes on counting for that squadron as before. A Plan given to the wrong man is taken back by hand or by Undo.
- **B: refused**, "Hunter is 150's last admin. Make another admin of 150 first.", though Ranger still has full access to 150. A master admin then counts only if he was 150's only admin when made one, and only until someone else counts. Its cost: the app keeps a new record of who took each squadron over (B′ above); a Plan given to Hunter by mistake cannot be taken back, by hand or by Undo, until Ranger is first made Admin with Plan again, three saves.
- **Elsewhere the app answers it A's way:** two admins hold Plan of 150, neither a master admin; one's Plan is taken; saved, the other counts.
- **Picture:** walk case 6.

Build under A, the code marked `READING D4637` (it is, in the diff's comment) and D4637's row marked `READING, OPEN (28 Dec 26, not asked)`. If he answers B: B′ replaces the rule, T5 to T8 and L4 flip, the rest of §6 stands.

**The Undo, settled without asking.** D4590 says which changes can be undone and where; it says nothing of this. D4637 names only "a Redo of the change". D4280, told to him, does settle it: the same check runs "on an Undo of these". So an Undo gets the answer the same save by hand gets, and never a pass of its own. Under A that answer is "taken", since Ranger counts throughout. Under B it would be H, by hand and by Undo alike: that is B's cost, said in Q1.

**Opus's twin** (the Undo of making 150's own member an Admin is refused): as ruled (D2247, D4280). Not changed, not asked here.

## 5. The documents

The first plan's §7 stands, but for three rows:
- `docs/data-model.md`, "The one last-admin rule": "a master admin counts only at home in his own squadron, never as a Plan holder" and "a Plan holder who is not a master admin" give way to §3's rule in words. `User.kept` and `docs/data-schema.md` `account:<id>` ("read only by the bell"): also read by the last-admin rule. `masterAt` is untouched. `docs/feature-impact.md`, Roles / auth: `kept` has two readers.
- `docs/undo-contract.md`: no change.
- The database step: the rule reads `kept`, already a column of the account; nothing is added and no order of moments is asked.

Also: `docs/find-your-way.md`, a route `make-master-admin` (D4634), its trap: "R on his own row: pick Plan of 150 in the same Save, or make another admin of 150 first" (Opus 6); `docs/file-map.md` (the new test); the People & accounts page, the "+ New squadron" line ("not built" out) and the last-admin dates line, each a rule line (Opus writes, a fresh Opus reads, D4349); D4637's row (the reading); C10 closed in `OUTSTANDING.md`; Opus 10 filed under [XFER].

## 6. The build's order

**Step 0, before any change to the app:** write T, L and P; run each file on the untouched code; keep the output for the evidence sheet. Red **by their own claim**: T1, T6, L1, L4, P1. The rest of T stop at their set-up (Ranger cannot be marked yet): recorded as that, and each then held by its break below.

**T, `state/master-held-plan.test.ts`, real doors** (`useMsqWorld()`; Saber makes Ranger an admin, adds 150 with him):
1. `the only admin holding Plan of 150 is made a master admin: saved by the row's Save and by setMaster, his Plan ended, kept naming 150`
2. `undone, his Plan is back; redone, he is a master admin and 150 asks for him`
3. `while no other counts: Member, Admin without Plan, Suspend, Archive and his sign-in linked to another man are refused in 150's words, never "That did not save"; Delete in the master admin's`
4. `Admin with Plan of 150 in one Save is taken; its Undo and Redo too`
5. `Hunter given Plan: either may go, never both; taken back by hand and by Undo alike`
6. `two held Plan and one is made a master admin: the other's Plan may be taken, and he is then asked for` (READING D4637)
7. `two master admins who both held Plan of 150, marked in one millisecond, in either order: either may go, never both`
8. `an Undo past an archive answers as the same save by hand`
9. `an Overseas posting waits while no other counts; once Hunter holds Plan it runs once: archived, sign-in off, after a reload too`
10. `after a reload the answers are the same`
11. `the gate's own words: the mark by hand with no kept; kept naming a squadron he held no Plan of; kept added to a standing master admin`
12. `one mark over two squadrons: Admin with Plan of 150 alone is refused naming 151`
13. `a master admin who held no Plan of 150 never counts: Saber; and Ranger marked again after the mark came off`
14. `archived he stops counting; restored with his sign-in on he counts again`
15. `150 given an admin of its own: only its own count`

**L, new rows in `state/lastadmin.test.ts`, hand-built:** L1 the only Plan holder made a master admin with `kept`: passes. L2 `kept` without 150: refused. L3 no `kept` (older file): not counted. L4 two named: one goes, passes; both go, refused naming the second. L5 a Plan that begins tomorrow, `kept` naming it: passes on that date; not named: refused from that date. L6 an own admin made a master admin: passes (a control: green before and after). L7 a squadron new in the step with only a named master admin: refused. L8 the account's man changed in the step: not counted. L9 a named master admin switched off or archived: not counted.

**P, in `leavewar/msq-posting-failed.test.ts`:** P1 `a master admin's Delete, held, while he is also his squadron's last admin: rings its admins once` (today's Kestrel case, and Ranger).

**Break tests, each put back after:**

| Break | Goes red |
|---|---|
| `heldPlan` always false (today's rule) | T1, T6, L1 |
| `heldPlan` true for any master admin | T13, L2, L3 |
| the same-man test gone (shown: "That did not save") | T3, L8 |
| the `made` exception gone | L7 |
| a named master admin counted where the squadron has its own | T15 |
| `able` not asked of him | T5, T14, L9 |
| `markWith` stops writing `kept` | T1 |
| the loader drops `kept` | T10 |
| the gate's "held no Plan of" check gone | T11 |
| the bell skipped on any lock again | P1 |

**The commits:**
1. T and L with `lastadmin.ts`, the rule and its head comment together: no commit leaves half a rule. Then the break tests. Reviewed during the build: every door and the gate rest on it.
2. Comments now untrue, no code: `accounts.ts` (`kept` on `Account`, `setMaster`'s "counts only at home", `lockProblem`'s "not counted"); `perms.ts` G2c and G3 (comments only, none of chat 624's functions); `units.ts` (`firstAdminProblem`: a first admin is still never a master admin); `test-support/msq-world.ts` (`bystanderAdminOf`). `fable-master-mark-lock.test.ts` made to require the save: it took "saved, or refused in the lock's words"; now only "saved" (D4637; say so in the closing report, D4503).
3. P1, then `leavewar/sync.ts`: one helper beside `poHeldReason`, `heldByLock(id, outcome)` = not (a Delete that `masterDeleteProblem` holds) and `lastAdminLock(id)` not null; the three places ask it in place of `lastAdminLock(id)`.
4. The documents of §5.

Tier FULL, high risk (permissions, saved data). About 20 minutes to build. Existing tests that change what they expect: only the one in commit 2.

## 7. The walk (desktop and phone; each picture shows the message; "saved" is read after a reload)

**Set-up A, on screen, fresh store:** Saber signs in on 142. Admin → Users: Ranger → Admin, Save. Admin → Squadrons: "+ New squadron" 150, first admin Ranger, Save. **Promoted:** then Ranger → Master admin, Save.

1. **The fault itself.** Set-up A; pick 150, Users, Ranger's short row, "Edit on 142"; Master admin, Save. Saved; Role Master admin, 150 "Full access". Reload: the same; Suspend: R.
2. **Undo and Redo.** Promoted. Undo (Admin, 150 Plan), Undo again (150 gone), Redo twice, his row opened each time. 150 exists once; no Plan row hidden behind the mark.
3. **Every way of taking him away.** Promoted. Member; Admin with 150 None; Admin with 150 View; the same with a changed sign-in name: each R, the picks still there, nothing half saved. Suspend, Archive: R. Delete, tap again: the master admin's sentence. Then Admin with 150 Plan, one Save: saved. Undo, Redo.
4. **A Plan given by mistake.** Promoted. Hunter, 150 Plan, Save. Hunter, 150 None, Save: saved. Give it again, Undo: taken. Ranger, Suspend: R. The same from 150's page ("From other squadrons").
5. **Either, never both.** Promoted; Hunter given Plan. Ranger, Suspend: goes through. Hunter, 150 None: H, and Suspend: H. Enable Ranger. Hunter, 150 None: saved.
6. **Two held Plan (Q1's picture).** Set-up A; Hunter given Plan of 150; Ranger → Master admin; Hunter, 150 None: saved. Ranger → Admin with 150 None: R.
7. **Two marks, both orders.** Set-up A; Hunter Plan of 150; Suspend Hunter; Ranger → Master admin. Run one: Hunter → Master admin while suspended, then Enable. Run two: Enable, then Master admin. In each: Ranger, Suspend goes through; Hunter → Admin: H. Fresh, the other way round: R.
8. **An Undo past an archive.** Set-up A; a third admin given Plan of 150; Ranger → Master admin; Hunter given Plan; the third archived; Undo: Hunter's Plan goes. Ranger, Suspend: R. Restore the third: his Plan does not return.
9. **He is archived, then back.** Promoted; Hunter given Plan. Archive Ranger: goes through. Hunter, 150 None: H. Restore Ranger with a post-in date. Hunter, 150 None: saved. Ranger, Suspend: R.
10. **An Overseas posting.** Promoted. Leave War, Ranger, Post out, Overseas Sqn, today: the sheet and his row say "Ranger is 150's last admin. The posting waits until 150 has another admin." Give Hunter Plan: it runs once. Undo of the Plan: H. (A run of its own.)
11. **A Delete saved ahead.** Set-up A; Ranger, Post out, Delete, tomorrow; then Master admin, Save. Next day: his row says "Ranger is a master admin, so he can't be deleted"; Hunter's bell has one line, "Posting out could not run. See his row on Admin → Users." A new Delete for him is refused on the sheet.
12. **One mark, two squadrons.** Set-up A, and 151 with Ranger. Master admin. Admin with 150 Plan and 151 None: refused naming 151. Both Plan: saved.
13. **150 gets a man of its own.** Promoted. On 150: "+ Add a person" with a sign-in, then Admin. Ranger → Admin with 150 None: saved. The new admin, Suspend: refused naming him, Hunter's Plan or not.
14. **The others, one after another.** Promoted. Ranger signs in: 150 in his pick; his bell says his Plan ended and he was made a master admin; he gives Hunter Plan and undoes it. Hunter: Ranger's Role box grey, Suspend "Only a master admin can do that". Kestrel: 149 unchanged; Saber still cannot suspend him. "+ New squadron": Ranger is not offered as a first admin.

## 8. Not checked

- No browser, no walk, no full suite, no build. The 26 files: `lastadmin`, `fable-master-mark-lock`, `msq-fix3-master-rights`, `msq-fix2-undo-right-lock`, `msq-fix2-undo-last-admin-words`, `reshape-piece-c-doors`, `accounts`, `msq-s2-plan`, `msq-s2-u2-doors`, `msq-s2-u2fix3-role-off`, `msq-undo-across`, `reshape-b3-lock-door-vs-gate`, `reshape-b6-squadron-without-admin`, `save-access`, `signin-kinds-fixes`, `units-sqn-fixread`, `units-sqn-fixread2`, `units-sqn-guard`, `crew-with-us`, `msq-s2-asis`, `msq-s2-u5-model`, `perms`, and the Leave War's `msq-posting-failed`, `msq-war-a5-a6`, `multi-sqn-a3-foreign`, `postout-outcomes`.
- `tsc -b` ran once: its one error was a wrong import in my own probe, since removed; not run again.
- Opus 1 and Astra 6 were read in the code, not run. Astra 7 (the posting sheet's promises) was not judged.
- That a waiting Overseas posting runs once Hunter holds Plan: only the end of the wait was seen.
- T14's restore ran through the low door with no post-in date, which leaves his sign-in off: the answer "he counts again" is read from the rule, not pressed.
- Moves of a man (`man-moved`): left.
- B′ is a sketch, not built or run.

**In my copy:** probes `src/state/c10-fable-astra.test.ts` (plan A's faults; needs the prototype's four files), `c10-fable-s.test.ts`, `c10-fable-s2.test.ts`; the rule in `src/state/lastadmin.ts`. **Logs, in `D:/raptor-work/622/c10/`:** `fable/astra-on-plan-a.txt` (Astra 1, 3 and 4 on plan A), `fable-s-log.txt` and `fable-s2-log.txt` (this design's doors), `fable/near.txt`, `fable/wide.txt` and `fable/wide2.txt` (the 26 files; the four Leave War files show "exit 1" in `wide.txt` because they were first asked of the wrong test project, and pass in `wide2.txt` and `lw1.txt`).

FINDS:
FIND 1 | TODAY | Saber ; the Leave War with 149 picked, then Admin → Users ; Kestrel (149's only admin): Post out, Delete, dated tomorrow; his row, Role "Master admin", Save; the app opened the next day: his row says why, no admin's bell rings (read in the code, not pressed) | D2214: breaks it
FIND 2 | NO PRESSES KNOWN | the PC's date set back a day between "+ New squadron" and making its first admin a master admin: his Plan, starting "tomorrow", is neither kept nor ended, and the save is refused naming him from that day; read in `accounts.ts keptPlans`, `rightsDropped` and `lastadmin.ts`, not run
FIND 3 | TODAY | Saber ; Admin → Users with 150 picked ; 150's own member → Admin, Save, then Undo: refused at each press (the planner's log, cases F and G; that half of the rule is today's) | D4280: means it so
HIS TO DECIDE: Ranger and Hunter both hold Plan of 150, Ranger is made a master admin, then Hunter's Plan is taken: saved, with Ranger counted as 150's admin (recommended), or refused as "Hunter is 150's last admin"?

---

# Changes after both blind reads (28 Dec 26, chat 622) — these win over the text above

Astra and a fresh Opus, blind to each other: **sound after these changes.** Their reports: `D:/raptor-work/622/c10/astra2-report.md`, `opus2-report.md`.

**NOT TO BE BUILT until he answers Q1** (`DECISIONS.md`, "A reading": never built on). Then one fresh reader checks only what his answer changed, and Opus builds, on `claude/plan-holder-master-622`; the build's order is `D:/raptor-work/622/c10/build-order.md`.

## The rule and the save check
1. **The save check does change** (`perms.ts momentsViolation`; §3's "no change to its code" is wrong). At the save that makes a man a master admin, his saved list must be EXACTLY the Plans he held just before it, each with its own moment: one left out is refused even while another admin covers the squadron (else the fault shows only later, as a refusal). Tests: all left out, one of two left out, a wrong moment. T11's expected words change with it.
2. **No list on a sign-in given to another man**, in the same command as the mark or not: refused. A true Undo of that change still brings the recorded row back. Tested at the command, at the next save and after a reload.
3. **A Plan that starts later** (only by the PC's date set back a day): the writer neither keeps nor ends it. L5 is a test of the rule alone; what the real writer does gets its own test. Outside the walk; filed, not cured here.

## Q1, put as two cases
Ranger and Hunter are admins of 142; Saber is the master admin; 150 has no admin of its own.
- **(i)** Both hold Plan of 150. Ranger is made a master admin. Hunter's Plan is taken away.
- **(ii)** Only Ranger holds Plan. He is made a master admin. Hunter is given Plan of 150 by mistake, and it is taken back. The likelier case.
- With either: Ranger archived while Hunter covers, then restored, counts again once he can sign in. A third reading, to be told: a plain Plan holder's Plan does not come back from the archive (D2311); a master admin's full access does (D2903).
- Recommended: saved in all. Refused instead means: three saves to end with Ranger a master admin again, two to leave him an ordinary admin with Plan. If he answers (i) and (ii) differently, the tests and walk cases are redone one by one, never flipped in a block.

## Tests and breaks
- L4 is two steps, in both orders. L5's positive half is red today by its own claim.
- A break of its own for T2 (the list lost on Redo), T3, T4, T7, T8, T9 (the waiting posting not woken), T12 (the second squadron left out), L4, L5 (the later date left out). Above all: the rows BEFORE the step read without the list. T10's break drops it in `accountsLoad` only.
- P1 in a two-squadron set-up, with 149's war loaded and again with 142's; the posting and the mark proved first; each of the two passes and the save check's proof broken apart; Ranger's case only after the rule is in.
- More sentences made untrue: `units.ts` about line 251; the head of `lastadmin.test.ts` and its title at line 95; the head of `fable-master-mark-lock.test.ts`.
- The route goes into `scripts/find-your-way/routes.mjs`, and `page.mjs` writes the page, before the walk is sized.

## The walk
- Every expected answer names its ruling. Cases 4 to 9 and 14 rest on Q1: walked only once he has answered.
- 4: from 150's short row use "Edit on 142" to suspend; the giving and its Undo on one squadron. Add: marked on 142, Hunter given Plan on 150's page, back on 142: that Undo has ended (D4590).
- 8: the third admin is one of 142's made for it, never Kestrel (149's admin). 11: undo the first posting, then a fresh Delete.
- 10: add the man covering 150 and 151: Plan of 150 to Hunter alone does not free the posting.

## Beside it, older, not in this job
- A held posting's sheet and row still promise that he "will be archived" or "auto delete" on the day (`leavewar/ui/outcomewords.ts`): with [LAST-ADMIN-GUARD], D300, D1105; new words are drawn for him first (D1625).
- The bell for a posting that could not run may ring again for an admin made later, after a reload (D2214 says once, the first time): `leavewar/sync.ts` about 3393.
- The bell line missed when a man with a Delete saved ahead is made a master admin (Kestrel, on the app today): commit 3 cures it with Ranger's.
