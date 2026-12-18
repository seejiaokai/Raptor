<!-- A fresh, blind Fable helper, read-only, on the live folder at ff06c01e0, the change as a diff; run 29 Nov 26, chat 213; its report file, saved as written. -->
# Round 3's sentences — scenario design (Fable, blind)

Branch `claude/round3-words-212`, commit ff06c01e0. Read only; nothing built or run. I read the brief, the diff, the
full rows D2615, D2855, D2856, D2940–D2944, D2946, D2802, D2001, the area pages' lines, and the source. I did not open
HANDOFF.md, any evidence sheet, any 29 Nov brief, or any other scratchpad file. No handoff block was pasted into my
context.

All paths below are under `raptor-port/src/`.

## Findings confirmed while reading (stated first, each also carried by a scenario)

- **M1 — the one refusal a person can actually reach still has the old shape.** `ui/InputsCal.tsx:981-982`: the Inputs
  calendar's opened day, a line focused, Delete or Backspace pressed on another man's one-man input says
  `Only Ace or an admin can delete this input` — its own sentence, no full stop, never naming the filer. The three
  toasts D2944 reworded are (the ruling says) reached only by a route the screen does not offer; this one is offered.
- **M2 — the OIL Earn puck hover still says who answered.** `ui/oilmode.ts:805`: `Ace — whoever filed this … answered No
  to OIL; tap to credit him anyway`. F1 took exactly these words off the hint above the same pucks (D2856, D2802).
- **M3 — same window, the count's hover.** `ui/oilmode.ts:615`: `This request follows the answer of whoever filed it —
  tap the count to switch one person`. Untrue the same way where an admin answered on the day's OIL list.
- **M4 — a one-man input's puck hover.** `ui/oilmode.ts:795`: `Ace answered No for this … — tap to put him on it anyway`.
  An admin may answer No for Ace on the day's OIL list; the app keeps no record of who answered (D2802).
- **M5 — the member's own award sheet names the source another way.** `leavewar/ui/BidPicker.tsx:1396-1397`: under the
  same label "Where it came from" it says `Given by an admin — only an admin can change it.` D2941's sentence for that
  source is "Awarded by hand by an admin."
- **M6 — the warning's own sentence still says "Misses".** `engine/validate.ts:218, 221, 225, 226`: `Misses the flight
  brief 10:40–11:00: …`. After this change the week's list reads the heading "Overlap flight brief" and then "Misses the
  flight brief…" on one line; the Scheduler Board's list (`ui/board.ts:518`) shows the sentence with no heading, so there
  the word is "Misses" alone. The page's line 175 says "overlap replaces misses everywhere"; line 400 says the
  sentence's own rewording (D2424, D2427) is drawn, not built. The owner's to decide whether the two may stand together.
- **M7 — the filer can be named when he may not change it.** `ui/inputedit.tsx:2213-2217` `oneManRefusal` names the
  filer when he is not an admin account and the switch-and-kind test passes. It never asks whether he can still sign in
  as a member: the real rule (`state/perms.ts:407-416`) needs a signed-in member. A filer archived, posted out,
  suspended or with no account would still read "Ranger (who filed it)". Not run — a break test below.
- **M8 — which filer.** `oneManRefusal` reads `grpBy` before `by`; the rule (`perms.ts` `filerOf`) accepts either. Where
  the two differ (an input that was of several and is one man's again), the line can name the wrong man or nobody.
  Not run — a break test below.
- **M9 — "two items" said of one item.** `engine/validate.ts:933-937`: "Conflict: in two seats on VL BFM at once"
  carries the same line twice as its two items, so `keptByItems` is true and both the hover and the note say "the same
  two items" / "on 2 items" about one line.

## Readings nobody listed

- **R-a "the same two items" is the same two rows, not the same two things by name.** The key is each row's id
  (`validate.ts:358-368`). Delete a line and make it again with the same name and times: to a person the same item, to
  the app a new one — the warning comes back. Rename the line or retype the ground row from LECTURE to MEETING: to a
  person a different item, to the app the same — it stays hidden.
- **R-b "a warning kept by its man and two items"** covers, in code: every "Conflict" (two lines, a line and a duty
  desk, a line and a ground row, a standby SPARE and anything, two ground rows, two seats on one line) and "Overlaps
  standby" (a ground row, or a Meeting input). It does not cover "Conflict with a request", "On leave + planned",
  "Downchit + planned" — conflicts in a person's eyes, between a man's input and a line — which keep the old note.
  D2855 says "between two schedule items only", so supported; the Meeting input under "Overlaps standby" is the one
  input that does take the new note (D2943).
- **R-c "may change it" is tested for the filer as things stand now, not for the reader.** Switch read on the reader's
  own squadron (`perms.ts:445`); filer's account state not read (M7).
- **R-d "Worked out by the app from the published schedule"** is also said of a credit an admin gave by tapping an
  unlit puck in OIL Earn ("tap to credit him") on a line that earns nothing by default, then publishing. His test for
  the line was "automatically given by the app, not manually given" (D2940).
- **R-e "an accepted duty input"** — every input goes in by itself; whether any "accept" happened before it earned is
  not shown to the person reading the card.
- **R-f "the man it is for"** (F6) — an input of several people, and one for ALL AVAIL, are for no one man.
- **R-g "busy"** (F6) — a man on ATT B may still stand a duty, sim or ground slot (the Logic page's own "Downchit +
  planned" line, `ui/logic-html.ts:189`), and a Meeting across a standby shift is only an advisory.
- **R-h the foot said to the filer himself with the switch off** reads "Only Ace or an admin can change this." A shared
  input tells its filer the switch is off (D731 (8)); a one-man input does not.

## Scenarios — most valuable first

Names: Ace = the man the input is for; Ranger = a member who filed it for him; Outlaw = a member who is neither;
Saber = an admin. "Switch" = Admin's members-file-for-others switch.

1. **The calendar's Delete key on another man's input** — desktop. Setup: switch on; Ranger files a Meeting for Ace on a
   weekday. Sign in as Outlaw, Inputs calendar, open that day, click the line once so it has focus. Steps: press Delete.
   EXPECTED (D2944): "Only Ace, Ranger (who filed it) or an admin can delete this input." Disproved by: any other
   sentence, a missing full stop, Ranger not named (M1). Repeat with the switch off: "Only Ace or an admin can delete
   this input."

2. **The window's foot, all five readers** — both. Same input. Open it from the Inputs List (desktop row; phone card) as:
   Outlaw; a guest; Ace; Ranger; Saber. EXPECTED (F3): Outlaw and the guest read "Only Ace, Ranger (who filed it) or an
   admin can change this.", no Save, no Delete; Ace, Ranger and Saber read no such line and have Save and Delete. For
   the guest: RECORD exactly what it shows if he cannot reach the window at all.

3. **Switch off, each reader** — both. Saber turns the switch off. Outlaw opens the same input: "Only Ace or an admin can
   change this." (F3, D2855). Ranger opens it: RECORD exactly what it shows — he filed it and is now refused; the
   reading's case R-h, shown to him. Switch on again: Ranger has Save back, Outlaw's line names Ranger again without a
   reload.

4. **A stale window meets the switch** — desktop. Ranger opens the input he filed (editable). In a second window Saber
   turns the switch off. Ranger presses Save, then Delete. EXPECTED (D2944): toasts "Only Ace or an admin can change
   this." and "Only Ace or an admin can delete this input."; nothing saved or removed. This is the one on-screen route
   I can see to the two reworded toasts — RECORD if it is refused another way.

5. **The filer who has left** — desktop; break test first. Ranger files for Ace, then Saber (a) suspends Ranger's
   account, (b) archives Ranger, (c) posts Ranger out. Outlaw opens the input each time. EXPECTED (F3: named "only while
   he may change it"): "Only Ace or an admin can change this." Disproved by "Ranger (who filed it)" (M7). Unit break
   test: `oneManRefusal` with the filer's account switched off, and with no account.

6. **The filer's rank changes** — desktop. Ranger files for Ace; Saber makes Ranger an admin; Outlaw opens: "Only Ace or
   an admin can change this." (D2944 — an admin filer is "an admin"). Saber files for Ace; Saber is made a member;
   Outlaw opens: RECORD exactly — by the rule he may now change it, so naming him would be true.

7. **The kind changes under the filer** — desktop. Ranger files a Meeting for Ace. Saber retypes it to a leave. Outlaw
   opens: "Only Ace or an admin can change this." Ranger opens: read-only, same line (F3 — "a kind he may file for
   others"). Retyped back to Meeting: Ranger named and able again.

8. **An admin touches the input** — desktop. Ranger files for Ace; Saber changes its time and saves. Outlaw opens.
   EXPECTED: as on main today for who may (RECORD whether Ranger can still Save), and the foot must agree with it —
   Ranger named exactly when he still can. Disproved by a line naming a man whose Save is gone, or omitting one who has it.

9. **One man, then several, then one** — desktop; break test first (M8). Ranger files for Ace and Bane; Saber takes Bane
   out. Then the other order: Ace files his own, Saber adds Bane, Saber removes Bane. Outlaw opens each. EXPECTED: the
   line names exactly the people whose Save works (sign in as each to check). RECORD both.

10. **An ALL AVAIL input and an input of several keep their own sentence** — both. Ranger files a Duty for ALL AVAIL, and
    one for Ace and Bane. Outlaw opens each, and presses Delete on each line in the calendar's day. EXPECTED (D2944,
    unchanged): "Only Ranger — who filed it — or an admin can change this for everyone." / "…delete this for everyone".
    Disproved by F3's one-man line appearing.

11. **Hide a conflict: hover, note, and it stays** — desktop, then phone for the note. Edit Schedule, a working-copy day:
    put Ace on two flying lines that overlap. Hover the ✕ on "Conflict": EXPECTED (D2946) "Hide this warning. No flag.
    It remains hidden when the same man is on 2 items or timing changed. Else it comes back." Press ✕: EXPECTED (F5)
    "Warning hidden: no flag, not counted. It stays hidden while the same man is on the same two items, even if their
    times change." Move one line's take-off by an hour (still overlapping): stays struck, no ring, not counted (D2001).
    Do the same on the Scheduler Board's list — same hover, same note.

12. **The reading's case, same two items — shown to him.** Continue 11: swap Ace for Bane on one line → Bane's conflict
    shows unhidden; put Ace back → Ace's returns struck (D2001, D479). Then move Ace from the front seat to the back
    seat of the same line: stays hidden (same item). Supported if all hold.

13. **The reading's case, any two items — shown to him.** Hide Ace's conflict between lines 1 and 2. Take him off line 2
    and put him on line 3, which also overlaps line 1. EXPECTED (the app's rule, D2001): a new, unhidden "Conflict".
    Under the other reading of "on 2 items" he would expect it still hidden. RECORD the picture for his look.

14. **Same thing to a person, new thing to the app (R-a)** — desktop. Hide Ace's conflict. (a) Delete line 2, add a new
    line with the same name and times, put Ace on it. (b) Undo back, then apply a day template / bring out a saved plan
    that holds the same two lines with Ace on both. (c) Publish the day, amend it, look at the conflict. EXPECTED: (c)
    stays hidden (as on main); (a), (b): RECORD exactly — the note promised "the same two items".

15. **Different thing to a person, same thing to the app (R-a)** — desktop. Hide a conflict between Ace's flying line and
    a ground row LECTURE. Retype the row MEETING; rename the flying line. EXPECTED: RECORD exactly — the warning's words
    change and it stays hidden; the note said only "even if their times change".

16. **Times change until there is no overlap, then back** — desktop. Hide Ace's conflict; move one line clear (warning
    gone); move it back. EXPECTED (D2001, D2946 "or timing changed"): returns already struck, no ring.

17. **Two seats on one line (M9)** — desktop. Put Ace in two seats of one line. Hover the ✕ and hide. EXPECTED: RECORD
    exactly what hover and note say; they speak of "2 items" / "the same two items" where there is one. The owner's to
    decide.

18. **"Overlaps standby", both makers** — desktop. (a) Ace on SC AM standby and a LECTURE ground row inside it.
    (b) Ace on SC AM and a Meeting input he filed inside it. Hover and hide each. EXPECTED (D2943, D2946): his hover and
    the "stays hidden…" note on both; move the lecture / change the Meeting's time: stays hidden. Disproved by (b)
    reading the old note (its two items exist only when the input has its id).

19. **Every other warning keeps its words** — desktop. Hide one each of: "Conflict with a request", "On leave +
    planned", "Tight turn", "Overlap flight brief", "Long day", a SANS line. EXPECTED (D2855 E10, D2946): hover "Hide
    this warning — it flags no puck and is not counted; it comes back if the situation changes"; note "Warning hidden:
    no flag, not counted. It returns if the warning changes." Then change each (move a time) and see it return.

20. **A standby SPARE and a duty desk conflict** — desktop. Ace as SC AM SPARE and on a duty desk at once; also a
    conflict raised from the ALL AVAIL window's seats. Hover, hide, move times. EXPECTED: as 11 (these are "Conflict"
    lines with two items). RECORD the one from the ALL AVAIL window.

21. **The note on a phone** — phone (402 wide). Hide a conflict in Edit Schedule and on the Scheduler Board. EXPECTED:
    the whole 118-character note readable, not cut, not covering the control just pressed, gone by itself. A phone has
    no hover, so this is the only sentence he gets there — RECORD a picture right after the tap.

22. **Who sees the ✕ at all** — both. A member, a guest and View-only Sched on a day with a hidden and an unhidden
    conflict; a published day; a look at an old version. EXPECTED (D475, D471): no ✕, no arrow; the hidden line struck
    as it went out; the line's own hover "Hidden — it flags no puck and is not counted. Jump to the puck that caused
    this" unchanged.

23. **"Overlap" everywhere a person meets the four checks** — both. Make all four (something inside a flight's brief, a
    flight's debrief, an EP sim's brief, a sim's debrief). Look at: Edit Schedule's Legend; View-only Sched's Legend;
    the week's warning list headings; the flagged puck's hover and its B / D chip's hover; the Logic page's four names
    and its key; Insights' list of warnings by type; a published day's list and a look at an old version. EXPECTED (F4):
    "overlap … brief/debrief" under B and D, never "misses", chips still B and D. Then RECORD the line's own sentence
    beside its heading, and the Scheduler Board's list, which has no heading (M6) — for his look.

24. **The Legend on his phone** — phone (402 wide), Edit Schedule, Legend open, the AIRCREW tab parked at the right.
    EXPECTED (D2081, D2082): "overlap sim debrief" — one letter longer than the words it replaces — clear of the tab,
    the Legend the same height as on main; View-only Sched's too.

25. **The OIL card, three sources, two readers** — both. (a) Ace flies on a published Saturday. (b) Ace has a Duty input
    on a Sunday, OIL answered Yes, day published. (c) Saber awards Ace a day by hand on the grid; (d) Saber awards one
    from the OIL tracker. Open each cell as Saber and as Ace (on a day open for bidding, and on a closed day).
    EXPECTED (D2941): (a) "Worked out by the app from the published schedule." (b) "Worked out by the app from an
    accepted duty input." (c), (d) "Awarded by hand by an admin." — on every sheet. Disproved by Ace's closed-day sheet
    reading "Given by an admin — only an admin can change it." (M5). RECORD the "Given by" row beside it when no giver
    was typed ("Not given" under "Awarded by hand by an admin.").

26. **A day holding more than one credit** — both. A Saturday where Ace flew (published) and also has an accepted Duty
    input with Yes; then add a hand award on the same day. Tap the cell. EXPECTED: RECORD exactly — which sentence the
    card picks for two app sources, and what the day's list says once the award joins ("OIL earned … · given by
    Weekend/PH" beside "OIL award"), since that list names the source in a third vocabulary.

27. **A credit an admin tapped in OIL Earn (R-d) — the reading's case, shown to him.** A published Saturday with Ace on a
    line that earns nothing by default (a spare at home, an AVALON line). In OIL Earn Saber taps his unlit puck to credit
    him and publishes again. Open Ace's cell in the Leave War. EXPECTED: RECORD exactly. If it reads "Worked out by the
    app from the published schedule.", that is the owner's to decide against D2940's "not manually given".

28. **The OIL Earn window for an ALL AVAIL input, answered by an admin** — desktop, then phone. Ranger files a Duty for
    ALL AVAIL on a Saturday and leaves the OIL question; Saber answers No on the day's OIL list. Open OIL Earn on that
    row. EXPECTED (F1): hint "The OIL answer for this … is No, so by default nobody behind it earns. Tap an unlit puck
    to credit a man; tap a lit one to stop his credit." Then hover an unlit puck and the count: EXPECTED (D2802) no
    sentence says who answered. Disproved by "whoever filed this … answered No to OIL" (M2) or "follows the answer of
    whoever filed it" (M3). Unanswered: "has not been answered yet" on both hint and puck. Answer Yes: no hint.

29. **A one-man input answered No by an admin** — desktop. Ace's own Duty input on a Saturday, unanswered; Saber answers
    No on the OIL list. OIL Earn, hover Ace's puck. EXPECTED (D2802): names nobody as the one who answered. Disproved by
    "Ace answered No for this …" (M4). Also an input of Ace and Bane answered No: hover each puck, RECORD.

30. **The Logic page's input line against the app** — desktop. Read "An input closes its hours". Then on a working-copy
    day test each clause with Ace: file a course for 09:00–12:00 as a member — the crew list refuses him for a 10:00
    line at once (true "from the moment it is filed"); Saber rejects it, cancels it (CX), marks it Info only — each time
    he is free again; a SANS availability filing and an upchit never close him. EXPECTED (D2942): every clause holds.
    Then RECORD the three edges for his look: an ATT B man (still allowed a duty, sim or ground slot — R-g); a Meeting
    across his standby shift (advisory only); an input of several people and one for ALL AVAIL ("the man it is for" —
    R-f). And the check's name above the new line still reads "An input closes its hours".

## Missing call sites — places still saying an old or untrue sentence

| # | File and line | Where a person meets it | What it says |
|---|---|---|---|
| M1 | `ui/InputsCal.tsx:981-982` | Inputs calendar, a day opened, Delete key on a one-man input he may not delete | `Only <man> or an admin can delete this input` — no filer, no full stop |
| M2 | `ui/oilmode.ts:805` | OIL Earn, hover of an unlit puck behind an ALL AVAIL input or an input of several | "whoever filed this … answered No to OIL; tap to credit him anyway" |
| M3 | `ui/oilmode.ts:615` | OIL Earn, hover of a request's item | "This request follows the answer of whoever filed it — tap the count to switch one person" |
| M4 | `ui/oilmode.ts:795` | OIL Earn, hover of a man's puck on his own input | "<man> answered No for this … — tap to put him on it anyway" |
| M5 | `leavewar/ui/BidPicker.tsx:1396-1397` | Leave War, a member's own award on a day not open for him | "Where it came from: Given by an admin — only an admin can change it." |
| M6 | `engine/validate.ts:218, 221, 225, 226` (shown by `ui/html.ts:1221`, `ui/board.ts:518`, `ui/html.ts:2661`) | every warning list, after the heading; alone on the Scheduler Board | "Misses the flight brief …", "Misses … debrief …" — ruled under D2424/D2427, not built |
| M7 | `ui/inputedit.tsx:2213-2217` | the foot and the three toasts | may name a filer who can no longer sign in as a member (not run) |
| M8 | `ui/inputedit.tsx:2215` | the same | reads `grpBy` before `by`; the rule accepts either (not run) |
| M9 | `engine/warnhide.ts:43` with `engine/validate.ts:933-937` | hover and note on "Conflict: in two seats on … at once" | "2 items" / "the same two items" for one line |

Also unchanged and worth his eye, not untrue: `ui/logic-html.ts:186` the check's name "An input closes its hours" over a
line that now says "busy"; `leavewar/ui/DayList.tsx:283-293` "OIL earned … · given by Weekend/PH / Duty input" — the
day's list words for the same sources the card now names.

## Explicit negatives

- I searched the app source for "your own inputs", "only edit your", "only delete your", "Only a scheduler can move
  someone else's input": none left outside comments and tests.
- "Earned off", "the OIL follows", "change that input, not the schedule": none left.
- "Whoever filed this … answered No" in the hint: gone; the three hovers above are what remains.
- "comes back if the situation changes" and both hidden notes exist once only, in `engine/warnhide.ts`; the board's and
  the week's ✕ both read `hideTitle(w)`; the one toast reads `hideNote(w)`. No third ✕: the day panel's list
  (`ui/html.ts:2650-2662`) has no hide control.
- "Every input closes the man", "taken off the programme closes nothing": gone.
- "misses" in the Legend, `WCODE`, `CHIP_LABEL`, the Logic page's names and key, Insights' names: gone — all read the two
  tables. No bell line, change-history line or Undo label names a brief check or a hidden note in the old words (the
  history's hide line is built from the warning's own words, `engine/hidedetail.ts`).
- The window's foot is drawn only when the reader may not change the input (`ui/InputWindow.tsx:809`), so it is never
  said to the man himself or an admin by that route.
- A chip its reader may not move does not lift (`ui/caldrag.ts:343`), so the move toast is not offered by a drag; the
  Inputs List draws its buttons only where the reader may (`ui/InputsPage.tsx:960`).
- The other "Only a scheduler can …" toasts (accept, LATE marks, hide a warning, add or edit inputs "from here") are
  about schedule controls, true of a scheduler alone, and outside this change.
- Nothing here rests on stored data (D56), and nothing on a scheduler who is not an admin (D785).
