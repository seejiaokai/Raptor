Draft a rewrite of one rule: whether the walk of the running app or the read of the finished code comes first.

You are one of two drafters, a Fable and an Astra, each blind to the other. The owner of this project, who is not technical, asked for the two of you by name on 28 Dec 2026. Thinking level: high. Read only: change no file, start no helper.
Folder: D:/raptor-work/chats/Raptor/happy-lovelace-c863ce

## His words, that day
- "actually shouldnt reading the code first make sense before walking the app? im thinking only"
- After being told that the rule has the walk first, so that a walk finds what is missing on screen and the readers read code already corrected; that the last job of this kind had two walkers (86 and 61 minutes, one fault: a line naming the wrong person)
  and readers who then found more wrong names and people counted twice; and that reading first was recommended for this one job, whose faults are mostly in working out who did what, while a new screen would keep the walk first:
  "then in that case our bug check rule we set, can we ask fable and astra to rewrite it such that some scenarios the change in order makes more sense like code read, fix then walk etc"

- Then: "or it could even be for all scenarios. see what they suggest"
  So weigh three answers and recommend one: the read first for every job, the order by kind of change, or the rule as it stands.

## The rule today
D11: "The walk comes before the final read." It stands in `raptor-port/docs/bug-check-order.md` section 5 ("Order of steps in FULL" and the paragraph under it) and in its sections 4a and "With the Claudex loop";
`raptor-port/docs/bug-check-checklist.md` (steps 13 to 19; step 17 "The reads, after the walk"); `.claude/rules/bug-check.md` (step 4 of "Then, before you execute anything"); `.claude/rules/decisions/how-we-work.md` (the line citing D11).

## What to find out first
- Why each order was chosen: D5, D7, D11, D607, D1086, D4341, D4342, D4643 in full (`grep -h '^| D11 |' .claude/decisions-full/*.md DECISIONS-ARCHIVE.md`), and sections 1, 2, 3, 5 and 7.0 of the bug-check order.
- What the record shows: `raptor-port/docs/walk-ledger.md` holds a row for every walk, with the kind of change, what the walk found, and what the readers or tests found instead. It is long: search it, count by kind of change, and say what you counted. Do not guess.
- What a wrong order costs: a fix after a walk means walking those parts again; a fix after a read means reading that fix again.

## The rewrite must
1. Say when the read comes first, when the walk comes first, and whether there is a third order worth having (both at once on one frozen version, or a short look before the read). A chat must be able to decide in under a minute from questions it has already answered
   (the eight questions of section 5, the kinds of change A to H and R in the walk ledger), with a plain default for a job that is mixed or in doubt.
2. Drop no check: the same readers, walkers, tests and plan check as today, whichever order. The final version is read and walked where a fix touched it.
3. Say what a reader who comes first is given in place of the walked roll-call, how GitHub's run fits, and what happens when the second step finds a fault.
4. Be short: he wants fewer words in his rules. Prefer a small table or three lines to a page. Leave his other rulings as they are, and name any that yours would change.
5. Not invent numbers. Where the record is thin, say so.

## Hand back, whole, in your final message
- **For him, at most 150 words, no technical terms:** what changes, with one everyday example of each order.
- **The exact new text,** place by place: the file, the words to be replaced, and the words to put there.
- **The evidence:** what you counted in the walk ledger, by kind of change, and what it does not show.
- **Four worked cases:** a new screen; a money or earned-leave rule; who may do what; and a job like this one (who changed what, and what counts as pending). For each, the order your rule gives, and why.
- **The strongest argument against your own rewrite,** and what would show it to be wrong after ten jobs.
