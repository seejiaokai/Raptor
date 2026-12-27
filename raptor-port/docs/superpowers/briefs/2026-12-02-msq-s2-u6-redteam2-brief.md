# U6's build plan — the red team's second, narrow read (2 Dec 26, chat 232's night)

You are one of two readers, each blind to the other (Astra; a fresh, blind Opus). Nothing has been built. Read, change no
file, and return one report. This is round 2 of at most three: read only what revision 2 wrote new.

## What to read

1. The plan, revision 2: `raptor-port/docs/superpowers/briefs/2026-12-02-msq-s2-u6-brief.md` — its "Red team, round 1"
   table at the head says what changed and why. The change since round 1: `READ-ROUND2.patch` at the copy's root
   (`git diff e1b000dfe..466ca4867` of the brief and its pictures folder's `REPORT.md`).
2. Round 1's two reports, for context only: `…/briefs/2026-12-02-msq-s2-u6-redteam-{astra,opus}.md`.
3. The pictures and their notes: `raptor-port/docs/mock/2026-12-02-msq-s2-u6-questions/` (`REPORT.md`, "Version 2").
4. As needed: the rulings it cites (`grep -h '^| D687 |' .claude/decisions-full/*.md`), the code it names.

## The four places to read hard

1. **The lit-jump rule (R7):** the order of its three deciders (a hidden jump never lit; the newest press or landing,
   held until his own hand scrolls; the place on the page), the hold and what ends it, and the line that slides near
   the page's end (question B's recommended rule, built meanwhile). Is it exact enough that two builders would build
   the same thing? Find a sequence of presses, landings, searches, folds and scrolls where it gives no answer or two.
2. **The phone's pinned part (decision 6):** the top row restructured so the find row and the jumps stick across the
   page (`display: contents` at a phone's width). What does it break — tests, drawing-check measures that read the top
   row's box, the keyboard lift, the Filter panel, focus order, the "Not saved" band?
3. **Card C (new):** the list under "Users" while another Admin page is open. Is the recommendation (the list stays,
   so nothing moves under the pointer; a jump from another page opens Users at that group) sound? Does it hide a case
   (a change not saved on the other page, the guard, the member view, a squadron pick, the bell)? Is the card true to
   what happens in real life, with how often, and in plain words?
4. **Card B's interim:** building the recommended rule meanwhile instead of the plain one, against the approved drawing
   s2-34 (149's page) and his rulings on approved drawings (D1424, D1478). Sound?

Also say, in one line each, whether any round-1 finding was taken in a way that makes things worse.

## Not findings (say nothing of these)

D2955 (a road needing code typed into the browser's developer tools); D56 (a harm only in data already stored); D785
(a scheduler who is not an admin); wording style alone, with no consequence; anything round 1 already raised and
revision 2 fixed as asked.

## Your report

Your final reply (Astra: the file your command names). For each finding: what is wrong or missing, where (section),
a concrete case (who does what, what the screen shows), and the exact change, step by step. Most serious first. End
with one line: "Plan ready to build after these changes: yes/no".
