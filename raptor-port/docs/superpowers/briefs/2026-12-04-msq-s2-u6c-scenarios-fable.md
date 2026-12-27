# S2 card answers + the posting guard — walk scenarios (fresh Fable designer, blind)

Read for this list: the brief; the full rows of D3164, D303, D3222, D3166–D3170, D3128, D3081–D3086, D3101–D3104,
D1709, D1102, D1626–D1628, D2630; the People & accounts page (§the one door, §Posting out); the Leave War page's
posting lines; the order's §2a, §7.0, §7.11 (lessons 1–54); `OutcomeChips.tsx`, `sync.ts postOutProblem / postOut`,
`BidPicker.tsx` (one-day Post out, `PostOutSheet`), `SelectSheet.tsx` (drag window), `Matrix.tsx postOutOr`,
`UsersJumps.tsx` head, the cards' `c75/c81/c82.txt`. The cards branch had no build commits yet, so part 2 is designed
from the rulings and drawings, not the code.

**Set-up every walker needs (D2630, lesson 25):** three squadrons — 142, 149 and a third made with "+ New squadron"
(150). People: Saber (master admin), Hunter (142's admin, not master), an admin of 149, an admin of 150 who also holds
View of 142 and Plan of 149 ("Osprey-like": rights in several), a 142 member (Ranger), a ground crewman in 142 and one in
149, an aircrew man with no sign-in, a second master. 149 seeded as the drawing: Harrier posting out 16 Jul, Heron
posting in 14 Dec. Devices: PC = a browser STARTED at 125% scaling, window 1536 wide (lesson 31); phone = 402 wide,
touch, WebKit as well as Chromium. "L#" = the §7.11 lesson a scenario covers.

**Readings I could not settle from the rulings — the host should put these to him or name them, not let the build
decide (lesson 32):** marked **[READING]** in the scenarios.

---

## A. The posting guard — [PO-NEED-OUTCOME], D3164

### A1. Each door, the plain case (state × reading table, L1, L12)

1. **One-day sheet, aircrew.** Hunter, 142, PC. Leave War → tap a blank day of an aircrew man → ⋯ → Post out.
   EXPECTED: three chips, "✓ Overseas Sqn" lit, the one line says archived/suspended on the date (D3164, D300). Tap the
   lit chip once, then five times fast: stays lit, the line unchanged, no flicker, no error line, nothing saved (grid
   behind unchanged). Picture within 100ms of a tap. L3, L22, L30.
2. Same sheet: tap SANS → lit; tap SANS again → still lit; tap Delete → lit; tap Delete again → still lit, no card yet
   (the card comes from the button); press "Post out" → "Delete <name>?" card; with the card up tap the lit Delete chip →
   EXPECTED nothing un-lights, card state sensible (stays, or closes with Delete still lit — never a sheet with none lit).
   Then tap Overseas with the card up → card goes, Overseas lit, nothing posted. D3164, D1628. L19.
3. **Drag window.** Hunter, PC: drag across several days of ONE man → Post out. Same three checks as 1–2 on its chips
   and its own card. Then phone: the same by a touch drag. D3164 ("the drag window"). L12, L2.
4. **Existing posting's sheet.** Tap a posted-out day of a man whose posting is Overseas Sqn. EXPECTED Overseas lit.
   Tap it (once; fast ×5): nothing changes, no bell line taken back, no "saved" side effect, his row on Admin → Users
   and the grid unchanged. Repeat on a SANS posting (tap lit SANS) and a Delete posting (tap lit Delete: no card, no
   delete, nothing). D3164. L1, L3.
5. **Existing sheet, each change of chip.** Overseas→SANS→Overseas→Delete (card "Delete X?") → Cancel: EXPECTED back to
   the chip that stood, lit; never none. Delete card → Escape; → tap outside the card; → the sheet's ✕; → leave the
   Leave War tab and come back: each time, on reopening, one chip lit and it is the saved one. PC, and phone by touch in
   WebKit with a picture after the one tap. D1627, D3164. L19, L10.
6. **Phone layout of each sheet.** 402 wide: aircrew three chips (two to a line, the third alone), ground crew two.
   The lit one shows its ✓ without the label cut; every chip a finger's size; the same on the one-day sheet, the drag
   window and the existing sheet. Measure the chips' boxes, do not eyeball. L9, L22.
7. **Keyboard.** PC: ⋯ → Post out, keys land on the first chip; Space and Enter on the lit chip do nothing; arrow/Tab to
   another, Space picks it; Enter on "Post out" posts. D3164 (the lit one "does not switch off" by any way of pressing).

### A2. A state where the sheet could show NONE lit without anyone un-picking (the door check)

8. **A choice carried from one man to the next — one-day sheet.** Hunter, PC. Open an aircrew man's day → ⋯ → Post out
   → tap SANS → do NOT post; close (✕). Open a GROUND crewman's day → ⋯ → Post out. EXPECTED: Overseas Sqn lit (his
   sheet "opens on Overseas Sqn"), two chips. FAIL if no chip is lit, or if "Post out" then says "Ground crew can't be
   made SANS". Repeat without closing: with the sheet open, tap another man's day on the grid behind (L4). D3164, D1709.
9. **The same in the drag window.** Drag an aircrew man's days → Post out → SANS; without closing, change the drag
   selection to a ground crewman's days (or Cancel and drag him). EXPECTED Overseas lit for him. D3164, D1709. L4.
10. **Delete carried over.** One-day sheet: pick Delete on man A, close; open man B → Post out. EXPECTED opens on
    Overseas, never on a remembered Delete (one press from deleting B). Drag window too. D3164, D287.
11. **A SANS posting whose man becomes ground crew.** Post an aircrew man out as SANS, date ahead. On Quals/Admin change
    his seat to ground crew (if the app allows it with the posting set). Open his posting's sheet. EXPECTED **[READING]**:
    D3164 says one is always lit; D1709 says he has no SANS chip. Whatever the build does (refuse the seat change; keep a
    SANS chip; show none lit), picture it and put it to him. If none is lit: tap the date → what sentence?
12. **Posting sheet for a man the admin may not post** (another squadron's man reached by a Plan holder; an archived man
    — "locked" sheet; a deleted man). EXPECTED: no chips where the sheet is read-only, with its one amber sentence; where
    chips show, one lit, and the refusal names the real reason — never "Pick Overseas Sqn, Delete or SANS first."
    (that sentence is only for a stored no-choice posting, the brief). Roles: Hunter on a 149 man; the 150 admin with
    Plan of 149 on a 149 man; Saber on anyone.
13. **A master admin posted by a plain admin.** Hunter opens Post out on a master (142's own). Sheet opens on Overseas —
    the one choice Hunter cannot make for a master. Press Post out. EXPECTED: refused with the master sentence, Overseas
    still lit, sheet up; pick SANS → goes through. The default must not read as a dead end. D3164, D2205.
14. **Himself.** Hunter opens Post out on his own row. Delete → Post out → card → Delete. EXPECTED "You can't delete
    yourself — ask another admin", Delete still lit (not none), sheet up; then tap Delete's lit chip, then Overseas →
    Post out works. Then, L16: after the refusal change nothing and press Post out again — the same sentence, once.
15. **The last admin (D306).** Post out the only admin able to sign in as Overseas: the amber "waits" line shows before
    the confirm; chip stays lit through it.

### A3. A stored no-choice posting met on each sheet (saved data — §2a "data the OLD build really wrote")

Make it the honest way: in a build from before `afbc75438` (or `main`), post a man out and un-pick the chip; save the
browser's storage; load it into the new build. Do it for an aircrew man with a date AHEAD, an aircrew man whose date has
PASSED, and a ground crewman. (Its existence is not a finding, D56; what the new build does when a person TOUCHES it is.)

16. **It still reads.** Load the store, sign in, open Leave War, Admin → Users, Quals, ALL AVAIL, the schedule, 149's
    fold from 142: no error, no blank page, the man shown as before. Reload. L10.
17. **Existing sheet, date ahead, aircrew.** Tap his posted-out day. EXPECTED: three chips, none lit (the brief), the
    line under the date not blank nonsense. Move "PO from" to another date. EXPECTED: "Pick Overseas Sqn, Delete or SANS
    first.", the box back on the standing date, nothing saved (reload to prove). Then L16: pick the SAME refused date
    again — the sentence still/again shows; pick the standing date — what happens to the sentence?
18. Carry on from 17 with the sentence showing: tap Overseas. EXPECTED: sentence goes, Overseas lit, saved on the
    STANDING date (not the refused one). Tap Overseas again: stays. Close, reopen: Overseas lit. From now he cannot be
    put back to none by any tap. D3164.
19. **Ground crewman's stored none.** Same as 17: EXPECTED two chips, none lit, date move → "Pick Overseas Sqn or Delete
    first." (no SANS named). D1709.
20. **Delete on a stored none.** Tap Delete → card "Delete X?" → Cancel. EXPECTED back to none lit (as it stood), no
    sentence, nothing saved. Tap Delete → card → Delete: saved as Delete (date ahead: "posting out <date> · auto delete"
    on his Users row). Then with a date that has PASSED: Delete → card → Delete deletes him now — the card's line said so
    first (D1102, D287).
21. **"Undo post out" on a stored none.** EXPECTED it takes the posting back (it is not "a change of it"): he is back on
    the manpower, sheet closes. Then Post out again from ⋯: opens on Overseas. D321, D3164.
22. **One-day sheet and drag window on a man who has a stored none ahead.** Tap a day BEFORE his date → ⋯ → Post out
    (and drag → Post out). EXPECTED opens on Overseas lit; Post out with a new date replaces the none with Overseas.
    FAIL if either door opens with none lit, or re-saves "none".
23. **Stored none whose date passed, sheet opened today.** The man is off the manpower, still on Quals. Open the sheet:
    move the date to the future (refused, sentence); pick SANS (saved: he becomes SANS today — purple line on the war,
    SANS on Quals, the crew list); pick Overseas instead (archived, account suspended today, bell lines once). Each
    outcome's knock-on checked on its own surface: Users row, Quals, the war, ALL AVAIL, the bell. D2136, D1546.
24. **Top bar Undo/Redo around a stored none.** Make any ordinary undoable change (a leave), then fix the none to
    Overseas, then press top-bar Undo twice and Redo. EXPECTED: the posting is no step of Undo (D321) — it stays
    Overseas; Undo never brings "none" back.

### A4. Break tests on the existing sheet (orders, the two questions, quick taps)

25. **Delete armed, then another chip** (brief). Posting = Overseas. Tap Delete (card up, Delete shows lit) → tap SANS.
    EXPECTED: card gone, SANS saved and lit, his row "posting out <date>" no "auto delete". Tap Delete → tap OVERSEAS
    (the chip that is the saved one, shown un-lit while Delete is armed): EXPECTED card gone, Overseas lit, nothing
    re-saved that takes bell lines back (posting unchanged — D1710 "saved unchanged, nothing is taken back").
26. **Delete armed, tap the lit Delete chip** ×1 and ×5 fast: EXPECTED the card stays, nobody deleted, no second card;
    then Cancel → Overseas lit. (Before this change that tap un-armed it; now only Cancel/Escape/another chip do —
    make sure a person on a PHONE can always reach Cancel: the card not off-screen, not under the keys. L5, L28.)
27. **The date question on a Delete posting (D1102), then chips.** Posting = Delete, date ahead. Move date to today →
    "Delete X now?" card. (a) tap the lit Delete chip: EXPECTED nothing deleted; is the question still up or gone? Either
    way the date box and the line must agree with what is saved (picture both). (b) tap Overseas: EXPECTED the date goes
    back to the standing one and — first tap only backs out — Overseas NOT saved; second tap saves Overseas on the
    standing date. Is that two-tap behaviour clear on screen (L3)? (c) Cancel; (d) Escape; (e) ✕; (f) leave the tab.
    After each: reload, the posting is exactly as before.
28. **Quick alternating taps.** Posting Overseas, date TODAY-or-earlier already run (he is archived): tap SANS, Overseas,
    SANS within a second. EXPECTED final state = the last tap; archive/suspend/SANS tick each taken back or made exactly
    once; bell lines not doubled (D1710); never none. Then date ahead: same, nothing runs.
29. **Double-tap "Post out" on the one-day sheet and the drag window** (fast double click; double tap on phone).
    EXPECTED one posting, one window closing, no second refusal flashing ("That posting date was not taken.").
    Double-tap the card's Delete on a date that deletes now: one delete, no error about a man already gone.
30. **Refusal then retry (L16).** One-day sheet: pick a date the store refuses (before his post-in / inside an earlier
    stint) → sentence. Change NOTHING, press Post out again: sentence stays, once. Tap the lit chip: sentence stays or
    goes? (It must not go as if something were fixed.) Change the date to a good one: sentence goes, posts.
31. **Empty date.** One-day sheet with the date box — can it be emptied? "Post out" disabled; chip still lit; picking a
    chip does not enable it.
32. **The page behind the sheet (L4).** With an existing sheet open and Delete armed on man A, tap man B's posted-out
    day on the grid behind (PC). EXPECTED the sheet is B's, B's own chip lit, no card, no armed Delete carried to B.
33. **Sheet over a changed posting — SECOND DEVICE (or second tab).** Admin 1 has man A's existing sheet open
    (Overseas). Admin 2 presses "Undo post out" for A. Admin 1 taps SANS. EXPECTED: no posting quietly re-made with a
    stale date without saying so; no crash; if it posts, one chip lit and the Users row agrees. Then: Admin 2 changes
    the outcome to Delete; Admin 1's sheet — which chip is lit after the store updates, and does a card appear by itself?
34. **DATE PAST MIDNIGHT (L29).** Sheet left open overnight on a Delete posting dated "tomorrow". After midnight (move
    the clock; the app's own `effectiveToday`): the posting runs — is the sheet still up on a deleted man with chips?
    Tap a chip. Also: one-day sheet open across midnight with Delete picked and yesterday's "tomorrow" date → Post out →
    the card must say it deletes NOW.
35. **Roles (§2a permissions).** Ranger (member) taps his own posted-out-side day and another man's: no chips, no
    posting sheet, ⋯ holds Attach alone. View-only holder of 149 looking at 149's war: no Post out. Plan holder of 149:
    as 12. Signed-out / guest: nothing. D785 — no non-admin scheduler.

### A5. Both sides of the seam after each door (§2a cross-app; L25, L48)

36. After a posting by EACH of the three doors, with EACH outcome, date ahead — look at: his Leave War row (hatch from
    the date); Admin → Users of his squadron (under Outgoing only, "posting out <date>", "· auto delete" for Delete —
    D3081, D1105); Admin → Squadrons count (unchanged till the date, D3100); from another squadron, his squadron's fold
    (part B); Quals; ALL AVAIL; Approvals ("posting out 1 Mar · Overseas Sqn", D1446). Then "Undo post out": every one
    of those goes back. Then reload and look again.
37. The same with the date TODAY and YESTERDAY (it runs at once): Overseas → Archived fold, account suspended, bell line
    "Posted out · archived, account suspended" once per admin (D1690); SANS → SANS on Quals and the war; Delete → gone,
    flown days keep his puck. He is under nobody's "Outgoing". L48.
38. **"Transfer to Sqn" is not offered anywhere** (D2659) and there is no "To squadron" box — on all three sheets, PC and
    phone — so the walk confirms a person meaning "he's moving to 149" has only the three; no leftover words anywhere
    (sheet line, Users row, bell, History, the "What each role allows" notes, help text) still describe "off the
    manpower, nothing else" or tell him to un-pick the chip. Search the screens' words, L33.
39. **Admin → Users has no Post out of its own yet** (brief): open an Outgoing man's row there — whatever posting
    controls show must not offer a none (if a posting control IS found there, run 1, 4, 5 on it — D3164 names "Admin →
    Users'").

---

## B. Another squadron's opened list — D3166 (narrowing D3128)

40. **The ruled example, as drawn.** Hunter, 142 picked, PC then phone. Scroll to the foot: "▸ 149 · 9 people". Open.
    EXPECTED: "People · 8", then "Outgoing · 1" over Harrier with "posting out 16 Jul", then "Incoming · 1" over Heron
    with "posting in 14 Dec". 8 + 1 = the heading's 9; Heron not counted in it (D3128). Run the drawing check against
    `c84-a-d.png` / `c84-a-p.png` (and `c84-a2-*`, `c84-a150-d`). L8.
41. **Nobody moving → one list.** "▸ 150 · n" with nobody leaving or joining: EXPECTED one plain list, no "People · n"
    small heading, no empty "Outgoing · 0". D3166.
42. **Each mix** (make each in turn in 149 or 150, view from 142): only Outgoing; only Incoming; both; two Outgoing on
    different dates + two on one date; a squadron whose ONLY person is arriving (heading "150 · 0 people"? opened:
    "People · 0" then "Incoming · 1" — or one list?) **[READING]** for the empty-People case (D3099 says an empty People
    shows no line under it on the own page). "1 person" singular in every heading that can read 1.
43. **Order inside the fold.** Three leaving: 20 Dec, 16 Jul (next year), 20 Dec. EXPECTED soonest first, A–Z within a
    date (D3083, "laid out as its own page is") — by real date, not by the text "16 Jul" < "20 Dec". People A–Z.
44. **Side by side with the squadron's own page (L23).** Saber: pick 149, picture Users' own People / Outgoing /
    Incoming; pick 142, open 149's fold, picture it. EXPECTED the same men under the same headings, the same counts, the
    same order, the same tag WORDS and capitals ("posting in 14 Dec" — D3128's row wrote "Posting in"; whichever the app's
    own tag is, both places read alike), a Delete posting's "· auto delete" tail the same or deliberately absent
    **[READING]**.
45. **The count as of today, on the posting's day (L48, L29 — DATE PAST MIDNIGHT).** Harrier leaves 149 "tomorrow". Today:
    "149 · 9", Outgoing · 1. Turn the day with the page OPEN and the fold open, no reload: EXPECTED after midnight "149 · 8"
    and no Outgoing (one list again if nobody else moves); Admin → Squadrons says 8 too. Same for Heron's post-in day:
    "149 · 9→10", Heron into People, tag gone, Incoming heading gone. Also set the dates to TODAY exactly: is "a date to
    come" today or tomorrow — the fold, the squadron's own page and Admin → Squadrons must all agree on the boundary day.
46. **The fold follows a posting just made.** Saber: pick 149, post a 149 man out (Leave War, date ahead) by each door;
    pick 142; open 149's fold. EXPECTED he is under Outgoing with his date, People one fewer, heading unchanged. "Undo
    post out" (pick 149, back) → pick 142: fold is one list again. Change the posting's date on its sheet: the tag and
    the order follow. With the fold left OPEN while the change is made elsewhere and Users hidden (L10, L46): come back by
    the Admin tab, by a jump, by the bell — it is right at once, not after a scroll.
47. **A stored no-choice posting inside a fold** (the A3 store): a 149 man with none, date ahead — under Outgoing with
    his date like any other; after its date he is... wherever the squadron's own page puts him. Not a finding by itself
    (D56) — only check nothing breaks (no blank tag, no "posting out undefined").
48. **A man with rights in several, who is also leaving (D2630).** A 149 man holding View of 142 and Plan of 150, posting
    out of 149 on a date ahead. Hunter on 142: where is he? EXPECTED he shows ONCE per rule N13/D3084 — picture whether
    that is "From other squadrons" (as a holder) or 149's fold under Outgoing, and that he is not in both, and that the
    fold's "Outgoing · n" and "People · n" still add up to the heading with him wherever he stands. **[READING]** if the
    build had to choose. Same from 150's page. Same for an ARRIVING man given View of 142 ahead (D3128: "he can still
    be given access ahead").
49. **Opening a row inside the fold's Outgoing and Incoming (L23, D3082, D3168).** Hunter opens Harrier's row in 149's
    fold: EXPECTED the short row — his access to 142 (None / View / Plan) only — opened IN PLACE under Outgoing, one
    opened row at a time. Give him View of 142, Save. Where is he now — still under 149's Outgoing with a View mark,
    moved to "From other squadrons", or both? He must show once, the open row must not vanish mid-save without a word,
    and the counts still add up. Same on Heron under Incoming. Then the D3167 guard: with Harrier's row open, another
    admin (SECOND DEVICE or tab) changes his access, or his posting out is undone so he moves from Outgoing to People —
    Save. EXPECTED access change → "…row changed while it was open…"; a posting change alone (not sign-in or access) →
    Save goes through (D3168) and the row is still open wherever he now stands. L42: change-and-put-back by the other
    admin.
50. **Search with the fold (D2647, D3084, D3086).** Type a string matching only Heron: EXPECTED 149's fold opens on the
    match (if folded), showing — which headings? Only "Incoming" with Heron, the People and Outgoing small headings hidden
    as groups with no match (D2647), counts whole or matched **[READING]**. Clear: fold back to how he left it (folded
    if he had folded it), the three headings back. Type a string matching nobody in 149: no fold, no orphan "Outgoing · 0".
    Type a string matching an open holder's row: it follows him to "From other squadrons" with his unsaved pick and comes
    back under the right small heading (People/Outgoing/Incoming) once cleared (D3084).
51. **Filter ticks with the fold (D3085).** Tick a seat that hides Harrier (the only Outgoing man of 149). EXPECTED per
    the page's rule: the small heading stays with its whole count and "Nobody matches." under it — or the fold follows a
    different rule **[READING]**; "Filter · 1" lit. The role tick "Plans 149" while looking at 149's fold.
52. **The small headings as controls (door check, L3).** Tap/click "Outgoing · 1" inside the fold: does it fold? If it
    does: again to open, state kept across a squadron pick and a reload, its ▸/▾ drawn; if it does not: no pointer hand,
    no focus ring, no dead press tint on a phone (L30). Tab through the fold with keys: order People → Outgoing →
    Incoming rows; focus ring not clipped at the column foot (L41).
53. **THE JUMPS MUST NOT MISTAKE THE FOLD'S HEADINGS FOR THE PAGE'S OWN.** Hunter, 142 with its own Outgoing and
    Incoming, 149's fold open. Press the jump "Outgoing": EXPECTED lands on 142's own Outgoing, that heading flashes
    white — never 149's small "Outgoing". Now a case where 142 has NO Outgoing of its own but 149's fold has: the
    "Outgoing" jump is as it is with the fold shut (absent/greyed as before) and a press goes nowhere near the fold.
    Jump counts under "Users" (People · n, Outgoing · n…) are 142's, unchanged by opening any fold. Scroll with the fold
    open so its "Outgoing · 1" sits at the stopping line: lit jump is "From other squadrons" (D3103), not "Outgoing".
    PC left column and the phone's four jumps. L11, L40.
54. **Fold opened at the page's end (L17, L24, L27, L39).** At the very foot press "▸ 149": the heading pressed stays
    where the finger is (a control tapped must not move), the list grows downward, page no wider than the window, the
    lit jump right. Press again to fold while scrolled deep into 149's list: where does the page land — not a blank
    screen below the foot, not a jump to the top; the pinned search row solid. Open 149 and 150 both; fold 149 while
    looking at 150's Incoming. Phone: flick to the foot and back.
55. **Measure the fold's lists (L9).** Every kind of row inside People / Outgoing / Incoming of a fold: pilot, WSO,
    ground crew, a SANS man, a master admin, a man with no sign-in (grey dot), a suspended sign-in (red), a View holder,
    a Plan holder, a long callsign + a long name + a tag on the phone at 402 (the tag not pushed off, the name
    ellipsed, one line a row). Dots and tags line up with the rows of the page's own lists; D3170's kept gap before the
    "posting in" tag is the only allowed difference from the drawing.
56. **Who sees the folds, and which (roles × squadrons, D2630).** Hunter (142): folds 149, 150. 149's admin: 142, 150.
    The 150 admin with View 142 / Plan 149: opens 142's fold (View) and 149's (Plan) — rows open or not as his rights
    say, the same layout in both. Saber picking each squadron in turn: the picked one is the page, the other two fold.
    A squadron's fold seen by someone with NO rights there: heading and names as D3128, rows give only access. Nobody
    sees a fold for the squadron picked.
57. **Zoom and sizes (§7.0, L11, L31).** PC at 125% real scaling 1536; a window just above the phone split (~830); 2560;
    Ctrl-zoomed out; phone 402; phone landscape. The three small headings and tags hold; no sideways scroll.
58. **Archived, deleted and already-run men of 149** never appear under the fold's Outgoing; a man posted out as SANS
    whose date has passed is in People (still 149's), not Outgoing; a man whose posting waits for "the last admin"
    (D306) past its date — shown how? (He is still there: People or Outgoing with a past date? picture it. **[READING]**)

---

## C. The jumps on the other Admin pages — D3169

List the other Admin pages from the left column by reading it on screen (every one — Squadrons, Display, Data, Logic,
and whatever else it holds; L12, L14: from the screen, not memory). C-scenarios run on EACH page × EACH of the four jumps.

59. **The ruled example.** Hunter, PC. Users: type "cinc". Press Squadrons. EXPECTED: under Users, People / Outgoing /
    Incoming / "From other squadrons" all pressable — none grey (compare `c82-asbuilt` where three were grey;
    `c82-other-d.png`). Press each in turn (returning to Squadrons with "cinc" re-typed each time). EXPECTED: Users
    opens AT that group — its heading at the stopping line under the pinned search row, not under it (L5, L34, L37) —
    the search box EMPTY, the whole list back, that jump lit, the heading's white flash seen (L22: read the pixels).
60. **Search that matches nobody** ("zzzz") and one of only spaces, then each page, each jump: same EXPECTED. On return
    no "Nobody matches." left on screen.
61. **A group that is truly empty** (142 with nobody leaving): on the other pages its jump is as it is on Users with no
    search (absent or grey — unchanged), search or no search. D3169 un-greys only what the SEARCH greyed. Then post a man
    out on the Leave War and go straight to Admin → Squadrons WITHOUT visiting Users: the "Outgoing" jump is there with
    the right count and lands right (L10, L46).
62. **On Users itself nothing changed.** With "cinc" typed on Users, the jumps with no match are still grey and a press
    on a grey one does nothing (no scroll, no clearing of the search, keys not stolen). D3169 is about the other pages.
63. **A Filter tick left on, no search** → other page → each jump. D3169 names the search only. EXPECTED **[READING]**:
    ticks kept ("Filter · 1" lit) and the group shown with "Nobody matches." (D3085) — or cleared like a bell landing
    (D3005). Picture and name. Then a tick AND a search together.
64. **An open row with unsaved picks + a search, then away, then a jump.** Open Rune's row, pick Plan, do not save; type
    "run"; go to Display (does the guard rail's note speak? D2814); press the jump "Incoming". EXPECTED: search cleared;
    Rune's row still open with his unsaved pick (D3084-style: never lost silently); the page stands at INCOMING (the
    jump pressed), not scrolled to the open row (D3098's "a cleared search scrolls to an open row" must not win over the
    jump — or if it does, say so) **[READING]**.
65. **A half-typed "+ Add a person" form + a search, away, jump (D3095).** EXPECTED the form still as typed; with the
    form open the list under it is hidden — so what does "opens Users at that group" show? No blank page, no lit jump
    pointing at nothing.
66. **"Waiting for access" requests present + search, away, jump "People":** People's heading lands under the pinned
    row correctly with the requests above it.
67. **The "Users" entry itself, not a jump.** With "cinc" typed, go to Squadrons, press "Users" (the entry). EXPECTED
    as today — the search kept (only a JUMP clears it) **[READING]**; then the jumps on Users are grey again by the
    search. Make sure this does not look like a fault next to 59.
68. **Quick presses (L45, L51, L52).** On Squadrons: press "Outgoing" then "From other squadrons" 200ms apart; press
    "People" twice; press a jump whose group is already at the stopping line once Users opens (a press that moves
    nothing — white flash still within 1.5s); press a jump, and during the glide scroll the wheel. EXPECTED the last
    press wins, one flash, lit jump settles on it, search empty, no half-cleared list (rows filtered but box empty).
69. **Squadron picked on the other page, then a jump.** Type "cinc" on 142's Users → Squadrons → pick 149 in the top bar
    → press "Incoming". EXPECTED 149's Users at Incoming (Heron), search empty, jump counts were already 149's before
    the press. Then with 150 (no Incoming): as 61.
70. **Nothing in the left column moves (D3104).** Going Users → each page → back, measure the four jumps' boxes: same
    place and size on every page, pressable or not; pointer hand and hover on the other pages now that they press;
    keyboard: Tab reaches them on the other pages and Enter does the same as a click; focus lands sensibly in Users
    after (L36).
71. **Reduced motion on** (the phone's/PC's setting): the jump from another page lands at once, right place.
72. **Phone, 402.** The other Admin pages carry no jumps on a phone (they live under the search on Users). Confirm:
    type a search on Users, go to another Admin page and back — search kept, the phone's four jumps greyed by it as
    before, nothing cleared by merely returning. And the in-between window: PC window dragged narrower than the split
    while on Squadrons with a search typed, then wider again — the jumps come back pressable (L40).
73. **Reload on another Admin page** with a search that had been typed in Users: after reload the jumps pressable, a
    press lands right (the search does not survive a reload anyway — confirm nothing half-remembered greys them).
74. **Roles.** The 150 admin with View 142 / Plan 149, picking 149: the jumps under Users on other pages reflect 149's
    groups as HE sees them and press through; a page he cannot open is not in his column at all.

---

## D. Picking another squadron; the opened row under the search — D3222 (D3103)

75. **Picked while Users is scrolled to its end (brief; c75).** Saber, PC, 142's Users at the very foot ("From other
    squadrons" lit). Pick 149 in the top bar. EXPECTED: the lit jump is the one for what is IN VIEW (D3222, D3103) — if
    the builder opens 149's Users at its top, "People" lit and People's heading visible under the pinned row; if it
    stays at the end, the end's jump lit. Never "People" lit over the last groups, never a jump lit for a group 149
    does not have. Picture on the first frame after the pick and at rest (L10).
76. **Picked from the middle, from the top, and with the page unable to scroll** (150: one person — every group on one
    screen: which jump is lit when everything is in view? the same one before and after the pick; L11, L52).
77. **Round the three and back, fast:** 142 → 149 → 150 → 142 within two seconds, Users scrolled deep. EXPECTED the page
    settles on 142, lit jump true to the view, no glide still running from an earlier pick, no hold left from a jump
    pressed just before the pick (press "From other squadrons", pick 149 mid-glide). L49, L51.
78. **Pick the squadron already picked:** nothing moves, nothing re-lit.
79. **Picked with things in hand:** (a) a search typed — kept or cleared? the lit/grey jumps must match the new list;
    (b) a Filter tick "Plans 149" on, then pick 149 — the tick's meaning; (c) a row open, unsaved — the guard rail's note
    (D2654, D2814) and, if he goes on, no row of the old squadron left open in the new page; (d) "+ Add a person" half
    typed; (e) 149's fold open at 142's foot, then pick 149 — 149 becomes the page, folds are now 142 and 150: 142's fold
    shut (not "inherited" open), and back at 142 is 149's fold as he left it?; (f) a fold's row open (Harrier's short row)
    then pick 149 — his row is now a full row under Outgoing: open or shut, but not a short row on his own page.
80. **Picked from another tab.** On the Leave War pick 149, then open Admin → Users: at its top, People lit. Pick on
    Admin → Squadrons then press a jump (69).
81. **Phone, 402, WebKit.** Users flicked to the foot, pick 149: the pinned search row and the row of jumps solid, the
    lit jump true, page at the top or where ruled; flick to the foot again (L24); the picture on the first frame.
    Phone zoomed so the jumps stand two rows of two (D3302): same.
82. **A row opened half under the pinned search row (c81).** Hunter, PC. Scroll so Rune's row is cut by the foot of the
    pinned band (name half hidden); click the part that shows. EXPECTED: it opens and the page slides just enough that
    his name row shows whole under the band (measure: the row's top ≥ the band's foot, L47), smoothly, once. Do it in
    EVERY list a row can be opened in: People, Outgoing, Incoming, "From other squadrons", inside 149's fold (each of its
    three parts), the Archived fold, a "Waiting for access" request. PC and phone (the phone's band is taller — search
    row + jumps). L5, L12, L25.
83. **The same, when another row is already open ABOVE it.** Open a row near the top (≈300px taller), scroll down so a
    lower row is half under the band, click it: the upper row closes, the page shrinks above the pointer. EXPECTED the
    clicked row ends open with its name showing under the band — not shot off the top, not left half under, not sliding
    twice (L39 — the browser's own anchoring). And an open row BELOW it closing: no movement needed, none made.
84. **A row fully in view:** opening it moves nothing (a control tapped must not move). A row cut by the SCREEN'S FOOT:
    whatever it did before, unchanged; its Save reachable. The LAST row of the page, half under the band when the page
    is at its end: opening it makes the page longer — name shows.
85. **The band does not pass a click through (L15, L38).** Click on the pinned band exactly where a row lies under it:
    EXPECTED nothing opens. Click 2px below the band's foot on a sliver of a row: opens and slides.
86. **Quick taps on the cut row:** double-click (opens then shuts?) — no slide left running after it shuts; open it and
    at once wheel/flick the other way — the slide gives way to the hand, does not fight it (L45, L49); open then press a
    jump mid-slide — the jump wins.
87. **Keys.** Tab to a row hidden under the band (L34, L35, L38): the focused row comes clear of the band; Enter opens
    it, name showing. Then Tab into its first box: not under the band.
88. **Phone: the opened row's box and the keys (L5, L28, L47).** Open a cut row by touch (real touch, no script scroll
    first), name slides into view; tap its sign-in box: with the keys up the box is above the keys AND below the band,
    Save reachable. Pinch part-way down the list (L13): the band stays solid, rows do not show through.
89. **The slide and the lit jump.** A row opened at a group boundary (the first Outgoing row, cut by the band): after
    the slide the lit jump is true to what is in view (D3222); no white flash (nobody pressed a jump).
90. **Rows that open by themselves:** a bell tap landing on a man (D3005), a cleared search scrolling to an open row
    (D3098): his name is clear of the band there too — the same rule, not a second one.
91. **Zoomed out / wide / narrow desktop (L11, L31):** 82 and 75 again at Ctrl-zoom-out, at 2560 and at ~830 wide.
92. **HIS OWN iPHONE (L6, L7, L21).** The slide (82) and the pick-while-scrolled (81) move the page under Safari's own
    scrolling, bounce and bar: a test browser proves what the app asks for, not what his phone does. Put on his look
    card: on his iPhone, flick Users to the foot, pick 149; then open a row half under the search — is the name clear,
    does anything jump? Ask for a recording if it looks wrong.

---

## E. As built — one touch each so "nothing to build" is seen, not assumed (D3167, D3168, D3170)

93. D3167: Saber undoes Osprey's View of 150 with Osprey's row open and View of 142 picked → Save stops with the note;
    and the change-and-put-back case (Undo then Redo, row open throughout) → Save still stops (L42).
94. D3168: on a row in another squadron's list (now possibly under the fold's Outgoing/Incoming — new places, L25), a
    rename by his own admin meanwhile does not stop the Save; an access change does.
95. D3170: the four kept spacings are the only differences the drawing check reports on Users after this build; the
    fold's new small headings add none unruled.

---

## F. Plain-user round (D1557) and what a builder would not think of

96. **The everyday task, end to end.** Hunter hears "Harrier's going to 149 next month". He opens Post out expecting
    "Transfer": only three chips, Overseas lit. He tries to un-pick it (taps it — nothing). What on the sheet tells him
    what to do for a move? (D3164: a move waits for Transfer.) Record what a person would most likely pick and what that
    does to the man (Overseas archives and suspends him; SANS keeps him flying with us; Delete removes him). No fault to
    find — but picture it for his look: this is the consequence of the ruling he will meet first.
97. **History / change log words.** After a chip change on an existing posting, and after the refusal sentence, read
    the change history and every bell line: nothing says "none", "nothing else", "undefined" or an empty outcome. L33.
98. **Export / print / PDF of the Leave War or the people list** with a stored none and with each outcome: prints as on
    screen (L18 — name how the result is seen).
99. **The practice data itself.** After "Clear"/reset of the demo data (D22, D2616), no posting in the fresh seed has no
    choice (the seed is "new data": a none there WOULD be a finding, D56's second test) — check every seeded posted-out
    man's sheet shows one chip lit, in 142 and 149.
100. **Posting in is untouched.** The Post in sheets (one-day ⋯ → Post in, drag → Post in, a pre-joining day) have no
     chips and behave as before; ⋯ still lists Attach, Other, —, Post out, Post in (D3036). Member: Attach only.

---

### Lessons of §7.11 — where each is covered, or why not
L1: 1–5, 17–23, 40–42 (state × reading). L2/L20: 3, 28, 29, 68, 77, 86. L3: 1, 4, 27, 52. L4: 8, 9, 32. L5: 26, 59, 82,
88. L6/L7/L21: 92 (his iPhone). L8: 40, 59, 95 (drawings c84, c82, c81). L9: 6, 55. L10: 5, 16, 46, 61, 75. L11: 53,
57, 76, 91. L12: 1–4 (every door), 59 (every Admin page), 82 (every list). L13: 88. L14: the boxes on these surfaces
(search, sign-in boxes, the date box) in 31, 87, 88. L15: 54, 85, 88. L16: 14, 17, 30. L17: 54. L18: 98. L19: 2, 5, 27.
L22: 1, 6, 59. L23: 44, 49. L24: 54, 81. L25: 8–11, 42, 82, 94 (every place the thing can be put). L26: 82–83 (where
the row ends, not that it scrolled). L27: 54, 70. L28: 26, 88. L29: 34, 45. L30: 1, 52. L31: set-up, 57, 91. L32: every
**[READING]**. L33: 38, 97. L34/L35/L38: 59, 85, 87. L36: 70. L37: 59 (measure against "at that group"). L39: 54, 83.
L40: 53, 72. L41: 52. L42–L44: 49, 93. L45/L49/L51/L52: 68, 76, 77, 86. L46: 46, 61. L47: 82, 88. L48: 37, 45.
L50, L53, L54: for the tests and the code read, not a walk scenario — the host names the test. Not applicable here:
L18 beyond 98, and the gesture-model lessons 7 and 21 beyond the ask in 92.

### Needs a second device (or a second signed-in tab): 33, 49 (its guard part), 93 (if by another admin).
### Needs a date past midnight: 34, 45 (and 37's "today" boundary is cheaper by setting dates than by the clock).
