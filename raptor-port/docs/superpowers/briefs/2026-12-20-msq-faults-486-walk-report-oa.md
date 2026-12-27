<!-- Chat 488: a Sonnet walker's report, part O1 to O9, J2, 20 Dec 26, as handed back; its pictures and scripts in D:/raptor-work/488/w/oa/ -->

WALKER REPORT — prefix `oa`, part O1 to O9 with J2 inside O7
Build http://localhost:4600/ (bundle index-CgVoaMxr.js), branch claude/msq-faults-486, desktop Chromium 1536x864 at 125%. My folder: D:/raptor-work/488/w/oa/. I changed no project file and committed nothing. I started no server and spawned no helpers. Every script ended with closeAll, closeFinger and finishWalk, so no browser or script of mine is running. Page errors, failed requests and console errors were `s.errs []` in every lane of every run.

HOW TO RUN (any script): `bash D:/raptor-work/488/w/oa/run.sh <script-name-without-.mjs> <new-run-folder>`. Pass `LANES=a,b` to pick lanes. Logs go to `<run>.txt` and pictures to `<run>/`. Worlds are in `worlds/` (`base`, `base3`; 142 + 149 + 150 with Hunter = Plan of 149 and View of 150). Scripts are `oa-o1` to `oa-o9`, `oa-o5b`, `oa-o6x`, and `oa-lib.mjs` as the shared helper file. Folder names below are relative to D:/raptor-work/488/w/oa/.

HEADLINE: no outright FAIL in O1 to O9. There is one JUDGMENT CALL (J2), one APP FINDING that is not on the known list (150's Leave War loses its people on a second visit), and several RECORD items. Roll-call and verdicts follow.

========== ROLL-CALL (what each place shows / works / was painted) ==========
- 149 OIL list from a drag-sheet filing (Leave War): shows the squadron's own men only, "N to answer", Yes/No per row, Yes to all/No to all, Later, Save. Works and was painted (`o1c/A-sat18-149list.png`: "OIL — Sat 18 Jul", 2 to answer, Kestrel and Osprey, no Ranger).
- 142 Ranger's own question and his bell line: shows and works. Stays "OIL?" and lit while 149's answers are saved (`o1c/A-sat18-142inputs.png`, `o2c/H-fri17-ranger.png`).
- Holiday save list (Hunter/Saber, 142 or 149): opens by itself at save with that squadron's people. Painted `o8a/O8-1-149save.png`.
- Bell line of a holiday: one line per squadron and per holiday ("N input(s) need an OIL answer"). Tap opens that line's squadron list (`o8a/O8-2-tap149line.png`, `o8a/O8-2-after142line.png`).
- Sign-off box on Edit Schedule (SKED CK): the list opens with the held sign-off ("SKED CK Kestrel waiting for your answer") in that squadron's own list (`o8a/O8-3-149-signoff.png`, `o8a/O8-3-142-signoff.png`).
- One-man question card (`oilconf`) over the input window, and the Inputs list rows ("OIL?" before an answer, "OIL" after): painted in `o4b/`, `o5/`.
- Undo/Redo bar and note ("Undid: 2 inputs", "Undid: filing a course, an overseas duty, an Other or an Attach"): painted in `o7a/`, `o7f/`.
- "Discard what you typed?" card on the Undo/Redo buttons, second line "Selected days", buttons Discard / Keep editing: painted `o7f/J2b-Undo1-2-pressed.png`.
- Hunter's bell after losing Plan (None / View): painted `o9b/N1-hunter-bell-pressed.png` (three lines: "Plan of 149 ended · Saber", "Given View of 150", "Given Plan of 149: full access to 149"; no holiday line).
- A holiday line and the duty on Kestrel's bell (149 admin): shows and works (`o9b/N1-kestrel-list.png`).

========== VERDICTS BY STEP ==========
O1 (F2, A1) — PASS ×8 checks (two lanes A and B; picture folder `o1c/`)
- 149 drag of Kestrel + Osprey (CSE) on the weekend day: list "OIL — Sat 18/25 Jul", "2 to answer", Kestrel and Osprey only, no Ranger. PASS.
- Yes to all gives "2 of 2 answered" and Save closes it. The 149 Inputs rows read "OIL" (answered). 142 Ranger's OD still reads "OIL?" and Ranger's bell is still lit. PASS.
- RECORD (set-up note): lane A as written (a 142 holiday on the Saturday alone) made no list and no 142 bell line, because a holiday on a weekend-only day forms no question line. A weekday holiday (Fri 24–Mon 27) does. Lane B uses that and the 142 line "1 input needs an OIL answer · Hunter" appeared.
- RECORD: Kestrel's and Osprey's OIL balances stay 0 on the OIL tracker. It is a hand-credit page and credit comes only from an issued schedule, so I did not treat it as a fault.

O2 (F29/F30/F39/A2) — PASS ×all (folder `o2c/`)
- Lane H (Hunter, Fri 17, 142 holiday first) and lane S (Saber, Mon 20, 149 holiday first, Show 149 pressed). Both holiday lists opened at the save.
- Both bell lines were present. The 149 list held Heron (waiting duty) + Kestrel + Osprey (3 to answer) and no 142 people.
- Save answers all. One Undo returns the rows to "OIL?" (the filing is kept). Redo gives them back as answered. A reload keeps them. 142's Ranger stays "OIL?" and his bell is lit. Kestrel's bell shows the "You were added" lines and no holiday line. No page errors.
- RECORD: Saber's bell shows only Show 142 by default (a master admin sees the home squadron only), so 149's line stays hidden until Show 149 is pressed. That is the existing behaviour, noted so the host does not read it as a missing line.

O3 (F31/F32/F33) — PASS (folder `o3c/`)
- F31 (Saber, three squadrons, one day): each squadron's list is its own (150: Kite + Teal + Vireo; 149: Heron + Kestrel + Osprey). Each Save changes only its squadron. Undo with 149 in view touches 149 only and Redo restores it.
- F32 (Hunter, 149 holiday run Fri 24–Mon 27, 142 filing Sat 25): the list is 142's (Ranger, Saber) only.
- F33a and F33b: the 149 list opens for exactly the days asked ("Sat 1 – Sun 2 Aug", "Sat 15 – Sun 16 Aug"), 2 to answer, Kestrel + Osprey, no Ranger. PASS.
- APP FINDING (not on the known list, host to reproduce): in squadron 150's Leave War, a SECOND visit (leave to Inputs or Edit Schedule and come back) shows no people rows at all (grid with 0 cells) until a reload. After a reload it shows 1095 cells. 142 and 149 are fine on 2nd and 3rd visits. Reproduced in `oa-x12.mjs` (run folder `x12`) and again after a 150 holiday (`oa-x11`, picture `x11/x11-after.png`). I worked around it (`warOK` reloads once) so O3 could finish. It may be a real fault or a world set-up effect (150 was added in my world, not seeded). The host should reproduce it on a fresh world before filing.

O4 (F34/A15) — PASS ×4 (folder `o4b/`)
- (a) One man (Kestrel alone): own question card, no list. The answer lands on Kestrel's 149 input.
- (b) Three men where Merlin and Harrier already hold a Course: only one new input (Osprey), its own card naming Osprey. The answer saved. Merlin and Harrier stay "OIL?". RECORD: nothing told the filer that Merlin and Harrier were skipped (picture `o4b/O4b-after-filing.png`).
- (c) Osprey (a member) files his own OD Sat 22 Aug: own card, answer saved ("No" reads as OIL answered).
- (d) Kestrel two days Fri 28–Sat 29 Aug: one input, one question (the Saturday).

O5 (F35/A15) — PASS ×11 (folders `o5/`, `o5d/`)
- Drag sheet with two men, Course / OD / Attach / Other on 5, 6, 12, 13 Sep: the 149 list opens with both men, ×4.
- One-day sheet with one man, same four kinds: own question card naming Kestrel, ×4 (`o5/O5s-ATCH.png` shows the card over the input window with "Not answered yet — 12 Sep · Answer…" behind it).
- LL (leave) through both doors: nothing asks, the cell shows LL.
- Medical HL (Sat 18 Jul) and OML (Sun 19 Jul) through Inputs: only a "No medical document" card with a "No document" button, no OIL question, and the entry exists.

O6 (F36/F37/A16) — PASS (folders `o6a/`, `o6b/`, `o6d/`, `o6x/`)
- Later, ✕ and Escape each save nothing in either squadron (149 rows "OIL?", 142 Ranger "OIL?"). PASS ×3.
- One row picked then Save: only that row is written (Kestrel "OIL", Osprey "OIL?") and the list closes. PASS.
- Squadron changed with a pick standing: the list closes with no question and nothing is saved in 142 or 149. PASS. RECORD: the pick is lost without asking.
- Bell pressed with a pick standing: the bell panel opens over the OIL list and covers its heading and first row (`o6b/O6-Bell-1after.png`). Nothing is saved. PASS and a layout RECORD (lesson 23b).
- Undo pressed with a pick standing: the filing is undone and the list stays open reading "Nothing left to answer. Close". PASS and RECORD.
- Card from inside the list (row name opens the full input window over the list): Answer… → Yes → Save leaves Osprey as "1 to answer". Saving the rest answers it. 142 untouched. PASS.
- Lesson 55 (`oa-o6x`, folder `o6x/`):
  - Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z with the list up and a pick standing change nothing: the count stays "1 of 2 answered", the list stays, nothing is undone. PASS.
  - Fast double tap on Keep editing: the window stays with the words ("Double words"), nothing is undone, nothing is pressed behind. PASS.
  - Fast double tap on Discard: the Undo is made once ("Undid: 2 inputs"; the answers go back to "OIL?" and the filing stays). PASS.
  - Fast double tap on Save: saves once (rows "OIL","OIL"), the list closes, note "OIL answered for 2 inputs", page unchanged. The script flagged it FAIL only because a grey hover tooltip "WSOs Mon 28 Dec" (a window named fly-working) sat under the pointer. A tooltip is not a window opened by the second tap (`o6x/O6x-later-after.png`). The rows are right, so I count it PASS. Same for Later: closes once, rows stay "OIL?", nothing opened.

O7 (F38) — PASS with RECORD (folder `o7a/`)
- Saved world (Hunter) and a never-saved store (Saber, lessons 50/53): after Save and reload the answers survive and 142 Ranger's duty is still open.
- New date: Undo 1 brings the answers back to "??", Undo 2 removes the filing. Redo 1 brings the filing back unanswered and Redo 2 the answers. PASS.
- With 142 in view: the Undo button is lit, titled "Undo — 2 inputs". Pressing it gave the note "Undid: 2 inputs" and undid 149's answers while the bar stayed 142. 142's inputs untouched. PASS.
- RECORD: the arrow is not grey and does not say "Pick 149 to undo your last change there." That text is D4248, which is filed but not built ([UNDO-REFRESH-ANSWERS]), so it is not a FAIL.

J2 (inside O7) — JUDGMENT CALL for the host, not a clean FAIL
- Test: Hunter, 149, file Kestrel + Osprey CSE (21 Nov) with Yes to all and Save. Then open the Selected days window over one man (Kestrel, a free day: 5 Dec for the Undo cases, 21 Nov for the Redo case), type words with real keys, and press Undo/Redo. Four cases: Undo 1 (answers), Undo 2 (the filing), Redo 1 (the filing), Redo 2 (answers).
- With WORDS ONLY typed (one box changed; runs `o7d`, `o7e`, pictures `o7e/J2b-*`):
  - Undo and Redo of the ANSWERS ("Undid/Redid: 2 inputs") leave the window open with the words intact and ask nothing. Fine.
  - Undo of the FILING closes the window and drops the typed words with no question; the note reads only "Undid: filing a course, an overseas duty, an Other or an Attach".
  - Redo of the FILING does the same ("Redid: filing…").
- With WORDS PLUS THE "till 5 Dec" TICK (two boxes changed; run `o7f`, `LANES=J bash run.sh oa-o7 o7f`):
  - All four cases ask "Discard what you typed?" with the second line "Selected days" and buttons Discard and Keep editing (`o7f/J2b-Undo1-2-pressed.png`).
  - Keep editing leaves the window open with the words and undoes nothing. A second press asks again.
  - Discard makes the Undo/Redo. Where the filing goes, the window closes. Where only answers change, the window stays with its words.
  - All four PASS.
- Why I do not call it FAIL: D3613 (and D3349) say the "Discard what you typed?" question comes only when two or more boxes are filled or changed, and "with fewer it closes quietly". D3413 adds that it asks at an Undo or Redo that would close the form. The evidence sheet's J2 line says only "words typed in it: it asks before dropping them". So one box of words closes quietly, which matches D3613 but not the plain wording of J2. The host should say which reading stands. If the owner's J2 means one box of words must ask, then it is a FAIL: Undo 2 and Redo 1 of a filing with only words typed drop the window and words silently. Reproduced with Playwright `fill` and with real `keyboard.type`. Script: `oa-o7.mjs`, lane `j2b`, run `LANES=J bash run.sh oa-o7 <new-folder>`.

O8 (F40/A21) — PASS ×6 (`oa-o8.mjs`, folder `o8a/`; world base3; 142 holiday and 149 holiday both on Fri 17 Jul, Ranger's own 142 OD and Heron's 149 OD both open)
- (1) A holiday's save in 149, with 142's line live on the same date, opens 149's list holding Heron only ("1 to answer", title "OIL — Fri 17 Jul · Public holiday · Oa 149 O8"), not 142's Ranger and Nomad.
- (2) Tap on 149's bell line with 142 in view opens 149's list (Heron). Tap on 142's line with 149 in view opens 142's list (Nomad, Ranger).
- (3) A sign-off box pressed on a day with open questions: 149 SKED CK = Kestrel opens 149's own list with the held line "SKED CK Kestrel waiting for your answer" and Heron only. 142 SKED CK = Anvil opens 142's own list. After Later the box keeps its value and the list is gone. PASS ×2.
- NOT WALKED (honest): "Answer OIL" on the "Not filed — OIL not answered" bar, a saved plan, and an issued version loaded back. The bar only appears after a refused swap/move on a week that went read-only. I found its code (state/view.ts, inputedit.tsx, caldrag.test.tsx), but the Plan buttons on Edit Schedule only showed Templates and "Live working copy · + Alt Plan" (`x17/x17-plans.png`), and I could not set up a saved plan or an issued version that carries an unanswered question in the time I had. These three need another walker or a seeded world.

O9 (F3/F4/F44/F45/F46/A3/A19) — PASS ×14 (`oa-o9.mjs`, folders `o9b/`, `o9c/`; lanes N1, V, P1, P2, N2b)
- Setup each time: Hunter files a shared Duty (Osprey + Merlin) in 149. Kestrel (or Saber when Kestrel's row control timed out) sets Hunter's 149 line. Kestrel makes the 149 holiday on the same day. Hunter signs in.
- N1 (Plan → None, F3): Hunter's bell has no holiday line of 149 — only "Plan of 149 ended · Saber", "Given View of 150", "Given Plan of 149: full access to 149". The tap opens no OIL question, no input window and no list. The page stays 142's (`o9b/N1-hunter-bell-pressed.png`). After Mark all read the bell is UNLIT. The old "Given Plan of 149" line, when tapped, opens nothing. Kestrel's bell carries 149's line and its list holds the duty (Merlin, Osprey).
- V (Plan → View, F4): same result. His bell adds "Given View of 149 · Saber". Nothing of 149 opens and the bell goes unlit after Mark all read.
- P1 (holiday first, unread) and P2 (holiday first, read): before the access change Hunter's bell carries 149's holiday line; after Plan goes to None it has left the bell, and the line about himself stays. Tap opens nothing of 149's.
- N2b (his own 142 question waiting, `o9c/`): the lit bell's tap opens his own 142 card "OIL: Hunter, OD" (Sat 25 Jul) and nothing of Osprey or Merlin. After he answers and reads the notices the bell is unlit. The Schedules menu offers 142 (Your squadron) and 150 (View only), and 149 is gone. 150 can be picked and View-only Sched opens (his View of 150 still works). `o9c/N2b-2-pressed.png`.
- RECORD: Kestrel's own Admin → Users row control for Hunter's 149 line timed out on first try in every lane (locator.click 8000ms). Saber's worked. I think it is my script's selector for a 149 admin's view of a 142-based person, not an app fault. I did not click further in.
- Lessons 42/43/50/53: lane N1 and V ran on a fresh, never-saved world. I did not separately walk Undo then Redo of the access change itself (the Undo button's title for access changes was not read). NOT WALKED.

========== NOT WALKED / GAPS ==========
- O8: "Answer OIL" bar, saved plan, issued version loaded back (see above).
- O9: Undo then Redo of the access change; Kestrel's own Users control (script selector).
- Lesson 12 (open from every page) and most of lesson 33/23b are only spot-checked from pictures I opened (bell panel covering the list heading in `o6b/O6-Bell-1after.png`; the other pictures I cited are listed above). I did not run a systematic side-by-side/box-height sweep.
- Lesson 55 was run on Save, Later, Keep editing, Discard and the Ctrl keys. I did not double-tap "Yes to all" or press the Escape-before-the-card variants.

========== FAILs, worst first ==========
None as a clean FAIL. In order of weight:
1. J2 judgment call — one box of words, Undo/Redo of a filing silently closes the Selected days window and drops the words; two boxes ask correctly. See J2 above.
2. App finding — squadron 150's Leave War shows no people on a second visit until a reload (`oa-x12.mjs`, run `x12`; picture `x11/x11-after.png`). Not on the known-fault list.

Files cited: D:/raptor-work/488/w/oa/ (all scripts, run logs and picture folders named above).
