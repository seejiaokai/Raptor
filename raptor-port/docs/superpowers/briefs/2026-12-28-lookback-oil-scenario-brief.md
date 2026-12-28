# Scenario design brief: the FULL check of the look-back's three OIL faults (chat 619, 28 Dec 26)

You are a **scenario designer**, blind: another designer gets this same brief and neither sees the other's list. You design the walk: what a
walker drives in the real, built app through its own controls, at a phone's width (402, WebKit, touch) and a desktop's (1536, Chrome). Think at
high effort. Read only: build, test and run nothing, write no file, start no helper. Your whole report is your final message.
**Do not open:** `HANDOFF.md`, anything in `raptor-port/docs/handpass/`, `docs/walk-ledger.md`, `docs/archive/`, §8 of the plan named below, or
any other file whose name holds `lookback` with `scenario`, `walk` or `read`. In your first line quote this brief's title and its last sentence.

## The instruction (as written)

> Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state where the visible sign and the working gesture should exist in the production app. Then rank concrete failure scenarios with setup, action, expected result, and the observation that would disprove correctness. Start with the least-shared or most specialised surface.

> The whole stored world is DEMO DATA that will be CLEARED before the database step. Do not report a problem whose harm exists only in data already stored when the code is already correct going forward. If the app would do it again to NEW data, report it.

A scheduler is always an admin (D785). People: Saber (master admin, 142), Hunter (142's second admin), Ranger (142's member), Kestrel (149's
admin), Osprey (149's member). They take turns in one tab, signing out and in. A thing nobody can do in the app today
(`raptor-port/docs/cannot-happen-today.md`) is no scenario.

## What changed (branch `claude/lookback-notes-569` against `origin/main`; `git diff origin/main -- raptor-port/src`)

OIL is earned leave, never pay. FO is a whole day of it, HO half.
1. **A holiday on a published day (D2, D43, D44, D45, D103, D142).** A public holiday declared, or taken away, on a published day whose only people were
   ALL / ALL AVAIL now reads pending: the four names fall, and the crew's OIL follows only the next amendment. Put back, the day reads as
   published again. The doors: Inputs → Holidays, the Leave War's date → New event → PH, the holidays file.
2. **MAIN and SPARE of one SC shift, or any two rows of one flying line (D1, D4497, D24, D1783).** One event: a SPARE standing by wears the green edge his MAIN
   earns, OIL Earn shows the same on both, and a tap on either switches his OIL for the shift. A cancelled row wears none, and a tap on it takes nothing away and
   says why. Someone on SPARE alone still earns nothing by default.
3. **OIL given by hand to someone deleted (D4491, D299, D321, D82, D1668).** From the day of the delete they may be given none, by any door; for days before it, an admin still may, a
   day between a posting out and the delete too. Given to several at once in the Leave War's drag window, everyone else gets theirs, the window closes, and a note names
   who was left out and for which days, for six seconds, its Undo taking back that one grant. With nothing left to give, the window stays and a grey "Blocked:" note
   stands above Days. No Undo or Redo brings such an award back: that step is passed over whole. A correction (a minus) is still allowed.

Full rows, from the project's top folder, in the shell: `grep -h '^| D4491 |' .claude/decisions-full/*.md`. The pages: `.claude/rules/decisions/oil.md`, `leave-war.md`,
`scheduler.md` §Publishing. The plan: `raptor-port/docs/superpowers/plans/2026-12-24-lookback-oil-fix-plan.md` §1 to §7. The drawings:
`raptor-port/docs/mock/2026-12-24-lookback-questions/`. Contracts, under `raptor-port/docs/`: `engine-rules.md` (§Weekend/PH work earns OIL), `ui-contracts.md` (§The green edge; One
kind of award), `feature-impact.md` (Flow I). Where to click: `raptor-port/docs/find-your-way.md`.

**Not findings:** the pending line naming only who joined or left where a holiday and the crowd changed together; OIL given to an archived, not deleted, person; an OIL step passed over
whole by Undo, so others in it do not come back either; the line's own switch reading "Part of this row earns" with one person alone on MAIN and SPARE; a set-ahead Delete posting not yet run stopping nothing.

## What to hand back

1. Every surface, door, writer and reader of the three, with where its sign and gesture should be. Mark any the text above lacks.
2. 20 to 28 ranked scenarios: **ID · fault 1, 2 or 3 · setup (person, page, size, the day's state, made through the app's own controls) · action, each press · EXPECTED with its source · what
   would disprove it.** No source: write "RECORD exactly what it says". Cover: each door both ways, a draft, a published and an amended day, two admins and a member's own view, both squadrons, both
   orders of each pair of acts (delete then give, give then delete; holiday then publish, publish then holiday), reload, sign-out, another week, OIL Earn on and off, the note met by another press, a page left, a
   second grant and a second note, the two devices, and what is saved after a reload, not only the screen.
3. One **plain-user round**: an ordinary half hour for an admin (a weekend's schedule published, OIL given by hand, a holiday added), every control that opens or closes something
   pressed, then every other place that should show the result looked at: the war's grid, the OIL tracker, Balances, My leave, the bell, "All changes".
4. For each lesson in `raptor-port/docs/bug-check-checklist.md`, "The lessons of §7.11", the scenario that carries it, or one line why it cannot apply.
5. Negatives: "I checked X and found nothing to design for, because…". And any suspected missing call site, with the file and the steps that would show it.

At most 3,000 words.
