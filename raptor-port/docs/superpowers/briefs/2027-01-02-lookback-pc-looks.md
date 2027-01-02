# Order for a walker: six looks at the built app on the owner's PC (job ASTRA-LOOK-BACK-FAULTS, 2 Jan 27)

You are one walker of a flying-schedule web app; everything in it is demo data. You press the running app as a person would, measure and look at the pictures you take, and say what you saw. You do not decide whether the app may go live. Think at high effort. Change no code, write no project records, push nothing, start no helper, use no connector.

**What the other walkers could not judge:** how the built screens sit beside their approved drawings; whether anything is cut off, wraps or moves its neighbours; short and resized screens; the real print. Who is named and where a line stands is walked elsewhere.

## Before you start
1. The build: `D:/raptor-work/731/dist-walk`, made from commit `927dfde6e0ca47254f8e7508d55b78a646cc62e4`; its file `BUILD.txt` must say that commit, or stop.
2. Work from `D:/raptor-work/chats/Raptor/distracted-kowalevski-71a12d/raptor-port`. Read there first: `docs/walk-scripts.md` §3 to §7, and of `docs/find-your-way.md` the scheduler's part. Scripts and pictures go in `D:/raptor-work/731/walks/pc/`, nowhere else. A browser is booked by itself through `node --import=file:///D:/raptor-work/chats/Raptor/distracted-kowalevski-71a12d/raptor-port/scripts/pc-browser.mjs <script>`: one browser at a time; if it says PC BUSY, wait and ask again. Close every browser in its script.
3. The presses are ready in `D:/raptor-work/729/walk2/w6kit.mjs` (on `scripts/handpass/lbp-lib.mjs`), the saved days in `D:/raptor-work/717/worlds/starts` (`WORLDS`), the built app in `WR4_NEW`, the pictures' folder in `WR4_OUT`; `D:/raptor-work/729/walk2/run.sh` shows a whole call. Open each saved day with `K.openWhole` and look for its line `<n> of <n> records`; a short one is closed and opened again, and nothing seen in it counts.
4. The clock: Wed 15 Jul 2026, 10:00, UTC+08:00, running. Saber signs in as `ad`, Hunter `ad2`, Ranger `us`; passwords are read by script from `src/state/accounts.ts`, never printed.
5. Sizes: desktop 1536 × 864 in Chrome started at 125% scaling; phone 402 × 874 in the phone engine (WebKit), and by touch in Chrome for a drag.
6. Press, never plant: no writing to storage but the kit's own laying of a saved day, no calling the app's code to change anything. One wait in a step, 4 minutes at most.

## The looks
The approved drawings: `docs/mock/2026-12-28-mark-lines/` (git keeps them; `node scripts/lean-copy.mjs` tells how to fetch a missing picture). A drawing made later and approved wins where they differ: a new order alone is not highlighted (D4965); a note is marked by its words alone (D4964); "To go out" starts with no gold dot (D4585). "Left out" beside its own drawing, `D:/raptor-work/680/pub/left/left-out.png`, is PC-7: load the Original on a day one input has left, on the Board and on Edit Schedule, both sizes. That it shows few whole lines when titles are long is known: no finding.

| Look | What |
|---|---|
| **PC-1. Cancel control** | Published Friday, S, SQN PT → CX → WX → Cancel line → History. Hover/tap SQN PT. Compare `1-cancelled-desktop` and `1-cancelled-phone`. |
| **PC-2. Red box** | Drag BEER CALL above SQN PT, flag SODB. Compare its dot and bubble with both `2-redbox` pictures. Compare its heading separately with `4-agreed-16-dec`. Show both headings side by side. |
| **PC-3. Changes window** | Add information only to SODB. Compare both `3-window` pictures. Check the two mark lines, order line, sections, counts, day, actor and time. Repeat with long names, an input, marked jet #2 becoming #1 and four expanded edits. |
| **PC-4. Fit and landing** | Press every changed kind on Board and week, Out and All, member view too. Measure both headers, columns, rows, side-by-side boxes, neighbouring controls and rings. Check the landed target against the window, sticky bars, warning chips, badges, keyboard and screen edges. Desktop week landing 20px from the left where applicable (D2295). |
| **PC-5. Moving and short screens** | Hide/Show, rotate, fold CREW, resize Changes, move it over the target, change filters mid-list. Phone sideways and laptop 700px tall. Phone Desktop layout at normal zoom and 1.3×. Flick to foot and back, hold a mid-scroll pinch. Real Chrome 125% at neighbouring heights, reverse wheel at ends. Verify focus rings, opacity and first/settled frames. |
| **PC-6. Output** | Inspect W1-12's actual print-media pages in Chrome and WebKit, CSV values and clipped words. Include any phone drags the cloud could not perform. |

The day PC-6 needs:

**W1-12. Which brief was actually printed?** — Both, S. A25–27, O20–21. F3.

Issue four clean days together.

- M: two ordinary timed flights, blank B, plus a typed B and standalone SC.
- T: empty flight, no person, no take-off or landing.
- W: typed B and a second empty flight.
- Th: staffed SC only, start/end filled.

Sign again. **Logic → Edit → Brief before take-off**, record original, change 140 to 90 minutes, **Done**. Compare each Board, week, Out and **View-only Sched**. From Edit Schedule use **Export to Excel (CSV)** and **Export as PDF (print)**. Read the downloaded rows and print-media result in Chrome and WebKit. Restore the setting.

Now give T take-off and landing without typing B. On W change only the timed flight's landing. Sign both again. Change the setting by 15 minutes, compare, restore, reload and sign back in.

**EXPECTED** One setting difference per issued day whose printed suggestions change, naming all affected flights. No such difference for a typed B, no take-off or standalone-only day. Issued face, print and CSV retain their issued brief. The applicable change clears names and reversal restores them (D186, D4205, D103, D98). A wholly empty unstaffed row is permitted (D2852).  
**RECORD** T's working-only suggestion, count and names falling/returning, alongside W's unchanged suggestion status. Setting editor and saved value after switching pages.  
**Picture** Four-day comparison, each B, signatures before/change/back, Out, actual CSV and print output.

## How each is judged
- Put the drawing and the build side by side in one picture, each difference marked. A difference a later ruling asks for is no fault: name the ruling (`.claude/decisions-full/*.md`, by grep). Any other difference: say exactly what, with both boxes' sizes in pixels.
- Measure, never guess: the boxes of the thing and of its neighbours before and after each press. A letter cut off, a word wrapped where the drawing has one line, a control moved by a press beside it, a thing opened out of sight: a FAIL, seen twice in a fresh page.
- A real iPhone's scroll, toolbar and keyboard cannot be had here: write NOT DONE for those parts.
- Older than this job (the same on the live app, `D:/raptor-work/729/walk2/dist-live`): say so after pressing it there.

## The report, in your final message
One row a look: PASS, FAIL or NOT DONE, the deciding picture's name, one or two plain sentences. Then each fault as `FIND <n> | TODAY | <who is signed in> ; <on which screen> ; <what they press, in order>`, or `FINDS: none`. Then what you did not look at, and why; the number of pictures; last line `END: <done> of 7`.
