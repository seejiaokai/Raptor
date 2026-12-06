# [PAGES-FOLLOWS-MAIN] — walk round 3, the walker's brief (chat 293, 5 Dec 26)

You are the walker (Opus). You drive the running app in a real browser and report what you saw, with pictures. You never
change app code and never decide a finding is not real — report it; the host reproduces every one.
Read first: `raptor-port/docs/walk-scripts.md` §3 to §7 (how a walk script is written, its traps).

## What is being checked

His D3356: every GitHub link keeps its own saved data. The main link `/Raptor/` (M) and each pull request's preview
`/Raptor/pr/<n>/` share ONE browser store (one address), so a preview build (built with `VITE_DATA_SPACE=pr-<n>`) keeps
every key under `space:pr-<n>:` and its documents database under `space:pr-<n>:raptor-docs`
(`raptor-port/src/storage/dataspace.ts`). Rounds 1 and 2 already passed for: a typed day note per link through reloads,
each link's own sign-in card, one tab moved between links, the raw store, and a closed preview's data removed when another
preview opens. **Round 3 walks the rest, below.**

## Set-up (do this exactly)

1. Check the checks lock is free: `node raptor-port/scripts/gatelock.mjs status` (from the project's top folder). If it is
   held, wait and check again; never build while another chat holds it.
2. Build four bundles from `raptor-port/` of THIS checkout (the branch's head holds a fix since round 2), in Git Bash
   with `MSYS_NO_PATHCONV=1` set (without it Git Bash turns `--base /Raptor/` into a disk path):
   - main: `npm run build -- --base /Raptor/` → copy `dist/` to `D:/rr/293site/`
   - previews 1, 2, 5: `VITE_DATA_SPACE=pr-<n> npm run build -- --base /Raptor/pr/<n>/` → copy `dist/` to
     `D:/rr/293site/pr/<n>/`
   Check each preview's bundle carries its space: `grep -l 'pr-<n>' D:/rr/293site/pr/<n>/assets/index-*.js`. Leave the
   checkout's `dist/` as you found it is not required.
3. Serve it with `raptor-port/scripts/handpass/pfm-serve.mjs` (as `pfm-walk.mjs` does — one address, a missing path a
   404). Copy `pfm-walk.mjs`'s helpers (sign-in, to Edit Schedule, the raw-store read from the favicon page) into a new
   script `raptor-port/scripts/handpass/pfm-walk3.mjs`; do not change `pfm-walk.mjs`.
4. Sign in as `ad` / `a` (admin) or `us` / `us` (member). Browser: Playwright's Chromium and WebKit, each at a desktop
   (1536×860) and a phone (402×874, touch). If a scenario cannot be driven in WebKit, say so and run it in Chromium.

## The scenarios — each with a picture of the moment that decides it, and a PASS / FAIL line

Each scenario uses the app's own controls (a press, a typed box, a drag) — never writing the store directly to make the
change; reading the raw store afterwards is fine and wanted. Use one browser context for all links (one store, as on his
phone).

1. **Tracker:** on M put a mark on a student's event (the Tracker page); on P1 a different mark on the same event.
   Reload both. EXPECT each its own mark; P2 shows neither; raw store: M's Tracker keys unspaced, P1's under
   `space:pr-1:`.
2. **Leave War:** as the member on P1, place a leave bid on a day; as admin on P1 decide it (approve) if the stage allows,
   else note the stage. EXPECT M and P2 show no such bid (grid, and the member's Inputs list), after reloads.
3. **Documents:** on M and on P1, attach a file with the SAME file name and DIFFERENT contents ("MAIN" / "ONE") to a
   medical or other input that takes a document; reload; open each. EXPECT each link opens its own contents; the
   browser's database list shows `raptor-docs` and `space:pr-1:raptor-docs` and nothing else new.
4. **Undo:** on P1 type a day note, press Undo, then Redo; between each, reload M in its own tab. EXPECT M's note never
   changes; P1's ends with the typed note.
5. **`?savefail` on P1** (`/Raptor/pr/1/?savefail`): make an edit; EXPECT the "Not saved" band on P1. Meanwhile edit and
   reload M. EXPECT M saves normally (no band) and keeps its edit. Then open P1 without the switch: EXPECT its last
   successfully saved state.
6. **`?nostore` and `?fresh=1` on P1:** each in its own tab, make an edit. EXPECT `?nostore` shows the "Not kept" band;
   neither writes anything to M's or P1's saved keys (compare the raw store before and after); P1 without the switch
   shows its saved state again.
7. **The failed-download reopen note across links in one tab:** on P1 block the Tracker's download
   (`page.route` on its chunk), open the Tracker, see the "Couldn't open the Tracker" card, unblock, press Retry; when the
   sign-in card shows, move the SAME tab to M and sign in there. EXPECT M opens normally, not on the Tracker. Then back
   to P1 and sign in: record whether the Tracker reopens (once).
8. **Admin → Users and Admin → Data on P1:** as admin on P1, suspend (or switch off) the member `us`, or add a new person,
   using the page's own controls; then on M sign in as `us`. EXPECT M lets `us` in and M's Users list is unchanged.
   On P1 use one Admin → Data clear control (the safest one offered, completing its confirmation); EXPECT M's and P2's
   records unchanged (raw store key count and the day note).
9. **Plain-user round (D1557) on P1:** sign in, open each page from the top bar (Edit Schedule, View-only Sched,
   Inputs, the Leave War, the Tracker, Logic, Admin), one picture each, watch for page errors.

Record, for every run: page errors and failed downloads (ignore a 404 for a missing preview's `index.html`).

## What you hand back

- The script `raptor-port/scripts/handpass/pfm-walk3.mjs`, its pictures in
  `raptor-port/docs/img/handpass/2026-12-05-pages-follows-main/round3/<engine>-<size>/`, and
  `round3/results-<engine>.json` (one row a check: run, step, pass, detail), as `pfm-walk.mjs` writes them.
- Your final message (under 900 words): a table of scenario × run with PASS / FAIL / NOT RUN and why; every FAIL with the
  picture's file name and what it shows; what you could not drive and why. No code changes. Do not commit.
