# Astra’s review of Raptor’s standing instructions

**I found 12 candidates worth considering. Six change how work is done and need your decision. Six are wording changes that could go through the existing rules diet.**

My strongest recommendation is to resolve the instructions that give agents conflicting jobs. Those can affect the quality of the work itself. Repeated checks come second, particularly where Raptor has evidence that they catch different faults.

I read all seven live instruction files, the [Anthropic article](https://claude.dev/blog/unhobbling-agent-harnesses/), the relevant checking guides, the automatic reminders, the November audit and the original rulings behind the findings.

Anthropic deliberately introduced the problems into a small experimental benchmark. Its savings are illustrative. I have used Raptor’s own experience wherever possible and have made no estimate of savings for Raptor.

**WORDING** means the existing requirement survives. **PROCESS** means something the agent must do would change.

---

## Round 1 — The four I would consider first

### 1. Astra has become both the writer and the independent reviewer

**Where** — `how-we-work.md`, Models and readers, and Records.

**Article points** — 2 and 6, redundant reviews and fixed specialist roles.  
**Kind** — PROCESS · D4037, D70, D1761, D1739, D1763.  
**Confidence** — High.

**What goes wrong today.** Since 14 December, Astra writes every rule sentence. Yet a changed working guide requires Astra to review it independently, and a rewritten rules page also requires Astra and a fresh Opus. The original independence rule bars the model that wrote the work from reviewing it.

A chat can therefore get stuck, appoint another Astra without authority, or quietly lose an independent opinion.

**Why it exists.** D4037 followed a genuine blind writing comparison, which Astra won overall. D70 required independent readers because a mistaken guide affects every subsequent job.

**Proposed change.** When Astra writes a guide or rules page requiring two independent readers, use fresh Opus and Fable readers. Keep two. Leave ordinary rule recording unchanged.

The recent permission for a fresh Astra to read Astra’s own code, D4003, does not resolve this. It covers an extra code reader during the trial.

### 2. Three instructions still give work to the wrong model

**Where** — `CLAUDE.md`, How to work here, and `bug-check.md`, When to call in Fable and Codex.

**Article points** — 4 and 6, outdated instructions and fixed roles.  
**Kind** — WORDING.  
**Confidence** — High.

Three examples:

- “Opus 5.5 PLANS and BUILDS”
- “fresh, blind Opus code read always beside his”
- “build D588’s ONE trial fix”

**What goes wrong today.** A chat following those instructions can give an ordinary build to Opus during the Astra trial, commission an unnecessary second reader on a small change, or refuse a small Sonnet fix that is already permitted.

**Why it exists.** These were correct under D588, D790 and D1770. D3471, D3472, D3941 and D3991 subsequently changed the arrangement, following actual comparisons and your decisions.

**Proposed change.** Replace the repeated model assignments with one instruction to use the current Models and readers section, including any active trial.

**Already filed** under `[MODEL-RULES-RIPPLE]`. Extend that existing job to cover the December trial and D4037. This goes beyond November’s settled correction of the word “again”.

### 3. The project guide still orders a review after every task on heavier work

**Where** — `CLAUDE.md`, How to work here, “HEAVY (spec → plan → reviewed tasks)”.

**Article points** — 2 and 4, intermediate reviews and compulsory sequences.  
**Kind** — PROCESS · 7 August standing instruction, alongside D11, D485, D790 and D1087.  
**Confidence** — High.

**What goes wrong today.** The full explanation expressly requires a review and fix loop on each task. A build divided into eight tasks can therefore attract eight intermediate reviews before the planned review of the finished work. Earlier reviews can cover code later tasks replace.

**Why it exists.** You wanted extra protection against faults that are difficult to see, particularly in saved records, permissions and the rules engine. You had already objected to a visual build taking roughly an hour per task.

**Proposed change.** Keep the reviewed plan, tests during construction and independent final reviews. Require intermediate reviews only where a mistake would be difficult to undo or would invalidate the remaining work.

Keep any separate review you expressly ordered.

### 4. The code check can hold up a reply even though it cannot stop a change

**Where** — `how-we-work.md`, The platform and the database, and `CLAUDE.md`, Coding conventions, React Doctor.

**Article points** — 1 and 2, repeated verification.  
**Kind** — PROCESS · D1536, D1539.  
**Confidence** — High.

**What goes wrong today.** The same code-checking programme runs before a push, at the end of a turn that changed the app, and on GitHub.

Raptor has already measured the delay across 105 runs. The typical wait was **43 seconds**, rising to 125 seconds for the slowest tenth. The turn-end result only reports a count.

**Why it exists.** You wanted new code checked automatically. The GitHub check prevents a faulty change going through. The local result gives earlier warning.

**Proposed change.** Run the reporting-only check in the background. Keep the check before pushing and the compulsory GitHub check.

**Already filed** under `[TURN-END-CHECK-SLOW]`. The current automatic check already recognises an unchanged set of files, so I would pursue the background option.

---

## Round 2 — Reduce repeated work without losing coverage

### 5. Every walker must account for the entire history of missed faults

**Where** — `bug-check.md`, A fault he finds that the walk missed.

**Article points** — 1 and 4, repeated verification and fixed process.  
**Kind** — PROCESS · D1297.  
**Confidence** — High.

**What goes wrong today.** There are now **34 lessons**, counting 23b. The person sizing the walk and every walker’s instructions must account for every lesson, including why unrelated ones cannot apply.

With five walkers that creates six accounts of the same list. A printing check can require explanations about dragging, midnight, the phone keyboard and unrelated gestures.

There is also evidence that this becomes a formality. The 4 December banner check’s lesson list accounts for neither lesson 9 nor lesson 23.

**Why it exists.** You found faults that completed walks had missed and wanted each miss to improve future checks automatically.

**Proposed change.** Account for all lessons once when sizing the walk. Give each walker the applicable lessons and require proof of those. Check the combined results for anything left uncovered.

### 6. Two independent scenario designers are compulsory even for small walks

**Where** — `how-we-work.md`, Models and readers, “Every walk’s scenarios”.

**Article point** — 6, mandatory delegation.  
**Kind** — PROCESS · D2443, D2444, with D3941’s trial arrangements.  
**Confidence** — Medium.

**What goes wrong today.** Both designers independently study the work, prepare lists and hand them to another agent to combine, even where the actual walk is short.

Two recent examples:

- **4 December, plan banner.** Both produced 15 scenarios. Of the 13 combined groups, 11 appeared on both lists.
- **5 December, traffic marks.** The designers produced 19 and 24 scenarios, combined into 22. Both ranked the one fault found by the walk first.

The banner case also shows the danger of dropping a designer outright. Each proposed something the other missed.

**Why it exists.** D2443 was your explicit decision to make every walk more robust. An earlier comparison, D353, had found substantial overlap.

**Proposed change.** Trial one independent designer on small, low-risk walks. Have the second design independently for comparison during the trial. Count useful cases and faults the second alone contributes before deciding whether to keep the change.

### 7. The entire conversation is checked for missed rulings at several closing points

**Where** — `record-decisions.md`, Two catches, “The checkpoint sweep”.

**Article point** — 1, repeated verification.  
**Kind** — PROCESS · D13, D137, with D201 and D3244 retained.  
**Confidence** — Medium.

**What goes wrong today.** A chat must reread everything you said during the session before a closing commit, before reporting completion and before handing over. Those events often occur together. A long conversation can be checked three times without you having said anything new.

**Why it exists.** On 21 September, two decisions were acted on but recorded in the wrong places. Neither felt forgotten because the work itself was correct. The automatic reminder still asks about every message.

**Proposed change.** Make one complete sweep at the first closing point. Until the handover, check only subsequent messages and any records changed since that sweep. Repeat the whole sweep if the earlier result cannot be trusted.

Keep the immediate recording rule and the closing report.

### 8. The instructions ask for the size of a walk before the work that determines it

**Where** — `bug-check.md`, The trigger, steps 3 and 4.

**Article points** — 4 and 7, fixed order and unreliable time estimates.  
**Kind** — WORDING.  
**Confidence** — High.

**What goes wrong today.** Step 3 requires the agent to tell you the walk’s size, reason and duration. Step 4 then tells it to list the affected places and determine the walk’s size.

The detailed checking guide also says the sizing happens after that list is complete. An agent can either guess early or appear to disobey the order.

**Why it exists.** D9 makes the agent responsible for choosing checks. D607 and D608 introduced sizing after five walkers spent about 2.24 million tokens checking an earned-leave calculation without finding a fault in it.

**Proposed change.** Say which checks apply immediately. Describe any early size or duration as provisional. Give the supported size and estimate once the affected places are known, before the walk starts.

---

## Round 3 — Make the instructions easier to follow

### 9. Three descriptions of approval still suggest the old shipping rules

**Where** — `CLAUDE.md`, How to work here and Product bar, and `shipping.md`, The loop, change by change.

**Article point** — 4, outdated process instructions.  
**Kind** — WORDING.  
**Confidence** — High.

Three examples:

- “ship ONCE per session, NO AUTO-MERGE”
- “never unprompted”
- “only his ‘merge live’ does”

**What goes wrong today.** An agent can unnecessarily stop for approval on qualifying notes, hold separate completed jobs until the session ends, or overlook permission already given for an unattended run.

**Why it exists.** D60 protected your control over the live app. You later approved specific exceptions through D1093, D1407, D1980 and D3603. D3430 is a further temporary trial.

**Proposed change.** Make the shipping section the sole statement of when approval applies. Elsewhere say, “Follow the current shipping rules before making anything live.”

Keep the historical pointers November’s audit deliberately retained.

### 10. Three versions of the bug-check requirement make the smallest checks look compulsory at full size

**Where** — `bug-check.md`, The three that get skipped, `CLAUDE.md`, The bug-check standing order, and `how-we-work.md`, Checking the running app.

**Article points** — 1 and 4, repeated and overgeneralised requirements.  
**Kind** — WORDING.  
**Confidence** — High.

Three examples:

- “The roll-call comes first”
- “it needs a roll-call, a walk”
- “All three kinds of check”

**What goes wrong today.** Read literally, the reminders can turn a cosmetic correction into a full investigation. The detailed order permits a before-and-after look for a cosmetic change to one screen, and no walk for a words-only change that meets its conditions.

**Why it exists.** On 21 September, two independent reviews and roughly 5,300 passing tests still left three faults for you to find. D5, D7 and D10 required checking the running app, scaled to the change.

**Proposed change.** Introduce the reminders with “Run everything required by the selected level of checking.” State which levels require each safeguard.

Keep all eight questions that determine that level.

### 11. Three files explain the same rule for recording a screen’s appearance

**Where** — `doc-structure.md`, What a chat reads, `record-decisions.md`, The rule, and `how-we-work.md`, Records.

**Article point** — 4, repeated instructions that can drift apart.  
**Kind** — WORDING.  
**Confidence** — High.

Three examples:

- “A look-only design choice loads nowhere”
- “A look-only design choice is kept off the pages”
- “How one screen looks”

**What goes wrong today.** A later change to what qualifies as an appearance decision must be carried into three overlapping explanations. If one is missed, an agent can file an important behaviour decision somewhere the next builder will never see it.

**Why it exists.** D3241 reduced the amount every chat loads. D3243 protected important decisions from being mistaken for appearance choices. D2460 already calls for each repeated rule to be stated once.

**Proposed change.** Keep the full definition in the recording rules. Keep the instruction to open the relevant job notes in the reading rules. Have the general page point to both.

This belongs in the existing rules diet.

### 12. Some instructions still use emphasis as an instruction to try harder

**Where** — `CLAUDE.md`, How to work here, Product bar and Where things live, plus `plain-language.md`, A check before you send.

**Article point** — 8, effort boosters.  
**Kind** — WORDING.  
**Confidence** — Medium.

I counted **five remaining uses of “EVERY” in capitals** in the project guide, alongside other emphatic instructions.

Three examples:

- “tested and walked EVERY time”
- “on EVERY change”
- “the harder you run this check”

**What goes wrong today.** These phrases give no measurable indication of when the work is sufficiently thorough. The last one can encourage another general reread of an already checked answer, especially late in a long conversation.

**Why it exists.** You had repeatedly received technical explanations and later received shortened wording that lost important facts. D825 protects those facts. D970 already chose ordinary lettering for recorded rulings.

**Proposed change.** Use ordinary lettering. Replace the instruction to check harder with the particular failure to watch for, such as technical vocabulary creeping back into a long reply.

November’s audit already corrected six capitalised headings and settled the outside skills. Leave those decisions alone.

---

## What I would keep

These are particularly good examples of structure that earns its place.

| Keep | Why |
|---|---|
| **Real browser walks and pictures** — D5, D1557 | The September omissions and the November Close-button fault survived other checks. |
| **The additional walkers on riskier work** — D4001 | Astra found three faults Sonnet missed. Sonnet found three Astra missed. That is direct evidence of different coverage. |
| **The fresh Astra code read during the trial** — D4003 | It found three previously unknown faults, each reproduced. It also missed a fault the walkers found. Keep measuring both. |
| **The approved-drawing comparison** — D1424, D1494, D1495 | You found screens built differently from the approved drawings. Measuring them catches a particular, demonstrated failure. |
| **Independent final reviews and limited fix reviews** — D11, D790 | The readers examine finished work against specific requirements. The ordinary fix-review method already limits repeated rounds. |
| **One combined check for related changes** — D485, D1087 | It avoids repeatedly starting the same investigation while retaining coverage of every feature. |
| **The automatic recording reminder and document protection** — D13, D137 | They address decisions being misclassified and records being lost. The automatic checks have a clear purpose. |
| **The safeguards against conflicting changes and simultaneous merges** — D151, D976, D1746 | These enforce real boundaries. Anthropic specifically allows specialised tools that do this. |
| **The real allowance, time and handover instructions** — D867, D1033, D3191 | They tell the agent what resources it has, when to save and when to continue. |
| **Measuring escaped faults and testing changed reviewers** — D1409, D1410 | This is the right way to judge whether a simpler process is genuinely better. |

I found no convincing case in the seven audited files for removing a specialised tool under article point 5. Nor would I classify the requirement to explain consequences and risks to you as compulsory disclosure of the model’s thinking under point 3. You need those conclusions to make decisions.

## My overall recommendation

Start with **1–4**. Resolve who independently reviews Astra’s writing, bring the model instructions up to date, reconsider reviews after every heavy-work task, and remove the measured delay from the reporting-only code check.

For anything that reduces checking, compare the old and proposed methods against previously missed faults first. Keep the change only if it preserves fault detection.

That follows both the article’s advice and your existing priority under D68 and D1033.

**Review status:** Complete, read only. No files changed, committed or pushed. No app tests were run because this was an instructions review.

**Rulings:** None made. All proposed process changes remain yours to decide.