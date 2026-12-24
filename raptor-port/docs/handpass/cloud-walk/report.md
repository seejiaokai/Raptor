# Second walker's report — order S2b: "Keep editing", windows and keys

- **Commit walked:** e6d469981cf1bf21774c7bef7f312d18d7ff0e02
- **Bundle:** index-RyQUXzOR.js
- **The app's date:** Wed 15 Jul 2026, 09:00 (UTC+08:00), left running
- **Browsers:** Chrome 159.0.8154.112 (desktop 1536 × 864, and "touch Chrome" 402 × 874); WebKit 26.5 (phone, 402 wide)
- **Thinking:** `thinking=high`
- **Start and end:** 24 Dec 2026 22:40 UTC to 23:15 UTC
- **Branch:** `claude/cloud-walk-593-msqguard-s2b`
- **Pictures:** 1824, cut to 256 colours, none cropped. The measured steps are in `steps.txt`.

In the picture names D is the desktop, P the phone (WebKit), T touch Chrome.

## In one look

| Scenario | Result | In one line |
|---|---|---|
| W5a-1 | PASS, one place NOT DONE | Remarks comes back into sight by the window's own list; the page never moves |
| W5a-3 | **FAIL** | Right by every way out from the ☰ menu; wrong by the window's own ✕ |
| W5b-1 | PASS, one place NOT DONE | As W5a-1, on a desktop |
| W5b-3 | **FAIL** | Right by squadron, name badge and Logout; wrong by the window's own ✕ and Escape |
| W5b-7 | **FAIL** | Everything right but one: ☰ closed by a click beside it leaves the keys on nothing |
| W4-5 | **FAIL** | (a) to (g) right; (h) the input's own window does not open over the Leave War |
| S2b-X | PASS | Nothing went to the wrong man or squadron; nothing was saved by "Keep editing" or "Discard" |

## The faults

**1. The Input window's own ✕, then "Keep editing" (W5a-3, W5b-3).** ✕ asks a different question from the other ways out: "This input has unsaved changes. Close it and lose them?" — "Discard and close" / "Keep editing". After "Keep editing" the words are kept, but:
- Remarks stays where it was: below the foot, or half behind Cancel / Add;
- the keys are on ✕, not in Remarks, so the next letter typed goes nowhere.

Escape asks the same question. After it the keys are back in Remarks, but Remarks stays out of sight until a letter is typed.
Tries: ✕ in two fresh desktop worlds and one fresh phone world, three places each, the same every time; Escape in one desktop world, three places.
Pictures: `W5b-3-864-escx-D-029-x-below-keep-b.png`, `W5a-3-874-x-P-017-x-half-keep-b.png`, `W5b-3-864-escx-D-011-esc-below-keep-b.png`. The right behaviour beside it, by the squadron list: `W5b-3-864-sqnlogout-D-013-sqn-below-keep-b.png`.

**2. The ☰ menu closed by a click beside it (W5b-7 b).** The keys are on nothing. Enter and Space do nothing. The first Tab still shows nothing; the second reaches ☰. Closed by Escape it is right. The row does not name a way to close the menu, so whether the click counts is for the host to judge. The same in three fresh worlds, at two places beside the menu. Picture: `W5b-7-again-menu-D-004-beside-typed-closed-b.png`.

**3. A leave filed on the Inputs page, tapped on the Leave War (W4-5 h).** The tap opens the Leave War's own window for that day, over the war. It names the leave and says "· change it on the Inputs page". The input's own window does not open and no button there opens it. Tried with a whole-day LL with a document, a CSE, and an LL with set hours, on the desktop and in touch Chrome. Pressing its document opens the viewer, without "Edit input". It may be a design not built yet: the host should check that before counting it a fault. Pictures: `W4-5-efgh-D-057-h-tapped.png` and the `W4-5-h2-` set.

## Scenario by scenario

### W5a-1 — PASS; place (b) NOT DONE
- **At 402 × 667 (WebKit)** the window scrolls. With Remarks behind the title, "Keep editing" by ✕, by a tap outside and by the squadron button each brought it clear under the title by the window's own list. The page stayed at 202 throughout. Before and after: `W5a-1-667-P-011-a-above-0before.png`, `W5a-1-667-P-015-a-above-keep-b.png`.
- **At 402 × 874 (WebKit)** the whole window fits, so Remarks can never be out of sight; nothing moved. To prove the row at that height, 45 files were added in touch Chrome (the phone engine keeps no file): right by all three ways. `W5a-1-874-mid-files45-T-034-sqn-keep-b.png`.
- **(b) below the foot: NOT DONE.** Remarks stands near the top of this window, so it is in sight whenever the list is at its top.
- **(c) in sight:** nothing moved at all.
- The words, the "till" tick, the range and the files were kept, the caret was where it had been, and the letter landed there.
- The squadron button asks at once; its list does not open first.
- ✕ then "Discard": only that window closed. After a visit to 149, back to 142 and a reload, the day was empty and the box blank. Blade's LL on 8 Jul still stood.

### W5a-3 — FAIL (fault 1)
- **RECORD, ☰ on the phone (THE LISTS DIFFER).** As the window opens it covers ☰: a press there meets the window's title bar. After the window is drawn down by finger, ☰ can be pressed. So designer 1 is right before it is drawn down, designer 2 after. `W5a-3-874-dsqndmemberdlogout-T-007-before-draw.png`, `…-T-008-drawn-down.png`.
- **☰ → another squadron, → "Switch to the member view", → Logout** (touch Chrome), each with Remarks below the foot, half behind the buttons, and in sight: asked after one change; Remarks stood clear above the button row (793 against 818); the window and the page did not move; the menu was closed; the letter landed at the caret.
- **✕** (WebKit), the same three places: fault 1.
- **RECORD:** "Cancel" closed the window with people picked and a remark typed, and asked nothing (`W5a-3-874-cancelx-P-009-cancel-below-cancel-b.png`).
- **"Add a holiday"** at 402 × 500 and 402 × 320: at 500 the short name is never under the buttons, at 320 it is. Its ✕ asks "Discard what you typed?", and "Keep editing" brought the short name clear: `W5a-3-holiday-320-P-017-x-under-keep-b.png`. "Discard" closed only that window; the holiday list was unchanged after a reload.
- **Saved:** no new input after a reload.

### W5b-1 — PASS; place (b) NOT DONE
- Walked with the page at 320 and at its foot (1260). At the foot Ranger's row is off the screen, so Cinder's empty Tue 21 Jul was used.
- At 864 high the window fits whole with a range open, so 60 files were added to make it scroll. With Remarks wholly above the title, ✕, a click outside, the squadron button and Escape each brought it back by the window's own list: `W5b-1-864-foot-files60-D-015-a-above-keep-b.png`. The page did not move by a pixel.
- (b) NOT DONE, as in W5a-1. (c) nothing moved.
- On a desktop the grey covers the squadron button, so a press there is a press outside the window: it asks, from the ✕, and no list opens.
- "Discard", a visit to 149 and back, then a reload: nothing saved.

### W5b-3 — FAIL (fault 1)
- **Another squadron, the name badge, Logout**, each from the three places: asked after one change; Remarks clear above the button row (765 against 790); page and window still; the squadron list closed; the letter at the caret.
- **✕ and Escape:** fault 1.
- **"Add a holiday"** at 500 and at 350 high: at 500 the short name is never under the buttons, at 350 it is. Right in every place: `W5b-3-holiday-350-D-015-x-under-keep-b.png`.
- **Saved:** no new input after Logout and "Discard", nor after ✕ and "Discard and close"; no new holiday.

### W5b-7 — FAIL on (b) closed by a click beside it (fault 2); all else as expected
Each was opened and closed with the caret in an unchanged box, nowhere, and after a word typed, then Enter, Space and Tab in separate tries.
- **(a) the board**, by Escape and by ✓ Done: the keys are on that day's date. Enter and Space open the board again. Tab goes to "Templates" beside it.
- **(b) ☰** at 760 wide, by Escape: the keys are on ☰; Tab goes to the squadron button. By a click beside the menu: fault 2.
- **(c) Traffic**, with a real change to undo: Undo worked while the window stayed up. After Escape the keys are on Traffic; Tab goes to "+ In-time".
- **(d) the jump to a date**, on the week and on the board, by Escape and by a click outside: the keys are on the calendar button; Enter and Space open it again; Tab goes to "Jul 06" on the week and to "Previous week" on the board.
- **The ring:** closed by Escape it is drawn. Closed by the mouse (✓ Done, a click outside) the keys are on the right control but no ring is drawn (`W5b-7-calboard-D-021-box-outside-Enter-closed-b.png`).
- **A word typed first** is saved once: "Changes" read "1 change this week" for a board note, and it was there once after a reload (`W5b-7-again-note-D-009-changes-b.png`).

### W4-5 — FAIL on (h) only (fault 3)
Desktop, and touch Chrome for the phone (the drag by finger needs it). (a) to (d) were done with nothing typed and with words typed.
- **(a) its card, (c) the bell's line, (d) the paper clip then "Edit input":** one press brought the same window to the front with its words. Escape closed it and the day stood as it was; the next Escape closed the day. With words typed, Escape asked first.
- **(b) the List:** the asked state cannot be made. Pressing "List" closes the day's window by itself, on both sizes, and the input's window stays in front. Its row then kept the same window and words. The day-in-front half is NOT DONE.
- **(e):** the new input came to the front at the second "+ Input", one window only.
- **(f):** it asked "This input has unsaved changes. Open a new input and lose them?". "Keep editing" left both windows as they were. "Discard and open" gave a new input on the other day.
- **(g):** each line brought its own input. With a remark typed it asked "Open Hunter's input and lose them?"; "Keep editing" kept it, and "Discard and open" brought the second.
- **(h):** fault 3.
- **Saved:** Hunter's two inputs read after a reload as Saber filed them.

### S2b-X — PASS
- **The box emptied**, in the one-day window and in a saved input: "Keep editing" kept it empty with the caret in it. After "Discard" and a reload the saved input still had its old remark.
- **A long remark:** 250 letters were typed; the box takes 200. It was kept, then saved. 199 letters came back, because the 200th was a space at the end.
- **Another man's day pressed, "Keep editing", then "LL":** the LL went to Ranger on Tue 21 Jul with his remark and "till" unticked; the other man got nothing (`S2b-X-day-D-021-2-keep-b.png`, `S2b-X-day-D-024-2-LL-saved-war.png`).
- **149 picked, "Keep editing", then "Add":** saved in 142 for Ranger, once. 149's list did not hold it.
- **149 picked, "Discard":** nothing saved in either squadron.
- **Double-taps:** "Keep editing" tapped twice fast kept the window; "Discard" tapped twice fast opened and saved nothing else. Ctrl+Z while the question stood did nothing.
- **RECORD, the end before the start:** 14:00 to 09:00 was kept by "Keep editing", then "Add" saved it as "14:00–09:00" with no word said (`S2b-X-input-D-009-4-add-b.png`).

## Leads: seen in passing, not judged

1. After "Keep editing" on the "Open … input and lose them?" question, the keys go to "+ Input" (W4-5 f) or to nothing (W4-5 g), not back to the remark: `W4-5-efgh-D-050-g4-keep-b.png`. The same kind as fault 1.
2. In the long one-day window, the list jumps to its top as the question appears by ✕, a press outside or Escape, before it is answered.
3. A meeting ending before it starts is saved with no word. It may be meant, as one that runs past midnight.

## Not checked, and how it was done

- Fit, wrapping and exact looks: judged elsewhere, as ordered.
- The box's middle and foot were tested by asking the browser what lies at that point, not by a press.
- In the row W5a-3 / W5b-3 the Input window's list, and on the phone the one-day window's, was scrolled by the script to its place, not by a finger or a wheel.
- W4-5 was not walked in WebKit, which cannot swipe.
- WebKit was not used for files, nor for the S2b-X Input window steps; those are in touch Chrome.
- `steps.txt` also holds a few early tries that stopped on a mistake in my script, or that a later run replaced. The pictures of most of those were removed; the results above do not rest on them.

END: 7 of 7
