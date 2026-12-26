# [ASK-GATE] A second helper clears each page (his D4596), and the lean helper start: what the next chat builds and tests (chat 602, 26 Dec 26)

His words: "2 but how much more usage does it cost if we implement this? We also talked about where we can save cost correct? like the main chat will be the one to read the rules and send the instructions to the sub agents where its applicable for the job and the mock up etc." Then, told the cost and three choices ("merge live the Astra rule", "build it", "test it"): **"build it then test it before merging"**. So both parts below are built and tested, and nothing merges before he has seen the result and typed "merge live".

## 1. Why
Astra, asked by him whether the list fixes the lapses (`../briefs/2026-12-26-astra-does-it-fix-lapses.md`): only partly. It marked every ruling "follows" in one line and three real pages went through: the checker sees that a list is there, not that it is true, and the chat that missed a ruling certifies itself. The fresh reviewer who should catch it (D4337, D4594) is only written down.

## 2. The clearance: the rule, and what is still to be designed
**The rule (D4596):** a page goes to him only once a second helper, not the chat that made it, has cleared that exact version: page, pictures and list. An objection not answered holds it back. A change is cleared again.

What the guard has to work with (`.claude/hooks/ask-gate.mjs`, `raptor-port/scripts/ask-gate-lib.mjs`, `-store.mjs`):
- It already reads every helper's report as it is handed back (`report()`, the `SubagentHandback` door, with the helper's id) and stores its finds. A main chat cannot make that call. So a line of one fixed shape in the reviewer's report can carry the clearance; the agent's suggestion: `CLEARS <mark>` or `HOLDS <mark>: <why>`.
- `ask-gate.mjs hold <name>=<path>…` can be run by the reviewer and prints the version. **Today's version leaves the list out** (`bodyMark`, `versionOf`), so a mark changed after the clearance would pass: the clearance needs a mark of page and list together.
- `page()` refuses until the list is whole: the clearance is asked for after that, and the refusal says what to order.

To settle in the design, each with its cost:
1. The helper that drew the page must not clear it, nor, unless settled otherwise, a reviewer who adjusted it (D4337 has its reviewer adjust what it finds). The guard sees ids; it does not know who drew.
2. Which pages: all that need a list (every page), or only those that ask him something or show a picture. Estimate: about 0.5% of a week for the updates (told him: about 1% for it all).
3. A page of a side session or an earlier chat, cleared there.
4. When no helper can be started, or its report never comes: what the chat does, and that it is no lock.

**Do not guess from words.** Two redesigns failed on that (the list's design, §8): every choice taken away held, every pattern did not. A fault inside the guard lets the call through. Typed questions, boxes and cards stay as they are.

**What the main chat hands the reviewer** (his idea, and the saving): the page, its pictures, its list and the whole rows of the rulings on it (`ask-gate.mjs row D<n>` prints one; `hold` prints only each rule's start). The reviewer still searches for rulings the checker did not show: that is the part the main chat could not have given it.

## 3. The tests he asked for, before any merge
1. Failing tests first, then the guard's own suites (`node --test .claude/hooks/ask-gate.test.mjs`, 176 with the list's; `raptor-port/scripts/ask-gate.test.mjs`, 86), one file at a time.
2. **The one that decides:** chat 600's real page of 26 Dec with every ruling marked "follows" (`raptor-port/scripts/ask-gate-fixtures/n-new-page.html`, its pictures out; the page as sent is `D:/raptor-work/602/real-page.html`). Neither file carries a list: add one. D3964 has since been parked by D4585 (chat 600's number), so a reviewer reading it today may rightly pass the page: give each reviewer D3964's row as it stood that afternoon, without that mark. Give the page to three fresh reviewers, each by the order the guard asks for. Does each hold it back, and name D3964? If they do not, the clearance does not cure his complaint: tell him so, whatever the unit tests say.
3. Real pages and orders replayed (`D:/raptor-work/602/replay.mjs`, `churn.mjs`): how many sendings each takes, no error, time.
4. The cost measured on those reviews against the estimate told him: about 1% of a week in all (`D:/raptor-work/602/cost.mjs`: page reviews were 1.4% of seven days' use, 73 of them).
5. The code is a guard before every chat's pages: high risk. Two readers in Astra's seats and one Opus with the security read; Astra itself only on his yes (D4595).

## 4. The saving: a helper that starts without all the rules ([HELPERS-LEAN-START])
Measured on 1,386 helpers of seven days (`D:/raptor-work/602/load.mjs`): helpers are 75% of all use; each starts at about 98,000 tokens, about 36,000 of them the general rule files; carrying those costs, very roughly, 8% of a week. An estimate: it takes each helper to write them once.

**Tell apart what he agreed:** on 25 Dec he said the check belongs in the main chat only (D4573). No ruling was found that the main chat reads the rules for its helpers; his message above is that wish.

**The trial, small:** first find out whether the app can start a helper without the project's rule files (a helper type of its own under `.claude/agents/`, or a setting: ask the documentation, then try it and read the first call's size). If it can, three small jobs done twice, once each way: a page review, a drawing, a records fix. The main chat puts the rulings that apply into the lean one's order. Compare cost and what each missed.
**Told him, and to keep:** bug checks and high-risk work stay as they are, for a helper that knows all the rules catches what the main chat forgot. If the app cannot do it, say so and stop there.
