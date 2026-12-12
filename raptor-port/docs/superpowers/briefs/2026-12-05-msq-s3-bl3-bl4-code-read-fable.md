# Fresh blind Fable code read — the bell section's BL3 and BL4 (5 Dec 26)

Read of `git diff 778e7ac0e 2002a7f94` against the brief
`raptor-port/docs/superpowers/briefs/2026-12-05-msq-s3-bl3-bl4-code-read-brief.md`, in the copy at `D:/rr/a283`.

## How this read was made — three things the host must know

1. **The copy has no history.** `D:/rr/a283` holds two commits of its own and neither `778e7ac0e` nor `2002a7f94`, so
   the diff was taken from the main repository's git objects (`git diff 778e7ac0e 2002a7f94 -- raptor-port/src`), and
   every file was then read in the copy. Nothing else was read from the main repository.
2. **NO TEST WAS RUN.** Part-way through, the shell (Bash and PowerShell both, and a helper's too) began refusing every
   command with "This session is isolated in the worktree …\a288-bl3-bl4, but this command's working directory resolved
   to the shared checkout". From then on only file reads and searches worked. The tests below are **written but never
   run**. Each finding is therefore proved by its exact code path, and for finding 1 also by a test already in the
   repo that shows the first half of it. The host must run the test file before counting any finding as reproduced:
   - the file: `C:/Users/User/AppData/Local/Temp/claude/s/551298434042/scratchpad/reads/fable-tests/rp/src/ui/zz-fable-read.test.tsx`
   - it sits in a private copy of `raptor-port/src` (`…/fable-tests/rp`), whose `node_modules` is a **junction** to the
     main checkout's — unlink the junction before deleting that folder. To run: copy the one test file into a real
     checkout of `2002a7f94` at `raptor-port/src/ui/` and run `npx vitest run --project raptor src/ui/zz-fable-read.test.tsx`.
   - expected on `2002a7f94`: the three `F` groups fail (4 tests), the three `P` probes pass.
3. **Blind:** `HANDOFF.md`, `docs/handpass/` and every `read-astra / read-fable / read-opus / read-security` file were
   not opened. No handoff block appeared in my context. Two files already in the scratch `reads/` folder
   (`astra-run.log`, `src.diff`) were seen by name only and not opened.

Rulings opened in full: D3329, D3337, D3338, D2731, D2655, D2628, D2623. Plan §19.6–§19.8 and the step-0 read F9–F12
read whole.

---

## Findings — 3, ranked

### 1. MEDIUM — a master admin's own report rings his own bell, and while he is on Help nothing puts it out

**Who, what, what goes wrong.** Saber (master admin) opens Help, types a report and presses Send report. His report
appears in the Bug reports list in front of him — and his bell lights. He presses the bell: a note says "1 new bug
report" and nothing else happens, because the bell's only action is to open Help and he is already there. Every press
repeats the note. The bell stays lit until he leaves Help for another page and comes back, when his own report is then
badged NEW. (The same would hold for any report that arrives while a master admin has Help open; today only his own
filing can do that, since nothing brings another device's change in live.)

**Cause.**
- `state/reports.ts unseenIds()` counts every stored report with no "seen" row of his — his own included.
  `bugAlert()` is that count. (The repo's own test shows this half: `ui/help.test.tsx` "the master admin's list shows
  category…" — the master admin files two himself and `#notifyBell` is `on`.)
- `ui/HelpPage.tsx`: the only call of `markReportsSeen()` is the effect keyed on `[all]`, which runs when the page is
  mounted. `send()` files and calls `notify()` but writes no "seen". `HelpPage` stays mounted (`ui/Shell.tsx`:
  `{page === 'help' && <HelpPage />}`), so the effect never runs again.
- `ui/topstate.ts bellTap()`: `if (bugAlert()) { toast(…); setPage('help'); notify(); return }` — on Help already, a
  no-op.

**Not the stored-data exclusion:** it happens again for every new report a master admin files.

**Fix, step by step.**
1. `ui/HelpPage.tsx send()`: after a successful `fileReport`, where `all` is true call `markReportsSeen()` and discard
   what it returns (so his own report is not badged NEW), before `notify()`:
   `if (all) markReportsSeen()`.
2. `ui/topstate.ts bellTap()`, the bug branch: where the page is already Help (`CURPAGE === 'help'`), call
   `markReportsSeen()` there before `notify()` — so a press on a lit bell while the list is on screen puts it out
   (the list is the acknowledgement, and it is on screen). Elsewhere unchanged.
3. Tests first (the `F1` pair in my file): Saber on Help sends from the form → `bugAlert()` false and `#notifyBell`
   not `on`; a press on the bell on Help leaves `unseenReports()` 0.
4. Leave `unseenIds()` as it is, so a second master admin is still rung by Saber's report (D2731 Q5), and the
   existing tests that use a master admin's own filing as their fixture still hold.

### 2. MEDIUM (words on screen) — Help still tells every filer "The schedulers see every report."

**Who, what, what goes wrong.** Osprey (149's member) opens Help. Under "Report a problem" the line reads: "Spotted
something wrong, or something that could work better? The schedulers see every report." Since BL4 that is untrue:
Kestrel, 149's own scheduler and admin, is shown no list and is not rung (D3329: "A squadron's own admin no longer sees
bug reports"). Osprey is told his squadron's schedulers will read it; none of them can. The same promise is made to
every member and admin of every squadron.

**Cause.** `ui/HelpPage.tsx` line 100 — the line was not touched by the step; `ui/help.test.tsx` line 127 pins the old
words. D201: the ruling's leftovers are fixed in the same change.

**Fix, step by step.**
1. The new words are his (words people read: Opus drafts, a fresh Fable adjusts, then to him — D2441, D2611). A
   draft that says only what is true: "Spotted something wrong, or something that could work better? The master
   admins see every report."
2. Change `ui/HelpPage.tsx` line 100, the test's expectation at `ui/help.test.tsx` line 127, and the quoted words in
   the comment at `ui/html.ts` line 223.
3. Until he has chosen the words, the least that stops the untruth is dropping the second sentence.

### 3. LOW — the permissions table answers that every admin may read every bug report

**The failure.** `allows('admin', 'BugReport', 'R', <Osprey's person>, <Kestrel's person>)` returns **true**. The
brief names "the read rule in `perms.ts` and `docs/data-model.md` §11" as part of the promise; D3329 makes every
report a master admin's alone. No screen asks the table this today (the screens ask `mayReadAllReports`, which is
right), so nobody sees a wrong list now — but the table is "the one rule under every question", and it is what the
database step's roles are written from: read as it stands, every squadron's admin reads every squadron's report text,
the very leak plan §19.6 warned of for members.

**Cause.** `state/perms.ts` PERMS: `[T.bugreport]: row(cell('R', 'C R'), cell('', 'C R'))` — the admin cell's first
part is "all", so `allows` returns at `c.all.includes(act)`. The master-only limit lives only in a comment and in
§11's parentheses. The sibling row is written the safe way: `[T.bugseen]: row(cell('', 'C R'), NONE)` with §11 "C R
**own** (a master admin's alone — D3329)".

**Fix, step by step.**
1. `state/perms.ts`: `[T.bugreport]: row(cell('', 'C R'), cell('', 'C R'))`; keep the comment, saying the master
   admin's read of every report is the named question `mayReadAllReports` (the table can only say "own").
2. `docs/data-model.md` §11, BugReport's admin cell: from "C R **own**; R (every report: a master admin's alone —
   D3329)" to "C R **own** (every report read by a master admin alone — D3329)", so the test that holds §11 and the
   table as one (`perms.test.ts`) still passes.
3. Test first (`F3` in my file): `allows('admin', T.bugreport, 'R', other, me)` false; own true.
4. Nothing else reads the cell: `fileReport` passes `owner` = his own person, so `bug.file` still authorises.

---

## Explicit negatives — what I checked and found nothing in

**BL4 — bug reports**
- **Every place a new row prefix must be registered** (compared site by site with the bell's Show row, `bellsqn:`):
  `SETTINGS_ROW_PREFIXES` (so a bare write is refused), `storage/keyowner.ts` (everyone's, never a squadron's),
  `storage/tables.ts`, `perms.ts` T / PERMS / COMMAND_OPS / MASTER_ONLY_COMMANDS, the member section's `settings`
  case, `REPORT_TYPES` in `people-settings-wire.ts`, `undo/timeline.ts NOT_STEPS`. All present; none missing.
- **Who is rung:** `bugAlert` → `unseenIds` → `mayReadAllReports` (session, role in force admin, master account). Read
  by both bell bodies through `ui/topstate.ts bellOn / bellTap` and `ui/Shell.tsx` (in the memo's deps). It never reads
  the Show row, so "always, even switched off" holds. A squadron's admin, a Plan holder, a member, a master admin in
  the member view: not rung, no list.
- **Who reads:** `everyReport` is not exported; `reportRows` is the only reader a screen has. No whole-store export or
  other reader of the rows exists (searched every `store.keys` use and every `collection === 'settings'` reader).
- **The gate, read line by line** (`bugRowViolation`): no edit, no delete, by any actor; only `bug.file`; `pid` the
  actor's own; a stored `who` refused; exact key set; id equals its row; `t` now; category and text; `u` a stored
  squadron reachable by the account as saved (traced `levelFrom`: home, View, Plan, any for a master admin, a master
  admin in the member view included) — the same test the door's `UNIT` already passed (`readableUnits`). "Seen": only
  new, only `bug.seen`, only a master admin in the admin view, only under his own person, only of a stored report.
  `judgedElsewhere` cannot be raised by app code.
- **Stamp `u`:** Help is offered on a view-only squadron (`VIEW_ONLY_PAGES`), so a report sent there wears that
  squadron; the gate allows it. (Probes P1–P3, unrun.)
- **Undo:** both commands return before `recordEntry`; no change-history line is made for either.
- **The grey number:** `.bl-sqn` is a global rule (not scoped to the bell), never `.sqc`; first in `.bughead`; none on
  "Your reports"; none with one squadron.
- **Person renamed / archived:** the name is read live from the person; no stored name.
- **No save can be refused for an honest filer** except by the gate (searched `command/` for every refusal).

**BL3 — the badge and the ☰ menu**
- Every caller of the switch: the badge (`Shell.tsx`), the menu line (`Drawer.tsx`), the Input window's lifted chip
  (`InputWindow.tsx`), and the door itself (`store.ts switchFrom`, `afterSwitchAsk`). All ask `maySwitchViewHere`;
  the raw switch is test-only. No other "Back to the admin view" control exists.
- The lifted chip and the held window's band appear only where `heldByMemberView` is true — the squadron in view,
  admin of it by account — exactly where `maySwitchViewHere` is true, so no band points at a dead badge.
- The Tracker's member-view cover names another bound squadron only in a state no press reaches (the switch always
  asks first, the pick is guarded).
- Words: `roleWord` and the menu's line both read `viewOnlyPick`; home squadron in the member view still "Member";
  Plan and master "Admin"; a member with View "View only", a span. The memo's deps hold `viewOnly` and `canSwitch`.
- An admin on a squadron his account only views is never stuck: the Schedules pick to his own squadron is untouched.

**BL3 — "Hunter · 142" in the boxes and the Signed line**
- Every reader of the frozen names: `signedLineHTML` (edit week, View-only Sched, the board — `ui/board.ts`), the
  Amendments panel's "appr …" and hover (`ui/ALPanel.tsx`), the publish note "approved by …" (`publishALDay`). All
  print the frozen words; none looks a person up by the frozen text, none validates it as a callsign, none limits its
  length (searched `schema.ts`, `overlay.ts`, `weekrows.ts`, the gate).
- Frozen at both publishes (`publish.ts` first publish l.514, `alIssue` l.1497), read before `signClear`; a later move
  cannot change it; an older version prints what it froze.
- A name never splits: `.signedln .sl-n{white-space:nowrap}` covers "Saber · 142" whole.
- `signPeople` (who is offered) is untouched; CUR CK gets no outside names; with `SIGN_NUM` unset (engine-only tests)
  every name is plain.
- Not in the rulings, left as they are, named for the host only: the change history's "Signed · PLANNED BY · Hunter"
  line and the sign-later note "Later: Hunter signs" name another squadron's man with no number. D2655 D12 and D3337
  speak of the box and the Signed line only — a question for him if wanted, not a finding.

**The host's three readings** (the schedule day's own date; a member-view admin keeps the switch; a non-master's
"Your reports"): each is built exactly as stated and marked in code; I found no fault in how any is built. One
visible consequence of the second, for his picture: the button then reads "HUNTER · VIEW ONLY" while its hover says
"Back to the admin view", and the Input window's lifted chip copies those words.

---

## Tidiness note — the changed lines only; filed, not fixed

**Duplicated where one helper would do**
- `perms.ts maySwitchViewHere` repeats, a fifth time, the test "his account is an admin's and he is a master admin or
  admin of this squadron that day" already written out in `pageUnit`, `ownPageMayBe`, `trackerCoverKind` and
  `heldByMemberView`.
- `HelpPage.tsx`: the box's `maxLength={1000}` is typed again beside `BUG_TEXT_MAX`, which exists for exactly this.
- `HelpPage.tsx numOf` reads a squadron's number its own way; `Drawer.tsx` already imports `sqnNum` from `ui/export`
  for the same thing (not checked whether the two differ on a squadron no longer stored).
- `reports.ts`: `unseenReports()` and `bugAlert()` are both thin wrappers of `unseenIds()`; `BUG_CATS` is re-exported
  from `reports.ts` though it now lives in `reports-model.ts`.

**Names or comments now untrue**
- `ui/Shell.tsx` ~l.488: "when an ADMIN has unseen bug reports" — a master admin now.
- `ui/HelpPage.tsx send()`: "Describe the problem first — a sentence is plenty" is also what he is told when the
  save itself was refused (`fileReport` returns null for both); and the comment on `fileReport` says "the caller
  toasts" as if one message fitted all.
- `engine/schema.ts` l.559 and l.583, `engine/publish.ts` l.513 and l.1866: the frozen four are called "callsigns";
  they are now the box's words, a number included for another squadron's man.
- `docs/ui-contracts.md` ~l.6853 still heads the list "(admins only)", put right only by the paragraph after it.
- `ui/html.ts` l.223: the comment quotes "The schedulers see every report" (finding 2).

**Left that nothing calls** — nothing found: `setSignNum`, `signWords`, `maySwitchViewHere`, `mayReadAllReports`,
`REPORT_TYPES`, both prefixes and both table names each have a reader; `mayViewAsMember` keeps three.
