# Brief — check "A by detail", a proposed "N new" count (read blind; another reader checks it separately)

Read only; change no file. Write your whole answer in your final message. Repo: the folder you are started in (paths below
are relative to it). Use the shell's grep for a ruling's full row: `grep -h '^| D736 |' .claude/decisions-full/*.md`.

## Background

Raptor, a squadron scheduling app. A day not yet published shows "N new" on its heading: changes OTHER people made that
you have not marked seen. "Mark all as seen" in the changes window saves your bookmark (a position in the history, not a
copy of the day); opening the window marks nothing. A published day shows "N pending" instead (changes waiting to go out
as an amendment, compared with the published day). The full design ("B": count details that differ from what you last
knew, rebuilt from the history) failed three blind red-team rounds (~48 findings each, hidden changes every round). The
owner is choosing between: **A by thing** (count the things — a programme line, a meeting, a formation — holding an
unseen line), **A by detail** (below), or B.

Measured in the real app today (pending, published day): a brand-new line with start, end, one pilot, remark = 1
pending; an existing line's start + one pilot added + remark = 3 pending; a detail put back by hand drops off pending.
The "New to you" tab lists every line (every step); "Group by: Item" groups them under each thing.

## A by detail — the sketch to check

Question it answers: "since your bookmark, which details has someone else touched on this day?"
1. Take your unseen lines for the day: after your bookmark, not marked seen one by one, not your own.
2. File each under a detail: the thing plus which part of it (SODB · start, SODB · remark, SODB · Ranger). Lines already
   carry an address for this: `pl` (the place), `key`, `fld`, `iid`, `sub`, `sect`, `step`/`rv`/`steps` — see
   `raptor-port/src/engine/editlog.ts` (ELogRow, lines ~40–110) and `raptor-port/src/ui/changesmodel.ts`.
3. Several lines on one detail = 1. Count the details → "N new".
4. Fixed rules, as pending: a brand-new thing = 1 (its details folded in); a thing deleted = 1; a move = 1 (the window
   lists it under both places); a change and its own Undo = nothing (already built — `netLines`); each signature box = 1;
   a shared meeting filed / taken off / re-timed = 1, each man added or taken off = 1 (D736); one changed input = 1
   (D3956); a day someone else published that you have not looked at = 1 new (D3957); a change is new on the day it was
   made for (D4049); a signature stays new until marked even if a later change cleared its box.
5. Proposed extra: your own later change to the same detail settles another's unseen change to it (D3955).
6. Mark all as seen moves the bookmark: the count goes to nothing, because it counts only lines the window lists.
Known bend: a detail changed and put back by hand reads "1 new" (pending reads nothing; D3461, D3462, D4048 ruled
nothing). Nothing new is saved; it reads only the loaded lines (at most 2,000); a stand-in timed 0.13 ms on his PC.

Rulings in force: `.claude/rules/decisions/scheduler.md` lines ~300–310 and ~450–495. Saved data is demo data, cleared
before the database step — a problem only in data already stored is not a finding (D56). A scheduler is always an admin
(D785). Earlier designs and red-team reports, for the hard cases found before:
`raptor-port/docs/superpowers/briefs/2026-12-15-c404-count-v3/` (`fable-summary-v5.md`, `redteam3-*.md`) and
`2026-12-14-c401-simpler-count/`.

## What to answer (plain words, under about 900 words)

1. **Can it ever hide a change** (the day differs from what you knew, the heading shows nothing) or **leave a count
   Mark all as seen cannot clear**? Try hard: moves across days and things, shared meetings over several days, inputs on
   the Inputs page, the Leave War, signatures, Undo / Redo, a plan switched in, rows added and removed, two schedulers at
   once, lines written before the addresses existed. For each break: the steps, what the heading reads, what it should.
2. **Do the lines already carry enough to file every change under the right detail?** Name any kind of change whose line
   has no usable address, and what it would read.
3. **Everyday cases** — what A by detail reads, against pending and A by thing: new line with four details; two details
   on one existing line; a move; a move dragged back by hand; a swap in a formation; a man added to a re-timed meeting;
   four boxes signed; a change and its Undo; your own later change to the same detail.
4. **Building it:** how hard (days), how risky, anything it must save, speed on a phone.
5. **Which of his rulings it bends**, each plainly. Is the proposed extra (5) safe?
6. **Verdict in one line:** A by detail, A by thing, or neither — and why.
