Model: Fable 5.2 (claude-fable-5-2) — fresh, blind scenario designer. Read-only; no repo file changed.

# Walk scenarios — the look banner set as one sentence (D3272)

## What the code says about reaching each version (read before sizing)

- **Version 1 (saved plan, View-only Sched)** — reachable. Only on an UNPUBLISHED day that has two or more plans: the
  day head carries a small drop-down listing the plans (the working one marked ●); picking another plan draws the banner.
  The plans are made by an admin on Edit Schedule (day's plans selector → "+ Alt Plan"). A member sees "the working
  copy", and so does an admin on this page (the word "your" is edit-surface only).
- **Version 2 (saved plan, edit surfaces)** — NOT reachable by any control. Edit Schedule's and the board's plans menu
  switch plans at once and never look at one; entering Edit Schedule clears a plan look carried from View-only Sched.
  The only way in is the test bridge from the browser console: `setDayPreview(<day number, Mon = 0>, 'd:<plan id>')`
  while on Edit Schedule (and again with the board open). The walker must say in the evidence that this was reached by
  the bridge, not by a person. It still has the most pieces (back button, eye, three sentences, a button), so it is the
  version most likely to break — walk it by the bridge.
- **Version 3 (issued version looked back at)** — reachable on Edit Schedule and the board only: a PUBLISHED day's
  plans selector → "Issued · read-only" → ORIG / AL1 / …. The board's selector sits in its sign strip. **On View-only
  Sched I found no route to this banner**: a published day there shows its issued face with no banner, and its
  drop-down offers only "ALn — as issued" and "Working draft — not issued". The brief's "View-only Sched's version
  selector / AL buttons" does not match the code I read — scenario 12 checks it on screen.
- **Version 4 (Working draft face, View-only Sched)** — reachable: a published day's drop-down → "Working draft — not
  issued". No eye, no button, a dashed amber edge, and a "·" joining two halves rather than two sentences.
- **Colour:** ORIG has no amendment colour (grey edge, plain bold); AL1 and up edge the bar and colour the bold name.
  A saved plan never has a colour.
- **Armed state:** "Load onto working copy" becomes amber "Discard N edit(s) & load — confirm" plus "Keep editing"
  only when the day has unpublished edits; N = 1 reads "edit", not "edits".

Sizes used below: **P402** = his iPhone (402 wide, WebKit), **P375** = smaller iPhone, **D1536** = his PC (browser
started at 125% scaling, not an emulated scale), **Dnarrow** = desktop about 1000–1100 wide, where the board's side
column is at its narrowest.

"Sentence rules" used in every pass condition below:
(a) ordinary single word spaces — no wide gap after the eye, around the bold name, or between sentences;
(b) one row where the words fit;
(c) where they do not fit, a sentence moves down whole; only a sentence longer than the line breaks inside itself;
(d) "— read-only." never starts a line — the dash stays on the same line as the name before it;
(e) the eye sits level with the first line of words, not centred on the whole block;
(f) "← Back to live copy" comes before the eye;
(g) the words are exactly as before.

## Scenarios

**1. Saved plan on View-only Sched, member, phone and desktop — BOTH SIZES (P402, P375, D1536)**
Set-up: sign in `ad`/`a`, Edit Schedule, an unpublished day, plans selector → "+ Alt Plan" twice (Plan A, Plan B; Plan B
live). Sign out; sign in `us`/`us`; View-only Sched; that day's drop-down → Plan A.
Look at: the banner "Viewing Plan A — read-only. Plan B is the working copy."
Pass: sentence rules a–e, g. D1536: one row. P402/P375: if two rows, the break falls between the two sentences, with
ordinary line spacing between them (not the old 9px-gap look); no button, no back button; "the working copy", not "your".

**2. Same banner seen by an admin on View-only Sched — BOTH SIZES (P402, D1536)**
Set-up: as 1 but stay signed in as `ad`; go to View-only Sched; pick Plan A.
Pass: identical words and layout to scenario 1 ("the working copy"); no "← Back to live copy", no "Switch to this plan".

**3. Long plan name on the plan looked at — BOTH SIZES (P402, P375, D1536)**
Set-up: `ad`, Edit Schedule, plans menu pencil → rename Plan A to "Wet weather backup"; View-only Sched; pick it.
Look at: "Viewing Wet weather backup — read-only. Plan B is the working copy."
Pass: rule (d) above all — the dash never begins a line; the name may break between its own words but "backup —" stay
together; the second sentence stays whole; nothing runs past the bar's right edge or under the day's edge.

**4. Long name on the WORKING plan (the second sentence) — BOTH SIZES (P375, D1536)**
Set-up: rename the live plan to "Wet weather backup with tanker" (make it longer than a 375 line allows if the box
permits); look at the short-named plan on View-only Sched.
Pass: the second sentence starts on its own line and wraps inside itself; the first sentence is not pulled apart to
make room; the bold name and "is the working copy." keep ordinary spaces.

**5. One unbroken long name (no spaces) — P375**
Set-up: rename a plan to one long word, e.g. "WETWEATHERBACKUPPLANALPHA1" (as long as the box takes); look at it.
Pass: the bar does not grow wider than the day or push the page sideways (no sideways scroll on the page); the name
breaks or clips cleanly; the dash rule still holds or, if it cannot, the walker pictures exactly what happens for a
ruling.

**6. Plan name with characters that could upset the markup — D1536**
Set-up: rename a plan `A & B <test>`; look at it on View-only Sched.
Pass: the name shows as typed, bold, with ordinary spaces; no stray tags, no missing words.

**7. Issued version looked back at on Edit Schedule, no unpublished edits — BOTH SIZES (P402, P375, D1536, Dnarrow)**
Set-up: `ad`, Edit Schedule, a day published with at least AL1 and nothing pending. Plans selector → "Issued ·
read-only" → AL1.
Look at: "← Back to live copy", eye, "Viewing the issued AL1 — read-only. This is what was sent out; it never changes."
and "Load onto working copy".
Pass: rules a–g. D1536: back button, words and "Load onto working copy" on one row, the load button at the right end.
Phones: the buttons are on a row of their own (not squeezing the words into a thin column); the second sentence, with
its semicolon, is treated as ONE sentence (it does not split at ";" unless it is longer than the line); the bar's edge
and the bold "AL1" wear AL1's colour; the Changed-in key line is on screen in the same picture (colour pictures carry
their key).

**8. Looking back at ORIG — D1536 and P402 — BOTH SIZES**
Set-up: same day, plans selector → ORIG.
Pass: same layout as 7; edge grey and bold "ORIG" in the plain ink colour (no amendment colour); words "Viewing the
issued ORIG — read-only."

**9. A later amendment's colour — D1536**
Set-up: a day with AL2 (or AL3); look back at each in turn.
Pass: the edge and the bold name change colour to that amendment's each time; layout does not shift between them.

**10. The two-tap discard, plural — BOTH SIZES (P402, P375, D1536, Dnarrow)**
Set-up: `ad`, Edit Schedule, published day; make 2 or more edits on the working copy (do not publish); look back at AL1;
press "Load onto working copy" once.
Look at: amber "Discard N edits & load — confirm" and "Keep editing".
Pass: the sentence does not re-flow oddly when the buttons change (words keep rules a–e); the two buttons sit together,
neither clipped nor overlapping the words; on phones both are on the buttons' own row (or wrap as whole buttons), each
still a comfortable tap; N matches the day's pending count. Then press "Keep editing": the bar returns to the single
"Load onto working copy" with the same layout as scenario 7 — picture before, armed, and after.

**11. The two-tap discard, exactly one edit, then confirm — D1536 and P402 — BOTH SIZES**
Set-up: as 10 with exactly 1 unpublished edit.
Pass: "Discard 1 edit & load — confirm" (singular). Press it: the banner goes, the working copy holds AL1's content, the
day shows no banner remnant or empty strip where the bar was.

**12. View-only Sched, published day: is there any issued look banner? — P402 and D1536 — BOTH SIZES**
Set-up: `us`, View-only Sched, a day published at AL1 or higher. Press every version control the day offers (its
drop-down; any AL button or tag in the day head or the Signed / Changed-in lines).
Pass: record what each does. From the code I expect NO banner on the issued face and only the Working-draft banner
(scenario 13). If a "Viewing the issued …" banner does appear here by any control, picture it and hold it to rules a–e
with no button. Also: on Edit Schedule look back at AL1, then go to View-only Sched — the look must not follow (no
banner with "Load onto working copy" on the view page).

**13. Working-draft face on View-only Sched — BOTH SIZES (P402, P375, D1536)**
Set-up: `us` (then again as `ad`), View-only Sched, a published day, drop-down → "Working draft — not issued".
Look at: "Viewing Working draft — not issued · the issued schedule is AL1".
Pass: rules a, b, g; no eye, no button; dashed amber edge and amber bold kept; on a phone it wraps like ordinary text
with "—" not starting a line and the "·" not stranded alone at a line's start or end by an odd gap; the two halves read
as one sentence. Switch the drop-down back to "as issued": the bar goes cleanly.

**14. The board's issued look — BOTH SIZES (D1536, Dnarrow, P402, P375)**
Set-up: `ad`, Edit Schedule, open the Scheduler Board on a published day (press its date), sign strip's plans selector
→ AL1. Repeat with unpublished edits and arm the discard.
Look at: the banner at the top of the board's side column (desktop) / top of the board's scroller under the sign-off
(phone).
Pass: rules a–g in the narrow column — here the words WILL wrap on a desktop, so this is the main test of (c), (d), (e):
eye level with the first line; sentences whole where the column allows; back button first; buttons not squeezing the
words to a few characters a line; armed pair fits. The Live Checks list below the bar is not pushed off or overlapped.

**15. The board's floating windows stay clear of the taller/shorter bar — D1536 and Dnarrow**
Set-up: board on an issued look (scenario 14). Open each window the board offers that floats at the top right (the
availability window and the other one the board has). Then arm the discard so the bar grows; then "Keep editing".
Pass: neither window opens over the bar, and it re-places itself when the bar's height changes. (The bar's height
changes with this job; the windows are placed by measuring it.)

**16. Saved-plan banner on Edit Schedule — by the test bridge only — BOTH SIZES (P402, P375, D1536)**
Set-up: `ad`, Edit Schedule, unpublished day with Plan A and Plan B (B live). First confirm by pressing that no control
reaches it (plans menu row = instant switch). Then console: `setDayPreview(<day>, 'd:<Plan A id>')`.
Look at: "← Back to live copy", eye, "Viewing Plan A — read-only. Plan B is your working copy. Switch to Plan A to make
it your working copy." and "Switch to this plan".
Pass: rules a–g with three sentences: each of the three kept whole where it wraps; "your", not "the"; D1536 one row if
it fits, else whole sentences moving down; phones: buttons on their own row. Press "Switch to this plan": Plan A becomes
live, the banner goes. Press "← Back to live copy" on a fresh look: the banner goes, Plan B still live.

**17. Saved-plan banner on the board, long names — by the test bridge only — Dnarrow and P375 — BOTH SIZES**
Set-up: rename plans to "Wet weather backup" and "Night surge alternate"; open the board on that day; console as 16.
Pass: the worst case for width — three sentences, two long bold names (one appears twice), two buttons, the narrowest
column. No word overlaps a button; no button is clipped; dash rule holds for the first name; every sentence that
wraps does so inside itself, not word-per-row.

**18. Banner with nothing to name — D1536 and P402**
Set-up: an unpublished day whose plan look has no second sentence. By person: hard — try `us` looking at Plan A while
`ad` (another browser) deletes the live plan or switches to Plan A, then the member's page refreshes. By bridge if not.
Pass: "Viewing Plan A — read-only." alone leaves no trailing gap, empty second row or stray space; if the look clears
itself because Plan A became live, the bar goes with no empty strip.

**19. Changing width with the banner up — D1536 → narrow and back; phone turned on its side (P402)**
Set-up: any of 7, 13, 14 on screen. Drag the window from wide to about 700 and back; on the phone, rotate to landscape
and back.
Pass: the bar re-flows by the sentence rules at every width with no moment where buttons sit on top of words; where it
switches between "buttons beside the words" and "buttons on their own row" there is no in-between width at which the
words are squeezed into a thin column beside the buttons; returns to the starting picture.

**20. Text size and zoom — D1536 at browser zoom 150% and 200%; P402 with the phone's larger text if the app follows it**
Set-up: scenario 7 (armed, as 10) and scenario 1.
Pass: still readable by the sentence rules; buttons whole and pressable; no sideways scroll caused by the bar.

## Outside the banner — a glance each (shared markup or style)

1. **The "protected week" note** (the same bar class, on a week whose saved copy cannot be read or is protected — on
   the week's days and on the board's panel): unchanged — same words, same box, same wrapping as on `main`; picture it
   beside a `main` picture if a protected week can be produced. It is one long paragraph, so a rule written for
   "sentences" in the bar must not have altered its line breaks or spacing.
2. **The eye in the plans selector button** (the same drawn eye, in the day head while a look is on): still the same
   size and sitting on the text line, on the week and in the board's sign strip.
3. **The day under a look**: the dashed outline in the version's colour, the Signed line and the Changed-in key directly
   under the day head, and the spacing between the banner and the first row of the schedule — no new gap or overlap; the
   schedule rows did not jump.
4. **Other small buttons of the same family in the day head** ("Publish day" / "Publish AL", "Unpublish" and its amber
   confirm, the read-only pills): same size, colour and spacing as before — the banner's buttons share their style.
5. **The board on a phone with no look on**: the order sign-off → Live Checks → panels unchanged and nothing left where
   the banner would sit; and on a desktop the board's side column top (Live Checks bar) at its usual place.

## Notes for whoever sizes the walk

- A phone picture should be taken in WebKit at 402, not only a narrowed Chromium: line-breaking around the no-break
  space and the dash is exactly where the two engines can differ, and the app loads no font of its own.
- Scenarios 16 and 17 are reachable only by the test bridge; that is a fact for the report line, and a reminder that
  the open question about that banner's door still stands.
- Every amendment-coloured picture (7, 9, 10, 14) should include the day's Changed-in line so the colour has its key.
