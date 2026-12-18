I read the **18 Dec 26 export of `main` at `f0880c31c8`**, made into a repository of its own. Nothing was withheld. I conducted this independent review as Astra, at **high reasoning effort** (D4227).

The first and last lines of `.claude/rules/decisions/how-we-work.md`, which I read whole, are

```text
# How we work — the general rulings as they stand (loaded in every chat)
```

```text
- To the OIL page: an issued weekend carrying a placeholder on a duty desk, sim seat or extras line raises the pending mark once `[OIL-SEATS-CAN-EARN]` ships — leave it; he republishes it once [D54].
```

**My main finding is that the pages retain quite a few instructions for work already done.** The general page still commissions completed reviews, rehearsals and trials. The scheduler page has several more serious examples where an agent could follow yesterday's product rule.

I found one trial with a definite expired date and two long-waiting trials worth dropping.

The exported repository has just one local history entry, `copy`. I used the full rulings, archived rulings, backlog, finished items, handoffs, evidence sheets and tests in the export. I could not independently check GitHub.

For brevity below, **General** means `how-we-work.md`, **Backlog** means `OUTSTANDING.md`, and **Finished** means `OUTSTANDING-ARCHIVE.md`. The other area filenames are under `.claude/rules/decisions/`.

## A. Retire now

There are two different treatments here. Under `DECISIONS.md` step 2 and D3398, a wholly used one-off permission can be marked `SPENT`, with the date and what used it, and archived. Where a ruling also contains a continuing requirement, keep that requirement and restate the line.

### A1. General rules and the project guide

| File and words | Evidence and safe action |
|---|---|
| **General 31, 115** — “the page's limit raised to 38,500 for it” and the D3275, D3322 citations. **D2141, D3275, D3322** | Three individual increases, to 38,500, 42,150 and 42,400. The current limit is 54,000, recorded in `docsize.mjs` at 328 and 488. **SPENT all three.** Keep the permanent size rule and the checks on what is put to him. |
| **General 29** — “a fresh-chat trial restates one small, low-risk page's old chains … until he has those figures”. **D3448** | Backlog 256 and 1281 record the Tracker trial completed on 9 Dec, its results, and his subsequent approval of Design and Inputs. Restate the remaining work. Each further page still needs his go. |
| **General 33** — “a Tracker trial first, shown to him”. **D1941** | `[TRK-TRIAL-TESTS]`, Backlog 801–802, and Handoff 209 record the completed first conversion and subsequent area conversions on 9 Nov. Remove the first-trial instruction. Keep the rule for what belongs on a page. |
| **General 56** — “Before Astra's first Model B build, a rules loader is built”. **D3942** | `[ASTRA-RULES-LOADER]`, Backlog 374–375, explicitly records completion on 12 Dec. The item remained open because archiving failed. Keep the requirement to put the appropriate general, area and design rules into every work order. Remove the commission to build and review the loader. |
| **General 67** — “Talon's rehearsal 2”. **D3422** | Handoff 54–55, chat 319, records rehearsal 2 passed and its four preparation jobs live, 10 Dec. **SPENT.** The special permission to combine checks and run two chats together was for that rehearsal alone. D3421 still governs the actual move. |
| **General 67** — “the amendment look's check”. **D3070** | `2026-12-01-al-look.md` at 649, 712 and 803 records the special scenario designers and walker. `[AL-LOOK]` closed 3 Dec, Finished 8972. **SPENT.** |
| **General 68** — “Fable read multi-squadron's core midway”. **D2244** | `2026-11-21-msq-reshape.md` at 501 and 518 records that review and the subsequent final review. Retire this completed assignment only. Keep the separate requirements for the continuing multi-squadron work. |
| **General 149** — “Until that fix is live”. **D2611** | `[READINGS-CHECK-NARROW]`, Finished 8959, explicitly identifies the original checking fix as live. Retire the temporary instruction and the completed job of notifying every chat. Keep the permanent rule about an agent's interpretation of his words and the audit of old cases, which remains open. **pull request 863: host to check.** |
| **General 150** — “the runs check, the recording rule, seven ticked lines archived … closes once 925 is live”. **D3392, D3432, D3434, D3441** | Finished 9037–9041 records both parts live and the job closed on 8 Dec. D3392 expressly expires when Part B merges. **SPENT D3392 and D3432.** Remove the completed instructions in D3434. Keep the ban on further removal rounds without his word, the protection of unbuilt rules and the continuing test requirements. |
| **General 144** — “the shorter GitHub run, the test diet”. **D3900, D3901** | `[CI-SPEED]`, Finished 9073–9079, and Backlog 558, 563–567 record the build, plans, independent readings, measurement and later decisions. Retire both one-off commissions. Keep D1089 and the separately filed work still awaiting decisions. |
| **General 144** — the citations for “next batch” and “repeats now”. **D3908, D3950** | Backlog 567 records the two slow-test fixes live on 12 Dec and the nine approved repeats removed that day. D3952 is already SPENT. Retire these two specific instructions to proceed. Keep the proof required before removing any test and the remaining D3905 work. |
| **General 187 and oil.md 99** — “once `[OIL-SEATS-CAN-EARN]` ships”. **D54** | Finished 114 and 467 record the feature live on 23 Sep. Remove the future condition. Keep his “leave it” decision, the pending mark and the requirement to republish once. D54 itself stays. |
| **raptor-port/CLAUDE.md 48** — “build D588's one trial fix”. **D588** | `[OG-TAG-OVER-COUNT]`, Finished 6423, explicitly records the trial run by Sonnet and read by Opus on 21 Oct. Remove this particular trial assignment. D3472 now states which small fixes Sonnet may undertake and the exceptions. |
| **CLAUDE.md 129** — “until it lands: one funnel, stable ids, no bespoke undo”. **Owner's 16 Sep ruling, unnumbered** | `[CMDL-FINISH]`, Finished 896, records the shared command layer completed and live on 18 Sep. Remove the interim arrangement. Keep the shared layer, stable identifiers and ban on separate undo systems. Correct the corresponding long guide entry too. |
| **CLAUDE.md 236–237 and scheduler.md 306** — “the guide corrected by D2024”. **D2024** | The full row calls this a one-off and records the correction on 14 Nov. Backlog 1236 confirms both `[RULES-CHECK-FIXES]` changes merged. **SPENT D2024.** Keep D2005's rule about published settings. |

The three General lines about special readers, the shorter GitHub run and the completed rules job also have fuller instructions in `how-we-work-when-needed.md`. Retiring the short references alone would leave agents finding the old instructions when they open that guide.

### A2. Area pages

| File and words | Evidence and safe action |
|---|---|
| **tracker.md 26, inputs.md 64, scheduler.md 80, leave-war.md 26** — “this page is the rules diet's trial”, “in … trials' shape”. **D1941–D1944, D1947** | The conversions were completed, including the 9 Nov record above. Replace the old trial sequence with the continuing rules about page contents, evidence, approval and preservation of full rows. Keep the special `trial: built rulings by test` marker for now. The document checker still reads it. |
| **scheduler.md 104** — “built without a drawing first, his look on the preview”. **D2339** | The one-change exception for the SANS crew-list note and bell was used. `2026-11-22-allavail-sans-posted.md` at 273 and Handoff 181–182 record the work, live 25 Nov. **SPENT D2339.** Keep the actual wording and the normal drawing requirement. |
| **inputs.md 160–161** — “drawn for him first … not built”. **D2388, D2394, D2420, D2421** | The SANS work above and `sans-ahead.test.ts` cover the date cut-off, explanation and refusal. Restate the behaviour as built, retaining the later wording rulings. |
| **scheduler.md 110–111** — “built, not live” beside the crew list, warning list and aligned letters. **D2579, D2581, D2582, D2584, D2750, D2751** | Walk ledger 426 and Handoff 150–152 record these changes live on 28 Nov. Remove those status phrases. The separate personal bell requirement on line 110 remains open. |
| **scheduler.md 138** — “The whole rules engine gets a rules-first review … run the night of 11 Nov 26”. **D1983** | `[ENGINE-RULES-REVIEW]`, Backlog 873, records the completed review of 96 items and 119 tests added. Retire this single commission. D1972 is already SPENT. Keep the findings awaiting action and D1537's protection of the original engine. |
| **scheduler.md 141–142, 150–153, 188** — “waiting for his approval”, “not built”. **D2045–D2048, D2053, D2054, D2058, D2068, D2069, D2071** | `[WARN-WORDS-STANDALONE]`, Finished 8725–8738, and the two 16 Nov warning evidence sheets record approval and construction. The exported tests cover assumed landings, step and dekit times, warning wording, hours and OIL explanations. Remove the obsolete waiting and unbuilt descriptions. |
| **scheduler.md 145–147, 448** — “to be replaced”, “not built”, “waiting for his ‘merge live’”. **D2052, D2067, D2071, D2074, D2077, D2615** | The short Logic sentence, Illegal seat wording and overlap labels are in the exported implementation and tests. The later end-time work also covers the overlap labels. State the current words. The older archived entry still says it awaited permission. **pull request 783: host to check.** |
| **scheduler.md 151** — “The rewording is Fable's … in chat 82”. **D2049, D2051** | The 15 Nov warning specification records the proposals and subsequent approval under D2071. Retire the assignment to that chat. Keep his wording preferences. |
| **scheduler.md 292** — “Seven of this section's lines … moved whole on 8 Dec 26”. **D3432, D3434** | The named archive contains the lines. Finished 9041 confirms closure. Remove the account of the move after preserving a short archive pointer wherever needed. |
| **scheduler.md 307, 453, 460–461, 470** — “until [AL-LOOK] is built”, “design only, the look still his to choose”, “the amendment look to build”. **D91–D93, D1784, D2618, D2619, D2974, D2975, D2977, D2980, D3010, D3011, D3013, D3018, D3060, D3139** | `[AL-LOOK]` merged 3 Dec, Finished 8972. Backlog 1292–1293 already identifies this exact problem. **Restate these together.** An emptied place keeps its amendment mark, waiting changes have their agreed marks, and the new and older puck marks follow the chosen design. Remove the old no-mark and ALn-only instructions. Preserve the distinctions for deleted rows and older versions. |
| **scheduler.md 494** — “not built: `[DELETE-LIST-CAL-NOTES]`”. **D337, D710** | Finished 5179 records it built on 18 Oct. `person-delete.test.ts` at 158 checks it. Remove “not built”. Keep one history line for each affected note. |
| **leave-war.md 65–66** — “the flash … is to be fixed”, “taken up next time, a trial link first”. **D1961, D2025** | Two iPhone trials led to his D2056 decision on 15 Nov. Finished 8752 and 8781 record the rejected cure. Retire D2025's trial instruction and update the accepted Chrome behaviour. Preserve the pinned-date decision. Do not extend his acceptance to other kinds of missing top bar. |
| **leave-war.md 71** — “apart from that tint”. **D2172** | D2177 answered the outstanding tint choice. The work went live with the other changes on 17 Nov, Backlog 3272. Remove the outstanding exception. Keep his five accepted departures from the drawings. |
| **leave-war.md 134–136** — the automatic name and moving-button work still under “Not built yet”. **D2158, D2030, D2031, D2037** | Finished 8866 and Backlog 3272 record the automatic name work. Finished 8571 and 8582 record the tap-position review, and line 136 itself records the fix live 14 Nov. Put the built rules in their current section. Keep his decision to leave the other controls alone. |
| **leave-war.md 141–142** — Approvals “drawn 12 Nov 26, not built”. **D1986, D2006, D2008** | `[APPROVALS-SCROLL-INSIDE]` archived 14 Nov, Finished 8718. `apprscroll.test.tsx` at 114, 160 and 189 covers the behaviour. State the desktop list scrolling and phone whole-page scrolling as built. |

**I would start with the amendment and warning lines.** They can mislead a builder about what the app should do today. Most of the other findings mainly waste reading time.

## B. Needs his decision

### 1. Notes travelling with the next merge — recommend end the trial

**shipping.md 18–20 and 112, D3430**, with further references at 13, 17, 25, 51, 111 and 114.

> “On trial 8–15 Dec 26: a chat's notes ride with its job's next merge”

The full ruling and `shipping-steps.md` 20–23 expressly require a report of the catch-ups saved, followed by his decision to keep or drop it. The date passed three days ago. I found neither that report nor a verdict. D4072 on 15 Dec deals with which changes count as notes.

**Recommendation:** End the temporary arrangement unless he chooses to keep it after seeing the figures. Preserve the underlying notes permissions, unattended-run rules and his ability to request immediate publication.

### 2. Overnight retry setting — recommend drop

**General 173, D885**, 15 Oct, `[OVERNIGHT-RETRY-TRIAL]`, Backlog 3079–3085.

> “the next `/overnight` run tries the overloaded-retry setting one night”

It has waited 64 days. The item still asks for its first run. I found no result or morning decision, and no other job depends on it.

**Recommendation:** Drop the outstanding experiment. Its usefulness in the desktop app was uncertain when filed. Keep the separate instruction about recovering missing guides after compaction.

### 3. Vercel's agent-browser — recommend drop the pending experiment

**General 147, D2043**, and its linked full instruction in `how-we-work-when-needed.md` 124.

`[AGENT-BROWSER-TRIAL]`, Backlog 752–753, was filed on 14 Nov, 34 days ago. The proposed comparison still awaits a first run. I found no timing report and no dependent job.

**Recommendation:** Drop the pending comparison unless a current browser problem makes it worthwhile. Keep the prohibition on installing or adopting the tool without his word.

## C. Wording only

These cuts would preserve the requirement and leave the historical evidence in the full rows or the archive.

| File and words to trim | Evidence and what stays |
|---|---|
| **General 68, 79** — “Since 21 Nov 26”, “From 5 Dec 26 Sonnet walks again”. **D2258, D3362** | Those changes took effect. The earlier walking arrangement is recorded in the rulings archive, including D2256. Keep today's model assignments. |
| **General 91** — “cloud walks, tried 8 Nov 26, were dropped — a helper sent there ran on his PC”. **D1797** | `[CLOUD-WALKS]`, Finished 8159, records the failed trial. Keep the short practical reason that the owner would have to start each cloud chat, and the current GitHub Windows exceptions under D3993 and D4009. |
| **General 94** — “the merged result of two independent proposals and replaced the three earlier methods”. **D8, D10** | The September choice is settled. `[CHK-ROUTE-2A]` is also finished, archive 8414. Keep the single current method and the requirement to use the whole sizing section, D1937. |
| **General 153** — “called back by him and live since 9 Oct 26 (pull request 487)”. **D610** | The dated account can leave. Keep every word of the protection against deleting the SANS calendar work and its records. |
| **General 158** — “after phase 7”. **D473** | Handoff 211–216 records phase 7 finished on 1 Oct. Keep the freeze on further database-readiness work until the database stage. |
| **bug-check.md 74–75** — “how three bugs reached him on 21 Sep 26”. **D9, historical example unnumbered** | The incident explains the rule. Keep the requirement to disclose a skipped check and explain why. |
| **record-decisions.md 10–11, 42, 78–79, 93–94** — “two misses of one evening”, “the error both misses shared”, “on 22 Sep 26 a design ruled on four times”, “The three failures behind these”. **D13, D53, D137, D1556** | The accounts are already preserved in `guide-full.md`. Keep the instructions to record immediately, file correctly and check existing decisions before asking again. |
| **CLAUDE.md 122–125, 173–174, 191, 193, 257–261, 301, 305–306** — “Copied 24 Sep”, the earlier homes of sections, the dates of their moves and the retired session file. **D138, D140, D1735** | The named destinations now exist. Keep the current destinations, when to open them and any old heading still needed by an existing reference. |
| **CLAUDE.md 241, 248** — “built + removed same day”, “removed after months”. **Dated owner decisions, unnumbered** | Drop the construction history. Keep the decisions against a My Programme page and an Edit-mode toggle. |
| **scheduler.md 123, 169, 498** — “built (pull request 825)”, “Kept from the night of 12 Nov 26”, “live 24 Nov 26, round 4”. **D2329, D2022, D2521** | The handoffs for 24–25 Nov and the lines themselves record completion. Keep the SANS date rules, warning behaviour and bell wording. |
| **leave-war.md 69–70, 92, 109, 134, 252** — “built on pull request 801”, “built as option B of 17 Nov”, “live 28 Nov 26 (pull request 861)”. **D2150–D2158, D2171, D2177, D2880, D2881, D2921** | The items are built and the choices settled. Keep the actual ring, tint, alignment, editor, name and selection behaviour. |
| **leave-war.md 172, 184** — “⚙ left it on 5 Sep 26”, “this reverses the 3 Sep 26 … and the 4 Sep 26”. **D1561 and the unnumbered grid-performance provision** | Keep the empty corner and current grid drawing rules. The old positions and abandoned arrangements add no requirement. |
| **oil.md 94** — “went live 22 Sep 26 on a spent one-off permission, his five-minute look waived”. **Unnumbered `[OIL-AUTO-REMOVE]` permission** | The line itself calls it spent and names the completed walk. Keep the evidence reference, the warning that he did not personally see it, and the settled design. |
| **people-accounts.md 71** — “built with `[ACCOUNTS]`”. **D200, D149, D218** | Handoff 217 records the completed accounts work. Keep the single permissions check, its matching table and tests. |
| **design.md 92** — “the keys batch's three details the mock-up did not draw, as built”. **D1652** | The full ruling records the accepted details. State those three behaviours directly. |
| **it-flow-guide.md 22, 28** — “his ‘All I can think of’ closed his list for now”, “its two-slide sample a spent one-off”. **D417, D410, D411** | `[IT-FLOW-GUIDE]` finished 29 Sep, Finished 2740. Keep the agreed coverage, format, continuing responsibility to add omissions and the pending reshoot. |

### Citations already marked SPENT

I also found references to permissions that have **already been archived as SPENT**. These cost little individually, but send an agent back to an old job when it is trying to understand a current rule.

| Citation still loaded | Proof in `DECISIONS-ARCHIVE.md` |
|---|---|
| D391 — `doc-structure.md` 14, 45 and `CLAUDE.md` 15, 270 | Line 115, spent 28 Sep |
| D662 — `inputs.md` 202 | Line 252, spent 17 Oct |
| D1556 — `bug-check.md` 77, `doc-structure.md` 86, `record-decisions.md` 11, 94, 97 | Line 398, spent 7 Nov |
| D832 — `plain-language.md` 45 | Line 402, spent 7 Nov |
| D1938 — `scheduler.md` 80 and `leave-war.md` 26 | Line 429, spent 9 Nov |
| D1972 — `scheduler.md` 138 | Line 482, spent 14 Nov |
| D2208 — General 61 | Line 507, spent 19 Nov |
| D3475 — `CLAUDE.md` 292 | Line 724, spent 10 Dec |
| D4002 — General 52 | Line 762, spent 13 Dec |

Remove the references where they describe only the completed operation. Keep the live authorities alongside them. For example, D4003 and D4128 still govern the reader arrangement and tally.

## D. Unsure

I would leave these untouched pending the indicated check.

| File and ruling | What I checked and what remains uncertain |
|---|---|
| **General 67, D2999** — “the batch's bring-in of `main` on 30 Nov” | The full ruling expires specifically when a fresh Opus reader has checked eight shared screen files and three renumbered rulings. Handoff 89 refers back to the arrangement. Backlog 1266 says it looks spent. I could not establish that the particular read finished. The host should check chat 225's evidence. The eventual merge of the whole batch would not by itself answer this. |
| **General 150 and CLAUDE.md 272, D3307** — the first Insights sorting permission | The full ruling says the report was made on 5 Dec and answered by D3312. The register contains the moved evidence. Finished 9046 still records two merges awaited. The commission and report are done, but I would verify both merges before marking the whole permission SPENT. **pull request 901: host to check.** |
| **General 168, D2229** — “600,000 tokens, a trial” | The 20 Nov row envisages looking at the result after a week or two. That period passed, and I found no verdict. It was the agent's suggested review period, with the owner expressly retaining the choice to end it. There is no fixed expiry. Keep the setting until he decides whether the trial has earned a permanent place. |
| **leave-war.md 203, 275, 288, D2890, D3027, D2968, D3031** — “built 1 Dec 26 … not yet live” | Backlog 126 and the 1 Dec evidence sheet confirm construction. The exported code also contains the changes. I found no explicit merge record for this branch. **pull request 875: host to check.** The additional hours calculation under D3046 remains a separate open requirement. |
| **leave-war.md 65, D1961** — the wider swipe flash | D2056 settled the Chrome overscroll cure. Finished 8781 explicitly calls closing the earlier flash the agent's interpretation. Check that the earlier disappearing grid and pinned dates describe the same accepted event before removing that entire instruction. |

I excluded the current Model B trial, the still-open booking system and the continuing multi-squadron work. Their dates or conditions have not yet run out.

## E. Wider recommendations

### What a chat actually reads

I measured the files with `wc -c`. These are bytes of text. They establish the relative size accurately, although they do not measure the model's exact token use.

| Every-chat file | Bytes |
|---|---:|
| `how-we-work.md` | 53,968 |
| `shipping.md` | 11,496 |
| `doc-structure.md` | 10,795 |
| `record-decisions.md` | 8,391 |
| `bug-check.md` | 6,000 |
| `plain-language.md` | 5,177 |
| **Automatically loaded subtotal** | **95,827** |
| `HANDOFF.md`, required startup read | 117,288 |
| **Startup reading including handoff** | **213,115** |
| `raptor-port/CLAUDE.md`, once a project file is opened | 39,655 |
| **Total before area-specific reading** | **252,770** |

The area pages add the following when applicable.

| Area | Bytes |
|---|---:|
| Scheduler | 139,651 |
| Leave War | 109,484 |
| Inputs | 32,914 |
| People and accounts | 28,775 |
| Design | 23,108 |
| OIL | 18,192 |
| Tracker | 15,870 |
| IT flow guide | 4,024 |
| **All eight combined** | **372,018** |

`doc-structure.md` distinguishes automatic loading on a matching Read from a shell search. An agent planning before opening a file must still open its relevant area manually. Codex must do its required reads itself.

### 1. Make the handoff the first place to save space

**Potential saving — about 50,000 bytes per chat.**

The `## Now` section alone is 104,195 bytes. It contains long accounts of earlier checks, fixes, reviews and attempts alongside what the next chat actually needs.

Keep each active job's current position, owner, branch, outstanding permission, checks still owed, clashes with other work, next action and links to evidence. Move the completed accounts whole into the job records they already belong to.

Halving that section would save around 52,100 bytes before allowing for links. That is almost the size of the entire general rulings page.

**Risk:** A chat could overlook another chat's ownership or unfinished review. Those facts must stay visible in the handoff. A job should lose its detailed account only after the destination has been checked.

### 2. Shorten the project guide's map

**Potential saving — about 4,000–5,000 bytes whenever a project file is opened.**

The map in `CLAUDE.md` at 263–306 is 10,062 bytes. Several entries contain the history of moves, a summary of the destination and a description of the check that maintains it.

Keep the destination and the reason an agent must open it. Preserve old heading names where existing links depend on them.

**Risk:** A short label can conceal a compulsory read. Test the revised map against representative jobs, including a screen change, a saved-data change and a rules change.

### 3. Put detailed build instructions at the point of use

**Potential saving — around 3,000 bytes per project chat from the build section alone.**

`CLAUDE.md` lines 88–126 occupy 4,039 bytes. The project already has fuller guides for these procedures. Keep short instructions naming which guide to open and when, with every compulsory check still visible.

The architecture section is another 6,307 bytes. I would examine it separately, more cautiously, because many of its protections apply across the app.

**Risk:** A builder could miss a check if the opening instruction is too vague. This needs a comparison against the full procedure before adoption.

### 4. Check whether area pages load for unrelated files

**Potential saving — up to 139,651 bytes on an affected read.** This has the largest potential saving for individual jobs.

One concrete example is `scheduler.md` line 57. It names `raptor-port/e2e/trk-scrollbars.spec.ts`, a browser test whose subject is the Tracker's scrolling chart. Reading that test can bring in the entire scheduler page. The Tracker page's own file list does not name that test.

Review the browser-test assignments and the broad mock-up folder match. Where a file genuinely belongs to another area, make its own page load and retain every area it actually crosses.

D1973 already provides an example of measuring and correcting unnecessary area loading for Leave War work.

**Risk:** The existing document check expects each browser test to load the scheduler or Leave War page. That check and the work-order loader would both need to recognise any agreed change. A shared test must continue to get all the rules it needs. Keep the scheduler page whole, as D1944 requires.

### 5. Catch spent instructions when their jobs close

**Potential saving — modest now, cumulative thereafter.**

When a job closes, check its ruling numbers against loaded lines containing “one-off”, “trial”, “until”, “once”, “not built”, “not live” and “next chat”. Report the matching lines for a human or agent to decide.

That would have caught the amendment look, the completed rules loader and both rehearsal exceptions when the evidence was easiest to find.

**Risk:** Automatic removal could erase a permanent protection attached to an old job. The check should only identify candidates. The existing retirement method should decide what leaves.

### My recommendation

Start with **the expired notes trial, the misleading product instructions and the handoff size**. Then examine unnecessary area loading.

The one-off cleanup is worthwhile, but I would not expect it alone to transform how reliably an agent follows instructions. The handoff currently costs more reading than all six automatic startup files combined. That is the strongest measured opportunity to reduce the burden on every chat while preserving the owner's decisions.

D3441 still requires his word before another removal round. This report does not authorise one.

**Rulings:** None made during this review. Read-only throughout. No files changed, no commits or pushes, and no application tests run.