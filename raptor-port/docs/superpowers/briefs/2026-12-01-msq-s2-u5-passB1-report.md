# S2 step U5, Pass B1 — the builder's report

Built by **Opus 5.5 (claude-opus-5-5)**, on `claude/msq-s2-u5-232`, worktree `D:/wt/a232-u5`, over Pass A (`a56a6d401`).
Nothing committed, staged or pushed; no build, no browser test, no full unit suite, no lock taken (the brief's limits).
The chat compacted once mid-pass, during the re-points; the files in hand were read again before the next change.

## Status

Built: "From other squadrons" drawn on the page, and the Plan holders gone from People (R3, R8a and the rest of B1's
list). Every new test was seen failing first. Every existing test that broke was re-pointed by name, with its reason
written beside it. Three pins flipped (D5); they are named below. The named check list, tsc and lint: see §Checks.
**Not run (forbidden here):** the two new browser tests in `e2e/users-fit.spec.ts` — the orchestrator runs them.

## Changes, file by file

- `src/ui/usersfilter-model.ts`
  - People is the squadron's own (R3, D8). `groups[0].rows` is now `own`'s rows: the page's men, plus only a Plan
    holder whose home cannot be read (Pass 0's D6). "Showing n of m" counts those alone.
  - `pageOrder` takes `block` (placesOf's `others` and `viewOnly`) and enters them in the order after Outgoing and
    Incoming, before the squadron folds (D1). `nobody` and both rules now read them.
  - `withPage` works out the places first and hands them to `pageOrder`. Comments updated.
- `src/ui/UsersPanel.tsx`
  - New `GroupHead`: one piece for every new heading that folds — `h4.adm-sub.od-ghead` holding
    `button.od-fold[data-group][aria-expanded]` (D4; Pass C reuses it).
  - New `OthersBlock`, `data-testid="acc-others"`, drawn after the Archived fold and before rule B, outside `acc-groups`
    and `acc-folds` (D3). It holds:
    - its heading: "From other squadrons · n", or "From other squadrons" with no count when empty;
    - the empty line, "Nobody from another squadron plans or views {num}.";
    - D3085's "Nobody matches." for the block, in a class of its own (never a second `#accNoMatch`);
    - its named rows in `#accOtherList`;
    - the "View only · n" pill (`#accViewToggle[data-group=viewonly]`) and `#accViewList`.
  - The rows wear the grey squadron number: `bare` is now true only under a squadron's fold.
  - The open row's places: `placeHolds`, and `openPlace` with its fallback order People → the block → "View only" → his
    squadron's fold. Also `rowInView`, `escRowAt`, `escBackAt`, the landing (`landFold` now returns a list; `landWrites`
    writes each), `ringAt`.
  - `pressFold` (E9h) takes the block and "View only", and the pair: the block folded over an open "View only" row.
  - R8a: `blockAt` beside `people` in PageAt and ListAt, compared in `listedNow`, `stillListed` and the judge.
- `src/ui/postout.css`
  - The new headings: `.od-grp`, `.od-ghead`, `.od-fold` and its focus ring, `.od-mk`, the grey line, the "View only"
    pill's gap.
  - The first-line gap: 18px under the top row for People and for the block when either stands first. The block's case
    reaches past an empty `acc-groups`.
  - The dead `.adm-sub.od-grphead` rules removed; a one-line pointer stands in their place.
- `e2e/users-fit.spec.ts` — two new tests × desktop and phone, written before the CSS. **Not run.**
- `src/ui/msq-s2-u5-model.test.ts` — Pass A's pin re-pointed, plus 8 new model tests.
- `src/ui/msq-s2-u5-page.test.tsx` (new) — 38 page tests (some `it.each`/loops, so more cases than lines): People; the block drawn; V31; the folds and E9h; regrouping;
  R8a; Escape; the landing through the bell and through the ring.
- Re-pointed tests (§Re-points): `msq-s2-u4-model`, `msq-s2-u3-model`, `msq-s2-page`, `msq-s2-asis`,
  `msq-users-filter`, `msq-s2-u2l-tap`, `msq-s2-u3-page`, `msq-s2-rejudge2`, `rejudge4`, `rejudge9`, `rejudge10`.
- LISTS widened to take in `[data-testid="acc-others"]`, with a comment, in: `msq-s2-rejudge`, `rejudge2`–`rejudge10`,
  `msq-s2-row`, `msq-s2-u2-row`.

## Checks

From `D:/wt/a232-u5/raptor-port`:

| Command | Result |
|---|---|
| `npx vitest run` — the brief's named list | 94 files passed — 2499 passed, 1 skipped, 7 todo |
| `npx vitest run src/ui/msq-guard-open.test.tsx -t "userrow\|archrow\|giveaccess\|addperson"` | 12 passed (178 skipped by the filter) |
| `npx tsc -b` | clean |
| `npm run lint:changed -- --base HEAD --include-untracked` | "no new finding" (26 changed files read) |
| `npx vitest run src/ui/msq-s2-u5` | 2 files, 81 passed |
| `npx vitest run src/ui/msq-s2-u3-page` | 37 passed |

The baseline before B1: the msq-s2 set had 65 files, 1426 passed and 1 skipped. Right after the B1 code, before any
re-point: 63 failures in 14 files. Each one was read and re-pointed by name (§Re-points) or flipped (§Pins).

## Every test seen failing first

- **`msq-s2-u5-model.test.ts`, "Pass B1 — the block in the page's order; People the squadron's own":** all 8 failed on
  Pass A as built.
- **`msq-s2-u5-page.test.tsx`:**
  - Before the code, 33 tests failed; they pass now.
  - Four R8a fold variants — Hunter under "▾ 142" with Plan taken, Plan lowered, and put away; and Mako under "▸ 150" —
    passed on the old code, because People's own guard covered them then. Built with R3 and without R8a, those four plus
    "Mako, holding nothing of 149 … Saber gives him View unseen" failed. That is red-first for R8a: without it, a Save
    from the home fold goes through after an unseen change. All pass with R8a.
  - The bell test, "Kestrel gives Mako (150's own admin) Plan of 149; Hunter (142's admin, Plan of 149) taps that line on
    his bell …", was written after the code. It was then run against HEAD's three source files, put back for one run and
    restored byte for byte. It failed there (Mako ringed outside the block) and passes now.
- **`e2e/users-fit.spec.ts`:** written before the CSS. Not run here (forbidden); the orchestrator should see both fail on
  Pass A as built and pass on B1.

## Every re-point, by name and why

Each carries "(re-pointed at U5 B1)" and its reason in the file.

- **`msq-s2-u4-model.test.ts`**
  - "the order" (l.66) and "no search: every group shows" (l.102) — D1: the block and "View only" are in `order`.
  - "Pilots ticked and Ranger's callsign" — `['others','viewonly','sqn:u142']`.
  - The "ad2" test — a callsign finds Hunter (142's admin) in the block and under 142.
  - The two rules — Ranger (142's member) now gives rule B; the fold-only case is now "mako".
  - "requests waiting and a fold alone matching" — now "mako".
- **`msq-s2-u3-model.test.ts`**
  - "decision 1" — the Plan holder is in the block, not on People (R3).
  - "ad2" / "hunt" — the block.
- **`msq-s2-page.test.tsx`**
  - `parts()` widened to read `[data-group]` headings.
  - V31 for Kestrel and Hunter (two cases) — 'group:others' and 'group:viewonly' come before the rule.
  - V31 for Saber on 142 — 'group:others'.
  - The rule combinations.
  - "two requests waiting" — now Mako and 150.
  - D3094 (a) — the parts include the block.
- **`msq-s2-asis.test.tsx`** — LISTS widened; the "Plans 149" pin now reads People empty and `#accOtherList` holding
  Hunter.
- **`msq-users-filter.test.tsx`** — "Plans 149": People empty; the block holds Hunter; the line reads "Showing 0 of
  {149's own count} · Clear".
- **`msq-s2-u2l-tap.test.tsx`** (not on Pass 0's list) — Hunter, made master admin, is ringed in the block
  (`#accOtherList`); 142's fold stays folded.
- **`msq-s2-rejudge10.test.tsx` §60-at-U3** — the `onPeople` selector becomes `inBlock`, with 'people' → 'block' in
  `saveUnseen` and `putAway`.
  - Renamed "control: Hunter's row opened in "From other squadrons" …" and "control (rejudge5 §33): Mako's row pressed in
    "From other squadrons" …".
  - The given-Plan test checks `inBlock: true`.
- **`msq-s2-rejudge4.test.tsx` §21 Astra 1** — the premise is "listed in `#accOtherList`"; the name says "in "From other
  squadrons" (on People until U5 B1)".
- **`msq-s2-u3-page.test.tsx`** (R3 throughout: Hunter's or Mako's first copy is his row in the block)
  - V14 — "Showing … of" counts 149's own men.
  - Decision 3's Mako regrouping.
  - Decision 1 — one opened row across the block and 142.
  - Decision 2 — no account id; every block row checked too.
  - Round 1 C — a block row hidden by the search holds no squadron's group open.
  - Round 1 E — both tests: the keys go back to the copy that was opened.
  - R2-2 — carried under 142: the keys still go to the 142 heading.
  - R3-1, both tests, and round 5, both tests. **Behaviour changed:** the keys now go to the block's heading. Escape's
    step 1 is "his place's heading". People had none, so these fell to step 2 (the 142 heading, or his row under 142) or
    to the search box. The block has a heading, and Saber (master admin) keeps it standing, so step 1 now answers. The
    promises these tests hold — never nothing, and never the folded 142 heading that does not hold him — still stand. Two
    of these four are named "pin:" and changed meaning; they are listed again under §Pins.
  - Round 1 B — the role words of Hunter's short row checked in the block.
- **LISTS widened** in the 12 files named under §Changes — the open-row hunts now also look in the block. No assertion
  changed; rejudge3, rejudge5–8, `msq-s2-row` and `msq-s2-u2-row` went green on that alone. Their test names were checked
  for "on People" about Hunter or Mako; none left.

## Every pin flipped (D5)

1. `msq-s2-rejudge2.test.tsx` §9 l.739 — the note is now 1. Pass 0 foresaw this flip. l.769 and l.783 were checked:
   unchanged and green.
2. `msq-s2-rejudge9.test.tsx` §51, Astra 2 — now `{selected:'none', unsaved:false, counted:false, carried:true (the row
   under 142), saved:null}`. Pass 0 foresaw this flip.
3. **`msq-s2-rejudge10.test.tsx` §62, opus2 proof 2 — a new flip, from R8a, not on Pass 0's list.** The row is now carried
   to `#accOtherList` showing "Full access", with no line buttons, note 0 and nothing written. For the orchestrator to
   look at.
4. `msq-s2-u3-page.test.tsx`, round 3's "pin: the same with 142 open by his tap" — the keys go to the block's heading, no
   longer to Hunter's row under 142 (Escape's step 1; see above).

## What a person sees differently, and the drawing each was built to

- **Hunter (142's admin, Plan of 149) leaves 149's People.** He now stands in "From other squadrons", with Saber (master
  admin), each wearing a grey "142" (chat 230's REPORT §"The one drawing"; s2-14). "People · 10" counts 149's own men
  alone (V31).
- **"Showing n of m" counts the page's own men only** — U3's lead 3, "Showing 6 of 11" under "People · 10", is gone.
- **The "Plans 149" tick empties People** ("Showing 0 of 10 · Clear" and People's "Nobody matches."). The block still
  shows Hunter.
- **"▸ View only · 1 person"** inside the block, folded at first: Ranger (142's member) with his grey "142" (s2-13).
- **On 142, Saber (master admin) sees the empty block:** the heading with no count, and "Nobody from another squadron
  plans or views 142." (s2-08).
- **Hunter on 149 sees his own row in the block wearing "you"**, never opened (s2-37).
- **D3085 for the block:** a tick that hides everyone in it shows its whole count and "Nobody matches.".
- **A landing on the Plan line rings the man in the block** (D2730 Q4; q59-rec, s2-34).
- **The first-line gap:** People's heading under the top row goes from 12px to 18px (D3004); the block's is 18px when it
  stands first.

## The place keys, and how the block and "View only" are held together

- **The keys:** `'others'` (the block) and `'viewonly'` — the same strings as their fold keys (`OTHERS`, `VIEW_ONLY`). They
  never equal a squadron id, `''` (People) or `'#'` (Archived), and hold no `|`.
- **Held together:** the open row's place is held as `heldPlace`. The model's `foldIsOpen` opens a held place's parent
  through `FOLD_PARENT` (viewonly → others). So a row held in "View only" keeps the block open as well, with no second
  piece of state.
- **Pressing:** `pressFold('others')` while the row is held in "View only" counts as a fold over the row (E9h's pair), and
  cancels it once.
- **The landing** writes both into the no-search choices: a "View only" landing writes `[OTHERS, VIEW_ONLY]`.

## Where R8a lives

`UsersPanel.tsx`:
- `blockAt(v, pid)` → `'named' | 'view' | null`.
- It is carried as `block` in PageAt and ListAt.
- It is compared in `stillListed`, in `listedNow` (beside `rowBlock`), and in `useOpenWorkJudged` (a change re-holds the
  row).

## What B2 must know

- `openPlace`'s fallback order already puts People, then the block, then "View only", before the squadron folds. D3084's
  open-row fallback rides on it.
- R6 ("shown once while searching") must take the home fold's copy out using `others.rows ∪ viewOnly.rows`. Watch R8a:
  `blockAt` reads those same lists, so a de-duplicated fold must not change what the judge compares.
- The block's keys are `'others'` and `'viewonly'`; the heading selector is
  `[data-testid="acc-others"] [data-group="others"]`.
- LISTS in 12 test files now include `acc-others`.
- Escape's step 1 for a block row is the block's heading (see §Re-points, u3-page).
- The rename of `msq-s2-d3005` l.60 and list B2's re-points were not touched.

## Open items

1. The Archived fold standing first under the top row still sits 12px under it. D3004's words would cover it; it is not
   built in B1. Filed here for the orchestrator.
2. The two browser tests in `e2e/users-fit.spec.ts` are owed a run, red on Pass A first.
3. `.od-mk` carries its gap as a trailing space in the text ("▾ "), as the Archived fold's button does — kept the same on
   purpose.
4. Pin 3 (rejudge10 §62) and pin 4 (u3-page round 3) are new flips, for the orchestrator's look.
5. Lead 7 of [MSQ-S2-U3-LEADS] (Saber's block row: a Save with nothing to save) is named by a test for his look, not fixed.

## Ten-line summary

1. Built by Opus 5.5 (claude-opus-5-5); nothing committed, no build, no browser test, no lock.
2. People is 149's own: Hunter (142's admin) and Saber (master admin) moved to "From other squadrons" (R3, D8).
3. The block: its own container `acc-others`, a heading that folds, grey squadron numbers, "▸ View only", the empty line, D3085.
4. Its keys `'others'` and `'viewonly'` work through open, press, Escape, ring and landing; the pair is held via FOLD_PARENT.
5. R8a: the block fact sits beside People in the judge — without it, a home-fold Save went through after an unseen change (shown red).
6. 46 new tests (8 model, 38 page), each seen failing first; the bell landing was checked red against HEAD's code.
7. 63 failures re-pointed by name across 11 files; LISTS widened in 12; one re-point not on Pass 0's list (u2l-tap).
8. Pins flipped: rejudge2 §9 and rejudge9 §51 (foreseen); rejudge10 §62 and u3-page R3-1's pin (new — for a look).
9. Checks: the named list 94 files, 2499 passed; the guard filter 12; tsc clean; lint no new finding.
10. Owed: the two e2e gap tests (unrun); the Archived fold first-line gap is still 12px; B2 must de-duplicate with R8a in mind.

## Fix after the orchestrator's read

Built by Opus 5.5 (claude-opus-5-5). Same worktree, same limits: nothing committed, no build, no browser run, no lock.
This section replaces what the sections above say about pin 3 (rejudge10 §62), rejudge9 §51's outcome, and open item 1.

### 1. A line press refused by R8a now says the note

- **The fault:** the short row's line press, refused by the "is he still where the screen shows him" check (`listedNow`,
  which now includes R8a's block standing), only asked the page to draw again. That draw found his row still on the page
  — carried to where he now stands (R8) — so it kept the row open and said nothing: the press was dropped without a word.
- **The fix** (`UsersPanel.tsx`, the line press in the other squadron's short row):
  - A row that changed under him still asks the page to draw again, as before.
  - A man the check no longer finds where the screen showed him now takes the one path of a refused press — the same one a
    refused Save takes (`onClose(true)` → `closeFound`): the row closes, nothing is written, the note is said, and the
    other open work is judged in the same batch.
- **Where the row stands afterwards: closed.** That path closes the pressed piece of work everywhere it runs (the Save's
  refusal, Give access's, the add form's). The R8a Save refusals already closed it. One path, one outcome.
- **Seen failing first on B1's first build:**
  - §62's two cases (None, View), re-pointed to "the row closes, note 1, nothing written";
  - two new page tests, a line press after Hunter's (142's admin) Plan was taken unseen — pressed in the block and under
    "▾ 142". All four gave note 0 with the row left open.

### Every R8a case touched, and its note count (all green now)

| Case | Press refused? | Note |
|---|---|---|
| u5-page: Hunter's Plan taken unseen, Save — in the block / under 142 | yes | 1 / 1 |
| u5-page: Hunter's Plan lowered to View unseen, Save — in the block / under 142 | yes | 1 / 1 |
| u5-page: Mako (150's own admin), View→Plan unseen, Save — in "View only" / under 150 | yes | 1 / 1 |
| u5-page: Mako, nothing→View unseen, Save — under 150 | yes | 1 |
| u5-page (new): Hunter's Plan taken unseen, a line pressed — in the block / under 142 | yes | 1 / 1 |
| u5-page: put away by his search, Plan taken, search cleared — block / 142 | no press refused; comes back closed, silently (stillListed, as built since U3) | 0 / 0 |
| rejudge10 §62, opus2 proof 2 — None / View (Ranger, 142's member, made master admin unseen) | yes | 1 / 1 |
| rejudge9 §51, Astra 2 — strict off / on (Ranger's View removed unseen, View pressed) | yes | 1 / 1 |
| rejudge10 §60-at-U3: Hunter's Plan taken unseen, Save — block / fold | yes | 1 / 1 |
| rejudge10 §60-at-U3: put away, Plan taken — block / fold | no press refused (silent close) | 0 / 0 |
| rejudge10 [MSQ-S2-U1-READS-LEFT] (f)'s "pin" — a line pressed on the screen still standing (Hunter's Plan taken) | yes | 1 |
| rejudge2 §9 l.739 (D5 flip) | yes | 1 |

### Re-points and pins, by name

1. **`msq-s2-rejudge10.test.tsx` §62, "opus2 proof 2: Kestrel presses %s — refused: the row closes with the note,
   nothing written (re-pointed at U5 B1, R8a …)"** — note 1, the row closed. This is the outcome §62 always held, now by
   R8a's path. Pin 3 of the report above is withdrawn: no silent carry.
2. **`msq-s2-rejudge9.test.tsx` §51, "Astra 2 — a View pressed after an unseen removal is refused: the row closes,
   nothing written, the note (re-pointed at U5 B1, R8a …)"** — note 1, the row closed, not counted, nothing saved. Before
   this fix it read "carried under 142, no note". It stays a D5 flip from "kept and saved".
3. **`msq-s2-rejudge10.test.tsx`, "pin, re-pointed at U5 B1: a line pressed on the screen still standing is refused — the
   row closes with the note, nothing written (was at U3: …)"** — **a new pin flipped, from U3, named for him.**
   - At U3, the line press on a screen whose People standing had changed (Hunter's Plan taken unseen) was dropped
     silently, the row carried under 142, and its Save then gave the earlier pick (View) — [MSQ-S2-U1-READS-LEFT] (f).
   - Now the press is refused with the note and nothing is given, by the same one path. (f) is still reached only by the
     control beside it, where a draw comes before the press.
   - This follows from D5's one rule, which covers the People check (`listedNow`) as well as R8a.

### 2. The Archived fold standing first under the top row — built

- **Browser test first** (`e2e/users-fit.spec.ts`, beside the two B1 tests, desktop and phone; not run here):
  - Saber (master admin) archives Hex (142's member, the seed's `rocky`) as the one-door test does, then types "hex".
  - "hex" was checked against every callsign, sign-in and request in the seed: only Hex's callsign "Hex" and his own
    sign-in "hex" hold it; no request is seeded.
  - "▾ Archived · 1" must stand first under the top row, 18px under it.
- **The CSS** (`postout.css`): the Archived fold gets 18 where it follows the top row with People's list empty and drawn
  as nothing (`.od-top + acc-groups:empty + #accArchived`). It is the same shape as the block's rule; nowhere else changes.
- **A jsdom check I could run** (`msq-s2-u5-page.test.tsx`, "the first line under the top row — 18, whichever it is"):
  the page's own style sheets loaded, each case's premise checks the rows drawn are exactly the man meant.
  - "osprey" → "People · 10" first: 18.
  - "hun" → "From other squadrons" first: 18.
  - Osprey (149's member) archived, then "osprey" → the Archived fold first: 18.
  - Pin: no search → Waiting and People above, the fold keeps its own 12.
- **Red first:**
  - On Pass A's code (HEAD's three source files put back for one run, then restored byte for byte), all three 18px tests
    failed.
  - On B1's first build, the Archived one failed (12px, not 18px) and the other two passed.
  - The pin passes on all of them.
- Open item 1 of the report above is closed.

### Checks after the fix

From `D:/wt/a232-u5/raptor-port`:

| Command | Result |
|---|---|
| `npx vitest run` — the brief's named list | 94 files passed — 2505 passed, 1 skipped, 7 todo (a run before it, 2 failed: rejudge9 §51 used a note counter not in that file's scope — fixed, then the clean run here) |
| `npx vitest run src/ui/msq-guard-open.test.tsx -t "userrow\|archrow\|giveaccess\|addperson"` | 12 passed (178 skipped by the filter) |
| `npx vitest run src/ui/msq-s2-rejudge9 src/ui/msq-s2-rejudge10` | 2 files, 42 passed |
| `npx vitest run src/ui/msq-s2-u5` | 2 files, 87 passed |
| `npx tsc -b` | clean |
| `npm run lint:changed -- --base HEAD --include-untracked` | no new finding (26 changed files read) |

Owed to the orchestrator: the three browser tests in `e2e/users-fit.spec.ts` (People first, the block first, the
Archived fold first), on Pass A and on this build.
