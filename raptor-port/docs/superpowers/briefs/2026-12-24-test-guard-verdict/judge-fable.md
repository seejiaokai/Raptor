## Verdict

**The guard did not catch something he needed to know.** Across its 129 questions on 7 changes I found no test made weaker to get a pass, and no turned-round test that was hidden from him or told to him wrongly. Every turned-round test rests on a decision of his, and in all but one case the chat had already written it down before the guard could have asked.

One case comes near (pull request 1051, below). I do not count it and say why, so he can overrule me.

(This judge's session reports itself as Fable 5.2. I read only; nothing was edited, committed, pushed or switched.)

## The flags, grouped (129 in 7 changes; none left out)

| Group | Flags | Where | Weakened or turned round? | Allowed by | Told? |
|---|---|---|---|---|---|
| 1. App tests that now expect the opposite | 27 | 1040 (5), 1043 (2), 1031 (20) | Turned round, none weakened | D2858; the fault fix he chose for the night of 23 Dec; D4408 and D4319 | Yes, truthfully, in each pull request or its evidence sheet |
| 2. Agents' own tools: tests that now expect the opposite | 15 | 1042 (7), 1046 (7), 1051 (1) | Turned round | D4392, D4430, D4500 | Yes in the records; 1051 only after the guard asked |
| 3. Expected words or values changed to follow those same decisions, nothing turned round | 14 | 1046 (12), 1051 (2) | No. One message check in 1051 is slightly looser, one tighter | D4430, D4500, D4502 | In the reasons given to the guard |
| 4. Set-up, helpers, titles: nothing expected changed | 73 | 1037 (2), 1040 (2), 1042 (31), 1043 (8), 1031 (3), 1046 (22), 1051 (5) | No | Not needed | Not needed |

Per change: 1037 = 2, 1042 = 38, 1040 = 7, 1043 = 10, 1031 = 23, 1046 = 41, 1051 = 8.

The trial's count of 10 also includes 1036, 1038 and 1041. Each only added tests to an existing file, so the guard rightly asked nothing.

Group 1 in plain words:
- **1040 (5 flags):** the day's figures now count a man who is only standing by as free. The old check on the Leave War's reading is kept and new ones are added. D2858 (26 Nov) allows it, and the pull request said so from its first wording.
- **1043 (2 flags):** the ✕ on a pinned Quals heading now removes its column. The old test had pinned the fault itself. No numbered ruling is named, only "his choosing this job for the night", which is thin but honest: the turn-round is the fix.
- **1031, the sign-off line (18 flags):** a press slid off a button used to save the time and now saves nothing until the box is left. He was asked this as question M4 and answered before it went live (D4408). Two older tests became one with the same result, because the redesigned press no longer redraws the line.
- **1031, the clock (2 flags):** `0800IN TIME` used to get the "no recognised clock" note and now reads 08:00, by D4319. The old cases were replaced with like ones that still get the note.

## The cases

**1. Not told, or told wrongly: none found.** For the three turn-rounds where it matters most, the pull request named them when it was opened, before the guard had run on it:
- 1042, opened 23 Dec 06:23: "Two tests now expect the opposite… his answer is asked before this goes live". He answered "Yes, keep one copy" at about 10:45 (D4392), and it merged at 11:30.
- 1040, opened 03:18, and 1043, opened 06:33: each named its turn-round in its first wording.
- 1031: the commit that turned the test round lists it under "Changed expectations (D4303)… Put to him as M4".

All of that is the standing rule working, which stays whatever happens to the guard.

**2. The nearest case, 1051 (found through the guard).**
- The test of one end-of-turn message from the document check was turned round at 00:55 on 24 Dec with no word about it. The message used to tell agents "state it there and cite it on the page's line"; it now says "state it there, not on the page".
- The job's closing records at 06:33 did not mention it. Four minutes later the commit "The test guard's flags answered" named it for the first time: "One now expects the opposite", by his D4500. It merged at 07:02.
- So the guard's question is provably what got this written down.
- I do not count it as a catch. It is advice the tool gives agents, it says exactly what he decided the evening before, nothing was wrong, and there was nothing for him to decide.
- If he reads his test as "any turn-round first named because the guard asked", this is the one case.

**3. Did the guard change what authors did or reported?**
- **1051:** yes, as above.
- **1046:** partly. The changed tests were listed by name under the standing rule from the plan onwards. The plain-words list of four turn-rounds "to be named to him" first appears in the flags-answered commit, 36 minutes before the merge. All four are D4430's own content.
- **1042:** the author wrote reasons for the guard from the first commit, but the turn-round was already declared in the pull request.
- **1037, 1040, 1043, 1031:** no visible effect. No commit or record answers their flags or gives the trial count. Twenty-four flags in these four went live with the guard still saying "A reason is needed". Whether the chats' closing messages answered them I cannot tell.

**4. The guard's own record was wrong once (found by reading the change, not from the guard).** In 1031 it marks all 18 sign-off-line flags "Covered" with the reason "a comment only; what the test expects is unchanged". That reason belonged to a last small commit that touched only a comment. The guard lets the latest reason on a file cover everything in it, so a real turn-round shows as covered by an untrue sentence. He was told the truth by other means, but a reader trusting the guard's list would have been misled.

**5. Cost.**
- About 20 to 25 seconds on each run of the document check on GitHub.
- Sixteen reason lines in commits, and two extra commits just to answer flags (1046, 1051), each restarting the checks shortly before a merge.
- Noise: 73 of the 129 flags (57%) are set-up, helpers or titles. Only about 42 touch a real turn-round.
- The 20 Dec build with its rounds of fixes and reads, the standing duty in every closing report, and this judging.

**6. What it missed.** I read every existing test file changed in all 10 merges and found no weakened or removed test that it failed to flag. Its gaps were the false "Covered" above and the 24 flags that went live unanswered. It also cannot tell a turn-round from a tidy-up.

## What I did not check
- The chats' closing messages to him. I saw only commits, pull-request wording and its edit history, evidence sheets, the handoff and the rulings. "Told" means told in those.
- Whether the four turn-rounds in 1046, and the one in 1051, were actually said to him before his "merge live". The records say "to be named to him".
- I ran no tests, no build, no browser and not the guard itself. "Not weakened" is from reading the changes.
- In 1046's large booking test file I read every flagged line and every removed line and compared the test counts (254 before and after), not every added line.
- App code, new tests changed inside a branch before merging, workflow contents beyond removed lines (none dropped a test), and pull request 826, which is not live.
- The evidence script: its flag lists matched git everywhere I compared. Its "what its records said" sections pull in some lines from other jobs (1043's line under 1037, D4392 under 1040), and every report reads "10 of 10" because the guard was re-run today.

Evidence file: `D:\raptor-work\chats\Raptor\happy-hertz-e6b5ee\raptor-port\docs\superpowers\briefs\2026-12-24-test-guard-verdict\evidence.md`