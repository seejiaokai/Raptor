# Walk brief — round 2: his D3279, a removed traffic line is a dot in the gap (chat 281, 5 Dec 26)

Tier FULL. You are the walker (a fresh Opus, D2256). You change NO app code and no tracked file except pictures under the
walk folder below and scripts under `raptor-port/scripts/handpass/traffic-marks/dot-walk/`; you report what the running
app does. The host opens your deciding pictures and reproduces every finding before it counts.

## The promise — copied from the full row of D3279 (`grep -h '^| D3279 |' .claude/decisions-full/*.md`)
"(2) a removed line takes no row: the list closes up when ✕ is pressed, as any list does, and a small dot in the colour of
the amendment that removed it sits in the gap between the two lines it stood between (above the first line or below the
last where it was there) — a hollow ring while the removal waits, filled once that amendment is out, newest or older
alike, its colour saying which; several removed lines in one gap stand side by side, one dot each, in their order (his
'2 dots'); nothing fills a dot's place — Add row adds at the foot; (3) the same marks wherever the window opens — Edit
Schedule (its typing boxes), the working Scheduler Board, View-only Sched (the issued and working-draft faces), a look
back on Edit Schedule marking that version's own changes as the newest (D2970); a look back on the board shows the word,
not a button (D3014); (4) no marks on a draft day or a saved plan; (5) nothing new is saved."

**The host's reading, a question not a requirement:** "nothing fills a dot's place" is how chat 277 wrote down his card G
(whose card A — Add row never fills a removed line's place — fell away with it); his own words were about the dot, not
about typing a line back between two others. A scenario where a line typed back between two kept lines takes the dot's
place is RECORD, both sides pictured, "the reading's case — shown to him" — never PASS or FAIL.

**Look only (D3279, in the plan and the backlog item):** the dot 6px across, at the words' start (22px from the row's left
in the typing list, 15px in the read list), in the middle of the 6px gap above the next line; side by side 10px apart; in
the read list a thin 10px row of its own, shared by a run; no box, no ✕. **The drawing he chose (card G):**
`raptor-port/docs/mock/2026-12-04-traffic-look/dot/*.png` (made by `scripts/handpass/traffic-marks/tm-dot.mjs`, a style
laid over the built window — its CSS is the drawing's exact figures).

**Open — RECORD, both sides, "shown to him", never PASS:** READING D3279 (the swap / equal lines — where the dot goes);
his card B (✕ then Add row in one amendment vs two); his card D (every line removed: the dots, and "No traffic booked."
under them); his card F (a line typed back to its Original words still reads changed). Before writing RECORD on any of
these, check two things (skill-log Observation 1193): does the result follow the rule the build states for itself (the
code comment in `src/engine/trafficmarks.ts` and `src/ui/Modals.tsx`), and does it contradict a settled ruling (D3279's
points 1–5, D3018, D2970, D2971, D3141, D3014)? Either fails → FAIL; only a result that follows both and differs only in
the open choice is RECORD.

## What to read first (whole, as named)
- `raptor-port/docs/walk-scripts.md` (how a walk script is written; its traps).
- `raptor-port/docs/bug-check-order.md` §7.0a (the plain-user round), §7.3 to §7.10, §10 anti-pattern 21 (a mark is asserted
  PAINTED by the computed style on each element AND, for the ring, by the pixels at its centre — lesson 22).
- The round 1 walk brief beside this one (`walk-brief.md`) for the world and the routes; its library
  `raptor-port/scripts/handpass/traffic-marks/tm-lib.mjs` and `tm-fix.mjs` (sign-in, publish, open the window, type, ✕,
  Add row, Undo / Redo, a look back, View-only, the board) — import them; set `TM_OUT` and `TM_LOG` to your own folders.
- The two scenario lists, both whole: `dot-fable-scenarios.md` and `dot-astra-scenarios.md` beside this brief. Run EVERY
  scenario in both; the merged order below pairs the same cases (run each pair once, answering both).

## The build
Frozen at `D:/rr/w281-a7ffd38` (the branch's commit a7ffd38bc; app code as of the D3279 commit). Do not rebuild. Serve it
from `raptor-port/`: `npx vite preview --outDir D:/rr/w281-a7ffd38 --port 4294 --strictPort` (stop it by its PORT when
done, never by a pattern). Playwright with the repo's browser fallback: iPhone-size WebKit 402×874 touch (P), desktop
Chromium 1536×864 (D); D14's real 125% Chromium as Fable says. Sign in `ad`/`a` (admin, Saber), `us`/`us` (member,
Ranger). Every fixture made through the app's own controls; a setup with no door in the app is NOT WALKED, never
injected. Watch console errors, page errors, 4xx.

## Two walkers, each in its own world (D16)
- **Walker 1** runs X1–X11; **walker 2** runs X12–X22. Each serves the frozen build on its own port (walker 1: 4294,
  walker 2: 4295) in its own fresh browser contexts; neither touches the other's port or folder.
- The build: `D:/rr/w281-9ae8891` (replaces the folder named above — main brought in, pull request 895), served
  `npx vite preview --outDir D:/rr/w281-9ae8891 --port <yours> --strictPort`.
- Pictures: `raptor-port/docs/img/handpass/2026-12-05-traffic-dot/walk/` named `X<n>-<P|D>-<step>.png` (a NEW folder);
  scripts: `raptor-port/scripts/handpass/traffic-marks/dot-walk/` (`w1-*.mjs` / `w2-*.mjs`).

## The merged order (Fable's F-Dn, Astra's A-Dn — run each pair once, answering both)
Walker 1:
1. **X1** F-D1 = A-D1 — the waiting dot a hollow ring on every face that shows a waiting removal (Edit Schedule, the
   board, View-only working draft); filled after Publish. Computed style AND the centre pixel (lesson 22).
2. **X2** F-D2 = A-D2 — a removed line put back between the two lines it stood between (by retyping; by "Load onto
   working copy" of the Original), beside Add row at the foot: does the dot stay? RECORD both sides — the host's reading
   above.
3. **X3** F-D3 = A-D3 = A-D15 — the state table, every face × waiting / newest / older; a look back with a wave added in
   front; Unpublish, Undo of a publish, publish again.
4. **X4** F-D4 = A-D7 — runs: 2, 3, 4 in one gap; two amendments in one gap, both orders; two gaps merging; runs
   restarting at each gap; 10px apart; the read list's one shared row.
5. **X5** F-D5 = A-D6 = A-D17 — top, middle, foot, every line removed: each dot whole, in sight, clear of the head, foot
   and "No traffic booked yet"; an 18-line list scrolled; waiting and issued.
6. **X6** F-D6 — the read list: the thin row; a run shares it; after a wrapped line; top and foot.
7. **X7** F-D7 = A-D5 — what ✕ moves now: every neighbour measured on screen (getBoundingClientRect y) before and after,
   above the press too, the same list on a draft day beside it; a quick double tap.
8. **X8** F-D8 = A-D12 = A-D11 — Add row with a dot at the foot; ✕ then Add row in one amendment vs two (card B, RECORD);
   every line removed then Add row (card D, RECORD).
9. **X9** F-D9 = A-D8 — Undo / Redo with the window open, runs rebuilt; caret left in a box (his iPhone's order).
10. **X10** F-D10 = A-D9 — typing beside a dot; Done without tapping away; reopen.
11. **X11** F-D11 = A-D18 = A-D19 — focus ring beside the dots, Tab stops, tap on a dot, hover (RECORD: no "Changed at
    ALn" reachable).

Walker 2:
12. **X12** F-D12 — beside his drawing (card G), each state rebuilt through the app, measured against tm-dot.mjs's figures;
    any difference over about 2px named.
13. **X13** F-D13 = A-D4 — the Scheduler Board, phone and desktop layouts: the same dots; ✕ hits the right line; every
    way out.
14. **X14** F-D14 (+ A-D24 at 125%) — a desktop Chromium STARTED at 125%, zoom 80/110/150%: the ring still a ring.
15. **X15** F-D15 = A-D13 = A-D14 — the swap and the equal lines (READING D3279, OPEN): RECORD, both sides.
16. **X16** F-D16 = A-D10 — an emptied box beside a removed line: two marks told apart, waiting, newest, older.
17. **X17** F-D17 = A-D21 — no dot on a draft day, the Original, a saved plan; back to AL1 restores its dot.
18. **X18** F-D18 = A-D23 — a whole wave removed / brought back; a wave added in front.
19. **X19** F-D19 = A-D22 — the plain-user round (D1557), with a reload and a member's reading.
20. **X20** A-D16 — a line typed back to its Original words beside an issued dot (card F, RECORD; the dot stays).
21. **X21** A-D20 — leaving and coming back by every route (WebKit first); no stale dots.
22. **X22** A-D24 — eight amendments' colours at dot size, against the day's colour key; a look back at AL3.

## How to report
- Write your report AS YOU GO to your own file in the host's scratchpad
  `C:/Users/User/AppData/Local/Temp/claude/s/734957849937/scratchpad/walk-<1|2>-report.md` (append after each scenario):
  id(s), device, what you did, EXPECTED and its source, what the app showed (figures), verdict PASS / FAIL / RECORD (the
  reading's case — never PASS) / NOT WALKED (why), the pictures, and for a FAIL the exact steps to reproduce. On the phone
  a picture right after each tap as well as the settled one; open every picture you save before the step counts. Then:
  errors seen; what you could not walk and why; what only his real iPhone can show.
- Do not change app code or any tracked file but your pictures and scripts. Do not commit or push. Do not open any other
  report in the scratchpad, the code readers' or the other walker's.
