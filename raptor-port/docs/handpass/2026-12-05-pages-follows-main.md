# Bug check — the GitHub link follows `main`, a preview link per pull request with its own saved data (5 Dec 26)

[PAGES-FOLLOWS-MAIN] (his D3353, D3355, D3356) on `claude/al-traffic-lines-268`, pull request 910. Built by chat 292;
reads, fixes and walk round 3 by chat 293; the re-read, walk round 4 and this sheet by chat 294; his D3367 (the
clean-up replaced: opening a preview clears every other preview's test data), its reads, fixes and walk round 5 by
chat 295. The order:
`docs/bug-check-order.md`.

## Tier — FULL

The eight questions (§5): 1 money (OIL) — no, nothing is counted; 2 the published record — no, but the main link is the
place he reads it, and the publish step decides which build that link shows (a wrong or older build there is a wrong
record on his phone) — **yes**; 3 saved data — **yes**: every key, the tab store and the documents database of a preview
are renamed into its own space, and opening a preview clears every other preview's data (D3367); 4 a shared drawer — **yes**: one browser
store under one address holds the main link's and every preview's data; 5 a new gesture or mode — no; 6 a new surface —
no new screen (the preview link is the same app); 7 roles — no change to who may do what, but a preview's Admin → Users
and Admin → Data must not reach the main link's people — **yes, checked**; 8 the warning list — no. **FULL.**

## The applicable rulings

D3353 (the GitHub link always shows `main`, rebuilt by every merge), D3355 (Vercel builds `main` only), D3356 (each pull
request its own preview link; each link keeps its own saved data; the GitHub links are public), D343 (narrowed by D3356),
D56 (a problem only in data already stored is not a finding), D3362 (walkers are Sonnet; round 3's Opus walker was
started before it), D3367 (opening a preview clears every other preview's saved test data, never the main link's or
its own; nothing asks GitHub — it narrows D3356 and answers Q1, put to him by chat 294). No clash found.

## The roll-call (§6) — every place a link keeps something, and every path that publishes

| Place | Has it / must not | Seen and operated |
|---|---|---|
| The schedule's saved week (day notes, edits) | each link its own | rounds 1–2 scen. 1–6 (Chromium, WebKit, phone, desktop); round 4 scen. 1–3 |
| The sign-in and the tab's own notes (tab store) | each link its own | rounds 1–2 scen. 2, 5; round 3 scen. 7 |
| Inputs | each link its own | round 3 scen. 2 (the member's Inputs list); round 4 scen. 3 |
| The Leave War's store | each link its own | round 3 scen. 2 (bid and approval) |
| The Tracker's store | each link its own | round 3 scen. 1 |
| The documents database | each link its own (`raptor-docs`, `space:pr-<n>:raptor-docs`) | round 3 scen. 3 (Chromium; the test WebKit keeps no file) |
| View choices written straight to the browser (panel width, the Inputs month) | each link its own | round 4 scen. 4 |
| Undo / Redo | never crosses a link | round 3 scen. 4; round 4 scen. 1 |
| `?savefail`, `?nostore`, `?fresh=1` | confined to their tab and link | round 3 scen. 5–6 |
| The failed-download reopen note | reopens on its own link only, once | round 3 scen. 7 |
| Admin → Users on a preview | must not reach the main link's people | round 3 scen. 8 |
| Admin → Data's clear on a preview | must not clear the main link or another preview | round 3 scen. 8 |
| Two tabs open at once, one per link | never shows or saves the other's | round 4 scen. 1 |
| Leaving a link right after an edit | the edit stays with the link it was made on | round 4 scen. 2 |
| Another preview's data (D3367) | cleared when a preview opens, open or closed; never M's, never its own | round 5 scen. 1, 2, 4 (D3367's code); unit tests below. Rounds 2, 4, 4b, 4c walked the replaced closed-only rules |
| An old tab of a cleared preview | saves nothing more; its next start begins from the demo data | round 5 scen. 3; unit tests |
| A preview's documents drawer held open by another tab | lets go when the clean-up deletes it; start-up never hangs on it | round 5 scen. 5; unit tests |
| Two previews opened a moment apart | the later opening keeps its data, whichever was made first | round 5 scen. 7 (a), (b); unit tests |
| A preview on a full store | clears the previews opened before it at once; with no token it refuses its saves (the load-failure screen, as on any full store), never takes one later | unit tests only — walking it means filling his browser's whole allowance |
| The main link with no space | nothing installed, nothing renamed | rounds 1–3 (M throughout); unit test "set no space" |
| The plain-user round (D1557) on a preview | every page opens, no page error | round 3 scen. 9 |
| The main link's build (publish) | `main`'s checked commit, or newer notes only; never older, never unchecked | unit tests (`mainLinkGo`); live: the main link served (chat 293) |
| A preview's build (publish) | its own folder only, refused without its own space | unit tests; live `/pr/910/` served each pushed build (chat 293) |
| A closed pull request | its preview folder taken down, nothing else | unit tests; live after the merge (below) |
| Vercel | builds `main` only | unit tests (ignore script, project file); after the merge (below) |

## Sizing the walk (§7.0, `docs/walk-ledger.md`)

1. **Type:** G (saved data, a reload, undo) and H in part (Admin → Users on a preview). No new screen, mark or words.
2. **What only a walk could find:** whether the real browsers — Safari's engine on his iPhone above all — let the
   separation replace the store before the app reads it; whether any page writes past it (the Leave War, the Tracker,
   the documents database, view choices written straight to the browser, the tab store); what two links open at once in
   one browser do to each other. The unit tests cover the separation's own logic, the clean-up's answers and the publish
   decisions; the reads covered the code.
3. **The ledger:** G walks have found faults most often in orders around a reload and undo; no earlier walk had two
   builds sharing one store.
4. **The walk chosen:** a local site with the main build and three previews under one address (as on GitHub), Chromium
   and WebKit, desktop 1536 × 860 and phone 402 × 874 touch. Round 1–2 (chat 292): the core promise, sign-in, a moved
   tab, the raw store, the clean-up. Round 3 (chat 293, an Opus walker started before D3362): the other stores and
   modes. Round 4 (chat 294, a Sonnet walker): the five designed cases no round had walked, on the final code. The
   designs: Astra 20 and a fresh Fable 20 scenarios, blind (`superpowers/briefs/2026-12-05-pfm-scenarios-*.md`).
5. **After the walk:** the ledger row is added (below).

## The walks

A local site with the main build (M) and previews 1, 2 and 5 (P1, P2, P5) under one address, served by
`scripts/handpass/pfm-serve.mjs` (a missing path a 404); one browser context, one store, as on his phone. Pictures and
results under `docs/img/handpass/2026-12-05-pages-follows-main/`.

| Round | Built from | Walker | Scenarios | Runs | Result |
|---|---|---|---|---|---|
| 1 (chat 292) | the build of chat 292 | the host's script `pfm-walk.mjs` | 1–8: a day note per link through reloads, each link's own sign-in card, one tab moved between links, the raw store, the store's allowance (recorded) | Chromium desk, phone | 26 of 26 PASS (`results-chromium.json`, 12 pictures) |
| 2 (chat 292) | after the first fixes | `pfm-walk.mjs` | 1–9, adding 9: a closed preview's data removed when another opens (on the old "not found" rule) | Chromium and WebKit, desk and phone | 30 of 30 PASS in each engine (`round2/`, 24 pictures); an earlier WebKit attempt timed out on a slow press and was re-run whole |
| 3 (chat 293) | 23245e6ac | an Opus walker (started before D3362), `pfm-walk3.mjs` | Tracker; Leave War bid and approval; documents; Undo / Redo; `?savefail`; `?nostore` and `?fresh=1`; the failed-download reopen note across links; Admin → Users suspend and Admin → Data clear on P1; the plain-user round | Chromium and WebKit, desk and phone | Chromium 86 PASS, 0 FAIL; WebKit 81 PASS, 1 FAIL — a cancelled clean-up check on the phone when the tab moved away, which removes nothing (not a fault) (`round3/`, 188 pictures) |
| 4 (chat 294) | 89489a690 | a Sonnet walker, `pfm-walk4.mjs` | 1 two tabs at once (M and P1, swapped, two tabs of P1, two of M); 2 leaving right after an edit, Back / Forward; 3 an old tab left open (an input changed on M, P1, deleted on P2); 4 view choices (the board's side panel width, the Inputs month); 5 the clean-up on the old rule | Chromium desk, WebKit phone | Chromium 46 of 46 PASS, WebKit 44 of 44 PASS; the side panel's grip is not drawn at phone width, so 4's width ran on the desktop only (`round4/`, 57 pictures) |
| 4b (chat 294) | a3ef82bf3 | the same Sonnet walker, `pfm-walk4b.mjs` | the clean-up on the closing-note rule: (a) a 404 keeps; (b) the note removes (367 keys and the documents database, M, P1, P2 untouched); (c) other words keep; (d) a redirect keeps; (e) reopened and rebuilt keeps | Chromium desk, WebKit phone | (a)–(e) PASS in both (`round4/5b-*`) |
| 4c (chat 294) | c13e7b235 | the same, `pfm-walk4c.mjs` | (a)–(e) again on the newest build, and (f): P5 closed while P9's check hangs unanswered — P5 removed at 4.4 s (Chromium) and 5 s (WebKit), P9 kept, the hung check given up | Chromium desk, WebKit phone | 11 of 11 PASS in each (`round4/5c-*`) |
| 5 (chats 295–296) | f7b5839e2, then 040bd9be5 | a Sonnet walker (first run), the host (second), `pfm-walk5.mjs` | 1 opening a preview clears the others, never M's or its own, through two reloads; 2 a preview switched back to starts from the demo data; 3 an old tab of a cleared preview saves nothing, its reload starts clean; 4 the main link clears nothing; 5 the documents drawer of a cleared preview deleted; 6 the plain-user round on P1 (Edit Schedule, the board, Inputs, the Leave War, each kept after a reload); 7 two previews opened 2 s apart — the later keeps its data, (a) with a new token, (b) with an older one | Chromium desk, WebKit phone | first run: every clearing and keeping check passed; 4 FAILs all the script's (a walk-only cookie aid on a blank page; a double press on the phone's open day). Second run, the script fixed: Chromium 44 of 44, WebKit 43 of 43 PASS (the board's width grip not drawn on a phone) (`round5/run2-040bd9be5/`, 57 pictures). 6fa8a4d70 changes only a start with no token, which no scenario reaches |

The host opened the pictures that decide: round 3's Leave War pair (P1 shows the leave on Ranger 15 Dec, his balance
11.5; M keeps 12.5); round 4's M after P1's three edits, Undo, Redo and a reload (M shows only its own note, "A-EDIT"),
and P1 reached by Back on the phone (only its own note and row, "LEAVE-P1-NOTE", "TWO-P1"); round 4c's (f) on the
phone (P1 on its own note, "CLEAN-P1", no error while the clean-up ran — the removal itself read from the raw store,
`results-5c-webkit.json`).

## Cases carried by a test (§7.0)

| Case | Test | What it proves |
|---|---|---|
| A preview's keys under its own prefix; the main link's untouched | `src/storage/dataspace.test.ts` "writes under its own prefix…" | the renamed store on a real page |
| Count, list and clear only its own keys | "counts and lists only its own keys…", "clear() empties only its own space…" | a scan or a clear never meets another link |
| A key list rebuilt after another tab's write | "a key list it cached is rebuilt…", "a storage event from another tab…" | two tabs of one link stay in step |
| The documents database under the space | "opens and deletes only under the space…" | the drawer cannot cross |
| A browser that refuses the swap | "leaves a store the browser refuses…", "refuses to start…" | the app falls back to memory, never runs on the main link's store |
| The clean-up (D3367) | "clears every other preview — open or closed — and never the main link…", "…without indexedDB's list…", "removes the cleared preview's token before its keys", "the preview clears the others a few seconds after it starts, and asks GitHub nothing" | every other `pr-<n>` cleared (pr-12 beside pr-1), M's and its own kept, no question to GitHub |
| An old tab of a cleared preview | "an open tab of a cleared preview saves nothing more…", "a start with no token throws away…", "a start that finds its token keeps its own data…" | no half store, whatever the order of tabs |
| The documents drawer | "closes on another tab's delete…", "an open that never answers is given up…" | the clean-up's delete never waits on an old tab; start-up never hangs (both failed on the old drawer code) |
| The workflow asks GitHub nothing | `pages-publish.test.mjs` "no step asks GitHub about a pull request (D3367)…", run as GitHub runs each step | a close removes the folder whole, nothing left |
| The separation loads first | "main.tsx imports it before anything else" | nothing reads the store before the swap |
| The main link sets no space | "set no space, so the boot module changes nothing" | the main link is as before |
| The publish slots | `scripts/pages-publish.test.mjs` (8 tests) | main at the root, previews in their own folders, none wiping another; two publishes racing; the main link's decision; bytes kept |
| Vercel `main` only | `scripts/vercel-ignore.test.mjs` | a branch skips, `main` builds |

## The model reads

| Read | Who | Result |
|---|---|---|
| Code, whole (chat 293) | Astra, a fresh Opus, a fresh Fable — blind | findings fixed red-first in one commit; Astra's "pushes do not build Pages" not reproduced (the live preview served each pushed build) |
| Guides (chat 293) | Astra, a fresh Opus — blind | fixed across the rules and steps |
| Narrow re-read of 78a3b098c (chat 294) | a fresh Opus; Astra — blind (`…-pfm-reread-{opus,astra}.md`) | 3 and 4 findings, overlapping on two; all reproduced; fixed red-first in e2ce6a71e |
| Second re-read, of e2ce6a71e | a new fresh Opus; Astra — blind (`…-pfm-reread2-{opus,astra}.md`) | Opus 2, Astra 3 and a hollow test; all reproduced; fixed red-first in 8dab11df0 and cb216f853 |
| Third re-read, of 8dab11df0 and cb216f853 (chat 294) | a new fresh Opus; Astra — blind (`…-pfm-reread3-{opus,astra}.md`) | Astra 3, Opus 3, all on the closing-note design; that design bred faults in three rounds, so the question was put to him and his D3367 replaced it whole. Their one finding outside it (Astra F1, Opus F3: a re-run of an old run can leave a preview a build behind) is filed, [PFM-RERUN-OLD] |
| Short re-read of D3367's build, 0f6b93f83 (chat 295) | a fresh Opus; Astra — blind (`2026-12-06-pfm-reread4-{opus,astra}.md`) | Opus 2, Astra 3, two shared: all reproduced (Astra ran F2 and F3 in memory; the host's drawer tests fail on the old code); fixed red-first in 471852dc9 |
| The fix's narrow re-read, 471852dc9 (chat 295) | a fresh Opus; Astra — blind (`2026-12-06-pfm-reread5-{opus,astra}.md`) | Astra 2, Opus 4, two shared: all fixed red-first in 0ac2bb83a (chat 295) |
| Third short read, 0ac2bb83a (chat 296) | a fresh Opus; Astra — blind, exported copies (`2026-12-06-pfm-reread6-{opus,astra}.md`) | Opus 3, Astra 3, one shared (the clean-up ordered previews by when each was first MADE: a preview reopened a moment after a newer one was cleared in use); all reproduced as failing tests (8); fixed red-first in f7b5839e2 |
| Fourth short read, f7b5839e2 (chat 296) | a fresh Opus; Astra — blind (`…-pfm-reread7-{opus,astra}.md`) | Astra 1, Opus 2, one shared — both on a nearly full store; reproduced, fixed red-first in 040bd9be5 |
| Fifth short read, 040bd9be5 (chat 296) | a fresh Opus; Astra — blind (`…-pfm-reread8-{opus,astra}.md`) | Astra 1, Opus 1, both through the token taken late on a first save — its third round of faults; a guardrail in its place (6fa8a4d70): a tab with no token refuses its saves as a full store does, takes none later, clears nothing; both readers' orders written as tests that failed on 040bd9be5 |
| Sixth short read, 6fa8a4d70 (chat 296) | a fresh Opus; Astra — blind (`…-pfm-reread9-{opus,astra}.md`) | Astra 1, Opus 1, the same: a tab with no token never reaches the "Not saved" band — start-up's first save is refused and the app stops on its load-failure screen, as on any full store before this change; the code's notes said otherwise and are corrected; the screen's "Check the connection" words filed, [FULL-STORE-BOOT-WORDS]. Astra's larger fix (a memory store for such a tab) not taken: more moving parts for a corner that needs his whole browser allowance full |
| D3362's pairs (D2256, D787), D3244 | a fresh Opus (`…-pfm-pair-d3362-opus.md`) | PASS both: nothing either still required is lost; both archived and marked. Two older lines cite D787 and read slightly stronger than D3362 (the bug-check order's "no Opus walker is started", the overnight skill's "the walkers Sonnet 5.5"): right in substance, each a working guide or skill whose change needs his word — left, named in the handoff |

## What was NOT walked, and why

- The live publish on GitHub (a merge moving the main link, a close taking a preview down, two publishes at once):
  carried by the unit tests and checked live after the merge — a walk on his PC cannot make GitHub publish.
- A store filled to its limit by many previews (Fable 1): the reason for the clean-up, Q1; the walk recorded the
  allowance only (round 1 step 7). Walking it means filling his browser's whole allowance — not done.
- Documents in WebKit: Playwright's WebKit keeps no file; walked in Chromium.

## Gates

GitHub's full run on 040bd9be5 (pull request 910): unit, geometry, the Tracker smoke, the build, the code check, the
docs guard and the secrets scan — every job PASS. On his PC (chat 296): `npm run build` through the lock PASS on
0b57aa3f4 and f7b5839e2; `src/storage/dataspace.test.ts`, `src/ui/docviewer.test.tsx`, `src/state/docs.test.ts` 62 of
62 on 6fa8a4d70; the code check, no new finding. GitHub's run on 6fa8a4d70 follows its push.

## What the check found, and each disposition

Every finding below was reproduced by the host (a failing test, or the code traced) before it counted, and fixed with
a test that failed first. None came from the walks: every walk scenario passed.

| Found by | What would have gone wrong | Fix |
|---|---|---|
| Opus re-read F1, Astra re-read 2 | the closing job fetched one of the two files it runs; every closed preview would have stayed up for good, its saved data never cleaned | the job fetches both; a test checks every publishing job fetches all it imports |
| Astra re-read 1 | an open pull request turned notes-only has its preview taken down; another preview's clean-up read the missing page as closed and erased its saved work | a closing note, `pr/<n>/closed.txt`, is the one sign of "closed"; a missing page, redirect, error or other words remove nothing |
| Opus re-read F3, Astra re-read 4 | an older check's re-run could replace a waiting merge's main-link run and publish nothing: the main link one merge behind | a run whose own commit says no asks again with the newest checked commit (tested by running the step) |
| Opus re-read F2 | a code file renamed into a notes path counted as notes: the main link could publish an unchecked app change | the old name is read too |
| Astra re-read 3 | notes changed and changed back left the comparison empty: the main link behind | the same contents (git's tree id) as the checked commit publishes |
| Opus re-read 2 F1 | a failed lookup prints GitHub's error text; two alike read as "the same contents": an unchecked app change published | only a real 40-character id counts; a lookup kept only on success (tested through the step in bash) |
| Opus re-read 2 F2 | a reopened pull request kept its closing note until it rebuilt — for good if the build failed — so its data could be erased | a reopen takes the note down first |
| Astra re-read 2 #1 | a "closed" answer held behind a hung check could be acted on after a reopen | each answer acted on as it comes; a check given up after 8 seconds |
| Astra re-read 2 #2 | a re-run of an old run could write a note over a reopened preview, take a closed one's away, or put an older build back | every change to a preview's folder asks GitHub the pull request's state now; a failed lookup changes nothing |
| Astra re-read 2 #3 | a build carrying its own `closed.txt` would read as closed | the publish step refuses it |
| His D3367 (chat 294's question, after the three rounds above) | the closed-only clean-up kept breeding faults | replaced whole: opening a preview clears every other preview's test data; the closing note, the reopen step, the pull-request lookups and the closed check taken out (0f6b93f83) |
| Astra re-read 4 F2, Opus re-read 4 F2 | a tab of a preview left open when another cleared it kept saving into the cleared space: its next start mixed fresh demo data with the old tab's records | a token per preview, removed first by the clean-up; a tab whose token is gone saves nothing; a start with no token begins clean |
| Astra re-read 4 F3 | the "cleared" mark, written after the keys, could fail on a full store: no sign the space was cleared, a half store kept | the token is removed, never written, by the clean-up — a removal never fails |
| Astra re-read 4 F1, Opus re-read 4 F1 | a preview reopened while an old tab of it still held its documents drawer hung on the loading claw for good | the drawer lets go when another tab deletes it and never reopens; start-up stops waiting after 10 seconds and goes on without it |
| Astra re-read 5 F1, Opus re-read 5 F3 | the 10-second limit was on the drawer's open itself: a slow but healthy phone, the main link's too, kept no document for the whole session, without a word | only start-up's wait is limited; the open goes on, its files load late and a save made meanwhile goes through |
| Astra re-read 5 F2, Opus re-read 5 F1 | the "closed drawer drops a save" test passed with that line taken out | the test's stand-in refuses a closed connection, as a browser does, and checks no write |
| Opus re-read 5 F2 | a tab a full store refused a token saved on with no token once room was freed; its next start threw the work away | it takes a token on its first save once there is room |
| Opus re-read 5 F4 | two previews opened a moment apart (or a phone holding back a tab's timer): the older one's late clean-up cleared the newer one, in use | a tab already cleared clears nothing; no tab clears a preview opened after it |
| Opus read 6 F1, Astra read 6 F1 | "opened after" was read from when each preview was first made: a preview made earlier but reopened a moment after a newer one was cleared while in use, the older opening keeping its data | every start, a reload included, stamps `space-open:pr-<n>`; the clean-up never clears a preview opened after it started, re-checking its own token after the database list |
| Opus read 6 F2 | two tabs of one preview started on a full store: once room came, one tab's saves were dropped all session | a start on a full store clears the previews opened before it at once, so its token fits |
| Astra read 6 F2 | a documents drawer slow to open filled the cache late, but an open document window still said "No document on file" | the late fill tells the screens (the app's notify, wired in start-up) |
| Opus read 6 F3, Astra read 6 F3 | the slow-drawer test held only the save half | a test that the late drawer's stored files reach the cache (fails with the fill taken out) |
| Astra read 7, Opus read 7 F1 | a token taken late carried its save's time: two previews spared each other | the token carries its tab's start (later replaced by the guardrail below) |
| Opus read 7 F2 | a reload whose stamp a full store refused was ordered by its token's old time and cleared in use | a refused stamp clears the previews opened before it, then is written again |
| Astra read 8 F1, Opus read 8 F1 | the token taken late, after both clean-ups, brought an older preview's data back, or outranked the newest opening | the guardrail: no token taken late — a tab with no token refuses its saves (the app stops on its load-failure screen, as on any full store), clears nothing; a reload with room starts normally |

**Lessons (§7.11):** none — no fault reached him; every one was caught by a reader before his look.

**For him:** Q1 answered by his D3367. Filed for later: [PFM-RERUN-OLD].

**Walk:** rounds 1–5, Chromium desk and WebKit phone, one shared store; round 5 on 040bd9be5, 44 of 44 and 43 of 43
PASS, pictures in `docs/img/handpass/2026-12-05-pages-follows-main/round5/run2-040bd9be5/`. Reads: every one done (the sixth, of
6fa8a4d70, answered by corrected code notes and [FULL-STORE-BOOT-WORDS]); none owed.
