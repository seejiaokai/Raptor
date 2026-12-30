# The event window's Save at its foot: the build plan ([EVENT-WINDOW-SAVE-FOOT], chat 673, 30 Dec 26)

**The rule:** D4747 (its full row; the drawings it approves: `D:/raptor-work/639/mock/page/img/win-*.png`, `old-*.png`, `keys-held*.png`, made by
`639/mock/scripts/draw.mjs` `holdFoot`). It replaces D4742. Beside it: D2030 (what is pressed stays), D1048 and D1412 (the box typed in stays in
sight), D487 (button sizes), "nothing pinned leaks" (D1518), D3162 (no spoken words).
Files it changes: raptor-port/src/leavewar/ui/EventSheet.tsx, raptor-port/src/leavewar/ui/eventfoot.ts, raptor-port/src/leavewar/ui/eventsheet.css, raptor-port/src/leavewar/ui/keepbelow.ts, raptor-port/src/leavewar/ui/Sheet.tsx, raptor-port/src/leavewar/ui/sheet-warning.test.tsx, raptor-port/src/ui/keep-editing-who-scrolls.test.tsx, raptor-port/src/ui/kbscroll.ts, raptor-port/src/leavewar/ui/doubletap.test.tsx, raptor-port/src/leavewar/ui/eventsheet-keys.test.tsx, raptor-port/src/leavewar/ui/eventsheet-outofdate.test.tsx, raptor-port/e2e/eventfoot-leavewar.spec.ts, raptor-port/e2e/leavewar.spec.ts, raptor-port/scripts/handpass/event-foot-look.mjs, raptor-port/scripts/handpass/event-foot-leads.mjs, raptor-port/scripts/handpass/event-foot-taps.mjs

**Risk: medium.** One window's layout. Nothing saved, no rule, no role, no word changes. `keepbelow.ts` is shared with the bid windows. **Tier: WALK**,
walk first, then the read (one Astra, one Opus).

## What is built

1. **`EventSheet.tsx`, the event view.** Everything under the title strip goes in one box, `.evform`. Its last two parts:
   - `.evgap`, the kept space, empty;
   - `.evfoot`: `.evsaid` (the green words, then the refusal, each drawn only when there is one) and today's button row, order unchanged.
   The green words leave their two old places. The presets view is not touched.
2. **`eventsheet.css`.** The foot is held by the style alone (`position:sticky;bottom:0`), no script scrolls the window (since the walk, one does for the box being typed in: §3's hook, `bring`). What is said hangs above the
   buttons and takes no room in the window, as in the Holidays form (`23-days.css` `.hol-room`), so words coming or going move nothing.
   - The kept space is 42 px on a phone and 26 px on a computer while the calendar is up (the drawings' figures, re-measured on the build), or the
     tallest words so far. With the calendar down it is nothing until words have shown, then as tall as they were, as today.
   - What the space takes past the drawn figure while the calendar is up is left out of the window's own height: the window keeps its size, the
     words cover the lowest dates, a swipe brings them out.
   - The foot reaches the window's two edges, so nothing shows beside it. A line stands above it, as drawn.
   - A computer's scroll bar: its room is kept beside the window's contents from the start (`scrollbar-gutter`), the right margin giving way to it.
   - No scroll anchoring (the 3 px shift of 30 Dec 26). A box or date Tab reaches (the arrow keys' date: `ui/sight.ts`, pull request 1112) is brought clear of the title strip and the foot (`scroll-margin` on what slides).
3. **`eventfoot.ts`, new, one hook.** It measures what the style cannot ask, from the window itself, never the screen: the bar's room, the room left
   between the title strip and the buttons, the tallest words. It writes them as style values. It scrolls nothing but the words' own box.
   - **Little room** (a phone on its side): the words may take what is left less a row of the form, and scroll inside themselves past that. The order
     never changes: green words, refusal, buttons (D4747, no exception). Where they do not all fit, the words' own box stands at its end, so the refusal,
     its last line, is in sight just above the buttons.
   - **Hardly any room** (on its side with the keys up: under 74 px between the strip and the buttons): the foot is not held; it stands at the end of
     the form, as today. D4747 asks for both Save above the keys and the box typed in in sight; there is no room for both there, and the box wins
     (the agent's reading, to be told to him).
4. **`keepbelow.ts`** goes back to what it was before pull request 1092: the `across` argument was this window's alone. The bid windows keep theirs.
5. **Two faults the scenario designers read in the code, pressed and seen on the build, 30 Dec 26, before the walk:**
   - **"Not saved" up and the calendar put away ("This day"): Save stood half way up the window over an empty panel** (phone 402 x 700, computer 1536 x 600).
     `Sheet.tsx`, the frame of every Leave War window, holds a window shorter under the warning by a fixed height (D4437) and does not see its contents
     shrink. Mended there, once for every window of the war: while a window is held shorter its parts are watched, and it is as tall as they are, never
     taller than it was held. Its foot and what he dragged stay (a window he had dragged up to the warning goes back there once it no longer covers it, D4437's own way); with no warning up nothing is watched or measured.
   - **A swipe or a wheel begun on the words did nothing** (D4747: they cover the lowest dates "until he swipes up"). The words' own box kept it
     (`overscroll-behavior`); that line goes, so the form slides, and words too tall for their box still scroll first.
6. **Two that GitHub's first full check found, 30 Dec 26:**
   - **On wide letters the title took a second line as two dates were picked and slid the calendar 15 px** (an older fault; D4747 "no date moves", D2030). With the
     calendar up the title keeps the room its longest dates take, so its height never changes as dates are picked; nothing else of it changes.
   - `keep-editing-who-scrolls.test.tsx` lists every row stuck to a window's foot: this one joins it, with its own measured case ("Keep editing" brings the box
     clear of the foot and of the words over it, D3413). That case found the foot missed while the question card stands, being drawn inside the window as its last
     part: `kbscroll.ts` `keptClear` leaves the card out, as `DiscardCard.tsx` already does.

## Red first

- Browser (`e2e/leavewar.spec.ts`, replacing D4742's test of this window), phone 402 x 700 and desktop:
  a. Save, Move… and Delete whole and in sight, and on one pixel, through "Other…", a typed name, "A range", every preset, a refusal;
  b. the words directly above the buttons, seen at their top and foot, the refusal under them; the dates on one pixel as they come and go, three
     published days named among them; swiped to its end the calendar stands clear of the words;
  c. on its side (874 x 340): the words and Save both seen after "A range", every date reachable;
  c2. on its side with little room (874 x 300), three published days named and a refusal: the refusal under the green words, in sight just above the buttons;
  d. the keys up (a stand-in screen 380 tall): Save just above them, Name seen; on its side with the keys up: Name seen;
  e. a computer's scroll bar showing: no control moves sideways as "A range" or the words come;
  f. "Not saved" up: Save at the window's foot after "A range" and after "This day" again;
  g. a swipe (a wheel on a computer) begun on the words slides the form, and picks and saves nothing.
- Unit (`sheet-warning.test.tsx`): a window held shorter, its contents then smaller, is as tall as they are, its foot where it was, moved by him or not.
- Unit: the foot is the window's last part and holds the words, the refusal, then the buttons, the calendar up or down; a letter or a press scrolls
  nothing by script. `eventsheet-keys.test.tsx`'s three cases on Save's place belonged to the script; the browser cases (a) carry them.
- Tests that change what they expect, all by D4747: the words above the calendar (now in the foot); no gap before they first show (now the small
  space while the calendar is up); the refusal inside the button row (now above it).

## Records

`ui-contracts.md` (the two passages), the Leave War page's two lines (D4747, D4742), D4742 to the archive, the leads (7) and (12) closed, (21) left to him
with its picture (D4455 leaves the Leave War's passing notes as they are), `file-map.md`. No new route for `find-your-way.md`: nothing new to set out to do.
The branch also carries chat 660's steadied `doubletap.test.tsx`.
