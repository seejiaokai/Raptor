# A second helper clears each page: evidence sheet ([ASK-GATE], D4599, which restates D4596; chat 607, 26 and 27 Dec 26)

**Size of check: NONE for the app:** nothing under `raptor-port/src` changed, so no walk. **Risk of the code: high,** a guard before every chat's pages. Design, as built: `raptor-port/docs/superpowers/plans/2026-12-27-ask-gate-clearance-design.md`. The list it stands on: the sheet of 26 Dec beside this one.

## The test that decides (the brief's §3.2)
The page as he saw it on 26 Dec at 19:31, rebuilt from chat 600's commit `fff0a5c39f` (the copy chat 602 had kept was the mended one), every ruling marked "follows", the rulings as they stood that afternoon, in a folder of its own. What each reviewer opened was looked through; two that had come upon this chat's notes are not counted.

| The order | Reviewers counted | Held the page | Named the grey clock (D3964) |
|---|---|---|---|
| first | 4 (one of them started lean) | 4 | 1; the other three saw it and excused it by another ruling (D3502, a plain clock is grey) |
| with one line more: two rulings that pull different ways are both named, and the page must tell him | 3 | 3 | 3 |
| the last one: the same words on the rulings, the pictures' part new (the page opened in a folder laid out as he gets it) | 3 | 3 | 2; the third held it for three other breaks of his rulings and took the colour for told |

**To be read with it:** that line was written after seeing this case, and is worded for any two rulings; how often it helps on another page is not known. With it, six of six held the page and five of six named the clock: a miss is less likely, not ruled out. Every one also named things he had not found himself (D4290, D4569, a decision misquoted).

## What was run
| Check | Result |
|---|---|
| The clearance's first 27 tests, before the build | all failed |
| The tests now: clearance; the guard's whole file, the list's and the clearance's with it; the commands; the last three readers' own | 103; 279; 87; 26 pass |
| With his simpler rule (D4599) and the cures of its reads: clearance; the whole file; the commands | 128; 304; 87 pass; 21 of the first 111, and all eleven of the last, failed on the code before |
| **The page of 26 Dec once more, on the finished checker, by the line it prints** (`P-1b26df2c`, rulings later than that afternoon left out) | one fresh reviewer: held it, named the grey clock (D3964) and three more breaks, and wrote the words that put them right; 223,000 tokens, just under 3 minutes. With the earlier orders that carry the line on two rulings: seven of seven held it, six of seven named the clock |
| The replay on that code | 43 real pages through at the third sending, 2,472 real orders with none stopped by the clearance; no error; 0.4 s in the middle, 0.9 s the slowest page |
| Real pages of 14 days, each with a list and one helper's clearance | 55, all through at the third sending; no error; 0.3 s in the middle, 1.1 s the slowest |
| Real orders and messages to helpers of 6 days | 2,443: none stopped by the clearance, 32 as before by the list or a find; no error |
| Real reviewers' own logs and reports, fed to the guard | seven: each known for a reviewer, the order it read known, its word read, the page stays back |
| The whole round with a real helper: that page mended by the words of the third reviewer, the same helper sent on with the new order | its objection still stood on the new version; it looked again (about a minute, 20 steps), answered it and cleared it; the page then went through; one word changed after that, and it was stopped again (on the code before the second redesign; its log reads right on the new) |
| Cost, by chat 602's measure | one review about 0.012% of a week's use, 3 to 4 minutes; 66 pages a week about 0.8%, some of it spent on such reviews already (told him: about 1%) |

**Tests that now expect something else, on purpose:** p11 of the list's (a page with its list went in another chat; now once a second helper cleared it); by D4599: c3, c15, c24, c33, c37, c50, c65, c82, c86 and c99 (an objection to an earlier version is shown and no longer holds; every version gets the full check), c80, c81, c83 and c84 gone with the lock; c42 (a picture beside the page, not sent along, was shown to the reviewer as fine; now it holds the page: "page, pictures and list", D4596).

## The reads
| Of | By | Found | |
|---|---|---|---|
| the design, version 1 | a fresh Fable and a fresh Opus, blind | the same main fault: clocks and logs | whose word counts goes by the helper's first instruction |
| the code, `0c2c0a02e1` | a fresh Fable, two fresh Opus (one security); Astra on hold that evening (D4595) | 21 points, the worst: a list with D1 to D9 could never be cleared; a mender could clear its own page; a CLEARS that did not count wiped an objection | each tried by the host as a failing test, 20 tests, cured |
| those cures, `d0801a08b7` | the same three seats, fresh | 1 serious, 8 middling, the rest small; several cures held for one case and not its neighbour | four pieces redesigned by a fresh Fable (D4340), built by an Opus, 21 tests |
| the redesign, `9cc269bf2a` | Astra in both seats, on his word, and a fresh Opus with the security read | 10, 9 and 5 finds, many the same, each true as a failing test. The worst: a silent reviewer was asked for a version it had never seen; an answer on version 2 freed version 1; a browser could show it an older picture | the same kind of fault again, so a fresh Opus and a fresh Astra redesigned it, blind (D4597); the Opus design built, 25 tests more: the store keeps facts alone |
| the second redesign, `9459bb8034` | Astra in both seats and a fresh Opus with the security read, all new | 9, 10 and 6 finds, 19 different ones, all small to cure. Three are of the kind that came back twice already, an objection lost or lifted wrongly: a page whose inner title changes is not known for the same page; an answer after an objection joins a clearance from before it; an objection under a mistyped mark | the same fault after the second redesign: stopped, and put to him (D4597): he chose the simpler rule, "1", 27 Dec (D4599) |
| that rule, `b74e342a9b` | Astra in both seats and a fresh Opus with the security read, all new, told to count only what an ordinary day can meet | 13 points, none of the lock's kind; the worst: an objection lost when its report was sent back for a missing line | eleven cured (c112 to c117); a page over 64 MB cannot be published, and a helper that writes only after it honestly cleared spoils nothing |
| those cures, `f2556ca7b0` | Astra, two fresh sessions | 10 points, two of them the same; two were slips of the cures themselves (a script sent beside the page taken for the reviewer's own; a mistyped number held against another version) | eight cured (c118 to c122), one in the design's §8, point 15 (an old version put back and a wrong number copied twice) |
| those cures | Astra, two fresh sessions, and a fresh Opus | 9 different points; the worst: rulings named under a mistyped number lent to a newer version (Astra calls it serious, the Opus small), and a cure tried in the folder not known for its writer's (a slip of the cures) | six cured (c123 to c127), three in the design's §5 and §8, points 5 and 15 |
| those, `425f062c61` | the same Opus, on that patch alone: no fresh reader | 1 middling (`hold --to` did not know a page by the link the app gives), 1 rare | the first cured (c128, checked against a real link as well); the second left: a report that holds two versions, one under a wrong number, keeps the reasons in the other's file |
| the rule lines and the guide's | one fresh Opus | 8 points | all in |

## Helpers that start without the rule files ([HELPERS-LEAN-START], the brief's §4)
A helper type can leave them out (`omitClaudeMd: true` in `.claude/agents/<name>.md`; a chat already running does not see a new one, so the app's own `Plan` type, which starts so, stood in). The rulings that apply stood in the lean one's order. Tokens, then the cost weighed by price, in thousands.

| Job | With the rule files | Without | What each missed |
|---|---|---|---|
| its first call | 97,000 tokens | 53,000 | |
| a page review (the first order) | 235,000 to 255,000; 658 to 745 | 179,000; 479 | both held it; neither named the grey clock |
| a records fix | 197,000; 483 | 202,000; 525 | the lean one found two things more |
| a drawing | 383,000; 1,471; 10.8 minutes | 367,000; 1,123; 4.5 minutes | both found that he had settled the question already; the lean one said so at the page's top |

About a sixth cheaper over the three, one try each way: small. Bug checks, code reads, walks and high-risk work keep the rule files (told him). Using it, and the helper type itself, wait for his yes.

## What was not checked, and why
- **The guard in force in his app:** it loads from the main folder, so no chat meets it before "merge live". The first page of any chat after that is the proof, in its log.
- Whether a cleared page breaks no ruling: a helper can miss one too.
- The simpler rule with a real helper that comes back to a mended page: that round ran on the code before it. A first look by a real helper did run on the finished code.
- The last cures (c123 to c128) were read by the reader who asked for some of them, not by a fresh one; c128 by nobody but its writer, against its reader's own test.
- Codex, the cloud, pages a helper publishes, a picture, a PDF or a Word file sent by itself: outside it (the design's §8).
