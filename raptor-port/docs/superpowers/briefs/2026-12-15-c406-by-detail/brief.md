# Brief — how should the app's change counts work? (a user's view, with the cost of building it)

You are one of two independent advisers (the other works blind to you; do not look for its answer). Read only; change
no file. Write your whole answer in your final message.

## Who is asking, and why

The owner of a flying-squadron scheduling app (Raptor) is choosing how the "N new" count on a day's heading works. He
has noticed the app's counts seem to count in different ways, and asks: **"New vs pending vs new to you vs all changes.
Think as a user on what info you think is accurate and makes sense on how it counts. Do you think that multiple changes
to 1 input equals 1 new? Seems like there's some inconsistencies across. What would be the solution? Taking into account
how to develop it."**

He is not technical. Answer as a product designer would to a user: what each number should mean, why, and what it costs
to build. Schedulers (always admins) work mostly at a desk, sometimes on a phone; they hand over to each other and need to
see quickly what another scheduler changed. Members mostly use phones.

## The four numbers today — MEASURED in the running app on 15 Dec 26 (branch `claude/draft-count-handover-360`)

The day's heading shows ONE count: "N pending" on a published day with changes waiting to go out as an amendment (AL),
else "N new" on a day not yet published, else a grey History clock. The changes window (one window, three tabs) shows:
"New to you N" (lines you have not marked seen), "All changes N" (the history, the week's lines, everyone), and on a
published day "To go out N" (the pending list). "Mark all as seen" clears what is new to you; opening the window does not.

Run 1 — Hex, on a PUBLISHED Friday, adds a new Programme line, then its start time, end time, one pilot (Ranger), one
remark. Saber then signs in:
- heading: "1 pending" (Publish AL1); To go out 1
- New to you: 5 lines (line added; start; end; Ranger put on; remark)
- All changes: Hex's 5 lines (plus Saber's own publish and four signatures = 10 in the week)
- no "N new" on a published day

Run 2 — the same on a DRAFT (unpublished) Friday: Saber's heading "1 new"; New to you 5; All changes 5. After Saber
presses Mark all as seen: heading shows only the History clock; New to you 0; All changes still 5.

Run 3 — a PUBLISHED Friday, Hex edits EXISTING lines:
- SODB's start time 07:45 → 07:00 and its remark "" → "Room 3": **2 pending** (pending counts each changed detail)
- plus SQN PT's remark → "Room 4": **3 pending**
- SODB's start put back to 07:45 by hand: **2 pending**; SODB's remark cleared by hand: **1 pending** (pending compares
  with the published day, so a put-back by hand disappears)
- Saber then sees: heading "1 pending"; New to you **5** lines (all four SODB lines and the SQN PT one); All changes 10.

So today: pending = each detail different from the published day, put-backs vanish, everyone's changes (your own too),
cleared by publishing the AL. New to you / All changes = lists of lines (every step). The heading's "N new" on a draft day
is what is being decided.

## The choice put to him (one page: https://claude.ai/artifact/DsxkA2DhiGCyJXiDdZCcoh)

- **A — the smaller count (S2):** "N new" = how many THINGS (the window's "Group by: Item" groups — a programme line, a
  meeting, a formation, the day's signatures) hold a line you have not seen. A move counts once (the window lists a move
  under both the old and new place — the design must still say how it counts once). A put-back by hand still counts
  (only a change and its own Undo cancel). Several changes to one thing = 1. Can never hide a change; Mark all as seen
  always clears it; saves nothing new; reads only the lines already loaded. About 1–2 days to build.
- **B — the full count (v5 with a hard stop):** "N new" = how many details are different from what YOU last knew,
  rebuilt from the history lines (the "before" value at your bookmark vs the "after" value now), put-backs by hand read
  nothing, a swap in a formation counts 2, a man added to an edited meeting counts beside the meeting's change. Three
  blind red-team rounds (each Astra + a fresh Opus + a fresh Fable) found ~48 faults each round, every round finding
  changes the heading would hide; the designer judged it not converging. B = one more read; if it finds another hidden
  change, fall back to A.

Why B is hard (the owner asked and was told): pending has a fixed thing to compare with — the published day. "New to
you" has nothing like it: what each person last knew is never saved; B rebuilds it from history lines that were never
written to carry it (a move touches two things; a shared meeting spans days; a Leave War move gives a new id; a
signature depends on the whole day). Round 4's build even started saving a copy of the day's four sign-off boxes inside
every history line to fill one gap.

## His rulings that bear on it (the rules pages; full rows: `grep -h '^| D736 |' .claude/decisions-full/*.md`)

Read `.claude/rules/decisions/scheduler.md` lines 300–310 and 450–495 (the changes window, pending, "N new"). In short:
D736 — on a published day a shared input filed / taken off / re-timed is ONE change waiting, and one man taken off or
added is one change each. D3461, D3462, D4048 — a change put back (Undo or by hand) before you see it counts nothing;
a move one, a swap two, "counted as pending is". D3954–D3957 — "one changed input counts once, as pending does"; your own
change someone else puts back reads "1 new". D4049 — a change is new on the day it was made for. D4047 — "Mark all as
seen" stays; opening marks nothing. D172 — the "OG" tag on a changed puck on an unpublished day. D338 — one count a day:
"N pending", else "N new", else History. Note the inconsistency he senses: D3955 says one changed INPUT counts once "as
pending does", yet run 3 shows pending counting a programme line's start and remark as 2.

## Files you may read

- The three design rounds and red-team reports: `raptor-port/docs/superpowers/briefs/2026-12-15-c404-count-v3/`
  (`fable-summary-v5.md` first — its "Is this converging? No" and its S1/S2 section), and
  `raptor-port/docs/superpowers/briefs/2026-12-14-c401-simpler-count/`.
- The code: `raptor-port/src/engine/editlog.ts` (history lines), `raptor-port/src/state/changes.ts` (seen bookmarks),
  `raptor-port/src/ui/ChangesWindow.tsx` (the window), the pending count (`src/engine/drafts.ts`, `publish.ts`,
  `ALPanel.tsx`). Saved data is demo data, cleared before the database step — a problem only in data already stored is
  not a finding (D56). The app will move to Power Apps on Dataverse; counts are computed on the device from loaded lines.

## What to answer (plain words, under about 900 words, no code names)

1. **As a user:** what should each of the four numbers mean — the heading's count (pending / new), New to you, All
   changes, To go out? Is "several changes to one input = 1 new" right? Name each inconsistency you see between them
   and say which ones matter to a scheduler at a handover and which do not.
2. **Your solution:** one consistent rule set across the four (or say why they should differ), with a table of 6–8
   everyday cases (new line with details; two details on one existing line; a move; a move put back by hand; a swap in a
   formation; a man added to an edited meeting; a signature; Undo) and what each place would read.
3. **Building it:** how hard, how risky (can it ever hide a change or leave a count Mark all as seen cannot clear?), what
   it saves or adds, speed on a phone, and how it fits the move to the database. Compare with A and B above.
4. **Which of his rulings it would bend or change**, each named plainly.
5. **Your recommendation in one line**, and the one question you would put to him.
