# Blind read — his D4230–D4233 as recorded by chat 465 (18 Dec 26)

**Your job:** read the rule changes on branch `claude/nice-cray-32d5b4` against `main` (`git diff origin/main..HEAD`,
commit 6a703bfb42) for **changed meaning**. This is a working-guide change (the shipping rules, the shipping steps, the
handoff guide) plus four new rulings that replace or narrow older ones. You are one of two readers. Each of you reads
blind: do not look for or use another reader's report.

**Read-only. Change no file.** Report in your final message. No Node with an encoded or inline loader.

**Do not repeat:** a problem that lives only in data already stored is not a finding (D56). Wording taste is not a
finding. A claim is a finding only with the exact words, what meaning changed or was lost, and the fix.

## What he decided (his words are in the round record)

`raptor-port/docs/superpowers/briefs/2026-12-18-spent-rules-round-answers.md` holds his exact answers and what was put
to him. The four new full rows sit at the top of `.claude/decisions-full/how-we-work.md` (D4230–D4233). D3430 and D2043
were moved to `DECISIONS-ARCHIVE.md` as replaced.

## Check these, each one

1. **The replaced pairs (D3244: nothing the old one still required may be lost).**
   - D3430 (archive) against D4230 and the rewritten shipping lines. D3430's end-of-week report is treated as spent.
     Is anything else D3430 required now lost?
   - D2043 (archive) against D4231. Its trial is dropped; its ban on installing or adopting the tool must survive.
   - D885 (narrowed, still live) against D4231 and the general page's rewritten `/reload-skills` line.
   - D1407 (narrowed by D4230): is the notes-only exception still whole apart from the timing D4230 sets?
2. **The rewritten shipping rules** (`.claude/rules/shipping.md`, first section and the docs-only bullet near the end).
   Compare each sentence with the old text in `main` (`git show origin/main:.claude/rules/shipping.md`). Check:
   - Does any requirement disappear: checking the file list, the four merge steps, telling him what a rules-diet step
     rewrote or shortened, an unattended run waiting till morning, "auto merge live", working guides needing "merge live"?
   - Is any permission widened or narrowed beyond D4230?
3. **The shipping steps** (`raptor-port/docs/shipping-steps.md`, the first "Nothing reaches `main`" bullet and the
   docs-only exemption) and **the handoff guide** (`.claude/skills/session-handoff/SKILL.md`, the commit-and-push
   paragraph and the release bullet): the same check. Did the handoff guide lose its rule that `npm run rulecheck`
   and the document-reading unit tests run before merging notes alone, or the merge lock?
4. **The general page** (`.claude/rules/decisions/how-we-work.md`):
   - the rewritten §Order of work line (agent-browser, the outside-skill rules, Impeccable, the updater);
   - the rewritten `/reload-skills` line;
   - the two new §Records lines (the D4232 pointer and D4233).
   Does any of them drop a requirement the old line had?
5. **The when-needed guide** (`raptor-port/docs/how-we-work-when-needed.md`): the agent-browser line and the two D4232
   statements under §The rules diet. Do they match what he was told? D4232 deliberately leaves D3603 unmarked. Its
   one-round exception (each rule step waits for his "merge live") is stated only here, not on the five lines that cite
   D3603: see the commit "D3603 left unmarked". Say whether that hides anything a chat outside the clean-up would need.
6. **The gates guide** (`raptor-port/docs/gates-and-deploy.md`, two passages): pointers only. Did any warning go with
   the old text, for example the 9 Sep story of a fix merged without him?

## Report

Start with your model, effort, and the commit you read. Then list your findings, most serious first. For each give:
the file, the exact words, what is lost or changed, and the fix. End with "No other findings" if that is true.
