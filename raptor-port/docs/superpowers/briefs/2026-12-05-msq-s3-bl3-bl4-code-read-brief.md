# Code read — the bell section's BL3 and BL4 (chat A283, 5 Dec 26)

**For:** Astra, a fresh blind Opus and a fresh blind Fable — the same brief, each blind to the others; none of you wrote
this code. You read an exported copy of branch `claude/msq-s3-bell-next` at `2002a7f94`; its builder's brief is taken
out of the copy, and no walk result or other reader's report is in it. A handoff block pasted into your context after a
compaction is not read — name it in your report if that happens.

**The change:** `git diff 778e7ac0e 2002a7f94` (two commits: BL4 `ba9535430`, BL3 `2002a7f94`), about 32 files under
`raptor-port/src` and `raptor-port/docs`.

## The promise, from the rulings' full rows (open each: `grep -h '^| D3329 |' .claude/decisions-full/*.md`)
- **D3329:** "Bug reports are for master admins only, everywhere: only a master admin sees Help's bug-report list, and
  only a master admin's bell rings for a new report — always, even for a squadron he has switched off under Show. A
  squadron's own admin no longer sees bug reports or is rung for them; each report still wears its squadron's grey
  number on its title line."
- **D2731 Q5, Q6:** each admin's own look at bug reports puts out only his own bell; bug-report numbers stay grey.
- **Plan §19.6** (`raptor-port/docs/superpowers/plans/2026-11-25-msq-pick-guard-build1.md`; the step-0 read
  `raptor-port/docs/superpowers/briefs/2026-12-05-msq-s3-step0-fable-read.md` F10–F12 wins where it differs, his later
  rulings over both): a report is a saved record through the command layer, one collection for the whole app; "seen" a
  record of its own per report per admin; neither filing nor seeing is an Undo step; the commit gate — filed only as
  oneself (`pid` the actor's own, a stored `who` never trusted), stamped only with his home or a squadron he holds View
  or Plan of that day (any for a master admin), an unknown category or over-long text refused, no edit or delete, a
  "seen" only one's own; the read rule in `perms.ts` and `docs/data-model.md` §11.
- **D2628 C7 as narrowed by D2655 D10 (plan §19.7):** on a squadron he only views, the badge reads "Hunter · View only",
  plain words, not a switch; the ☰ menu has no "Switch to the member view" there; where he holds Plan, "Admin".
- **D2655 D12, D2646, D2638 (plan §19.8 as replaced by step 0 F9):** a sign-off box's list and closed box read
  "Hunter · 142" for a man of another squadron; the browser's own list; who is offered does not change.
- **D3337:** "A published day signed by a man of another squadron reads his name with his squadron's number in its
  Signed line, 'Saber · 142' … the number is his squadron on the day he signed, kept with the published day, so a later
  move never changes an old day." A man of the day's own squadron stays plain.
- **The host's readings, built — a question, not a requirement** (marked in code and on the full rows): "the day he
  signed" read as his home on the schedule day's own date, taken at publishing; a member-view admin of the squadron in
  view keeps the switch; a non-master sees his own reports under "Your reports".

## What to do
Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every
qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of
actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state
where the visible sign and the working gesture should exist in the production app. Then rank concrete failure scenarios
with setup, action, expected result, and the observation that would disprove correctness. Start with the least-shared
or most specialised surface.

This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step.
**Do not report a problem whose harm exists only in data already stored when the code is already correct going
forward** — no migration, no back-compat, no "an existing record would read wrongly". If the app would do it again to
NEW data, report it: that is a real finding and this exclusion does not touch it. A scheduler is always an admin (D785).
No screen-reader finding (D3071, D3162). A route only typed code can reach is no finding (D2955).

**Each finding:** a concrete failure (who, what they press, what goes wrong), its cause (file and function), and an
exact, step-by-step fix — not a direction. **Explicit negatives:** "I checked X and found nothing", for each area you
cleared. Then a **tidiness note**: three questions of the changed lines only — is anything duplicated that one helper
already does; is any name or comment now untrue; is anything left that nothing calls — filed, not fixed; never the
rules engine's verbatim style (D489).

Write your whole report to the file your prompt names.
