# Brief — a fresh Fable design helper reworks the draft-count design for comparison (chat 438, 16 Dec 26)

Job: [DRAFT-COUNT-HANDOVER], step (c) in `HANDOFF.md`'s CHAT 433 line. High risk (the published record's pending
count, new saved data): a fresh Fable helper designs and plans; Astra builds later; Opus hosts and checks every claim.

**FIRST check your own model. If it is not Fable, say so in one line and stop before reading anything.**

## What he has ruled (read each full row: `grep -h '^| D4163 |' .claude/decisions-full/*.md`, the shell)

- **D4163** — "new" counts by comparing each item now with how it was when you last marked it seen, the way "pending"
  compares with the last version issued; a change put back counts nothing; only once the database test passes. If it
  fails: "new" counts from history using D4165's groups. Your own edit of the same box settles someone else's; a
  different box does not.
- **D4161** — the earlier state is one shared record of each item's past versions plus a bookmark per person, no
  personal copies, only after the database test (try N1, round 2 of [DB-LIMITS-TEST], on branch
  `claude/db-limits-test-398`).
- **D4162** — speed first: "new" never makes a scheduler wait after a change nor slows the app's opening; if the test
  shows it would, he is told before any build and may drop "new".
- **D4165** — one unit for both counts (who / when / what): a whole item added or removed 1; a list reordered 1; on an
  item kept, each person in, out or moved 1, all changed times together 1, all changed words and marks together 1.
  Issued amendments keep the counts they went out with.
- **D4166** — one person replacing another 1 (both names in view), whoever else stays; a time change always separate.
  Today's one-person fold in the pending code ends.
- **D4167** — a plan switch, saved version or template counts each difference, listed under the switch; Sort all, each
  list reordered 1.
- **D4168** — signatures never pending; new 1 per sign-off box differing from what you last saw; nothing once used to
  publish; boxes a Logic setting cleared are covered by D4164's line.
- **D4164** — the OIL cause line: when a Logic setting changes earned OIL, one line per day naming the setting, who
  changed it, each person's OIL before and after, sign-offs cleared; 1 new, and 1 pending on an issued day where
  earnings changed. Low priority; drop it if it costs more than expected. Needs a mock-up before any build (D1625).
- **D4151** — M1: a note reworded and moved by the same person: 1 new on its current day, 1 on the day it left.

## Read

1. The design of record: `raptor-port/docs/superpowers/briefs/2026-12-15-c406-by-detail/design-v2/design.md` and
   `build-plan.md` (large — read by section; both carry "Not yet taken in — D4161–D4168"). Also in that folder
   `pending-comparison.md` and `findings.md`.
2. The blind review that led to D4163: `D:/raptor-work/433/fable/review.md` (its "FOR THE HOST" part is the shape to
   prove or kill — not a spec). Storage: `D:/raptor-work/433/fable/storage-fable.md`, `storage-astra.md`.
3. Astra's four rough edges, in `D:/raptor-work/433/rule/report.md` §"Points I would return to Fable": (a) your own edit
   inside a grouped time must not hide Hex's edit of another box in it; (b) R45 under comparison needs an exception;
   (c) the OIL Logic notice's count (D4134, D4150) against comparing boxes; (d) the history fallback lacks a plan
   switch's differences.
4. The pages he answered from: `D:/raptor-work/433/rule/index.html` (five decisions; V1–V8 and R40–R46 at its foot
   under each Q-A choice), `D:/raptor-work/433/page/fix11/index.html` (round 11: V1–V8, R40–R46),
   `D:/raptor-work/433/explain/index.html` (146 cases, 14 tables) and its `notes.md`.
5. The scheduler page `.claude/rules/decisions/scheduler.md` §History and undo; `raptor-port/docs/engine-rules.md`
   "The pending count's unit"; the pending code it names (the people step and its one-person early return).
6. Every past answer D4163 lists as touched — full rows: D4073, D4074, D4130, D4131, D4133, D4136, D4137, D4138,
   D4139, D4049, D113, D736, D3956, D3466 — plus D4134, D4150, D4146, D4147, D4079 and any other you find changed.
7. The backlog item `[DRAFT-COUNT-HANDOVER]` and `[DRAFT-COUNT-PREEXISTING]` in `OUTSTANDING.md`.

Not a finding (D56): a problem that lives only in data already stored, when the code is right going forward. Demo data
is cleared before the database step.

## Produce — write into `D:/raptor-work/438/design-v3/` (if a write is refused, say so and put 3–5 in your final message)

1. `design.md` — the reworked design: comparison for "new" with the same unit function as pending; the shared record
   and bookmark (what is versioned, per item identity, when a version is written, how "mark seen" moves the bookmark,
   growth and clearing); own edits; moved items (D4146, D4147, D4151); signatures; the OIL cause line; the fallback
   path if the database test fails (history with D4165's groups, including what a plan switch must record); what
   pending changes and how issued amendments keep their counts. Keep v2 sections that still hold by reference — do
   not copy them. Name every place the app draws either count.
2. `build-plan.md` — steps in order; speed measured first (D4162); nothing on the shared record before the test
   passes; which steps get a mid-build review and why (D4054, D4082); tests a builder writes first.
3. `answers.md` — one row per past answer touched: its rule today (quoted), what D4161–D4168 change, and a verdict:
   unchanged / restate (the whole rule as it would now stand, in plain words — Astra writes the final sentence,
   D4037) / archive (fully restated by a D416x) / keep as it stands until the database test (needed by the fallback).
4. `round11.md` — V1–V8 and R40–R46: the answer each now gets, citing the ruling; or OPEN, with why.
5. `open.md` — only what stays open for him: one decision each, when it happens in real life (who, doing what, how
   often), the choices in one line each, your recommendation, and which real-app picture would show it (the host
   takes the pictures). Plain words, no ruling numbers.
6. `oil-line-mockup-spec.md` — what the OIL cause line's mock-up must show, phone and desktop.

Every factual claim about today's app names the file and function you read; mark anything you did not check as
unchecked. Do not edit the repo, run the build, or change any rulings file.

## Final message (under 800 words)

The files written with their sizes; the open questions one line each with your recommendation; the past answers by
verdict (counts and numbers); anything you could not settle.
