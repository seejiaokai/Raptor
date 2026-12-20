# Astra — write the fixes from the two blind reads of D4230–D4233 (chat 465, fix round 1)

**Your model and effort:** GPT-6.3 Astra, reasoning effort high (rules — D4227). You write; you do not review (D4037).
**Read-only. Change no file.** Return the texts in your final message. No Node with an encoded or inline loader.
Worktree: `D:/raptor-work/chats/Raptor/vibrant-franklin-f667bf`, branch `claude/nice-cray-32d5b4`. Read the files as
they stand now.

The host checked each finding against the records and reproduced it. Write only what each fix needs, in the file's own
style. Change no other meaning.

## The fixes to write

**F1 — a rules-diet step stays its chat's own job (meaning gap).** D3603's full row
(`grep -h '^| D3603 |' .claude/decisions-full/how-we-work.md`) says: "during the trial of 8–15 Dec 26 a diet step is its
chat's own job (D3430)". So under the trial each diet step merged by itself once green and read clean, without waiting
for the chat's close. D4230 made the trial permanent but did not carry this over. The new shipping wording now reads as
if a diet-only chat merges all its steps once, at its close. Write:
- (a) the clause to add to D4230's bold first sentence in its full row. The sentence must stay at most 350 characters;
  if the clause does not fit, give a second, non-bold sentence for the row instead and say so;
- (b) the rewritten sentence for `.claude/rules/shipping.md`'s first "Nothing reaches `main`" bullet;
- (c) the same for `raptor-port/docs/shipping-steps.md`'s matching bullet;
- (d) the replacement for D3603's row clause "during the trial of 8–15 Dec 26 a diet step is its chat's own job (D3430)",
  stated as standing, citing D4230.
Note: D4232 (the one removal round of 18 Dec 26) still holds its own exception — each of its rule steps waits for his
"merge live". Do not change that.

**F2 — the updater ban is wider than its source.** The general page's §Order of work line (it begins "Under §Order of
work") now says "Never run a tool's own updater." The source rule in `raptor-port/docs/how-we-work-when-needed.md`
(D623, D625, the line beginning "Guides and the tools that run by themselves") covers only outside guides and
self-running tools. Write the replacement sentence.

**F4 — a reason he was not given.** The general page's D4233 line says "It removes nothing because a line may still
protect something." He was told only that it deletes nothing by itself. Write the line without the reason, or with the
reason marked as the agent's reading (choose; the page has about 38 bytes of room left, so shorter is better).

**F5 — the handoff trim's merge rule.** In `raptor-port/docs/how-we-work-when-needed.md` §The rules diet, the second
D4232 statement (it begins "Both 18 Dec lists only") puts "each step on his "merge live"" just before the handoff trim.
That can be misread as putting the trim on his word. D4232's row says the trim follows the ordinary notes rules (D4230).
Write the corrected statement, at most 600 characters.

## Already fixed by the host (no text needed)

- The two dropped trials' lines in the backlog's priority list are removed.
- The gates guide's 9 Sep story is restored beside the new pointer.

## Return

Label each text F1a, F1b, F1c, F1d, F2, F4 and F5. Give each one's character count where a limit applies. Then list
anything you think the host has wrong, with your reason.
