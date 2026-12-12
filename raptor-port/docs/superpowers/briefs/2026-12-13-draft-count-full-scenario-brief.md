# Scenario design brief — the FULL bug check of [DRAFT-COUNT-HANDOVER] (chat 378, 13 Dec 26)

You are a **scenario designer**, working blind: another designer gets this same brief and you will never see each
other's list. You are not reviewing code for style. You design the walk — the scenarios a walker will drive in the
real, built app, through its own controls, at a phone's width (his iPhone, 402 wide, WebKit) and a desktop's (1536 wide
at 125%, Chromium). This folder is a reading copy of commit b13ce9734 of branch `claude/draft-count-handover-360`
(pull request 965); this branch's handoff block was taken out of `HANDOFF.md` on purpose. If, after a compaction of
your own, a handoff block is pasted into your context, do not read it, and name it in your report.

**Your sandbox:** you may read any file here and run read-only commands (search, list). You cannot build or run the
app. Where a scenario needs a fact only the running app can give, write it as a scenario, and name the exact input you
would want run. Write nothing into this folder; your whole report goes in your final message, as text. State each
finding in your output the moment you are sure of it (a stopped run keeps what it found).

## The instruction (use it as written)

> Do not merely review the changed code. Starting from the user promise and the applicable
> rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream
> consumer, role, overlay and meaningful order of actions. **Assume every existing line may be
> correct and the defect may be a MISSING call site.** For each item, state where the visible sign
> and the working gesture should exist in the production app. Then rank concrete failure scenarios
> with setup, action, expected result, and the observation that would disprove correctness. Start
> with the least-shared or most specialised surface.

> This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before
> the database step. **Do not report a problem whose harm exists only in data already stored when
> the code is already correct going forward** — no migration, no back-compat, no "an existing
> record would read wrongly". If the app would do it again to NEW data, report it: that is a real
> finding and this exclusion does not touch it.

Also: a scheduler is always an admin — do not design for a scheduler who is not one (D785). The roles are an admin
(Saber, `ad`), a second admin (Hex, `hex`, made admin in the walk's world) and a member (Ranger, `us`). The "someone
else" cases need two people signed in one after the other, or in two tabs. Ask for exact, step-by-step setup; give
explicit negatives ("I checked X and found nothing to design for, because…").

## What changed — read these

- The job: `OUTSTANDING.md`, item `[DRAFT-COUNT-HANDOVER]` (its "Chat 372" line lists what the build did and the
  readings it settled).
- The count's design, word for word, and the cases table it was built red-first against:
  `raptor-port/docs/superpowers/briefs/2026-12-12-draft-count-fresh-count-design.md`.
- The approved drawings: `raptor-port/docs/mock/2026-12-11-draft-history-button/` (`index.html`, `round4/`,
  `round5/`; the pictures are not in this copy — the scripts that drew them are).
- The code changed against `main` (33 files): `raptor-port/src/engine/editlog.ts`, `src/state/changelines.ts`,
  `src/ui/changesmodel.ts`, `src/ui/board.ts`, `src/ui/html.ts`, `src/ui/ChangesWindow.tsx`, `src/ui/icons.tsx`,
  `src/ui/glyphs.ts`, `src/ui/scheduler/29-day-head-places.css`, `src/ui/scheduler/20-changes-quals.css`, and tests
  (`src/ui/changes-fresh.test.ts`, `draft-count-fresh.test.tsx`, `draft-heading-count.test.tsx`,
  `draft-heading-places.test.tsx`, `draft-count-surfaces.test.tsx`, and the edited ones). `git diff` is not available
  in this copy; read the files.
- The rules pages that govern it (Codex loads none of them by itself): `.claude/rules/decisions/scheduler.md`
  (§History and undo, §Publishing, amendments and signing, §View-only Sched), `.claude/rules/decisions/design.md`,
  `.claude/rules/decisions/how-we-work.md`; their full rows `.claude/decisions-full/scheduler.md`, `design.md`
  (search `^| D3466 |` and so on). The reference documents: `raptor-port/docs/ui-contracts.md` §The one changes window,
  `raptor-port/docs/data-schema.md` §Edit log, `raptor-port/docs/feature-impact.md`.
- The full rows this brief quotes are gathered in `brief/rulings-full-rows.md` beside this file.

## The promise — from the rulings' full rows (each cited; a line marked "the host's reading" is a question, not a requirement)

**The count — what "new" means (saved data: the history lines; roles: each person their own):**
- **D3465:** most scheduling is done on days not yet published, one scheduler after another; what changed since you last
  saw it is the useful thing to see.
- **D3466:** "new to you" = the day differs from what you last marked seen. A change you had seen, then put back by
  someone else (Undo or by hand), shows "1 new"; a change and its put-back you never saw, nothing; your own put-back,
  nothing new; members too, each their own; also a seen sign-off cleared by another, and a Redo of a change you saw
  undone.
- **D3954:** your own change that someone else then puts back shows "1 new".
- **D3955:** a place someone else changed that you change yourself before seeing theirs is not new, the place their
  change left still counting.
- **D3956:** one changed input counts once, as "pending" does.
- **D3957:** a day someone else published that you have not looked at since shows "1 new".
- **D170, D118, D3461, D3462 (as narrowed):** a move counts one, never by the cells touched; a change and its Undo, or a
  move put back, count nothing, whoever made them — no "N new", no gold dot — while the changes window still lists both
  lines; "new to you" is cleared by "Mark all as seen", in your own view only.
- **D338 (as narrowed) / D3501:** one count a day, in one place: "N pending" on a published day with changes waiting
  (a gold dot when something on it is new to you), else "N new", else the History button with no number; never the
  plain "N changes" on any day; every line of the window stays; the history outlives a sign-out and a reload.
- **D3964:** the heading's "N new" in "N pending"'s look (not solid orange) on Edit Schedule, View-only Sched and the
  Board; the window's "NEW" tags, the clock's number and the gold dot stay as they are.
- **D3960 (look only):** the Day details panel (ⓘ) drops the plain "N changes" — "N new" when something is new to you,
  otherwise no count, as on the heading.
- **D3958 (look only):** the window's "New to you" tab goes on counting its lines, not matched to the heading's "N new".
- **D171 / D3959 / D3962 (look only):** members open the window from a day's own count or, where none shows, its
  History button — on View-only Sched's issued face of a published day too (iPhone: the clock at the left of the
  heading's second row; PC: before the version tag; the heading no taller, 73 / 42; a press opens the day's window on
  "All changes"); an admin's door is also the top bar's clock icon, on Edit Schedule only.
- **D3961 (look only):** View-only Sched's "Working draft" chip stays gone.
- **D3502 (look only):** the History button is the clock alone, the top bar's clock in the quiet count's grey, no word
  "History".

**The heading — where things sit (look only unless said):**
- **D3494 / D3498:** one layout in fixed places on Edit Schedule, View-only Sched and the Scheduler Board, phone and
  desktop; every part keeps one spot on every day; the heading's height never changes with the day's state — only the
  line of amendments may take a second line.
- **D3495 / D3497:** the working-copy tag reads "To sign" while any of the four sign-offs is missing or no longer valid,
  "To publish" once all four are valid and the change has not gone out; never on the issued face; on the line of
  amendments straight after the waiting amendment, the same spot on all three pages; "· Today" stays a word.
- **D3496:** the Board's day section in the week's order — what is waiting, the selector and ⓘ; the version tag and
  Unpublish left, Publish right; Signed; the line of amendments; the sign-off boxes last; no day line.
- **D3493:** on a phone, a day not yet published must not grow a line taller after a change and its Undo.

**Saved data (the host's reading of the build, from `data-schema.md` §Edit log):** a history line may carry `pl` (the
place of a line with no slot key — an input, a cancel, a row added or deleted, a hidden warning) and `pv` (that place's
value before and after); `elogLoad` keeps both on a reload. The count itself is never stored; "what you last marked
seen" is the per-person `settings/seen:<pid>` row, unchanged.

## Open readings — each a target: design a case on EACH side, marked "the reading's case — shown to him"

The build settled these (the item's "Chat 372" line); none is his ruling yet:
- (a) D3957's "not looked at since" = until "Mark all as seen" (opening the day or the window marks nothing).
- (b) D3956 widened: all lines of one input count 1; an input filed since you last knew it counts 1 with its people;
  once known, each person in or out counts 1 (D736) and its other changes 1 more.
- (c) a man taken off a seat and put into an input (or one input to another) the same day pairs as one move (D109).
- (d) a new row and the cells typed on it count separately — not checked against "N pending".
- (e) on a published day with changes waiting the Day details panel shows the pending count with no gold dot, the
  heading's chip carrying one.
- (f) a sign-off is compared by callsign, so a rename in between reads 1 new.
- Left unplaced by design (each its own place, standing until its step is undone): the Leave War's lines, Quals,
  postings, "sorted", templates, plans, OIL Earn switches (an OIL switch off and on again by someone else, unseen,
  reads 2 new).
- `npm run readings` also flags that D3964, D3960, D3957 and D3494 speak of an "agent's reading" not marked open: name
  what each word's reading is and whether the build follows it.
Also name any other ruled word above the build had to read one way.

## What the host has listed so far — find what is missing from it

Surfaces: Edit Schedule's day heading (phone, desktop); View-only Sched's day heading, working copy and issued face (a
member; an admin there); the Scheduler Board's day section (phone, desktop); the phone's day bar; the Day details panel
(ⓘ) on each page; the changes window — its day picker's gold dots, its "New to you" and "All changes" tabs, its NEW
tags, "Mark all as seen"; Edit Schedule's top-bar clock number (admin); the OG corner tag on a puck (week and board);
the History mode's gold dots; a look at an older version or a saved plan (must show the right thing); the next-week
peek. Orders: change → Undo → Redo; a move put back by hand; seen / not seen before each; two admins and a member;
reload, sign-out and back, a week change and back; publish, Unpublish, an amendment; a rename between.

## What to hand back — in your final message, as text

1. Your enumeration: every renderer, door, writer, reader and consumer of the count, the heading and the History
   button, each with where the sign and the gesture should exist; mark each one the host's list above lacks.
2. Ranked scenarios, about 20–35, each: **ID · setup (role, page, size, the day's state) · action (each press through
   the app's own controls) · EXPECTED (with its source: a ruling number, a contract line, or "as on main today") ·
   what would disprove it**. An EXPECTED you cannot source, write "RECORD exactly what it says". Cover: both orders,
   the publish boundary, someone else's changes, a member, reload, sign-out, two tabs, phone and desktop, each look-only
   ruling above, and each open reading's two sides.
3. Explicit negatives: "I checked X and found nothing to design for, because…".
4. Any suspected missing call site — a writer of a history line that gives no place, a surface that draws a count
   another way, a door a member lacks — with the file and the exact steps that would show it.
