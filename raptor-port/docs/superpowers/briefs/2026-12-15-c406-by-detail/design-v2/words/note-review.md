**His D4144 (16 Dec 26, look only): his card N answered A — the words below, "Planning was on Tue 14 Jul", as adjusted here.**

Fresh Fable review of the "where it was" note's words (D4141–D4143). Read only; no file changed.

## Verdict on the draft
"‹X› was on ‹day›" is the right shape and should stay. "Was on" cannot be read as "made on", and it stays true after a second move (Tue → Thu → Fri: the note still names Tuesday, as R36 requires). "Moved here from Tue" would be wrong in that case. Three things in the draft should change: the date form, the kind word and the range's dash.

## What I checked in the code
- **History lines write dates as "14 Jul"**, and a range as "14 Jul–16 Jul" with an unspaced en dash (`dayWord`, `spanWords`, `runsWords` in `raptor-port/src/state/changelines.ts`). Example: "Ranger · Planning 14 Jul · remarks".
- **"14/7" is used in two places in the window**: its title ("Changes · Tue 14/7") and the who-and-when on the right of every line ("Hex · 13/7 09:12", `elogWhen` in `engine/editlog.ts`).
- **A line names its input by the input's own name** (`inpLabel`, `engine/inputs.ts`): its title if it has one, otherwise its kind as the app writes it ("Meeting", "LL", "OD", "Appointment"). A title can be up to 40 characters.
- **A calendar note's lines name it** `Note “‹its words›”`, or "Note of people" (`noteName`).
- **A calendar note does not follow its moves today.** The design (§6.3, "only an input follows its own moves (D4079)", R24) leaves that open as J2.

## Adjusted final set
1. **A one-day input: "Planning was on Tue 14 Jul"**. This uses the input's own name, exactly as the line above it gives it. The line reads "Ranger · Planning 14 Jul · remarks", so the note visibly explains the "14 Jul" sitting under Thursday.
2. **Leave: "LL was on Thu 16 Jul"**. Same single rule, the name the line uses. "Leave" would need a new word for every kind, and medical kinds such as ATT B are not leave.
3. **Several days, none still covered: "LL was on Tue 14 Jul–Thu 16 Jul"**. Unspaced dash, as every history line writes a range; the weekday is kept on both ends.
4. **A calendar note, only if J2 makes notes follow: "Note was on Mon 13 Jul"**. Plain "Note", without its quoted words: the line above already quotes them, up to 60 characters, and repeating them would wrap on a phone.

## Reasons for the three changes
- **"14 Jul", not "14/7".** The d/m form sits on the same line as the time the change was made ("13/7 09:12"). A second d/m date directly under it looks like another timestamp, which is the "made on" misreading the note exists to prevent. "14 Jul" also matches the line's own words. The cost is that it differs from the window's title, "Changes · Tue 14/7".
- **The input's own name, not "Meeting".** "Meeting" for any personal input is wrong for an appointment, a course or an Attach. A dental appointment labelled "Meeting was on…" misleads. The own name needs no new vocabulary and matches the line above.
- **Keep the weekday.** The window's day buttons are Mon to Sun, so "Tue" is what a scheduler taps.

## Builder's notes
- **Name:** use the live name, as the item heading does. For an Attach use "Attach" alone, without its "· 145 Sqn" part.
- **Length:** I did not measure at 402px; this is an estimate at about 12px muted text. The untitled cases run 20 to 41 characters and should fit on one line if the note spans the full width under the line, not only the left column. A 40-character title with a range (about 70 characters) will wrap to two lines. Let it wrap; never cut the date.
- **Split days:** if the days a line was written for are not one run (a Leave War line with separate days), follow the app's list form: "LL was on Tue 14 Jul, Thu 16 Jul". The design does not say whether this can arise for the note; the host should check.

## For the owner to decide, in the picture
1. **Date form:** "Tue 14 Jul" (my recommendation) or "Tue 14/7" (matches the window's title). Show both under a real line that has "13/7 09:12" on its right.
2. **Name:** the input's own name ("Planning was on…", "LL was on…", my recommendation) or a plain kind word ("Meeting…", "Leave…"). The plain word is shorter and friendlier but needs a word for every kind and is wrong for some.
3. **Repetition:** the line already says "14 Jul" and the note says it again. I recommend keeping both, because the line's date alone under Thursday looks like a fault. This is the point the design asks the picture to show him.
4. **The calendar-note wording waits on J2.** Do not show it as settled.