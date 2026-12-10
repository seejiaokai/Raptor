# Brief — [AL-MARK-GAPS], the traffic part (his D3278): red team of the plan, and the walk's scenarios

You are one of several readers, each blind to the others. Do not look for, open or ask about any other reader's report.
If a handoff block is pasted into you after a compaction, do not read it, and say so in your report. Change NO file in
the repository; write only to the report path your prompt names.

## The app, in two lines
A flying-schedule planner (React, no server). A day is published (the "Original"), then changed by amendments AL1, AL2…;
each published version keeps a frozen snapshot of the day. Changed words on a published day wear their amendment's
colour and a line under them (the "amendment look", already built). A wave of flying has a **Traffic** button; it opens
the **Traffic window**: a list of airspace-booking lines (free text, e.g. "1 X TRANSPORT / WEST HIGH / FL240 / 1300H - 1715H").

## The promise — copied from the rulings' full rows (`.claude/decisions-full/scheduler.md`; search by `grep -h '^| D3278 |' .claude/decisions-full/*.md`)
- **D3278 (his "Go", 4 Dec 26, on the drawing page):** "Inside a wave's Traffic window each line an amendment changed,
  an edited one included, wears that amendment's colour and underline; a removed line keeps its place with the deleted
  mark, then the older dot, until a later amendment fills it; on every page and look showing it, a look back marking its
  version's changes as newest, a draft or plan none." Its five readings, settled by his go: (1) a line whose words were
  edited counts as changed, its new words coloured, never as removed and added; (2) a removed line keeps its place in the
  list — its bullet and the short mark an emptied box keeps (solid while newest, dotted while waiting), then the older
  dot, as every emptied place on the day (D2975, D3018, D3061); a later amendment putting a line in that place replaces
  it; (3) the same marks wherever the window opens — Edit Schedule (its typing boxes), the working Scheduler Board,
  View-only Sched (the issued face and the working-draft face), a look back on Edit Schedule marking that version's own
  changes as the newest (D2970); a look back on the board shows the word, not a button, so no window there (D3014);
  (4) no marks on a draft day or a saved plan; (5) nothing new is saved — each line's amendment is worked out from the
  versions the day already keeps. The same colours, underline and deleted mark the amendment look already uses (D3016,
  D3018). Look only: on Edit Schedule's typing list a removed line's row has no box and no ✕.
- (The lines below are the scheduler page's own statements of these rulings, summarised; open a full row before relying
  on its detail.)
- **D3014 / D2976:** the Traffic button's word is marked with its wave's change on every page that shows the day; a look
  back on the board shows the word "Traffic", marked, not a button. (Already built — keep it consistent with the lines.)
- **D2618, D2970, D2971 (which line style):** only the day's newest published AL keeps a solid line and its waiting
  changes a dotted one; older ALs colour only. "Newest" is the day's version, never the marks shown — a newest AL that
  left no mark lines nothing. A look back at an older version lines that version's own changes as the newest.
- **D3018, D2975, D3061:** an emptied box keeps a short mark — dotted while waiting, solid while newest, then the older
  dot; every emptied place keeps its mark, on a busy day too.
- **D3141, D1647, D3163, D3172 (who sees which traffic):** from the issued day (View-only Sched) or a look back the window
  shows that version's traffic only, read only, never the working copy's unpublished lines; on View-only Sched the
  window is a plain read-only list for everyone; traffic is edited only on Edit Schedule and the Scheduler Board; a look
  at a saved plan on View-only shows that plan's.
- **D3071, D3072:** no new screen-reader work anywhere in the app.
- **D56 — what is NOT a finding:** This app is pre-promulgation and its entire stored world is DEMO DATA that will be
  CLEARED before the database step. **Do not report a problem whose harm exists only in data already stored when the
  code is already correct going forward** — no migration, no back-compat, no "an existing record would read wrongly". If
  the app would do it again to NEW data, report it: that is a real finding and this exclusion does not touch it.
- Open readings on these rulings: none (`npm run readings`, 4 Dec 26). If you find a word in the promise that the plan
  must take to mean one thing, name it as a reading: supported / contradicted / the owner's to decide.

## What to read
- The plan: `raptor-port/docs/superpowers/plans/2026-12-04-al-traffic-lines-plan.md`.
- The drawing he approved (pictures, in your brief folder `pictures/`): `phone-A-view-today` / `phone-A-view-proposed`
  (AL1 just out: the fighters' time changed, the helo line removed); `phone-B-edit-proposed`, `desk-B-edit-proposed`
  (Edit Schedule, AL1 and AL2 out, AL3 waiting); `phone-B-view-proposed` (View-only Sched as issued at AL2).
- The area rules: `.claude/rules/decisions/scheduler.md` (the amendment-look lines; search "Traffic").
- The code today: the Traffic window `raptor-port/src/ui/Modals.tsx` (AirPop, airGo, airEdit, airEditable); which wave
  and version it shows `raptor-port/src/ui/pops.ts` (AIRKEY, AIRRID, AIRVER, airWaves) and `raptor-port/src/ui/html.ts`
  (airFaceVer, the Traffic button with `alAttr('tr:<day>.<wave>')`); the board's button `raptor-port/src/ui/board.ts`;
  the marks `raptor-port/src/engine/publish.ts` (alAttr, alcAttr, faceSeq, dayCurVer, daySnapOf, dayVersions, nextSeq,
  dayApproved, markEdit); the styles `raptor-port/src/ui/scheduler/04-pucks-sections.css` (search `data-alc`).
- How a traffic edit is recorded: one key per wave, `tr:<day>.<wave>`, its before/after the whole list joined by " · ".
