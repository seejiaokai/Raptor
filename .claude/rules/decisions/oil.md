---
paths:
  - raptor-port/src/**/*Oil*
  - raptor-port/src/leavewar/**
  - raptor-port/src/**/*Avail*
  - raptor-port/src/**/*oil*
  - raptor-port/src/engine/avail.*
  - raptor-port/src/engine/publish.*
  - raptor-port/src/engine/inputs.ts
  - raptor-port/src/engine/drafts.ts
  - raptor-port/src/engine/validate.ts
  - raptor-port/src/state/published-day-logic-neighbour.test.ts
  - raptor-port/src/state/perms.ts
  - raptor-port/src/state/view.ts
  - raptor-port/src/state/notices.ts
  - raptor-port/src/ui/avail*.test.tsx
  - raptor-port/src/ui/unavailedit.test.tsx
  - raptor-port/src/ui/placeholder*.test.tsx
  - raptor-port/src/ui/reqdoor.ts
  - raptor-port/src/ui/pops.ts
  - raptor-port/src/ui/board.ts
  - raptor-port/src/ui/inputedit.tsx
  - raptor-port/e2e/*oil*
  - raptor-port/e2e/geometry.spec.ts
  - raptor-port/e2e/input-allavail.spec.ts
  - raptor-port/e2e/lookbanner.spec.ts
  - raptor-port/scripts/drawcheck/specs/oil-earn-board.mjs
  - raptor-port/scripts/drawcheck/specs/lw*
  - raptor-port/scripts/drawcheck/specs/appr-scroll.mjs
  - raptor-port/scripts/drawcheck/specs/taken-back-sans.mjs
  - raptor-port/e2e/*leavewar*
  - raptor-port/src/ui/board-html.ts
  - raptor-port/src/ui/interactions.ts
  - raptor-port/docs/engine-rules.md
  - raptor-port/docs/ui-contracts.md
  - raptor-port/docs/leavewar/**
  - raptor-port/docs/**/*leavewar*
  - raptor-port/docs/**/*lw-*
  - raptor-port/docs/**/*lw-*/**
  - raptor-port/docs/**/*oil*
  - raptor-port/docs/**/*oil*/**
  - raptor-port/docs/handpass/parts/blocks-*
  - raptor-port/docs/**/*allavail*
  - raptor-port/docs/**/*one-absence*
  - raptor-port/scripts/handpass/**
  - raptor-port/docs/archive/HANDOFF-OIL-WALK.md
---

# OIL (off in lieu) — how it works now

<!-- shape: page -->

Loads with any OIL, Leave War, placeholder-puck or publishing file (the `paths:` above). Each line is a rule as it stands, its rulings after it; his words, the agent's readings told to him, dates and history are in the full rows, `.claude/decisions-full/oil.md` — open the row before acting on a rule's detail or asking him about it. Other areas' rulings are pointed to last, each stated on its own page; the map: `DECISIONS.md`.

## What OIL is
- OIL is earned leave — time off banked, never pay or money; say so in every report and on every screen. It is owed all the same: the bug-check order's money question (what a man is owed or paid) fires on any change touching it [D25].

## What earns, and from what
- Only the issued (published) schedule earns OIL, both ways: a holiday declared after publication waits for republication, the day saying so; revoking one never removes OIL silently [D2].
- Adding a public holiday, or making an Off day one, through Inputs → Holidays or Leave War → Grid → a date → New event → PH: before Save both forms name in green each of its days that their own squadron published as a working day or an Off day, never saying which it was, without the squadron number — "Thu 16 Jul is already published. Publish it again so the crew earn OIL." or, for several days, "Wed 15 Jul and Thu 16 Jul are already published. Publish them again so the crews earn OIL."; never a day that went out as a weekend or a holiday [D2184, D2195, D4740].
- The same green words come first when a public holiday is moved onto, or put by importing a holiday sheet or by a Leave War event preset on, a day its own squadron published as a working day or an Off day; otherwise nothing more is said or asked than today. Not built: [PH-MOVE-IMPORT-WARNS] [D4744, D4740].
- Where: a move on a computer asks at the day clicked ("Move it here"), a preset at the button pressed ("Make it PH", "Add preset"; a rename and "Reset to standard" ask the same way), a preset's card also saying why the day is named; nothing changes until the go-ahead button is pressed, and it is the bright one. A move on a phone: above "Move this event here?". An import: one sentence just above "Add 3 holidays", each such date marked green [D4744].
- When a day its own squadron had already published (only days the green words name: the agent's reading) becomes a public holiday, the bell of each of that squadron's schedulers, the one who saved it too, says, one line a holiday, "Thu 16 Jul is now a public holiday. Publish it again so the crew earn OIL."; when a day that went out as one stops being one, "Thu 16 Jul is no longer a public holiday." and "Publish it again to withdraw the OIL." A tap opens the first day still to be published again. Not built: [PH-PUBLISH-AGAIN-BELL] [D4830].
- A day's OIL comes from its latest published version — the latest amendment, or the EOD if later — however old the day; no lock, no clock. The published record is what happened, with no test of whether the day was worked: a later amendment or EOD taking a man off a past day takes that day's OIL from him (to keep it, leave him on); a published EOD is the day's final word [D142].
- An issued day keeps the rule and the OIL it went out with when a rule changes under it: the credit stays until someone corrects the times and publishes again, an ordinary amendment; clearing wrong demo data covers stored data merely wrong, never OIL on a published record silently changing amount [D48]; a later time or Logic change reads pending until the day is published again [D592].
- One principle, no allow-list: every seat can earn, its default decides whether it does, the admin can always override in OIL Earn, and a placeholder takes the seat's default as a named man does; the one boundary is a seat with nothing to measure — no times, zero length, cancelled, or an ⓘ row — no switch, a short line saying why, never a silent absence; a flying line with the same written take-off and landing is not such a seat, and earns (below) [D28, D31, D43, D755, D4239, D4347, D4490, D4665, D4760, D4667, D776, D2772, D2773, D49].
- On by default: flying lines, SC MAIN, Common Programme, Standard and SC-shift duty desks, ground rows, sims, sim passengers, the extra-people line, a standby line that actually flies [D15, D24, D43, D755, D4239, D4347, D4490, D4665, D4760, D4667, D776, D2772, D2773, D1042, D1043, D1044, D1060, D1064, D1066, D1061]; an ⓘ row and a BB duty desk do not earn by default [D15, D24].
- Off by default, the switch offered in the mode: SC SPARE, AVALON flying lines and duty desks, BB flying lines, a duty block minted from an AVALON template — the same seat, one answer; an activated one can be credited, on a published day through an ordinary amendment [D24, D35, D1042, D1043, D1044, D1060, D1064, D1066, D1061].
- A standby line that actually flies is a real flight and earns by default; it flies with B or R typed — every row, SPARE included, for OIL as for the rest, the day ending at END with no debrief, a row not coming in cancelled by its own CX — or with a row ticked "Flies" by hand, lighting that row only (the scheduler's file) [D24, D1042, D1043, D1060, D1064, D1066, D1044, D1045, D1046, D1061].
- The placeholder pucks (ALL / ALL AVAIL) behave exactly like named people: on by default wherever a named man is, off on the off-by-default seats until the line actually flies, and wherever one may land it offers the switch — landing and earning one list, one decision; on a row from an input a placeholder is one of its people and follows its one OIL answer [D32, D43, D24, D755, D4239, D4347, D4490, D4665, D4760, D4667, D776, D2772, D2773, D1042, D1043, D1044, D1060, D1064, D1066, D1061].
- A man the scheduler puts in the name box of another man's request row replaces him in the input or joins him, and follows its OIL answer; either can be tapped off in OIL Earn; a request that never asks (Personal) earns nobody anything, whoever is on its row [D470, D755, D4239, D4347, D4490, D4665, D4760, D4667, D776, D2772, D2773].
- Correct as built, no conflict: a ground crewman named on a weekend duty earns; a placeholder on it earns for the men it stands for unless switched off; ALL / ALL AVAIL never include ground crew [D52].
- An award and a worked day add up [D82]. OIL may be credited by hand on any day, for someone deleted from the app only on days before the delete; the weekend and holiday limit belongs to the automatic pass, which reads the published schedule [D79, D4491].
- OIL given by hand to several people at once goes straight away to everyone who may have it. Someone deleted from the app gets it only for the picked days before the day of the delete; the window closes and a short note names who was left out and for which days, its Undo taking back all of it. Where no other day or person is picked, nothing is given and the window stays open, saying so. [D4491].

## What does not earn
- An "Off day" does not earn — settled, do not reopen: time given to a man, not a holiday he was called in on; only a PH turns a day into one that can earn; the Leave War's own Off day stays inert for OIL, and leave charging is untouched [D21].
- Leave and medical inputs never earn and are never asked the OIL question; nor are a Personal input, a SANS availability or an upchit [D804].
- An input a scheduler has rejected is not asked while it stays rejected; if a day still needs an answer, the question comes first when a scheduler accepts it, files it under Unavailable or (the agent's reading) gives it another kind that can earn [D4441, D793, D804, D1399].
- A cancelled input is never asked — not at a save, a put-back or a filing — wears no "+OIL?" tag and stands in neither the one list nor the bell, since it can earn nothing; an information-only input the same [D814, D4450].
- A day with an input whose OIL question is unanswered asks it at the first press of any of its four sign-off boxes, the open OIL list opening before the name is recorded; the publish note names the unanswered input and that nobody on it earns OIL [D2294, D81, D2800, D2801, D2868, D2869, D2895]; the list's added lines in the fewest words [D2312]; at its top, the pressed sign-off box itself, the name held in it, its edge dotted [D2297]; approved as drawn, ✕ signing nothing and the next press asking again, the foot reworded [D2299, D2800].
- Later means "not my call": the next sign-off asks again until someone answers; Save leaves unpicked rows as Later does; Later after picks saves none; the answer to a question open at signing, wherever given, a published day too, leaves those names, through every later change of it — the one change that does not clear them; changing an answer they were signed over clears them [D2800, D2801, D2868, D2869, D2895, D2294].
- The list's foot: "Later: Ace signs, and the next sign-off asks again", with some picked "Save: the next sign-off asks the rest"; on the last box "…, and OIL stays unanswered for now", with some picked "Save: the rest stays unanswered for now" — [OIL-LATER-PASSES-ON] [D2859, D2867, D2299, D2800, D2801, D2868, D2869, D2895].
- The publish note names an unanswered input: "Ranger's Training", "Ranger and Hex's Training", "Training for 3 people", "Training for ALL AVAIL" [D2314]. A held name stays held if the day changes behind the list, put again at the database step [D2316].
- A worked weekend that earns nobody any OIL says so, on the day and at publish, with its reason [D81]; while drafting, an ALL AVAIL / ALL row with a start and no end counts over the one-hour default and earns nobody, the admin told "no OIL worked out — this row has no end time"; it can no longer be published (the scheduler's file) [D360, D2852, D2862].

## How long a day counts
- A flying line's OIL runs from the earliest applicable entered in-time / rally for the formation, the nominal report time where none is entered; an evening-before report lengthens that line's own day only; the day counts first event to last end, breaks included [D592].
- An SC shift's typed B (its in-time) counts as work: its OIL and work hours run from it to the shift's end; a blank B leaves the written start to end [D606]; a rally typed on an SC MAIN line starts that crew's day as the B does (the scheduler's file) [D1041, D1044, D1045].
- A flying line with the same written take-off and landing still earns, the day saying the times look wrong so someone fixes them — a warning, not a refusal [D49]. An overnight line earns on the day it sits on; the hours past midnight earn the next day nothing [D42].

## The OIL question (inputs on non-working days)
- Every kind that can earn — Training, Course, Meeting, Fly with, Appointment, Duty, Event, Overseas duty and Other — is asked the OIL question and its answer decides, wherever filed, Unavailable included [D804]. "→ Unavail", "Accept", a put-back after the day became a holiday, and a swap, add or move from one input's row to another's that raises it put the question first — nothing moves or is put back until answered [D783, D793, D804, D831, D840, D4358].
- A swap waits: its buttons "Don't swap" and "Swap", Swap greyed until Yes or No is picked; unanswered, both pucks flash and a bar stays until tapped — "Not swapped — OIL not answered · Answer OIL · OK", one line in the band under the top bar; "Answer OIL" reopens the question, "OK" only closes the bar. Every waiting door keeps that bar, naming what was not done ("Not added", "Not filed", "Not un-cancelled"); nobody else is told of a swap or add not made [D783, D831, D840, D4358].
- Answered, the answer and the change are one step and one Undo; an Undo never asks the question — the input's "+OIL?" tag, the list and the bell go on saying it needs an answer [D783, D793, D804, D816, D831, D840, D4358, D4450].
- Taking the cancel, or the information-only ⓘ mark, off an input with no OIL answer for a non-working day puts the question first, as "Accept" does — nothing is un-cancelled until it is answered; already answered, or nothing to ask, it comes off at once and the answer counts again [D816]; with the bar up, "Answer OIL" un-cancels at once where nothing is left to ask [D865, D4781, D4783, D4885].
- A day made a holiday afterwards: the admin declaring it is told at once, what he answers there notifies nobody, and only what is left goes to the schedulers and to each input's filer, or its one person where it holds one; the one list opens by itself when the holiday is saved (once built, joining one that holds unsaved picks), and the schedulers' bell carries one line a holiday, counting what is left [D781, D783, D831, D840, D4358].
- The admin answers a day's open questions from one list — each input that day needing an answer with its yes and no, and "Yes to all" and "No to all" [D782]; until D4885 is built, a load opens the day's whole open list [D4885, D865, D4781, D4783]. A several-people input is one line with one answer, a yes offering a full or half day (FO or HO) as the one question does, each the input's own, who gave it not kept [D2802], named only in the bell: `inputs.md` [D4762, D4769, D4863].
- On that list "Later" leaves the rest for the bells; the bell's line and the Leave War's holiday-making Event row open the same list [D782, D783, D831, D840, D2802, D4762, D4769, D4863, D4358].
- On that list an unsaved Yes (a No too, as built) is cleared when a day is put back on or added to its row, even one it was first pressed for, and is pressed again; what is lit is what Save writes [D4442].
- An input answered for some days and not others can be answered for the rest alone, by "Answer…" in its window or "+OIL?" on the desktop list, the other days' answers and sign-off names staying; "Change…" in the window asks about every day [D4356, D4450].
- The desktop list's row shows one OIL button at most, for an input of one person or of several, to whoever may answer: "+OIL?" while a day still needs an answer, once every day is answered, "+OIL" where at least one day is Yes and "No OIL" where every day is No; it shows the answer, not the credit, which comes with publication. Built so far: "OIL?" and "OIL", and nothing on an answered input of several people — [INPUT-SEVEN-ANSWERS] [D4450, D4356, D777].
- Somebody else's change that closes his open OIL question, or makes the app put it again, is said in one sentence, "That input changed while the question was open — nothing was saved", and Save checks again, so a late answer never replaces an earlier one in silence: with the shared database, drawn first — [INPUT-RACES-DB] [D4454].
- An OIL question about only some of an input's days shows which, and the input's window shows every day still unanswered; more than three days not in a row are counted instead. While any day is unanswered, only the days answered No count as No [D4357].
- Saved as a holiday, the list opens under "<its name> is now a public holiday." (once built, two lists sharing the window have headings instead: the next line); each yes reads "Yes · FO" or "Yes · HO", a chosen No in quiet grey; it ends in "Later" and "Save", and no "+OIL?" tag shows inside it; its design of record: `raptor-port/docs/mock/oil-notify.html` [D782, D783, D831, D840, D2802, D4762, D4769, D4358, D4450, D4863].
- With picks not yet saved on it, the list takes in any other OIL list that would open, whatever opens it: same window, below, under its own heading, one Save for both, the heading in place of "<its name> is now a public holiday." only while two share it; Later and ✕ drop both lists' picks. Until built ([OIL-LIST-SECOND]) the second replaces the first, its picks lost [D783, D831, D840, D4358].
- Across a man's move a day's OIL question is answered by an admin of that day's squadron, for that day only, nothing else of the input changing by it; one such row never stops the rest of a list saving [D2262].
- A published version loaded back onto the working copy is not held: its note, short plain sentences, says what the day is back to, what viewers still see, what else came back or stayed out, and how many inputs need an OIL answer — never the edits thrown away, which the confirming button just said [D818, D863]; the OIL list opens for the day needing the answer — another day of a several-day input included, counted in the note; what is answered there notifies nobody [D818, D862]; until D4781 is built, "Switch to this plan" gets the same [D865, D4781, D4783, D4885].
- Once D4885 is built (not yet) no load puts an input back, so no load opens the list; the note then says how many inputs are left out [D4885].
- The "Only some days…" calendar is the app's one date calendar in its look, a tap turning each separate day on or off, only the non-working days the question asks about tappable, which days earn decided as before — a way of its own for this one place, every other calendar still picking one date or one run [D923, D4356, D4450]; on a phone up to 400 wide it has no box of its own and its count line reads "No days selected — tap a day to credit it" [D978].
- A weekend or holiday no Leave War period covers names the reason — that year's period does not exist — and offers to create it — never a bare refusal, never made silently: the offer hands the scheduler to the Leave War to set its window [D19]; an input filed for such a weekend asks and saves its OIL answer as on any other day and never offers to create a period (the Inputs file) [D1578].

## Earned and awarded
- "Earned" counts only what the app credited itself — the published schedule or an input's yes to the OIL question; OIL an admin gives by hand, typed on the war grid or credited from the OIL Tracker, shows apart as "awarded"; the balance does not change, only how its parts are named [D400, D804].
- Every hand-given award, wherever given, shows as FO or HO on its date on the Leave War grid. A tap says who gave it and why. No cell shows a credit outside all war periods or a correction (a negative entry). A member can tap his own award at any stage, bidding open or closed, to read it without editing. Show the days, giver and reason. Wherever an award is read back, omit “Given by” if no name was typed and “Reason” if blank (not built; every place and the blank reason are the agent's reading). Keep “Entered by” separate [D402, D261, D4254].
- Every member may see every man's OIL tracker entries, figures and grants, with their reasons, as the app shows today; the database's access table says so [D1008]. A member cannot type his own OIL figure in his person window — a tap on OIL opens the tracker (the Leave War's file) [D1209].
- An award does not flag a leave day — it says he is owed a day, not where he was; whether it counts him on duty for manning is not ruled: ask him before changing it [D80].
- A dragged block's delete removes everything in it, awards included — its confirm names each award first, one Undo brings them back; the bid sheet's Clear does the same, naming an award and asking once; a move or a drag leaves awards where they are, save by their own Leave War card's Move [D260, D3021].
- At the database step, not sooner, earned OIL is its own table, a row a person and date, not tied to a Leave War period, read by the Leave War, the OIL tracker and every other screen; until then the Inputs file's D1578 stands [D1579, D2066].

## How it shows, and OIL Earn
- The green OIL bar shows only on the events that counted towards a man's day, not on every puck he wears; the ALL AVAIL count chip agrees with it. For a man on both MAIN and SPARE of one shift the two are one event: a SPARE standing by wears the bar his MAIN earns, OIL Earn shows the same on both, and a tap on either switches his OIL for the shift. His cancelled SPARE row wears none and a tap on it takes nothing away; so on any flying line (the agent's reading). [D1, D4497].
- In OIL Earn a tap on a puck that cannot earn on its row picks nothing and says why in the app's plain passing note — "Nothing changed for <callsign>." then the reason — not the grey "Blocked:" note; every such reason takes that shape ("This row gives him no working hours to count OIL from."); the tap targets stay [D1783, D26].
- The OIL card names its source in one sentence: worked out by the app from the published schedule or an accepted duty input, or awarded by hand — the member's read-only award card too; a credit tapped in OIL Earn keeps the app's sentence [D2940, D2941, D2948].
- OIL Earn's puck and row hovers name nobody as who answered, new words shown to him first — [OIL-EARN-HOVER-WORDS] [D2948, D2802, D4762, D4769, D4863].
- Words that stand as built: the OIL batch's — the Unpublish warning, its done note and the armed button's title when an amendment is withdrawn, and the same-time line's "earns nobody any OIL" [D1094] — the armed button to read "Unpublish?", its reason beside it, [ASK-TWICE-AMBER] [D4416]; the OIL question's when an input's ⓘ mark comes off [D865, D4781, D4783, D4885].

## Settled
- The OIL mode's phone tap targets stay: he settles OIL on his phone easily — not re-opened, not re-filed, nothing to build; a real user's mis-tap complaint would be new evidence, a new question [D26].
- No stored award is converted: demo data, wiped before the database — only the demo seed is rewritten in the new one kind of award, and an old-shape record must still not break a load [D401, D54, D56]. The demo award dates and a demo man still flying after his posting out stay — demo data, the two items that raised them closed [D163, D54, D56].
- OIL Earn (`[OIL-AUTO-REMOVE]` in `OUTSTANDING-ARCHIVE.md`) — the gates and `raptor-port/docs/handpass/2026-09-22-oil-walk.md` are the evidence (defects fixed red-first, no repeat due). Never assume he saw the walked Saturday. Design of record — `raptor-port/docs/superpowers/specs/2026-09-21-oil-auto-remove-decisions.md`. Do not reopen §§8–9.

## From other areas
- The scheduler's, on OIL (shared inputs, ALL AVAIL, OIL Earn on the board, placeholders, availability, the crowd at publication): D762, D4667, D4760, D660, D682, D753, D272, D65, D1782, D27, D33, D47, D36, D37, D38, D39, D40, D41, D51, D44, D45.
- Two parts stated here: a person added to a shared input follows its answer, the scheduler asked on the spot only where there is none yet, a No's note saying they are not counted [D755, D4239, D4347, D4490, D4665, D4760, D776, D2772, D2773]; an answer for a day the input no longer covers stays on the record, credited for nothing, and counts again if the input moves back (that batch's viewer foot narrowed since, not an OIL matter) [D731, D4455, D762, D4667, D2627, D2825, D3349, D3613, D3413, D4005, D4480, D4249, D4590, D3156, D3252, D3218, D3240, D3242].
- Design's D1793, Leave War's D265 with D260, narrowed by D3021, People & accounts' D327 and How we work's D54 and D56. Leave "1 pending" on weekends issued before OIL counted those behind duty desk, sim seat or extras placeholders. He republishes the day once for their earned OIL. Demo data goes before the database step.
