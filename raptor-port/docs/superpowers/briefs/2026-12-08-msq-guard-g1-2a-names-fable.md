# G1-2a — a fresh Fable's read of the card's second-line names (D2441) — 8 Dec 26

Read only. Nothing run in the app, no build, no test: every "where seen" below is read from the form's source, not off a
screen. Paths are under `raptor-port/src/`. Read first: the design guide §1, §1a, §1b whole; the word list (searched for
each name); G1-0's Fable read (W1–W5); both drawings' READMEs; `npm run readings`; the full rows of D3349, D3613, D3413.

## The four things that matter most

1. **A Users row is "Bandit", not "Users: Bandit".** D3413 records, as a reading told to him on the page and drawn in
   round two (pictures 01 and 03, second lines "Bandit" and "Ace"): *a person's row is named on the card's second line by
   his callsign*. The draft follows W3 of 5 Dec, which that later page replaced. "Users: Bandit" would quietly overturn a
   reading he has been shown; if the host prefers it, it goes to him as a question, not into the build.
2. **"SANS calendar settings" — the window's title.** W3 gave "SANS settings" as "its heading (read in the code, not
   seen on screen)"; the title in the code is "SANS calendar settings" (`ui/SansSettings.tsx:108`), and the word list has
   it so, beside "Inputs calendar settings". One name for one thing, and the pair worded alike (§1, §1b test 9).
   **This settles a reading:** D3613's row quotes the example "Add a person · SANS settings". I take that as showing how
   two names are joined, not as ruling the name. That is my reading of his words and is told to him with the card.
3. **The middle dot joins forms, so it cannot also sit inside a name.** The Input window's title is
   "Ranger · Mon 9 Mar". Joined as drafted, "Ranger · Mon 9 Mar · Add a holiday" reads as three forms (the pair is
   reachable: round two's F1). Rule below.
4. **The Leave War names are not what the sheets show.** The code reads each sheet's screen-reader label
   (`ui/guard.ts:636–639` takes `aria-label` first; `leavewar/ui/Sheet.tsx:647`), and for most sheets that label is not
   the head a person sees. Two carry a dash ("Ace — Mon 9 Mar", "Pilots — what this row counts"), which W1 and D834 rule
   out. Each is in the table.

## The table

| Form | Drafted | Adjusted | Where the person sees it | Reason |
|---|---|---|---|---|
| Add a person | Add a person | keep | `ui/UsersPanel.tsx:2851`, the heading (drawn in capitals) | its heading, sentence case |
| A person's row, Admin → Users | Users: Bandit | **Bandit** | `ui/UsersPanel.tsx:1080`, the row's name | D3413's told reading and round two's drawing (point 1) |
| An archived person's row | Users: Bandit | **Bandit** | `ui/UsersPanel.tsx:1297` | the same |
| Give access | Give access: Maverick | keep | the button, `ui/UsersPanel.tsx:302`; the callsign in "asked as **Maverick**", `:297` | the act, then whose; the row's own heading is his sign-in name, the callsign is what the admin knows him by |
| + New squadron | New squadron | keep | `ui/SquadronsPanel.tsx:119`, the row's name | exactly the row's heading |
| A squadron's row (its place) | Place of 149 | **149's place** | the row "149", `:225`; its box "Place", `:89`; the row's hover "Change 149's place", `:223` | the words the row's own hover uses, and how a person says it. Bare "149" would read as the squadron being picked. **A new name, no ruling** |
| A place's row | Place: Home base | keep | under "Places · N", `:240`; the row's name, `:247` | the name alone would not say what it is; W3's |
| The Input window, Inputs page | its title, "Ranger · Mon 9 Mar" / "New input · Wed 15 Jul" | **Ranger, Mon 9 Mar** / **New input, Wed 15 Jul** | `ui/InputWindow.tsx:1503`, the window's title | the title, its dot turned to a comma (point 3) |
| The Input window, off the Inputs page | the same | the same | `ui/InputWindow.tsx:1571` | the same |
| Inputs calendar settings | Inputs calendar settings | keep | `ui/InputsSettings.tsx:90`, the title | the title |
| SANS calendar settings | SANS calendar settings | **keep** (not "SANS settings") | `ui/SansSettings.tsx:108`, the title | point 2 |
| Every Monday | its title, "Every Monday" | keep | `ui/EveryWeekday.tsx:82` | the title. The fallback "Every weekday" should never show; fine |
| A holiday | Add a holiday / Change a holiday | keep | `ui/HolidaysPanel.tsx:379` | the title |
| A holiday sheet read in | Holiday sheet | keep | nothing on screen says it: the preview is headed by the file's name, `ui/HolidaysPanel.tsx:222`; "Import sheet" (`:274`) is hidden while the preview stands (`:267`) | "Import sheet" alone reads as a button and does not say what kind of sheet when the Calendar floats over another page; a file name can be any length. Both words are the app's ("Holidays" `:196`, "sheet" `:271–274`). **A new name, no ruling** |
| Quals' new qualification | Add qualification | keep | `ui/QualsPage.tsx:1206`, the box's label | its label (one box, so it never asks today) |
| New leave war | New leave war | keep | `leavewar/ui/WarSheet.tsx:96` (NEW LEAVE WAR) | the head, sentence case |
| A day's leave sheet | Place a bid | **Ace, Mon 9 Mar** | `leavewar/ui/BidPicker.tsx:815–819`, the head: the person, the day | "Place a bid" is the screen reader's label, not on the head; same shape as the Input window |
| The same, a posting open | Post out / Post in | **Post out: Ace** / **Post in: Ace** | `BidPicker.tsx:815`, `:818` (the act stands in the day's place) | the act, then whose, as Give access |
| Several days picked | Selected days | keep, **flagged** | the head shows the people and the dates, `leavewar/ui/SelectSheet.tsx:461–463`; "Selected days" is not printed | the head can be three callsigns and a span, too long and full of commas; the label is plain. Builder or host may prefer the head |
| A day's OIL line being changed | Ace — Mon 9 Mar | **Ace, Mon 9 Mar** | `leavewar/ui/DayList.tsx:371–372` | the head; the dash goes (D834) |
| A counter | Edit Pilots away / New counter | **Counter: Pilots away** / New counter | `leavewar/ui/CounterForm.tsx:356–357` | the head is the counter's own name; "Edit …" is not on screen; one of many alike takes its kind and a colon |
| An event | Edit event | **New event** / **Event 2** | `leavewar/ui/EventSheet.tsx:430` (NEW EVENT / EVENT 2) | the head, sentence case; "Edit event" is not on screen |
| An event's presets | Event presets | keep | `EventSheet.tsx:342` (PRESETS); the button "Edit presets", `:433` | "Presets" alone does not say of what |
| OIL tracker | OIL tracker | keep | `leavewar/ui/OilTracker.tsx:833` | the head |
| OIL tracker's settings | OIL tracker settings | keep | `OilTracker.tsx:519–520` (OIL TRACKER · settings) | the head and its first small word |
| Open for bidding | Open for bidding | keep | `leavewar/ui/OpenDatesSheet.tsx:208` | the head |
| A manning row's sheet | Pilots — what this row counts | **Pilots: what this row counts** | `leavewar/ui/ManningSheet.tsx:79–80` | the head's two parts; a colon after a bare name (§1b test 2), never a dash |
| Required figures | Required figures for the picked days | **the head's own title** ("Required P and W", or the row's name) | `leavewar/ui/ReqPanel.tsx:82–84`, `:118` | the label is not on screen and is the longest name of all |
| A required row's name | Rename Required P | keep | head is the row's name only, `leavewar/ui/ReqNameForm.tsx:25` | one box, so it never asks; if it ever does, look again |
| The Tracker's "Edit details" | ST-02 details | keep | `tracker/components/Modals.jsx:307` ("ST-02 — details") | the heading less its dash (W3) |
| The Tracker's event editor | Edit poke-ball | keep | `Modals.jsx:243` | the heading |
| The Tracker's flex settings | Flex settings | keep | `tracker/components/FlexSettings.jsx:104` | the heading |
| Fallbacks | New input · Every weekday · Leave War window · Tracker window · Users · Place | keep; "Users" falls away with the row's change | none: no screen prints them | shown only if a heading cannot be read; plain enough |

## Joining two or three names

- **Between forms: " · "**, the one on top first, as he ruled (D3613: "Add a person · SANS settings"). No count, no
  "and", never the word "form".
- **Never a middle dot inside a name.** A name's own dot becomes a comma, in every card, alone or joined, so one form has
  one name: "Ranger, Mon 9 Mar · Add a holiday". (The other way: the exact title when alone, the comma only when joined.
  Two looks for one name; not recommended.)
- **No dash inside a name** either (D834): a comma between a person and a day, a colon after a bare name or kind.
- Sentence case whatever capitals the head wears; a callsign, a squadron's number, OIL and SANS keep theirs.
- Three names: the same line, wrapping; the card grows downward, the buttons stay put (W2).

## A long name at 300px

Not measured: by the card's stylesheet the line is 12px in a card 300 wide with 12 padding, so about 276px, roughly 40
to 45 letters. Most names fit one line; two short ones fit together ("Add a person · SANS calendar settings", 36).
- **Wrap, never cut.** No "…": the name is the only reason the line is there, and a cut name hides which form (§1a
  test 5). A place's name can be 60 letters (`SquadronsPanel.tsx:168`), so "Place: …" can take two lines.
- **Break between names first.** Each name holds together where it fits on a line by itself; the " ·" stays at the end
  of the upper line, never at the start of the lower. A single name longer than the line breaks at its spaces, and a
  word with no space breaks anywhere rather than run out of the card.
- A wrapped card is a look he has not seen: the longest real case (a long place name, and three forms) should be drawn
  at his iPhone's size before his look.

## Back to the builder (facts, not wording)

1. `shownOf` reads `aria-label` before the visible heading. For the windows that is the title; for the Leave War sheets
   it is not (point 4). The Leave War names need the sheet's head, or a table of their own.
2. The Tracker's row has one selector for five windows (`ui/guard.ts:270`) and `querySelector` takes the first in the
   page, which may not be the form that counts. With Show All open first its heading, less the dash, would read
   "All events name, crew & prerequisites" (`tracker/components/ShowAllPanel.jsx:117`). The name should be read from the
   window whose count asks.
3. The tests that pin "Users: Bandit", "Place of 149" or a dotted Input title move with the names.

## Readings, each named

- **A person's row by his callsign alone:** D3413's, told and drawn; followed, not mine.
- **D3613's "SANS settings" is an example of the join, not the name:** mine; told to him with the card.
- **"149's place" and "Holiday sheet":** new names with no ruling behind them; shown to him as new.
- **A comma in place of the title's dot:** mine, to keep the join unambiguous; a wording choice, shown in the card's
  picture.

The names are labels, so by §1b test 11 they need only the say-it-aloud check, which each adjusted name passes; none has
had a cold read.
