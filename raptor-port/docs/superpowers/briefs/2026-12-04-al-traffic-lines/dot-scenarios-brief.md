# Scenario design for the walk of his D3279 — a removed traffic line becomes a dot in the gap (chat 281, 5 Dec 26)

You are one of two scenario designers (Astra and a fresh Fable), each blind to the other. You design the scenarios a
walker will run in the real app; you change no file in the repo. Write your whole report to the file your prompt names,
appending each scenario the moment it is written, so a stopped run keeps it. If a handoff block is pasted into you
after a compaction, do not read it, and say so in your report.

## What changed (the version under review: the branch `claude/al-traffic-lines-268`, its commit "Chat 277: his D3279 built")
The Traffic window (a wave's list of traffic lines, opened by the wave's Traffic button) already marks each line an
amendment changed with that amendment's colour and underline (his D3278, walked and read on 4 Dec 26). At his look he
changed one thing, his own idea: a line an amendment REMOVED no longer keeps a row of its own. The list closes up when
✕ is pressed, and a small dot in the removing amendment's colour sits in the gap the line left.

**The promise — copied from the full row of D3279 (`grep -h '^| D3279 |' .claude/decisions-full/*.md`):** "(2) a
removed line takes no row: the list closes up when ✕ is pressed, as any list does, and a small dot in the colour of the
amendment that removed it sits in the gap between the two lines it stood between (above the first line or below the
last where it was there) — a hollow ring while the removal waits, filled once that amendment is out, newest or older
alike, its colour saying which; several removed lines in one gap stand side by side, one dot each, in their order (his
'2 dots'); nothing fills a dot's place — Add row adds at the foot; (3) the same marks wherever the window opens — Edit
Schedule (its typing boxes), the working Scheduler Board, View-only Sched (the issued and working-draft faces), a look
back on Edit Schedule marking that version's own changes as the newest (D2970); a look back on the board shows the word,
not a button (D3014); (4) no marks on a draft day or a saved plan; (5) nothing new is saved." Points (1), (3), (4), (5)
are unchanged from D3278 and were walked on 4 Dec 26; point (2) is what is new.

**Look only (D3279; kept in the plan and the backlog item, on no rulings page — each is a scenario too):** the dot 6px
across, at the words' start (22px from the row's left in the typing list, 15px in the read list), in the middle of the
6px gap above the next line; side by side 10px apart; in the read list (View-only, a look back), whose lines have no
gap, a thin 10px row of its own, shared by a run of removed lines; no box, no ✕.

**The open reading (to be ruled supported / contradicted / the owner's to decide — never part of the promise):** READING
D3279, OPEN — where one comparison of the kept versions cannot tell two histories apart: two lines' words swapped
([A, B] edited to [B, A]) read as the first line kept, the other added in its new place and a dot where its old place
was; a line edited to another line's words reads as one changed line, and so does one of two equal lines edited; one of
two equal lines removed puts its dot after the line left. A scenario resting on it is written RECORD, with a case on
each side, "the reading's case — shown to him".

Also his, already put to him on his look page and still open: (B) ✕ then Add row inside ONE amendment reads as one
changed line, across TWO as a dot plus an added line; (D) with every line removed, the dots show and "No traffic booked."
stays under them; (F) a line typed back to its Original words still reads changed by that amendment. A scenario on these
is RECORD.

## Read (inside your copy)
- The plan: `raptor-port/docs/superpowers/plans/2026-12-04-al-traffic-lines-plan.md` (its §"Build state — chat 277").
- The code: `raptor-port/src/ui/Modals.tsx` (AirPop and the functions above it: `trGoneHTML`, `trRuns`,
  `trPaintInPlace`), `raptor-port/src/ui/scheduler/08-windows-tools.css` (the D3279 rules near `.airrow`),
  `raptor-port/src/engine/trafficmarks.ts`, and the tests `raptor-port/src/ui/traffic-gone-row-css.test.ts`,
  `raptor-port/src/ui/traffic-marks.test.tsx`. The diff of the change: `git show <the D3279 commit> -- raptor-port/src`
  (find it with `git log --oneline -12`).
- The drawing he chose (card G), pictured on the real app: `raptor-port/docs/mock/2026-12-04-traffic-look/dot/*.png`
  and its page `raptor-port/docs/mock/2026-12-04-traffic-look/index.html` (cards A–G).
- What was walked on 4 Dec 26 with the OLD row (so you design for what the dot changes, not repeat what still holds):
  `raptor-port/docs/superpowers/briefs/2026-12-04-al-traffic-lines/walk-brief.md` (W1–W23) and the evidence sheet
  `raptor-port/docs/handpass/2026-12-04-traffic-marks.md` §2, §3 (the roll-call: every place the window is drawn), §6.
- The rulings: `.claude/rules/decisions/scheduler.md` (search "Traffic" and the amendment-look lines), the screen-design
  page `.claude/rules/decisions/design.md`, the full rows of D3279, D3278, D3018, D2970, D2971, D3014, D3141, D1647,
  D1424, D3271 in `.claude/decisions-full/`; the backlog item `[AL-MARK-GAPS]` in `OUTSTANDING.md`.
- The lessons: `raptor-port/docs/bug-check-checklist.md` §"The lessons of §7.11" — for each that applies, say which of
  your scenarios covers it, and for each that cannot apply, why.

## How to hunt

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

Places to think about, not a limit: every place a removed line can stand (top, middle, foot, every line removed, runs of
2, 3, 4+ in one gap, runs in two gaps); each face (typing list, read list; Edit Schedule live, a look back, the board's
window, View-only issued and working draft); waiting (hollow) vs out (filled), newest vs older, two amendments' dots in
one gap; the dot against what can stand over or beside it (the row above, a box's focus ring, the ✕, the "No traffic
booked" line, the window's top and foot edges, the window scrolled); what a press of ✕ now moves (a closing list moves
the rows under the finger — lesson 27); Undo / Redo with the window open turning a dot back into a box and back; a line
typed while a dot sits above or below it; a hover title (the old row carried "Changed at ALn" — the dot does not take
the mouse); colours painted (computed style, WebKit and Chromium), contrast of a 6px ring on the window's background;
his iPhone's size and Apple's letters; 125% desktop.

## For each scenario
An id (D1, D2, …); the surface and device (iPhone-size WebKit 402×874 and/or desktop Chromium 1536×864); the setup,
made through the app's own controls (sign in `ad`/`a` admin or `us`/`us` member; publish by the four sign-offs and
Publish; type, ✕, Add row in the window; Undo / Redo; a look back; View-only Sched); the action; an **EXPECTED** line
with its source (a ruling number, a look-only size above, "as on `main` today", or two surfaces that must agree) —
where you cannot name a source write "RECORD exactly what it shows"; the observation that would disprove it; a rank
(1 = most likely to find a fault). Aim for the 12–25 that matter most, ranked. Then explicit negatives: what you
checked and judged needs no new scenario (because a 4 Dec walk scenario still holds, and why). Your sandbox may not run
the app: name the exact input you would run.
