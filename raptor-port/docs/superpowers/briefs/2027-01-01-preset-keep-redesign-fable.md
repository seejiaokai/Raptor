# A preset's leavings on its events: a fresh Fable's redesign (1 Jan 27, chat 725; [EVENT-WINDOW-LEADS] 45 and 57, D4970, D4856 step 2)

Its order: `D:/raptor-work/725/fable-order.md`; its probes and prototype: `D:/raptor-work/725/fable/`. Below, its report word for word. **The host's answer to its one question (a new bar laid over an old event): A, the whole bar stands on its own.** D4970 settles it, a new preset of the old name does not change an old event; told to him with his look, not asked.

REDESIGN: what a preset leaves behind on its events ([EVENT-WINDOW-LEADS] 45 and 57, D4970). Read only: no project file changed, `git status` clean at the end. Thinking level high.

WHAT I RAN AND WHAT I ONLY READ
- Ran, on the branch as committed: four probe files of my own in `D:/raptor-work/725/fable/` (`p1-store.test.ts`, `p2-window.test.tsx`, `p3-nearby.test.tsx`, `p4-more.test.tsx`; logs `p1.log`, `p2.log`, `p3-0.log`, `p4-0.log`).
- Ran, against a prototype of the design held IN MEMORY only (`D:/raptor-work/725/fable/proto.mts`, a loader step that rewrites `store.ts` and `EventSheet.tsx` as the test runner reads them; `probe.config.mts` switches it on with PROTO=1 store, PROTO=2 store and window): the same four probes (44 cases, all pass), and nine of the project's own test files, each alone, through the PC's launcher as its guard asked (`gatelock.mjs exec`).
- Only read: everything else. Not run: the build and type check (the prototype is not type-checked), lint, any browser, and about twelve other test files that press the event window (`eventsheet.test.tsx`, `eventsheet-keys`, `eventslist`, `sheet-keyboard`, `doubletap-windows`, `justopened`, `eventover-twoph`, `permsparity`, and `src/ui`'s `msq-guard-discard*`, `holidaystatus`, `keep-editing-who-scrolls`, `msq-escape-over-lw`). The pull request's run must hold those.

1. THE CAUSE
D4970 made a state meaningful that the code had always treated as redundant: an event that carries a kind or letters of its own which are, today, exactly what a lookup by its name would give. Five places quietly turn that state back into "none, look it up", or decide what to keep by asking the presets of the moment:
- the rename itself (try 1 wrote no letters where they came out the same; mended);
- Save over a run (`tagKept`, `shortKept`: kept only while a preset of that name agrees today);
- the event window (`kindSaved`, `ownLetters`, and the "taking up" block, which works the draft out again from the presets);
- a merged bar (`tag`: takes a kind in, never letters);
- the Holidays form (keeps only its first day's letters).
Under them sits one gap in the Save itself: it cannot say "I did not touch this". The window reads ONE day's stored kind and letters and hands them in as the whole run's, while since try 2 "one event" is judged by what shows, so a run can hold days that store different things. Each try mended the place its reader pressed. The class stayed: a stored value judged against today's presets, and one day's record copied over its neighbours.

New roads of the same class I found and ran (none on the reader's lists):
- T1: the new preset's KIND changed inside the open window, run saved: the old day stops being a public holiday. Worse than letters.
- E: the same with its letters: the old day prints HOL.
- F: the run opened whole, "One merged bar", Save: the bar has no letters; a new preset's reach it.
- G: the Holidays form, the joined line changed with nothing touched: the old day's letters go (ran at its writer `holidayChange`; the form's presses read).

2. THE DESIGN
Is the approach right? Yes: look up by name where an event carries none, write both on the event as its name goes (`presetkeep.ts`, as it stands after try 2). What was missing is the rule for every OTHER writer. No preset id and no "stands alone" mark: an id would keep events following a renamed preset, against D4970, and either adds a saved field and a conversion.
Saved data: nothing new. `DayInfo.events / eventKinds / eventShorts` and `EventBand.kind / short` stay as `docs/data-schema.md` (lines 912-913) and `docs/data-model.md` (line 782) have them. Nothing to convert, nothing extra for the database step.
Readers: leave them. All already read "its own, else its name's" the same way; no fault came from a reader, and the grid's are hot paths. The one function is needed on the writing side.

Four rules:
- R1. A stored kind or letters change in three ways only: its preset's name goes (both written, as built); he changes that very thing in a window; the event is deleted or moved whole.
- R2. Save hands in only what he changed. `kind` or `short` ABSENT means "not changed": each day of its own event keeps what it stores. A day the event did not have takes what the day the window was opened on carries. `null` still means "none of its own".
- R3. Where several records become one bar (its own run, or the same event taken in, D4950), the bar keeps a kind or letters any of them carried, where they are what the bar is and prints anyway. A Save never turns an own value into a looked-up one unless what shows changes.
- R4. The window holds only his own touches (his press, his kind, his typed letters) and shows the event as it stands NOW. Nothing is "taken up".
This is rule A at the head of `EventSheet.tsx` ("opening an event never changes it", 8 Oct 26), extended from one day to every day of a run and to what is written behind the window.

3. WHAT TO CHANGE (exact text: `proto.mts`, its STORE and SHEET lists are the before and after)
`src/leavewar/state/store.ts`
- `EventSave`: `kind?: EventKind | null`; `short` documented as above (today: "'' or absent = none of its own").
- `eventPlan`, after `oldText`:
```
const sameName = ownDays.size > 0 && defKey(oldText) === defKey(text)
const anchorDay = sameName && !ownBand ? (p.days.find(d => d.date === e.date && ownDay(d.date)) ?? p.days.find(d => ownDay(d.date))) : undefined
const anchor = !sameName ? null : ownBand ? { kind: ownBand.kind ?? null, short: normShort(ownBand.short) }
  : anchorDay ? { kind: dayEventKind(anchorDay, e.line), short: dayEventShort(anchorDay, e.line) } : null
const kindSaid = e.kind !== undefined || !anchor, shortSaid = e.short !== undefined || !anchor
const kind = kindSaid ? (EVENT_KINDS.includes(e.kind) ? e.kind : null) : anchor.kind
const short = shortSaid ? normShort(e.short) : anchor.short
```
  The "no letter or digit" refusal reads the typed letters only.
- A day written: `mine(d) = sameName && !ownBand && ownDay(d.date)`; kind = `mine(d) && !kindSaid ? dayEventKind(d, e.line) : kind`; letters the same way with `shortSaid`.
- A bar written: `absorbed` = the anchor, then each day word of its own in the range, then, only when it stays on its row, each day word of the same name there and each bar taken in. `barKind = kind ?? first absorbed kind equal to (kind ?? classifyEvent(defs, text))`. `barShort = short ?? first absorbed letters equal to shortOf(defs, text, null)`.
- Take out: `tagKept`, `shortKept`, `tag`.
- `holidayPlan`: where a change names no letters, the name stands and the first day carries none: the first letters any day of the run carries that equal `shortOf(defs, name, null)`.
`src/leavewar/ui/EventSheet.tsx`
- `orig` is live: `stands = now && first && same name`; `orig = stands ? now : first` (`first` read once).
- `pressed = hisPress ?? startsOn(orig)`; `otherKind = hisKind ?? kindOf(orig)`; `openPick` and `kindAt` worked out from `orig`, no longer stored. One `pickFor(text, pressed, kind)` gives both `pick` and `openPick`.
- `grid` starts empty and `gridTyped` false. `carry = ownLetters(first)`, settled ONCE as the window opens: the letters it takes onto another name (today's rule, no longer worked out again).
- `kindAsIs = stands && sameText && pick === openPick && (pick !== 'other' || otherKind === kindOf(orig))`. Kind handed in: absent if `kindAsIs`; else `otherKind` under "Other…"; else the preset's kind under another name; else `null`.
- `own = sameText ? orig.short : carry`. `lettersAsIs = !gridTyped || (box emptied && (!own || own === suggestion))`. Letters handed in: absent if `lettersAsIs` and same name and it still stands; `own` if `lettersAsIs` otherwise; else what he typed.
- Take out whole: the "taking up" block, and `setOrig`, `setStartedOn`, `setOpenPick`, `setOpenGrid`.
Unchanged: `presetkeep.ts`, `eventlist.ts sameDay` (by what shows), `moveEvent`, the count's rule (D3613).
Notes to put right with it: the plan's D4970 part (its steps 2 and 4; step 4 must say that at his own Undo D4360 holds, not built), `ui-contracts.md`, the comments above `eventPlan` and `keepsEvents`.

How the coordinator's older test passes as it stands (`eventover-store.test.ts` line 335): `week()` hands in kind `off` and NO letters. By R2 letters not handed in are not changed, so each day keeps the PH the rename wrote, and `off` is what each already carries: nothing is written and the snapshot is equal. The longer save gives Saturday what Monday carries, so it is one line, and Undo returns. Ran: that file 53 of 53 with the store prototype.

4. THE FAILING TESTS TO WRITE FIRST (each is in my probes under this letter, with its input; all fail on the branch and pass on the prototype unless marked)
Store (`p1`):
- A: old day second, a day made since first, saved whole → the old day `['PH','off','PH']`.
- B: typed PH on one day, plain PH beside it, saved whole → `['PH',null,'PH']`.
- F: that run saved as a bar, then a new preset PH with HOL → prints PH.
- G / T11: `holidayChange` of the joined line, nothing touched → the bar `{kind:'off', short:'PH'}`.
- K: the coordinator's test.
Window (`p2`, `p3`):
- C: own ZZ, "Camp" typed, preset renamed, Save → `['Camp','off','ZZ']`.
- A, E, F by presses; T1 → the old day stays `['PH','off','PH']`.
- T2 / T2b: old day, follower and Holidays-form day opened whole, saved untouched → snapshot equal.
- T3: one day tapped, the run a day longer → the new day carries what the tapped day does.
- T5: the three as one bar → `off`, PH.
- T10: a bar left by its preset made longer → `free`, OFF.
Pass on both, keep as guards: T4 (another row, each day as stored), T6 (delete, Undo, Redo behind the window), T7, T8 ("Note" pressed: every day a note, letters kept), T9 (letters typed: every day), T12 (capitals), T13 (a new repeat over an old day leaves it), T14, T15, T16, R (letters typed and rubbed out: kept), U5 (the event gone behind the window: Save writes what it shows).

Nearby cases, settled:
- Which day comes first makes no difference: untouched, nothing is written.
- Rename there and back, two renames, reset: as built and ruled; the window now shows such an event as a fresh opening would (today it stays on "Other…").
- Capitals and spaces: the same name; "ph" is PH's.
- Letters typed are own on every day of its event; emptied means "none" only where that changes what the box shows.
- "Move…" carries the record whole (read).
- The Holidays form: unchanged keeps letters; a new name drops them and the kind is always its own, both as built.

5. EXISTING TESTS THAT CHANGE
One, its input only: `eventpreset-keep.test.ts`, "such a run opened whole and saved again: each day keeps what it carries". It hands in `kind: null` for an unchanged run; under R2 an unchanged kind is not handed in, so `kind: null` is dropped from the call. Its expectation stays word for word (ran as U1). It is the second try's own test; the rule behind it is D4970.
Ran on the prototype, unchanged and passing:
- `eventover-store` 53 (store prototype only)
- `eventpreset-keep.test.ts` 30 of 31 (the one above)
- `ui/eventpreset-keep.test.tsx` 13
- `ui/eventsheet-presets` 33
- `ui/eventover` 29
- `ui/g1-sheet-count-b` 25
- `ui/eventsheet-outofdate` 37
- `holidays` 51
- `eventshort-store` 41
`eventsheet-presets`, `eventover` and `g1-sheet-count-b` ran before my last refinement (`stands`); it only touches an event gone from under the window.

6. WHERE IT COULD STILL FAIL, AND HIS ONE QUESTION
- A name with no letter or digit (J, ran at the store): such an event prints a dot, nothing can be written on it, and a later preset of that name gives it letters. Cure if wanted: the Holidays form and the presets refuse such a name without letters, in the event window's own sentence. New words on screen, so drawn first.
- `carry` is still a guess (own letters "not what the app would suggest" go onto a new name), made once at opening and shown in the box before Save.
- A note whose name a preset takes, then that preset renamed away by hand, stays a holiday (M): D4832 and D4970 by their letter; the plan already tells him.
- With R2, an old event can be handed back to a new preset only by deleting and making it anew. No ruling asks for more.
- Callers: any caller that still hands in `kind: null` for an untouched event makes it a note. Today only the window and the Events list's ✕ call it.
- [EVENT-PICKED-PRESET]: no worse (U2: still saved as an Off day on both), and easier: what is left is that his press is held as a place in the list. Held by the preset's name, that road writes nothing.
- D4360: easier, since the window now holds only his touches. One road already changes: Off day renamed, event opened, "No leave" pressed, Undo, Save now writes nothing (U3; the branch saves No leave), with no note yet. His press under an explicit "Other…" still stands. The note and the rest stay [UNDO-BOXES-FOLLOW]'s.

The one thing only he can decide (R3 for a NEW bar; the design works either way, one line):
"Saber (142's admin) has an old PH on Wed 16 Dec that stands on its own, and has since made a new preset PH. He lays one merged bar PH over Mon 14 to Fri 18, so the Wednesday becomes part of it. Later he changes the new PH's letters or kind. Should that bar change?"
- A, recommended: no. It took an old event in, so the whole bar stands on its own; nothing made earlier changes behind his back. Cost: the other four days do not follow the new preset either.
- B: yes, the bar is the new preset's, the old Wednesday with it.
Today it is half of each: the bar keeps the old kind and follows the new letters (H).

FIND 1 | TODAY | an admin ; Leave War, the event window and the Events list ; PH on the 15th, "Edit presets" rename PH to "Holiday", on the 14th type PH, Other…, Public holiday, Save, open the one line in the Events list, Save, add a preset PH with letters HOL: the 15th prints HOL (at the store, the older test eventover-store line 335) | D4970: breaks it
FIND 2 | TODAY | an admin ; Leave War, the event window and the Events list ; PH on the 15th with PH typed in "On grid", PH on the 14th untyped, open the one line, Save: the 15th's typed letters are gone (no ruling found)
FIND 3 | TODAY | an admin ; Leave War, the event window ; open a PH event whose own letters are ZZ, type another name, "Edit presets", rename PH, Done, Save: ZZ is gone (no ruling found)
FIND 4 | TODAY | an admin ; Leave War, the event window and the Events list ; PH on the 15th, rename PH to "Holiday", add a preset PH (Public holiday), PH on the 14th from it, open the one line, "Edit presets", press Work on PH, Done, Save: the 15th stops being a public holiday | D4970: breaks it
FIND 5 | TODAY | an admin ; Leave War, the event window and the Events list ; as FIND 4, but type HOL in the new PH's "On grid" in place of Work, Done, Save: the 15th prints HOL | D4970: breaks it
FIND 6 | TODAY | an admin ; Leave War, the event window and the Events list ; PH on the 15th, rename PH to "Holiday", on the 14th PH, Other…, Public holiday, Save, open the one line, "One merged bar", Save, add a preset PH with letters HOL: the bar prints HOL | D4970: breaks it
FIND 7 | NO PRESSES KNOWN | the Holidays form's writer run by hand: holidayChange of the joined line of FIND 1's two days with nothing touched, then a preset PH with letters HOL: both days print HOL (the form's own presses read, not pressed) | D4970: breaks it
FIND 8 | TODAY | an admin ; Leave War, the event window ; an old PH on Wed, a new preset PH, drag Mon to Fri, PH, "One merged bar", Save, then change the new PH's letters: the bar, Wednesday with it, prints the new letters but keeps the old kind (no ruling found; his question above)
FIND 9 | TODAY | an admin ; Leave War, the event window and the Events list ; an old PH first, a PH made since with "Other…, Public holiday" beside it, open the one line, Save with nothing changed: the old day's kind and letters are written on the newer day (no ruling found)
FIND 10 | NO PRESSES KNOWN | holidayAdd of a public holiday named "★", addEventType("★"), rename it "Star", addEventType("★", letters XX): the holiday prints XX where it printed a dot | D4970: breaks it
FIND 11 | TODAY | an admin ; Leave War, the event window ; open a PH day, press the lit PH, "Edit presets", ✕ on PH, Done, Save: the holiday is saved as an Off day (filed, [EVENT-PICKED-PRESET]) | D4970: breaks it
FIND 12 | TODAY | an admin ; Leave War, the event window ; rename Off day, open an old Off day event, press "No leave", press Undo, Save: No leave is saved | D4360: ruled, not built
FIND 13 | TODAY | an admin ; Leave War, the event window ; open a PH day, "Edit presets", rename PH to "Holiday" and back to PH, Done: the window shows "Other…" with Public holiday where a fresh opening lights the PH preset (display only)
HIS TO DECIDE: a new merged bar laid over an old event that stands on its own: does the whole bar stand on its own (recommended), or follow the new preset, the old day with it?
