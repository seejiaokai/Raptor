# Astra - write fix round 2 from the fresh Opus read of fix round 1 (chat 469, continuing chat 465)

**Your model and effort:** GPT-6.3 Astra, reasoning effort high (rules - D4227). You write; you do not review (D4037).
**Read-only. Change no file.** Return the texts in your final message. No Node with an encoded or inline loader.
Worktree: `D:/raptor-work/chats/Raptor/objective-hopper-cf647f`, branch `claude/nice-cray-32d5b4`. Read the files as
they stand now.

A fresh, blind Opus read fix round 1 and found three things:
`raptor-port/docs/superpowers/briefs/2026-12-18-spent-rules-read-fix1-opus.md`. The host reproduced each one against
the files. Write only what each fix needs, in the file's own style and plain words. Change no other meaning. The
background is `raptor-port/docs/superpowers/briefs/2026-12-18-spent-rules-round-answers.md`, D4232's full row
(`grep -h '^| D4232 |' .claude/decisions-full/how-we-work.md`) and D4230's (`... '^| D4230 |' ...`).

## The fixes to write

**G1 - medium - the clean-up's rule steps must not read as merging by themselves.** D4232 sets D3603 aside for this
one round: each rule step of the 18 Dec clean-up waits for his "merge live". But the shipping rules now say "Merge
each rules-diet step that only rewrites or shortens his rulings as a separate notes job once green ...", and the only
every-chat text about the round is the general page's pointer, which says nothing about the merge. Keep the one-off
out of the shipping rules (the host's choice: a one-off must not load in every chat beyond its pointer). Write the
replacement for the general page's pointer line in `.claude/rules/decisions/how-we-work.md` §Records - it begins "For
the one removal round he approved on 18 Dec 26" - adding that, this round only, each of its rule steps waits for his
"merge live". Keep it as short as the meaning allows (the host raises the page's size limit under D3601 for it).

**G2 - low - "without waiting for the chat's close".** In `.claude/rules/shipping.md` (first "Nothing reaches `main`"
bullet) and `raptor-port/docs/shipping-steps.md` (its matching bullet), the sentence "Merge each rules-diet step that
only rewrites or shortens his rulings as a separate notes job once green and its blind reads find no meaning changed."
comes straight after the rule that notes alone merge only at a notes-only chat's close. Say plainly that such a step
does not wait for the chat's close (D3603's full row says so; D4230). Write:
- G2a: the rewritten sentence for `.claude/rules/shipping.md`;
- G2b: the rewritten sentence for `raptor-port/docs/shipping-steps.md`.
If the shorter wording fits both, they may be the same sentence.

**G3 - low - two unclear clauses** in `raptor-port/docs/how-we-work-when-needed.md` §The rules diet, the second D4232
line (it begins "Both 18 Dec lists only"):
- "Fresh Fable for Opus and fresh Astra (the agent's reading) read blind for meaning." can be read as a Fable reading
  on Opus's behalf; it means a fresh Fable sits in the fresh Opus reader's seat;
- "Skip lines they edit till merge." no longer says whose merge ends the wait; it means till the open chats' branches
  merge.
Write the whole corrected line. It stands at 601 characters now; keep it at most 600.

## Return

Label each text G1, G2a, G2b and G3. Give each one's character count. Then list anything you think the host has
wrong, with your reason.
