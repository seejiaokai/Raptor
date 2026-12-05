# Bug check — the GitHub link follows `main`, a preview link per pull request with its own saved data (5 Dec 26)

[PAGES-FOLLOWS-MAIN] (his D3353, D3355, D3356) on `claude/al-traffic-lines-268`, pull request 910. Built by chat 292;
reads, fixes and walk round 3 by chat 293; the re-read, walk round 4 and this sheet by chat 294. The order:
`docs/bug-check-order.md`.

## Tier — FULL

The eight questions (§5): 1 money (OIL) — no, nothing is counted; 2 the published record — no, but the main link is the
place he reads it, and the publish step decides which build that link shows (a wrong or older build there is a wrong
record on his phone) — **yes**; 3 saved data — **yes**: every key, the tab store and the documents database of a preview
are renamed into its own space, and a clean-up removes a closed preview's data; 4 a shared drawer — **yes**: one browser
store under one address holds the main link's and every preview's data; 5 a new gesture or mode — no; 6 a new surface —
no new screen (the preview link is the same app); 7 roles — no change to who may do what, but a preview's Admin → Users
and Admin → Data must not reach the main link's people — **yes, checked**; 8 the warning list — no. **FULL.**

## The applicable rulings

D3353 (the GitHub link always shows `main`, rebuilt by every merge), D3355 (Vercel builds `main` only), D3356 (each pull
request its own preview link; each link keeps its own saved data; the GitHub links are public), D343 (narrowed by D3356),
D56 (a problem only in data already stored is not a finding), D3362 (walkers are Sonnet; round 3's Opus walker was
started before it). No clash found. One reading put to him as Q1: the clean-up of a closed preview's data (below).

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
| A closed preview's data | removed only on a plain "not found"; never M's, its own, an open one's | round 2 scen. 9 (old code); round 4 scen. 5 (final code); unit tests below |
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
| The clean-up's answers | "removes only a preview GitHub answers 'not found' for…", "a check that throws…", "only a plain 'not found' counts as gone…" | a redirect, a server error, offline: nothing removed |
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
| Third re-read, of 8dab11df0 and cb216f853 | a new fresh Opus; Astra — blind | READS3_PLACEHOLDER |
| D3362's pairs (D2256, D787), D3244 | a fresh Opus (`…-pfm-pair-d3362-opus.md`) | PASS both: nothing either still required is lost; both archived and marked. Two older lines cite D787 and read slightly stronger than D3362 (the bug-check order's "no Opus walker is started", the overnight skill's "the walkers Sonnet 5.5"): right in substance, each a working guide or skill whose change needs his word — left, named in the handoff |

## What was NOT walked, and why

- The live publish on GitHub (a merge moving the main link, a close taking a preview down, two publishes at once):
  carried by the unit tests and checked live after the merge — a walk on his PC cannot make GitHub publish.
- A store filled to its limit by many previews (Fable 1): the reason for the clean-up, Q1; the walk recorded the
  allowance only (round 1 step 7). Walking it means filling his browser's whole allowance — not done.
- Documents in WebKit: Playwright's WebKit keeps no file; walked in Chromium.

## Gates

GATES_PLACEHOLDER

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
| THIRD_FINDINGS | | |

**Lessons (§7.11):** none — no fault reached him; every one was caught by a reader before his look.

**For him:** Q1 — whether a closed pull request's preview data should be removed from his phone automatically (the
clean-up rests on a reading of D3356).
