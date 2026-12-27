<!-- Chat 488: a Sonnet walker's report, part OW1 to OW6, the steps still owed, 20 Dec 26, as handed back; its pictures and scripts in D:/raptor-work/488/w/ow/ -->

WALKER REPORT, prefix `ow`, steps OW1 to OW6 (chat 488, 20 Dec 26)

Build: http://localhost:4600/ (bundle index-CgVoaMxr.js), desktop Chromium 1536x864 at 125%. All my files are in D:/raptor-work/488/w/ow/. I changed no project file and started no server or helper. Every script ended with closeAll, closeFinger and finishWalk, so no browser of mine is running. `s.errs` was `[]` in every lane of every run, and the live-app run also showed no page or console error. The scripts' "PASS" lines test my judges; I opened and read the pictures I cite.

SET-UP (through the app's own controls)
- Worlds are in D:/raptor-work/488/w/ow/worlds/. All three start from oa's `base3` (142, 149, 150; Hunter has Plan of 149 and View of 150).
- `ow1` is made by `ow-w1.mjs`. On Fri 17 Jul, 142 has Ranger's OD, Nomad's OD and a 142 holiday line. 149 has Heron's Training (06:00–18:00) and a 149 holiday line. Both lists were left with Later, so both squadrons have unanswered questions on the same date. The bell is lit.
- `ow2` is made by `ow-w2.mjs`. It is the same plus a 142 Training for Hex, and is used for OW2, OW3, OW4 and OW6.
- `ow3` is made by `ow-w3.mjs`. In 149, Lark joins Fri 17 and Osprey is posted overseas from Fri 17. It is used for OW5.
- The Board is read through its own controls. I used `window.DAYS` and `window.INPUTS` only to read results, never to change anything.
- To raise the bar I used the day's Board, not Edit Schedule's week page. I dragged the duty man (Merlin) onto the unanswered Training row's only man (Heron). That gives "Swapping Merlin and Heron", and "Don't swap" leaves the bar.

HOW TO RUN
- `bash D:/raptor-work/488/w/ow/run.sh <script-without-.mjs> <new-run-folder>`. Logs go to `<run>.txt`, pictures to `<run>/`. `LANES=a,b` picks lanes.
- Scripts are `ow-o1` to `ow-o6`, `ow-o6c`, `ow-o6live`, and `ow-lib.mjs` as the shared helper file.
- If a run shows "WAIT", another chat has the PC; run it again.

VERDICTS

OW1: "Answer OIL" on the bar. PASS ×17 over five lanes, each in a fresh browser (`ow-o1`, lanes a to e; folders o1b, o1c, o1c2, o1e).
- Lane a (Kestrel, 149 in view, 142's Nomad and Ranger also unanswered on Fri 17):
  - The drag opens "OIL: Merlin, Training — Swapping Merlin and Heron". No Ranger or Nomad. Nothing moved.
  - "Don't swap" leaves the bar: "Not swapped — OIL not answered", with Answer OIL and OK. It sits on the Board's top bar as one amber line. Nothing moved.
  - Answer OIL puts the same 149 question again. Yes, then Swap. The ground row reads TRAINING:Merlin. Training carries {Fri 17: 1} and Heron is on the duty.
  - I diffed every input of every squadron before and after. Only the 149 Training input changed, so 142's two questions are untouched.
  - Pictures: o1b/a-1-question.png (read), a-2-bar.png (read), a-5-swapped.png.
- Lane b (backing out): "Don't swap", then OK. The bar closes, nothing is asked, nothing moved, and the Undo button stays dead (disabled, title "Undo"). o1b/b-3-ok.png.
- Lane d (Saber, master admin, 149 picked): same as lane a. The question is Merlin/Heron only, the bar stands, Answer OIL asks again, and the swap is made. Only 149's Training changed. o1c/d-3-asked.png (read).
- Lane e (Kestrel): Board closed with Done. The bar is still there on the page (Edit Schedule). Answer OIL pressed on the page asks the same 149 question. o1e/e-3-asked.png.
- Lane c, RECORD: changing squadron while the bar stands (Saber, 149 → Done → bar on the page → picker 149 → 142, and again → 150). The bar disappears the moment the squadron is changed. Nothing is asked and nothing is made. Back in 149 the bar does not come back and the swap is not made.
  - No word tells the person the unanswered swap was dropped.
  - All inputs and the ground row were unchanged at the end (no diff).
  - Pictures: o1c2 (new run), o1c/c-3-page-with-bar.png (read; the bar is on the page under Saber's bar), c-4-pick-142.png (read; 142's page, no bar and no question).
  - I did not walk the squadron picker by keyboard.
- I did not repeat the "changed squadron" case as Kestrel, who can only pick 149 or 150.

OW2: a saved plan on Fri 17 (+ Alt Plan). PASS, nothing names another squadron. Script `ow-o2` (folder o2e). Lanes: k = Kestrel in 149, h = Hunter in 142, s = Saber in 149.
- + Alt Plan makes "Plan B", which is live at once. Plan A shows "tap to make it the live day". Nothing was asked, no bar, no list, no toast.
- I edited over Plan B on the Board with a swap, answered Yes. Then I brought Plan A live, Plan B live again, and Plan A live again.
  - Switching a plan asks nothing at all. Only the input's answer changes, and the input stays as the answered swap left it. The Training row keeps the swapped man in both plans.
  - Only the one answered input changed; nothing else did.
- A second edit left unanswered ("Putting Osprey in place of Merlin", Don't swap) made the bar. I then brought Plan A live over the standing bar and pressed Answer OIL.
  - Lanes k and s: the question is asked again, "OIL: Osprey, Training — Putting Osprey in place of Merlin", 149's men only (o2e/k-7-answer.png, read).
  - Lane h (142): Answer OIL puts no question. The bar closes and the app says "That row has changed — not swapped", with nothing made. The picture is o2e/h-7-answer.png (read).
  - Why 142 refused: after the plan switch the two seats of the waiting swap held the same man. My own toast reader missed that toast, but the picture shows it.
- 142 in view, as Hunter and as Saber (lane s ended in 149; I did not repeat 142 as Saber): nothing of 149 was asked.
- A plan carries no OIL question of its own. The questions belong to the inputs, which are not part of a plan.
- RECORD (not an OIL point): after the swap in Plan B and a switch to Plan A, Merlin stands on both the SDO duty of Plan A and the (input-derived) Training row. That follows from the input being shared.

OW3: an issued version loaded back. PASS in both lanes (Kestrel; Saber with 149 in view). Script `ow-o3` (folders o3c, o3d).
- Signing the first box (CUR CK Kestrel) opens "OIL — Fri 17 Jul · Public holiday", 1 to answer, Heron only, with "CUR CK Kestrel waiting for your answer". It is 149's list (o3c/k-0-signlist.png). Yes to all and Save signed all four boxes. The sign-off boxes of 149 offer "Hunter · 142" and "Saber · 142" as well as Kestrel (that is D4281's S-part, not mine).
- The toast reads "Friday published and approved".
- I changed the day with an answered Board swap. The day then reads "1 change". The version menu lists "Live working copy ●live now — differences from Original go out as AL1", "Original — read-only — look, don't change", and "+ Alt Plan".
- Original is read-only. Its day shows "Viewing the issued Original" with "← Back to live copy" and "Load onto working copy".
- "Load onto working copy" opens no OIL question and no list. It shows the confirm "Discard 1 edit & load — confirm" and "Keep editing". Pressing the confirm gives: "Friday is back to the Original. Viewers still see the Original. 1 change to a member's input stays pending. A load never puts back a member's own input."
- The inputs were not changed by the load. Merlin stays on the Training row, and the day still reads pending.
- Back to the live copy and reload: nothing asks. Only 149's input changed throughout.
- Pictures: o3b/k-6-original.png (read), k-6b-load-pressed.png (read).

OW4: calendar drag of an input, rows off and on. PASS ×10 per lane in each of three lanes (Hunter, Saber, Kestrel). Script `ow-o4` (folders o4g, o4h, o4i).
- (A) Osprey's Duty dragged Mon 20 → Sat 18 asks "OIL: Osprey, Duty — Moving Duty to 18 Jul". Don't move leaves "Not moved — OIL not answered". Answer OIL asks Osprey again. Yes and Move: toast "Moved to 18 Jul", and the input carries {Sat 18: 1}.
  - Hunter's bell is also lit for 142 (his own 142 line "3 inputs need an OIL answer") and for 149. Nothing of 142 opened. Picture o4g/hA-dropped.png (read; it shows the red bell dot).
- (B) Merlin's Duty dragged Tue 21 → Fri 17, a date where 142's own holiday question is also waiting. The question is Merlin's own. No OIL, Move, "Moved to 17 Jul".
- (C) A duty shared by two 149 men, dragged to Sat 18, asks "OIL: Gannet +1, Duty" (Kestrel's lane: "Gannet +2", because Kestrel is pre-picked as filer). Don't move leaves the bar.
- (D) Board, Friday, Personal Inputs: Reject on Merlin's Duty (answered No OIL) asks nothing and the toast reads "Merlin's Duty taken off the programme". "→ GROUND" puts it back asking nothing (already answered).
  - Heron's Training (never answered): Reject asks nothing. "→ GROUND" asks "Putting Heron's Training back on the programme". Don't put back leaves "Not put back — OIL not answered". Answer OIL asks Heron again. Yes and Put back: "Heron's Training added to the ground programme".
- (E) A duty shared by Raven + Gannet on Thu 16 (the day then made a 149 holiday, Later): the list names "Gannet, Raven". Reject, then "→ GROUND", asks "Putting 2 people's Duty back on the programme". Both the question and the Answer OIL repeat name 149 men only.
- The other-squadron names I tested for: Ranger, Nomad, Hex, Fable, Bolt. None appeared in any question, bar, list or toast.
- The "put back" button is labelled "→ GROUND" in Personal Inputs, not "Accept".

OW5: Insights. RECORD, no verdict. Script `ow-o5` (folder o5c). World ow3 (Lark joins Fri 17; Osprey posted overseas from Fri 17), Kestrel, 149.
- Week Jul 13 – 19 ("Week insights · Jul 13 – Jul 19"): "NOT ON THE FLYING PROGRAMME · 1 AVAILABLE" lists Lark only.
  - Osprey is not listed. He appears in the flying load with 2 sorties and in work hours at 20h50.
  - Lark is listed as available although he joins only on Friday.
  - Picture: o5c/k-1-notflying-jul13.png (read). The window scrolls itself (box scrollHeight 903, clientHeight 724). Scrolled by scrollIntoView on the heading, the scrollTop went 0 → 178.
- Week Jul 20 – 26: "NOT ON THE FLYING PROGRAMME · 10 AVAILABLE": Condor, Falcon, Gannet, Harrier, Heron, Kestrel, Lark, Merlin, Raven, Shrike. Osprey is not listed. The window says "Nothing scheduled this week." Picture o5c/k-2-notflying-jul20.png (not opened by me).

OW6: Edit Schedule's week page against the Board. RECORD. Script `ow-o6` (folder o6b, lane k; o6c, lane h) plus `ow-o6c` (control) and `ow-o6live`.
- Setup on Fri 17, as Kestrel in 149 (duty SDO holds Merlin, Training ground row holds Heron) and as Hunter in 142 (SDO holds Bolt, Training holds Hex). Each press is a real mouse click at the measured centre of the target. The week page's crew list was set to Friday first.

| Press | Week page | Board |
|---|---|---|
| "+ add" of the duty row that holds a man | Nothing armed. `window.ARM` stays null. Crew head stays "Aircrew · ‹Friday›". The click lands on the row's box (DIV.ppl one); the "+ add" itself takes no click. | Arms the row. ARM = `d:4.0.0.+`. The crew list's head changes to "Tap a name to plan · Friday". A "Planning Duty · SDO" card appears with ✕. The row's people cell gets a dashed box (o6a/k-board-duty-1-add.png, read). |
| "+ add" of the ground row that holds a man | Nothing armed. | Arms the row. ARM = `g:4.0.+` (142: `g:4.2.+`). Head becomes "Tap a name to plan · Friday". Card "Planning Ground · TRAINING". |
| Press the filled seat (the puck) on either row | Nothing armed. | Nothing armed, on both rows. |

- Same result for 149 (Kestrel) and 142 (Hunter).
- On the Board Escape also closes the Board, so I reopened it before each press.
- Control: on the same week page, pressing an empty programme row ("SODB" `a:4.0.+`, 142 Friday) arms it. ARM = `a:4.0.+`, head "Tap a name to plan · Friday" (o6cc/c-empty-armed.png). So the week page arms empty rows but not a row that already holds a man.
- Live app (https://seejiaokai.github.io/Raptor/, bundle index-DgerI-AA.js, page title "TALON — 142 Flying Programme"): it opened. I signed in with the demo sign-in `ad`/`a` (Saber) and entered nothing else.
  - Week page (Mon 13): "+ add" of the filled duty row (`d:0.0.0`, mamba) and of the filled ground row (`g:0.0`, dj, "HQ ENGAGEMENT") arms nothing. Head stays "Aircrew · ‹Monday›".
  - Board: both "+ add" presses arm ("Tap a name to plan · Monday", "Planning Duty · SDO" / "Planning Ground · HQ ENGAGEMENT"). The seat presses arm nothing on either surface.
  - So the week page and the Board behave the same on the live app as on this build. The week page's "+ add" on a filled row is not a regression of this build. Pictures: o6live/ (week-duty-1-add.png etc.; not opened by me).
- Before, sa and sb's reports said the week page arms nothing here. That is confirmed.

FAILs
None for OW1 to OW6. There is nothing to repeat in a fresh browser; I ran each lane in its own fresh browser.

NOTES (not FAILs)
1. OW1 RECORD: changing squadron while the bar stands drops the unanswered change silently (see above). The host decides if a word should say so.
2. OW2 RECORD: lane h's "That row has changed — not swapped" toast is the app's own answer. The bar and the toast closed together, with nothing asked.
3. In OW1 and OW2, the Board's question title names only the incoming man ("OIL: Merlin, Training" for a swap of Merlin and Heron), by design.
4. Heron on Fri 17 is also on local leave in the demo data, so his Training row draws a red conflict (and an unpublished-day amber warning "Not published yet, so nobody earns OIL…"). Not an OIL point.
5. The Board does not hold a day: opening it from the week page for day 4 sometimes started at Monday in my first runs (the press landed on the "Mon 13" chip because my drag started under the sticky top bar); I fixed my scripts by scrolling the grip into view and by pressing the day chip until the heading names the day.
6. A shared duty filed by Kestrel pre-picks Kestrel too (3 men). The card then reads "Gannet +2".

NOT WALKED
- OW1: changing squadron while the bar stands, as Kestrel (he has only 149 and 150) and by keyboard. Phone: not mine.
- OW2: a plan carrying a man who has an unanswered question in the plan itself (a plan has no such thing: the answers live on the inputs).
- OW3: the same flow with 142 in view. I only walked 149, in two lanes.
- OW4: the calendar drag on a phone, and a drag of a shared duty whose second man has the holiday.
- OW5: a week in which the posted man does not fly at all.
- OW6: the Board's armed seat then pressing a man in the crew list (I only read what the two presses arm).

Key files: D:/raptor-work/488/w/ow/ow-o1.mjs, ow-o2.mjs, ow-o3.mjs, ow-o4.mjs, ow-o5.mjs, ow-o6.mjs, ow-o6c.mjs, ow-o6live.mjs, ow-lib.mjs, ow-w1.mjs, ow-w2.mjs, ow-w3.mjs, run.sh. Pictures: D:/raptor-work/488/w/ow/o1b, o1c, o1c2, o1e, o2e, o3b, o3c, o3d, o4g, o4h, o4i, o5c, o6b, o6c, o6cc, o6live.
