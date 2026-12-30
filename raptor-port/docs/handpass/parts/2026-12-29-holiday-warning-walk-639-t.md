# Walk 639, part t (the second walker): the holiday warning in its two windows, its last fixes

FIND 1 | TODAY | Saber ; Leave War, a phone held sideways (874 × 402) from the start ; the empty Event cell on Wed 15 Jul (published), PH, A range, 16 on the calendar, Save
FIND 2 | TODAY | Saber ; Leave War, desktop or phone ; a holiday on the grid, Edit, Move…, another day (on a phone then Confirm), Undo
FIND 3 | TODAY | Saber ; Leave War, phone upright ; the event window open on a published day, PH lit, the Undo (or Redo) arrow

What each one is stands under "4. Leads". None of the three is a line of T1 to T4 that failed. This walker does not sign the walk off.

## 1. The build and the browsers

- Commit `0fec4dec7af73ba8a9d9f9342cf20505b4a4010a`, checked out and printed. Bundle `assets/index-RQnOnrF7.js`.
- `thinking=high`
- The app's own date: Wed 15 Jul 2026. The Calendar window rings 15 July 2026 as today (`T4-D-55-f-list-DECIDES.png`) and every date calendar carries a 15 on its today button. The page's clock was printed at every sign-in ("Wed Jul 15 2026 10:00", UTC+08:00) and left running.
- Desktop: Google Chrome for Testing 159.0.8154.112, 1536 × 864. Phone: WebKit 26.5, 402 wide, scale 3, touch. A finger's swipe: the same Chrome with touch, 874 × 402.
- Start 28 Dec 2026 17:18 UTC, last scenario ended 17:38 UTC (29 Dec 01:18 to 01:38 at UTC+08:00).
- No page error and no console error in any world.

## 2. The scenarios

| No. | Size | Result | Deciding picture | What was seen |
|---|---|---|---|---|
| T1 | P 402 × 874 | PASS, twice | `T1-P-09-a-undo-DECIDES.png`, `T1-P-15-a-redo-DECIDES.png`, `T1-P-19-grid-after-save-DECIDES.png` | With the row gone THE LINE went and its room stayed; Save said "That Event row is no longer there." and wrote nothing on rows 1 or 2. With the row back THE LINE was back, Save put PH on row 3 alone, and one Undo took off the PH, not the row. (b) and (c) the same; "Rest", RES and Public holiday were all still there. Save's top edge stood at 816 through every arrow. |
| T1 | D | NOT DONE | `try1-T1-D-07-a-undo-now.png` | The arrows cannot be reached: the window's shade lies over them, and a press where Undo stands closes the window. |
| T2 | D | PASS, twice | `T2-D-12-b-line-DECIDES.png` with `T2-D-15-grid-b-saved-DECIDES.png`; `T2-D-43-e-line-DECIDES.png` with `T2-D-46-grid-e-saved-DECIDES.png` | At each of the five, the days THE LINE named were the days Save wrote: (a) none and refused, (b) 14 and 17, (c) 15 and 16, (d) 15, (e) 14 to 17, still there after a reload. SC was untouched in (b) and came back whole at each Undo. |
| T2 | P 402 × 700 | PASS, twice | `T2-P-12-b-line-DECIDES.png` with `T2-P-15-grid-b-saved-DECIDES.png`; `T2-P-47-grid-e-after-a-reload-DECIDES.png` | The same five, the same words and days. In (c) and (e) Save lay below the foot when the window opened on the SC bar (known). |
| T3 | P 402 × 874 | PASS; (a) to (d) twice or more, (e) twice | `T3-P-16-c-undo-DECIDES.png`, `T3-P-19-c-redo-DECIDES.png`, `T3-P-24-d-hash-save-DECIDES.png`, `T3-P-43-grid-after-a-reload-DECIDES.png` | Nothing named with no date or with the rows full; both days named while the row was free, none once it was full again; Wed 15 named with "#" in the box; the day saved as one word on row 2. Camp was a word on each of three days, still so after the rename; Delete cleared all three, one Undo brought them back. |
| T3 | D | (a), (b), (d), (e) PASS, twice; (c) NOT DONE | `T3-D-19-d-hash-save-DECIDES.png`, `T3-D-31-grid-e-renamed-DECIDES.png`, `T3-D-38-grid-after-a-reload-DECIDES.png` | As on the phone. (c): the arrows are under the window's shade (`T3-D-15-c-arrow-covered.png`). |
| T4 | D | PASS, once | `T4-D-10-foot-a-thursday-deleted-DECIDES.png`, `T4-D-13-foot-b-on-grid-xyz-DECIDES.png`, `T4-D-16-foot-b-on-grid-xyz-undone-DECIDES.png`, `T4-D-41-foot-d-22-to-24-DECIDES.png`, `T4-D-55-f-list-DECIDES.png` | "Saved: FOUNDERS, Fri 17 Jul." stayed when Thursday's was deleted and at the save that changed nothing. It went at XYZ, at Off day (both ways of choosing it), at a new name and at the move, and was back at each Undo; "Saved: Camp, Wed 22 – Thu 23 Jul." the same with the longer bar. After one letter typed it never came back. After 149, 142 and a reload, the list and the grid each held FOUNDERS and Camp once. |
| T5 | D and P 402 × 874 | done, no fault in the paths upright | see "My own paths" | THE LINE and Save did not part company in any of them. |
| T5 | phone sideways, 874 × 402 | done, one fault (FIND 1) | `T5sideline-L-07-sixteen-DECIDES.png`, `T5finger-F-05-finger-at-save-DECIDES.png` | THE LINE is said but out of sight, with Save in sight. |

## 3. Every RECORD

- **T1, the old sentence after Redo:** it still stands. "That Event row is no longer there." with THE LINE back above it (`T1-P-15-a-redo-DECIDES.png`).
- **T4, Friday's holiday put back by hand exactly as it was:** the words return, both when its name was changed and typed back, and when it was deleted and made again on the grid: "Saved: FOUNDERS, Fri 17 Jul." (`T5handback-D-02-name-founders.png`, `T5handback-D-03-made-again-DECIDES.png`).
- **The passing notes, word for word:** "Undid: a Leave War setting", "Redid: a Leave War setting" (the Event row); "Undid: the event “PH” on 15 Jul"; "Undid: removing the event “PH” on 14 Jul"; "Undid: the event “PH” on 14–17 Jul" (a repeat that wrote only 14 and 17); "Undid: removing the event “Camp B” on 20–22 Jul"; "Undid: a public holiday on 22–23 Jul".
- **Refusals, word for word:** "Those dates already carry a merged event on this line."; "Pick its day — or its first and last day — on the calendar."; "Every Event row is already used on those dates — add an Event row in the Leave War’s ⚙ Settings, then try again."; "The short form is one to three letters or digits, with no space."

## 4. Leads, and my own paths

### Leads

1. **Sideways, THE LINE is out of sight when Save is pressed (FIND 1). Twice: two worlds, two browsers.** PH on Wed 15: THE LINE is in sight above Save. Press **A range**: Save keeps its place, the calendar pushes in above it, and THE LINE, which stands above the calendar, goes up behind the window's heading (its top at -17, the window's contents starting at about 100). Press 16: THE LINE now names both days, still out of sight, and nothing on screen says it is there. Save is in sight and was pressed: PH went onto two published days (`T5sideline-L-08-grid-sideline-saved-DECIDES.png`). A person who did not swipe back up would not know to publish Thu 16 Jul again, so its crew would not earn their OIL. No swipe is needed to get there. Upright, at 874 and at 700 high, THE LINE was in sight above the calendar.
   Beside it, once: from ＋ Event with the rows full, refused, then 15 alone picked. The only words in sight were the old "Every Event row is already used on those dates …", while Save would now go through and THE LINE was out of sight (`T5side-L-05-ev-line.png`). The old refusal standing is known; that it is the only thing in sight there is new.
2. **Undo of a moved holiday says the wrong thing (FIND 2). Twice, desktop and phone.** The note reads "Undid: the war’s dates or name". What was undone was the holiday's move from Fri 17 to Mon 20 (desktop), from Wed 15 to Fri 17 (phone). The holiday itself goes back rightly. A person reading it could think a leave period's dates had been changed (`T4-D-36-foot-c-move-undone-DECIDES.png`, and `T5note-P-08-move-undo-settled.png`).
3. **On an upright phone the passing note covers Save for about 2.5 seconds after Undo or Redo with the event window open (FIND 3). Every time.** Note 811 to 848, Save 816 to 847: Save is wholly hidden. A tap there still presses Save through the note, and saves (`T5note-P-02-note-over-save.png`, `T5behind-P-02-sc-gone-DECIDES.png`). THE LINE and the refusal stay in sight above it.

### My own paths

| Path | Size | What was pressed and seen |
|---|---|---|
| The preset PH made Work while the window stands on it | D, once | PH, THE LINE there; Edit presets, PH's kind Work, back: THE LINE gone; Save wrote a Working event. Undo twice, PH again: THE LINE back. |
| Names and kinds switched before Save | D, once | PH with "National Day" named the day; "SC" and "off day" typed took THE LINE away, "ph" brought it back; Other…, Note took it away and Save wrote a note; then Public holiday, a range, back to This day: one day named, one day written, there after a reload. |
| On grid's suggested word rubbed out, Holidays form | D, once | After "Saved: Founders, Thu 16 Jul." rubbing it out took the words down. Saved with the box empty, Fri 17 prints PH. The kind already lit pressed again left the words up. An existing holiday's short form rubbed out and saved prints FOU again. |
| The SC bar taken away and given back behind an open window on 14 to 17 | P, once | Repeat: 14 and 17 named, then all four, then 14 and 17 again; merged: none with SC there, all four without. Save with SC gone wrote all four, there after a reload. |
| The grid filled and freed behind the open Holidays form | D, once | Both days named while a row was free; full: nothing named, then refused; freed by Undo: named, the refusal gone; full by Redo: the refusal back; freed, saved: "Saved: PH, Wed 15 – Thu 16 Jul."; it went at Undo and was back at Redo. |
| Save pressed twice within 0.12 s | P, once | One bar, one Undo took it off. |
| The gear, or the View list, pressed behind the open event window | P, once each | The press closed the event window and nothing else opened; nothing was written. |
| The keyboard's Ctrl+Z with the event window open | D, once | Did nothing. Save then wrote PH on row 3. |
| Refusals on a phone held sideways, both windows | sideways, once | Each stood whole and in sight above its buttons (`T5side-L-04-ev-refused-DECIDES.png`, `T5side-L-10-form-full-DECIDES.png`, `T5side-L-12-form-hash-DECIDES.png`). |

## 5. Where I had to look for a control

- Phone: the Leave War opens July at the 1st, so Wed 15's Event cell is off to the right; the grid has to be swept along.
- Phone 402 × 700: Save lies below the window's foot when it opens on a bar of several days (known).
- Sideways: the Event rows, the dates of the calendar, Save (from ＋ Event) and, once, the gear were each out of sight and had to be scrolled to.
- Desktop: the Calendar window opens over the Event rows and was dragged down by its title.
- The phone engine's driver cannot swipe, so on the phone the script brought such a control into view and said so each time in `steps.txt`. Only the `T5finger-F` world used a finger's own swipes.

## 6. What I did not look at, and why

- T1 on a desktop and T3 (c) on a desktop: the arrows are covered while the event window is open.
- T4 was walked once whole; its (a) to (c) kinds of change were seen again only in part, in the paths above.
- Whether the crews do earn OIL once a day is published again: not in this order.
- Fit, wrapping and looks: NOT DONE, judged elsewhere.
- Pictures: the deciding ones named in this report were opened, most of them side by side at a reduced size; the grid rows, the edges and the words were also read from the page. The other pictures were not each opened.
- Not kept to: the saves after every second scenario. The walk took 20 minutes and was pushed once, at the end.
- Pictures of six runs that were stopped by my own script (a wrong order of presses, a missing helper) or replaced by a later run of the same world were overwritten and are not here. The earlier full runs kept are named `try1-…`.

## 7. Count

- 556 pictures, cut to 256 colours, none cropped. The settings-up looks are named `look-…` and `look4-…`.
- Branch `claude/cloud-walk-639-ph-t`.

END: 5 of 5
