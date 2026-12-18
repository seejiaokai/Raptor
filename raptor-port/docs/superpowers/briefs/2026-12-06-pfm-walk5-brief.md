# [PAGES-FOLLOWS-MAIN] — walk round 5, the walker's brief (chat 295, 6 Dec 26)

You are the walker (Sonnet, his D3362). You drive the running app in a real browser and report what you saw, with
pictures. You never change app code and never decide a finding is not real — report it; the host reproduces every one.
Read first: `raptor-port/docs/walk-scripts.md` §3 to §7 (how a walk script is written, its traps).

## Read this first — what changed since this brief was written (chat 296, 6 Dec 26)

The code under walk is commit 0ac2bb83a or later. Two fixes changed the design below, and the script
`raptor-port/scripts/handpass/pfm-walk5.mjs` has been brought up to date by the host (chat 296) — it EXISTS now; run
it, do not rewrite it. Fix only what stops it running (a selector, a wait), and name every such change in your report.
- **No `space-cleared:` mark any more.** Each preview holds a token `space-live:pr-<n>`; a cleared preview is one whose
  token is GONE (and whose keys are gone). Wherever this brief says a mark is "set", read "the token is gone"; where it
  says a mark is "gone", read "a fresh token is there".
- **Scenario 3 has no half store now:** tab A's second note "P5-AFTER", typed after P5 was cleared, is DROPPED — P5's
  keys stay empty until A reloads, then hold only the fresh demo's.
- **Scenario 7 is new — two previews opened 2 s apart; the one opened later must keep its data.** (a) the later one
  starts with a new token; (b) it starts with an OLDER token than the first one. The script drives both.
- **Each start, a reload included, also stamps `space-open:pr-<n>`** (chat 296's fix): neither M's key nor a token. The
  clean-up never clears a preview opened AFTER the tab doing the clean-up started — so in scenario 7 the later opening
  keeps its data both ways.
- The `walkhold` cookie (scenarios 4 and 5's set-up only, and 7's) is accepted; say in your report where it was on.
- Run it: from `raptor-port/`, `node scripts/handpass/pfm-walk5.mjs docs/img/handpass/2026-12-05-pages-follows-main/round5`
  (all engines, all scenarios); one engine or scenarios: add `chromium 1,7`.

## What is being checked

His D3356: every GitHub link keeps its own saved data — the main link `/Raptor/` (M) and each pull request's preview
`/Raptor/pr/<n>/` share ONE browser store (one address); a preview build keeps every key under `space:pr-<n>:` and its
documents database under `space:pr-<n>:raptor-docs`. **New, his D3367: opening a preview clears every OTHER preview's
saved test data — never the main link's, never its own; a preview switched back to starts again from the demo data.**
Built: 4 seconds after each start (a reload included) a preview removes every other preview's keys and documents
database and leaves a mark `space-cleared:pr-<m>`; a preview that starts with its own mark throws away whatever it holds
(an old tab of it may have saved more after it was cleared) and starts from the demo data. Nothing asks GitHub anything.

## Set-up (do this exactly)

1. Take the checks lock before building, and release it the moment your last run ends, pass or fail, from the
   project's top folder: `node raptor-port/scripts/gatelock.mjs take "claude/al-traffic-lines-268 — pfm walk 5"` /
   `node raptor-port/scripts/gatelock.mjs release`. If it is held by another chat, wait and check again every few
   minutes — never build or run while another holds it.
2. Build four bundles from `raptor-port/` of THIS checkout, in Git Bash with `MSYS_NO_PATHCONV=1` set:
   - main: `npm run build -- --base /Raptor/` → copy `dist/` to `D:/rr/295site/`
   - previews 1, 2, 5: `VITE_DATA_SPACE=pr-<n> npm run build -- --base /Raptor/pr/<n>/` → copy `dist/` to
     `D:/rr/295site/pr/<n>/`
   Check each preview's bundle carries its space (`grep -l 'pr-<n>' D:/rr/295site/pr/<n>/assets/index-*.js`). Record the
   commit you built (`git rev-parse --short HEAD`).
3. Serve with `raptor-port/scripts/handpass/pfm-serve.mjs` on port **4375**. Copy `pfm-walk4.mjs`'s helpers into a new
   script `raptor-port/scripts/handpass/pfm-walk5.mjs`; do not change the earlier scripts.
4. Sign in as `ad` / `a` (admin). Browsers: Playwright's Chromium at a desktop (1536×860) and WebKit at a phone (402×874,
   touch). One browser context for all links (one store, as on his phone). Read the raw store from a page that runs no
   app (as the earlier scripts do), never write it to make a change.

## The scenarios — each with a picture of the moment that decides it, and a PASS / FAIL line

Make every change with the app's own controls. Before and after each scenario, record the raw store's key counts per
link (M's plain keys, `space:pr-1:`, `space:pr-2:`, `space:pr-5:`) and every `space-cleared:` key.

1. **Opening a preview clears the others, never M's or its own.** On M type a day note "MAIN-NOTE" and reload — kept. On
   P5 type "P5-NOTE", on P2 "P2-NOTE"; reload each — kept (P2 opening may clear P5: record what you see). Then open P1,
   type "P1-NOTE", wait 15 seconds. EXPECT P2's and P5's keys gone, `space-cleared:pr-2` and `space-cleared:pr-5` set;
   M's keys and "MAIN-NOTE" untouched; P1's own note kept, also after two reloads of P1 (its own clean-up never clears
   itself).
2. **A preview switched back to starts again from the demo data.** After 1, open P5. EXPECT the demo week with no
   "P5-NOTE", signing in works, no warning band, no page error; `space-cleared:pr-5` gone. Then wait 15 s: P1's data is
   now cleared (P5 opening clears it) — record it; M still untouched.
3. **An old tab of a cleared preview (the half store).** Tab A on P5 with a day note "P5-OLD-TAB" saved. Tab B: open P1
   and wait 15 s (P5 cleared while A stays open). In tab A, without reloading, type another day note "P5-AFTER" (it saves
   again into the cleared space). Then reload tab A. EXPECT P5 starts again from the demo data — neither "P5-OLD-TAB" nor
   "P5-AFTER", the week drawn whole, no error, no warning band; the raw store's `space:pr-5:` keys are only the fresh
   demo's.
4. **The main link never clears anything.** With P1 and P2 holding data (notes typed), open M only, wait 15 s. EXPECT no
   preview key removed and no `space-cleared:` key written.
5. **The documents drawer** (Chromium; WebKit if it lists databases). On P2 add a document to an input (the app's own
   control, as walk round 3 did — see `pfm-walk3.mjs`), so `space:pr-2:raptor-docs` exists (`indexedDB.databases()` from
   the no-app page). Open P1, wait 15 s. EXPECT that database gone; M's own `raptor-docs` (if any) and P1's untouched.
6. **The plain-user round, short:** on P1 after the clearing, open Edit Schedule, the Scheduler Board, Inputs and the
   Leave War, make one everyday edit on each, reload — each kept, no error.

Record, for every run: page errors and failed downloads (ignore a 404 for a missing preview's `index.html`).

## What you hand back

- The script `raptor-port/scripts/handpass/pfm-walk5.mjs`, its pictures in
  `raptor-port/docs/img/handpass/2026-12-05-pages-follows-main/round5/<engine>-<size>/` (a NEW folder), and
  `round5/results-<engine>.json` (one row a check: run, step, pass, detail).
- Your final message (under 700 words): the commit built; a table of scenario × run with PASS / FAIL / NOT RUN and why;
  every FAIL with the picture's file name and what it shows; what you could not drive and why. No code changes. Do not
  commit. Confirm you released the lock.
