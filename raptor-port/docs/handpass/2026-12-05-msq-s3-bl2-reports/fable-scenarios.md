# BL2 — Admin → Display, "Squadron colours": walk scenarios (fresh, blind Fable designer, 5 Dec 26)

Branch `claude/msq-s3-bell-next`, commit `e06c78840` (the build `b2954f87d`). Designed from the brief
`raptor-port/docs/superpowers/briefs/2026-12-05-msq-s3-bl2-scenario-brief.md`, the full rows D2639, D2640, D2649, D2652,
D2730, D2731, D3327, D3328, D3339, D3071, the plan's §19.13 and §21.3, the step-0 read's F2, F6–F8, F12, the item
[MSQ-S3-BELL], and the three approved drawings (opened and looked at). Source was read only to name real controls
(`ui/DisplayPanel.tsx`, `state/displaycolours.ts`, `state/sqncolour.ts`, `ui/topbits.tsx` `BellPreview`, `ui/AdminPage.tsx`,
`state/bellsqn.ts`, the seeds in `state/accounts.ts`). No file in the repo was changed.

**Blindness.** HANDOFF.md was not opened. No handoff block reached my context. The folder this report is written into
already held one file when I made it; I counted it without listing its name and did not open it.

**Sign-ins (the demo's seeds).** `ad`/`a` Saber (142, master admin) · `ad2`/`a2` Hunter (142's admin) · `ad9`/`a9`
Kestrel (149's admin) · `us9`/`us9` Osprey (149's member) · `us`/`us` Ranger (142's member). The demo holds 142 and 149
only: a third squadron ("150") is made by Saber with Admin → Squadrons → "+ New squadron". **Set-up the walker must
check first:** whether Hunter already holds Plan of 149 in the seeded world; if not, Saber gives it on Admin → Users
(149's page) before any Hunter scenario. Saber's 149 (and 150) start switched OFF under Show (D2198) — that is itself a
scenario (S6).

**Sizes.** Desktop 1536×864 (his PC at 125%). Phone 402×874, WebKit.

---

## A. Where the sign and the gesture should exist (the roll-call the scenarios are cut from)

| Thing | Where it must show / work | Where it must NOT |
|---|---|---|
| The entry "Display" / "Squadron colours" | foot of Admin's list — desktop left column under Data, phone list's last card (D2640; drawings) | for Kestrel, Osprey, Ranger; for Hunter once his Plan ends (D2731 Q1) |
| A squadron's row (number in its box + round swatch) | every squadron of his Show row, home first then by number, on or off (D2731 Q2, Q3b; D2730 Q1) | a squadron he only holds View of; a squadron undone away |
| His saved colour | the real bell's line numbers; a named man's home number in a line; the real Show buttons (on); the preview's lines and Show row; the Display row's box and swatch (D2638, D2652 N1 a, N2 a) | Help's report numbers (D2731 Q6), the sign-off boxes and Signed line, Admin → Users' numbers and headings, Admin → Squadrons, the "149 ▾" schedule pick, a member's bell (grey, D3327), another person's bell, an off Show button (plain grey, D3327), a one-squadron bell (light blue button, no numbers, D3327) |
| The slide before Save | the open row's box + swatch, the slider handles, the preview (D2652 N2 c) | the real bell, any other person, anything after Escape/close |
| The write | his own row only, one command, never an Undo step (D2731 Q3d; plan "How it is kept") | the change history, anybody's bell as a new line, the Undo/Redo list |

---

## B. The scenarios, ranked (most likely to find a fault first)

### S1 — The preview must be a look, never a control (the least-shared surface)
**Who / device:** Saber (142's master admin), phone 402×874 WebKit; repeat on desktop.
**Steps:** Bell → under Show switch 149 on, so both are on and at least one line of each squadron is listed; note which lines are unread and whether the bell is lit. Close the bell. ☰/Admin → Display. In the Preview: tap the "149" Show button; tap a bell line; tap the unread dot; on desktop also click each, hover a line, and Tab through the whole page counting stops.
**EXPECTED:** nothing happens — the preview is "a look, never a control" (reading (b), on D2639; the drawing shows a copy of the bell). The real Show switch for 149 is still on when the bell is reopened; no page change; no line marked read; Tab never lands inside the preview.
**Disproves:** the real bell's 149 turns off (or a line's page opens, or the lit bell goes out) after a tap inside the preview; a Tab stop or a focus ring inside it; a hover highlight or pointer cursor on its lines or buttons on WebKit.

### S2 — Opening Display must not put his bell out or mark anything read
**Who / device:** Hunter (142's admin, Plan of 149), desktop.
**Steps:** As Saber, do something that rings Hunter's bell for both squadrons (e.g. give/re-give Plan of 149; add Hunter to a duty on 142). Logout. Sign in as Hunter: bell lit, count noted, do NOT open the bell. Admin → Display. Stay 10 s. Leave to Edit Schedule.
**EXPECTED:** the bell is still lit with the same lines unread; the preview shows them with their blue dots (unread dot stays the app's blue — D2638). Drawing the preview is not a look at the bell. Source: D2639 "preview"; the bell's seen rule (noticeLive / "Mark all read").
**Disproves:** the bell goes dark, or the dots are gone in the preview or the real bell, merely from visiting Display.

### S3 — Logout with a slide open, the next admin on the same PC
**Who / device:** Hunter then Saber, desktop; repeat Hunter → Kestrel → Saber.
**Steps:** Hunter: Admin → Display → press row 149 → drag Colour to green (do not Save). Top-bar/☰ Logout straight from this page. Sign in as Saber → Admin → Display.
**EXPECTED:** Saber's page opens with every row closed, 149 in Saber's own colour (gold start, or his own saved), Save not on screen; nothing of Hunter's slide survives (D2652 N2 a "his alone"; reading (c)). Also RECORD which Admin page Saber lands on (Users or Display) — no ruling says.
**Disproves:** row 149 is open on Saber's screen showing Hunter's green with Save lit — one press would save Hunter's slide as Saber's; or Saber's 149 swatch is green anywhere.
**Second leg:** Hunter on Display → Logout → Kestrel (no entry; RECORD the page Admin shows him) → Logout → Saber: RECORD whether Admin jumps straight back to Display by itself.

### S4 — "His alone": the other man's bell (and the trap in the promise's own example)
**Who / device:** Hunter, Saber, Kestrel; desktop.
**Steps:** Hunter: Display → 149 → Colour to green → Save. Open Hunter's bell: 149 lines' numbers, "149" Show button, the "142" after a name. Logout. Saber: bell with 142 and 149 both on. Logout. Kestrel: bell.
**EXPECTED:** Hunter: 149 green on every 149 line's number and on the Show button (D2638: the same colour as the Show button); Saber: 149 still gold (D2652 N2 a). Kestrel's bell shows one squadron, so no number at all and a light-blue button (D3327) — "Kestrel still sees 149 gold" cannot be seen on his bell as the demo stands; to see it, Saber first gives Kestrel Plan of 142, then Kestrel's two-squadron bell must show 149 gold.
**Disproves:** any green 149 on Saber's or Kestrel's bell or Display; Hunter's Show button and his line numbers in two different greens.

### S5 — Every place the colour must show after Save, in one pass
**Who / device:** Hunter, desktop then phone.
**Steps:** With both squadrons on and a "Given Plan of 149" line naming Hunter (number 149 first, "Hunter 142" after the name), a 142 line, a 149 line, one of them read and one unread: Display → 142 → slide to a clear purple → Save. Look at: the Display row 142 (box and swatch); the preview's 142 line numbers, its "142" after Hunter's name, its "142" Show button; then open the real bell: the same three places.
**EXPECTED:** all six places the one purple, at once, without a reload (D2638; D2652 N1 a — the home number after a name wears its colour too; N2 c). A read line keeps its number's colour; the unread dot stays blue. The row stays open after Save and Save greys (reading (d)).
**Disproves:** the home number after the name still orange while line numbers are purple (the missing call site most likely here); the real bell needing a reload; a read line going grey.

### S6 — Squadron switched off under Show: the row keeps its colour, the real bell stays grey, and what the preview claims
**Who / device:** Saber, desktop.
**Steps:** Fresh sign-in (149 off by default — D2198). Admin: is "Display" in the list at all? Open it: is 149 listed? Press 149, slide to green, Save. Open the real bell.
**EXPECTED:** entry present ("can show", not "shows" — D2731 Q1/Q2, the plan's reading); 149 listed with its colour though off (Q2, Q3b); Save works. Real bell: "149" button plain grey, "142" the app's light blue, no numbers on lines (D3327). Then switch 149 on in the real bell: its button and numbers are the saved green at once.
**RECORD exactly:** what the preview shows meanwhile — the build draws 149's button as ON and green, and numbers on the lines, while his real bell shows neither (reading (b)). Picture the preview beside the real bell.
**Disproves:** no entry or no 149 row while 149 is off; the real off button coloured; the colour lost when 149 is switched back on.

### S7 — Reading (e) and the missing way back: the drawn blue (150) once a slider is touched
**Who / device:** Saber, desktop. Set-up: Admin → Squadrons → "+ New squadron" 150 (third made → the drawn blue).
**Steps:** Display → press 150. Before touching anything: where does the Brightness handle sit, what colour is the handle, is Save grey? Press → once on Colour (keyboard), then ← once. Look at the row's blue and the Brightness handle. Save.
**EXPECTED (reading (e), RECORD):** untouched, 150 keeps the approved blue (D3327 "150's approved blue stays"). After one hue step the build lifts the brightness to the dark end — RECORD how far the blue visibly changes from a one-step nudge of the *Colour* slider, and that stepping back does not restore it; Save is lit although the hue is where it began.
**The missing thing to RECORD:** with Reset not built, can Saber ever get the approved blue back after saving? (The slider's dark end sits above it.) Try: drag Brightness fully left; compare with the drawing's blue.
**Disproves the build's claim "keeps its colour until he moves a slider":** the row or swatch differs from the start blue merely on opening.

### S8 — Slide there and back: Save's grey rule and silent drift
**Who / device:** Hunter, desktop (keyboard) and phone (finger).
**Steps:** Open 149 (gold). → on Colour ×5 then ← ×5. Is Save grey again? Is the swatch the starting gold exactly (compare with row colour before opening, by picture)? Then drag Colour all the way through blue/violet and back to the gold position: is Brightness where it started?
**EXPECTED:** RECORD. Reading (d) says "Save greyed until a slider has moved the colour": if the colour is back to the saved one, Save should be grey. The build clamps brightness while the hue passes through dark hues and does not give it back.
**Disproves (d) as stated:** Save lit with the swatch looking unchanged; or a Save of "the same" colour that shifts the real bell's gold by a shade. A handle that jumps a step at the moment of Save.

### S9 — Undo and Redo straight after a Save
**Who / device:** Saber, desktop.
**Steps:** On Edit Schedule make one small change (a remark). Admin → Display → 149 → slide → Save. Look at the top bar's Undo/Redo (lit? hover name). Press Undo once. Press Redo.
**EXPECTED:** Undo takes back the remark, never the colour; the colour stays saved; the Undo hover never names a colour; Redo restores the remark (D2731 Q3d — saving a colour is not an Undo step). With no earlier change in the sitting, Undo stays grey after Save.
**Disproves:** the colour reverts on Undo; Undo lit only because of the Save; Undo/Redo refused or stuck after a Save; the remark's Undo also dropping the colour.

### S10 — A squadron made with "+ New squadron", then undone away, with a colour saved for it
**Who / device:** Saber, desktop.
**Steps:** Admin → Squadrons → "+ New squadron" (150). Admin → Display: is 150 listed, last, in a colour neither orange nor gold? Press 150 → slide → Save. Leave its row OPEN with a second, unsaved slide. Top bar Undo (takes back the squadron, the colour Save being no step).
**EXPECTED:** 150 arrives on a colour of its own (D2652 N2 b; D3328 — the one it was made with), listed after 149 (by number). On Undo the row and its open sliders go without error; the preview loses its 150 button; no blank page.
**Then RECORD:** (a) Redo → is 150 back in Saber's saved colour or its start? (b) Undo again, save a new colour for 149, Redo → what colour is 150 now? (the build drops the saved colour of a squadron no longer there at the next Save — the answer changes with whether he saved in between). (c) Is the Undo of the squadron refused or the next Save refused in any of these orders — any "Blocked:" note or "Not saved" band, word for word.
**Disproves:** a Save refused after the Undo; a crash/blank Display; the Undo of "+ New squadron" refused because a colour was saved.

### S11 — A fourth squadron: order by number, not by making
**Who / device:** Saber, desktop.
**Steps:** With 142, 149, 150 present, make "145". Display.
**EXPECTED:** rows read 142 · 145 · 149 · 150 (home first, then by number — D2730 Q1); 149's and 150's colours have not shifted (F3/D3328); 145's colour differs from all three; the preview's Show row is in the same order as the real bell's Show row.
**Disproves:** 145 last; 150 no longer blue; two rows one colour; Display's order differing from the real Show row's.

### S12 — Plan taken away while Display is open
**Who / device:** Hunter (tab A) and Saber (tab B, same browser, if the demo store is shared between tabs; else by Logout — say which was used), desktop; repeat on the phone drilled into Display.
**Steps:** Hunter on Admin → Display, row 149 open with an unsaved slide. Saber on Admin → Users removes Hunter's Plan of 149. Back to Hunter's tab (or sign in again as Hunter and open Admin).
**EXPECTED:** the "Display" entry is gone from Hunter's list (D2731 Q1) and no colours page is left on screen. RECORD exactly what replaces it (the build falls to Users) and, on the phone, whether he is left drilled into Users or back on the list; RECORD that no note says why. Hunter's bell now shows one squadron: no numbers, light-blue-less single state as D3327.
**Then:** Saber gives Plan back. RECORD: does Hunter's Admin jump back to Display by itself; is his earlier saved green for 149 still his.
**Disproves:** an empty "Display" page with a heading and nothing on it; the entry still listed; an error; Hunter still able to press Save for 149.

### S13 — Plan given while Admin is open: the entry arrives; home first for a 149 man
**Who / device:** Kestrel (149's admin), desktop.
**Steps:** Kestrel: Admin — list ends at Data, no Display. Saber gives Kestrel Plan of 142. Kestrel: Admin again.
**EXPECTED:** "Display / Squadron colours" now at the foot (Q1). Its rows read **149 then 142** — home first, though 142 is the lower number (D2730 Q1) — and the preview's Show row "149 142".
**Disproves:** 142 listed first; entry missing until a reload (RECORD if a reload is needed).

### S14 — Who never sees it
**Who / device:** Ranger (142's member), Osprey (149's member), Kestrel (149's admin, one squadron), each on desktop and phone.
**Steps:** Each signs in and looks for Admin and for "Display" (top bar names, ☰ menu). Kestrel opens Admin and reads the whole list.
**EXPECTED:** members: no Admin (or its "Admin tools are for schedulers…" line) and no Display; Kestrel: list ends at Data — no Display card at all (D2731 Q1; D2652 N2 e).
**Also:** Saber gives Hunter **View** of 150 (not Plan): Hunter's Display must still list only 142 and 149 (View never shows a squadron's bell lines — D2191 via §19.13).
**Disproves:** an entry for Kestrel; an empty Display page; 150 listed for a View holder.

### S15 — Saber in the member view
**Who / device:** Saber, desktop and phone.
**Steps:** Save a colour for 149 with 149 on. ☰ → "Switch to the member view". Look for Admin/Display; open the bell.
**EXPECTED:** RECORD exactly — no ruling says whether the member view keeps his colours on his bell or the entry. Then with Display open and a slide unsaved, switch to the member view and back: RECORD whether the slide survives.
**Disproves (if seen):** Display reachable in the member view with Save working while Admin is otherwise hidden; a crash.

### S16 — The squadron pick at the top with a slide open (RECORD only — card 124)
**Who / device:** Hunter, desktop and phone.
**Steps:** Display → 149 open → slide (unsaved). Press "142 ▾" → pick 149.
**EXPECTED:** RECORD only: does the pick go through, any note, is the row still open with the slide, is Save still lit, and does Save then work; is Display still in Admin's list on 149 and do the rows still read 142 first (his home, not the squadron in view). Then pick back to 142.
**Disproves (a fault whatever he answers):** a "Blocked:" note (D2825 dropped every refusal); the page showing another person's or the squadron-in-view's colours; rows re-ordered with 149 first.

### S17 — A bell line's tap with a slide open
**Who / device:** Hunter, desktop.
**Steps:** Display → 149 open, slid, unsaved. Open the real bell (over the page) → tap the "Given Plan of 149" line (opens Admin → Users at the row — D2730 Q4). Return to Admin → Display.
**EXPECTED:** the tap goes through, no note; back on Display every row is closed and 149 wears the last saved colour (reading (c): leaving the page drops the slide).
**Disproves:** the row still open with the old slide and Save lit after the round trip; the bell tap refused.

### S18 — Reading (c), each of its four doors, and the one it does not name
**Who / device:** Hunter, desktop.
**Steps:** For each: open 149, slide to green, then — (1) Escape; (2) press row 142; (3) press row 149 again; (4) press "Users" in Admin's list and come back; (5) **not in the reading:** press the top bar's "Edit Schedule" and come back to Admin; (6) reload the browser.
**EXPECTED:** after each, 149 is gold everywhere (row, preview, real bell), no note raised, nothing saved. After (1) the keys are back on row 149 with the cyan ring. RECORD (5) and (6) word for word — whether Admin reopens on Display and whether the row is still open with the slide.
**Disproves:** any door leaving green on the real bell; (5) keeping the open slide while (4) drops it — two leaves behaving differently.

### S19 — Reload and a fresh sign-in keep the saved colour
**Who / device:** Hunter, desktop, then the phone size in the same browser profile.
**Steps:** Save green for 149. Reload. Logout, sign in again. Open bell and Display.
**EXPECTED:** green in every place of S5 (plan V40: "after Logout and sign-in Hunter's is still green").
**Disproves:** gold after reload or re-sign-in; green on Display but gold on the bell.

### S20 — Keyboard only, end to end
**Who / device:** Saber, desktop.
**Steps:** Tab to Admin's "Display" → Enter. Tab to row 149 → Enter (and Space). Tab → Colour: ←/→, Home, End, PageUp/PageDown. Tab → Brightness: same, and hold ← at the dark end, → at the pale end. Tab → Save → Enter. Then press Escape **while the keys are still on the (now grey) Save**. Tab on.
**EXPECTED:** every stop wears the cyan ring (D1646); the row and preview follow each key press; Save works from the keys; Escape closes the row and returns the keys to row 149 (the keyboard rule — design guide §2; DisplayPanel's own comment). Tab never enters the preview.
**RECORD:** where the keys are after Save (the button they were on is now disabled) and whether Escape and Tab still work from there on Chromium and WebKit.
**Disproves:** Escape dead after a keyboard Save; focus lost to the page top; a slider that cannot be moved by keys; Enter on a slider doing anything.

### S21 — Escape's order with the bell open over Display
**Who / device:** Saber, desktop.
**Steps:** Open row 149, slide (unsaved). Click the bell (opens over the page). Press Escape once; press again.
**EXPECTED:** first Escape closes the bell only — "Escape closes what opened last" — the row and its slide still open; the second closes the row only if the keys are in it. RECORD what the second does.
**Disproves:** one Escape closing both; the slide dropped by opening or closing the bell.

### S22 — Brightness's two ends, on every surface the colour is read against
**Who / device:** Saber, desktop; phone for the look.
**Steps:** For a yellow, a pure blue and a violet (Colour slider), drag Brightness to its far left, Save, and look at the number: in the open row's card, in a closed row, on a bell line at rest, on a bell line **under the mouse**, on a read line, and on the "on" Show button. Repeat at the far right.
**EXPECTED:** the number reads in every one of those places at both ends, for every hue (D2652 N2 d); no note, no refusal, no warning line at any point (N2 d; D2649).
**RECORD (reading (a)):** at the pale end, can 142, 149 and 150 all set there still be told apart from each other and from the line's white words? (The drawing's pale end runs nearly to white; the build stops at 88%.) Picture three squadrons all at the pale end.
**Disproves:** an unreadable number at the dark end for blue/violet; the handle able to rest on a place where the number does not read.

### S23 — No warning, anywhere, for a colour close to another or to one the app uses
**Who / device:** Saber, desktop.
**Steps:** Save 149 the same orange as 142. Save 150 as near the unread dot's blue as the sliders go; then signed green; warning red; posting amber.
**EXPECTED:** every Save goes through with no line, note, mark or changed button look (D2649 "no need. They can judge."). The unread dot stays the app's blue beside a blue number.
**Disproves:** any warning words; a Save refused; a dot recoloured.

### S24 — Where the colour must NOT go
**Who / device:** Saber, desktop (and Ranger for the member's bell).
**Steps:** Save loud colours (magenta 142, lime 149). Visit: Help's bug-report list (file one from 149 first); a published day's sign-off boxes and "Signed" line with "Hunter · 142"; Admin → Users (headings, "From other squadrons", short rows with a squadron number); Admin → Squadrons; the "142 ▾" Schedules list; the Scheduler Board's bar number; the other squadron's grey "142" badge on a line if one is drawn. Ranger's bell after Saber's saves.
**EXPECTED:** every one of these unchanged — grey numbers in Help (D2731 Q6), plain words in the sign-off boxes, grey in Admin → Users ("Colour is the bell's alone" — plan §19.13); a member's bell keeps the grey number (D3327).
**Disproves:** magenta or lime anywhere outside the bell, the preview and the Display rows.

### S25 — A Save leaves no trace for anyone else
**Who / device:** Saber then Hunter, desktop.
**Steps:** Note Saber's bell count, Hunter's bell count, and the changes window (clock icon on Edit Schedule) list. Saber saves three colours. Re-read all three; then Hunter signs in.
**EXPECTED:** no new bell line for anyone, nothing "new to you" in the changes window, no "N pending" on any published day, no four sign-offs fallen (the colours are his own look — D2652 N2 a; Q3d's spirit). RECORD if a "Saving…" pass shows.
**Disproves:** a history line "Saber changed…", a lit bell, a pending count.

### S26 — The failed-save switch
**Who / device:** Saber, phone and desktop, the app opened with `?savefail` (D1666).
**Steps:** Display → 149 → slide → Save.
**EXPECTED:** the "Not saved — keep this page open" band with Retry under the top bar, the page moved down (D587/D1655; step-0 F6: "A colour Save that failed is 'Not saved'"). **RECORD exactly:** what the row shows now (Save grey as if saved? the swatch green?), what the real bell shows, whether a second squadron can be saved meanwhile, and what a reload shows.
**Disproves:** no band at all while the colour silently is not kept; the band covering the sliders on the phone.

### S27 — Phone: finding it, the layout, the sliders by finger
**Who / device:** Saber, phone 402×874 WebKit.
**Steps:** Admin: the list — "Display / Squadron colours" its last card. Tap → page with "‹" back. Tap row 149. Drag each handle with a finger slowly, then tap the track at a far point, then drag starting slightly above/below the 14px track. Scroll the page with a finger starting on a slider. Check for sideways scroll with the row open. Tap "‹" with the slide unsaved, then re-enter.
**EXPECTED:** as `e3g-p-display-crop.png`: one column, the preview below the colours (D2639; drawings); the open card inside the screen's width, nothing cut at its edges; a finger moves the handle and the row follows; the page never scrolls sideways and does not zoom (D1567); back drops the slide (reading (c)).
**RECORD:** whether the preview is on screen at all while a finger is on a slider at 402×874 (the drawing puts it below — he may be sliding blind), and the handle's and track's tappable height against the app's finger size.
**Disproves:** horizontal scroll or a card edge cut (the open card is drawn 14px past the column's edges); a vertical drag on the slider scrolling the page and changing the colour at once; the slider unusable by touch on WebKit; the top bar covered.

### S28 — Phone on its side, and widths around the two-column switch
**Who / device:** Saber; phone landscape 874×402; desktop windows 820, 821, 1099, 1100, 1536, 1920 wide.
**Steps:** Open Display with 149 open at each width.
**EXPECTED:** from 1100 the colours and the preview side by side, the preview a 360 column as the drawing; below, the preview underneath (reading (f) — RECORD the look at exactly 1100 with Admin's left column present: are the sliders squeezed short?). No clipped text, no overlap, at any width; at 1536 it matches `e3g-d-display-crop.png`.
**Disproves:** the preview overlapping the sliders at 1100–1250; a slider under ~150px long; the open card's edge running under Admin's left column.

### S29 — The drawing check (desktop, phone, the slid state)
**Who / device:** Saber with 142, 149, 150 all on and five lines as the drawing; desktop 1536 and phone.
**Steps:** Compare the built page beside `e3g-d`, `e3g-p` and (149 slid to green, unsaved) `e3g2-d`.
**EXPECTED:** every part in its drawn place, size and colour (D1424, D1494). Known and to be NAMED to him, each with its picture, never passed silently: **no Reset button** (not built — card 123); **no "Mark all read"** in the preview's foot (the drawing has it); the Brightness track's ends (drawn near-black to near-white; built clipped); the DISPLAY title bar; the words "How each squadron looks on your bell. Only you see your colours." word for word (F8); labels "Colour", "Brightness", "Save", "Preview" exactly.
**Disproves:** any difference over ~2px not on that list; the entry's icon or second line differing from the drawing; the open card not raised as one card with the row inside it.

### S30 — The preview with little or nothing on his bell
**Who / device:** Kestrel just given Plan of 142 (few lines), and Saber after "Mark all read"; desktop.
**Steps:** Open Display with (a) no lines at all, (b) only lines of one squadron, (c) only lines about his own account (no number), (d) more than five lines where the newest five are all 142's.
**EXPECTED:** RECORD exactly what the preview shows in each ("Nothing new" and the Show row in (a), per the item's own note). The promise is "a live preview of how his bell will look" (D2639): in (b)–(d) sliding 149 changes nothing but one small button — is the slide's effect visible at all?
**Disproves the promise's sense (the owner's to decide):** a preview in which the squadron being coloured appears nowhere but the Show button, or not at all.

### S31 — One row open at a time; the handle and track tell the truth
**Who / device:** Saber, desktop.
**Steps:** Open 142; open 149 without closing; check only one card is open. In the open row: is the Colour handle at the hue of the swatch on the rainbow; is the Brightness track the colour's own from dark to pale; does the handle's fill equal the swatch at every step; at Colour = far left and far right (both red) is the colour the same.
**EXPECTED:** one squadron open at a time (DisplayPanel's stated design); handle fill, row box, swatch and preview always the one colour (D2652 N2 c "change at once").
**Disproves:** two cards open; a handle whose fill lags a step behind; the handle sitting at the track's left end while the swatch is a colour the track does not contain (S7's blue).

### S32 — Hunter with his own 142 switched off and only 149 on
**Who / device:** Hunter, desktop.
**Steps:** Real bell: switch 142 off (149 on). Display.
**EXPECTED:** entry still there, both rows listed, 142 first (Q2, Q3b). Real bell: no numbers, 149's button light blue (D3327). Save a colour for 142 while it is off; switch 142 on: wears it.
**Disproves:** 142 missing from Display; the page hidden because the bell "shows" one.

### S33 — Admin → Data's clean-ups
**Who / device:** Saber, desktop.
**Steps:** Save colours. Admin → Data: run each clearing control offered (clear old data by date; "Clear edit history…"). Reload. Display.
**EXPECTED:** RECORD exactly whether his colours survive each; no ruling says. (A clean-up that wipes them without saying so is a find to name.)
**Disproves:** n/a — RECORD.

### S34 — Two squadrons' rows after a Save, row order and focus do not move under him
**Who / device:** Saber, phone and desktop.
**Steps:** Press Save repeatedly after alternate small slides (slide, Save, slide, Save ×5). Watch the row, the Save button and the page scroll position.
**EXPECTED:** the row stays open, Save stays in the same screen place, the page does not jump (reading (d); "a control tapped repeatedly must not move" — owner, 2 Sep 26).
**Disproves:** the page scrolling to the top on Save; the card collapsing; the handle hopping a step on each Save.

### S35 — What "starting colour" covers: the same on every screen before any pick
**Who / device:** Saber, Hunter, a brand-new admin made on Admin → Users and given Plan of 149; desktop and phone.
**Steps:** Before anyone saves anything (fresh store, `?fresh=1` if the walk uses it): each opens bell (two on) and Display.
**EXPECTED:** 142 orange, 149 gold for all three, on bell lines, Show buttons, Display rows and preview alike, phone and desktop (D2652 N2 b; D2731 Q3c; D3328).
**Disproves:** a new admin starting on other colours; Display's swatch differing from the bell's button for a never-picked squadron.

---

## C. The builder's readings — each ruled

| | Reading | Ruling | Why |
|---|---|---|---|
| (a) | Brightness's pale end at 88% lightness | **The owner's to decide** | N2 d says "too pale to read"; on a dark panel a pale number still *reads*, so the stop is the builder's idea of "still tells squadrons apart" — a new test he never gave. The approved drawing's track runs to near-white. S22 pictures both. |
| (b) | The preview draws every listed squadron as switched on, and is inert | Inert: **supported** (a preview; the drawing copies the bell; nothing rules a second set of working Show buttons). All-on: **the owner's to decide, leaning contradicted** | D2639's words are "how his bell will look"; with 149 off his bell shows a grey button and no numbers (D3327), and the preview shows the opposite. Q2 says an off squadron "keeps its colours on Display" — the row does that already. Also unruled: the preview holds only lines his bell lists now, so an off squadron's colour shows on one button only (S6, S30). |
| (c) | An unsaved slide is dropped, no note, by Escape, another row, closing the row, or leaving for another Admin page | **Supported in direction** (D2825: half-done work is dropped with no note; step-0 F6), **the owner's to decide in detail** | The reading names four doors; the walk must show the others agree (a top-bar page, a bell line's tap, the phone's "‹", Logout, the member view, a reload — S3, S15, S17, S18). The squadron pick is card 124's. |
| (d) | Save grey until a slider has moved the colour; the row stays open after Save | **Supported** as a builder's choice within the drawing (the drawing shows Save lit beside an unmoved colour, so the grey state is a departure to NAME with its picture — D1424) | S8 tests whether "moved the colour" is true when he slides there and back. |
| (e) | A colour below the dark end (the drawn blue) keeps its colour until a slider moves | **The owner's to decide** | D3327 keeps 150's approved blue; but one nudge of *Colour* changes its brightness, and with no Reset the approved blue cannot be got back after a Save. That collides with D2731 Q3a (Reset "goes back to the starting colour") until Reset is built (S7). |
| (f) | Two columns from 1100 wide, one below | **Supported** by the drawings (desktop beside, phone below — D2639); the break point itself is a look-only choice to show him at 1100 (S28) | No ruling gives the width. |

**The ruled words, and what the build makes each cover (to be said to him):**
- **"shows"** (N2 e) → built as "can show" (his Show row has two or more buttons). Supported by D2731 Q1 + Q2 read together; still the plan's reading.
- **"his bell"** (the preview) → built as his newest five lines plus the Show row, all squadrons forced on, no "Mark all read". Partly the builder's.
- **"starting colour"** → the colour of the squadron's saved slot (D3328). Supported. Not yet coverable: D3331's master-admin change of a start.
- **"every squadron he could show"** → the Show row's list: home, plus Plan squadrons, plus all for a master admin; never a View-only squadron; never one undone away. Supported (D2731 Q3b; D2191).
- **"the colour it wears on his bell now"** (the row) → his saved or starting colour, even when his bell at that moment shows it grey (off) or shows no numbers (one on). A reading nobody named.
- **"Only you see your colours."** → true only if S3 and S4 pass.

---

## D. Explicit negatives — considered, nothing to walk

- **Reset** — not built; card 123 open. Only its absence is recorded (S7, S29). No scenario presses it.
- **A "Blocked:" refusal at a pick** — D2825 dropped every refusal; S16 records the pick only.
- **A screen reader** — none (D3071, D3162). The preview being hidden from one is not checked.
- **A scheduler who is not an admin** — none (D785).
- **A member holding Plan** — I found no door that gives a member Plan and a two-squadron bell; if the walker finds Admin → Users offers it, add one look: does he get Admin and Display. Otherwise nothing to walk.
- **Colours already stored in an older shape, or a stored colour for a squadron long gone** — data already stored, the code correct going forward (D56). Not a finding. (S10 is different: the app does it again to new data.)
- **"The same on every device"** — the demo keeps its store per browser, so two real devices cannot share a saved colour before the database step; walked only as phone-size and desktop-size in one browser (S19, S35).
- **A forged write of another man's colours** — no control on screen can attempt it; it is the security reader's and the unit tests' (V43), not the walk's.
- **A second Display section, or the old "section fold defaults" idea (D161)** — not built, by D2640; only named in the report to him, nothing to press.
- **The fourth-to-eighth starting colours looking alike (D3323)** — a separate filed job; S11 checks only that a new squadron's colour differs from those present.
- **D3331 (a master admin picks or changes a squadron's starting colour)** — not built; nothing to walk, but S24 confirms Admin → Squadrons shows no colour control or coloured number today.
- **D3326 (a named man's home number on a one-squadron bell)** — "to build", not BL2; S4 only notes that Kestrel's one-squadron bell cannot show the promise's example.
- **Printing, export, View-only Sched** — no squadron colour is drawn there; covered by S24's "must not" sweep only where a squadron number is drawn.
- **Speed** — two range sliders and a five-line list; no dense grid is redrawn. Only S34's "nothing jumps" is walked.

**Count: 35 scenarios (S1–S35).**
