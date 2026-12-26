Review of L7–L9 (read only, nothing changed). Sources read: `draft2.md`, `final.md`, `noteLines` and `dayWord` in `raptor-port/src/state/changelines.ts`, the day popover in `raptor-port/src/ui/InputsCal.tsx`, and a search of `raptor-port/docs/word-list.md`. Not run: `npm run readings`.

**L7: change the word. "Remark" is wrong here.**
- The screen calls this box "Day title" (its placeholder is "Day title…" and its label is "Day title"). "Remark" is only the code's name (`setDayRemark`, `rmkDraft`).
- "Remark" would also be confused with Remarks / Rmks, which the word list gives as the notes on a schedule row. A scheduler taking over a day would look for a row.
- Better: `Day title` with old → new, `—` for none. It leads with the item, as the note lines do.
- The day itself: the note lines carry no day in their words, because they are filed under their date and the window puts the day first. I would leave it out here too. If the builder needs it, use `dayWord`'s form ("21 Dec"). The draft's "Mon 21 Dec" matches no existing line.

**L8: keep the words, fix the example.**
- "order of people changed" is plain and cannot be mistaken for `‹callsign› added` / `taken off` or for L3.
- The note's name must be what `noteName` already writes: `Note “Ranger's brief”`, or `Note of people` where it has no words. The draft's example drops "Note".
- It also covers two pucks swapped by dragging one onto the other.

**L9: change it. This is the one that could be confused.**
- These lines are filed under the day's own section, where the schedule's Overall notes and scheduler notes also live. "‹day› · order of notes changed" reads as those.
- Better to follow L3 exactly (`‹list› · order changed`) and name the list: `Planning notes · order changed`.
- One point for the host: "planning note" is the screen's word only in its labels for the note box ("Edit planning note", "New planning note"). The visible button says "+ Note", and the existing history lines say only `Note “…”`. If you would rather match those, use `Notes · order changed`, but that keeps some of the confusion. I recommend "Planning notes".

**Readings to name:**
- Leaving the day out of L7 and L9 rests on the window showing the day itself. I did not check the changes window's drawing code.
- Whether the old → new values show in quotes is the window's doing, as for the note's `· words` line. I did not check it.

**Final three lines**

| # | Words | Example |
|---|---|---|
| L7 | `Day title` with old → new (`—` for none) | `Day title   — → Stand-down PM`; cleared: `Day title   Stand-down PM → —` |
| L8 | `‹note› · order of people changed` | `Note “Ranger's brief” · order of people changed`; `Note of people · order of people changed` |
| L9 | `Planning notes · order changed` | `Planning notes · order changed` (under 22 Dec) |

All three fit a 45-character phone line, except L8 with a long note name, which wraps as the existing note lines already do.