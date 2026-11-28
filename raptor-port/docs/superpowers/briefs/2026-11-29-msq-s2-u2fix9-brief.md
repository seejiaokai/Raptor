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

## The plan read's findings (folded in by the host)
(none yet)
