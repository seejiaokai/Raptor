# Security read — BL3 + BL4 (bug reports saved; another squadron's signer wears its number)

Reader: fresh, blind security reader (Opus). Copy read: D:/rr/a283 (snapshot of 2002a7f94). The copy holds no history,
so the diff 778e7ac0e..2002a7f94 was read (read-only) from the main repository's object store; every file judged was
read in the copy. No HANDOFF.md, handpass sheet or other reader's report was opened.

**Limits of this read:** the shell tools were refused for this session part-way through (a worktree-isolation guard), and
the copy has no node_modules, so no test was run. Every conclusion below is from the code paths, named by file and
function. With no hole found, no failing test was written.

## Findings: 0

No hole found in the four areas asked. Explicit negatives follow, then two observations that are not findings (no
door the app offers reaches them today), and the §11 check.

## 1. The commit gate (state/perms.ts bugRowViolation, cmdAuthorize, ownershipChecks)

- **Filed as someone else — closed.** `bugRowViolation` requires the actor's role admin or member with a personId, and
  `n.pid === String(actor.personId)`; a stored `who` is refused outright (`'who' in n`), and the exact key set
  `cat,id,pid,t,text,u` refuses any extra field. `cmdAuthorize('bug.file')` also requires `meta.owner === personId`
  (PERMS BugReport: admin own C, member own C; pending NONE). The door (state/reports.ts fileReport) sends `me()`.
- **Stamped with a squadron he holds nothing of — closed.** `u` must be a unit both before the command and in the store
  now, and `levelBefore(levelAcct(saved), u, todayIso(), before) != null` over his SAVED account row (actorRowBefore,
  with `saved.pid === person`). units-model.ts levelFrom gives non-null only for his home that day, a live grant that
  day (View or Plan — a future or ended grant gives null), or a master mark (any unit). A master admin or Plan holder in
  the member view keeps the same reach (his stored role is read), which matches the plan's "kept as View".
- **Unknown category, over-long, blank or untrimmed text, a moment not now, an id not its row's — closed** (each its own
  refusal; BUG_CATS and BUG_TEXT_MAX are the same list the door reads, state/reports-model.ts).
- **Edit or delete of a report — closed** for every actor: any change with a before-image is refused ("changed" /
  "deleted") before the command type is even looked at.
- **Another admin's "seen" — closed.** `bug.seen` is in MASTER_ONLY_COMMANDS (saved row's master mark, role in force
  admin); the gate re-asks `a.role === 'admin'` and `actorRowBefore(env).master === true`, requires the key to start
  `bugseen:<his own pid>:`, the report id to be letters/digits and stored, the value exactly `{ at: now }`, and refuses
  any before-image — so nobody adds, changes or deletes another man's seen, and nobody deletes his own to relight. A
  colon inside a person id cannot be used to pass as another (the remaining id must match `[a-z0-9]+`).
- **Order in the gate — sound.** `bugRowViolation` runs in ownershipChecks before the admin early return (the member
  section's `return null` for admin/system), and every check before it only refuses; `ownershipViolation` is the one
  caller and runs ownershipChecks for every envelope. The system actor has no person: it files nothing and sees nothing.
- **Undo / Redo / restore — closed.** Both commands are in undo/timeline.ts NOT_STEPS, so no step holds a report or a
  seen row; any restore that would put one back, remove one or change one meets "written by another command" (a new
  row whose type is not bug.file / bug.seen) or "changed / deleted" (a before-image). A rollback restores the settings
  snapshot raw, but only for the command being rolled back. `judgedElsewhere` exempts only a seed by the app and a
  remote change by someone not signed in here — neither is raised by any door (the gate's own note; no code outside
  tests).
- **Bare writes** to either prefix outside a command are refused by the settings write hook (both prefixes are in
  SETTINGS_ROW_PREFIXES; the builder's V26 test pins it).

## 2. The read rule (state/perms.ts mayReadAllReports, state/reports.ts reportRows / unseenIds, ui/HelpPage.tsx)

- **Every report** is returned only when `SESSION && isAdmin() && isMasterAccount(SESSION.user)` — the role in force is
  admin and his account carries the master mark. A squadron's own admin, a Plan or View holder, a member and a master
  admin in the member view get only rows whose `pid === me()`.
- **Where reports are drawn:** HelpPage's list (`#bugAdmin`, shown only when `all`), HelpPage's "Your reports"
  (`rows` from reportRows, so his own only), the bell (`bugAlert`), the bell tap's toast count (`unseenReports`,
  ui/topstate.ts bellTap, behind `bugAlert()`). Searched the whole of src (tests aside) for every reader of
  reportRows, unseenReports, bugAlert, markReportsSeen and both prefixes: there is no other. The bell's own line list,
  the changes window and the edit log write nothing for a settings command (state/changelines.ts: "every settings
  record write none"), and neither command is an Undo step, so no History label names a report.
- **Sign-out, another sign-in, same browser:** reportRows and mayReadAllReports read the session at each render; the
  NEW badges (`fresh`) are HelpPage's local state, lost with the shell's unmount at sign-out (and Logout reloads the
  page). Nothing of one person's list is carried into the next.
- **Master mark taken away:** isMasterAccount reads the account list, which the accounts loader rebuilds after the
  command; HelpPage re-renders through useVersion, so the list goes at the next render.
- **Member view:** isAdmin() is false there — no list, no bell, "Your reports" his own (pinned by the builder's tests).
- **Text drawn safely:** the report text, category and filer's callsign are React text nodes; nothing is set as HTML.

## 3. The bell

- `bugAlert` is `unseenIds().length > 0`, and unseenIds returns [] unless mayReadAllReports — so a new report rings
  only a master admin in the admin view, whatever his Show buttons say. Unseen is read per master admin from his own
  `bugseen:<pid>:` rows, written only by `markReportsSeen` under `me()` — one master admin's look cannot put out
  another's (and the gate refuses any attempt by hand). Filing writes no Notice line, so no squadron admin's bell list
  gains anything.

## 4. The Signed line and the sign-off boxes (engine/publish.ts signWords / signNames, state/sign-more.ts, ui/html.ts)

- **Who may sign or be offered is unchanged.** The only change to the boxes is the WORDS of each option and the closed
  box (`signWords(id, di)`); the option values are still the person ids from `signPeople`, which the diff does not
  touch; state/sign-more.ts only adds `setSignNum` (a squadron's number by id). No check anywhere compares a frozen
  signed name with a callsign (searched every reader of `.sign[`, verSigners, signNames, signWords): the names are
  display copies only (signedLineHTML, ALPanel). All three draws escape the words (`esc`) or render them as React text.
- maySwitchViewHere (BL3's view-switch narrowing) only removes a switch; it grants nothing and is asked by the door
  itself (state/store.ts switchFrom / afterSwitchAsk), not only by the badge.

## 5. docs/data-model.md §11 against state/perms.ts

Agree. BugReport: admin `C R own; R (a master admin's alone)` = `row(cell('R','C R'), …)`; member `C R own` =
`cell('','C R')`; pending — = NONE. BugReportSeen: admin `C R own (a master admin's alone)` = `cell('','C R')`;
member — and pending — = NONE. The create rules in §11's prose (as himself, no name stored, home / View / Plan that day
or any for a master admin, category from the form, trimmed text ≤ 1,000, now; no update or delete; seen only his own,
by a master admin in the admin view, of a stored report) are each a line of bugRowViolation.

## Observations — not findings (no door reaches them today; for the database step)

- **O1. The matrix cell says every admin reads every report.** PERMS BugReport's admin column has R in `all`, with the
  master-only limit carried only in §11's parentheses and in mayReadAllReports — the same convention the Unit row uses.
  Nothing reads `allows(T.bugreport, 'R')` today, so nothing leaks. At the database step, the server's read rule for
  BugReport must be taken from §11's parentheses (a master admin), not from the bare R, or every squadron admin would
  read every report. Suggested: name this in data-model.md's "For the server" line for BugReport (it already says "a
  filer his own, a master admin every one, nobody else" — keep it that way when the roles are drawn).
- **O2. With nobody signed in, `me()` answers the headless default person** (state/perms.ts me: `w === null` falls
  through to ME, which state/store.ts setSession sets to DEFAULT_ME on logout), so reportRows() with no session returns
  that person's reports. No screen draws Help without a session and fileReport refuses (isMember), so no one sees it.
  Hardening, one line: in state/reports.ts reportRows, return [] when `!isMember()` (as fileReport already does).
- **O3. The change log names the filer.** A `bug.file` group's ChangeBatch row (state/changebatch.ts) carries
  `type: 'bug.file'`, the actor's account id and the row key — no text — and §11 lets every member read ChangeBatch.
  Not drawn anywhere; at the database step it tells a member who filed a report and when, not what. Worth one line in
  the server notes if that matters to him.

## Tidiness note (filed, not fixed)
- Duplicated: none worth a helper — unseenReports and bugAlert both wrap unseenIds.
- Untrue: none found in the changed lines' comments.
- Unused: none found.
