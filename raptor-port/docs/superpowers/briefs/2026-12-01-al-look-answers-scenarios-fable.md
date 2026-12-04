SCENARIOS-Fable

Walk scenarios for the four small changes built on [AL-LOOK] on 1 Dec 26 (D3063, D3060, D3065, D3066 with D3064).
Designed blind, from the rulings, the plan's roll-call (§2), ui-contracts §Amendment marks on screen, the bug-check
order (§7.0, §7.0a, §7.11, §2b) and the code. 27 scenarios. The 8 I think most likely to find a fault are marked
**[TOP 8]**: F1, F2, F3, F9, F10, F14, F16, F23 (most likely first: F2, F23, F14, F16, F10, F3, F9, F1).

How to read them
- Sizes: phone 402×874, desktop 1536×864 (his PC at 125%). Where a scenario says "both engines", run it in Chromium
  and in WebKit (lessons 6, 21: his iPhone draws and reads with WebKit).
- Every starting state is made through the app's own controls on a fresh demo week (publish the day, make the change,
  press Publish AL) — never by writing the saved data (lesson 25; §7.0). Nothing here is a fault if it lives only in
  data already stored (D56).
- The signed-in person is a scheduler, who is always an admin (D785), except where a member or guest is named as a
  reader of View-only Sched.
- "What a screen reader hears" is checked two ways, and a scenario says which: (a) the page's accessibility tree read
  out by the browser (the name and the order of what it exposes), in both engines; (b) the plain order of the text in
  the row. Neither is a real VoiceOver pass on his iPhone — say so in the evidence sheet; that last step is his look.
- A picture after every step that decides something, cropped to the place, at 2x.

The standing day used by most scenarios ("the busy Wednesday"): publish Wednesday as the Original. Then, as AL1: swap
one pilot on a flying line's front seat, take a man off a back seat (leave it empty), take the holder off a duty desk,
take one man off a sim that keeps two others, take one man off a Ground row that keeps others, put ALL AVAIL on a
Common Programme row. Publish AL1. As AL2: change a second pilot, empty a second cockpit seat. Publish AL2. Then, not
published (waiting as AL3): change a third pilot, empty a third seat, empty one more desk. So the day shows older
(AL1), newest (AL2) and waiting (AL3) marks at once, of every kind.

---

## A. What a screen reader is told (D3066, D3064)

### F1 — One busy day read from top to bottom, Edit Schedule **[TOP 8]**
- Page / device: Edit Schedule, desktop and phone, both engines.
- Start: the busy Wednesday.
- Steps: read the Wednesday's accessibility tree from the day head to its foot (method a). Write down, in order, every
  line that mentions a seat, a puck or an empty place. Then compare with the screen, mark by mark.
- Expected: each marked puck is heard as its name, then ", changed in AL1" (older — the number spoken though the
  screen shows only a dot), ", changed in AL2" (newest) or ", changed, waiting to go out as AL3" (waiting). Each
  emptied place is heard ", Empty, changed in AL1 / AL2" or ", Empty, changed, waiting to go out as AL3". No unmarked
  puck says anything extra. No corner number is heard as a bare "2" or "3" before or after the words. The count of
  spoken phrases equals the count of corner numbers and dots on screen — one for one (D3066: "only the drawn mark is
  spoken").
- Why it could fail: the words are a separate hidden piece placed after the puck, not part of the puck itself, so a
  reader may announce them as a lone item (", changed in AL2" with nothing saying whose), or after the next thing in
  the row (a warning chip, an OIL count), or glued to the wrong name; a corner number may still be read where the
  browser ignores the "empty spoken alternative"; a mark may be drawn with no words (a builder path that was missed)
  or words with no mark.

### F2 — The same day reached with the Tab key, not by reading down **[TOP 8]**
- Page / device: Edit Schedule and View-only Sched, desktop, both engines.
- Start: the busy Wednesday.
- Steps: press Tab through the Wednesday's row of a changed pilot, an older-marked pilot and a waiting one, stopping on
  each puck (a puck takes keyboard focus). For each stop, read what the browser gives as the focused thing's name and
  description.
- Expected: a keyboard user landing on a marked puck is told the amendment too — "RANGER, changed in AL2" — since the
  ruling says a screen reader "says after a marked puck's name" which amendment changed it, on every page (D3066). If
  the focused puck announces only "RANGER" and the words can be reached only by reading line by line, record it as a
  finding with the exact announcement in each engine.
- Why it could fail: the hidden words sit beside the puck inside the seat, not inside the puck that takes focus, so
  focus alone may never speak them. Also check the puck's hover title (its callsign and OIL words) is not announced in
  place of, or twice with, the name.

### F3 — Every kind of emptied place, on the pages that can be filled **[TOP 8]**
- Page / device: Edit Schedule (desktop, phone) and the Scheduler Board working copy (desktop), both engines.
- Start: the busy Wednesday.
- Steps: for each emptied place read what is heard and what is seen: the "+ FCP" / "+ RCP" box of an emptied cockpit
  seat (week and board); the "+ add" box of an emptied desk; the small empty place after the two men still on the sim
  (week) and the dashed "+" box on the board; the small place after the people still on the Ground row; an emptied SC
  shift seat (MAIN or SPARE).
- Expected: each says ", Empty, changed in ALn" or ", Empty, changed, waiting to go out as ALn", never the name of the
  man taken off (D3066), once each. The "+ add" strip itself is not read (it stays hidden), its words coming straight
  after it. Write down exactly what precedes the words: "+ FCP, Empty, changed in AL1" is expected on the week's box.
  For the row that keeps other people, note what is heard in a row — e.g. "HAVOC SCRIBE , Empty, changed in AL1" — and
  whether a listener could take it to mean Scribe is empty; put that wording to the host as a note, not a fault
  (lesson 33: words read for who they speak to).
- Why it could fail: five different builders draw these places; the desk's words sit outside its hidden box and could
  be lost or doubled when the row repaints; a place at the end of a list is drawn from the book of marks, not from the
  row, so its words depend on a second path; an emptied sim seat on the board uses a different box from the week.

### F4 — The pages that cannot be filled: View-only Sched's two faces and the board in a look back
- Page / device: View-only Sched working draft and issued face (phone and desktop); the Scheduler Board looking back
  (desktop); both engines for the phone.
- Start: the busy Wednesday.
- Steps: on View-only Sched pick the working draft, read the day (method a); pick the issued face (AL2), read it
  again. On the board open the look back at AL2.
- Expected: working draft — all three forms, as Edit Schedule (D2982, D3066). Issued face — no "waiting" words
  anywhere (the issued face is the document as it went out); AL2's changes "changed in AL2", AL1's "changed in AL1".
  The small empty places (desk, sim, cockpit) are heard ", Empty, changed in …" — they were hidden from a screen reader
  before and no longer are. On the board's read-only cockpit box the known wording is "— FCP empty —, Empty, changed
  in AL1" (named in the brief; record it, not a fault). An emptied sim seat on the read-only board: the small place
  with its words.
- Why it could fail: the small empty place was un-hidden in this change — a path may still hide it, or an empty place
  with no mark may now be exposed as an empty, silent item; the issued face is drawn inside a swap of the day's record
  and could leak a waiting phrase.

### F5 — A look back at an older version says what that version showed
- Page / device: Edit Schedule's eye in the plans menu (desktop and phone) and the board's preview strip (desktop).
- Start: the busy Wednesday (AL2 current, AL3 waiting).
- Steps: look at AL1. Read the day. Then look at the Original. Then close the look and read the live day again.
- Expected: looking at AL1 — AL1's changed pucks say "changed in AL1" (they are the newest on that face, D2970) and
  wear the number, not the dot; nothing says AL2, nothing says "waiting"; a seat AL2 later emptied is heard as the man
  who sat there in AL1, with no "Empty". Looking at the Original — no words at all. After closing — the live words are
  back exactly as F1, none left over from the look.
- Why it could fail: the words are built from the mark's text while the day's record is swapped; the board's strip is
  built outside that swap (the plan's trap, row 9), and anything remembered per paint could carry the live day's words
  into the look or the look's words back out.

### F6 — Where no mark is drawn, no words are spoken
- Page / device: Edit Schedule, View-only Sched, the board; desktop.
- Start: the busy Wednesday, plus a draft Thursday with an "OG" tag on a changed puck (signed, then changed), a parked
  plan on Wednesday, and next week reachable.
- Steps: check each for hidden words (search the page's accessibility tree for "changed"): (1) the draft Thursday; (2)
  the look at the parked plan; (3) next week's peek day beside the week; (4) the board with its OIL view switched on,
  then off again; (5) a hidden medical row under Unavailable; (6) a week with no amendment at all; (7) the crew
  list / people panel, the Legend, the Logic and Help pages; (8) the pending list and the Changes window.
- Expected: none in 1–3, 5–7 (plan rows 10, 20, 21, 22, 41; D3019 for the OIL view). In 4 none while the OIL view is
  on and all back when it is switched off. In 8 the lists keep their own words and gain none.
- Why it could fail: the OIL view replaces the seat drawers — one of them may still add the words; the peek copies a
  day's drawing; a plan carries an empty book of marks but the seat's attribute is read as text.

### F7 — The corner number is not read twice, in both engines
- Page / device: View-only Sched on the phone (his question 10's case) and Edit Schedule desktop; Chromium and WebKit.
- Start: the busy Wednesday, plus ALL AVAIL put on a Common Programme row by the waiting amendment and one by AL2.
- Steps: read the ALL AVAIL puck's line and a pilot's line in each engine's accessibility tree. Then look at the same
  pucks on screen at 2x.
- Expected: heard "ALL AVAIL 41, changed in AL2" — the count once, the amendment once, no bare "2" (D3064's case: it
  used to read "ALL AVAIL 41 10"). On screen the number is still drawn in the corner in both engines — solid for the
  newest, hollow dotted for waiting — the same size and place as before today's change. If one engine still reads the
  number as well as the words, record which (the notes say an old browser "reads both, never neither"; a current
  WebKit reading both is worth telling him, since his iPhone is the case he asked about).
- Why it could fail: the new form of the number's style is not understood by every engine; where it is dropped the old
  line must still draw the number — if both lines were dropped the corner would be blank; an engine may treat the empty
  alternative as "hide the mark".

### F8 — The corner mark beside the other corner marks
- Page / device: Edit Schedule and the board, desktop and phone, both engines.
- Start: the busy Wednesday; make one changed puck also carry (a) an OIL count chip, (b) a warning chip, (c) be the
  ALL AVAIL puck with its count; and one emptied seat on a row in the board.
- Steps: picture each at 2x; read each line.
- Expected: with an OIL count the amendment number sits in the other corner as before (plan row 16), still drawn in
  both engines; the spoken order is name, then the chips' own words as before, then the amendment words last, once.
  Nothing overlaps more than the 1px already accepted (D3062).
- Why it could fail: the rule that moves the number for an OIL count is a separate rule from the one changed today;
  the hidden words now sit after the chip inside the seat and may be read between the name and the chip's words.

### F9 — Words follow the mark through a change, Undo, Redo and a refill **[TOP 8]**
- Page / device: Edit Schedule desktop and phone; the board desktop.
- Start: Wednesday published, AL1 out with one emptied back seat and one emptied desk.
- Steps: (1) drag a man into the seat AL1 emptied — read it. (2) Undo — read. (3) Redo — read. (4) Publish AL2 — read.
  (5) Take him off again — read. (6) Put the first man back exactly as the Original had it — read. (7) Do the same on
  the emptied desk by typing/picking in its "+ add" box. (8) On the board drag a marked puck to another seat and back.
- Expected: (1) "name, changed, waiting to go out as AL2" — the "Empty, changed in AL1" gone (his own example on
  question 12: the refill's mark replaces AL1's). (2) back to "Empty, changed in AL1". (3) as 1. (4) "changed in
  AL2". (5) "Empty, changed, waiting to go out as AL3". (6) whatever mark the screen draws, the words matching it
  exactly — never words left with no mark or a mark with no words. (8) after each drop the seat left and the seat
  entered each say what they show; while the puck is lifted nothing of the words is drawn on the lifted copy or left
  floating on the row.
- Why it could fail: parts of a row are kept from repainting while a caret or a drag is in them; the words are a
  second piece of the seat that a partial repaint could leave stale; a seat changed in an older amendment and again
  while waiting carries two marks' worth of text and must speak only the drawn one.

### F10 — Nothing else picks up the hidden words **[TOP 8]**
- Page / device: Edit Schedule and View-only Sched, desktop; phone for the long-press.
- Start: the busy Wednesday.
- Steps: (1) select the whole Wednesday with the mouse and copy; paste into a text box (the app's own remarks box and
  a plain editor). (2) Use the browser's find (Ctrl+F) for "changed" and for "AL2". (3) Export as PDF and print
  preview; export the CSV. (4) Use the app's person search / highlight for a marked man, and tap his puck to highlight
  him everywhere. (5) Hover a marked puck (its title), and with History on, its hover bubble. (6) Open the crew list
  and the day's Changes window and pending list. (7) On the phone long-press a marked puck and an emptied place. (8)
  Double-click a changed name next to a marked puck to type over it.
- Expected: the PDF, the CSV, titles, the bubble, the crew list and the Changes window carry no ", changed in ALn"
  text (plan row 40: the print has never carried marks). Find-in-page must not scroll the week to an invisible match
  and leave the user looking at nothing — if it does, record it with the picture (his call whether it matters). A copy
  of the day: note whether the hidden words come with it; tell the host either way. Search and highlight find the man
  as before. A typed-over name gains none of the hidden text.
- Why it could fail: hidden text is still text — anything that reads a seat's or a row's text rather than its data
  picks it up; the lifted copy of a puck and the phone's selection handles can show a 1px piece of it.

### F11 — The layout does not move by a pixel
- Page / device: Edit Schedule, View-only Sched (both faces), the board; phone and desktop; also desktop at a narrow
  width just above the phone split.
- Start: the busy Wednesday; a copy of the same week with no amendment for comparison is not possible by controls, so
  compare before and after one change instead.
- Steps: measure a row's height and each puck's left edge; make a waiting change on that row (swap a pilot); measure
  again. Repeat for an emptied seat, an emptied desk, the sim row, a Ground row with several people that wraps onto
  two lines on the phone. Scroll the week and the board fully right and to the foot (lesson 24) and check no new
  sideways or downward scroll appeared.
- Expected: a mark adds no height and no width beyond what was approved (the small empty place only; the first
  amendment's "Changed in" line, D3062). No row wraps differently because of the hidden words; no 1px scrollbar or
  extra scroll room at the right edge or the foot; a pinned column lets nothing through (lesson 15).
- Why it could fail: the hidden piece is taken out of the row's flow, but in a row that is not its positioning parent
  it sits wherever the row ends and can add scroll room at an edge; on an empty seat's box, a desk row or the board's
  slot it is a new child that spacing rules may count.

### F12 — AL7 and later: same pink, different words; two-digit numbers
- Page / device: Edit Schedule desktop and View-only Sched phone.
- Start: one day taken to AL10 with one small change per amendment (a different seat each time), an AL11 change
  waiting. (Long to set up through the controls — a scripted walker step; if the host sets it aside it must name the
  test that carries it and say the test drives no control.)
- Steps: read the day; picture the corner numbers.
- Expected: "changed in AL7", "AL8", "AL9" (older, all pink dots), "changed in AL10" (newest, "10" in the corner),
  "changed, waiting to go out as AL11" ("11" hollow). The two-digit number fits its corner within the accepted 1px
  (D3062) in both engines and is not clipped.
- Why it could fail: his ruling's own example is AL10; the walked days usually stop at AL2 or AL3 (lesson 1: a reading
  checked in one state only).

### F13 — A member and a guest reading View-only Sched
- Page / device: View-only Sched, phone, WebKit.
- Start: the busy Wednesday; sign in as a member, then as a guest.
- Steps: read the Wednesday.
- Expected: they see the issued face only: the published words ("changed in AL1", "changed in AL2", "Empty, changed
  in …"), never a "waiting" phrase and never the name of a man taken off.
- Why it could fail: the face a non-scheduler gets is chosen by a different road from the scheduler's picker.

---

## B. The late request's colour (D3063, D3060, D3013, D2981)

### F14 — A request waiting to go out, on both week pages **[TOP 8]**
- Page / device: Edit Schedule and View-only Sched's working draft; desktop and phone; both engines on the phone.
- Start: Wednesday published (Original). Through the Inputs page file overseas leave for a pilot on that Wednesday.
- Steps: open Edit Schedule: find his row under Unavailable. Picture "OL" at 2x. Open View-only Sched, working draft:
  same. Then on desktop move the mouse over the word on Edit Schedule and picture it; Tab to it and picture the focus
  ring. Open the issued face.
- Expected: on both pages "OL" is lemon with a dotted lemon line under it — the same look on both (D3063). On hover
  it still reads as waiting: the line stays dotted, not a second solid line under it that would read as "already
  out". The issued face does not show the request as changed (it has not gone out). The day head's count and the
  "Changed in" line show "AL1 waiting".
- Why it could fail: on Edit Schedule the name is a button with its own colour and its own hover underline (a solid
  line lower down); View-only Sched's is plain words coloured by a different rule; a phone has its own name styles.

### F15 — The same request on a Ground Programme row, and cancelled
- Page / device: Edit Schedule and View-only Sched working draft, desktop and phone.
- Start: Wednesday published. File late (a) a ground-duty input that shows on the Ground Programme, (b) a leave
  request, then mark the leave CX (cancelled) from the row, (c) a medical one that is shown only as "Unavailable".
- Steps: picture each name on both pages.
- Expected: (a) lemon with the dotted line on both pages, as F14 (the same mark as on Unavailable, D1784, D3063). (b)
  the cancelled one keeps its cancelled look (struck through) and is still readable — say what colour it shows and
  put the picture to the host if the strike and the dotted line together are hard to read. (c) no mark (ui-contracts:
  a hidden medical row carries none).
- Why it could fail: the button rule names the name by its classes; a cancelled name carries an extra class and its
  own colour; the Ground Programme draws the name through the same builder but in a different row style.

### F16 — Waiting, then out, then older, on the week and the board together **[TOP 8]**
- Page / device: Edit Schedule, View-only Sched (issued face), the Scheduler Board; desktop; the week also on phone.
- Start: as F14 (leave waiting as AL1), with one seat change also waiting.
- Steps: picture the request on all three at each stage: (1) waiting; (2) Publish AL1; (3) make another change and
  Publish AL2. On the board, at stage 3 also hover the pill and Tab to it.
- Expected: (1) week: lemon words, dotted line; board: the pill keeps its own colours, dotted line under "OL"
  (D2981). (2) week: lemon words, solid line; board: own colours, solid line (D3013). (3) week: lemon words, no
  line; board: the pill's words now lemon, no line, the pill keeping its own ground and edge (D3060) — the board and
  the week alike. Hover at stage 3 keeps the lemon words.
- Why it could fail: the board's pill has its own colour per kind of request, set by rules of the same weight; hover
  brightens the pill and removes underlines; the "older" state is read from the version on screen.

### F17 — The older pill for every kind of request, and colours that nearly match
- Page / device: Scheduler Board, desktop; read-only board (a look back) too.
- Start: Wednesday published; file late one of each kind the board draws a pill for (leave, duty, a medical/dental
  kind that is shown, a ground-programme kind, SANS if it can be filed late). Publish AL1, then AL2 with any change.
- Steps: picture each pill at 2x on the working board.
- Expected: every pill's words are lemon (AL1's colour), ground and edge its own (D3060). Then repeat the idea once
  with the leave filed so that it goes out in AL4: AL4's lilac is almost the leave pill's own lilac — say plainly in
  the sheet that an older AL4 leave pill looks nearly unchanged (and the same for a duty pill against AL6's azure, a
  ground pill against AL2's orange). That is what the ruling gives, not a fault; it is a thing to show him.
- Why it could fail: each kind's own colour rule could out-weigh the new one for one kind only; the cancelled and
  the read-only pill are different elements (a button and plain words).

### F18 — A look back at the amendment that carried the request
- Page / device: the board's look back and Edit Schedule's eye; desktop.
- Start: as F16 stage 3 (leave out in AL1, AL2 current).
- Steps: look at AL1; look at the Original; close.
- Expected: looking at AL1 the request is that face's newest change: on the board own colours with the solid line,
  on the week lemon with the solid line — not the "older" colour-only look (D2970, D3013). The Original: the request
  is not marked (and, if it was filed after, not shown as it was not on the day then). After closing: older again.
- Why it could fail: D3060's rule keys on "older", worked out per version on screen; the request's amendment is read
  from the day's issued records, remembered per paint, and the read-only pill is plain words that the general word
  rule must still leave alone.

### F19 — A shared request, and a request changed again after it went out
- Page / device: Edit Schedule, View-only Sched working draft, the board; desktop.
- Start: Wednesday published. File late one input that holds three people (a shared overseas duty). Publish AL1.
  Publish AL2 with another change.
- Steps: (1) picture all three men's rows on the week and the board. (2) Open the input from one man's row and change
  its times; picture again on all three pages. (3) Undo.
- Expected: (1) all three rows alike: older — lemon words, no line, on week and board (D3013, D3060). (2) the changed
  request shows the waiting mark first (ui-contracts: "the waiting mark first, while a later change of it waits"):
  week — the colour of the amendment it will go out as (AL3, mint), dotted line; board — own colours,
  dotted line. Note what the other two men's rows show and whether the three still agree; a man split out of a shared
  input losing his mark once out is a named limit, record it only. (3) back to stage 1.
- Why it could fail: the shared input's rows each carry the man beside the input's id; the waiting set and the
  issued record are looked up by the input's id alone.

### F20 — The board's OIL view, a rejected request, and a deleted one
- Page / device: Scheduler Board and Edit Schedule, desktop.
- Start: as F16 stage 2 (leave out in AL1, newest).
- Steps: (1) switch the board's OIL view on, picture the pill, switch it off. (2) Reject / send back the request from
  its row; picture the row, the pending list and the "Changed in" line. (3) Undo; then delete the input from its
  window; picture again.
- Expected: (1) no mark on the pill in the OIL view; the solid line back when it is off (plan row 15, D3019). (2)–(3)
  the row leaves or shows as waiting as the app already did; no coloured words are left on a row that is gone, and no
  other man's request picks up the colour. A deleted row leaves no mark (D3012).
- Why it could fail: the same pill is drawn by a different drawer in the OIL view; the colour now rides on a remembered
  list of which amendment carried which request.

### F21 — The late request and the screen reader
- Page / device: Edit Schedule and the board, desktop.
- Start: as F14 (waiting) and F16 stage 3 (older).
- Steps: read the request's row in the accessibility tree.
- Expected: by the ruling the spoken words are for a marked puck and an emptied place (D3066); a request's name is
  neither, so no words are expected. Record what is heard ("OL, button, Edit this input…") and tell the host plainly
  that a late request's amendment is shown by colour and line only and is not spoken — a gap to put to him, not a
  fault of this build.
- Why it matters: the walk should not report "every mark is spoken" when one kind is not.

---

## C. The emptied time inside the missing-time outline (D3065, D2853, D2861)

### F22 — Empty a time on a published day: grey, then red, the line 1.5px
- Page / device: Edit Schedule, desktop and phone, both engines.
- Start: Wednesday published. On a row with people on it, clear (a) a duty desk's end time, (b) a flying line's TO
  time, (c) a Common Programme row's end time (three different kinds of time box).
- Steps: picture each box at 3x straight after clearing; measure the box's width and height and the row's height
  before and after. Press Publish AL (it is refused); picture again. Type the time back; picture.
- Expected: each empty box keeps its grey missing-time outline with the dotted line in the waiting amendment's colour
  inside it, 1.5px thick, under where the dash is (D3065); after the refused press the outline is red and the dotted
  line is still there, same thickness (D2853, D2861). The box and the row are the same size as before the time was
  cleared (lessons 42, 43 in the design list: the mark moved in, the box never grown). Typing the time back gives the
  ordinary waiting mark (1px line under the time) or no mark if it equals the published time; no outline.
- Why it could fail: the flying line's box is laid out differently from the others; the phone gives some of these
  boxes extra padding; a dotted line 1.5px thick rounds differently per engine and at 125% or a phone's 3x screen
  (lesson 31) and may draw as 1px or 2px, or be clipped by the inset outline.

### F23 — An emptied time that has already gone out, then falls under the rule **[TOP 8]**
- Page / device: Edit Schedule and View-only Sched, desktop and phone.
- Start: Wednesday published with a Ground row that has times but nobody on it. Clear its end time and Publish AL1
  (allowed: the rule does not name a row with nobody on it). Then add a man to that row (waiting as AL2). Then
  Publish AL2 is pressed (refused: the time is missing). Separately, a second day where the same emptied time is
  older (AL1 out, then AL2 out with other changes) before the man is added.
- Steps: picture the empty time box at each stage on Edit Schedule and on View-only Sched's working draft and issued
  face.
- Expected: before the man is added: the short solid line where the time was (newest), then the small dot once
  older (D2975, D3018). After he is added: the outline appears round the box (grey, then red after the refused
  press), and the amendment's mark for the emptied time is still drawn inside it — the solid line or the dot — not
  lost because the outline arrived. View-only Sched never draws the outline (D2853) and keeps the short line or dot.
- Why it could fail: today's rule for the line inside the outline is written for a waiting change only; the rules
  that draw the solid line and the older dot each leave the outlined box out by name — so an outlined box whose
  emptying is already published may show no amendment mark at all.

### F24 — The same on the Scheduler Board, and on View-only Sched's working draft
- Page / device: Scheduler Board desktop; View-only Sched working draft phone and desktop.
- Start: as F22 after clearing (waiting), before and after the refused press.
- Steps: picture the board's time box; click into it and out again; picture View-only Sched's working draft.
- Expected: board — the missing-time outline outermost and unchanged, the short dotted mark inside the box where the
  time was, gone while the box is being typed in and back when left empty (ui-contracts). View-only Sched — no
  outline at all (D2853), the short dotted line alone, 1.5px, in the amendment's colour.
- Why it could fail: the board's box is a typed field marked by a different rule; the week's rule is tied to Edit
  Schedule's page only, so View-only Sched rests on the general short-line rule.

### F25 — Does the emptied time speak?
- Page / device: Edit Schedule desktop.
- Start: as F22.
- Steps: read the row's accessibility tree.
- Expected: no "Empty, changed …" words on a time box (the ruling covers pucks and emptied places of people); the
  box is announced as it was before today. Record what is heard; nothing new should appear here.
- Why it could fail: only to confirm the words did not spread to typed boxes.

---

## D. The plain-user round (§7.0a) and the wider look

### F26 — An everyday amendment from start to finish, every door pressed
- Page / device: Edit Schedule and the board on desktop; Edit Schedule and View-only Sched on the phone.
- Start: Wednesday published.
- Steps: as a scheduler would: open the day, swap a pilot by drag, take a man off a desk, clear and retype a time,
  open a late request from its row (the window: Close, ✕, Escape, a tap outside — each once), open the pending list
  and the Changes window and close them, open the day details (ⓘ), open the plans menu and the eye and close the
  look, Undo twice, Redo twice, Publish AL1, read the toast, then open View-only Sched, switch faces with the
  picker, and look at the bell. Reload the page and look again. Change week and come back (the swipe on the phone,
  once slowly and once quickly — lessons 2, 20).
- Expected: every window opens and closes as before; after each step the marks, the colours and the spoken words
  match what F1–F24 expect for that state; after a reload and after leaving and returning to the week, nothing is
  stale — in particular the hidden words on a day that was swiped away and back match its marks.
- Why it could fail: the week keeps a remembered drawing of each day for the swipe and repaints rows in part while a
  caret sits in them; a reload reads the marks back from what was saved (§7.0: "a change that reads stored state").

### F27 — His own screen and his own phone's reader
- Page / device: desktop browser started at 125% scaling (his PC); phone in WebKit at 3x.
- Start: the busy Wednesday with one late request waiting and one emptied time inside its outline.
- Steps: one picture of the whole Wednesday on Edit Schedule and View-only Sched at each; then crops at 2x of: a
  waiting corner number, a newest one, an older dot, the request's "OL", the emptied time's box.
- Expected: at 125% the 1.5px dotted line is plainly thicker than the 1px lines beside it and still dotted; corner
  numbers are sharp and unclipped; "OL" lemon on both pages. In the sheet, say that what VoiceOver itself speaks on
  an iPhone was read from WebKit's accessibility tree, not heard — and list the four phrases for his own listen.
- Why it could fail: lesson 31 (a real window at 125%), lessons 6 and 7 (what only the real phone does; a model of the
  phone proves only the model).

---

## Checked against the lessons of §7.11

- 1 (one state only): every mark walked waiting, newest and older (F1, F5, F12, F16, F23).
- 2, 20 (one speed): the week swipe slow and quick (F26).
- 3 (feedback): hover and focus on the coloured request (F14, F16).
- 6, 7, 21 (the real phone): WebKit beside Chromium, and what is not proved said plainly (F7, F27).
- 10, 12 (a way back; a window from one page): looks opened and closed from the week and the board (F5, F18, F26).
- 15, 24 (pinned bars; the page's foot): F11.
- 18 (print): F10.
- 19 (a window over a window closed): F26.
- 25 (only where the demo has it): every state made by the controls.
- 31 (125%): F22, F27.
- 32, 33 (a builder's reading; words read for who they speak to): F2, F3, F21 — three places where what is heard may
  not be what he meant; each goes to the host as a question for him, not as settled.

## Things I could not settle by reading, for the host

1. Whether a puck reached by the Tab key announces the amendment words (F2) — the code places the words beside the
   puck, not in it.
2. An outlined empty time whose emptying is already out (F23) — I found a rule for the waiting case only.
3. Hover on the week's coloured request name adds the button's own solid underline (F14) — it may read as "out".
4. An older AL4 leave pill on the board is nearly its own colour (F17) — by the ruling, but worth his eye.
5. A late request's mark is not spoken at all (F21).
