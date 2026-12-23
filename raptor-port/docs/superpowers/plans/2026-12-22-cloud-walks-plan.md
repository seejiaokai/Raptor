# [CLOUD-WALKS-2] — live walks on Claude's cloud machines (plan, 22 Dec 26)

His yes: "Set it up", 22 Dec 26; his words and the list he agreed: `raptor-port/docs/superpowers/briefs/2026-12-22-cloud-walks-his-words.md`.
What was tested, with its figures and limits: `OUTSTANDING.md` [CLOUD-WALKS-2]. Not built yet; read as an important plan first.

**Read 22 Dec 26 by a fresh Fable and a fresh Opus, blind: both "sound with changes"** (`raptor-port/docs/superpowers/briefs/2026-12-22-cloud-walks-plan-reads.md`).
Where the next section and the rest differ, the next section wins. Put to him before anything is built.

## After the reads — the plan as it now stands
1. **Heavy checks first.** 262 of them held the PC about 300 minutes on 22 Dec, just over a minute each, though D3994 sends
   them to GitHub first. Find which could have gone there and why they did not; make the launcher say so. Both readers
   expect this to free the PC more than cloud walks, at no cost.
2. **Then a small trial, not a standing rule:** one ruling that narrows D4008, D4009, D1797, D3993 and D3997 for five walks;
   they are restated only at "keep". One section in `walk-scripts.md` holds the table, the order and the checks below; a
   pointer at the sizing step (`bug-check-order.md` §7.0 and the checklist), where walkers are assigned; one line on the
   general page. The two guide readers and his "merge live" as usual. The other documents wait for "keep".
3. **Only from a chat open on his screen, not driven from another device.** First test a start from a chat off screen. Refused
   starts are counted by cause and walk on the PC; only a start accepted and then failed counts against the trial. Whether
   chats may use one-time cloud tasks is asked again only if the trial shows cloud walks are worth it.
4. **Known long, go at once; unknown, wait 5 minutes** (his question, 22 Dec: can a chat know the wait is over 5 minutes and
   start straight away?). Past times alone cannot tell: since 14 Dec 50 of 578 heavy checks ran over 5 minutes, about 757
   minutes in all, and the same command's history foretold only 6 of them, wrongly calling 2 short ones long — most long ones
   were commands never run before. So a heavy check states its expected minutes when it starts (its chat knows it is a wide
   run; a run of about 50 test files or more took 9 to 10 minutes), shown to whoever waits, and corrected by its history where
   there is one. Expected over 5 minutes, those ahead in the queue counted: the cloud at once. Unknown, or past what it said:
   wait on the PC, then the cloud once 5 minutes are up. No "unknown goes to the cloud". The hint prints once, about the fifth minute, never at the first second, and tells a walker to tell its host.
5. (Set aside 22 Dec by his "no limit to the cloud walk for now", D4367.) **One cloud walk a chat** (two when both walkers of a medium- or high-risk walk go there), in place of three across all
   chats, which nothing can count.
6. **Every picture comes back**, with the step log, on the throwaway branch: D3391 stands whole. The host copies them to D,
   checks the count, then deletes the walker's branch and any spare branch, never the job's own.
7. **The order names** the full commit, the environment "raptor", the clock offset UTC+08:00, the scenarios and files it needs,
   and always builds. The host accepts a report only with the commit, bundle name, app date, browser version, model and
   thinking level, every scenario PASS / FAIL / NOT DONE, an end line and a matching picture count. Otherwise: NOT WALKED.
8. **Fit, wrapping and exact looks** are marked at sizing, reported NOT DONE by a cloud walker, and done on the PC before the
   `Walk:` line. A find that will not reproduce on the PC is written "cloud only", never dropped.
9. **The host sets a timed check** that reads the cloud chat; no report within 60 minutes is NOT WALKED.
10. **The first Opus signs off wherever it walks; the second never does** (D4365). When he goes back to Sonnet, ordinary walks
    stay on the PC until a cloud chat is shown to start on Sonnet.
11. **The trial stops** on any fault later found, by anyone, in something a cloud walker passed. Before the first real walk:
    check whether such a chat carries his connectors.
12. Also owed: the open chats told; the four test branches deleted (pictures on D); full tests to GitHub stays his rule.

## The aim
Several chats share his one PC. A heavy check keeps every walk out, and walks wait. He wants more running side by side, free.
Not the aim: moving chats, Astra, builds or tests; nothing in the app changes.

## What is known
- A cloud chat builds, drives and photographs the app at desktop size. On an old build with four known faults the PC walk
  found 4, two cloud walks 4 and 3 (one more in a related form). All three were Opus 5.6, high. One area, one test.
- About 4 minutes to start; walks of 13½ and 18½ minutes, against 21 on the PC after 3½ minutes' wait.
- A phone walk ran there (WebKit, after two download addresses were allowed in the environment "raptor", about 30 s of
  setup each time). Swipes and drags by finger: not tried. WebKit's driver cannot swipe on the PC either; Chromium's touch
  input does both there.
- Lettering differs from his PC's (and his PC's from his iPhone's), so wrapping differs.
- The app's start (`start_session`, target "cloud") was refused while he drove the chat by Remote Control, and could not
  list his environments while the chat was not on screen. It cannot choose a model. Started chats came up on Opus 5.6, high.
- A cloud chat starts from the asking chat's pushed branch, pushes to a branch it is given, and is a public branch.
- It uses the same weekly allowance as everything else. A cloud walk's own cost was not measured.
- PC figures: 896 walk scripts since 18 Dec, half under 21 s, nine in ten under 75 s. Heavy checks held the PC about 300
  minutes on 22 Dec up to about 9 pm.

## Which walk goes where
| Walk | Where |
|---|---|
| A finished desktop script | as now (D3993): the PC, or GitHub's Windows machines past about 2½ minutes' wait |
| Desktop fit, wrapping, exact looks | the PC |
| Medium or high risk: the second Opus walker (bad data, the last button, what was saved) | the cloud, beside the first on the PC, even when the PC is free |
| Any other live walk, desktop or phone: PC free within about 5 minutes | the PC |
| … the wait longer or unknown | the cloud |
| Several due at once | one on the PC, the rest in the cloud, at most three there at a time across all chats |
| The start refused, or he is driving the chat from another device | the PC |
What fits on a phone is settled by his look on his iPhone. Finger swipes and drags stay on the PC if test 3 fails there.
Walkers are Opus until he says to go back to Sonnet (D4365).

## How a cloud walk runs
1. The host commits and pushes the job's branch. If that branch has an open pull request with checks running, it does not
   push (D151): it sends the walk from a spare branch at the same commit.
2. The host starts it with a fixed order: fetch the commit, build (or take a frozen build), book nothing on the PC, walk
   blind to other walkers' results, end every browser from inside its script.
3. The walker pushes its report and only the deciding pictures (at most 30) to its own branch. No pull request, no `main`.
4. The host copies them to `D:/raptor-work/<chat>/walks/…`, checks the count, opens the deciding pictures, reproduces every
   find on the PC, then deletes the walker's branch. D3391 is unchanged.
5. The ledger row says where each walker walked, and what each alone found.

## What is built
1. **The rule** (one ruling restating D4008, D4009 and D1797, narrowing D3993's live and phone part), and the lines that
   state it on the general page, `shipping.md`, `shipping-steps.md`, `walk-scripts.md`, `how-we-work-when-needed.md`.
2. **The reminder:** when a live walk asks for a place on the PC and must wait, the WAIT line of `scripts/pc-places.mjs`
   also says to consider the cloud, naming the guide's section. Words only: no counting, no refusal. A failing test first.
   Scripts of a few seconds print the same line, so it must not push them to the cloud (open point 2).
3. **The order's template** in `walk-scripts.md`, from the one used on 22 Dec.
4. **Counting at most three:** the host lists the walk branches on GitHub before starting (open point 3).

## The trial
The first five cloud walks, at least one a phone walk with swipes and drags. For each: finds, misses against the PC walker
where there is one, time to start, length, allowance before and after, anything refused. Then he is asked: keep, change, stop.
Stop early if a cloud walk misses a serious fault its PC partner found twice, or a start fails three times running.

## Open points for the readers
1. Is the split right? Would it help him as much simply to stop heavy checks running on the PC (D3994 says GitHub first)?
2. How does the reminder tell a live walk from a 20-second script, or should it say nothing for a script?
3. Is a limit of three across all chats worth keeping by hand, or is one per chat simpler?
4. A walk of unmerged work puts it on a public branch, as every pushed branch already is: is anything new exposed?
5. What would make a cloud walk look passed when it was not?
