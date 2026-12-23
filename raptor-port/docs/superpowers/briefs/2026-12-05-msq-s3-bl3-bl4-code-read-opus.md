# Fresh blind Opus code read — the bell section's BL3 and BL4 (`778e7ac0e..2002a7f94`), 5 Dec 26

Reader: a fresh Opus, blind. Brief: `raptor-port/docs/superpowers/briefs/2026-12-05-msq-s3-bl3-bl4-code-read-brief.md`.

## How this read was done, and its limits (say these first)

- **The base commit is not in the read-only copy** (`D:/rr/a283` holds two commits: the branch's tree and the brief).
  `git diff 778e7ac0e 2002a7f94` was therefore run read-only in the main checkout's git, `raptor-port/src` only; I
  confirmed the copy's `state/reports.ts` is byte-identical to `2002a7f94`'s. Every file I read was read in the copy.
- **Blindness:** I did not open `HANDOFF.md`, anything under `docs/handpass/`, or any `read-astra/fable/opus/security`
  file. No handoff block appeared in my context. Note: the copy DOES contain the builder's brief
  (`briefs/2026-12-05-msq-s3-bl3-bl4-build-brief.md`) although the read brief says it was taken out — I did not open it.
- **No test was run.** Part-way through, every shell call (Bash and PowerShell) was refused by the worktree-isolation
  hook, so the two failing tests below are written, not run:
  `C:/Users/User/AppData/Local/Temp/claude/s/551298434042/scratchpad/reads/opus-tests/opus-read-findings.test.tsx`.
  Each finding below also carries its exact code path, so the host can reproduce it either way.
- Rulings opened in full: D3329, D2731, D2628, D2655, D2646, D2638, D3337, D3338, D2623; plan §19.6–§19.8; step-0
  read F9–F12.

## The roll-call (every place the promise lives, and what I found)

| Surface / door | Should show / do | Found |
|---|---|---|
| Help → "Bug reports" list (`ui/HelpPage.tsx`) | master admin in admin view only; every report; grey number first on title line | has it |
| Help → "Your reports" | everyone else, own only, no number | has it |
| The bell's light (`state/reports.ts bugAlert`, read by `ui/Shell.tsx`, `ui/topstate.ts bellOn`) | master admin only, whatever Show says; out once HE has looked | has it, **but see F1** |
| The bell's tap (`ui/topstate.ts bellTap`) | goes to Help, whose list puts the bell out | **F1**: on Help already, the tap cannot put it out |
| The look (`markReportsSeen`, Help's mount effect) | his own "seen" rows only | has it — **only at mount (F1)** |
| Saved rows: keyowner, tables, SETTINGS_ROW_PREFIXES, command declare, NOT_STEPS, gate | all six | has it |
| Gate (`perms.ts bugRowViolation`) | as himself, no `who`, home/View/Plan/any-for-master, category, length, no edit/delete, own "seen" by a master only | has it |
| Permissions table / data-model §11 | master reads all | has it (cell note convention, as Unit's) |
| Sign-off box list + closed box (`ui/html.ts signoffHTML`) | "Hunter · 142" for another squadron's man that day | has it |
| Frozen record at first publish + amendment (`engine/publish.ts signNames`) | kept with the number | has it (both and only both freeze sites) |
| Signed line (`ui/html.ts signedLineHTML`) — Edit Schedule, board, View-only Sched | prints the frozen words | has it |
| AL publish toast "approved by …", Amendments panel tooltip | read the frozen words | has it (see note N1) |
| **The OIL list's held sign-off box** (`ui/oilsign.ts holdSaid` → `ui/OilDayList.tsx HeldSign`) and its foot "Later: … signs" | a copy of the box: "Hunter · 142" | **MISSING — F2** |
| Name badge (`ui/Shell.tsx #roleBadge`) | "· View only" where he can only look; plain words + no press where his account only Views | has it |
| ☰ menu line + switch (`ui/Drawer.tsx`) | the same words; no switch line there | has it |
| Switch's own door (`state/store.ts switchFrom`, `afterSwitchAsk`) | refuses on such a squadron | has it |
| Input window's lifted chip (`ui/InputWindow.tsx`) | only where the member view holds it — the same condition | has it (copies the badge's words) |

## Findings, ranked

### F1 (medium) — A master admin's bell lights for a report already on his screen, and the bell's tap cannot put it out

**Who / what he presses.** Saber (master admin, admin view) is on Help and sends a report with the form. Or: he is on
Help and a report arrives from another device/tab (Osprey's, or Mako's — another master admin's).

**What goes wrong.** The report appears in the "Bug reports" list on his screen (no NEW badge), and at the same moment
his bell lights. He taps the bell: a note says "1 new bug report", he stays on Help, and the bell stays lit. It goes out
only if he leaves Help and comes back. For his own report it is also a bell for something he has just written himself
(the code it replaced said of filers "they filed the report, they don't need telling about it").

**Cause (exact path).**
1. `ui/HelpPage.tsx` `HelpPage`: the look is `useEffect(() => { if (!all) return; const un = markReportsSeen(); … }, [all])`
   — it runs once, when the page mounts (or the view switches), never when a report arrives while the list is up.
2. `state/reports.ts unseenIds()` counts every stored report with no `bugseen:<mine>:<id>` row — his own included —
   so after `fileReport` (`send` → `notify()`), `bugAlert()` is true and `ui/Shell.tsx`'s bell draws lit.
3. `ui/topstate.ts bellTap`: `if (bugAlert()) { toast(...); setPage('help'); notify(); return }` — `ui/Shell.tsx` mounts
   `<HelpPage />` only while `page === 'help'` (line ~745), and it is already mounted, so nothing re-runs the look.

**Proof.** Test F1 in the scratchpad file (`bugAlert()` expected false after Saber sends on Help; and after `bellTap()`):
fails on `2002a7f94` by the path above. The existing V25 test (Saber files on 150 then `go('help')`) never reads the bell.

**Fix, step by step.**
1. `ui/HelpPage.tsx`: read the count in render and make the look follow it —
   `const unseen = all ? unseenReports() : 0` (import `unseenReports` from `../state/reports`), and change the effect to
   ```ts
   useEffect(() => {
     if (!all || !unseen) return
     const un = markReportsSeen()
     if (!un.length) return
     setFresh(prev => new Set([...prev, ...un]))   // a report that arrived while he looks gets its NEW badge too
     notify()                                       // HIS bell goes out
   }, [all, unseen])
   ```
   (it stops by itself: after the look `unseen` is 0). This keeps "seeing the list is what clears it", and makes it true
   while the list is up, so the bell's tap on Help has nothing left to do.
2. `state/reports.ts unseenIds()`: leave out his own reports —
   `everyReport().filter(r => r.pid !== String(mine) && !seen.has(r.id))` — so a master admin is never rung for a
   report he sent himself (D3329 rings master admins for a *new* report; one he typed is not news to him). If the host
   reads D3329 as ringing him even for his own, skip this step: step 1 alone already stops the stuck bell.
3. Add the two tests in the scratchpad file to `ui/msq-s3-reports.test.tsx` (V24's block), red first.

### F2 (low) — The OIL list's held sign-off box reads "Hunter" while the box behind it reads "Hunter · 142"

**Who / what he presses.** Hunter (142's admin, Plan of 149, Scheduler tick) is on 149's Edit Schedule, on a day that has
an unanswered OIL question (a weekend or holiday with an input on it). He picks his own name in 149's PLANNED BY box.

**What goes wrong.** The pick is held and the day's OIL list opens, showing the held box "PLANNED BY  Hunter — waiting
for your answer" and, at its foot, "Later: Hunter signs …". The box itself, and once published the Signed line, read
"Hunter · 142" (D2655 D12, D3337). The held box is the one picture of the sign-off box the change did not reach — its own
comment says it is drawn "as the board's box reads them".

**Cause.** `ui/oilsign.ts holdSaid()` builds `cs: String(PEOPLE[hold.who]?.cs || hold.who)`; BL3 moved the box
(`ui/html.ts signoffHTML`) and the frozen record to `engine/publish.ts signWords(id, di)` but not this copy.
`ui/OilDayList.tsx HeldSign` and `footSaid` print `held.cs`.

**Proof.** Test F2 in the scratchpad file: `signWords(PID.hunter, 2)` is "Hunter · 142" (the premise, already held by
V28), `holdSaid({ di: 2, role: 'plan', who: PID.hunter }).cs` is "Hunter" — expected "Hunter · 142".

**Fix, step by step.**
1. `ui/oilsign.ts`: add `signWords` to the `../engine/publish` import.
2. In `holdSaid`, replace `cs: String((PEOPLE as any)[hold.who]?.cs || hold.who)` with
   `cs: signWords(hold.who, hold.di) || String(hold.who)` (the hold only stands while its day and squadron are in view —
   `holdStands` — so `signWords`' reading of the week and squadron in view is the held day's).
3. Update the comment above `holdSaid` to name `signWords` as the one body, and add test F2 to
   `ui/msq-s3-badge-sign.test.tsx` V28, red first. The foot then reads "Later: Hunter · 142 signs …" — words a fresh Fable
   may want to look at (D2441); the box itself is the ruling's.

## Notes (not findings — no concrete failure, or a reading for the host)

- **N1 — the Amendments panel's tooltip** (`ui/ALPanel.tsx` line ~73) joins the frozen four with " · ", so it now reads
  "CUR CK Kestrel · SKED CK Hunter · 142 · PLANNED BY Saber · 142 · APPROVED BY Kestrel". Still readable (the role words
  separate the names); a tooltip only. Leave, or join with " / " if the host wants it cleaner.
- **N2 — the change history's sign-off line** (`ui/oilsign.ts writeSign` → `logAction(... 'Signed · SKED CK · Hunter')`)
  stays plain. No ruling asks for the number there; named so it is a choice, not a miss.
- **N3 — a report whose filer is later deleted** reads with no name in the master list (`Row`: `cs` undefined → date
  only). Person delete is rare and the database step will decide what a filer's delete does to his reports; not a
  finding today.
- **N4 — a refused filing says "Describe the problem first"** (`HelpPage send` on `fileReport` null). Only an honest
  report refused by the gate (e.g. a grant ended while the pick still stands) would hit it; I found no ordinary way.
- **N5 — `perms.ts PERMS[T.bugreport]`'s admin cell grants every admin read of every report** (`cell('R', 'C R')`), with
  the master-only rule in the comment and in §11's parentheses, "as Unit's". Nothing at runtime reads that cell for
  reports; consistent with the house convention. Flag only for the database step's table rights.
- **N6 — the readings the brief marks as questions** (the signer's home on the day's own date; a member-view admin of the
  squadron in view keeps the switch; a non-master sees "Your reports") are built as the code says. I found nothing that
  contradicts a ruling in them.

## Explicit negatives (checked, found nothing)

- **Gate, report:** filed only as oneself (`pid` the actor's own person; `who` refused; any other key refused);
  `u` must be in the store and reachable (home / View / Plan today; any for a master — `levelFrom`); category from the one
  list; trimmed, non-empty, ≤ 1000; `t` now; id shape matches the key; no change, no delete (`before != null` refused);
  only `bug.file` writes one; member section's `default` only lets `bugreport:` through for `bug.file`.
- **Gate, "seen":** only `bug.seen`, only a master admin whose role in force is admin (saved row, not memory), only under
  his own person, only for a stored report, only `{ at: now }`, never changed; `bug.seen` is in MASTER_ONLY_COMMANDS.
- **Storage:** both prefixes community (never a squadron's), in SETTINGS_ROW_PREFIXES (a bare write refused), with a
  table each; `store.keys` reads them whatever squadron is in view.
- **Undo:** both commands in NOT_STEPS; neither enters anyone's Undo list.
- **Who reads:** `reportRows` — every report only for `mayReadAllReports` (master + admin role in force); otherwise own
  only. Kestrel, Hunter, Mako: no list, no bell. A master admin in the member view: no list, no bell (reading of D2253).
- **Bell "always":** `bugAlert` ignores the Show buttons entirely. Each master admin's look writes only his rows, so
  another master's bell stays lit (D2731 Q5).
- **Numbers:** grey `.bl-sqn` with no colour class (D2731 Q6), first on the title line, only with more than one squadron;
  none on "Your reports".
- **Kept past Logout:** rows are saved; nothing in memory.
- **BL3 frozen record:** only two freeze sites exist (first publish, `alIssue`) and both call `signNames` → `signWords`;
  the drafts store ids, not names; no export or print reads the signers; no gate parses the frozen callsigns; a version
  frozen before keeps its words.
- **BL3 box:** list options and closed box both read `signWords`; who is offered (`signPeople`) untouched; CUR CK
  unaffected; the day's own men plain; `SIGN_NUM` unset (engine-only harness) leaves every name plain.
- **BL3 badge / menu / switch:** the span is not a button and not in the Tab order; the menu line and the switch line
  follow the same two questions (`viewOnlyPick`, `maySwitchViewHere`); `switchFrom` and `afterSwitchAsk` both refuse on a
  View-only squadron; the Input window's lifted chip only appears where `heldByMemberView` holds, which is the same
  account test as `maySwitchViewHere`, so it never offers a switch the door would refuse; Shell's memo lists hold the
  inputs of the new role word.

## Tidiness note (changed lines only — filed, not fixed; D489)

1. **Duplicated:** `ui/HelpPage.tsx` keeps `maxLength={1000}` as a literal while `state/reports-model.ts` now exports
   `BUG_TEXT_MAX = 1000` "the form's own limit" — read the constant in the form, so the gate, the door and the box can
   never disagree. `state/reports.ts` re-exports `BUG_CATS` (`export { BUG_CATS }`) beside the model's own export — two
   doors to one list.
2. **Untrue comments:** `ui/Shell.tsx`'s bell comment (around lines 485–497) still says the bell lights "when an ADMIN has
   unseen bug reports" and that Help's "admin view is the acknowledgement" — since D3329 it is a master admin's, and
   his own look. (`ui/topstate.ts`'s D769 note is still true.)
3. **Nothing left unused** that I found: `HOOKS` is still used in HelpPage (the toast); the old `REPORTS`, `who`, `seen`
   and `rid` are gone with no reader left (grep across `src`, `probes`, `scripts`); `unseenReports` and `bugAlert` both
   have readers. Small: `unseenIds` scans every stored key twice on every redraw for a master admin — cheap today,
   worth a note for the database step.
