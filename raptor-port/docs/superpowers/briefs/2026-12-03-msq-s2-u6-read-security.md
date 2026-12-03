# U6 — the security reader's report (D1411)

Model: Opus 5.5 (claude-opus-5-5). Fresh and blind: I saw no other reader's report and no walk. No compaction happened
during this read, and no handoff block was pasted in.

Copy read: `D:/cx/u6r-sec` (its files as they stand; it has no git history and no `READ-U6.patch`, so I read the
brief's named files whole where they matter). Background read first, as D2956 asks: `docs/data-model.md` §11 with its
note of 8 Nov 26, `docs/how-we-work-when-needed.md` §The platform and the database, and the headings of
`docs/handover-dataverse.md`. The point that governs this read is that the app's own checks are the only boundary,
because the database refuses nobody.

Proof file (my copy only): `D:/cx/u6r-sec/raptor-port/src/ui/zz-u6read-sec-1.test.tsx`. It has 17 tests and all 17
pass. I ran it alone with `npx vitest run src/ui/zz-u6read-sec-1.test.tsx`, verbose output in
`D:/cx/u6-read-out/sec-run3.txt`; the A→B→A premise re-run is in `sec-run4.txt`. I changed no project code.

## Findings — holes

**None.** 0 high, 0 medium, 0 low.

U6 draws nothing, and its Save does nothing, beyond what the Users page itself shows or does for the person signed in.
Each point below is an explicit negative, each backed by a proof.

## One reading to judge (not a hole — his to decide)

**R-1. Another admin's change undone again before the Save (A → B → A) lets the short row's Save through.**
- **Steps:** Kestrel, on 149, opens Hunter's short row in "From other squadrons" and picks View. Saber ends Hunter's
  Plan of 149, then gives it back. Kestrel opens "▸ 142", then presses Save.
- **What happens:** Hunter is saved with View of 149, and no note is shown (S5 in the proof file, premise asserted,
  passes).
- **Why:** the short row compares his access at the Save with his access when the row opened, not the history in
  between (`UsersPanel.tsx`, ForeignEditor `save`: `accessOf(p.pid) !== p.on.access`).
- **Why it is not a hole:** nothing another admin left in place is undone. The Save lowers a Plan that the opening admin
  saw and chose to lower, so no right taken or changed by the other admin is given back or kept.
- **Why it is still a reading:** his D3101 says "whenever another admin changed that man while the row was open".
  Read word for word, that covers a change put back before the Save.
- **The whole row differs:** it compares its copy on every draw, so a draw that lands during B closes it with the note.
- **If he rules the literal reading:** the fix is to hold a change counter for the man's account and grants (for
  example the revision of his account row and grant rows) in `OpenedOn.access` instead of the access text, and compare
  that at Save.

## Explicit negatives — what I tested and found sound

**S1. The list in Admin's left column shows only the Users page's own headings, for each viewer and each squadron
picked.** Proof: S1, 8 cases, all pass. Each case:
1. Signs in through the whole app.
2. Picks a squadron with the top bar's real menu.
3. Opens Admin → Users and checks the page's squadron.
4. Checks each jump's count against its heading on the Users page.
5. Opens Squadrons and checks the list is the very same list there, with no jump lit.

Viewers and squadrons covered:
- Kestrel on 149; Hunter on 142; Saber on 142; Mako on 150.
- Saber picking 149, and Saber picking 150 (master admin: the page follows the pick).
- Hunter picking 149 (he holds Plan of it: the page follows).
- **Hunter picking 150, where he holds only View:** the page stays 142's, and the list shows 142's counts, never 150's.
- Kestrel was dropped: he holds nothing of another squadron, so his top bar has no squadron button and there is no pick
  to test.

Read in the code:
- The list is drawn from the page's one view (`jumpsOf(view)` in `UsersPanel.tsx`). Each count is the very
  `PageGroup.count` its heading draws, and the page's squadron is `pageUnit('own')`, which never follows a View.
- The list exists only inside `UsersPanel`, which `AdminPage` mounts only for a signed-in admin (`isAdmin()`, else the
  deny message).
- It is drawn through a portal only at a desktop's width (`p.jumpsAt && wide`).

**Already pinned by the build's own tests, and read sound:**
- At a phone's width there is no list on Admin's first screen; drilled into Users, the only jumps are the row under the
  search.
- The window drawn across 821px drops the list and its hold.
- Switched to the member view, there is no Admin page and no list; switched back, the list is fresh.
- Admin left and entered again: the list is fresh.
- The list standing on Squadrons does not mark waiting requests as seen (D216, D227).

**S1b. A press on a jump opens nothing the heading's own press would not.**
- `jumpFolds` opens only a group that is closed, and only Outgoing, Incoming or "From other squadrons" — never "View
  only", Archived, Waiting or a squadron's fold. It writes the same fold choice the heading's press writes, never a
  fold-down and never a row close.
- A jump that is not live (its group hidden by the search) does nothing (`press` returns early).
- Pressed from another Admin page, a jump only opens Users. The run waits until Users is on his screen.
- A jump writes nothing to the store, makes no Undo step and says no note.
- Read; the build's own tests pin the open-row-untouched case.

**S2. D3101 on the short row in "From other squadrons", with a jump press as the redraw in between.** All three
proofs pass. Steps:
1. Kestrel on 149 folds Incoming.
2. He opens Hunter's short row in the block (Hunter holds Plan of 149) and picks View.
3. Another admin changes Hunter, unseen.
4. Kestrel presses the Incoming *jump*, which opens the fold and redraws the page; the row stays open.
5. Kestrel presses Save.

Results:
- **Control** (nobody changes Hunter): View of 149 is written and no note is shown, so the proofs below are not vacuous.
- **Mako ends Hunter's View of *150*** (a line of a squadron other than the page's): nothing is written to 149, the
  note is said once and the row closes. This confirms the hold covers every squadron's line.
- **Saber switches Hunter's sign-in off:** nothing is written, the note is said once and the row closes.

The build's own `msq-s2-u6-d3101.test.tsx` covers the fold-150 and search redraws under "▸ 142", and the whole row.

What I read across every copy of the row:
- The short row has one writer, its Save. A line press only holds a pick, and "Edit on 142 →" only lands on the man's
  own squadron, where a fresh whole row opens from the store.
- The access held at the open (`judgedNow` → `accessOf`) covers his sign-in, his role (master first), whether it is on,
  and every squadron's line.
- Every road that rebuilds the open row's record (`ownWrite`, a landing's `openFor`) takes it afresh from the store,
  and only for the archived row or a newly opened whole row. Neither carries a short row's old copy.
- Every short-row writer the brief names — a squadron's fold, the block and "View only" — is the same ForeignEditor, so
  they share the one check.
- The whole row and the archived row compare their copy on every draw and at every press (`judgeRow` / `askAgain`).

**S3. The Undo and Redo twins.** Both proofs pass.
- **Undo:** Kestrel lowers Hunter's Plan of 149 to View; Saber then ends it; Kestrel's Undo is refused, and Hunter holds
  nothing of 149.
- **Redo:** Kestrel lowers, undoes (the Plan is back), Saber ends it, and Kestrel's Redo is refused. Hunter still holds
  nothing of 149.

One admin's Undo or Redo never quietly gives back what another admin took (D148, D3101's own words).

**S4. Nothing of Admin → Users is left acting after it goes.** Proof: S4, 3 tests, all pass.
- **Signed out from Admin → Users, then a member signs in in the same tab:**
  - No root pad (`scroll-padding-top`) and no `--pin-band` are left.
  - No list is drawn.
  - The Shell is unmounted at sign-out (`App.tsx`), which runs `usePinnedTop`'s cleanup.
- **Switched to the member view from Users:** no pad, no band, no list.
- **Another top page from Users:** no pad, no band.

The build's tests cover Squadrons and the page unmounting.

Read in the code:
- The window's listeners each check that Users is on his screen first.
- `--od-vis` is removed from the top row at cleanup.
- The pad is set only while Users is on his screen.

**S5. The incoming tag in another squadron's fold (D3128) and the fold's as-of-today count.**
- **The tag shows only the ruled words.**
  - The tag is `postingPendingTag` and is shown only when `postingAheadOf(pid).dir === 'in'`, so it reads only
    "posting in 14 Dec" — no where-from, no outcome, no sign-in.
  - It is shown only inside a squadron's fold (`inFold` = `bare`), never in the block.
  - A man leaving carries no tag in the fold.
  - The short row still carries no `data-acct` and no sign-in name.
  - The build's test pins the exact markup (Heron's tag on 142's page equals 149's own tag).
- **The count tells nothing more.** It is `todayCount` of the fold's whole rows (fewer people, never more), and Admin →
  Squadrons uses the same rule (`countToday`). Neither tells another squadron's admin more than the rows already
  listed. Read.

## What I could not check

- **A real browser's layout:** whether anything truly stays pinned, leaks, or clips the Filter panel at a zoom or with
  the keys up. jsdom draws no boxes; that is the walk's and the drawing check's job.
- **A real second admin on another device through a shared database:** in this prototype "another admin" changes the
  same browser's store, which is how every proof here, and the build's, stages it.
- **A phone physically turned, and an iPhone at 200%:** the look's choice is a pure model; the counts it shows are the
  same jump counts proved above.
- **Screen readers:** out of scope (D3125).

## Tidiness note (D489 — the changed lines only; filed for his ruling, never fixed here)

1. **A new responsibility put into an already busy file:** `UsersPanel.tsx`, about 2,700 lines, gained the portal, the
   jump wiring, D3098's scroll-into-view effect (a DOM query by class inside the page) and D3101's `access` hold. The
   jumps' own state was rightly split out into `UsersJumps.tsx`, but the page still grew.
2. **A feature-only branch put into a shared flow:**
   - `OpenedOn` — the record every piece of open work is judged by — gained `access`, a field only the short row uses
     (null for the rest).
   - `usePinnedTop`, a Users-only hook, writes to the document root's style, which the shared keys' lift
     (`kbscroll.ts`) then reads.
3. **A helper that already exists:**
   - `accessOf` repeats the access part of `shownOf` (account, role with the master mark first, on, lines). The short
     row could keep a `shownOf`-shaped copy compared at Save instead.
   - `useWide` re-reads `HOOKS.isPhone` on resize, as other parts already do.
