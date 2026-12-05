# U6's build plan — the red team's brief (2 Dec 26, chat 232's night)

You are one of two readers of a PLAN, each blind to the other (Astra; a fresh, blind Opus — how-we-work §Models and
readers: "an important plan, as its red team"). Nothing has been built. Read, change no file, and return one report.

## What to read

1. The plan: `raptor-port/docs/superpowers/briefs/2026-12-02-msq-s2-u6-brief.md` (revision 1, written by a fresh Fable),
   and its pictures and report in `raptor-port/docs/mock/2026-12-02-msq-s2-u6-questions/` (`REPORT.md`, the `.txt`
   beside each picture says what it shows).
2. What it builds from: Build 1's plan `raptor-port/docs/superpowers/plans/2026-11-25-msq-pick-guard-build1.md` §19.12
   and §21.2; his rulings D2651, D2652 and D2730 (question 2) — open each full row:
   `grep -h '^| D2651 |' .claude/decisions-full/*.md` (likewise D2652, D2730), and every ruling the plan cites.
3. The rulings pages it touches: `.claude/rules/decisions/people-accounts.md`, `.claude/rules/decisions/design.md`
   (the screen-design rulings — "nothing pinned leaks", the one gear, a page's controls one row, arrows that keep their
   place), `.claude/rules/decisions/how-we-work.md`; the design guide `raptor-port/docs/design-practices.md` where the
   plan leans on it.
4. The code as it stands (U5 built and checked): `raptor-port/src/ui/UsersPanel.tsx`, `ui/usersfilter-model.ts`,
   `ui/AdminPage.tsx`, `ui/postout.css`, `ui/scheduler/15-admin-help.css`, and the tests and walk kits that read
   `button.adm-cat`.

## What to look for — what is MISSING or WRONG in the plan, not whether its prose is nice

- **Against his rulings:** a step that contradicts a ruling or an approved drawing (D1424, D1478: a departure only on
  purpose, named, with its picture); a ruling it should honour and does not name; a "reading of the host" that is in
  fact a product choice he should make (the plan marks five; say for each whether it is fairly the builder's to make).
- **The two questions (A, B):** is each truly open, or already settled by a ruling (search the full rows,
  `DECISIONS-ARCHIVE.md`, `OUTSTANDING.md` — never the code)? Is the recommendation right, and is the interim safe to
  build meanwhile? Does each card say when it happens in real life, with one worked example (D2439)?
- **The eight orchestrator decisions** (technical): sound? A cheaper or safer shape? A portal from the Users page into
  Admin's column (decision 2); the Users entry turned from a button into a card (decision 3) — what breaks?
- **Feasibility and risk:** the phone's pinned rows and "nothing pinned leaks" at every zoom on WebKit; Admin's column
  that stays put at his PC's 125%; work on every scroll frame; the lit jump; anything the jumps can show that its own
  heading does not show that viewer (who may see what is the app's own roles — D2956).
- **The check:** is tier WALK right (the bug-check order §5's eight questions)? Are the readers and the walk's cases
  enough — what case is missing?
- **Size:** is about 18 hours of building plus 7 of checking honest; a pass that should be split or merged.

## Not findings (say nothing of these)

- **D2955:** a road needing code typed into the browser's developer tools. **D56:** a harm only in data already stored.
  **D785:** a scheduler who is not an admin. Wording style alone, with no consequence.

## Your report

Return it as your final reply (Astra: written to the file your command names). For each finding: **what is wrong or
missing**, **where in the plan** (its section), **what would go wrong if built as written** (a concrete case: who
does what, what the screen shows), and **the exact change to the plan** — step by step, so the planner can apply it
without guessing. Rank them most serious first. End with one line: "Plan ready to build after these changes: yes/no".
If you find nothing in an area, say so in one line.
