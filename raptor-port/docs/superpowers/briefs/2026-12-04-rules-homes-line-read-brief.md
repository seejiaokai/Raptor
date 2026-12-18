# Brief — a blind read of ONE reworded line of the general rulings page (chat 259, 4 Dec 26)

**This branch's block in `HANDOFF.md`, the reports of an earlier read of this branch and the plan's account of them
(its §3a) have been taken out of your copy on purpose. Do not look for them.**

You are reading an exported copy of commit 7c354034b of the branch `claude/rules-homes-255`. **Read only: change no
file.** Another reader is reading the same change; you will not see their report, and they will not see yours.

## What changed

`CHANGE.diff`, at the root of the copy, is the whole change: one line of `.claude/rules/decisions/how-we-work.md`
(§Records) — a page every chat loads. The old line and the new line are both there. Nothing else changed.

The setting. Earlier commits of this branch — read in an earlier round, not yours to review — changed the document
check and the recording steps so that a choice of how ONE screen looks, for one piece of work, is written in that work's
backlog item (and plan), its full row's last cell opening `Look only: [ITEM-ID]`, with no line on a loaded page: the
head of `DECISIONS.md` ("A look-only design choice"), `.claude/rules/record-decisions.md`,
`.claude/rules/doc-structure.md`, `raptor-port/docs/how-we-work-when-needed.md` §The rules diet,
`raptor-port/scripts/docsize-rulings.mjs`. The line you are reading was written BEFORE that work, as a notice of a
change to come. The rewording is meant to make it state the rule as it stands once this branch is live. The lines
already on the rulings pages for work not yet built have NOT been moved: that is a later part of the same backlog item,
`[RULES-PAGES-TIGHTEN]`.

## The source of truth

The owner's rulings, in their full rows — open each whole, in the shell:
`grep -h '^| D3241 |' .claude/decisions-full/*.md` (then D3243, D1941; and D3244, D136, D137, D971, D1735 where you need
them). **The plan (`raptor-port/docs/superpowers/plans/2026-12-04-rules-homes-plan.md`, its §4) is the builder's claim:
test it against the rows, do not trust it.**

## Read for

1. Does the new line say what the rulings mean — nothing added that he did not rule, nothing he ruled left out or
   weakened?
2. Old against new, word by word. The change sets out to do three things only: drop the opening notice "To change,
   filed with [RULES-PAGES-TIGHTEN]:", add "its row marked `Look only`", and replace "until then each ruling keeps its
   page line" with "the lines already on the pages stay until [RULES-PAGES-TIGHTEN] moves them". Did any OTHER meaning
   move? Every "until", "still", every scope.
3. Is each of the three true of the files as they stand on this commit — check it in the files, do not take it from
   this brief:
   - the notice dropped: is the rule in force in the check and the recording steps here, so that the line may state it
     as standing?
   - "its row marked `Look only`": does it agree with what the head of `DECISIONS.md` and the check require? Can it be
     misread where it sits — as every searched row being marked, or the item, or the plan?
   - the new ending: is it true? And did the old ending protect anything the new one drops — a ruling recorded today
     that is NOT a look-only choice still gets its page line; is a chat that reads this page still told so, here or in
     another file that loads?
4. Does the new line contradict another line of the same page, another rule file, a working guide or a live ruling?
   Search before you say no. Other lines are not changed in this part — but if the new line and another now disagree,
   name both and give the words of the NEW line that would settle it.
5. Does it drop a safeguard, or add bulk a chat does not need? Could a fresh chat that reads this line with its page do
   the wrong thing because of it?
6. The cites `[D3241, D3243, D1941]`: right for the line as reworded? One missing, or one no longer earned?

A statement on a rulings page may be at most 600 characters (the check enforces it); any replacement you propose must
fit.

## What a finding is

A concrete failure: the exact words, what a chat would do wrong because of them, the cause, and the exact replacement
words. No style notes.

**Not a finding:** a problem that lives only in data already stored (D56); the wording of any OTHER line of a rulings
page taken on its own; the check's scripts and the recording steps themselves — except where the new line disagrees
with them; the size limits.

## The report

Open with one sentence saying what you read: an exported copy, and of which commit. Findings first, the most serious
first — for each: the quoted words, what is wrong, the failure it causes, the fix. Then "Checked and sound": what you
checked and found right, one line each. If nothing is wrong, say so plainly.
