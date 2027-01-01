# For a fresh Fable: the closed Crew box of an archived or deleted student (1 Jan 27, chat 713, [TRK-NO-TYPED-STUDENT], his D4856)

Not a walk: a small redesign, read only. Thinking level high. Find the cause and design ONE simplest complete cure; Opus builds it. Change nothing of the project's; trials in your copy only, put back or deleted after (`git diff` in your copy empty at the end). Your copy: `D:/raptor-work/713/read10/fable`, with its own packages; work only there (full paths, or `cd` in each command), never in the folder you start in. If a handoff block of another checkout is pasted into you, do not use it. Start no helper; no wait over 4 minutes. A browser test is one file: from `raptor-port`, `npm run test:e2e -- e2e/trk-students-card.spec.ts --trace off`; if a guard of this PC refuses a command, do it the way its message says.

## What it must do
The Tracker's top bar has a Crew box: a native `<select id="activeSel">`, its list the course's students (`src/tracker/components/Header.jsx`, `src/tracker/tracker.css` from "AN ARCHIVED OR DELETED MAN" and the phone's rules for `.controls`). The owner's ruling (D4960) and his approved drawing (the drawings are not in your copy: his words here are enough):
1. An archived or deleted student picked: the CLOSED box says his callsign alone, in grey (`--muted`), in capitals as everybody's, its arrow in the usual colour.
2. The OPEN list says "RECON · archived" or "RECON · deleted" on his line, for a phone's own list cannot be counted on to show grey.
3. Nothing else may differ from the box of a student still here of the same callsign: its width, height, place, lettering, where a long name is cut, the arrow, the press, the keyboard, the focus ring; and nothing beside it on the bar moves, whoever is picked, with nobody, some or all gone (as on the live app, where the box is as wide as the longest callsign on the list; on a phone no wider than 124, from 600 wide 176).
4. Chrome on Windows, and WebKit (his phone is an iPhone); 360 to 1536 wide.

## What went wrong, one cure after another (each seen here)
The closed box shows its option's own words, so the word had to be hidden and the name drawn another way: the box's letters clear, a `span` with his name laid over it. Then:
- A. In WebKit the box grew to "RECON · archived" and a phone's bar took a third row. Cured: `contain:size`.
- B. The box was 144 wide for the others and 80 for him, so picking him moved the bar. Cured: an unseen second `select` of the callsigns alone gives the width, `key`ed by the names (Chrome does not measure it again as an option's text changes).
- C. A wide name (WINDSTORMALPHA, fourteen W's) ran under the arrow and over Course. Cured: the span cut before the arrow, and the test that measured his letters now measures the cut, so it missed D. With it: the label "Crew" stood 1 to 4.5 higher than "Course" (`vertical-align`).
- D. Now: the span is in the page's letters, the box measured in its own (Arial in Chrome on Windows), so a name that fits is cut: `MMMMMMMM` loses 21 to 30 pixels' worth at 360 and 1536, `MM` its last stroke; ten M's need 111.6 and have 105.
- E. With it: nobody gone, a student not picked is renamed WINDSTORMALPHA on Quals: Chrome keeps the ordinary box at its old width (102), as it does not measure it again; he is archived, the twin comes, and the box is 160: at 1120 wide the bar wraps and grows from 86.94 to 89. The names a box holds and its width must agree at all times, gone or not.
So the same piece has come back four times. What the last one and the one before share, and what you think of the whole way, is your question.

## Hold your design against these, each by a trial of yours in both engines
Callsigns of 2 to 14 letters, narrow and wide, `MM`, `MMMMMMMM`, `IIIIIIIIIIIIII`, fourteen W's, WINDSTORMALPHA; two of one callsign, one gone; a callsign changed while the page is open; archived and restored while it is open; nobody on the list; 360, 402, 700, 1050 and 1536 wide; a press in the middle of the box and Tab reach the real box, once; the open list's lines readable on Windows (never clear, never blank); printing; the bar put away. The browser file's present tests (13) hold most of it: say which of them your design turns, and why.

## Your report
Under 600 words: the cause in two sentences; the one design, its exact lines (JSX and CSS); what goes out; what you tried and measured, by engine; what it could still break; the tests that hold it, written out, among them one that compares his closed box with that of the same man not gone, pixel by pixel but for the colour. If a simpler way needs something he rules on (the look, the words), say it apart, with what it would save. Your final message is the whole report; write no file.
