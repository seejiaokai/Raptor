# [PAGES-FOLLOWS-MAIN] — walk round 4, the walker's brief (chat 294, 5 Dec 26)

You are the walker (Sonnet, his D3362). You drive the running app in a real browser and report what you saw, with
pictures. You never change app code and never decide a finding is not real — report it; the host reproduces every one.
Read first: `raptor-port/docs/walk-scripts.md` §3 to §7 (how a walk script is written, its traps).

## What is being checked

His D3356: every GitHub link keeps its own saved data. The main link `/Raptor/` (M) and each pull request's preview
`/Raptor/pr/<n>/` share ONE browser store (one address), so a preview build (built with `VITE_DATA_SPACE=pr-<n>`) keeps
every key under `space:pr-<n>:` and its documents database under `space:pr-<n>:raptor-docs`
(`raptor-port/src/storage/dataspace.ts`). Rounds 1–3 passed on an earlier build. **Round 4 walks, on the branch's final
code, the five cases the scenario designers asked for that no round has walked yet, below.**

## Set-up (do this exactly)

1. Take the checks lock before building, and release it the moment your last run ends, pass or fail:
   `node raptor-port/scripts/gatelock.mjs take "claude/al-traffic-lines-268 — pfm walk 4"` /
   `node raptor-port/scripts/gatelock.mjs release` (from the project's top folder). If it is held, wait and check again.
2. Build four bundles from `raptor-port/` of THIS checkout, in Git Bash with `MSYS_NO_PATHCONV=1` set (without it Git
   Bash turns `--base /Raptor/` into a disk path):
   - main: `npm run build -- --base /Raptor/` → copy `dist/` to `D:/rr/294site/`
   - previews 1, 2, 5: `VITE_DATA_SPACE=pr-<n> npm run build -- --base /Raptor/pr/<n>/` → copy `dist/` to
     `D:/rr/294site/pr/<n>/`
   Check each preview's bundle carries its space: `grep -l 'pr-<n>' D:/rr/294site/pr/<n>/assets/index-*.js`. Record the
   commit you built (`git rev-parse --short HEAD`).
3. Serve with `raptor-port/scripts/handpass/pfm-serve.mjs` on port **4372** (as `pfm-walk3.mjs` does on 4371 — one
   address, a missing path a 404). Copy `pfm-walk3.mjs`'s helpers into a new script
   `raptor-port/scripts/handpass/pfm-walk4.mjs`; do not change the earlier scripts.
4. Sign in as `ad` / `a` (admin). Browsers: Playwright's Chromium at a desktop (1536×860) and WebKit at a phone (402×874,
   touch). If a scenario cannot be driven in one, say so and run it in the other.

## The scenarios — each with a picture of the moment that decides it, and a PASS / FAIL line

Use the app's own controls (a press, a typed box, a drag) to make every change — never write the store directly to make
one; reading the raw store afterwards is fine and wanted. One browser context for all links (one store, as on his phone).

1. **Two tabs at once.** Tab A on M, tab B on P1, both signed in, both on the same day of Edit Schedule. In B type a day
   note and make two more edits; do not reload A. In A make one edit, press Undo, then Redo; open another page and come
   back; reload A. EXPECT A never shows, saves or undoes anything of P1's, and no warning band or extra reload in A.
   Then swap (A on P1 left open while M writes). Then two tabs of P1: edit in one, reload the other — EXPECT the edit
   shows, as with two tabs of M (do the same with two tabs of M and record that both agree).
2. **Leaving right after an edit.** On P1 type a distinctive day note and, without waiting for the save mark, move the
   SAME tab to M (type the address). Make an M edit, move to P2. Use Back and Forward, then reload each. EXPECT P1's note
   only on P1, M's only on M, P2 has neither; going back never shows another link's world.
3. **An old tab left open.** Open M, P1 and P2 in three tabs before changing anything. On M change one input and save
   it; on P1 change the same input differently, visit another page and return; on P2 delete that input. Go back to the
   still-open M tab, make an unrelated edit. Reload all three. EXPECT each link keeps its own version.
4. **View choices.** On M (desktop) drag the schedule's side panel wider and open the Inputs calendar's month; reload M —
   kept. Open P1: EXPECT the defaults, not M's choices. On P1 set the panel to a different width; reload M: EXPECT M's
   width unchanged. Raw store: each choice under its own link's keys.
5. **The closed-preview clean-up, on the final code.** Open P1 and P5, make a day note on each, so each has data. Then
   make P5 answer "not found": stop serving `pr/5/` (move its folder away, or have the server answer 404 for it). Open
   P1 (or P2) and wait 15 seconds. EXPECT P5's keys and its documents database gone; M's, P1's and P2's untouched (raw
   store before and after). Then serve `pr/5/` again but answering through a redirect (a 301 to `/Raptor/`) for a second
   space you set up the same way (P2 with data, then redirected): EXPECT nothing removed — a redirect is "could not
   tell".

Record, for every run: page errors and failed downloads (ignore a 404 for a missing preview's `index.html`, and a
cancelled check when a tab moves away).

## What you hand back

- The script `raptor-port/scripts/handpass/pfm-walk4.mjs`, its pictures in
  `raptor-port/docs/img/handpass/2026-12-05-pages-follows-main/round4/<engine>-<size>/`, and
  `round4/results-<engine>.json` (one row a check: run, step, pass, detail), as the earlier scripts write them.
- Your final message (under 700 words): the commit built; a table of scenario × run with PASS / FAIL / NOT RUN and why;
  every FAIL with the picture's file name and what it shows; what you could not drive and why. No code changes. Do not
  commit. Confirm you released the lock.
