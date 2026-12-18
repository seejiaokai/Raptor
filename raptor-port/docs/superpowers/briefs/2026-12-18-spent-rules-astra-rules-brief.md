# Astra — write the rule lines for his four rulings of 18 Dec 26 (chat 465, D4230–D4233)

**Your model and effort:** GPT-6.3 Astra, reasoning effort high (rules are never written below high — D4227).
**You write; you do not review.** Under his D4037 Astra writes every new or restated line that states one of his
rulings or a rule of how we work. Opus (the host) writes his words, the background and where each ruling lives, and
does the recording steps. Fresh readers check your lines afterwards.

**Read-only. Change no file.** Return everything in your final message. No Node with an encoded or inline loader.
You are in the chat's own worktree (branch `claude/nice-cray-32d5b4`, level with `main` plus four commits of notes).

## Read first

- `DECISIONS.md`, from the top to the end of "The steps for a converted area": how a ruling is recorded, the
  350-character limit on a full row's first bold sentence, and the 600-character limit on a page statement. Ordinary
  letters, no "|" in a rule sentence.
- `.claude/rules/record-decisions.md` §The rule and §When a ruling overwrites another (D3244: a new ruling that
  changes an old one states the whole rule as it now stands).
- The round's record, his exact words included: `raptor-port/docs/superpowers/briefs/2026-12-18-spent-rules-round-answers.md`.
- The two searches it acted on: Astra's `raptor-port/docs/superpowers/briefs/2026-12-18-spent-rules-astra.md`. The
  host's own search is summarised in the round record's "The round" section.
- The full rows you are restating or narrowing (shell: `grep -h '^| D3430 |' .claude/decisions-full/*.md`):
  D3430, D2043, D885, D886, D3441, D1407, D4072, D3603, D486, D1738, D1739, D4052.

## The four rulings — what he decided

**D4230 — the notes rule, kept for good (his answer "1", 18 Dec 26).** It replaces D3430, the one-week trial of 8–15
Dec 26, whose end-of-week report and keep-or-drop question never happened. State the whole rule as it now stands,
with nothing D3430 still requires left out: a chat's notes-only changes do not merge into `main` on their own; they
ride with its job's next merge, on his "merge live"; a chat whose whole work is notes merges them once, at its close
(that was the agent's reading under D3430 — say whether it now stands as his rule, since he kept the trial as
described to him, including that point); notes he asks to go live at once still do. Everything else of the notes-only
exception stands as it was (D1407, D4072, D3603, D1980). An unattended run's notes still wait for the morning unless he
gave "auto merge live" (D1093). Check what D3430 says about the agent's end-of-week report; that part is spent.

**D4231 — the two long-waiting trials dropped (his "2 drop both", 18 Dec 26).**
(a) The one-night trial of the overloaded-retry setting on an `/overnight` run (from D885, filed as
[OVERNIGHT-RETRY-TRIAL], waiting since 15 Oct 26) is dropped. D885's other adopted item, the compaction hand-back line
telling the agent to ask him to type `/reload-skills`, stays live; so D885 is narrowed, not replaced.
(b) The later trial of Vercel's agent-browser (D2043, filed as [AGENT-BROWSER-TRIAL], waiting since 14 Nov 26) is
dropped. What D2043 keeps: nothing about that tool is installed or adopted without his word. Restate D2043's live part
in full, so it can leave for the archive (D3244), or say why it must stay live and be narrowed instead.

**D4232 — the clean-up of the loaded rule lines whose moment has passed (his "3 clean it with astra and fable", then
"all as recommended", 18 Dec 26).** This is a one-off for this job. It is his word for a new removal round, which D3441
requires. What he chose:
- Scope: the lines both searches found. That means spent one-off permissions, expired trials, "until X" / "not built" /
  "waiting for his approval" lines where X happened, finished jobs' history inside live rules, and citations of rulings
  already archived as spent. Lines that describe the app wrongly come first.
- Who: Astra writes each restated line. A fresh, blind Fable checks each for changed meaning, in the seat the fresh
  Opus holds today (his choice "A"). Opus hosts, checks every line against the records and does the recording. Say
  whether the fresh Astra read that D4052 keeps for an Astra-written rule still applies. The host's reading is that it
  does, since he was told only that Fable takes the Opus seat. Mark it as the agent's reading.
- How: skip any line an open branch is changing now; clean it after that branch merges. Tell each open chat first. Go in
  steps: the general page, the shipping rules and the project guide; then the area pages. Each step goes live on his
  "merge live", because it touches rule files. Nothing is deleted: each spent ruling is archived by the usual method.
- Alongside it, as parts of the same job: (i) the handoff notes are trimmed in a second chat running at the same time.
  The sections whose work is already live are moved whole to the archive once their leftovers are filed in the backlog,
  and every section of a chat still working stays. (ii) The area pages' file lists are fixed so a file loads the page of
  the area it belongs to. The case found is the Tracker's scroll-bar browser test, listed under the scheduler page. Every
  other listing is checked the same way, and the document check's expectation is adjusted to match.
- Meanwhile his other chats keep running.
Write the full row's bold first sentence (at most 350 characters) and one statement for
`raptor-port/docs/how-we-work-when-needed.md` §The rules diet (at most 600 characters), where a general ruling of the
rules diet is stated in full (DECISIONS.md, converted-area step 2).

**D4233 — the automatic check for stale lines (his "4" in "all as recommended", 18 Dec 26).** It is lasting. At the end
of each turn, the document check lists loaded rule lines, tied to a finished job, that still say "trial", "until", "not
built" or "one-off". It also lists `HANDOFF.md` `## Now` sections whose work is already live. It removes nothing by
itself, because an old line can still hold a protection he wants. It blocks only the chat whose own job just finished;
any other leftover is shown as a warning. It starts after the clean-up, from a clean slate. It is not built yet; the
host files the build.

## What to return — in your final message, plain text, each item labelled

1. For each of D4230–D4233: the full row's **bold first sentence** (≤350 characters, states the rule on its own, its
   "don't", its exception and its scope ahead of any example).
2. The general rulings page `.claude/rules/decisions/how-we-work.md` (a converted page):
   - the rewritten line 147 (§Order of work: drop D2043's trial, keep the no-install rule; cite D4231);
   - the rewritten line 173 (§Long runs: drop the retry trial, keep `/reload-skills`; cite D885, D886, D4231);
   - the place and text that cite D4232 (a pointer to §The rules diet) and D4233 (its own short line, in §Records or
     where it fits). Keep each statement to 600 characters.
3. `raptor-port/docs/how-we-work-when-needed.md`: the replacement for line 124 (the agent-browser trial — now only
   the no-install rule, or removed if the page line carries it), and the statement of D4232 for §The rules diet.
4. `.claude/rules/shipping.md`: the rewritten lines 16–20 (the notes exception with the trial made permanent, citing
   D4230 in place of D3430) and line 112 ("till 15 Dec 26 …"). Also every other citation of D3430 in that file
   (lines 13, 17, 25, 51, 111, 114): give each line's new citation list.
5. `raptor-port/docs/shipping-steps.md` lines 20–23: the rewritten passage.
6. Any other file in the repo that states or cites D3430, D2043's trial or the retry trial (search with `rg`): the line
   and your replacement.
7. A short list of anything you think the host has wrong in this brief, with your reason.

Keep each line in the file's own style. Use plain words and short sentences, no capitals for emphasis, and change no
rule beyond what he decided.
