# Scenario design brief: the FULL check of a squadron's first admin of its own (chat 637, 28 Dec 26)

You are a **scenario designer**, blind: another designer gets this same brief and neither sees the other's list. You design the walk: what a
walker drives in the real, built app through its own controls, at a phone's width (402, WebKit, touch) and a desktop's (1536, Chrome). Think at
high effort. Read only: build, test and run nothing, write no file, start no helper. Your whole report is your final message.
You read an exported copy of the branch **before** the build: the app's code there is today's, and what it will do is in the plan. **Do not open:**
`HANDOFF.md`, anything in `raptor-port/docs/handpass/`, `docs/walk-ledger.md`, `docs/archive/`, §10 of the plan named below, or any other file whose
name holds `scenario`, `walk` or `review`. In your first line quote this brief's title and its last sentence.

## The instruction (as written)

> Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state where the visible sign and the working gesture should exist in the production app. Then rank concrete failure scenarios with setup, action, expected result, and the observation that would disprove correctness. Start with the least-shared or most specialised surface.

> The whole stored world is DEMO DATA that will be CLEARED before the database step. Do not report a problem whose harm exists only in data already stored when the code is already correct going forward. If the app would do it again to NEW data, report it.

A scheduler is always an admin (D785). People: Saber (master admin, 142), Hunter (142's second admin), Ranger (142's member until made an admin), Kestrel
(149's admin), Osprey (149's member). They take turns in one tab, signing out and in. 150 is made in the walk, on Admin → Squadrons, "+ New squadron";
its own people are added there. A thing nobody can do in the app today (`raptor-port/docs/cannot-happen-today.md`) is no scenario: nobody can move a
person to another squadron on any screen.

## The promise (D4720, his; its full row: `grep -h '^| D4720 |' .claude/decisions-full/*.md`, in the shell)

1. **The rule.** The last-admin check protects a squadron from the moment it has its first admin of its own, and counts only its own admins, never one who only
   holds Plan of it. Until then no save is refused for leaving it without an admin. The app never loses its last admin who can sign in; a Plan holder keeps his full access.
2. **The note.** A save that leaves nobody but a master admin able to plan 150, where someone else could before, goes through and says "Saved. Only a master admin
   can plan 150 now. Ask one to make an admin of 150." (a master admin reads how to make one instead); after Suspend, Archive, Delete, an Undo or a Redo the same two sentences follow the receipt. One press, one note, amber.
3. **The posting sheet.** A posting set ahead says it with its date, before Post out: "From Mon 4 Jan, only a master admin can plan 150. …".
4. **The reminder.** From the day 150 is made until it has an admin of its own: on its row in Admin → Squadrons, for master admins only, with the button "Make an admin
   on 150 →"; and a line at the top of its Admin → Users, one wording for a master admin, another for a Plan holder.
5. **"+ New squadron".** The label "Give Plan to" and its new sentence; the refusal "Pick an admin to give Plan to."

Every word and picture: "Version 2" of `raptor-port/docs/superpowers/briefs/2026-12-28-plan-not-last-admin-drawing.md`; `raptor-port/docs/mock/2026-12-28-no-admin-v2/words.mjs`. How it is built, door by door: `raptor-port/docs/superpowers/plans/2026-12-28-admin-for-150.md` §1 to §8.
The pages: `.claude/rules/decisions/people-accounts.md`, `leave-war.md` (postings). Contracts, under `raptor-port/docs/`: `ui-contracts.md`, `undo-contract.md`, `data-model.md` (the last-admin rule, §11), `feature-impact.md`. Where to click: `find-your-way.md`.

**Readings to judge, each supported, contradicted or his to decide:** the note is read once the press has settled, so an Undo or a new admin that frees a waiting posting says it too;
the reminder comes back should 150 ever again have no admin of its own; an own admin whose sign-in is suspended still ends the reminder, while the check and the note count only one who can sign in;
the button lets go an old search on Users even with 150 already in view; two squadrons lost on different dates get a sentence each on the posting sheet.

**Not findings:** no bell line for any of this (his word); no note where the Plan holder is made a master admin, at an Undo of "+ New squadron", at the app's own posting run with nobody pressing, or at the Leave War's own presses
("Undo post out" among them); two admins of one squadron leaving on the very same date, where the sheet may name the wrong one or say nothing; the only master admin's own posting (another job, [LAST-ADMIN-GUARD]).

## What to hand back

1. Every surface, door, writer and reader of the five, with where its sign and gesture should be. Mark any the text above lacks. Among them: every place that shows who runs a squadron, or tells how one gets its admin.
2. 20 to 28 ranked scenarios: **ID · part 1 to 5 · setup (person, page, size, made through the app's own controls) · action, each press · EXPECTED with its source · what
   would disprove it.** No source: write "RECORD exactly what it says". Cover: 150 with nobody, with one Plan holder, with two, with one suspended, with its own admin, with its only own admin suspended; each door of the note by each kind of reader (master admin, the same in the
   member view, 142's admin, the Plan holder himself); two squadrons lost in one press; both orders of each pair of acts; Undo, Redo and a refused Undo, each after the squadron in view changed; a half-typed form; a posting set, moved, given another outcome and undone, its day arriving; a stored
   war of another squadron; reload, sign-out; and what is saved after a reload, not only the screen. A walker may set the clock ahead only as `raptor-port/docs/walk-scripts.md` says.
3. One **plain-user round**: an ordinary half hour for a master admin and then for Ranger setting 150 up (made, people added, a first admin made, a day of it planned), every control that opens or closes something
   pressed, then every other place that should show the result looked at: the Schedules menu, the bell, "All changes", Quals, the Leave War, the squadron's own pages.
4. For each lesson in `raptor-port/docs/bug-check-checklist.md`, "The lessons of §7.11", the scenario that carries it, or one line why it cannot apply.
5. Negatives: "I checked X and found nothing to design for, because…". And any suspected missing call site, with the file and the steps that would show it.

At most 3,000 words.
