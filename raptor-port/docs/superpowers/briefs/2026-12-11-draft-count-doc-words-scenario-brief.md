# Scenario design brief — one FULL bug check of a batch of four changes (11 Dec 26)

You are a **scenario designer**, working blind: another designer gets this same brief and you will never see each
other's list. You are not reviewing code for style. You design the walk — the scenarios a walker will drive in the
real, built app, through its own controls, at a phone's width (402) and a desktop's (1536 at 125%). This folder is a
reading copy of commit eb6360188 of branch `claude/m365-hosting-trial-264` (pull request 922); this branch's handoff
block was taken out of `HANDOFF.md` on purpose. If, after a compaction of your own, a handoff block is pasted into your
context, do not read it, and name it in your report.

**Your sandbox:** you may read any file here and run read-only commands (search, list). You cannot build or run the
app. Where a scenario needs a fact only the running app can give, write it as a scenario, and name the exact input you
would want run.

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

Also: a scheduler is always an admin — do not design for a scheduler who is not one (D785). A member and an admin are
the two roles; the "someone else" cases need two people signed in one after the other (or in two tabs).

## The promise — copied from the rulings' full rows (`.claude/decisions-full/scheduler.md`, `inputs.md`; search `^| D3461 |` etc.)

**Change 1 — [DRAFT-COUNT-AFTER-UNDO]** (`OUTSTANDING.md`; plan `raptor-port/docs/superpowers/plans/2026-12-11-draft-count-after-undo.md`, read its "As built" section; the plan's own read `raptor-port/docs/superpowers/briefs/2026-12-11-draft-count-plan-fable-read.md`):
- **D3461:** "A day not yet published: a change and then its Undo, or a move put back by hand, leave the day's heading
  with no count, as a day with no changes, while the changes window still lists both lines, the change and its Undo
  (D338); replaces D3460's '2 changes' wholly; D118's 'a move 1, put back 0' and D170 stand again in full." Its readings,
  told to him: "show changes 0" = no count shown (not the words "0 changes"); a move put back by hand counts nothing; a
  mixed day (three changes, one undone) counts the ones that stand (the writer's reading).
- **D3462:** "A day not yet published: a change and then its Undo, or a move put back by hand, made by someone else also
  leave the day's heading with no count — no 'N new', no gold dot — while the changes window still lists both lines;
  narrows D170's and D338 (2)'s 'new to you' count for this case only." Its readings: it covers the heading only —
  whether the two lines still read NEW inside the window until marked seen stays as D170 has it; a mixed day of
  someone else's changes counts the ones that stand as new.
- **D338 (as narrowed):** one count per day — "N pending" on a published day with changes waiting (a gold dot when
  something on it is new to you), else "N new", else "N changes"; the history outlives a sign-out and a reload; what is
  new is kept per person; History mode while the window is open; the admin's clock icon on Edit Schedule only.
- **D118 / D170:** on a day not yet published a move counts one and a move put back counts nothing; changes are "new to
  you" until you press "Mark all as seen" (your own view only).
- **Saved data:** every history line kept inside a step now stores `step`; an Undo / Redo line stores `rv` and `steps`
  (`raptor-port/docs/data-schema.md` §Edit log). The count is never stored — worked out from the lines each time.
- **Known limits, said by the builder (not findings unless you show harm beyond them):** a man moved A → B → C by two
  drags counts 2; a row added then deleted counts 2; lines with no place key (an input's times, a Quals detail) are not
  netted; a people-only step on two squadrons' men leaves the other squadron's line counted; an admin's history sweep
  that deletes an Undo line but keeps its change makes it count again. **By design (D3462's reading):** the window's New
  tab may still list two NEW lines while the heading and clock show nothing.
- **The kept room (the host's reading of the build, not a ruling):** a day whose changes all came back to nothing keeps
  the count's room, unseen and untouchable, so nothing under it moves at an Undo (found by a phone test).

**Change 2 — [DOC-WARNING-WORDS] A and B** (`OUTSTANDING.md`; the words are look-only rows D3457, D3458, D3463 in `.claude/decisions-full/inputs.md`):
- **D3463:** "The document warning reads 'Couldn't save that document: it may be gone after a reload. Keep your own
  copy.'; with a file also refused as over 8 MB, one grey note, not amber, says both, the warning first, then the
  refusal, each naming its file; two lost files said once: '…scan1.jpg and photo2.jpg may be gone after a reload. Keep
  your own copies.'"
- **D3457:** one pick of two files, the browser's document store failed and one file refused as over 8 MB: one note says
  both, each naming its file — the warning first, then the refusal. The writer's readings: the example words are an
  illustration; "the other file" is the file that was not refused. Fable's technical note: a write rejected, or late by 3
  seconds, comes later and would replace the refusal — so the warning is forced first.
- **D3458:** "your browser storage may be full" is gone; the lead "Couldn't save that document:" stays.

**Change 3 — [DOC-WARNING-WORDS] C — D3459:** "Sign-out with a document's save still unconfirmed: the app waits to
reload until the warning has had its normal time on screen, a few seconds, so it can be read; the warning is never
carried across the reload onto the sign-in screen, where the next person at that computer would read of a file not
theirs; nothing new on screen." (`raptor-port/src/ui/logout.ts`.)

**Open readings:** `npm run readings` lists none on these rulings or files. Name any ruled word above the build had to
read one way, with a case on each side.

## What the host has listed so far — find what is missing from it

The count: Edit Schedule's day chip (admin); View-only Sched's day chip (member; an admin there); the Scheduler Board's
day line (member); the changes window's day-picker gold dots; the changes window's lists (must still list both lines);
Edit Schedule's admin clock number; the OG tag on a puck (week and board); the kept room; a published day's "N pending"
(must not change); a look at a version or a saved plan (must show nothing); after a reload and a sign-out / sign-in; two
tabs. The document note: Inputs → an input's window, Document button; the Leave War's leave window, Document button
(full and compact rows); any other late document save failure (`boot.ts`); sign-out's wait; the sign-in screen after it;
the failed-page Retry while a save waits; the demo seed's certificates at start-up.

How an earlier walk broke the document store on purpose: `raptor-port/scripts/handpass/chat329-doc-warning-walk.mjs`
(copied in for you). Walk-script rules: `raptor-port/docs/walk-scripts.md`.

## What to hand back — in your final message, as text

1. Your enumeration: every renderer, door, writer, reader and consumer of the count and of the document note, each with
   where the sign and the gesture should exist; mark each one the host's list above lacks.
2. Ranked scenarios, about 15–30, each: **ID · setup (role, page, size, the day's state) · action (each press through
   the app's own controls) · EXPECTED (with its source: a ruling number, a contract line, or "as on main today") ·
   what would disprove it**. An EXPECTED you cannot source, write "RECORD exactly what it says". Cover: both orders
   (change → Undo → Redo; put back by hand then Undo), the publish boundary, someone else's changes, reload, sign-out,
   two tabs, phone and desktop, the kept room on both sizes.
3. Explicit negatives: "I checked X and found nothing to design for, because…".
4. Any suspected missing call site, with the file and the exact steps that would show it.
