# Brief — chat 466: the handoff notes trim, [HANDOFF-TRIM] (his D4232, 18 Dec 26)

Written by chat 465 for the second chat he asked for. Thinking: high (records work where a lost leftover would hurt; D4227).

**The job:** trim `HANDOFF.md`'s `## Now` to what the next chat needs.
- For each `### ` section whose work is already live, READ the whole section first. "Live" means its branch is merged
  into `main` and its pull requests are merged: check each with `gh pr view <n> --json state` and
  `git branch -r --merged origin/main`.
- File every open leftover it holds in `OUTSTANDING.md`: anything marked owed, open, not filed, waiting or "next", or a
  question for him. Use an existing item's update, or a new item with a priority-list line. First check it is not
  already filed or done: search `OUTSTANDING.md`, `OUTSTANDING-ARCHIVE.md` and the git log.
- THEN move the section whole to the archive with `node raptor-port/scripts/backlog-archive.mjs --move` (exact anchors,
  byte for byte, leaving a one-line pointer). Read the script's head for its usage. Never delete, and never reword on
  the way.
- Leave every section of a chat still working untouched. The document check's notes list the merged branches' sections
  (`cd raptor-port && npm run -s docsize`).
- On 18 Dec 26, about 13 of 17 sections were for live work: about 90,000 of 104,000 characters. The largest, the
  Documents pictures (chats 234–237, 242), was about 46,000 characters.
- Before starting, read `.claude/skills/session-handoff/SKILL.md` (its rules on removing another chat's block, and the
  residue check) and `.claude/rules/doc-structure.md` §When it leaves.

**Shipping:** this is notes only. His D4230 made the notes rule permanent: a notes-only chat merges its notes once, at
its close, once its run is green. Follow the four merge steps in `raptor-port/docs/shipping-steps.md`: take the merge
lock, check the branch is level with `main`, run `gh pr merge <PR> --merge`, release the lock. It needs no "merge live";
tell him it merged. If chat 465's pull request 1001, which carries D4230, has not merged by then, the rule on `main` is
the same in effect.

**Parallel work:** chat 465, or its successor, runs the rules clean-up at the same time on branch
`claude/nice-cray-32d5b4`. It touches the rules pages and four items in `OUTSTANDING.md` near `[AL-LOOK-STALE-LINES]`,
and keeps its own `HANDOFF.md` block. Do not touch the rules pages. Tell that chat before editing near those items.
Whichever of you merges second brings `main` in and keeps both.

**Done looks like:**
- `## Now` holds only sections for work still in progress, and every leftover of a removed section is in the backlog.
- The document check is green.
- The pull request is merged as notes.
- He gets a short, plain report: how many sections and characters left, what leftovers were filed, and anything
  unclear that you left in place rather than guess.

If a section's status is unclear (the work half live, or a leftover you cannot place), leave that section and list it
in your report. Speak to him plainly (`.claude/rules/plain-language.md`).
