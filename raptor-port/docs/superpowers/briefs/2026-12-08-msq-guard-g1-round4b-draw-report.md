# Round four, second part — drawing report (fresh Opus helper, chat 323, 8 Dec 26)

Folder: `D:/raptor-work/323/draw4/raptor-port/docs/mock/2026-12-08-g1-round4/`. Build: the existing `dist-g1draw4`, served on port 4296 (already running; no rebuild, no lock taken). Nothing under `raptor-port/src` changed; nothing committed or pushed. Logs and fact pictures are in `D:/raptor-work/323/draw4-out/` (`run-U.log`, `run-LW.log`, `run-X12.log`, `LW-*.png`, `X12-no-panel.png`, `page-158-*.png`).

`draw.cjs` is extended with flows `U`, `LW` and the check `X12`, plus `HERE=1`: with `ONLY=<flow>`, that flow writes into this folder and merges into `facts.json` and `measures.json` without touching the rest.

## The pictures (each with a `-crop` twin)
- **09a-undo-note-today-desktop** (grey "Today" tag). Bandit's row open with two changes, then Undo on the top bar. Today nothing asks first. The row closes and a note shows at the foot of the screen: "Bandit's row changed while it was open, so nothing was saved. Open it again." The crop covers the row and the note.
- **09b-undo-no-note-ruled-desktop** (pink "New" tag). The ruled version: the same moment after Discard. The row is closed and no note shows. The note is hidden in the picture only, and a dashed box reading "No note here" marks where it stood.
- **10a-events-note-hidden-today-desktop** ("Today", a fact picture; not on the page). An event has just been deleted in the events window with the picked-days panel open. The note with Undo exists but sits hidden under the events window.
- **10-events-window-undo-desktop** ("New"). The card "Discard what you typed?" with the grey line "Selected days" hangs from the Undo in the events window's note. It sits above that Undo because there is no room below. It is drawn over the events window, with the keyboard focus on Keep editing. For this picture the note was lifted over the window.

## Each fact and how it was read
- **Bandit's row (pressed).** Saber added Bandit (Pilot, CAT C) on 142's Admin → Users and gave him the sign-in "bandit". He reopened the row and changed the sign-in to "bandit.k" and the role to Admin, which is two boxes. Undo was enabled, with the hover "Undo — giving a sign-in", and nothing covered it.
- **Undo today (pressed).** Undo asked nothing; the question at Undo is not built yet. It took back the sign-in, so the row now reads "no sign-in · Pilot · CAT C" and closed. The note then showed with the words quoted above. It has an amber edge, not a plain grey note. It sits at the foot of the screen (left 541, top 800, 454 × 38). Redo was then enabled.
- **The ruled picture (drawn from his ruling).** Nothing presses Discard, because the question is not built. The picture is the same pressed moment with the note's element hidden.
- **The Leave War staging (pressed).**
  - Saber dragged Cinch's 14–16 Dec. The panel's heading read "Cinch 14–16 Dec · 3 days". He typed "Family trip" in Remarks and pressed AM, which then showed as pressed.
  - The war's gear opened the settings. The panel stayed open.
  - "Events…" opened the events window. The panel stayed open underneath, still holding "Family trip" and AM.
  - The first holiday's ✕ first asked "Delete — sure?". A second press deleted "PH", 1 Jan.
- **Is the panel still open under the events window? Yes (pressed).** After the delete it is still there with "Family trip" and AM kept, and the events window stands over it. So a card was drawn.
- **The note's Undo cannot be pressed (pressed).** The note "PH deleted · Undo" is made, but the point at its Undo is the window's last holiday line, and it stayed hidden when read again after 0.6 s and 1.5 s.
  - The cause, read from the code: the events window is moved to a higher layer (481) whenever a non-blocking window, here the picked-days panel, is open. The note sits on layer 420.
  - The control check (pressed, `X12`): with nothing picked, the events window stays on its usual layer (80) and the note's Undo is free.
- **The keyboard on Keep editing.** The events window keeps Tab inside itself, so the drawing put the focus with its ring on Keep editing directly, and says so.
- **The card's measures.** 300 × 111.7, 9.3 px above the Undo, right edges together, layer 487, grey line on one line. It stands on top where it stands and inside the screen.

## What could not be staged, and why
- **Pressing the events window's real Undo.** A pointer cannot press it while the picked-days panel is open, because the note is hidden under the window. The card is therefore drawn with the note lifted in the picture only. The README, the picture's caption and the page line all say so.
- **A real Discard at Undo.** The question at Undo is not built yet, so the "as ruled" picture is drawn, not pressed.

## Looked like a fault (reported, nothing fixed)
With the Leave War's picked-days panel open, an event deleted in the events window gets a note with Undo that sits under the window. It cannot be seen or pressed for its 7 seconds. The top bar's Undo still takes the delete back. The README's "Looked like a fault" section has the cause and the control check.

## What I added to the page (`page/index.html`)
- **Card 158**, "No second note after Discard at an Undo — the picture you asked to see first":
  - one line saying it is his own answer of 8 Dec, shown before it is built, and "Nothing to answer: say only if it looks wrong";
  - when it happens, the example (Saber (admin), Bandit (pilot)) and what happens today (pressed);
  - the two pictures side by side, today first and his ruling second; they stack on a phone.
  - It is placed after 157 and before 156, and has a line in "What to look at now".
- **Under card 156 part 1** ("Already your rule"), one new item with picture 10. It says an Undo asks wherever it is pressed, and the question hangs right under the Undo pressed, here the events window's own Undo. It names "Selected days" and gives the example. One sentence in brackets says that today this note is hidden while the panel is open, that this is reported as a fault to fix, and that the picture shows the note where it should be.
- Three crops copied into `page/img/` (`R4-09a…`, `R4-09b…`, `R4-10…`).
- Checked at phone width and desktop width: every picture loads, no sideways scrolling, and the cards run 157, 158, 156.
- The page text has no ruling numbers or code words.

README updates: the picture table (09a, 09b, 10a, 10), a measures row, the fault, and a section "The second part". `facts.json` gains `U-today`, `U-ruled`, `LW`, `LW-note-hidden` and `X12-no-panel`; `measures.json` gains `LW-events-undo-desktop`. Copies of both files as they were before are in `draw4-out` (`*-before-round4b.json`).
