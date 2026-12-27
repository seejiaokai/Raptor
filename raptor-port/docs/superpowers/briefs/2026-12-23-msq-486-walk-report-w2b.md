# Live walk of the running app: the holiday's list and the held name (part w2b)

- Commit: `731b1d6e018a985e4b307082ec3eab6aac6a48ad`. Bundle: `index-BSBSaAtN.js`.
- Date the app shows: Mon 13 Jul 2026, 09:00, UTC+08:00, the clock left running. Real storage, no fresh start.
- Browsers: Google Chrome for Testing 159.0.8154.112 (desktop, 1536 by 864; also the finger's drag at phone size); Playwright WebKit build 2336, version 26.5 (phone, 402 by 874, touch, scale 3).
- Started 22 Dec 2026, 23:32 UTC. Ended 23 Dec 2026, 00:12 UTC.
- Signed in as Saber throughout, except two short looks as Ranger, Hunter and Kestrel.
- Page errors, console errors and failed requests: none in any run.
- **Result: 11 of 11 done, no FAIL.** Two carry a part that could not be done as written (B19, S22): see "Not done".

The pictures were reduced to 128 colours to keep the project small, so small marks (the red badges) can look beige; judge no colour from them.

Pictures: `d-` desktop, `p-` phone, `f-` phone size in Chrome with a real finger. A name ending `-0` was taken straight after the press, its twin without `-0` once settled. All are in this folder; `probes/` holds the pictures of the walker's own trial steps and failed tries.

## The scenarios

| No. | Size | Result | What was seen | Pictures |
|---|---|---|---|---|
| N8 | D, P | PASS | Hex's Duty 09:00–11:00 on a holiday Friday, its End carried to 18:00 on the schedule. The list offered "Yes · FO"; picked; Undo behind ("Undid: Hex's Duty"). The row went to 09:00–11:00, "Yes · HO", nothing lit, "2 to answer", Save greyed. Picked again and saved: after a reload the input reads "credited", and "Change…" asks about "HO, half a day". The same on the desktop where the amount changed by the Logic page's full-day setting. | `d-N8-1` `d-N8-2` `d-N8-4` `d-N8-5`, `p-N8-1` `p-N8-2` `p-N8-5` |
| B18 | D, P | PASS | Title "OIL — Thu 16 – Sat 18 Jul", "National Day is now a public holiday." Another name on the run's last day, reopened by the bell: the title keeps the days, the line under it says only "Public holiday". With the list left up while Saturday got its own name: "Thu 16 – Sat 18 Jul are now public holidays." No-name holiday: "Fri 17 Jul is now a public holiday." and "Thu 16 – Fri 17 Jul are now public holidays."; never "PH is now". | `d-B18-1` `d-B18-4` `d-B18-6` `d-B18-10` `d-B18-22`, `p-B18-1` `p-B18-4` `p-B18-10` `p-B18-22` |
| B19 | D, P | PASS, by another button | Yes picked for Hex + Saber. Saber taken off by his puck in the input's window (an admin is not offered "Take me out"). Its Save asks the OIL question for Hex alone first; answered No, the row left the list. Undo: Hex, Saber back on the list, **unlit**, "2 to answer". The other row picked and saved: after a reload this input is still "OIL?", "Not answered yet", bell 1. The Yes was never written. | `d-B19-1` to `d-B19-4`, `d-B19-saved-a`, `p-B19-1` to `p-B19-4` |
| B20 | D, P | PASS | Cinder answered in his own window ("OIL answer saved"): his row left the list at once. No picked and saved for Hex's Fri–Sat duty. After a reload: Cinder credited; Hex "credited on 1 of 2 non-working days" (Saturday's Yes intact). The bell went from 3 to 1; the one left is Nomad's demo input. | `d-B20-2` `d-B20-3` `d-B20-saved-a` `d-B20-saved-b`, `p-B20-1` `p-B20-3` |
| B21 | D | PASS | Yes on a Thu–Fri Duty; holiday shortened to Fri: the title became "Fri 17 Jul". Saved, lengthened again: the row asks afresh, unlit. After a reload "credited on 1 of 2", "OIL?" still showing. Lengthened again before Save, with the list up: Save wrote Friday only, Thursday stayed unanswered (oddity 2). | `d-B21-1` `d-B21-2b` `d-B21-4` `d-B21-5` `d-B21-saved-a` |
| B22 | D, P | PASS | CUR CK, Ace: dotted box "Ace, waiting for your answer", foot "Later: Ace signs, and the next sign-off asks again". ✕: box empty. Later: Ace signed, question open. SKED CK, Anvil, Yes to all, Save: both kept after a reload. Week changed behind: the name and its promise go, Later signs nobody on either week. Back on the right week the name is promised again, and Later signs him. | `d-B22-1` `d-B22-2` `d-B22-3` `d-B22-4` `d-B22-6` `d-B22-7` `d-B22-8`, the same `p-` |
| B23 | D, P | PASS | Three rows. "Yes to all" then Later: nothing saved, bell 3. Reopened: nothing lit. "No to all", one unlit, Save: "OIL answered for 2 inputs", bell 1, the same after a reload. | `d-B23-1` `d-B23-3` `d-B23-5` `d-B23-7-bell`, the same `p-` |
| B24 | D, P | PASS | A pick on Friday's list, then Tuesday made a holiday: list 2 came up with nothing lit. Saved from list 2: Tuesday credited, Friday still "Not answered yet", bell 2. | `d-B24-1` `d-B24-2` `d-B24-saved-a`, `p-B24-2` |
| S18 | D, P | PASS | On the day's Board. Swap (a drag): "Swapping Saber and Hex", Swap greyed until an answer; Don't swap: nobody moved, "Not swapped, OIL not answered", which stays until OK. Again, Answer OIL, Yes, Swap: "Saber and Hex swapped". One Undo put back both the men and the open question. Add: the same with "Adding Cinder to Duty" and "Not added, OIL not answered"; one Undo took it all back, Redo put it all back. | `d-S18-1` to `d-S18-9`, `f-S18-1` to `f-S18-5`, `p-S18-6` to `p-S18-9` |
| S26 | D, P | PASS | A remark typed on the day behind the list: the card shows it, Later signed Ace on the changed day; again with Anvil and Save. Saved plan switched behind: the name goes, Save writes the OIL answers and signs nobody on either plan; back on its own plan the name is promised again and signs there only. Week switched, then Save: answers saved, nobody signed on either week. | `d-S26-1` `d-S26-2` `d-S26-3` `d-S26-5` `d-S26-6` `d-S26-7` `d-S26-8` `d-S26-9`, the same `p-` |
| S22 | D, P | PASS, one part not possible | Opened from the bell over Fri 17 – Mon 20. Renamed behind: the new name at once, no announcement. Shortened from the front: "Sat 18 – Mon 20 Jul"; from the back: "Fri 17 – Sun 19 Jul"; restored: "Fri 17 – Mon 20 Jul"; deleted: the list closed. Year's end as two holidays: "Thu 31 Dec" and "Fri 1 – Mon 4 Jan", two bell lines, the right names. | `d-S22-1` to `d-S22-5`, `d-S22-7` `d-S22-8`, `p-S22-11` `p-S22-12` `p-S22-13`, `p-S22-9-1` `p-S22-9-2` |

Also seen: the mixed world (desktop, `d-B18-11-mixed`). Founders Day, Thu–Fri, listed the short, spanning and shared duties once each, and left out the Personal, the cancelled and the information-only one.

## RECORD
- **R1, the List's OIL button on an input of several people once every day is answered.** Cinder + Hex, Friday answered Yes: the List's row shows **no** OIL button. A single man's answered duty shows "OIL" there. The desktop List only (rows in `steps.txt`, "SAVED a row: Cinder, Hex"; no picture of that row). On the phone's List an answered input shows no OIL mark for anybody, one man or several.
- R2 to R5 are outside these 11 scenarios and were not met.

## FAILs
None.

## Oddities (none counted as a FAIL)
1. **The bell's line still names one holiday for both days.** National Day was Thu 16 – Fri 17, then Friday was made Harvest Fair. The list opened from the bell claims no single name, but the bell's line itself still reads "National Day, Thu 16 – Fri 17 Jul". Both sizes (`d-B18-21`, `p-B18-21`). To repeat: file a Duty on each day; declare National Day Thu–Fri, Later; add Harvest Fair on Fri; open the bell.
2. **A Yes stays lit on a row still counted as not answered.** Yes on a Thu–Fri duty, holiday shortened to Fri, then lengthened with the list still up: "Yes · FO" is lit, yet the count says "3 to answer" and the card reads "till 17 Jul". Save writes Friday only, which is right, but nothing on the row says the lit Yes covers one of its two days (`d-B21-5`).
3. **On a phone the list can be wholly hidden.** After a holiday is changed with the list up, the Calendar window covers all of it; nothing shows that it is still there until Calendar is closed (`p-S22-2`, then `p-S22-11`). If a new list opens, it does come to the front.
4. **The title counts the weekend.** Holiday on Friday only: the reopened run reads "Fri 17 – Sun 19 Jul, Public holiday · Harbour Day". Saturday and Sunday are days off, not that holiday (`d-S22-4`).
5. **A restored holiday is announced again.** Lengthened back to Fri–Mon, a new list opens with "Harbour Day is now a public holiday." It is true at that moment, so not an old announcement (`d-S22-3` is before it; `p-S22-13`).
6. **Signed names go without a word when the day changes.** With Ace signed, typing a remark on the day emptied CUR CK and no note said so. It is the same on a plain day with no holiday and no list, so it looks like the app's standing way (`d-S26-E`).
7. **No year in the title** for "Fri 1 – Mon 4 Jan" while the app is in July 2026 (`d-S22-7`). The card says "till 4 Jan 27" only when its first day is in December.
8. Undo names the add as "Duty for 2 people"; a person who added Cinder may not know it as that.

## Not done, and why
- **B19, "Take me out" itself.** Saber, an admin who may change the input, is not offered it; Ranger, a member in the same duty, is. A member cannot open the list. So the row standing unlit with its count back to "1 to answer" while Saber is out was not seen: by the way an admin has, the question is answered as part of the change and the row leaves. What was proved is the unlit row after Undo.
- **N8 as written on a Saturday.** The input's own window always asks the OIL question when a duty on a day off is saved, so a changed amount cannot be left unanswered there. The time was changed on the schedule instead, on a holiday Friday.
- **S22, one holiday across December and January.** The app refuses it and says why: the dates run past the leave period, "add each part to its own period" (`d-S22-14`, `p-S22-14`). So no single title crosses the year.
- **B21 on the phone:** desktop only, as asked. One phone try stopped because the Calendar window covered the list (oddity 3).
- **S18's swap on the phone** was made by a finger in Chrome at phone size; WebKit's driver cannot drag. The add was made in WebKit.
- **Fit, wrapping and exact looks:** left for the PC; nothing looked wrong.
- The Leave War showed no credit for these days: the day was not published, and publishing was not part of this walk. The second place read after each reload was the List's row and the bell.

Pictures: 393. Branch: `claude/cloud-walk-536-msq-w2b`. The steps, as the scripts printed them: `steps.txt`.

END: 11 of 11
