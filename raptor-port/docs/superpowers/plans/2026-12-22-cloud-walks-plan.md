# [CLOUD-WALKS-2] — live walks on Claude's cloud machines (plan, 22 Dec 26)

His yes: "Set it up", 22 Dec 26; his words and the list he agreed: `raptor-port/docs/superpowers/briefs/2026-12-22-cloud-walks-his-words.md`.
What was tested, with its figures and limits: `OUTSTANDING.md` [CLOUD-WALKS-2]. Not built yet; read as an important plan first.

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
