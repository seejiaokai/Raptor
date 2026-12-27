# Live walk, part w3a: his own Undo and Redo (job msq-faults-486)

- Commit: `731b1d6e018a985e4b307082ec3eab6aac6a48ad` (checked out and read back). Bundle: `index-BSBSaAtN.js`.
- Date the app shows: Mon 13 Jul 2026, 09:00 (UTC+08:00), the clock left running.
- Browsers: desktop Google Chrome for Testing 159.0.8154.112, 1536 by 864. Phone: WebKit 26.5 (Playwright build 2336), 402 by 874, touch, scale 3; the runs marked "finger" used the installed Chrome at the same size with real touch events.
- Started 22 Dec 2026 23:28 UTC, last run ended 23 Dec 2026 00:06 UTC. About 8 minutes of that was waiting for browser places my own earlier runs had not handed back.
- Real storage, demo accounts, every set-up made by pressing. Picture names end `-d` (desktop) or `-p` (phone); `-at` is the picture taken straight after the press.
- Page errors, console errors and failed requests: none in any run (each run's closing line is in `steps.txt`).

## Result in short

One fault, small and only by the keyboard: **B31**, a question left standing after Undo has already dealt with it. The other eleven scenarios pass. Nothing typed was lost and nothing wrong was saved in any scenario.

## The scenarios

| # | Size | Result | What was seen | Picture |
|---|---|---|---|---|
| N4 | D | PASS | Hex posted to SANS from 24 Jul. 23 to 25 picked, Undo: no calendar, title "24 Jul → 25 Jul"; the ✕ closes at once. With Save: "Saved Fri 24 – Sat 25 Jul. Thu 23 Jul was left out because Hex is SANS from Fri 24 Jul.", no new "changed by". With 23 to 27: title 24 → 27, and 24 to 27 is what is saved | `n4save-2-undo-d.png`, `n4wide-3-save-d.png` |
| B25 | D, P | PASS | Remark back to "back by 1630", "all day" kept, no box, "Undid: Hex’s Duty. Your change to Remarks was replaced." Redo: "back by 1800"; "late" never returns. After Save and a reload: 1800 and all day, on the List and the schedule | `b25-2-undo-at-d.png`, `b25-2-undo-at-p.png` |
| B26 | D (P too) | PASS | Title "Range party" stays, remark goes back, the note is the plain "Undid: Hex’s Duty" | `b26-1-undo-d.png` |
| B27 | D, P | PASS; R4 RECORD | "Undid: swapping Hex for Cinder. This input is for Hex again, not Ace." Hex shown; type and remark stay; saved under Hex | `b27-2-undo-at-d.png`, `b27-2-undo-p.png` |
| B28 | D, P | PASS; R5 RECORD | "Cinder is back on this input. Drifter is off it."; Ace still picked and saved. With five back: "Cinder, Warden, Piston and 2 more are back on this input. Drifter is off it." | `b28-2-undo-p.png`, `b28more-1-undo-d.png` |
| B29 | D, P | PASS | Half-picked start (22 Jul), Undo: title, calendar and the line under it all say 14 to 15 Jul; the note names Dates | `b29-1-half-d.png`, `b29-2-undo-d.png`, `b29-2-undo-p.png` |
| B30 | D, P | PASS | Undo, Redo, Undo about 60 ms apart: window and List both "first", the ✕ closes at once. One at a time: equal each time. Undo of Cinder's input: Hex's window and typing untouched, "Undid: Cinder’s Duty" | `b30-1-quick-p.png`, `b30-2-other-d.png` |
| B31 | D (P too) | **FAIL** (keyboard only) | See the fault below. By mouse or finger the questions do go. The OIL question covers the bar: recorded below | `xrmkkeys-1-after-d.png` |
| B32 | D, P | PASS | "Discard what you typed?" hangs from Undo. Keep editing: nothing undone, cursor in Remarks (a letter typed next landed there). Discard: gone, one note, still gone after a reload. Nothing typed: closes with its note | `b32-1-card-d.png`, `b32-1-card-p.png`, `b32-4-nothing-typed-d.png` |
| B33 | D, P (finger) | PASS | Carried to Edit Schedule: "Goes to" as put back, remark kept, no amber box, "Your change to “Goes to” was replaced." Escape asks. Save works. Redo from Inputs: "Unavailable" again, remark kept. See the two remarks on B33 below | `b33-2-undo-d.png`, `b33-2-undo-p.png`, `b33-3-escape-d.png`, `b33redo-2-redo-d.png`, `b33redo-2-redo-p.png` |
| S33 | D, P | PASS | Undo of a creation asks; Keep editing cancels it; Discard removes it; Redo brings back only the saved work. Untouched: closes with its note. Redo deleting an input that Undo had restored: the same question from Redo, both answers right, still gone after a reload | `s33-4-redo-card-d.png`, `s33-4-redo-card-p.png` |
| S34 | D, P | PASS | Measured below. "Undid: 4 inputs" for several together | `visown-2-after-d.png`, `far-1-far-d.png`, `far-3-partly-d.png`, `far-3-partly-p.png`, `s34month-2-redo-d.png`, `s34month-2-redo-p.png`, `s34several-3-undo-p.png` |

### S34, measured (pixels from the top of the screen; the bar ends at 57 on the desktop, 49 on the phone)

| Case | Desktop, before → after | Phone, before → after |
|---|---|---|
| Already visible in its own place | 485 → 485, page not moved | 594 → 594, page not moved |
| Partly behind the bar | 37 → 65 | 29 → 57 |
| Far down the List | 939 (below the screen) → 211 | 1405 (below the screen) → 174 |
| Page scrolled past it | -73 → 65 | -626 → 57 |
| Calendar on July, input in September | turns to September, bar in view | the same |

In the far-down case the page did not scroll: the changed row was drawn at the top of the List, outside its date order.

## The fault

### B31. "Close it and lose them?" stays up after Undo has left nothing to lose (desktop, keyboard only)

- **What he did:** typed a remark, pressed the ✕, and with the question up went by Shift+Tab to Undo and pressed Enter.
- **What he saw:** the Undo worked, with the note "Undid: Hex’s Duty. Your change to Remarks was replaced." The question "This input has unsaved changes. Close it and lose them?" still stood over the window, though the window now equalled the saved input.
- **What he should have seen:** the question gone with the Undo, as the Delete question does by the same keys.
- **Harm:** small. The question is untrue, but neither answer loses or saves anything: "Keep editing" left the window as saved and the next ✕ closed at once. "Discard and close" was not pressed.
- **Picture:** `xrmkkeys-1-after-d.png`. The same in two fresh worlds, so it is the app, not the script.
- **Steps:**
  1. Saber, Inputs, List, "+ Input": Hex, Duty, 15 Jul, remark "one", Add.
  2. Open it, change the remark to "two", Save.
  3. Open it again, type "typed only here" in Remarks, press the ✕.
  4. Press Shift+Tab until Undo has the ring (47 presses here), then Enter.
- **Nearby case, not a fault by itself:** with a Title typed instead, the question also stays, and there it is still true, because the Title is still unsaved.

### The rest of B31

- **"Close it and lose them?" and "Delete this input for all 2 people?", by mouse or finger:** Undo can be reached. The first press on it only closes the question: nothing is undone and no note is shown. The second press undoes. The same on desktop and phone (`del2-2-second-press-d.png`).
- **"Take yourself out of this input?"** (Ranger, a member, with Redo): the same, the first press closes it, the second acts (`takeout-2-after-d.png`).
- **Delete's question by the keys:** goes, and nothing is deleted.
- **The OIL question from "Change…":** covers the bar. Undo cannot be clicked, 60 Shift+Tabs never left the question, and Ctrl+Z did nothing (`b31oil-1-oil-d.png`).

## RECORD (the owner's to decide)

- **R1, R2:** not reached; none of these 12 scenarios makes them.
- **R3:** yes, both count as typed. With only a new date picked, or only a new kind, an Undo that takes the input away asks "Discard what you typed?" (`r3date-1-d.png`, `r3kind-1-d.png`). In B29 the picked dates are named in the note as replaced.
- **R4:** the remark "bring keys", typed while the input was Cinder's, stayed when Undo put Hex back, and was saved under Hex. The note does not mention it (`b27-2-undo-p.png`).
- **R5:** Ace, just added, stayed beside the men put back. Cinder, taken off in the window, stayed off after an Undo that took Drifter off (`r5off-1-undo-d.png`). With one man before and one after, Ace, picked in his place, was replaced by Hex (B27).

## Two remarks on B33

- **Dates.** The scenario expects the note to name Dates and the saved dates to stay. The app kept the dates he had picked, showed them in the pop-up's title (21 Jul → 22 Jul) and saved them. That is what the list of promises says ("Dates picked where no calendar shows stand in the window's title, and are what Save saves"), so it is judged by the promise.
- **The set-up.** An Other already on the Ground Programme has no "→ Unavail" button; it has only "Reject", and "→ Unavail" appears after that. So one Undo goes back to "Rejected by a scheduler", with neither place lit, not to the Ground Programme.

## Oddities (no scenario fails on these)

1. **The note when an untouched window closes** reads "That input was removed while its window was open, so the window has closed", in amber. He took it away himself a moment earlier, and the note does not say it was his Undo. After "Discard" the note is the clearer "Undid: Hex’s Duty" (`b32-4-nothing-typed-d.png`).
2. **"Undid: 4 inputs"** does not say which four. Only one of them, Ace's, has the blue ring; the other three have no mark (`s34several-3-undo-p.png`).
3. **The blue ring on the desktop** is drawn the first time a row is landed on. In most later Undos and Redos of the same row it was missing, the ones where the page had to scroll included (`far-3-partly-d.png`). On the phone it was there every time (`far-3-partly-p.png`).
4. **On the phone the window opens over the top bar**, so Undo cannot be pressed until the window is dragged down by its heading. Nothing on screen says so (`b25-error-p.png` before the drag, `pr2f-dragged-p.png` after).
5. **While a date is half picked** the window's title still shows the saved dates and the line under the calendar shows the new one (`b29-1-half-d.png`).
6. **Looks, left for the PC:** on the phone, a member's "Take me out" button at the window's foot breaks into three lines (`takeout-1-card-p.png`).

Also tried on "Discard what you typed?": a fast double press on each answer, on both sizes, pressed nothing underneath; Ctrl+Z and Ctrl+Y with the question up left the typing alone (`dbldiscard-2-after-d.png`, `dblkeep-2-after-p.png`).

## Not done, and what to know about the runs

- "Discard and close" on the left-over question in B31 was not pressed.
- B31's OIL question was tried on the desktop only (the scenario is desktop), and only with a one-man input answered Yes, not with the FRI-OPEN or SHARED set-ups.
- B25's "another Duration" was the "all day" tick: a Duty has that and two times, not the AM / PM buttons.
- In WebKit the window was dragged down with the pointer, since its driver cannot swipe; a real finger drag was done in Chrome and works the same.
- Fit, wrapping and exact looks were not judged: this machine's letters differ.
- `steps.txt` holds every run, my scripts' early failures too. Lines marked BAD or ERROR other than `xrmkkeys` are the script's: a wrong button or row looked for, a first press judged where a second is needed, or a check written from the scenario's older words (B33's dates). In `delkeys` the first try stopped short of Undo and pressed a name; the later try reached it and passed.
- The pictures named `pr…` and `…-error-…` are from finding the way.

Pictures: 260. Branch: `claude/cloud-walk-536-msq-w3a`.

END: 12 of 12
