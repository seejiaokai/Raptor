# Everyone named in a shared input may edit it — the build plan ([SHARED-INPUT-KEEPS], 29 Dec 26, chat 647)

High risk: who may do what, the save check, OIL, the bell. Branch `claude/shared-input-keeps-right`. Rulings: D4760, D4761, D4762 (open the
full rows), beside D4663, D4664, D4668, D4492, D4239, D4347, D655, D658, D731 (8), D762, D777, D781, D818, D1388, D2600, D2944, D2947, D3177, D3225.
The drawings, the sole source for the look: `raptor-port/docs/mock/2026-12-28-shared-input-keeps/`; every variant of the words:
`D:/raptor-work/645/reports/words.md`, `words2.md`. VERSION 4 (29 Dec 26): mended after
both reads and his D4762, after a fresh Opus's read of the rewrite, and after the plan check's two holds (`D:/raptor-work/647/reports/plan-opus.md`, `plan-astra.md`, `plan-v2-opus.md`).

Files it changes: raptor-port/src/state/perms.ts, raptor-port/src/state/notices.ts, raptor-port/src/state/undo-wire.ts, raptor-port/src/state/sched-commit.ts, raptor-port/src/engine/inputown.ts, raptor-port/src/engine/inputs.ts, raptor-port/src/engine/schema.ts, raptor-port/src/leavewar/sync.ts, raptor-port/src/ui/inputedit.tsx, raptor-port/src/ui/InputWindow.tsx, raptor-port/src/ui/PeoplePick.tsx, raptor-port/src/ui/shareddelete-model.ts, raptor-port/src/ui/SharedDeleteCard.tsx, raptor-port/src/ui/takeoff-model.ts, raptor-port/src/ui/TakeOffCard.tsx, raptor-port/src/ui/oilday.ts, raptor-port/src/ui/OilDayList.tsx, raptor-port/src/ui/topstate.ts, raptor-port/src/ui/InputsCal.tsx, raptor-port/src/ui/caldrag.ts, raptor-port/src/ui/pops.ts, raptor-port/src/ui/oilputback.ts, raptor-port/src/ui/toast.ts, raptor-port/scripts/find-your-way/routes.mjs

## 1. What he will have
Ranger (a member) files a meeting for Hex, Tally and Outlaw (members); Saber is an admin; Viper (a member) is not in it.
1. Hex, Tally and Outlaw each change it, add or take off people, delete it and give its one OIL answer, as Ranger and Saber do. Viper reads it.
2. "Take me out" stands beside "Delete" for everyone named (9). 3. "Save" asks before two or more come off, or one the switch dropped (10, 10b),
   with the note after "Keep them" (10a). 4. A bell line for the OIL answer (11), on every input, one person or several (D4762); none for a document. 5. Viper's
   new line (13).

## 2. Who may (`state/perms.ts`)
- `filedForOther(pid, before, after)` stays the one test for the doors, the save check and Undo; the switch and the kinds on both sides bind
  everyone in it, so a shared leave or medical stays the admins'. It passes for the filer, as today, and for `namedHere`: he is a NAMED person of
  `before`, and it is not the case that `before` held him alone and `after` leaves him out. `firstHere` and `addsToHis` go: `namedHere` covers both.
- Named is read from the record as it stood, never from what a save says; nobody behind ALL AVAIL or ALL is named; for a filing there is no before.
- **Undo and Redo:** no new code. `timeline.ts mayReverse` asks the step's own images; the save check asks a vouched replay in either direction. A
  test each, by someone named from the outset who did not file it (never the old first person, whose cases pass by the old right): the kind changed
  between two he may file, a person added, the OIL answer changed, himself and another taken off leaving one, the input deleted; every step undone and
  redone, the bell lines and a scheduler's decisions with it. With the switch off since: refused; taking only himself out: still his.
- **The mark `first` goes whole** (D4665 is replaced): `markFirst`, `firstOf`, the field in `schema.ts`, its checks in `shapeProblem` and
  `inputBreach`, its two calls in `inputedit.tsx`. An old saved mark is an unread extra field (D56), and an entry carrying it still compares equal
  to itself. The check "its list taken off" stays (it protects who put each person in).
- `filerSwitchedOff` counts everyone named. `INPUT_FILER_NOTE` and `docs/data-model.md` §11 say the new rule in the same words (a test holds the pair).
- `commitInput`: "Only a scheduler can move an input to another person" stays for an input of ONE person he did not file (D4760 speaks of a shared
  one; today two saves pass it: filed, [SHARED-INPUT-SMALL] (q)). In one of several he may leave and add in the same save.
- Unchanged: who filed it never changes by a member's save; `filerAfter`; the scheduler's marks; `mayMovePlace`; nobody puts himself in.

## 3. OIL
- `oilSignDay` asks `mayEditInput`, so the "OIL?" sign shows to everyone named, with no change of code. `oilPendingFor` stays as it is: the
  owed question is the filer's while the input holds several, its one person's once it holds one (D762).
- An admin's "no OIL for this man" still ends when he is taken off and put back (`oilev.ts pruneHandedOverDecisions`), as the filer can cause today.
  Left: on a published day it reads pending and moves no OIL until a scheduler publishes again. Filed for him.

## 4. The bell (`state/notices.ts`)
- **The schedulers' lines** (`sqInpLinesOwed`): "a member who may" is the filer or anyone named in `before`. Nothing else in it changes; taking only
  himself out still owes none.
- **One new part in `common`, on every input, one person or several (D4762):** `{ k: 'oil', v: 'y' | 'n' | 'mix', first? }`, and one new field, `noil: true`, on a `kind` or a `when` part (never a
  part of its own). One pure function works both out, `oilTold(b, a)` (`oilSaid` is taken, `ui/inputedit.tsx`):
  - **Asked** about in an image: `oilPlanOf`'s days, only where `oilAsks(type)` and not `oilSilent` (cancelled, information only, rejected). An answer is Yes or No; the amount never counts.
    Where nobody the input held remains (`noneRemain`), it had no answers before: the new person's is a first answer, and no Yes is said to end.
  - **Written:** a day asked about now, answered, whose STORED answer before was another or none. So a Yes that stands again because the duty was moved back is not an answer given.
  - Nothing written: no `oil` part. Else, in this order:
    1. a written day asked about in BOTH images and answered in both, now the other way: "changed";
    2. the input asked about no day before, or left one unanswered: "answered" (`first`);
    3. it was wholly answered: the same answers now (all Yes and all Yes, all No and all No, or the same in a row) say nothing; else with no day in common "changed", with one in common "answered".
  - The words read the whole input as it now stands: all Yes, all No, or neither: "OIL answer changed to Yes" / "to No" / "OIL answer changed"; "OIL answered: Yes" / ": No" / "OIL answered".
  - **A Yes that ends (`noil`):** no `oil` part, a Yes stood on a day asked about before, the input is not `oilSilent` now, and no day asked about now stands at Yes or waits for an answer: ", which earns no OIL"
    ("earn" for a run of days), on the `kind` part where the new kind never asks, else on the `when` part. So also Sat Yes and Sun No shortened to the Sunday. READINGS: two Yes days shortened to one
    say nothing of the OIL; where a day waits for an answer nothing is said, the question being asked again on its filer's bell.
  - **A standing Yes ended by the "information only" mark (an admin's ⓘ) is told too (D4762), but not in this build:** the bell has no words for that mark, and new words are drawn and shown to him first (D1625).
    The question goes to him in the morning with its line drafted; till his answer that one stays silent, as today, and the closing report says so. A cancel and a taking off the programme have lines of their own.
- **Its place in the line:** a line holding an `oil` part or a `noil` says the date part first, then the one with the OIL, then the rest in today's order, so it is among the two the bell names
  and hides no change of date. The count of the rest stays till D2600 is built: nothing new to draw.
- **Whoever filed it, taken off by a member in the same save,** is still its filer (D4492) and is told: only where he is its filer after the save too (`a.by`, and `toldFiler` still says he is told; a scheduler
  who takes him off becomes its filer). His one line: "You were taken off", the OIL part (or the part holding `noil`), then the schedulers' part (D4668). A line opening "You were taken off" or "You were
  added" says every part it holds, three at most, so neither D4668 nor D4762 is hidden (D2600's own rule). Whoever filed it, put INTO it by the
  same save, the same after "You were added". Anyone else just added reads nothing of the OIL, as of every other change (READING).
- **Told to nobody:** answers given in the list that opens by itself as a day is made a holiday (D781), or as a published version or a plan is loaded (D818, D865; the load a READING).
  A `quiet` mark on `OILLIST`, set by the opener (`leavewar/sync.ts tellHoliday`, `ui/oilputback.ts`) and by no other; the list's save hands it to `saveOilDay`, which notes the inputs on
  the running command (`noteQuietOil`, keyed by the command as `noteReplacedBid` is); the pass leaves the part out. "Later", ✕ or another opening ends it, so the same list from the
  bell's line or a sign-off box, and the list after an admin files from the Leave War (`leavewar/sync.ts askFiledOil`), tell as anyone's answer does. `setOilList` copies the fields it knows, so it learns this one;
  the save reads the mark off the list as open now, never as its body was first drawn.
- **A tap on the line** opens the input: `ui/topstate.ts LINE_KINDS` gains `oil`.
- **Speed:** `common` runs for every input on every command: the days are asked for only where the kind, dates, hours, people, marks or stored answers differ.
- Who reads them, the stamp, never the presser: the pass as it is. The save check reads parts by their shape only; `NoticePartRec` gains `oil` and
  `noil`. D2802's "tells nobody when an admin answers" ends by D4762; the input still keeps no record of who answered.

## 5. What is said (`ui/inputedit.tsx sharedRefusal`), one body for the foot, the note, the Delete key and the drag
In this order: (1) a kind no member files for others: "This is LL, so only an admin can change it for everyone.", whoever filed it; (2) the switch off:
`FILING_OFF`, whoever filed it; (3) who can: the filer, if he can sign in, holds the squadron, is no admin and is not himself named; then those
named who can sign in and are no admins, one by callsign, two or more "the people named in it"; then "or an admin":
"Only Ranger (who filed it), the people named in it or an admin can change this." · "Only the people named in it or an admin can …" · "Only Hex,
Ranger (who filed it) or an admin can …" · "Only Hex or an admin can …" · "Only Ranger (who filed it) or an admin can …" · "Only an admin can …" ·
no filer on record and nobody named: "Only whoever filed it or an admin can …". Endings: "change this", "delete this input", "move this"; (1)'s are
whole too: "change it / delete it / move it for everyone". `sharedRefusal` takes the act, never a sentence to cut up; its callers in `InputsCal.tsx` and `caldrag.ts` change with it.

## 6. The window (`ui/InputWindow.tsx`), as drawn
- **"Take me out"** for everyone named in an input of several, a filer and an admin too. After it: one who keeps the right (the rule asked of the
  record without him, `shareddelete-model.ts keepsAfterLeaving`) keeps the window where something is unsaved, as "Take only me out" does today;
  anyone else's closes. "Your unsaved changes will be lost." on its question and on "Delete"'s, only with something unsaved and the right lost.
- **The paperclip** in the foot only for one who may only read (D3177's part; the rest stays [DOC-ONE-BUTTON]).
- **The question before people come off** (`ui/takeoff-model.ts` the words and the sum, `ui/TakeOffCard.tsx` the card, on `AskCard`, hanging from "Save"):
  only where the saved input holds several (ALL AVAIL or ALL counts as one); who comes off is its people less the picks. It asks at two or more, or at one the switch dropped:
  the switch went from on to off in this window and he left the picks by that press or by choosing another person after it; picked again, no more. An input of one
  person handed to another asks nothing. Never on a new input.
  - **When:** on every road ("Save", "Answer…", "Change…", the bell's hand-off) BEFORE the OIL question, so no answer is given and lost. Where the card would come up, the window's own
    refusals are asked first, by one check lifted out of `save` (no date, a placeholder, nobody or a wrong pick, `whoDoorRefusal`, a medical kind on several) with `normalizeInputDraft`; a road with no card
    stays as it is today. What only the write itself refuses (`commitInput`: a locked week, a place a scheduler set) still comes after the card, and ends the try.
  - **The agreement travels with the try, never kept as state:** the card holds its road and that road's question options; "Take them off" hands them, with the very people agreed to, to `putOil` or to the rest of
    `save`, on through every sheet to `doSave`. Whatever ends the try ends it ("Back", a sheet's Cancel, "That input changed …", a refusal), so the next "Save" asks again. `doSave` checks once more:
    people coming off who were not agreed to write nothing and bring up the card. While the card stands the bell's hand-off is let go, as it is for the other sheets.
  - "Keep them" picks them again through the window's own `pick()`, "Several people" on, saves nothing. ALL AVAIL coming back takes ALL out, and the other way round (D753); new names and
    everything else typed stay. The note (10a) only while the People row is not wholly in view, "Nothing is saved yet." only with another change unsaved; on a phone it stands
    under the window's title, as drawn: `toastAt` gains a plain note and that place (today it draws only the grey "Blocked" note, at the foot on a phone); every other note's place waits for D4455.
  - A press off it or Escape closes it, the picks left (D3225). It closes if the record changes or the window is held, as the delete question does. For an admin too.
- Everyone else off and the kind made leave or SANS in one save, by a member: refused by the save check with a bare "Blocked", as its filer meets today. A sentence that gives the reason is new words, his to see
  first: filed in [SHARED-INPUT-SMALL], drafted for the morning. Nothing is saved.
- Unpicking himself, "Save", ALL AVAIL staying: "Take me out"'s own note ("Your name is off this input. ALL AVAIL still counts you when you are free.").

## 7. Tests, each red first
1. Each named one changes, adds, takes off, deletes, answers; filed by Ranger, by Saber, on the war then made a Meeting; one beside ALL AVAIL. Viper and one
   behind ALL AVAIL: refused, by door and by hand. 2. Refused by hand: a shared LL, OML, SANS; the kind changed to or from LL; the switch off; himself put
   in; `by` changed; an entry forged; a scheduler's mark or place; an OIL amount the day does not give; once taken off, by his next save. 3. Undo and Redo (§2).
4. The bell: every row of words.md §2, on one person's input and on several; who reads it, the presser never, a document never; every branch of `oilTold`, each a case of its own: a working day never answered moved to Saturday; Sat to Sun shortened to
   either day; extended with the other answer; one day of two answered; moved a week, the same answers and others; moved off Saturday and back, onto a stored Yes and a stored No; handed to another person, by its filer and by an admin;
   un-cancelled with its first answer; the hours changed and asked again; cancelled, rejected, information only; the filer taken off in the same save, by a member and by an admin, with someone he added; the filer put into it by the save that changes the answer, or ends a Yes; the declared, the loaded and the plan-switch list silent, and the same list from the bell, a sign-off box, a filing from the Leave War and the input telling; a tap opens the input;
   Outlaw (added by Saber) and ALL AVAIL taken off by Tally. 5. Every sentence of §5, at each door. 6. The window: each case of §6 and of the two tables of
   words, Enter and Escape, "Answer…" with people unpicked, the record changed behind the card, a second "Save" after each way a try ends (a holiday taken away behind the OIL question among them), ALL AVAIL swapped for ALL both ways, one person handed over. 7. Playwright: the foot at 375 and 402 wide on one line;
   the card inside the screen.
**Tests that turn, by D4760** (D4503; the exact list goes on the evidence sheet): `state/sharedinput-who.test.ts` (its first, last-left and mark groups),
`ui/sharedinput-who.test.tsx`, those of `state/perms.test.ts`, `state/shareddelete-perms`, `leavewar/groupinput`, `groupwrite`, `onerecord-perms`, `onerecord-write`,
`ui/groupeditor`, `ui/phmember` that hold "everyone else only takes himself out" (D763, D770, D4239), and D4666's sentence;
`state/sharedinput-who-reload.test.ts` (it reads `firstOf`: its save-and-reload, filer and "who added whom" checks stay, only the old right turns), `state/sharedinput-who-bell.test.ts`,
`ui/caldrag.test.tsx`, `ui/shareddelete.test.tsx`, `ui/sharedline.test.tsx`, `ui/placeholderdoors.test.tsx` (the old sentence). Any that holds "an OIL answer tells nobody" turns by D4762. No other assertion is weakened.

## 8. Records in the same change
`data-model.md` (§11, the entry), `data-schema.md`, `engine-rules.md` ("The filer"), `ui-contracts.md`, `notifications-register.md`, `feature-impact.md` (its line on fields the bell must tell of: a document is left out on purpose, D4762), `file-map.md`,
`find-your-way.md` by its script, `inputs.md` and `scheduler.md`'s "not built" words, D4665 to D4667's marks.

## 9. The check
FULL. New controls and a new card, so walk, fix, then read (D4692). Tell chat 644 before touching `filedForOther` and `inputBreach`: its branch
changes `perms.ts` and `undo-wire.ts`. Two Astra, one Opus with the security read; two walkers; scenarios by Astra and a fresh Opus, starting from the
roll-call of `docs/handpass/2026-12-28-shared-input-who.md`.

## 10. Not in it
A bell line for a document (D4762); D2600; the "+OIL?" tag and every other note's place on a phone ([INPUT-SEVEN-ANSWERS]); OIL Earn's hovers that say whoever filed it answered ([OIL-EARN-HOVER-WORDS], its
words shown to him first; more often untrue once everyone named answers, so named in the report); the rest of [DOC-ONE-BUTTON]; the long Enter ([HELD-KEY-MOVES]); "Save" pressed twice ([SHARED-INPUT-SMALL] (s)); a way back for someone
taken off or a deleted input after sign-out; the server's rules (D4182).
