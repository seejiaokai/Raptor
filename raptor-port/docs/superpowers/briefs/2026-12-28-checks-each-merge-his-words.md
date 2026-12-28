# The checks at every merge: his words and the measured facts (chat 631, 28 Dec 26)

Linked from the backlog item [CHECKS-EACH-MERGE]. A request and questions, no ruling yet: what he chooses is recorded when he answers.

## His words (28 Dec 26, afternoon, to chat 631)

> The problem I have now is that every time the app needs to go through a check, it requires about 17 to 18 minutes in order for it to check on GitHub. And that is actually already quite long. And in the future, if I go to a private repo, I lose the function of 20 GitHub machines. And each check will take 57 minutes. And every time before I merge, a full check is done. And after I merge, another full check is done. So the question is, do we need 2 full checks after one another? Did anything change? Second question I would like to ask is there any way we can cut down the number of checks required? Because 57 minutes is ridiculous. And then we can cut down the timing. Think about what we lose if we do that. Because this is slowing down my application development and I have a lot more things to build on the app. And what are these checks for? Can Fable and Astra help me think of a plan to fix this? My concern is that next time when this app is being actually used, I have to private my repo and I lose the function. But that will only happen once the entire app is created and developed.

## Measured 28 Dec 26, from GitHub's own records and the project's history

- **Did anything change between the two checks?** Of the 193 checks on `main` since 1 Nov 26, 191 tested exactly the files the merged branch already held (the merge's file tree equals the branch's); 2 differed. 13 of the 193 went red at least once, all 13 on identical files. Of those 13: eight passed when run again; three re-runs were cancelled unfinished; two were never run again. What each red test was about was not looked into.
- **Where the machine time goes** (the last 120 runs of the full check's workflow, 26 Dec 15:55 to 28 Dec 06:58 UTC): pull requests 92 full runs, 17,483 machine minutes, 84%; `main` after a merge 10 runs, 1,998 minutes, 10%; started by hand 5 runs, 1,223 minutes, 6%; 13 notes-only runs, almost nothing.
- **Why the 92 pull request runs started, by what changed since that branch's run before** (share of their minutes): app, test or check code changed, 35 runs, 39%; the same with `main` brought in, 20 runs, 23%; notes only, 15 runs, 16%; first run seen of the branch, 16 runs, 16%; only `main` brought in, plus notes, 6 runs, 7%.
- **24 of the 105 pull request runs failed.** Which were real faults and which unsteady tests was not looked into.
- **One full check, machines free** (run 52238553767, 28 Dec): 17 minutes start to end, about 200 machine minutes: unit tests 121 (its longest part 13.1), browser tests 63 (longest 9.2), Tracker 9, build and small checks 4. 1,621 unit test files, 74 browser test files.
- **When busy:** 57 minutes once (run 52216853592), 206 machine minutes, one part waiting 42 for a machine. GitHub gives a free account 20 machines at once, all chats together, and a Pro account 40 (docs.github.com, Actions limits, read 28 Dec 26); a full check wants 27.
- **Once private** (priced 12 Dec 26, `2026-12-12-pc-measure.md`): GitHub's machines are half the size and paid for, a Pro account's allowance covers about ten full checks a month; his own PC runs the full check free, 31.5 minutes measured that day, 23.6 with the parts side by side (one run). Neither has been measured on today's larger set of tests. So the 57 minutes is a busy day on the free machines, not a figure for a private project.
- GitHub's own merge queue is for projects owned by an organisation; his is a personal account (docs.github.com, read 28 Dec 26).

## His second message, the same afternoon (28 Dec 26, to chat 631)

> seems like github pro helps me accelerate the project for now. just to confirm 40 machines for public repo is unlimited usage right?

A lean and a question, not yet a decision: Pro would change D4631 (the free plan), recorded when he says he has taken it. Read on GitHub's own pages that day: use of the standard machines is "free and unlimited on public repositories"; a Pro account runs 40 jobs at once. The two planners' order was written before this message.

## His third message, the same afternoon (28 Dec 26, to chat 631)

> help me tell fable and astra too, that if i plan to buy the pro to accelerate the development, Now i can split the checks to even more machines to cut down the time. But also in the meantime we can think of how to shorten the time taken to do checks as what I mentioned earlier.

Passed to both planners. Pro is $4 a month (his picture of GitHub's page), not yet bought when he wrote. It reopens both halves of D4631 (the free plan; the longest test files not split): nothing is changed until he chooses from the plan.

## His later messages, the same afternoon (28 Dec 26, to chat 631)

> Are we able to split the 12 minute checks into smaller pieces too?

> so if we have pro, whats the estimated time eventually

> Pro is on, can the other chats make use of the benefits already? while we work on shortening the timing and priortise the areas we can skip checks

**GitHub Pro is on (28 Dec 26).** This ends the free-plan half of D4631. The rule is written with his answers to the plan's choices, at the end of this round of questions (D4172). Its other half (the longest test files not split) and D1089 (areas are not skipped) stand until he chooses; he has asked that what can be skipped comes first.

> ohh u are saying most of the checks found the fault elsewhere so far on our jobs?

**What the 24 failed pull request runs of 26 to 28 Dec caught** (read by chat 631 from each run's own record; sorted by the failing test's name and by what the branch changed next, so close, not proved one by one; the list: `D:/raptor-work/631/failed-24-runs.txt`): the project's own code rules, 8 (runs 51971454624, 51994395775, 51998155270, 52062614216, 52110144647, 52135115210, 52171757891, 52178837517); the app not as a test expects, about 8 (52102984647, 52158727380, 52164306538, 52174143261, 52191026628, 52193144813, 52205669930, 52216583655), most in the job's own part, one or two elsewhere (52164306538 the clearest: "Sort all", on a published-record job); probably an unsteady test, about 8 (51981164587, 51989200324, 52018703367, 52067014252, 52117836634, 52157600461, 52168030012, 52229254788).

> fable and astra can u review the questions

(After the four choices were put to him. A fresh Fable and a fresh Astra, apart; the order: `D:/raptor-work/631/review-order.md`.) GitHub ran 40 of the project's jobs at once that afternoon, from about 15:50: Pro is working.

## His answers (28 Dec 26, late afternoon, to chat 631)

Asked in between, both answered in the chat: *"actually whats the purpose of 2. like a full check again on the same files"* and *"is there anyway to split the longest chat to even shorter pieces?"* (told: about 8 minutes is the floor; start with Astra's smaller cut, then try Fable's, keep what is really faster without holding up the other chats, then measure what makes the slowest tests slow and come back to him).

> all as recommended

To the third version of the choices (`2026-12-28-checks-choices-v3.md`): **1 A, 2 B, 3 A, 4 A**, and the extras named there, which he was asked to refuse if he disagreed: the unsteady tests mended first, the two gaps closed, 30 minutes the least before the old version goes back, the two habits, and the order 1, the two safety rules (D4680, D4681), 4, 3.
