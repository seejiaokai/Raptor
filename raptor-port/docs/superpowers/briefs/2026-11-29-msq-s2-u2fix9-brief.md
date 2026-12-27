# Section 2, step U2 — fix round 9: a reshape of where the commit gate reads from (chat A217, 29 Nov 26, the night run)

**Why a reshape, not more patches.** Rounds 6, 7 and 8 each closed five faults, and each read of four found five more,
nearly all of one family: **the gate decides a person's command from something other than the saved rows and the
changes the command records** — a command's own label (`origin: 'restore'`, `projection`), the envelope as a whole
(one vouched restore excusing every change in it), or the app's memory (the accounts list, the live roster, a
baseline any exported call can move). His rule for this build (D2238, D2404): fix the faults by reshaping where they
come from, the plan read first by Astra, a fresh Opus and a fresh Fable. This file is that plan and the builder's
brief.

Round 8's read of four found these, every proof re-run by the host on the untouched tip (`01ceec4e9`) and failing as
claimed. Reports, proofs and the host's runs (outside the repo):
`C:/Users/User/AppData/Roaming/Claude/side-session-notes/local_3335d4ab-0253-45be-9ca2-94908fec50e0/a217/u2fix8read/`
— `{fable,opus,security}/report.md`, `zz-*.test.ts`, `host-repro-*.log`. (Astra's read was stopped by its service
before it stated a finding: accepted, listed partial, his D2232.)

## The faults
- **R8-1 (Fable 1 = Opus 1), an honest press refused:** Kestrel (149's admin) posts Osprey out as SANS from today (it
  runs at once), then changes the same posting to Overseas Sqn, same date — refused, "a posting's suspension mark no
  posting made". `perms.ts postingMarkViolation` wants the done mark to differ before and after; the door clears it and
  the pass sets it again to the same date in the same command.
- **R8-2 (Fable 2):** Plan of 149 given with 149's other admins untold — `planLineViolation` asks
  `adminLineAudience(...)`, which walks the in-memory accounts list and the live roster: mark the readers archived on
  the live roster, or switch their sign-ins off in memory inside the command, and the gate agrees with the writer that
  nobody is owed.
- **R8-3 (Fable 3):** a Plan holder gives Plan of 149 by marking his own sign-in a master admin in memory inside a
  hand-made command — every who-may rule reads the actor's own account from the live list (`planActorOf`,
  `unitRowViolation`, and the two other `ACCOUNTS_LIST.find(x => x.id === a.id)` readings).
- **R8-4 (Fable 4 = Opus 2):** a member's hand-made command labelled `restore` takes away a bell line he wrote — the
  member section's `notices` case keeps the label-only `toldBy(...) ||` excuse. `ui/bellnotices.test.tsx`'s first
  assertion pins exactly that pass (with the saved-row pass switched off): move it onto a real Undo.
- **R8-5 (Fable 5):** the re-link door (`accounts.ts updateAccount` with a new `pid`) takes a sign-in from a man who
  stays, and a new sign-in for him as an admin owes no line — round 8's comment "no door takes a sign-in from a man it
  keeps" is wrong. **No screen control re-links** (his D2266; Admin → Users calls `updateAccount` only with a name or
  the switch), so this is a door call no press makes.
- **R8-6 (security S8-1, S8-2, S8-4), HIGH:** a command raised from an `onPipelineBegin(['restore'])` hook during a real
  Undo joins the Undo's envelope; `restoreVouched(env)` vouches for the whole envelope, so the joined change owes no
  lines (Plan given, an admin made, nobody told), skips the saved-row pass (R7-1's forged line saved), and its
  `takeBack` widens who may cancel a move (149's admin cancels the master admin's move of Osprey).
- **R8-7 (security S8-3), low:** round 8's belt reads the "saved" roster from `PEOPLE_BASELINE`, which
  `resyncPeopleBaseline`, `finishPeopleWrite` and `peopleStore.restore/write` move outside any command.

## The reshape — four rules for the gate, then two point fixes
1. **One saved world.** For a person's command the gate reads the world before it ONLY from the stored rows
   (`buildWorlds`: accounts, grants, unit rows, people — people through the stored-row probe, widened to `people/`,
   the baseline only where no store is wired, so R8-7 closes), and the world after as those rows with the command's
   recorded changes laid on. Every who-may question about the actor (his role, master mark, Plan, squadron) and every
   audience the gate checks (`adminLineAudience`, `adminsOf`, `ownsLine`, the Plan line's readers) take that world as
   arguments; the in-memory lists stay the default only for the writers and the screens. (R8-2, R8-3, R8-7.)
2. **A restore is excused per change, never per envelope.** `restoreVouched(env)` stays only as "the timeline is
   applying this envelope"; every excuse asks `REPLAY(env)(c)` of the change it excuses — the saved-row pass, the
   every-line-owed checks, `takeBack` in the home check and in `schedRecordViolation`, the master mark's type check.
   A change inside a vouched restore that the replay does not vouch for, to a person, account, grant, home or unit
   row, is refused: "a change no Undo step recorded, inside an Undo". Add the unit-row prefixes (`home:` and the rest)
   to `undo/timeline.ts verifiedReplay`'s settings rows so the honest Undo of a move still passes. (R8-6.)
3. **No command from a pipeline-begin hook.** `command/commit.ts`: a `commit()` raised while the begin hooks run is
   refused ("no command may be raised from a pipeline-begin hook"); neither honest hook commits
   (`sansunfiled.ts`, `store.ts elogAdoptHeld` — check). (R8-6, the door itself.)
4. **No label decides alone.** Every `env.origin` / `env.type` test in `perms.ts` (about 55) is listed in the hand-back
   with what else it requires: the system actor, its own who-may rule, or the replay per change. Any that excuses a
   person's command on the label alone is changed to ask the replay per change — R8-4 is one such; there may be more.
5. **R8-1:** `postingMarkViolation`'s "ran here" reads "this done mark was not already standing for an Overseas
   posting on this date" (Opus's form), or "the done mark or the outcome changed" (Fable's) — pick one, pin both proofs.
6. **R8-5:** refuse a person's re-link that leaves the old man kept (the door and `signInTakenViolation`, which then
   treats a kept id whose `pid` moved as a sign-in taken), unless the search finds an honest caller that re-links — if
   one exists, keep it and owe "Made an admin" where the man's new sign-in is an admin's; say which in the hand-back.
   Correct round 8's comment.

## Not in this round — filed for the security review before the database step (his D1411)
Code that rewrites the app's own checking machinery in memory — swapping the gate's probes (`setInputReplayCheck`,
`setStoredRowProbe`, security S8-5), or editing the timeline's step list before an Undo (Fable's note) — cannot be held
by the app in the browser; only the server, re-deriving the restore and the saved rows, holds it. The reshape's rule 1
is what that server will do. Filed under [GATE-APP-ACTOR-DOORS].

## What must be true after
Every round-6, -7 and -8 proof still refused; every new proof (the readers' `zz-*` above, moved into
`msq-s2-u2fix9-gate.test.ts`, new; add it to `docs/file-map.md`) red first, then green; every honest door, Undo and Redo
still passes — Approve a request's Undo and Redo, the Undo of a move, of a posting, of Give access and of Add a sign-in
pressed by test; no older test's expectation changed except `ui/bellnotices.test.tsx`'s first assertion, moved onto a
real Undo with its point kept. Checks: the nearby set `npx vitest run msq- acctlines postout notices perms onedoor
src/undo/ quals-write reshape-plan-audit multi-sqn-fixread src/leavewar/ people-settings person-delete bellnotices
roster-readers command` and the type check (`npm run build` is the host's).

## The builder
**One fresh Fable** — the label and memory faults came back after rounds 7 and 8's fixes (his D2233). Worktree
`C:/Users/User/projects/Raptor/.claude/worktrees/a217-s2-users`. **Commit nothing, push nothing, switch no branch,
stash nothing, no build, no full suite**; the host commits and runs the whole suite. The shared rules are round 6's,
7's and 8's briefs (`2026-11-28-msq-s2-u2fix6-brief.md`, `2026-11-29-msq-s2-u2fix7-brief.md`,
`2026-11-29-msq-s2-u2fix8-brief.md`). Hand back as TEXT: each change and why, the label list (rule 4), the doors
checked, red/green, counts, what is left.

## The plan's read (before the build)
Astra, a fresh Opus and a fresh Fable, each blind to the others, read this plan against the code: does each rule close
its faults at the root, what honest press could it refuse, what road does it leave open, is anything here wrong about
the code. One round; their findings folded in below before the builder starts.

## The plan read's findings (folded in by the host, 06:00) — THESE WIN over the rules above where they differ
All three readers (Astra, a fresh Fable, a fresh Opus, blind) said "not sound as written", and agreed on the changes.
Their reports, proofs and measurements: `…/a217/u2fix9plan/{astra,fable,opus}/` (Fable's replay probe in `fable/probe/`,
Opus's audit in `opus/audit/` — reuse either to measure rule 2 before switching it on).

**Rule 1, the saved world — corrected:**
- "Saved" means **as it stood before the command**: the settings store writes during the reducer, so read an immutable
  pre-command snapshot (as `accessWas` reads `storedAccounts()` / `WAS_ROWS`), never the store as the gate finds it.
- People come from the stored `people/<id>` row only where the store is wired AND whole (`STORED_WHOLE`); the baseline
  where no store is wired or it is not whole, for a remote-only man and for a placeholder (never a stored row) — the
  same three exemptions as `storedRowViolation`. Re-set the R8-7 proof with saved rows wired (`wireRows` +
  `writeSeedRows`, as `zz-fable-proof-4` does); say in the hand-back that with no store wired the baseline stands.
- **A man the command records** reads his before from the stored row too: a recorded before-image that differs from
  the stored row in a field the gate reads (`cs`, `archived`, `archivedBy`, `deleted`, `special`, `san`, the Scheduler
  tick and its record) is refused — never carried (boot mints `ord` in memory). `personMarkViolation`,
  `callsignShapeViolation`, `schedRecordViolation`, `personDeletedHere`, `personArchivedHere` and the `people` case of
  `ownershipChecks` (`OWN_ROW_ADMIN_ONLY`) read that source.
- **The actor's row** (pid, master mark, Plan, link) comes from the saved world; **which role each site reads stays as
  today** — the role in force (`levelInForce`, `homeUnitViolation`: the bridge and browser tests raise a member's role
  with no row change; an admin in the member view stays a member), the stored role in `unitRowViolation`, both in
  `planActorOf`. GitHub's browser run is the check for this.
- **Every live reading the gate makes**, each moved or named in the hand-back: lines ~1681, 2931, 2979, 3324
  (`ACCOUNTS_LIST.find(x => x.id === a.id)`); `planActorOf`'s `PEOPLE[was.pid]` (~2935); `ACCOUNTS_LIST.find(… pid …)` in
  `acctLineViolation` (~4304) and `planLineViolation` (~4522); the `reqseen:` reading (~3925); `pidOfAccount`,
  `movedSinceStart` (~2308, 2312); the `w ? w.acctB : ACCOUNTS_LIST` fallbacks (~1544, 2037); the audiences at ~4534,
  4559, 4626 and `ownsLine` (~3761, local to the bell check); `cmdAuthorize`'s `isMasterAccount(actor.id)` (~894,
  authorize time — read the stored row directly, or show each `MASTER_ONLY_COMMANDS` type has a gate rule reading the
  saved mark). `levelInForce`'s three envelope-less callers (`lineOk` ~1868, `inputWhoProblem` ~1777 — the screen's
  too, `deleteStripsOnly` ~1645) keep the live default.
- **Untouched notices** (Astra): `noticesBefore` / `noticesAfter` take untouched lines from `NOTICES` — read the saved
  notices for the move checks (`moveTellingsOwed`, `movesRead`, `moveTold`), the recorded changes laid on; and
  `acctlines.ts movesRead` passes its accounts and people on to its nested `adminLineAudience`.
- **The writer reads the same world** (Opus): `acctlines.ts tellAccess` asks `adminLineAudience` over the stored
  accounts and saved people before the command, so the writer and the gate never disagree (the loaded posting pass
  joined into a Post out, two men holding Plan of 150, is the case).
- **Cost:** build the actor's saved account once per envelope (a `WeakMap`), not both whole worlds on every schedule
  edit (`unitRecordViolation` runs on every drag; `worldsOf` builds today only for a people, account or home change).

**Rule 2, a restore per change — corrected:**
- **First** fix `undo/timeline.ts verifiedReplay`: a recorded removal is vouched by a change that leaves nothing —
  `gone(x) = x.op === 'delete' || x.after == null; if (gone(w)) return gone(c)` (a step that created a row inverts to a
  delete; the settings store records it as a put of nothing — this, not re-dating, refused fixread 8, 9, 10 and 12 in
  round 7: correct the comment by `forwardForLines`). Add **all five** unit-row prefixes to `settingsRow`
  (`unit: place: unitplace: grant: home:`); correct the comment at ~3266.
- **Measure before switching the refusal on:** zero unvouched people, account, grant and unit-row changes across the
  nearby set's honest restores (the readers' probe or audit, or a test written to the same effect).
- The refusal ("a change no Undo step recorded, inside an Undo") runs **first** in `ownershipChecks`, before
  `unitRowViolation`; a vouched restore that passes it holds only replayed protected rows, so `forwardForLines` stays
  one answer per envelope.
- **Fresh follow-up notices** an Undo writes (`undo-wire.ts` → `leavewar/sync.ts acctNoticesReversed`,
  `warNoticesReversed`: Give access → read → Undo writes a new line) are judged by their existing owed-follow-up checks,
  never required to replay; an unread line an Undo removes is the replay's.
- `takeBack` (the home check → `units-model.ts datedRowsBreach`, and `schedRecordViolation`): "vouched, and every home
  or unit change in the envelope vouched" — no signature change; `units-model.ts` joins the files.
- `storedRowViolation`: keep its re-check of differing existing saved rows; its missing-row treatment and its carry
  excuse only the changes the replay vouches for (`if (restore) return null` becomes "carry only what the replay does
  not vouch for"). `applyRestore` re-dates before `APPLYING` is set — keep checking those prepared images.

**Rule 3, no joined command — widened:** the join is open from everything `runPipeline` runs in the reducer phase
outside `cmd.apply` (Fable proved it through a guarded store's `signature()`: Plan of 149 given untold inside a real
Undo; also the permission resolver, the transaction wrapper's savepoint, the conflict checker, the record-key hook,
the invariants). So: `runPipeline` sets a flag only around `cmd.apply(txn.api)`; the shared `dispatch` refuses every
entry (`commit`, `commitAs`, `commitProjection`) raised in the reducer phase outside it, with "no command may be raised
while another is being opened or checked", before any join or queue; the flag cleared in `finally`. The begin hooks run
before the savepoint and the refusal catch — make the rejection reach the normal failure result (test: no injected
change, no released effect, the guard reset, the next ordinary command saves). Pin the hook proof and the signature
proof. Rule 2 must hold R8-6 by itself; rule 3 is the belt.

**Rule 4, labels — corrected:** 74 lines, about 92 tests, at `01ceec4e9` (33 already per change). The label hides behind
local names (`replayed`, `takeBack`, `restore`) and arguments (`inputWhoProblem(…, replayed)`, `lineRewritten`) —
follow them. Three families, each its own test:
- `restore` — the replay per change. R8-4: keep only `if (replayed && replayed(c)) break` (no `toldBy`); a member's
  real Undo of an input change, his filer since moved, still passes (the recorded line's replay, not today's audience).
- `projection` and the app's own types — the system actor.
- `remote` and `seed` — **brought in** (Fable proved Kestrel's hand-made `grant.set` labelled either gives Mako Plan of
  149 untold): excused only where the actor is not the person signed in on this device
  (`!(SESSION && a.id === SESSION.user)`, as `trkUnitViolation` does), `seed` only for the system actor; otherwise judged
  as his own command. If an older test breaks because it raises `remote` or `seed` as the signed-in person, hand it
  back instead of changing it. This closes [GATE-APP-ACTOR-DOORS] item (4) for the signed-in person.

**Rule 5:** one test — `pb?.poDone !== pf.poDone || passOutcomeOf(pb) !== 'overseas'` (both readers' forms reduce to
it). Keep a negative control: a finished, unchanged Overseas posting does not license a new `offBy: 'po'` on an account.
"The Undo of a posting" means the sheet's Undo post out (`sync.ts undoPostOut`), an ordinary command (D350).

**Rule 6 — REPLACED:** the re-link door stays (D2266 took it off the screen, not out of the doors; about 35 re-link
presses in about 21 older test files expect it to save). This round: correct round 8's comment in
`signInTakenViolation` only, and pin R8-5's two presses as they stand, named as the known case. The question goes to
him (a man already on the roster given a new sign-in as an admin — is he told "Made an admin"? recommended yes, D2251);
built with the writers and the gate together after his answer.

**What must be true after — corrected:** exploit proofs refused; the honest-press proofs (R8-1, its None → Overseas
twin) saved. Add `accounts units roster rows persist sched-dayrecords` to the nearby filters; run it under the checks
lock if as one command.
