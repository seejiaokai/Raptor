# Spent one-off rulings: report

Read-only; I changed nothing. I read the repo at ae5ca75081. `origin/main` has since moved to 259a929a35, which changed one line of the general page and one row of its full-text file. I did not check which, so re-read both before marking. The checkout also holds uncommitted changes I did not make, to five check scripts under `raptor-port/scripts/`.

All full rows below are in `.claude/decisions-full/how-we-work.md`.
- **HWW** = `.claude/rules/decisions/how-we-work.md`
- **WN** = `raptor-port/docs/how-we-work-when-needed.md`

## Summary

| Verdict | Rulings |
|---|---|
| SPENT, from your list | D3422, D2999, D3070, D4403, D2244, D2023 (D2023 is the weakest) |
| SPENT, found by me, clear | D3900, D3908, D4016, D4018, D4081, D4224, D4225, D2141, D3275, D3322 |
| SPENT, but hold until pull request 1046 merges | D4030, D4184 |
| SPENT, lower value | D1978, D2231 |
| PARTLY, so keep live | D3950 |
| STILL LIVE | D3903, D3500, D3901, D3905, D3972 and those under "Looked at and left live" |

**Two things to know before editing**
1. **The document check will not catch a leftover citation.** It fails a page that cites a REPLACED ruling, but not a SPENT one (`docsize-selftest.mjs`, comment near line 1264). Every page line below must be fixed by hand.
2. **D2999 is already marked and archived on `claude/msq-guard-496`** (its `DECISIONS-ARCHIVE.md`:739). Use its exact mark so the two sides agree.

## Your six candidates

### D3422, Talon's rehearsal 2: SPENT
- **Row:** its rule is "for rehearsal 2 only". Its one continuing sentence, "D3421 stands", is carried by D3421, which is live.
- **Evidence:**
  - Pull request 927, "talon rehearsal 2 run and passed", merged 8 Dec 23:16 his time.
  - The [GITHUB-SHRINK] item (`OUTSTANDING.md`:503) says "every line … passed but one". The exception was only his clicks to delete the practice project.
  - Chat 319's block (`raptor-port/docs/archive/handoff-merged-blocks-2026-12-18.md`:28-29) says every line passed and he deleted the project.
- [GITHUB-SHRINK] is still open for the real switch, which D3421 and D3376 govern.
- **Note:** that block also tells the switch-day chat to brief each Fable check "with its own step only (his D3421, as in rehearsal 2)". That narrow briefing comes from D3422, not D3421. It is the plan's choice for that day, not his ruling.
- **Mark:** `**SPENT 8 Dec 26 — rehearsal 2 was run by chats 319 and 320 and passed (pull request 927).**`
- **Citations:**
  - HWW:70 becomes wrong. Drop "Talon's rehearsal 2" and the number.
  - WN:93 becomes wrong. Remove the line.
  - `docsize.mjs`:328 and 491 are history and stay right.

### D2999, bring-in of `main`, 30 Nov: SPENT
- **Row:** says itself "spent once the read is done".
- **Evidence:** the 18 Dec search could not prove the read finished. It did.
  - The closing record of [MSQ-BATCH-BRING-MAIN] is on the batch side, not on `main`: `git show f12ad52b4f:OUTSTANDING-ARCHIVE.md`, line 8998.
  - It says a fresh, blind Opus reader of the eight combined screen files and the renumber "found nothing (his D2999)", and GitHub's full run was green at 6547fa041.
  - Chat 225's block in the same commit says "D2999, spent".
- **Mark (copy exactly):** `**SPENT 30 Nov 26 — the fresh, blind Opus reader of the bring-in (chat 225) found nothing; both GitHub runs green at 6547fa041.**`
- **Citations:**
  - HWW:70 becomes wrong.
  - WN:99 becomes wrong. Remove it, as `claude/msq-guard-496` already has.

### D3070, the amendment look's check: SPENT
- **Row:** calls itself a one-off. Its other sentence (every other walk follows D2443 and D2256) is carried by later rulings: D4345 for scenarios, D4342 and D4365 for walkers.
- **Evidence:**
  - `raptor-port/docs/handpass/2026-12-01-al-look.md`:712 (18 Astra and 16 Opus scenarios, Sonnet walkers) and :803 (the re-walk).
  - Pull request 876 merged 3 Dec; [AL-LOOK] archived (`OUTSTANDING-ARCHIVE.md`:8972).
- **Mark:** `**SPENT 3 Dec 26 — the [AL-LOOK] check of D3068 and D3069 was walked and re-walked this way on 2 Dec, and went live (pull request 876).**`
- **Citations:**
  - HWW:70 and WN:97 become wrong.
  - The evidence sheet (649, 659, 694, 712, 803) and `walk-ledger.md`:436 are history and stay right.

### D4403, [INTIME-GLUED-TIME]'s readers: SPENT
- **Row:** "Spent once this job is live." The two "merge live" and pace answers in it were for that night.
- **Evidence:**
  - Pull request 1031 merged 23 Dec 16:03 his time (b08f013cd9). `main`'s run, the Docs guard and the GitHub link run all passed on that commit, and Vercel shows "Deployment has completed".
  - The item is archived (`OUTSTANDING-ARCHIVE.md`:9348-9350).
  - The design and code reads are in `raptor-port/docs/handpass/2026-12-22-intime-glued-time.md`:98 and :127, plus its later read sections. Fresh Opus readers sat in Astra's seat because its allowance was out (D3464), so nothing is owed.
- **Mark:** `**SPENT 23 Dec 26 — [INTIME-GLUED-TIME] was read this way and went live (pull request 1031).**`
- **Citations:**
  - HWW:70 and WN:100 become wrong.
  - Sheet lines 98 and 127 stay right.
  - Outside your list: `HANDOFF.md`:35 and :52, in chat 538's block. That block's work is live, so it is due to leave anyway.

### D2244, Fable's mid-build read: SPENT
- **Row, by sentence:**
  - Opus builds and hosts: replaced in effect by D2255, now D4340.
  - Fable's blind mid-build read: done.
  - Sonnet walks: now D4342 and D4365.
  - The four-reader fix read: done, and now D4341 and D2236.
  - "His call of Fable is for this build only": the build is over.
- **Evidence:**
  - `raptor-port/docs/handpass/2026-11-21-msq-reshape.md`:501 records the read of 21 Nov, with four findings fixed. The section after it records the four-reader read of 22 Nov.
  - Pull request 806 merged into `main` 22 Nov.
- **Mark:** `**SPENT 22 Nov 26 — Fable's mid-build read was done on 21 Nov and the reshape, read by all four readers, merged (pull request 806).**`
- **Citations:**
  - HWW:71 needs a rewrite. "Fable read multi-squadron's core midway" is finished history. "A Fable helper is always a fresh, blind one, never the chat that wrote the piece" must stay; D2255 and D4340 carry it.
  - `file-map.md`:2429-2430, sheet lines 3 and 501, `walk-ledger.md`:414 and `OUTSTANDING.md`:913 are history and stay right.
  - D2255's live row says it narrows D2244. That still reads correctly.

### D2023, the night of 12 Nov: SPENT, with a caution
- **Row:** his "A go should be all jobs" covered that night only. "Each night he selects its jobs" still binds, but D867 and D869 state it, and so does the overnight guide (`.claude/skills/overnight/SKILL.md`:9, 14, 67).
- **Evidence:**
  - Commit dec043a1bf (12 Nov 08:29): "the night of 12 Nov 26 finished: all five jobs built and checked".
  - Chat 66's block at ea98ad3a1 quotes the go and parks the question this ruling answered.
- **Caution:** it is a clarification more than a permission. No rule is lost by archiving it, but if you want only plain used permissions, leave this one out.
- **Mark:** `**SPENT 12 Nov 26 — the night it covered ended with all five jobs built and checked (chat 66); D867 and D869 carry "each night he selects its jobs".**`
- **Citations:**
  - HWW:185: drop the number; the wording stays right.
  - WN:58 becomes pointless. Remove it.

## Others I found that are used up

### Clear cases

| Ruling | What used it, and the source | Mark |
|---|---|---|
| **D3900** (shorter GitHub run) | Option A live, pull request 946, 11 Dec. Fable's plan was read by both readers; its targeted runs were dropped and the rest filed as [MAIN-REPEAT-RUN] (pull request 948; `OUTSTANDING.md`:710). [CI-SPEED] archived. "D1089 stands" is D1089's own rule. | `**SPENT 11 Dec 26 — option A went live (pull request 946); Fable's plan was read by both readers, its targeted runs dropped and the rest filed as [MAIN-REPEAT-RUN].**` |
| **D3908** (two slow-failing tests) | Pull request 951 merged 12 Dec. D3950's row records he was then told the next steps. | `**SPENT 12 Dec 26 — the second lightening batch went live (pull request 951) and its result was reported to him.**` |
| **D4018** (measure first) | Measured 13 Dec (`raptor-port/docs/handpass/2026-12-13-pc-places-measurements.md`:86). The simple version was chosen and built (6bd6f6fdee). D4020's row says he was told. | `**SPENT 14 Dec 26 — the measurement was made on 13 Dec, the simple version chosen from it and built (chat 392).**` |
| **D4224** and **D4225** (one read of piece B) | Astra's read was stopped. Fable's was kept (ac43951e16) and its three fixes built and checked (65a0b39468, 3106bbeb4d). D4225's row names exactly this as its end. | Both: `**SPENT 17 Dec 26 — a fresh Fable read piece B in Astra's place and its three findings were fixed (chat 454).**` |
| **D4081** (PC check counts as the walk) | Run with his yes, then re-walked (`raptor-port/docs/handpass/2026-12-18-pc-places-step4.md`). Pull request 978 merged 18 Dec. Its sister D4228 is already marked spent for the same event. | `**SPENT 18 Dec 26 — the PC check was run as [PC-PLACES] step 4's walk and step 4 went live (pull request 978).**` |
| **D4016** (Astra adjusts step 4's rule lines) | Step 4 live, same pull request. The general rule is now D4349. | `**SPENT 18 Dec 26 — [PC-PLACES] step 4 went live (pull request 978).**` |
| **D2141, D3275, D3322** (single limit raises) | Each raise was made (`docsize.mjs`:328 and 491). HWW's limit is now 57,400. D3601 carries the standing rule. Same kind as D3423 and D3433, already marked spent. | D2141: `**SPENT 17 Nov 26 — the limit was raised 38,000 to 38,500.**` D3275: `**SPENT 4 Dec 26 — the limit was raised 42,050 to 42,150.**` D3322: `**SPENT 4 Dec 26 — the limit was raised 42,150 to 42,400.**` |

**Citations that become wrong**
- **HWW:160:** drop "the shorter GitHub run", D3900, D3908, D4016, D4018, D4081, D4224 and D4225.
- **WN:104 (D3900):** remove the line.
- **WN:105 (D3908):** cut its sentence.
- **WN:108:** cut the "step 4 alone" clauses of D4016, D4018, D4081, D4224 and D4225.
- **`.claude/rules/shipping.md`:101:** drop D4081, D4224 and D4225 from the bracket after "The merge lock is unchanged". No wording changes.
- **HWW:127:** "the page's limit raised to 38,500 for it" is already untrue. Cut it with D2141.
- **HWW:32:** drop D3275 and D3322; the wording stays right. The uncommitted `docsize.mjs` in this checkout says a new D4501 stops D3601 serving this page, so whoever holds that work may be rewriting this line.

**Citations that are history and stay right**
- D3900: `file-map.md`:33 and 1432, `gates-and-deploy.md`:16, `deploy.yml`, `e2e-parts.mjs` and its test, `e2e-times.mjs`, `held-by-runners.mjs` and its test.
- D3908: `src/ui/logout.test.ts`:235, and the 11 Dec evidence sheet, line 257.
- D4018, D4081: the two evidence sheets above.
- `docsize.mjs`:328 and 491, for all of them.

### SPENT, but wait: D4030 and D4184
- **Evidence:** both cover "[PC-PLACES] step 4 alone", live 18 Dec (pull request 978). The plan, both blind reads, the fix read, the PC check and his answers on the rare faults (D4187, D4223, D4234, D4236) are all in the step 4 sheet. Those four stay live.
- **Why wait:**
  - Pull request 1046 ([PC-DOOR], `claude/jovial-bardeen-ddedea`) is open and rewrites the same shipping line, HWW:160 and the lock script.
  - About 50 places cite D4030, including the push guard, `AGENTS.md`:56, `shipping-steps.md` (178, 200, 220, 251, 279, 286, 294), `walk-scripts.md`:38, `file-map.md`:17 and 1368, `gates-and-deploy.md`:277, `gatelock.mjs`, `pc-places.mjs`, `pc-browser.mjs`, `pc-record.mjs`, the walk libraries, `pc-fixes.test.mjs` and `src/testing/gatelock-expect.test.ts`:55.
- Those places use the number to say which job built the behaviour, so none becomes wrong. Only HWW:160, WN:108 and `shipping.md`:101 would need editing.
- **D4184:** the live rows of D4187 and D4223 refer to its definition of "very rare". It stays findable in the archive.
- **Marks:**
  - D4030: `**SPENT 18 Dec 26 — [PC-PLACES] step 4 was planned, built, read and checked this way and went live (pull request 978).**`
  - D4184: `**SPENT 18 Dec 26 — the fixes were read in one round, the PC check run and step 4 went live (pull request 978).**`

### SPENT, lower value
- **D1978** (the handoff guide rewritten): live 10 Nov, pull request 752 (`OUTSTANDING-ARCHIVE.md`, [SKILLS-TIGHTEN]).
  - Mark: `**SPENT 10 Nov 26 — the session-handoff guide was rewritten and went live (pull request 752).**`
  - Drop the number at HWW:37, WN:27 and `.claude/skills/session-handoff/SKILL.md`:15. That last file is a working guide, so changing it needs his "merge live".
- **D2231** (approval of the 20 Nov drafts): installed in 8995dffecc; pull requests 815 and 816, from the review branch, merged 20 Nov.
  - Mark: `**SPENT 20 Nov 26 — the approved drafts were installed and went live (pull requests 815 and 816).**`
  - Drop the number at HWW:161 and WN:130. `SUPERPOWERS-VENDORED.md`:96 and `docsize.mjs`:208 are history.

## Not to be archived

- **D3950: PARTLY.** The repeats step ran (pull request 954, 12 Dec). Its three proofs still bind any later removal: every check matched, both tests failing on the same break, every ruling carried over. `raptor-port/docs/walk-scripts.md`:479 says "Keep all of D3950's checks", and D3905's row does not state them. Keep it live unless a live ruling takes them in.
- **D3903: STILL LIVE.** [CHECKS-SKIP-PICTURES] is not built (`OUTSTANDING.md`:309).
- **D3500: STILL LIVE.** Its job is live, but "tests and checks move to GitHub as far as possible" is a standing direction, D3993 says the rest stands, and he is still owed the machine-minutes before the project goes private.
- **D3901, D3905: STILL LIVE.** [TEST-DIET] is open.
- **D3972: STILL LIVE.** It is a "leave it" about a script still in use.

**Looked at and left live**
- D3997, D4031 and D4303: trials not run or not ended.
- D3448: "no page without his go" still binds.
- D4232 and D2259: items open.
- D2268: item open, and it touches OIL.
- D2234, D2235, D2237, D2238: their reads were done in November, but [MSQ-FIXREAD17-OPEN] and pull request 826 are open. Look again when the batch is live.
- D1930, D1949, D1975, D1976, D1979, D2230, D3477, D595: each still holds a limit, a "no" or a lasting arrangement.
- I did not judge the database limits-test rulings (D4027 to D4126), as saved data and sign-in were out of scope.

## Clashes with open branches
- **HWW:70** is also edited by `claude/msq-guard-496` and `claude/draft-count-handover-360`.
- **HWW:32, 37, 127, 161 and 185** are also edited by `claude/msq-guard-496`.
- **WN:97 and WN:99** are also edited by `claude/msq-guard-496`.
- **HWW:160 and `shipping.md`:101** are also edited by `claude/jovial-bardeen-ddedea`.
- **HWW:71** is not edited by any of those three.
- D4232's round skips any line an open branch is changing. If that applies here, D2244 is the only one of your six whose page line is free now.

## Found on the way, not asked for
- WN still carries a "His D3475 (10 Dec 26)" bullet, though D3475 was archived as spent on 10 Dec.
- `OUTSTANDING.md`:297, the [PC-PLACES] priority line, still describes step 4 under D4019, which D4030 replaced, and does not say it is live.
- `OUTSTANDING.md`:1487, point (3), lists D3422, D2999 and D3070 as "look spent". It needs updating once they are marked.
