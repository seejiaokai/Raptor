# Everyone named in a shared input may edit it — the build plan ([SHARED-INPUT-KEEPS], 29 Dec 26, chat 647)

High risk: who may do what, the save check, OIL, the bell. Branch `claude/shared-input-keeps-right`. Rulings: D4760, D4761 (open the
full rows), beside D4663, D4664, D4668, D4492, D4239, D4347, D655, D658, D731 (8), D762, D777, D781, D818, D1388, D2600, D2944, D2947, D3177, D3225.
The drawings, the sole source for the look: `raptor-port/docs/mock/2026-12-28-shared-input-keeps/`; every variant of the words:
`D:/raptor-work/645/reports/words.md`, `words2.md`. VERSION 1: not yet read, not yet cleared.

Files it changes: raptor-port/src/state/perms.ts, raptor-port/src/state/notices.ts, raptor-port/src/state/undo-wire.ts, raptor-port/src/state/sched-commit.ts, raptor-port/src/engine/inputown.ts, raptor-port/src/engine/inputs.ts, raptor-port/src/engine/schema.ts, raptor-port/src/leavewar/sync.ts, raptor-port/src/ui/inputedit.tsx, raptor-port/src/ui/InputWindow.tsx, raptor-port/src/ui/PeoplePick.tsx, raptor-port/src/ui/shareddelete-model.ts, raptor-port/src/ui/SharedDeleteCard.tsx, raptor-port/src/ui/takeoff-model.ts, raptor-port/src/ui/TakeOffCard.tsx, raptor-port/src/ui/oilday.ts, raptor-port/src/ui/OilDayList.tsx, raptor-port/scripts/find-your-way/routes.mjs

## 1. What he will have
Ranger (a member) files a meeting for Hex, Tally and Outlaw (members); Saber is an admin; Viper (a member) is not in it.
1. Hex, Tally and Outlaw each change it, add or take off people, delete it and give its one OIL answer, as Ranger and Saber do. Viper reads it.
2. "Take me out" stands beside "Delete" for everyone named (9). 3. "Save" asks before two or more come off, or one the switch dropped (10, 10b),
   with the note after "Keep them" (10a). 4. Bell lines for the OIL answer (11) and a removed document (12, 12a). 5. Viper's new line (13).

## 2. Who may (`state/perms.ts`)
- `filedForOther(pid, before, after)` stays the one test for the doors, the save check and Undo; the switch and the kinds on both sides bind
  everyone in it, so a shared leave or medical stays the admins'. It passes for the filer, as today, and for `namedHere`: he is a NAMED person of
  `before`, and it is not the case that `before` held him alone and `after` leaves him out. `firstHere` and `addsToHis` go: `namedHere` covers both.
- Named is read from the record as it stood, never from what a save says; nobody behind ALL AVAIL or ALL is named; for a filing there is no before.
- **Undo and Redo:** no new code. `timeline.ts mayReverse` asks the step's own images; the save check asks a vouched replay in either direction. A
  test each: Hex takes himself and Tally off in one save, then Undo, Redo, Undo; the same with the switch off since: refused.
- **The mark `first` goes whole** (D4665 is replaced): `markFirst`, `firstOf`, the field in `schema.ts`, its checks in `shapeProblem` and
  `inputBreach`, its two calls in `inputedit.tsx`. An old saved mark is an unread extra field (D56), and an entry carrying it still compares equal
  to itself. The check "its list taken off" stays (it protects who put each person in).
- `filerSwitchedOff` counts everyone named. `INPUT_FILER_NOTE` and `docs/data-model.md` §11 say the new rule in the same words (a test holds the pair).
- `commitInput`: "Only a scheduler can move an input to another person" stays for an input of ONE person he did not file (D4760 speaks of a shared
  one; today two saves pass it: filed, [SHARED-INPUT-SMALL] (q)). In one of several he may leave and add in the same save.
- Unchanged: who filed it never changes by a member's save; `filerAfter`; the scheduler's marks; `mayMovePlace`; nobody puts himself in.

## 3. OIL
- `oilSignDay` asks `mayEditInput`, so the "OIL?" sign shows to everyone named, with no change of code. `oilPendingFor` stays the filer's alone (D762).
- An admin's "no OIL for this man" still ends when he is taken off and put back (`oilev.ts pruneHandedOverDecisions`), as the filer can cause today.
  Left: on a published day it reads pending and moves no OIL until a scheduler publishes again. Filed for him.

## 4. The bell (`state/notices.ts`)
- **The schedulers' lines** (`sqInpLinesOwed`): "a member who may" is the filer or anyone named in `before`. Nothing else in it changes; taking only
  himself out still owes none.
- **Two new parts in `common`,** only where the input holds several before or after (READING: his words are about a shared input; a one-person
  input stays as today, filed as a question):
  - `{ k: 'oil', v: 'y' | 'n' | 'mix', first? }`. The verdict of an image is read over the days it asks about (`inputgate-hook.ts oilPlanOf`): all Yes, all
    No, mixed or partly answered, none. Told when the verdict changed, or both are mixed and a day differs. `first` where none stood before.
    An amount re-priced by new hours is no change of answer. Words: "OIL answer changed to No" / "… to Yes" / "OIL answer changed"; "OIL answered: No" / "Yes" / "OIL answered".
  - `{ k: 'doc', off, of, add }`: words2.md §3's table exactly. Adding alone tells nobody.
- **A Yes that ends:** `noil` on the `kind` part where the new kind never asks, else on the `when` part where no day it now covers asks: ", which
  earns no OIL" ("earn" for a run of days). Only where a Yes stood, the input neither cancelled nor information only.
- **Never hidden behind a count:** a line holding an `oil`, `doc` or `noil` part says every change, as D2600 rules; every other line keeps "and
  1 more change" till D2600 is built. Its longest case is drawn and sent to him before this piece is built (D1625).
- **Told to nobody:** answers given in the list that opens as a day is made a holiday (D781) or a published version is loaded (D818). The list
  notes it on the running command, as `noteReplacedBid` does; the pass leaves the `oil` part out. A scheduler answering later from the bell's
  line, a sign-off box or the input tells as anyone does.
- Who reads them, the stamp, never the presser: the pass as it is. The save check reads parts by their shape only; `NoticePartRec` gains the two kinds.

## 5. What is said (`ui/inputedit.tsx sharedRefusal`), one body for the foot, the note, the Delete key and the drag
In this order: (1) a kind no member files for others: "This is LL, so only an admin can change it for everyone.", whoever filed it; (2) the switch off:
`FILING_OFF`, whoever filed it; (3) who can: the filer, if he can sign in, holds the squadron, is no admin and is not himself named; then those
named who can sign in and are no admins, one by callsign, two or more "the people named in it"; then "or an admin":
"Only Ranger (who filed it), the people named in it or an admin can change this." · "Only the people named in it or an admin can …" · "Only Hex,
Ranger (who filed it) or an admin can …" · "Only Hex or an admin can …" · "Only Ranger (who filed it) or an admin can …" · "Only an admin can …" ·
no filer on record and nobody named: "Only whoever filed it or an admin can …". Endings: "change this", "delete this input", "move this". One full stop.

## 6. The window (`ui/InputWindow.tsx`), as drawn
- **"Take me out"** for everyone named in an input of several, a filer and an admin too. After it: one who keeps the right (the rule asked of the
  record without him, `shareddelete-model.ts keepsAfterLeaving`) keeps the window where something is unsaved, as "Take only me out" does today;
  anyone else's closes. "Your unsaved changes will be lost." on its question and on "Delete"'s, only with something unsaved and the right lost.
- **The paperclip** in the foot only for one who may only read (D3177's part; the rest stays [DOC-ONE-BUTTON]).
- **The question before people come off** (`ui/takeoff-model.ts` the words and the sum, `ui/TakeOffCard.tsx` the card, on `AskCard`, hanging from "Save"):
  who comes off is the record's people less the picks, ALL AVAIL counting as one. It asks at two or more, or at one the switch dropped. The switch
  dropped whoever left the picks by a change that left "Several people" off (the switch itself, another person then chosen); picked again, no more.
  - Asked first in `save`, before the OIL question, and again at `doSave`, the one end every door shares ("Answer…", "Change…", the bell's
    hand-off), unless those very people were already agreed to; so no road writes without it.
  - "Take them off" goes on with the save. "Keep them" picks them again, "Several people" on, saves nothing; the note only while the People row is not
    wholly in view, "Nothing is saved yet." only with another change unsaved. A press off it or Escape closes it, the picks left (D3225).
  - The card closes if the record behind it changes or the window is held, as the delete question does. For an admin too. Never on a new input.
- Unpicking himself, "Save", ALL AVAIL staying: "Take me out"'s own note ("Your name is off this input. ALL AVAIL still counts you when you are free.").

## 7. Tests, each red first
1. Each named one changes, adds, takes off, deletes, answers; filed by Ranger, by Saber, on the war then made a Meeting; one beside ALL AVAIL. Viper and one
   behind ALL AVAIL: refused, by door and by hand. 2. Refused by hand: a shared LL, OML, SANS; the kind changed to or from LL; the switch off; himself put
   in; `by` changed; an entry forged; a scheduler's mark or place; an OIL amount the day does not give; once taken off, by his next save. 3. Undo and Redo (§2).
4. The bell: every row of words.md §2 and §3 and words2.md §3; who reads it, the presser never; the holiday and load lists silent; a three-part line whole;
   Outlaw (added by Saber) and ALL AVAIL taken off by Tally. 5. Every sentence of §5, at each door. 6. The window: each case of §6 and of the two tables of
   words, Enter and Escape, "Answer…" with people unpicked, the record changed behind the card. 7. Playwright: the foot at 375 and 402 wide on one line;
   the card inside the screen.
**Tests that turn, by D4760** (D4503; the exact list goes on the evidence sheet): `state/sharedinput-who.test.ts` (its first, last-left and mark groups),
`ui/sharedinput-who.test.tsx`, those of `state/perms.test.ts`, `state/shareddelete-perms`, `leavewar/groupinput`, `groupwrite`, `onerecord-perms`, `onerecord-write`,
`ui/groupeditor`, `ui/phmember` that hold "everyone else only takes himself out" (D763, D770, D4239), and D4666's sentence. No other assertion is weakened.

## 8. Records in the same change
`data-model.md` (§11, the entry), `data-schema.md`, `engine-rules.md` ("The filer"), `ui-contracts.md`, `notifications-register.md`, `feature-impact.md`, `file-map.md`,
`find-your-way.md` by its script, `inputs.md` and `scheduler.md`'s "not built" words, D4665 to D4667's marks.

## 9. The check
FULL. New controls and a new card, so walk, fix, then read (D4692). Tell chat 644 before touching `filedForOther` and `inputBreach`: its branch
changes `perms.ts` and `undo-wire.ts`. Two Astra, one Opus with the security read; two walkers; scenarios by Astra and a fresh Opus, starting from the
roll-call of `docs/handpass/2026-12-28-shared-input-who.md`.

## 10. Not in it
The rest of D2600 and of [DOC-ONE-BUTTON]; the long Enter ([HELD-KEY-MOVES]); "Save" pressed twice ([SHARED-INPUT-SMALL] (s)); a way back for someone
taken off or a deleted input after sign-out; the server's rules (D4182).
