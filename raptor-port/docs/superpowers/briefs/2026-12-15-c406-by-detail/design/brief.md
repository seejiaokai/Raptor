# Brief — design and build plan for "A by detail", the draft day's "N new" count (his D4073)

You are a fresh Fable helper. By his D4070 (high-risk work) a fresh Fable writes the design and the build plan; GPT-6.3
Astra builds from them; Opus hosts. Read only in the repo; change no repo file. Write two files: 
`D:/raptor-work/406/design/design.md` and `D:/raptor-work/406/design/build-plan.md`. If you are refused writing them,
put both whole in your final message instead, the design first. In your final message (either way) give a 10-line
summary and every question you would put to the owner.

Repo: `D:/raptor-work/chats/Raptor/objective-hopper-cf647f`, branch `claude/draft-count-handover-360` (pull request 965,
not live). Use the shell's grep for a ruling's full row: `grep -h '^| D4073 |' .claude/decisions-full/*.md` (the Grep
tool hides long rows). Saved data is demo data cleared before the database step — a problem only in data already stored
is not a design concern (D56). A scheduler is always an admin (D785).

## What he ruled — read these first, whole

- **D4073** (15 Dec 26, "A by detail with the fixes") — its full row, and the scheduler page
  `.claude/rules/decisions/scheduler.md` lines ~478–495 (the changes window, "N new", put-backs, the two bullets
  beginning `- Build "N new" as A by detail` and `- A new or deleted item counts once`). Also D3461, D3462, D3466, D118
  (each now NARROWED BY D4073), D3954–D3959, D4047, D4049, D172, D338, D736, D109, D3956, D3957, D3958.
- The look-only rulings for this screen: `grep -h 'Look only: \[DRAFT-COUNT-HANDOVER\]' .claude/decisions-full/*.md`.
- The backlog item `[DRAFT-COUNT-HANDOVER]` in `OUTSTANDING.md` (the `### [DRAFT-COUNT-HANDOVER]` section and its
  priority-list line) — its D4073 paragraph lists the gaps.
- How the count is meant to work, in short: on a day not yet published, "N new" = the number of distinct DETAILS other
  people touched since your bookmark, read only from the changes window's lines, nothing saved, no live-schedule read;
  several lines on one detail count once; a new or deleted item once; a move once; a swap two; a re-timed meeting once
  plus one for each man added or taken off; one changed input once however many of its details changed, its schedule
  row with it (measured: pending counts a filed meeting's start + remark as 1); each sign-off box once, new until marked
  seen even if a later change cleared it; a change and its own Undo nothing only when you saw neither; an Undo or Redo
  of a change you saw counts; a change put back by hand counts; your own later change to EXACTLY the same detail settles
  another's; a line naming no detail counts once; a day someone else published that you have not looked at reads
  "1 new"; the window lists every change that counts, so "Mark all as seen" always clears it; no change is hidden.

## The gaps the design must close — the two blind checks

`raptor-port/docs/superpowers/briefs/2026-12-15-c406-by-detail/`: `fable-detail.md` and `astra-detail.md` (read both
whole), with the first-round views `fable.md`, `astra.md` and the briefs. In short:
1. An Undo or Redo of a change you had already seen must count — the built `netLines` drops every undone step whoever saw
   what.
2. Men in a meeting or crowd row are filed by place number; the others shuffle up with no line — file by the thing plus
   the man.
3. "Your own later change settles it" only on the exact detail — an input's start and end share one "times" address;
   never a folded new/deleted thing, never a crowd place by number, never a line with no address, not while your own
   change is undone.
4. A line naming no detail (plan switched in, version loaded, day template, Sort all, all sign-offs cleared, a calendar
   note, some Leave War lines, the OIL switches) counts once — never dropped.
5. Changes that write NO history line. **Confirmed by the host in the app:** a red-box flag on a programme line and
   "Info only" write none. Claimed, unconfirmed: dragging a programme row to a new position. Find every such write path
   (the mutation funnel and `noteChange`; `raptor-port/CLAUDE.md` §Architecture rules) and give each a line.
6. Four unseen signatures then a publish (D3957 says an unseen publish reads "1 new") — propose the rule; it is a
   question for him if no ruling settles it.
7. A move is listed by the window under both places — it must count once (pick the rule, e.g. by the line, not by the
   group).
8. The 2,000-line limit: older unseen lines leave the count and the window — today's gap too; say what the design does
   (at least note it; the database step may read "everything after this person's bookmark").
9. Two devices whose clocks differ could order a line behind a bookmark (database step) — note it.
10. A Quals change counted on the day it was made, not on the schedule days it changes — say whether that is right.
11. An input moved between days: the heading counts by the line's own date (D4049); today's window lists an input's
    detail lines on the days it covers now — the two must agree or the difference be named.

## The code as it stands on this branch

Round 4 of the old full count is built here and is to be REPLACED, not patched: read `raptor-port/src/engine/editlog.ts`
(ELogRow ~lines 40–110: `pl`, `pv`, `boxes`, `key`, `fld`, `iid`, `iids`, `sub`, `sect`, `step`, `rv`, `steps`),
`raptor-port/src/ui/changesmodel.ts` (the count, `netLines`, item filing), `raptor-port/src/state/changes.ts` (the
seen bookmark: `upto` + `extra`, per unit), `raptor-port/src/state/changelines.ts`, `raptor-port/src/ui/ChangesWindow.tsx`,
the heading's chip in the day-head builder, and the tests `raptor-port/src/ui/draft-count-*.test.tsx`,
`changesmodel.test.ts`. D4073 says no saved copy of the sign-off boxes — say what comes out (the `boxes` field) and what
stays (the readings D4048 carried: "the history's place and value fields stay"; "the built test of one Undo over two days
becomes one acknowledgement (D338 (5))" — carry each or drop it by name, with the reason). Earlier designs, for the hard
cases already found: `raptor-port/docs/superpowers/briefs/2026-12-15-c404-count-v3/` (`fable-summary-v5.md`,
`redteam3-*.md`) and `2026-12-14-c401-simpler-count/` (`fable-design-v2.md`).

## What the design must contain

- The rule in plain words, then exactly how a line becomes a "detail" (its address), case by case, with every kind of
  line the app writes (find them — `elogAdd` callers, `changelines.ts`, the Leave War, Inputs, Quals, signatures,
  publish, plans), and which fields each uses.
- The counting steps (one pass over the loaded lines; remembered between draws), Undo / Redo across the bookmark, your
  own later change, moves, new/deleted things folded, crowds by man.
- What the heading, the window's "New to you" tab and History show, each case; the tab stays counting lines (D3958) —
  write the tab question for him (count details to match the heading, or keep lines; he leaned towards a grouped tab)
  with a recommendation, one decision only.
- A table of at least 20 everyday and edge cases: steps, pending (published day), "N new" (draft day), New to you,
  All changes.
- Proofs, in words: why no change can be hidden; why "Mark all as seen" always clears; what reads one high and why.
- Which rulings each choice rests on; anything that is your reading, marked as such; every question for him, each with
  when it happens in real life and a recommendation.
- Speed on a phone (at most 2,000 lines), nothing saved, the database step.

## What the build plan must contain

Steps Astra can follow: files, functions, the write paths that gain a history line, what is removed, the red-first tests
(each gap above as a test that fails on today's code first, named by its ruling), the existing tests that change and
why, the documents to update in the same change (`docs/ui-contracts.md` §The one changes window, `docs/engine-rules.md`,
`docs/data-schema.md` / `data-model.md` if a stored field changes, `docs/file-map.md`, `docs/feature-impact.md`), and
the order. Note: `main` must be brought into this branch before the build (it holds new rulings; pull request 965
conflicts with it) — the plan's first step. The checks after the build are the host's (gates, walk, reads), not yours to
plan in detail.
