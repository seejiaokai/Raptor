# Escape and what stands in front: the cause, and one list for both

**As built (chat 530, the night of 23 Dec 26; branch `claude/msq-530-escape`, Opus).** Two fresh designers, one Opus and one Fable, worked blind on this
returned fault (D4336, D4340) and named the same cause and rule. This is the Opus design, chosen because it joins everything at once, questions, the bell, the Tracker and
the Scheduler Board included; from Fable: every thing that opens is opened beside the Calendar in both orders and across a visit to another page
(`src/ui/escmembers-*.test.tsx`, driven from the test kit's own tables), and the layers of the phone's slim Changes bar and the page's question card. Where the build differs from the text below:

- All thirteen steps are built, 12 and 13 too (the old "raised" rules are gone; a half-drawn Tracker line takes its turn in the list).
- The slim Changes bar's layer is 437; the note with a button is 438 and the history bubble 439, under the phone menu's 440, the order they had. A question card over the page starts at 415.
- A thing's place in the order is a `useState` keyed on the opening.
- [LW-BAL-TAB-NEXT] (Tab after a typed figure on Balances) did not happen in a test of the running page: to be settled by one press in a real browser.
- Turned over besides section 5's list: `msq-guard-discard-undo-war` "G1-4 (c)": the Events list's "deleted, Undo" note stands over the window and its Undo can be pressed (D2112, D4258); it used to be pinned as out of reach. To be named to the owner.

**The fix round after the two code reads and the three walks (23 Dec 26, the same branch).** Every cure is in the shared arrangement, none for a pair:

- "Can this be seen now?" has one answer (`inSight`), which a page's own hidden half feeds; a form has one way out that asks (`core.leaveForm`); a window
  that comes to show something else, or is pressed, is the newest; the Tracker's Find strip and an event's details he opened are in the list.
- Typed in means "differs from what stands", for every box. Tab is kept by what draws a shade, read from the shade, and the keys come back.
- Whatever is carried in the hand is in the list. The second half of a double tap on what took the page away presses nothing.
- **What section 5 got wrong: "joining gives it its layer" is true only of what stands on the page.** A browser compares two things at the outermost box
  round each with a layer of its own. A fresh Fable's design (D4340) puts it right: strips that rise, grounds that never do and what opens over them
  drawn on the page, and a checker that reads the stylesheets and fails a thing trapped in such a box. `ui-contracts.md` §One Escape, one list holds it.


Designer's note for chat 530, 22 Dec 26. Trial: branch `claude/msq-530-design-esc` from 43f67e5179, nothing committed;
`D:/raptor-work/530/design/escape-trial.diff`.

## 1. The cause

**Three questions that are one question were answered in three places, and each place had to be told about the others by hand.**
"What does Escape close?", "what is drawn in front?" and "who has the keys?" have one answer: the newest thing he can see. The app
worked each out separately:

- **Escape** by a list that a thing could stay out of. Whatever answered Escape by itself (a question card, the Tracker's question, the
  dates pop-up, the OIL bar, the Input window) was invisible to the list, so an older thing in the list took its press. Each was then
  made good by telling the others to wait for it: `waits`, `questionStands`, `sheetOver`, `escListTop`, `escapeFirst`.
- **The layer** by what KIND a thing was (`late`, `blocks`, `pops`, the class `raised`, a second order `FRONT`/`UP`), and only when it was
  thought needed. A kind nobody flagged stayed behind.
- **"He typed something"** by comparing words with those the box had when the keys came, while some boxes took every Escape and some none.

With N things there are N×N pairs to tell. Every round found the pairs nobody had told, and every fix told one more.

### Why each earlier cure missed

| Cure | What it did | What it could not see |
|---|---|---|
| The first windows' rule (Oct–Nov) | each window asks "am I in front?" | anything that is not a window |
| R3: one Escape list | right order for what is IN it | what stayed outside: rows 8, 9, 10, 11 |
| R4: `layerOf`, `lwPopCloses` | layers for `late`/`blocks`/`pops` | the four Leave War windows with none of those flags: row 6. It also read what was in sight at the wrong moment: row 18 |
| The roll-call test | finds a new listener by its text | whether the reason written beside it is true. Several were not |
| `typedIn` | words now against words then | a figure saved with Enter still differs (row 12); a box that ignores Escape (row 26) |
| The touch shield's list of names | lets named boxes through | the one kind not named: floating windows (row 13) |
| The 419 ceiling | keeps windows under the calendar | the eleventh thing shares a layer with the tenth (point 27) |
| The Scheduler Board's own list of what lies over it | the Board waits for what is up | it asked the page itself, so a Leave War day left open behind another tab still counted: Escape on Done did nothing (row 28) |
| A handler on the opened row itself (Admin, Display) | Escape closes it, the keys in it | the keys on any other button (row 30) |

### The three faults the last reader added are the same cause

- **The Board and a day left on another tab** (row 28): a second, separate answer to "is anything up?". The list already knew the
  day was out of sight; the Board did not ask it. It now does (`escUp`), and has no list of its own.
- **A figure saved with Enter** (row 29, the same as row 12): two guesses at once. The list guessed "typed" from the words, and the box took every
  Escape whether or not anything was unsaved. The box now says it (`data-says-dirty`), and its Escape code is gone.
- **The opened colour row on Admin, Display** (row 30). **Yes, the promise covers it.** He opened it, it is in sight, and Escape closes
  what was opened last (D2112). The rows of Admin → Users and Admin → Squadrons already close so (D2396). That this row is meant too is
  the designer's reading: no ruling names it.

## 2. The design

**The one rule: everything Escape closes is one entry in one list, and joining gives it its turn, its layer and its Tab together. None of
the three can be had alone.**

1. **The list** (`ui/sheetfocus.ts`). An entry is a box, a way to close it and a place in the order. The newest in sight answers. What
   hangs inside a thing goes before it. Behind another tab it is passed over, not forgotten.
2. **Nothing waits for anything**, because nothing is outside. The Tracker's thirteen windows, the bell's list, every question card, the
   calendars, a run of dates picked by the keys and a bar carried in the hand all join, each in the component that draws it.
3. **The layer is the list, drawn** (`ui/layers.ts`). Each thing keeps its own stylesheet layer until something older stands at or above
   it; then it stands one higher. It is worked out from the list alone, never from what is in sight, so leaving a page and coming back
   changes nothing. No ceiling.
4. **A thing inside a window is numbered inside it and lifts that window.** A window's shade, and the strip beside a box, go where it goes.
   The top bar rises with its own menu. The board and Admin's bar never rise: they are the page.
5. **Typed words are a thing too**, as new as the typing. A box that knows whether it is unsaved says so (`data-says-dirty`, and
   `data-dirty` while it is) and the list tells it to put its words back. Any other typed box is offered the press, and the list then looks at WHAT HAPPENED: words changed,
   keys gone, or press marked used. If none, the front thing closes, so a press is never lost.
   **A press answered by the list goes no further into the page.** What only takes note of presses, on the window (the guard against a
   double tap's second half is one), still hears it, marked as answered. Silence it and a quick tap after Escape does nothing.
6. **A sheet that takes the keys can only be made one way**, `useSheet(box, open, close)`: the close is required.
7. **Every question card is one body**, `useQuestion` (also what D4346 asks: "build it once for all such cards").

### What makes a missed case fail by itself

- `ui/layertable.test.ts` reads every stylesheet. A box with a layer of 30 or more that the table does not know fails, by name.
- `testing/escape-checker.ts` runs inside EVERY test of both suites. At each press or click it asks: is everything that stands over the
  page in the list, does the table know everything in the list, and is the newest drawn highest? A new window is caught by the first
  test that opens it, whatever that test is about.
- `ui/escape-rollcall.test.ts` shrinks from 34 files naming the key to 12, and none of the 12 closes a window: they are the list, the
  board under it, Timing, the held-key filter and boxes that put their own words back.

**It has already happened once.** The designer missed the number pad a phone shows on the Leave War's Required row: one thing drawn as two
boxes, of which the list knew only the other. No test about Escape said so. The checker did, in ten tests about typing a figure.

### What is removed

`waits`, `late`, `blocks`, `pops`, `keysIn`, `questionStands`, `sheetOver`, `hold`, `escListTop`, `keysInWinNewerThan`, `winInSight`,
`sheetVersion`, `sheetsAtBellOpen`, `escapeFirst`, `useEscClose`, `lwPopCloses`, `Sheet`'s `raised` and `onEscape`, `AskCard`'s
`onEscape`, `FRONT`/`UP`/`isFrontWin`/`setFrontWin`, the board's list of what may lie over it, the shield's list of names, the Input
window's own 60-line listener, the Tracker's fixed ladder.

### Looked at and not chosen

- **The browser's own top layer** (`<dialog>`, popover): every note, drag copy and bar would have to move into it too, and the app's
  comments say in seventeen places that its layers are on purpose.
- **A guard rail** (refuse to open one window over another): simplest, but it ends "the page behind works" (D641).
- **Adding the missing pairs**: the fourth time.

## 3. Step by step for the builder

The trial is this plan carried out, so each step can be taken from `escape-trial.diff`. Each is green by itself only from step 3 on:
steps 1 to 3 go in together. Failing test first, every time. One test file per command.

1. **The table.** New `ui/layers.ts` and `ui/layertable.test.ts`. *Fails first:* the test, with an empty table.
2. **The list.** `ui/sheetfocus.ts` rewritten from "ONE ESCAPE, ONE THING" down; `useSheet`, `useStands`, `escHeld`, `escUp`; heard at the
   window, before everything but `ui/escape.ts`, and stopped there with `stopPropagation`, never `stopImmediatePropagation` (`doubletap`,
   `doubletap-more`, `doubletap-windows` fail otherwise). *Fails first:* `escabove.test.tsx` as turned over; `pm-layer` (row 18, point 27); `g-ghost`.
3. **The windows' own order goes.** `floatwin.ts` (`frontWin`, `useIsFront`, `raiseWin` read the list), `winorder.ts`, `FloatWindow.tsx`,
   `AvailWindow.tsx`, `ChangesWindow.tsx`. *Fails first:* `escwindows.test.tsx`, its two "closed by the cross" cases with a real window.
4. **The checker.** New `testing/escape-checker.ts`, in `vite.config.ts` and `leavewar/test-setup.ts`. From here on every test looks for
   what steps 5 to 10 have not joined yet. *Fails first:* it does, by the name of each window not joined. A box some tests draw by hand,
   with no window behind it, says so with `data-stand-in`; the roll-call fails if the app ever writes that mark.
5. **Leave War windows.** `Sheet.tsx` (joins for its layer too; the touch shield and the Tab hold ask the list; `raised`, `onEscape` gone),
   `lwescape.ts`, `EventsSheet.tsx`, `GradesSheet.tsx`, `PersonWindow.tsx`, `BalancesPage.tsx`, `Chrome.tsx`, `FlyRows.tsx`, `Matrix.tsx`,
   `ApprovalsPage.tsx`, `select.ts`, `WarSheet.tsx`, `FlyEdit.tsx` (on a phone the pad is the thing). *Fails first:* `probes` LAYER 1 to 3 and o2 `c` (row 6), a1 `layers` 11 and 12
   (rows 6, 26), o2 `e` first and a2 `balance` first (rows 12, 29), a2 `orders` second, `sheet-newer-tap.test.tsx` (row 13).
6. **Questions.** `AskCard.tsx` `useQuestion`; `BidPicker.tsx`, `SelectSheet.tsx`, `DiscardCard.tsx`; the five blocking questions
   (`DocConfirm`, `DocViewer`, `MedClashConfirm`, `OilConfirm`, `UpchitConfirm`) and the template, plans, insights and board dialogs
   (`DayTplModal`, `DutyTplModal`, `WaveTplModal`, `DraftsModal`, `Modals`, `SchedBoard`) on `useSheet`. A card takes every step of Tab itself, as today: a browser that passes buttons over (Safari) would walk out of it
   (`askcard-tab`). *Fails first:* the roll-call's "useSheetFocus is called by nothing else".
7. **The Input window (chat 515's files: tell that chat first).** `InputWindow.tsx`: the 60-line listener deleted, its own card on
   `useQuestion` (row 4), the pop-up shape on `useSheet`. `InputsPage.tsx`: the dates pop-up joins (row 11). *Fails first:* `f-tab`,
   o2 `e` second, o2 `a` T3.
8. **Calendars, small lists, marks of the page.** `armescape.ts` and `UsersPanel.tsx` (each one word: in place), `InputsCal.tsx`, `SansCal.tsx`, `caldrag.ts`, `DateBox.tsx`, `DateCal.tsx`, `LogicPage.tsx`,
   `DisplayPanel.tsx` (row 30), `MedicalView.tsx` and the SANS highlight by the table alone, `OilWaitSheet.tsx` (row 9: it answers only while the keys are on it, asked at the press, never remembered). *Fails
   first:* o2 `d`; a2 `local` (Display row, Logic filter left on another tab), `readings` first two (Medical, SANS highlight).
9. **The bell and the board.** `topbits.tsx`, `topstate.ts`, `escape.ts` (keeps only the held key), `boardescape.ts` (asks the list
   whether anything is up: row 28). *Fails first:* a2 `hidden` first; `bell-escape`, with `escapeFirst` taken out.
10. **The Tracker.** New `tracker/components/useTrkWindow.js`, called first by each component that draws a window: `Modals.jsx` (six),
    `SidePanel.jsx` (four), `Pop.jsx`, `ShowAllPanel.jsx`, `ArrangeTools.jsx`. `Header.jsx` (row 10), `Legend.jsx`, `FlexSettings.jsx` on
    `useStands`. The ladder out of `core.js`. *Fails first:* o2 `a` T1 and T2, o2 `e` third (row 8).
11. **The roll-call** cut to its twelve lines.
12. **The stylesheets (not in the trial).** Delete the ten rules `layertable.test.ts` lists as `TO_GO`, and its list with them:
    `.bidsheet.raised`, `.sheetscrim.raised`, the three `body:has(.bidsheet.raised) .airpop` rules, `trk-askup` (and its class in
    `TrackerPage.tsx`), the four `… > .askcard` numbers. Then `raisedpop-css.test.ts` goes and `msq-trk-ask-keys.test.tsx` asks for the
    layer. Look at each in a real browser: the list writes the number on the box itself, and only a rule marked `!important` beats it.
13. **A line half drawn on the Tracker's chart (not in the trial).** `core.js` still finishes it on Escape by itself, after the list. Make it
    an entry (`inPlace`), once starting a line tells the page to draw again.

## 4. Every thing in the app that opens

*Joins* names the hook. *Layer* is its own number in the stylesheets; the list raises it from there. *In place* means it is part of the
page: it takes its turn and has no layer. **What guards a newcomer is the same for every row:** the stylesheet test, the checker in every
test, and the roll-call.

| Thing | Joins by | Layer |
|---|---|---|
| **Movable windows** | | |
| Calendar, Every weekday, holiday form, OIL list, opened day (Inputs, SANS, war), calendar settings, Input window on the Inputs page | `FloatWin` → `escCloses` | 411 |
| ALL AVAIL, Changes | `useEscWindow` with a name | 411 |
| Changes as the phone's slim bar | the same | 412, never rises (it must stay above every window) |
| Timing | stays outside on purpose: its own Escape, the keys in it | 405 |
| **Leave War** | | |
| Every window that blocks (bid, Events, New period, Open for bidding, Settings, OIL tracker and so on) | `Sheet` | 80, its veil with it |
| Selected days, Required, a person's window, Grades | `Sheet`, not blocking | 80 |
| Events list's "deleted, Undo" note | `lwEscCloses` | 420 |
| Legend, days breaking a rule, grade list | `lwEscCloses` | 70, the shade with it |
| An event's box, a figure's working, a name's qualifications | `lwEscCloses` | 61 |
| A figure typed on Required: the box and its strip; on a phone the number pad | `lwEscCloses` | 62; 72 |
| Settings' colours, the window's ⋯ menu, exact dates, a new grade's row | `lwEscCloses` | inside their window |
| Move, Approvals' "Pick dates" | `lwEscCloses` | in place |
| **Questions** | | |
| Every small card at a control, "Discard what you typed?" among them | `AskCard` → `useQuestion` | 30, or 415 over the page |
| The Input window's "Close it and lose them?" | `useQuestion` | inside its window |
| OIL question, upchit, medical clash, "No document", document viewer | `useSheet` | 460, 470, 472 |
| "Not added: OIL not answered" bar | `useStands`; answers only while the keys are on it (D830) | in place |
| **Schedule** | | |
| Input pop-up; duty, day and wave templates; plans; insights; cancel reason; Sort all | `useSheet` | 460, 470, 471 |
| Traffic, day details, jump to a week | `useEscWindow` | 460, 470 |
| + Block, Templates, plans list, + Wave, stores, duty role | `menuEscape` | 480 |
| The board's ⋯, Edit Schedule's ⋯, SANS highlight | `escCloses` | 30, 30, 420 |
| An armed seat | `armEscape` | in place |
| The Scheduler Board | the ground: closes only when nothing is up | 400, never rises |
| **Inputs, Medical** | | |
| Dates pop-up, "?" beside Type, Medical's date | `useStands`, `escCloses` | 60, 70, 62 |
| People picker in a day | `useStands` | 450 |
| A note being written | `useStands` | in place |
| A run of dates picked by the keys | `useStands`, under every window | in place |
| A bar, a note or a puck being carried | `escHeld` | in the hand |
| **Everywhere** | | |
| Bell's list | `useStands` | 500 |
| ☰ menu, its squadron list; the top bar's squadron list | `escCloses` | 440; 490, the bar rising with it |
| Calendar over a date box, its month and year lists | `useStands` | 600 |
| **Admin, Logic** | | |
| An opened row (Users, Squadrons, Display), give-access form | `useEscRow`, `useStands`, `escCloses` | in place |
| Users' filter, Logic's filter menu | `escCloses`, `useStands` | 50, 30 |
| **Tracker** | | |
| Its question | `useTrkWindow` | 101; 700 when asked over another page |
| Details, poke-ball editor, reorder, export, syllabus | `useTrkWindow` | 60 to 91 |
| Marking pop-up, all events, lull and copy calendars, fail and down logs, folded tools | `useTrkWindow` | 60, 81, 70, 45 |
| Its Legend, flex settings, bar menus, a row of "all events" | `useStands` | 70, 70, 50, in place |

**Boxes that put their own words back** and close nothing: the schedule's text boxes (`textedit.ts`), a day's title, the phone's Balances
search, the Tracker's search, the credit form. The list offers them the press first when he has typed in them.

## 5. Tests turned over

No test was loosened: each asks the same thing of the new way. One, `batch2`, now expects the opposite of what it did; its ruling is
named, and D4303 asks that the closing report say it in plain words.

| Test | Expected before | Expects now | Allowed by |
|---|---|---|---|
| `escabove`: five "a question outside the list" cases, and "a window that waits" | the list knows a question it does not hold | gone: a question is in the list, and the order cases cover it | D4258, D2112 |
| `escabove`: words typed inside a sheet | the sheet closes at once | the box puts its words back first, as it already did in a floating window | D1011, D4258 |
| `escabove`: the layer numbers, and a ceiling of 419 | two windows may share a layer | no two share one, the newest is highest | D2112 |
| `inputskeys` S01, S08; `sanscal`; `escwindows` (two) | a window's NAME alone counts as a window in front | a real box stands there | D2112 (a window nobody can see must not hold the press: `g-ghost`) |
| `warask` (four), `window` (two) | the class `raised` | drawn over the window it opened over, its veil with it | D2112 |
| `docviewer-sheet`: "any pop-up" | a loose box named `.airpop` lets a tap through | the box stands in the list, as every real one does | D2112, D1281 |
| `bell-escape`: "first the list, then the board" | no other listener on the window hears the press | it hears it marked as answered; what closes, and in what order, is unchanged | D4258 (what a person sees is the same) |
| `batch2`: "with an input's window up as well" | **the opposite order:** the dates pop-up goes first, though the window opened after it | the window asks first, the pop-up goes after it | D2112 (17 Nov 26; the old order was a reader's choice of 10 Oct 26, and it is row 11) |
| `datecal`: "an Escape from a box outside the calendar" | the month and year lists leave the press to ANY box elsewhere | to a box typed in, as before; in one not typed in, the lists close | D4258, D2112 |
| `leftovers` (one), `trk-batch-ui` (one) | the Tracker's own key function, called by hand, closes a window | a real Escape press closes it | D2112 |
| `msq-guard-discard-lw-grid` (one) | a loose box with the card's class keeps a carried block | the box stands in the list, as every real card does | D2112 |
| `balances`, `movewire`, `nightwalk`, `askcard-tab`, `stores-edit`, `msq-guard-discard-names` | a window's box drawn by hand | the same, marked `data-stand-in`; what they ask is unchanged | none needed |
| `escape-rollcall` | 34 files name the key | 12 | none needed: a count |
| `msq-guard-rollcall`: the count of windows per file; "follows the order of windows that are up" | the old hooks' names; a bare name is a window | the new hooks' names, each moved mark given its home; a real box stands there | none needed: a count; D2112 |
| `raisedpop-css`, `msq-trk-ask-keys` | **still pass, not touched**; they go at step 12 | | D2112 |

## 6. For the owner

**Nothing new is drawn, and no decision is needed before building.** One reading should be told to the owner, and a few things will look
different:

- **The reading.** Escape closes the opened colour row on Admin → Display wherever the keys are, as the rows of Users and Squadrons already
  do. No ruling names this row (D2112 read to cover it).
- On the Leave War, Selected days, Required, a person's window and Grades open **in front of** the Calendar. Today they open behind it.
- With "Ranger's event deleted · Undo" showing over the Events list, Escape takes the note first, then the list. Today that holds only while
  the keys are on the note.
- On the Inputs list, with the dates pop-up open and an input's window opened over it by the keyboard, Escape is the window's first (it asks
  about unsaved words), then the pop-up's. Today the pop-up goes first though it is the older.
- On a phone, a tap on a window that was open BEFORE a blocking one closes the blocking one, as a mouse click already does.
- **From the fix round of 23 Dec 26.** The Scheduler Board's ⋯ (a window 820 wide or less) opens in front of Changes or ALL AVAIL; it opened behind
  them. Tab on its last pick closes it and puts the keys back on ⋯, as in the board's other menus. A movable window dragged up stops under "Not
  saved", and on a phone's slim bar it stops above it. Logic's Filter opens in front of a window that was up already, and so does Admin → Users'
  Filter, with the search row it hangs from and the top bar over that, while it is open.
- While "Discard what you typed?" or the squadron list hangs from the top bar, the bar stands above any movable window it touches. Today
  the card can be half hidden under one.

Two things stay as they are, on purpose: Escape with a run of dates picked by the keys closes the window first, then lets the run go (the
calendar's plan §3.6, held by a test); and the phone's slim Changes bar stays above every window, so the window under it may be the newer.

## 7. Risks, and what was not checked

**What was run** (one file at a time, the logs in `D:/raptor-work/530/design/logs/`)

- The app's own tests, on the finished trial: 94 files, 2,818 passed, none failed. They are the ones the order named, and
  suites beside the files changed.
- 47 more files that press Escape (1,503 passed, none failed) ran while the trial was still being mended, before its last small changes
  to `sheetfocus.ts`. Run them again on the build.
- The readers' tests: every one of this kind passes (rows 4, 6, 8 to 13, 18, 26, 28 to 30, and Astra 1's point 27). 13 still fail: 10 belong to other findings (typed
  words in Grant OIL, the refused week's name, Refuse's halves, Dentist on Sunday, the award on a locked day, the second cross). 3 never
  reach their question, as that reader wrote: a menu there shuts by itself when the keys leave it, or goes with its page.
- Three of the last reader's tests were adapted: `pairs` and `tabs` join by this design's names (`tabs` also asks its one rule for Tab),
  and `touch` reads the layer from the table. Every other copy ran exactly as the readers wrote it.
- `npx tsc -b`: no error in the app or its tests. The six left are in copies of the readers' tests.

**Not checked**

- **No browser was opened.** Every layer here is read from numbers. A parent with its own drawing layer (a transform, an opacity) could
  still put a box behind another, and only a real screen shows that. The walk must open each pair in section 4 both ways round, at desktop
  and at phone size, and picture it.
- **The full suite, the gates, the linter and React Doctor were not run.** The checker looks at every one of the app's 1,400 or so test files, so
  a file not run here may name a window missed: read its line as a find, not as a nuisance.
- **The stylesheet clean-up (step 12) and the half-drawn line (step 13)** are designed, not tried.
- **Speed.** The order is worked out each time something opens, closes or comes forward, never while typing. It was not measured on the
  year grid.

**Risks for the builder**

- **A box that stops the key and does nothing with it** keeps a press to itself: the list learns what happened only from a press that reaches
  the page. No box does so today. The roll-call's twelve lines are where one would show.
- **`open` means open.** `useStands` and `useSheet` treat only false, null and undefined as shut. A new note's name is an empty word, and the
  trial's first shape took that for shut: Escape closed the whole day (`batch2` caught it).
- **A thing's place is taken as it is first drawn**, with React's `useMemo`. React promises only to keep that for speed. A `useState` keyed on
  the opening is safer, and is worth the two lines.
- **`InputWindow.tsx` and `InputsPage.tsx` are chat 515's.** The trial deletes 60 lines of the first.
- **A question card now takes Tab back** when the keys are outside it (before, only while they were in it), as the blocking questions always
  did. A press outside closes the card anyway, so it is hard to meet.
- **`ui/msq-guard-rollcall.test.ts`** counts windows by the hooks they call. The trial teaches it `useSheet`, `useStands` and `useQuestion`; miss
  that and it goes blind without a word.
- **Documents to correct in the same change:** the design guide §2, `ui-contracts.md`, `file-map.md`, and the comments that still say
  "waits" or "raised".
