# The bell says when a duty is marked info only, by each person's own OIL (29 Dec 26, chats 647, 649 and 658)

[INFO-ONLY-BELL] (his D4763, D4765, D4766) and [FILE-OTHERS-LINE] (his D4764). Pull request 1104, branch `claude/info-only-bell-647`. The sheet: `raptor-port/docs/handpass/2026-12-29-info-only-bell.md`.

Files it changes: raptor-port/src/state/notices.ts, raptor-port/src/engine/oilev.ts, raptor-port/src/engine/schema.ts, raptor-port/src/ui/topstate.ts, raptor-port/src/ui/InputsSettings.tsx

## What people meet without this
1. Ranger (a member) files a Saturday duty for Hex, Outlaw and Tally (all members), its OIL answer Yes. Saber (an admin) presses the ⓘ on its row of the schedule: it earns nobody any OIL from then on and nobody is told; the mark off, it earns again and nobody is told.
2. The duty is cancelled and marked info only, then the cancel comes off: Hex reads "Un-cancelled" and thinks it earns OIL. The other way round, once 1 is mended, his last word on OIL would stay "earns no OIL" though it earns.
3. In the settings of the Inputs calendar, "Members may file duties for others" does not say that, off, only an admin can change an input for several people.

## The rules that bind
- D4763: the mark on or off tells those named in the input and whoever filed it, never whoever did it; nothing where it would earn no OIL anyway. The words: "Marked info only, which earns no OIL", "No longer info only, so it earns OIL again".
- D4766: that line goes to each person named whose own OIL the mark ends or brings back, and to whoever filed it. Switched off alone in OIL Earn: not told. Switched on alone there under a No: told. Readings: the filer is told wherever anybody's OIL ends or comes back, his own or not; people behind ALL AVAIL or ALL count as "anybody" and are not told by name; "own OIL" is by the answer and OIL Earn's switches as they stand, published or not.
- D4765: a cancel coming off an input answered Yes says "Un-cancelled, so it earns OIL again", or, where only the mark stops it, "Un-cancelled, but info only, so it earns no OIL"; where it would earn none for any other reason, "Un-cancelled". Readings: one day that earns is enough; one line where both marks change in one save; a first answer given in that save keeps "OIL answered: Yes, un-cancelled".
- D4762: a line about the OIL answer itself goes to everyone named and the filer, unchanged. D760: the mark shows on the schedule only and the red box tells nobody. D816: the mark or the cancel off an input not answered asks the OIL question first, in one step.
- D2223, D2225, D2228: a filer who has moved squadron is told only as they say, unchanged. D4764: the setting's one sentence, as drawn.

## The design
**Who earns, `engine/oilev.ts inputEarns(inp, iso, yes, person?)`.** One question, asked of one person named in the input or, with nobody named, of anybody: by the answer and OIL Earn's stored switches for that day (the day's "No OIL earned", the item, each person's own), read through `earnsFrom`, the same body the OIL credit uses, on the working copy of the week that holds the date, on screen or stored. Each person behind an ALL AVAIL or ALL in the input counts by his own switch too, found as the day's OIL finds them, so with every one of them tapped off nobody earns and the bell is silent.
**What the line says, `state/notices.ts`.** `earnsFor(record, whose)` asks it over the days the input's OIL question asks about; `whose` is the reader, or empty for the filer. `infoTold` makes the mark's part for that reader; `uncxTold` gives the un-cancel part its ending. `common` puts them where an OIL part stands: after the date, before the rest, so the bell's "and 1 more change" never hides them, and never two parts saying the OIL is back.
**Each reader his own.** `noticePass` used to work one list out and give it to every reader. It still does, except where the mark changed or a cancel came off: then it works the list out for each reader. No other change costs more than before.
**The saved line, `engine/schema.ts`.** Two additions to a bell line's parts: `{ k: 'info', on }`, and on `{ k: 'uncx' }` an optional `oil`, 'again' or 'info'. A line saved before has neither and reads as it did. `topstate.ts`: a tap on the new line opens the input, as its neighbours do.

## What it does not do
What anyone earns, publishing and who may press what do not change. "Back on the programme" says nothing of OIL, as before: he was not asked about it. The change history keeps its own line.

## Tests, failing first
`src/state/sharedinput-keeps-bell.test.ts`: the mark both ways; one person off under a Yes, one on under a No, the filer named and switched off, the presser, ALL AVAIL and everyone behind it tapped off, two days, a stored week; the cancel off in each of these, with the mark crossed both ways, with an answer in the same save, Undo and Redo, the tap. `src/ui/bellnotices-scenarios.test.tsx`: the schedule row's own button.
Expectations turned (D4503), by D4765: a cancel off a duty answered Yes read "Un-cancelled" in three places of that first file; it now reads one of the two longer lines. By D4764: in `src/ui/inputssettings.test.tsx` every hint of that window had to be 60 letters or fewer; this one hint, with its new sentence, is now let past that length.

## The check
Saved data that tells of OIL: FULL, high risk. New words on the bell: walk, fix, then read (D4692). Two fresh Opus walkers, phone and desktop; then two Astra seats and a fresh Opus, blind to each other.
