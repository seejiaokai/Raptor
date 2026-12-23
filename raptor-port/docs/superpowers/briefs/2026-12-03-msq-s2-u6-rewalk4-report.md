# U6's short re-walk of fix round 4 — the walker's report (3 Dec 26)

Model: Opus 5.5 (claude-opus-5-5). A fresh walker; I fixed nothing.

**The frozen build:** `D:/wt/u6-dist-8a03818b2`, bundle `index-B7qMImGt.js` — built once from `24fcb9a9b` (app code
`8a03818b2`) on `claude/msq-s2-u6-232` under the checks lock (taken, built, copied, released at once). Every script checked
the bundle's name on every load. **Control:** the build before round 4, `D:/wt/u6-dist-04d3d97a1` (`index-BiAznLCM.js`),
every road run on it too.
**Browsers:** his PC — Chromium started at 1.25, 1536×730 (walker D's library); for the scrollbar drag the same with
Playwright's default `--hide-scrollbars` left out, so the classic 15px scrollbar his Chrome on Windows draws is there to
drag (`rw4-pcsb.mjs`). His iPhone — WebKit 402×874 ×3, touch (walker P's library). The real swipe — Chromium's phone
emulation 402×874 ×3 with raw touch points (WebKit takes no outside drag): named, not his Safari.
**Stand-ins, named:** "a finger that moves nothing" is a touchmove sent to the list; the WebKit "swipe" is that touchmove
then a scroll by script. **Worlds:** `jump142` (master `D:/wt/u6-worlds-c0e4c9cf6/`) by `layWorld`, checked whole; step 4
on a fresh browser with no world (the seeded demo; no sign-in row in the store before — checked).
**Recorder:** `rw4-rec.mjs` — every frame (time, scroll, lit jump, white heading) and every event timed (press, wheel, key,
touchmove, scroll, scrollend, each white mark on/fade/gone by a MutationObserver).
**Console:** no console error, page error or failed request on any road — 16 runs' console rows `[]`, 22 `errs []` lines.

## Step 1 — R4-2, both devices: PASS (control FAILS)
At the foot "Incoming" pressed (nothing to move), 30ms later an input that moves nothing (PC: wheel down / Page Down /
End; phone: the finger stand-in), then 10 or 50ms later the second jump.
**Correction to the brief's road:** at the foot "Outgoing"'s heading also stands BELOW the line with the page at its end
(PC +67.9px, phone +11.5px) — it has nowhere to go, so it has no run of its own. Walked as written (holds, white at
~130ms, both builds the same); the road that tests R4-2 is **"People"** as the second jump (a run of ~3,000px).
| Road | New build | Old build |
|---|---|---|
| PC, People after wheel / Page Down / End, gaps 10 & 50 (6) | PASS ×6: People lit from its press to rest, never another; its first scroll 41–100ms after the input (inside the 120ms window); white 30–33ms after the last scroll (~1.07s after the press); painted `rgb(241,244,247)` | FAIL ×6: lit others → incoming → outgoing → people by place mid-run, no white; mid-run the lit was "incoming" / "outgoing" |
| Phone, People after the finger, gaps 10 & 50 (2) | PASS ×2: People held, white at rest (WebKit's run ends ~270–340ms) | FAIL ×2: "others" lit mid-run, no white |
| Outgoing (nowhere), all inputs (8) | PASS | PASS (no run — not a test of R4-2) |
Pictures (opened): `new-S1-pc-wheel-people-g10-white.png` (PEOPLE · 59 white) vs `old-S1-pc-wheel-people-g10-nowhite.png`
(grey); `new-S1-phone-finger-people-g10-white.png` vs `old-S1-phone-finger-people-g10-nowhite.png`;
`old-S1-pc-wheel-people-g10-midrun.png`. Every case also has a `-midrun` picture.

## Step 2 — R4-3, both devices: PASS (control FAILS where it can)
| Road | New build | Old build |
|---|---|---|
| PC, Incoming at the foot (nowhere), the **scrollbar thumb dragged** up 60px at 200 / 350ms (no wheel or key) | PASS ×2: white at 129–130ms (before the drag); the drag's first frames lit by place ("others"), then "people"; no white after | **FAIL ×2: "Incoming" stays lit through the drag and after rest — page 343px up where People stands** |
| PC, same, **scroll by script** at 200 / 350ms | PASS ×2 (place "people" at once) | FAIL ×2 (Incoming kept) |
| PC, People on its line pressed again, thumb / script down at 200ms | PASS ×2: white at 124–126ms, before the move | PASS ×2 — the place is People either way: not a road that tells the builds apart |
| PC, somewhere to go: People from the foot, Outgoing from the top | PASS: white 1,077 / 1,086ms after the press, 30–31ms after the last scroll | PASS, the same: the late first scroll (Opus 2b) needs a slow draw this build never makes — not shown apart |
| Phone (WebKit), Incoming at the foot, scroll by script at 200 / 350ms | PASS ×2 (white ~130ms; place "people" at once) | FAIL ×2 (Incoming kept) |
| Phone (WebKit), swipe stand-in at 200 / 350 | PASS ×2 | PASS ×2 — his finger is noted as his, so the old build lets go too (expected) |
| Phone **real swipe** (Chromium phone, raw touch), Incoming at the foot at 200 / 350 | PASS ×2 (white ~130ms; the swipe's first frames lit by place) | PASS ×2 (as above: a real finger is noted) |
| Phone, People on its line + script; somewhere (People from foot, Outgoing from top) | PASS: white at ~130ms / at the run's rest (~210ms — WebKit's own short scroll) | PASS, the same |
Pictures (opened): `new-S2-pc-nowhere-incoming-thumb-200-after-move.png` (People lit, the scrollbar drawn) vs
`old-S2-pc-nowhere-incoming-thumb-200-after-move.png` (Incoming lit at the same place);
`new-S2-phone-nowhere-incoming-script-200-after-move.png` vs `old-…` (People vs Incoming).
Instrument notes: `rw4-s2swipe` v1 (DevTools scroll gesture) moved nothing in this headless browser — its rows void, v2+
uses raw touch points; `rw4-s2` v1's two phone "somewhere" FAILs were my 300ms floor (WebKit's run ends ~210ms; the white
came 0–1ms after the last scroll, at rest) — v2's floor 150ms, both PASS.

## Step 3 — the plain hold: PASS (one lead, not round 4's)
| Road | Result |
|---|---|
| PC, Outgoing pressed mid-list (1500), ×2 | PASS: lit through the run (to 3229) and 2.5s after rest; white 31–33ms after the last scroll |
| PC, his wheel up 150ms into "From other squadrons"'s run, ×2 | PASS: the hold ends at once — "people" lit from the wheel's first frames, no white |
| PC, round 3's Astra 7 (`rw-a7`, on this build): wheel / End / Page Down at the page's end during Incoming's run; wheel ×5 | PASS ×5: Incoming kept, white; control (wheel up, moves the page) — the place decides, no white |
| Phone, Outgoing mid-list (1200), ×2 | PASS (white 1ms after the last scroll, at WebKit's scrollend) |
| Phone, the finger at the page's end during Incoming's run (moves nothing), ×2 | PASS: Incoming kept, white |
| Phone, the finger 60ms into "Others"'s run (stand-in: touchmove + the page moved up 150), ×2 | Hold: PASS (place "people" at once). **But "Others"'s heading turns white for a second at the same moment** (my check's word FAIL) |
**RECORD (both builds, the browser's):** on his PC, after his wheel cuts a run, Chromium's own smooth scroll carries the page
on to the run's end — the browser alone does the same with no jump pressed (`rw4-s3probe` v2: a script's smooth scroll,
the wheel at 193ms, the page still ends at 3229); the hold had already ended. Same on the old build. My step-3 check v1
asked where the page ended (wrong) — v2 does not.
**LEAD (not round 4's — the old build does the same), for the host:** on WebKit, anything that cuts a run's smooth
scroll makes WebKit send its end-of-scroll signal just BEFORE the cutting scroll (`rw4-s3wk`: `120:scrollend:2141`,
`121:white:others:on`, `121:scroll:2141`; with no touchmove too); the app reads the run as at rest, turns its heading white,
then the next scroll ends the hold. R5/R7: no white once his own scroll ends the hold. In these cases the heading was off
screen (page ~2000, Others' heading below), so nothing showed. Whether a real finger on Safari sends that signal first
cannot be proven here (the stand-in scroll is the browser's instant one). Reproducer: `rw4-run.sh new rw4-s3wk phone`
(both builds). Pictures: `new-S3-phone-his-scroll-during-run-*-just-after.png`.

## Step 4 — R4-1 on his PC, the seeded demo: PASS (control FAILS)
Fresh browser, no world: the store held 363 items, **no sign-in row** (the premise). Saber (142's admin in the demo —
SABER · ADMIN on 142) opened Hunter's row, typed `hunter.new@mail` over `ad2`, pressed "+ Add a person" (Hunter's row
stayed open beside the form), Bandit, FCP, `bandit@mail`, "Add person and sign-in". The store then held 8 sign-in rows
(the first save).
- **New:** note "Bandit added — bandit@mail can sign in now" only; Hunter's row still open, `hunter.new@mail` in its box,
  Save there; Save → "Saved", his row reads `hunter.new@mail · Admin · Pilot · CAT IP`. PASS ×2.
  (`new-S4-pc-3b-hunter-row-after-add.png`, `new-S4-pc-4-after-save.png` — opened.)
- **Old:** the row closed with "Bandit added — bandit@mail can sign in now · Hunter's row changed while it was open, so
  nothing was saved. Open it again." — no Save. (`old-S4-pc-3-after-add.png`, `old-S4-pc-3b-hunter-row-after-add.png` — opened.)
Instrument note: v1 typed into a box below the screen (nothing typed) and counted the add's own note; v2+ fixed both.

## Counts
134 pictures under `docs/img/handpass/2026-12-03-msq-s2-u6/rewalk4/` (74 new build, 60 old); scripts
`scripts/handpass/n235/rewalk4/` (12); raw logs and JSON `D:/cx/u6-rewalk4-raw/` (40 files, `pc-` / `phone-`).
