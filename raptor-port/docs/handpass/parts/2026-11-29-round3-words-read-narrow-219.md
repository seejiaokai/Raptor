FINDINGS: 2

Narrow read of be008bf40 (D2947, D2948, D2949). Fresh, blind reader; I changed nothing in the repository.

How I checked: I copied raptor-port/src and its config into
C:/Users/User/AppData/Local/Temp/claude/37df10f156419f1e/b4e36bfd-836a-466d-a8ec-00056ace496f/scratchpad/narrowread/
(node_modules was linked in for the run, then unlinked). In that copy the commit's three test files pass (92 tests). The
claims below are written as tests in that copy: a new block at the end of `src/leavewar/groupwrite.test.ts`, headed
"NARROW READ 219", and `src/ui/zz-narrow-across.test.ts`. Each one fails on the code as committed.

## Verdict per ruling

- **D2949 (the ✕ hover): right and complete.** `hideTitle` is the only source of the words. The board's warning list
  (ui/board.ts) and the week's list (ui/html.ts) both read it, and no other hover exists. The only test that holds the
  string (`warnwords.test.ts`) is updated. The old words survive only in D2946's full row, which is history. The walk
  scripts (`r3w-a-w1/w2/w4.mjs`) already carry the new words, as uncommitted changes in that working copy.
- **D2948 (the member's award card): right.** `oilSourceLine(false, undefined)` returns exactly "Awarded by hand by an
  admin." because `!auto` is true. Both kinds of hand award are one ledger entry marked `award: true`
  (leavewar/state/store.ts, around line 3958): the grid's award by hand and the OIL tracker's credit, both made through
  `grantTo`. So both reach the member through the same `AwardSheet` (Matrix.tsx, around line 4465), and the admin's card
  uses the same `oilSourceLine`.
  One stale check is left outside the app: `raptor-port/scripts/handpass/mv/mv-10-awards.mjs` line 137 still requires
  `/only an admin can change it/` in the member's award sheet, so step B1 of that walk script will now fail if it is run
  again. Fix: change that test to `/Awarded by hand by an admin\./`. It is a walk script, not app code, so I have not
  counted it as a finding.
- **D2947 (the refusal lines): right for the cases it lists, with two gaps (below).** Checked against every caller:
  - The one-man line has five callers: removeInput (inputedit.tsx 2150), commitInputEdit (1363), the calendar drag
    (caldrag.ts 117), the opened day's Delete key (InputsCal.tsx 984) and the window's foot (InputWindow.tsx 1275).
  - The shared line has seven: inputedit.tsx 1363, 2150 and 2387, caldrag.ts 117, InputsCal.tsx 969, 983 and 1007,
    and the window's foot.
  - The one-man line: man able, suspended, archived or deleted × filer able, suspended, archived, an admin or with no
    account. Every combination gives the line the ruling asks for, and every one ends with a full stop, as the toasts
    and the foot expect. A man with no account is still named — that is the builder's reading, noted under Q1.
  - The shared line: what each caller passes ("change / delete / move this for everyone") still comes back with no
    full stop, as before. The window's foot adds one, so it reads "Only an admin can change this for everyone." A filer
    who is suspended, archived or deleted gives "Only an admin can …". Two earlier lines still come first: the filer's
    own "switch is off" line (D731 (8)) and the "A scheduler has changed who is in this" line. An admin filer is still
    named; that is true, and was so before.
  - The window foot's fallback (`Only ${who || 'its owner'} …`) can never be shown, because `readOnly` needs a saved
    input.

## Finding 1 — the across-move refusal still names a man who cannot sign in (a twin path the fix missed)

- **Where:** `raptor-port/src/ui/inputedit.tsx`, `acrossMoveWords` (about line 172). Its words reach the window's
  Save, the calendar's drag and the Delete, through `whoDoorRefusal` and the gate.
- **What happens:** Ranger (a 142 member) is moving to 149 on Thu 16 Jul. His account is suspended (any 142 admin may
  do this before the move). Hunter (142's admin) deletes Ranger's leave of 14–17 Jul from 142's list.
  - It says: "Blocked: Ranger is 149's from Thu 16 Jul. Only Ranger or an admin of both 142 and 149 can change leave
    that runs across his move."
  - Ranger cannot sign in, so under D2947 it should say: "Blocked: Ranger is 149's from Thu 16 Jul. Only an admin of
    both 142 and 149 can change leave that runs across his move."
- **Test:** `src/ui/zz-narrow-across.test.ts` in the copy. It fails, and its output shows the "Only Ranger or …" line.
- **Cause:** the line names `PEOPLE[pid].cs` with no test of whether he can sign in. D2947 changed only `oneManRefusal`
  and `sharedRefusal`.
- **Fix:** move `signedOut` above `acrossMoveWords`, or export it, and build the line like this:
  `const who = signedOut(String(pid)) ? '' : \`${cs} or \``, then
  `` `Blocked: ${cs} is ${numOf(to)}'s from ${noticeDay(d)}. Only ${who}an admin of both ${numOf(from)} and ${numOf(to)} can change leave that runs across his move.` ``.
  The first "Ranger is 149's …" stays, because it describes the leave, not who may change it.
- **Scope note for the host:** the ruling's opening sentence is general ("A refusal line on an input names only people
  who can still sign in"). Its row, though, says it narrows D2944 and the shared line, and this line's words were his
  own earlier approval (D2240). If the general sentence is not read as covering it, this goes to him as a question
  (D90/D201), not as a fix.

## Finding 2 — the shared line still names a filer who has no account; the one-man line leaves the same filer out

- **Where:** `sharedRefusal` (inputedit.tsx 2207), against `oneManRefusal`'s `signsIn` (2226).
- **What happens:** Ranger files a Meeting for Ranger, Hex and Outlaw. An admin then re-links Ranger's sign-in to
  another person (Admin → Users; `updateAccount` with a new person allows it), so Ranger has no account and cannot sign
  in. Hex (in the input, not its filer) presses Delete for everyone.
  - It says: "Only Ranger — who filed it — or an admin can delete this for everyone".
  - It should say: "Only an admin can delete this for everyone".
  - The same state on an input of one gives "Only Hex or an admin can delete this input." The one-man line already
    leaves out a filer with no account, so the two lines now disagree about the same person.
- **Tests:** N1 fails (the shared case); N1b passes and shows the one-man line leaving him out.
- **Cause:** `signedOut` treats "no account" as able to sign in, on purpose. That was meant for the man, but
  `sharedRefusal` applies it to the filer, where the one-man line's own filer test (`signsIn`) needs an account.
- **Fix:** in `sharedRefusal`, test the filer the way the one-man line does, apart from the admin part:
  `if (PEOPLE[by] && (signedOut(String(by)) || !accountOfPid(String(by)))) return \`Only an admin can ${what}\``.
  Add N1 as a test.

## For the host, not counted (no new fault from this commit)

- **Q1, a reading to put to him:** a MAN with no sign-in at all is still named. For example, Outlaw is told "Only
  Harpoon or an admin can change this." about Harpoon's input, though Harpoon (no account in the demo, like most of the
  roster) can never sign in. The commit's comment calls this a reading ("the ruling names suspended and archived
  only"). His wording "names only people who can still sign in" may cover it. It is the builder's reading, not his
  word, so it should be marked as a reading and put to him, or he confirms it.
- **Already there before this commit, the same kind of twin:** with the members' switch off, someone in a shared input
  who did not file it (Hex in Ranger's Meeting) is told "Only Ranger — who filed it — or an admin can delete this for
  everyone". Ranger may not either (`filedForOther` needs the switch on). The one-man line already gets this right
  ("Only Hex or an admin …", D2944/D2856). The scratch test N2 shows it. The same happens once the kind is no longer one
  members may file for others. The fix would be the same idea as Finding 2: in `sharedRefusal`, name the filer only
  when `filedForOther(by, r, r)` is true, or when he is an admin. This is outside D2947, so it goes to him or the
  backlog, not into this fix.
- **Old-shape records only:** `sharedRefusal` reads `grpBy` before `by` and tests only that one person. `grpBy` exists
  only on records in the old shape (engine/inputown.ts removes it), so this is stored data only (D56). Not a finding.

## Files

- The scratch tests: `.../scratchpad/narrowread/src/leavewar/groupwrite.test.ts` (the "NARROW READ 219" block, N1,
  N1b, N2) and `.../scratchpad/narrowread/src/ui/zz-narrow-across.test.ts` (N3). To run them again, link
  `raptor-port/node_modules` into the copy again.
- The app code read: `raptor-port/src/ui/inputedit.tsx` (sharedRefusal, signedOut, oneManRefusal, acrossMoveWords),
  `raptor-port/src/ui/InputWindow.tsx`, `raptor-port/src/ui/InputsCal.tsx`, `raptor-port/src/ui/caldrag.ts`,
  `raptor-port/src/state/perms.ts`, `raptor-port/src/state/accounts.ts`, `raptor-port/src/leavewar/ui/BidPicker.tsx`,
  `raptor-port/src/leavewar/ui/Matrix.tsx`, `raptor-port/src/engine/warnhide.ts`, `raptor-port/src/ui/board.ts`,
  `raptor-port/src/ui/html.ts`.
