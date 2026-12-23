# Vendored: rebelytics/one-skill-to-rule-them-all — task-observer

The `task-observer/` skill directory beside this file comes from
[rebelytics/one-skill-to-rule-them-all](https://github.com/rebelytics/one-skill-to-rule-them-all)
(commit `281f134`, 17 Jul 26), **CC BY 4.0** — created by **Eoghan Henn /
[rebelytics.com](https://rebelytics.com)**. Attribution is required; the licence
rides with it at `task-observer/LICENSE.txt` and the skill body carries the
credit inline. The skill's real `name:` is **task-observer**; "One Skill to Rule
Them All" is its marketing name and a trigger phrase.

## What landed (the bundle only)

Per the skill's own bundle manifest — `SKILL.md` plus its three reference files:

- `.claude/skills/task-observer/SKILL.md`
- `.claude/skills/task-observer/references/{weekly-review,skill-authoring,environments}.md`
- `.claude/skills/task-observer/LICENSE.txt`

The repo's two ~1.5 MB marketing PNGs, `README.md` and `USER-GUIDE.md` were
**not** vendored — they are docs, not part of the runnable skill. Read them
upstream if needed.

## Why vendored rather than installed

Same reason as `impeccable` and `find-skills` (see their `*-VENDORED.md`): a
per-machine install never reaches a fresh Claude Code web/phone container, and
repo-level skills ship with the clone. The owner wanted it usable on this
project from anywhere, phone included.

## Activation IS wired (owner chose full activation, 15 Aug 26)

The skill is a meta-observer meant to run at the **start of every task session**
and watch the work for reusable-skill opportunities. Its own
`references/environments.md` says description-matching alone "is not
enforceable," so it asks to be paired with a config instruction and/or a
session-start hook. Both were added:

1. **SessionStart hook** — `.claude/hooks/task-observer-session-start.sh`, wired
   into `.claude/settings.json` under `hooks.SessionStart` (matcher
   `startup|clear|compact`, so it re-fires on compaction/resume). It injects a
   short activation instruction, not the whole SKILL.md — since 7 Nov 26 the skill's
   short form, `task-observer/SHORT-FORM.md` (§Local changes). This merged ALONGSIDE
   impeccable's existing `PostToolUse`/`Stop` hooks — that file now carries all
   three events; a future edit must preserve all of them.
2. **CLAUDE.md instruction** — a "Task-observer activation" paragraph in
   `raptor-port/CLAUDE.md` §How to work here (the structural half that survives
   compaction).

**To opt out:** delete the `SessionStart` block from `.claude/settings.json`
(leave `PostToolUse`/`Stop`) and remove the CLAUDE.md paragraph. The skill then
still works on description-match, just not automatically every session.

## Reviews in this repo (23 Sep 26)

How this repo runs the skill's review procedure (`references/weekly-review.md`),
where that procedure's defaults do not fit a git repo with vendored skills:

- **ONE log, in the repo:** `.claude/skill-observations/log.md`, committed. This
  pins the skill's "unless the user's configuration pins it elsewhere": never
  create a second log under `~/.claude/projects/<id>/…/skill-observations/`,
  even though that is the skill's default stable path — the repo is the only
  store every device and web session shares. (A second log did appear there on
  15 Sep 26 and no review ever saw it.)
- **Where lessons land:** in the skills — a few lines in the section they belong
  to, or a reference file inside the skill for longer material. **Not** in
  `raptor-port/CLAUDE.md` or `.claude/rules/`: those load every session and are
  held by the document check's size tripwires (D14, D141). A lesson already stated there is closed as
  "already reflected", not copied into a skill.
- **Vendored skills are forked on purpose.** Every local change is listed in that
  skill's `*-VENDORED.md` register, so an upstream refresh re-applies it instead
  of silently erasing it.
- **Staging:** drafts go to `.claude/skill-updates/<date>/`, never over the live
  skills, until the owner approves. Installing = copying the approved drafts over
  the live files on the review branch; going live = his "merge live" (D60).
  A rehearsal of the document check with the drafts in place restores ONLY the
  live paths it copied over, by name — never the whole tree, which also returns
  the committed drafts to their last commit (13 Oct 26: about twenty-five of the
  reader's fixes lost that way and re-applied). The install script's list of
  live paths is the rehearsal's list.
- **Who reads the drafts (owner, D70):** Fable AND Astra, one round each, before
  he approves — never the model that wrote them. *(D590, 5 Oct 26: the two readers
  are now Astra and Sol 6.1 — Fable's round went to Sol.)* *(D810, 13 Oct 26 —
  "u can use opus to do the review solely": for the 13 Oct 26 review ONLY, with the
  ChatGPT readers out, the drafts are read by ONE fresh, blind Opus reader — an Opus
  that did not write them and sees none of the writing chat's reasoning — not by
  Fable; the two reads it goes without are on `OUTSTANDING.md` `[NO-ASTRA-LIST]`.)* *(D1414, 27 Oct 26 — the same for
  the review of 27 Oct 26 ONLY: one fresh, blind Opus reader, then the drafts put to him grouped by guide, in rounds of
  at most four.)* *(D1761, 8 Nov 26 — "call in Astra": every guide change, a skill's included, is read by Astra, beside a
  fresh, blind Opus reader, each blind to the other; Sol 6.1 only on his call.)* *(D4170, 16 Dec 26 — for the review
  begun that day ONLY: Astra does the whole review's work — sorts every open note, drafts the guide changes in the
  holding folder, the backlog additions and the note statuses, and writes the questions; the Claude chat hosts, checks
  and commits; the readers stay two who did not write the drafts: a fresh Astra session and a fresh, blind Opus reader.)* *(D4173, 16 Dec 26 — lessons from past reviews stay in one place each; every working guide points a chat to just the lessons for the step at hand, nothing extra loading at the start of every chat.)*
- **Clean up when the review ends (owner, D69):** after installing, delete the
  holding folder (git keeps the drafts), move the resolved entries to
  `archive/` the same day, and delete the review's handoff note once merged.
- **Parallel branches are parallel log writers.** When two branches' logs meet at
  a merge, keep the reviewed side and re-append the other side's new entries at
  the end with fresh numbers.

## Local changes to the vendored skill

- **23 Sep 26 review:** `SKILL.md` Numbering discipline gained item 4
  (parallel branches are parallel log writers) and Acting on Observations
  gained "Close it where you apply it"; `references/weekly-review.md` Step 3
  now also searches the project's own docs and settles where lessons land.
  The session-start hook's message pins the ONE log location (above). An
  upstream refresh overwrites these files: re-apply them
  (`git log -p -- .claude/skills/task-observer`).
- **24 Sep 26 review (owner-approved, D146):** `SKILL.md` Numbering discipline item 4 gained the
  cross-branch check's silent failure (Git Bash rewrites `rev:path` unless
  `MSYS_NO_PATHCONV=1`) and "run it on the current branch first".
- **13 Oct 26 review (owner-approved, D811; read by one fresh Opus reader, D810):** `SKILL.md` Acting on
  Observations gained "A trap that recurs after it was logged is not logged again as a note". The
  same review settled two more places lessons land: `raptor-port/docs/walk-scripts.md` (walk
  scripts, walkers' briefs, break tests) and, inside the `brainstorming` skill,
  `mockups-on-the-real-app.md`; and it filed the lessons that are really a tool to build as
  backlog items instead of guide lines.

- **27 Oct 26 review (his approval to come; read by one fresh Opus reader, D1414):** `SKILL.md` Session Start step 3
  gained a size trigger beside the age one, and Numbering discipline item 4 a one-command search of every branch;
  `references/weekly-review.md` Step 1's reconciliation guard now covers the output table, Step 8 the reader's brief,
  and Delivering the rehearsal that restores only the live paths. This review's notes also landed in two places settled
  before: the project's method documents (`raptor-port/docs/bug-check-order.md`, `walk-scripts.md`,
  `gates-and-deploy.md`, `design-practices.md`) and the vendoring notes' own caveats.

- **7 Nov 26 — the rules diet's step 2 (his D969, point F; its wording approved, D1740; read blind by Astra and a
  fresh Opus reader, D1739):** a new file, `task-observer/SHORT-FORM.md` — this guide's short form for this project —
  and the start hook (`.claude/hooks/task-observer-session-start.sh`) now prints it in place of the instruction to
  invoke the whole skill, falling back to that instruction if the file cannot be read; the full skill is invoked only
  for a review, a skill's creation or edit, its setup, or a case the short form misses. One behaviour changes with it:
  resolved notes are archived at each review's clean-up (§Reviews in this repo), not on every write as `SKILL.md`'s
  "Archival on Write" says. An upstream refresh leaves `SHORT-FORM.md` in place but may change what it summarises:
  read it again against the new `SKILL.md`.

- **10 Nov 26 review (his approval to come; the drafts read by Astra and a fresh, blind Opus reader, each blind to
  the other, D1761, D1770):** `references/weekly-review.md` Delivering gained "a draft is a diff against a moment" —
  the install refuses a live file changed since the drafts' base, and a file a script keeps rewriting is staged as its
  addition only; `references/environments.md` §Recommended activation setup gained the edges of a hook that prints a
  longer text read from a file (a host's size cap, a control character, the fallback and the four test cases). The
  short form, `SHORT-FORM.md`, is unchanged.

- **16 Dec 26 review (all Astra's work, D4170; read by a fresh Astra session and a fresh, blind Opus reader; approved
  D4174):** `references/weekly-review.md` steps 1 and 3 and Delivery cover malformed
  headings, separate file ownership, late notes, a route to each lesson and staging by exact path. Here
  use the project guides to reach local lessons at the task step (Superpowers register, change 10).
  Keep D73's two notes open during cleanup.
- **23 Dec 26, the instruction audit** (his "Yes to all", D4391, narrowing D1740): the "no observations" line after every
  third step is gone from `SHORT-FORM.md` ("When to write") and `SKILL.md`. A note is written when there is one, and
  pending notes still at each major deliverable or finished batch.

## Known caveats (not bugs)

- **The skill's default log location does not persist on web/phone** — an
  ephemeral container has no stable folder. That is why this repo commits the
  log (§Reviews in this repo above); nothing else is needed.
- **Overlap with this repo's own handoff machinery.** `HANDOFF.md` (the one
  handoff since 24 Sep 26) and the `session-handoff` skill already cover durable
  cross-session state. task-observer's handoff-doc mode is adjacent but aimed at
  *skill* improvement, not project state — keep them distinct.

## Updating

No auto-update. Re-copy the bundle:

```sh
git clone --depth 1 https://github.com/rebelytics/one-skill-to-rule-them-all.git /tmp/oskrta
cp /tmp/oskrta/SKILL.md .claude/skills/task-observer/SKILL.md
cp /tmp/oskrta/references/*.md .claude/skills/task-observer/references/
cp /tmp/oskrta/LICENSE.txt .claude/skills/task-observer/LICENSE.txt
```
