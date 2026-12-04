# Walk brief — [AL-MARK-GAPS], the traffic part (D3278): each changed line inside the Traffic window marked

Chat 273, 4 Dec 26. Tier FULL. You are the walker (a fresh Opus, D787). You change NO app code and no tracked file except
pictures under the walk folder below; you report what the running app does. The host opens your deciding pictures and
reproduces every finding before it counts.

## The promise (D3278, his "Go" on the drawing, built as drawn)
Inside a wave's Traffic window each line an amendment changed wears that amendment's colour and underline, as a changed
word does anywhere on the day: solid underline for the version on screen's own changes (the newest), colour only for an
older amendment's, dotted for a change waiting to go out. A line an amendment removed keeps its place: a bullet and the
short deleted mark (solid newest / dotted waiting), then the small dot once older; in the typing list that row has no
box and no ✕ (look only). On every page and look that shows the window: Edit Schedule (typing boxes, admin, live),
the working Scheduler Board (same window), View-only Sched (issued face; "Working draft — not issued"), a look back on
Edit Schedule (that version's own changes the newest). None on a draft day or a saved plan. A look back on the board
shows the word, no button. Nothing new is saved: marks are worked out from the day's kept versions.

## What to read first (whole, as named)
- `raptor-port/docs/walk-scripts.md` (how a walk script is written; its traps).
- `raptor-port/docs/bug-check-order.md` §7.0a (the plain-user round), §7.3 to §7.10, §10 anti-pattern 21 (a mark is
  asserted PAINTED, by the computed style on each element, never by an attribute alone).
- The plan: `raptor-port/docs/superpowers/plans/2026-12-04-al-traffic-lines-plan.md`.
- The two scenario lists: `raptor-port/docs/superpowers/briefs/2026-12-04-al-traffic-lines/fable-scenarios.md` (S1–S28,
  with its fixture) and `.../astra-report.md` Part 2 (S01–S27). Run EVERY scenario in both. The host's merge below
  pairs the ones that are the same case (run each pair once, answering both) and sets the order.
- The approved drawing: `raptor-port/docs/img/handpass/2026-12-04-traffic-marks/drawing/*.webp`.
- Rulings: `.claude/rules/decisions/scheduler.md` (search "Traffic", the amendment-look lines); the full row of D3278:
  `grep -h '^| D3278 |' .claude/decisions-full/*.md` (its READING, OPEN mark: the swap / equal-lines convention).

## The build
Already built at `raptor-port/dist` from this branch's last commit (do not rebuild). Serve it yourself from
`raptor-port/`: `npx vite preview --port 4293 --strictPort` (stop it by its PORT when done, never by a pattern). Drive it
with Playwright scripts (the repo's browser fallback, `walk-scripts.md`): iPhone-size WebKit 402×874 and desktop Chromium
1536×864. Sign in `ad`/`a` (admin, Saber) and `us`/`us` (member, Ranger). Every fixture made through the app's own
controls: publish by completing the four sign-offs and pressing Publish (then Publish ALn); type lines, ✕, Add row in the
window itself. A setup with no door in the app is NOT WALKED, never injected. Watch console errors, page errors, 4xx.

## The merged order (host's combination — Fable's S-n / Astra's S0n)
1. **W1** Fable S3 = Astra S04 = Astra S24 — the drawing's state B (and A) on Edit Schedule (phone, desk) and View-only
   issued (member): beside each drawing picture; measure every row's place, height, colour, line style vs the drawing.
2. **W2** Astra S01 — a look back at AL1 with a DIFFERENT live wave order (a wave added in front / waves reordered in the
   working copy); also View-only issued face with a wave added in front in the working copy (the issued wave's lines
   and marks, never the new wave's).
3. **W3** Fable S1 — a removed place in the MIDDLE; typing and ✕ in the boxes below it hit the right line.
4. **W4** Fable S2 = Astra S12 — typing a box into the words of a removed line: caret kept, no letter lost; RECORD the
   marks when the words are complete and after tap-away.
5. **W5** Fable S4 = Astra S06 — ✕ then Add row inside ONE amendment vs across TWO: RECORD both, pictures side by side
   (phone and desk) — for his look.
6. **W6** Fable S5 = Astra S14 — Undo / Redo from the top bar with the window open (each press vs a close-and-reopen).
7. **W7** Astra S02, S03 = Fable S20, S21 — saved plan, issued vs working face, draft day: no marks where none is ruled.
8. **W8** Fable S6 = Astra S10 — a line typed back to its issued words: plain; the button and the pending list agree.
9. **W9** Fable S14 = Astra S05 — a line emptied by typing: the emptied box's short mark PAINTED (dotted while waiting,
   solid when newest, the small dot once older); on the board too.
10. **W10** Fable S15 = Astra S07 — two equal lines; and a swap of two lines' words ([A,B] typed to [B,A]): RECORD,
    pictures (READING D3278, OPEN — never PASS).
11. **W11** Fable S16 = Astra S09 — first, middle, last, every line removed; with every line removed, RECORD what the read
    list and the typing list show under the kept places ("No traffic booked." / "No traffic booked yet — add a row.").
12. **W12** Fable S7 = Astra S26 — the state table: each face × after each publish; a newest AL that changed no traffic.
13. **W13** Fable S11 = Astra S20 — every opener and every way out (Edit Schedule, board phone and desktop layouts,
    View-only), lessons 12 and 19.
14. **W14** Fable S12 = Astra S21, S27 — face / page / week / board day switched with the window open; hidden page back.
15. **W15** Astra S15 — publish, Undo of the publish, Unpublish, publish again, the window open.
16. **W16** Fable S18 = Astra S16, S17 — waves moved, added, removed, restored.
17. **W17** Fable S23 — rows measured, each kind (box, removed, read line, read removed), phone and desk (lessons 9, 23b).
18. **W18** Fable S28 — the plain-user round (D1557).
19. **W19** Fable S26 = Astra S23 — `<`, ` · `, long words.
20. **W20** Fable S10 — marks painted in the boxes and read lines, WebKit and Chromium (computed colour and
    text-decoration on each element, close-up pictures).
21. **W21** Astra S18, S19 — load an older version onto the working copy; plan switch / whole-day replacement.
22. **W22** Fable S22 — the button, the lines and the lists of changes agree.
23. **W23** Fable S24, S25 = Astra S25 — keyboard through the boxes; a member; a wave with no button.
24. Then every scenario not named above (Fable S8, S9, S13, S17, S19, S27; Astra S08, S11, S13, S22), by number.

## How to report
- Pictures: `raptor-port/docs/img/handpass/2026-12-04-traffic-marks/walk/` named `W<n>-<device>-<step>.png`; on the phone a
  picture right after each tap as well as the settled one. Open every picture you save before you count the step.
- Write your report to `C:/Users/User/AppData/Local/Temp/claude/s/627713571416/scratchpad/walk-report.md` AS YOU GO
  (append after each scenario, so a stopped run keeps it): per scenario — id(s), device, what you did, EXPECTED, what
  the app showed, verdict PASS / FAIL / RECORD (a reading — never PASS) / NOT WALKED (why), the pictures, and for any
  FAIL the exact steps to reproduce. Then: errors seen; what you could not walk and why; what only his real iPhone can
  show (keyboard motion, bounce).
- Do not change any app code or any tracked file but your pictures. Do not commit or push. Do not open the plan
  reviewers' or code readers' reports beyond the two scenario files named above.
