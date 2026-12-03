# [AL-LOOK] walk scenarios — a fresh Fable, blind; chat 229, 1 Dec 26

Designed on the same blind copy and brief as Astra's, each blind to the other. Its output, whole:

SCENARIOS-FABLE

Scenario list for the [AL-LOOK] walk. Designed blind, read-only; nothing was changed or run. 40 scenarios. The ten I think most likely to find a fault carry ★ (listed again at the end).

Read for this: the plan (§1, §1.7, §1.8, §2, §5), the full rows of D2618, D2619, D2970–D2982, D3010–D3020, D1784, D92, D93, D98, D101, the bug-check order §2b, §7.0, §7.0a, §7.11 (lessons 1–33), `ui-contracts.md` §Amendment marks on screen, and the mark code (`publish.ts` alAttr / faceSeq / withFaceVer / inpAlAttr, `html.ts` changedInHTML / goneAttr / rowGone / goneTail / storesGone, the mark rules in `04-pucks-sections.css`).

Common ground for every scenario
- A fresh demo week, every state made through the app's own controls (edit, the four sign-offs, Publish, Unpublish, Undo, the eye, the plans menu). No state written directly.
- Sizes: phone 402×874 (WebKit as well as Chromium wherever a line or a typing box is judged), desktop 1536×864; where said, a real desktop window started at 125%.
- A phone press is made at a point on screen, the page not scrolled by the script first (lesson 28). After every press: a picture within about 100 ms and a settled one (lesson 30).
- A mark is judged by what is drawn (pixels in its box, the colour measured), never by the attribute being there (lesson 22).
- Every pictured screen is also read for the standing layout rules, not only the mark (lesson 23b).
- Not a finding (D56): a wrong mark that lives only in demo data stored before this build, where a freshly made amendment draws right. Every state here is made fresh, so this should not arise.
- A scheduler is always an admin (D785). "Member" = a signed-in person who is not a scheduler.
- "Staging week" used below (make once, reuse): Mon taken to AL3 with one waiting change; Tue at AL1; Wed published, never amended (ORIG); Thu a draft day; Fri taken to AL8; Sat at AL2 for the OIL view.

---

A. Newest, older, waiting — on every face

A1 ★ — "Newest" follows the version at once, with no reload. Edit Schedule, View-only Sched, Scheduler Board; desktop then phone.
Start: Mon published; change one take-off time, one area, one remark and swap one puck; publish AL1.
Steps: (1) Look at Mon on all three pages. (2) Without reloading, change a different time and a different puck, sign, publish AL2. (3) Look at all three pages again without reloading, switching page by each route (tab, the board's day arrows). (4) Reload and look again.
Expected: after (1) AL1's words lemon with a solid line, pucks a solid lemon "1". After (2)–(3), at once on all three pages: AL1's words lemon with NO line, its pucks a small lemon dot; AL2's words orange with a solid line, pucks a solid "2" (D2618, D2974). (4) reads the same as (3).
Why it could fail: "newest" is remembered per day per paint; a page hidden during the publish may come back with the old answer, or one page may repaint and another not (lesson 10; plan risk 1).

A2 — The newest amendment left nothing to line. Edit Schedule, View-only Sched; desktop and phone.
Start: Tue at AL1 with a changed time and a changed puck. Then delete a whole Ground Programme row and publish AL2 (the row is AL2's only change).
Expected: AL1's time lemon with no line, its puck a dot; nothing on the day is lined; no mark where the row stood (D2971, D3012); "Changed in AL1 AL2", AL2 underlined (D2982).
Why: "newest" taken from the marks on screen would keep AL1 lined.

A3 — Waiting beside newest beside older, one day. Edit Schedule and the board; desktop and phone.
Start: Mon at AL3 (each of AL1, AL2, AL3 changed a different time and a different puck).
Steps: change a fourth time and a fourth puck; do not publish.
Expected: AL1 and AL2 colour only / dots; AL3 mint with a solid line / solid "3"; the new changes lilac with a dotted line / hollow dotted "4"; "Changed in AL1 AL2 AL3 AL4 waiting", AL3 solid, "AL4 waiting" dotted (D2618, D2619, plan §1.3). AL3 keeps its solid line while something waits.
Why: the waiting state may be treated as "the newest" and take the line off AL3.

A4 — One thing changed twice. Edit Schedule, View-only Sched (issued face and working draft); desktop.
Start: Mon: one take-off time changed in AL1, changed again in AL3; then changed again, waiting.
Expected: working copy: that time lilac, dotted (only the waiting mark). Issued face on View-only Sched: mint with a solid line (AL3), no lemon anywhere on it. Pressing Undo on the waiting edit brings back mint solid.
Why: a waiting mark laid over a published one may show both, or the issued face may leak the waiting one.

A5 — Typing a change back (D98). Edit Schedule and the board; desktop and phone.
Start: Tue at AL1 (a time changed in AL1). Change that same time again (waiting), then type it back to AL1's value. Separately: take a man off a desk, then put the same man back.
Expected: the time lemon with a solid line again, no dotted line; the desk's man with no mark; the pending count back to what it was; "AL2 waiting" leaves the "Changed in" line once nothing waits (D98, plan §1.1).
Why: the key's "waiting" reads a different answer from the marks; an emptied-place mark may stay after the man is back.

A6 ★ — The issued face never shows what waits. View-only Sched as a member (phone) and as an admin (desktop).
Start: Mon at AL3 with waiting changes of every kind: a time, a puck, a man taken off a desk, a deleted remark, a late request waiting, a changed Traffic.
Steps: member opens Mon. Admin opens Mon, uses the day head's picker: issued, then working draft, then issued again.
Expected: member and the issued face: only AL1–AL3's marks, AL3 solid; no dotted line, no hollow number, no empty place with a hollow number, no "waiting" on the key, the late request not marked as waiting (plan roll-call 7; D2982). Working draft (admin only): everything waiting dotted / hollow as on Edit Schedule, the key ending "AL4 waiting" (D2982, fourth line). Switching back and forth leaves nothing behind.
Why: the new emptied-place and Traffic marks are drawn by new code that may not know which face it is on; the picker may leave the last face's marks.

A7 — Week with two faces side by side. View-only Sched, admin, desktop.
Start: staging week. Put Mon on its working draft and leave Tue on its issued face (each day's own picker).
Expected: Mon shows waiting marks and "AL4 waiting"; Tue shows AL1 solid and no "waiting", though both are in one picture. Each day's "newest" is its own (owner's rule of 11 Sep 26; plan §1.1).
Why: one remembered "version on screen" shared across days.

---

B. Looking back (the eye), plans, drafts

B1 ★ — Look back on the week. Edit Schedule, desktop and phone.
Start: Mon at AL3 plus waiting changes (A3's state). Tue at AL1 beside it.
Steps: plans menu → eye on AL2. Then eye on AL1. Then eye on the Original. Then leave the look by each way out (its Close, the bar's ✕, picking another version, changing page and coming back).
Expected: at AL2: AL2's changes orange with a solid line / solid "2", AL1's colour only / dots, nothing mint, nothing lilac, nothing dotted; key "Changed in AL1 AL2", AL2 underlined, no "waiting" (D2970). At AL1: AL1 solid, key "AL1" alone. At the Original: no mark and no key line. Tue, in the same picture, keeps its own live reading throughout. After leaving: A3's reading exactly, waiting marks back.
Why: the look reads the live day's version (would draw AL2 as older); the way out may not restore; Tue may take Mon's looked-at version.

B2 ★ — Look back on the Scheduler Board. Board, desktop and phone layout.
Start: same as B1. Also in AL1: a man taken off a cockpit seat, a man off a desk, a sim seat emptied, a deleted remark, a changed Traffic.
Steps: the board's version control → look at AL1; then AL2; open the look from the week's plans menu as well as from the board (lesson 12).
Expected at AL1: the board's strip key reads "Changed in AL1" only, AL1 underlined, no "waiting" (the strip is built outside the look — plan roll-call 9, 30); the emptied cockpit seat ("— RCP empty —") and the desk show the solid "1" on a small empty place, no "+" boxes (D3010, D3011); the remark box its short solid mark; the word "Traffic" shown and marked, a word not a button (D3014). At AL2: all of those become dots / colour only.
Why: the strip reading the live day; read-only places drawing nothing; the Traffic word missing in a look.

B3 — A look back and the late request. Week and board, desktop.
Start: Thu-like day (use Tue): AL1 carried a late request (overseas leave) and a changed time; AL2 changed something else.
Steps: look at AL1, then at the Original.
Expected: at AL1 the request's words lemon with a solid line; on the live AL2 day lemon, no line; at the Original the request's row is not there at all and nothing is marked (D3013, D2970).
Why: the request's amendment is worked out separately from the other marks and may read the live version.

B4 — A saved plan. Edit Schedule and the board, desktop.
Start: Wed (published, ORIG): save the working copy as a plan, make changes in it; also a plan made on Mon at AL3.
Steps: look at each plan; bring one out onto the working copy.
Expected: looking at a plan: no amendment mark of any kind, no "Changed in" line (plan roll-call 10). Brought out on a published day: its differences from the issued day wear ordinary waiting marks (dotted, hollow number), as plain editing (owner, 14–15 Sep 26); the key gains "waiting".
Why: a plan carries an empty book of marks, but the new emptied-place and request marks read other sources.

B5 — A draft day. Edit Schedule, View-only Sched, board; phone and desktop.
Start: Thu, never published: change times, take a man off a desk, delete a remark, file a request for it, change its Traffic.
Expected: no colour, no line, no number, no dot, no small empty place, no "Changed in" line; the "OG" tag behaves as before (plan roll-call 21, 22; owner 25 Aug 26). Then publish Thu (Original): still no mark and no key. First edit after that: dotted lemon and "Changed in AL1 waiting".
Why: emptied-place marks are new markup and may not have the draft-day rule.

B6 — Load an older version onto the working copy. Edit Schedule, desktop.
Start: Mon at AL3.
Steps: plans menu → AL1 → "Load onto working copy". Then load AL3 again.
Expected: after loading AL1: everything that differs from the issued AL3 is dotted lilac as "AL4 waiting", including places AL2/AL3 had filled that are now empty (hollow "4"); after loading AL3: nothing waiting, AL3 solid again, no "waiting" (D98).
Why: an emptied place created by a load rather than by a press.

---

C. Publish, Unpublish, Undo

C1 ★ — Unpublish. Edit Schedule, View-only Sched, board; desktop, then the phone for the result.
Start: Tue at AL2: AL1 changed a time and took a man off a desk; AL2 changed a puck, deleted a remark, carried a late request.
Steps: Unpublish AL2. Look at all three pages. Then "Publish AL2" again.
Expected after Unpublish: the day is at AL1; AL1's changes are the newest again — solid line, the desk's place a solid "1" (not the dot); AL2's former changes wait: dotted orange, hollow "2", the remark's short dotted mark, the request dotted; key "Changed in AL1 AL2 waiting" with AL1 underlined; a member's View-only Sched shows AL1 only (D101, D2618, D2971). After publishing again: as before the Unpublish.
Why: the withdrawn amendment's record may still be counted (key lists AL2 as out, the request still reads "out in AL2", AL1 stays "older").

C2 — Undo of a publish, and Redo. Edit Schedule and board, desktop.
Start: Wed at ORIG with two waiting changes. Publish AL1. Press Undo. Then Redo. Then Undo, change one more thing, publish.
Expected: after Undo the two changes are dotted lemon "AL1 waiting" again, no solid line anywhere; Redo: solid; the final publish carries all three as AL1, one "AL1" in the key (never two).
Why: a publish undone may leave its record behind; the key or the request mark reads it.

C3 — Plain-user round: publish an amendment start to finish (§7.0a). Phone throughout, then desktop.
Start: Wed published.
Steps, as a scheduler would: open Edit Schedule; change a time; open the pending list and close it by each of its ways; open the Changes window, both tabs, close by Close / ✕ / Escape / a tap outside; open History's hover on the changed thing (desktop); open the day details (ⓘ) and close it; the four sign-offs; press "Publish AL1"; read the toast; press Undo, Redo. Then look at every other place the result shows: View-only Sched (member), the board, the bell, the Amendments box (desktop), the day details list, the plans menu's version list, the CSV and the PDF export.
Expected: marks as ruled on each page; the day's tag, the Signed line's tag, the pending list's head chip, the Amendments box and the day details keep their "AL1" words in lemon, none of them underlined by the mark rule (D2982 second line; plan roll-call 31–38); "Publish AL1" an ordinary button, no amendment colour (D3017); toasts, bell and history lines still say "AL1" (roll-call 39); CSV and PDF carry no marks and no stray blank items where places were emptied (roll-call 40).
Why: the generic colour-and-line rule catching a label; a window over a window not closing (lesson 19).

C4 — The first change makes the key line appear: does anything move under the finger? Edit Schedule and board; phone and desktop.
Start: Wed at ORIG, nothing waiting (no "Changed in" line).
Steps: measure the place of the box about to be edited and of its neighbours; change one time; measure again. Then type it back (the line leaves); measure again. Same on the board (its strip).
Expected: the edited box and the controls beside it stay where they were under the finger; the week's other day columns stay aligned; the board still fits its screen with nothing cut at its foot (owner's rule that a control never moves under the finger, lesson 27; lesson 17).
Why: a new line under the Signed line pushes the whole day down the moment the first edit lands. If it does move, it is put to him with before/after pictures, not passed.

---

D. Many amendments, pink, each day its own track

D1 ★ — AL7, AL8 and a two-figure amendment. Edit Schedule, View-only Sched, board; phone and desktop.
Start: Fri taken to AL8, each amendment changing one time and one puck; then on to AL10; then one waiting change (AL11).
Expected: AL7, AL8, AL9 words all pink, no line; AL10 pink with a solid line and a solid "10" on its puck; waiting pink dotted, hollow "11"; older pucks pink dots (D2619, D2982 third line). The two-figure number stays inside the puck's corner, covers no name letters and no warning ring, and is not cut by the row's edge. Hover on a desktop says "Changed at AL8".
Why: the corner number was drawn for one figure; a wider number may run over the name or be clipped (plan risk 8).

D2 ★ — The "Changed in" line with many amendments on a phone. Edit Schedule, View-only Sched, board (phone layout), 402 wide; then desktop.
Start: D1's Friday (AL1 … AL10, "AL11 waiting").
Expected: every name shown, none cut off, none hidden behind another control; if the line wraps it wraps between names (never inside "AL11 waiting"), the day's column and the board's strip grow only as needed, nothing beside it moves sideways, no sideways scroll of the page; on the board the strip still fits and the board below is not pushed off screen. Each name in its own colour; AL7–AL10 all pink, AL10 underlined (plan §1.3).
Why: a slim one-line key was drawn for three names; eleven on 402px is untested ground.

D3 — Each day its own track. Edit Schedule week, desktop and phone.
Start: Mon at AL3, Tue at AL1, Wed ORIG with a waiting change, Thu draft.
Expected: Mon: mint solid newest; Tue: lemon SOLID (AL1 is Tuesday's newest, though Monday is at AL3); Wed: lemon dotted, "Changed in AL1 waiting"; Thu nothing. Three different keys in one picture.
Why: a newest worked out once for the week.

D4 — One request across two days on different tracks. Week, View-only Sched; desktop.
Start: Mon at AL2, Tue at ORIG, both published. A member files leave covering Mon and Tue.
Steps: look while waiting; publish Mon's AL3 only; look; publish Tue's AL1; look.
Expected: waiting: Mon's row dotted mint (AL3), Tue's row dotted lemon (AL1). After Mon only: Mon's row mint solid, Tue's still dotted lemon. After both: Mon mint solid, Tue lemon solid (D3013; each day's own track).
Why: the request's amendment is looked up per day from each day's own record; a mix-up colours both days alike.

---

E. Every kind of thing changed

E1 — Every typed thing on the week. Edit Schedule and View-only Sched; desktop and phone.
Start: Wed published. Change, one each: a programme name, a wave label, a block label, a callsign, a mission, each of R / B / TO / LD, a duty time, a sim time, a ground row's name and times, an area, an area time, the in-time line, a remark, a block note, a scheduler note. Look waiting; publish AL1; look; publish an AL2 that changes one other thing; look.
Expected: each in the three states — dotted lemon, solid lemon, lemon no line. No "AL1" words anywhere beside or under a time. No coloured box round an area, time or remark cell (D2619; plan roll-call 1, 2, 6).
Why: a kind left on the old rule keeps its box or tag.

E2 ★ — The board's typing boxes, in both engines and at 125%. Scheduler Board; desktop Chromium, a real window started at 125%, and phone WebKit.
Start: same day as E1; on the board change a time, a callsign, a short remark in a wide box, a long remark that wraps to two lines, a day note.
Expected: the line sits under the words only — never across the box, never a box outline; under each wrapped line of a long remark; the box keeps its own colours (D2977, D2981). The dotted (waiting) line can be told from the solid (newest) line at 100%, at 125% and on the phone's sharper screen. At least 2px clear under every line, no descender ("g", "y") cut by it, nothing clipped at the box's foot (plan §1.1).
Why: a line under typed words inside a typing box was never measured in WebKit (plan §7); a 1px dotted line at 125% may read as solid or vanish (lesson 31). What only his iPhone can show (Apple's letters, Safari's dotted line) is named for his look (lessons 6, 21).

E3 — A changed puck in every kind of place and every kind of puck. Week and board; phone and desktop.
Start: Wed published. Change the man in: a front and a rear cockpit seat, a duty desk, a sim seat, a Common Programme row, a Ground Programme row, an extras place; using a pilot, a WSO, a SANS man and a guest/outside name where the app allows. Three states as E1.
Expected: hollow dotted number → solid number → 5px dot, top-right, in every place and on every kind of puck; the puck keeps its own colours and its edge only its warnings — never a ring (D92, D93, D2619, D2974). The dot can be seen on every puck colour (measure it).
Why: a rear-seat or WSO puck has its own layout class (lesson 9); a lemon dot on a pale puck may not show (lesson 22).

E4 — Stores. Week (both pages) and board; desktop and phone.
Start: Wed published; a jet with a pod, two tanks and a remark; another jet with no stores.
Steps, each looked at waiting / newest / older: (a) change one store; (b) add stores to the bare jet; (c) take every store off, the remark staying; (d) take every store off AND delete the remark; (e) on a cancelled ("CX") jet.
Expected: (a), (b) the chips take the colour, edge dotted while waiting, the remark's own words plain; (c) a short mark where the stores were — dotted, solid, then the dot — the remark plain, no box round the cell (D3015); "CX", "!" and "standalone" keep their own colours. (d) is not named by a ruling: picture what shows (one short mark or two) and put it to him, never pass it on the build's choice (lesson 32).
Why: with the last chip gone nothing is left to colour; (d) rests on a reading.

E5 — A wave's Traffic. Edit Schedule, View-only Sched, board (working and look back); desktop and phone.
Start: Wed published. Open wave 2's Traffic, change a booking, save. Close the window by each of its ways.
Expected: the word "Traffic" on wave 2's button lemon and dotted at once on the page behind the window; wave 1's button plain; after publish solid, on View-only Sched too; in a look back on the board the word alone, marked; older → colour only (D2976, D3014). The button does not change size or move when its word is marked (lesson 27). Change the booking back → the mark goes (D98). In the board's OIL view no Traffic mark is added (D3019).
Why: the button reads its mark from a separate key; the page behind the window may not repaint (lesson 4).

E6 — The outside squadron's typed crew name on a sim. Week and board.
Start: Wed published, a sim row.
Steps: try every route a scheduler has to type a crew name on a sim row that has no pucks; change it after publishing.
Expected by the plan (roll-call 25): the ordinary mark for a changed name. The contract names this as NOT built ("no screen types it"). The walk says which is true in the running app: if a route exists and the name changes unmarked, it is a MISSING to disposition and show to him, not a pass.
Why: a gap carried on a statement nobody drove (lesson 25).

E7 ★ — A late request, start to finish. Inputs page, Edit Schedule, View-only Sched, board (Unavailable); phone for the member, desktop for the scheduler.
Start: Tue published at AL1. As a member, file overseas leave for Tue.
Steps: look while it waits (scheduler's pages; member's View-only Sched). Publish AL2 with one other change. Look. As the member, change the request's times; look; publish AL3. Look. Publish AL4 changing something else. Then the scheduler takes the request off.
Expected: waiting: its words dotted in the next colour on the week; on the board the dotted line under "OL", the pill keeping its own colours, no dotted box (D2981). Out in AL2: orange with a solid line, like the other AL2 change (D3013). Edited and out in AL3: mint solid (the latest amendment that touched it). After AL4: mint, no line. Taken off: the row goes; the working copy counts it as waiting. In the board's OIL view: no mark.
Why: this mark is not stored — it is read back from each amendment's record; an edit, a later amendment or a removal may be read wrongly.

E8 — A shared request. Same pages, desktop.
Start: Tue published. File one request for three people (one row under Unavailable); publish as AL1. Then take one man out of it (split) and publish AL2.
Expected: AL1: the row's name marked lemon solid, once, on the row's one name (D3013; D2777 where built). After the split: the code's own note says the man split out "is not marked once out" — a known limit. Picture both rows and put it to him as a reading with its example; do not pass it (lesson 32).
Why: named limit in the build.

---

F. Every kind of emptying

F1 — A man off a cockpit seat. Week (both pages), board (working, read-only, look back); phone and desktop.
Start: Wed published. Take the rear-seat man off a jet. Waiting / publish AL1 / publish AL2.
Expected: hollow dotted "1" → solid "1" → dot, on the empty seat: on Edit Schedule and the working board on the seat's own empty place; on View-only Sched and in a look back on a small empty place ("— RCP empty —" on the board keeps its words with the mark) (D2975, D3010). Row height unchanged.
Why: read-only faces drew nothing here before.

F2 ★ — A man off a duty desk, and the "+ add" box still works. Edit Schedule, board, View-only Sched; phone and desktop.
Start: Wed published; SXO desk with one man. Take him off.
Steps: look in the three states. On Edit Schedule and the board, with the mark showing: tap the "+ add" box; drag a puck onto it (slowly and at a person's speed); on desktop hover it.
Expected: the corner mark sits on the desk's empty "+ add" box — never a line inside it (D2980) — and can be seen while the box is at rest (on the week the box is see-through at rest: the mark must still show). On View-only Sched a small empty place with the mark, the row no taller (D3010). The box still opens the picker / takes the drop; the new man's puck then wears the waiting number and the empty-place mark is gone.
Why: the mark hangs on a box that is invisible until a drag; a mark drawn over the box may take the tap.

F3 ★ — Men off a row that keeps others; the row must not grow. Week and board; phone 402 first.
Start: Wed published. Use a row I add myself as well as a demo row (lesson 25): a Common Programme row with four named people, a desk with two, a sim with crew and extras. Publish them in the Original (re-publish the day fresh).
Steps: take off (a) the middle man, (b) the last man, (c) two men at once, (d) every man. Three states each. Then add a different man to the row.
Expected: one small empty place per man taken off, after the people still on the row, each with its corner mark; on the board a sim's dashed "+" box carries it (D3011). The row is no taller than before and nothing wraps to a new line or is cut on the phone (D3010 "the row not growing"; plan §1.1). The man added lands with his own waiting number and the places stay right. (d) reads as an emptied desk (one place / the "+ add" box).
Why: the last place of a list is trimmed away when emptied, so its mark is found by a separate look past the list's end; two removals and a later add shift positions.

F4 — A sim seat. Week and board; desktop and phone.
Start: Wed published; take a man off a sim's back seat.
Expected: week: a small empty place with the mark; working board: the mark on the dashed "+" box, which still takes a tap; read-only board / look back: a small empty place (D3011).

F5 — A deleted remark and a cleared area. Week (both pages), board; desktop and phone.
Start: Wed published; delete a flight remark; clear an area; clear an area time.
Expected: where the words were: a short dotted line → short solid line → the small dot (D2975). On the board the remark box keeps its grey "Remarks" hint, the hint grey, the short mark under where the words began (D3020). Tap into the emptied remark on the board and on Edit Schedule: the mark does not jump or double with the typing cursor; typing the old words back clears it (D98). View-only Sched shows the short mark with no lone "AL1" word.
Why: Edit Schedule's typing boxes are left out of the short-mark rule by name; what they draw instead needs seeing.

F6 — Any other typed box emptied. Week (both pages) and board; desktop and phone.
Start: Wed published; a blank row with nobody on it: empty its start time; empty a callsign; empty a label.
Expected: the same short mark in the three states on every page (D3018). The contract names the BOARD half as not built ("a box with no hint cannot tell it is empty"). The walk pictures the board in each state; if nothing shows there, it is a MISSING against D3018 with a disposition and his picture — not passed because the build named it.
Why: a ruled case left unbuilt on one page.

F7 — An emptied time and the missing-time outline. Edit Schedule, board, View-only Sched working draft; desktop and phone.
Start: Wed published; empty the take-off time on a row with people on it; press Publish (refused).
Expected: the grey outline while drafting, red after the refused press, outermost and unchanged; the dotted waiting line inside it; View-only Sched's working draft shows no outline and the waiting short mark alone (plan §1.1, roll-call 27; D2853). After the refusal: tap away, tap the box afresh, type a time — outline and "missing" state clear, the time now dotted as a change (lesson 16).
Why: two marks share one empty box.

F8 — A whole row or wave deleted, and what moves up. Week and board, desktop.
Start: Wed published; a row that itself had an AL1 change and an emptied place; delete it in AL2. Also delete a wave.
Expected: no mark where it stood; the row that moves up into its place wears no mark of the deleted row; the key lists AL2 (D3012).
Why: a mark anchored to a position rather than to the row.

F9 — A man leaves an ALL AVAIL / ALL crowd. Week and board, desktop.
Start: Wed published with an ALL AVAIL puck on a Common Programme row; make one of its men unavailable after publishing.
Expected: no amendment mark on the row (its own job, [ALL-AVAIL-WINDOW-FLAGS]; D2429, D2430); the pending count rises and the key shows "AL1 waiting" even though nothing on the day is dotted (D2982 first line; plan §1.3).
Why: the key's "waiting" must not be worked out from the marks.

F10 — A row added by an amendment, then emptied. Week and board, desktop.
Start: Wed published. Add a new Ground Programme row with two men (waiting). Take one man off again before publishing. Publish AL1. Then take the other man off (AL2).
Expected: before AL1: the row's words and its one man dotted lemon; NO empty-place mark for the man added and removed while waiting (he was never issued — D98). After AL2: the place of the second man wears "2".
Why: a place that was never issued may still be read as "emptied".

---

G. The key line, the corner, the OIL view

G1 — An amendment that left nothing to mark. Week, View-only Sched, board; phone and desktop.
Start: Sat published; change only something that alters what the day earns in OIL (no visible box changes); look; publish AL1.
Expected: waiting: "Changed in AL1 waiting", dotted, nothing dotted on the day; out: "Changed in AL1", underlined, nothing lined (D2982, D2971).

G2 ★ — A screen reader reads the key and the marks. Edit Schedule, View-only Sched, board; desktop (the accessibility reading) and phone.
Start: Mon at AL3 with a waiting change.
Steps: read the key's spoken text; move to a changed time, an older puck, an emptied desk.
Expected: the key is heard as separate words — "Changed in, AL1, AL2, AL3, AL4 waiting" — not run together as "Changed inAL1AL2AL3AL4 waiting" (the contract says a screen reader hears the same words as on screen). A changed thing still carries "Changed at AL3" / "Edited, goes out as AL4" (plan §1.1). Record what, if anything, is heard for an older puck's dot and for an emptied place (they are hidden from a reader by the build): shown to him as a reading, not passed.
Why: the names are written with no space between them in the page's text; with the "ALn" words gone, colour is the only carrier for some marks.

G3 — The puck's number beside every other corner mark. Week and board; phone and desktop.
Start: Sat published. One puck that will carry: an OIL count chip, a warning ring (amber, thin red, thick red, dashed), an ALL AVAIL count, a role chip, the new-to-you dot; change each (waiting, then newest, then older, and at AL10 for the wide number).
Expected: the number / dot moves to the other corner where the OIL count sits there (plan roll-call 16); nothing overlaps or hides a warning ring or a count; lifting the puck to drag it keeps its veil and its mark (roll-call 17); a drag at a person's speed and slowly (lesson 2).
Why: five things want one corner (plan risk 8).

G4 — The board's OIL view. Board, desktop and phone.
Start: Sat at AL2: AL1 changed the SDO start time, a name and a puck, took a man off a desk, changed Traffic, carried a late request; AL2 changed another time; one change waiting.
Steps: switch the OIL view on; look; switch off; look; on again in a look back at AL1.
Expected in the OIL view: the changed times marked in the new look (colour; solid line for AL2's, none for AL1's, dotted for the waiting one); names, name badges and pucks with no amendment mark; no empty-place mark; no late-request mark; no Traffic mark; the "Changed in" line stays (D3019). Leaving the view brings every mark back at once.
Why: the view swaps in its own drawers; a mark may leak in, or fail to return.

G5 — Labels that keep their words. Edit Schedule, board, desktop; day head on the phone.
Start: Fri at AL8 with a change waiting.
Expected: day tag "AL8" and the Signed line's tag: dark letters readable on pink, and on each of the seven colours as the day climbs (check at AL1–AL7 on other days); "Waiting to go out as AL9", the Amendments box's tags, the day details list: words kept, in colour, NOT underlined; "Publish AL9" ordinary on the day head, the board's strip and the Amendments box, its disabled state unchanged (D2982, D3017; plan roll-call 31–39a). The look-back bar and dashed edge take the looked-at version's new colour (roll-call 34).

---

H. Density, contrast, pinned parts, the mouse

H1 ★ — A dense week on the phone: nothing grows, nothing is cut. Edit Schedule and View-only Sched, 402×874, WebKit and Chromium; board phone layout.
Start: the busiest demo day, published. Measure every row's height and every time box's width. Then make an amendment that marks as much as possible (many times, names, pucks, three emptied places, stores off, a late request, Traffic); measure waiting, newest, older.
Expected: no row taller, no box wider, no word newly wrapped or cut, no sideways scroll, nothing shifted — in any of the three states (plan §1.1 "nothing gets extra room"; D3010). Also measured zoomed out on the desktop (lesson 11) and each list's columns still in line (lesson 9).
Why: the old tags were given their own line under a time; the small empty places and the short marks are new things in already full rows.

H2 — The seven colours on every ground. Week and board, desktop and phone; contrast measured, not judged by eye.
Start: staging week arranged so that each colour appears as changed words on: the week's dark panel, a board box, the board's coloured request pill, the amber in-time strip, a focused typing box, a selected / highlighted row, under the search highlight, under History's hover, a cancelled (struck or dimmed) line, and in the sections whose own colour is near it — AL2 orange in Personal Inputs, AL3 mint and AL5 green beside the Duties green, AL6 azure beside the waves' cyan, AL7 pink beside warning red and the red missing-time outline.
Expected: every changed word readable (the contrast figure recorded for each ground); a changed word can be told from the section's own colour at least while it is lined. Where an older change (colour only) cannot be told from its section's colour, that is as he ruled (D2736, D2738) — pictured for his look, not a finding. Colour-blind reading is not a test (D2735).
Why: the try-out measured only the week's panels and the board's boxes (plan risk 4).

H3 — The mouse (desktop only). Edit Schedule, real window at 125%.
Start: Fri at AL6+: an older changed time, the newest changed time, a waiting one, an unchanged one.
Steps: pass the mouse over each; click into each; press Tab through them.
Expected: the faint shading and thin cyan line under the mouse stay as they are, on changed words too (D3016); the hover words read "Changed at ALn" / "Edited, goes out as ALn"; on an emptied place, record what the hover says (if nothing, shown to him); in a focused box the app's focus ring and the amendment line both show and neither hides the other.

H4 — Pinned parts and scrolling. Board (phone and desktop) and the week on a phone.
Start: Mon at AL3 with marked pucks, emptied places and a waiting number in the first rows under every pinned bar or column.
Steps: scroll slowly and with a hard flick to the page's foot and back; pinch part-way down on the phone.
Expected: no number, dot or empty-place mark shows through or above a pinned head, a pinned column or the board's strip; the key line in the strip stays put and solid (owner's "nothing pinned leaks"; lessons 13, 15, 24).
Why: the corner marks are raised above their row so they are not clipped; raised things leak over pinned bars.

H5 — Things that must still show no mark. Week, desktop and phone.
Start: Mon at AL3; next week's Monday also published and amended.
Steps: look at next week's peek day beside the week; swipe to next week and back (quickly, twice running); open the Legend fold; open Insights, the OIL tracker, Inputs.
Expected: the peek day shows no amendment mark (plan roll-call 20); after the swipe each week shows its own days' marks, none carried over; the Legend has no amendment line (roll-call 41); the other pages no marks (roll-call 42).
Why: marks read from stored state must follow the week on screen (§7.0 "a change that reads stored state").

H6 — Reload, sign-out, another person. All three pages.
Start: Mon at AL3 with waiting changes of each kind.
Steps: reload; sign out and in as a member; as another scheduler; change week and come back.
Expected: the scheduler sees exactly the same marks after each; the member the issued face only (A6). Nothing waiting is lost or doubled.

---

The ten most likely to find a fault
1. A1 — "newest" not following a publish at once on every page.
2. B2 — look back on the board (the strip's key, read-only emptied places, the Traffic word).
3. C1 — Unpublish: the withdrawn amendment still counted by the key, the request mark or "older".
4. E7 — the late request through file → out → edited → later amendment → removed.
5. F3 — men off a row that keeps others: positions, the trimmed last place, the row growing on a phone.
6. E2 — the line under words in the board's typing boxes, WebKit and 125%.
7. D2 — the "Changed in" line with eleven names on a phone.
8. H1 — the dense phone week: nothing grows or is cut with marks, empty places and short marks added.
9. G2 — the screen reader hearing the key run together; marks with no spoken form.
10. A6 — the issued face (members) leaking waiting marks from the new emptied-place, Traffic and request code.
Close behind: B1 (ways out of a look), D1 (two-figure number), F2 (the "+ add" box still working under its mark).

Lessons of §7.11 against this list
1 (state × reading): the three states on every face — A1–A7, B1–B5, and each of E, F. 2, 20 (speed of a gesture): F2, G3, H5. 3 (feedback): C3, E5. 4 (page behind a window): E5. 5, 14 (keyboard): no new typing box — not applicable; F5 taps the emptied remark. 6, 21, 7 (only the real phone): E2 names his iPhone look. 8 (drawing): the drawing check is the host's; H1 measures. 9 (every kind, measured): E3, H1. 10 (hidden page changed): A1, H5. 11 (zoomed out): H1. 12 (opened from each page): B2, C3. 13, 15, 24 (pinned, pinch, flick): H4. 16 (same value typed): A5, F7. 17, 27 (nothing moves): C4, D2, E5, H1. 18 (print): C3. 19 (window over window): C3, E5. 22 (drawn, not present): common ground, E3. 23 (rulings decide the expected result): each scenario cites its ruling. 23b: common ground. 25 (places the demo lacks): F3, E6, F10. 26: not applicable (no gesture changed). 28: common ground. 29 (midnight): nothing here reads today — not applicable. 30: common ground. 31 (125%): E2, H3. 32 (readings): E4(d), E6, E8, F6, G2 are held as readings for him, never passed. 33 (words read as their reader): the key's "waiting" is checked never to reach a member (A6); hover words in H3.

Cases I could not settle from the rulings (put to him if the walk meets them, each with its picture): stores off AND remark deleted on one jet (E4 d); the man split out of a shared request once out (E8); what an emptied place or an older dot says to a screen reader or under the mouse (G2, H3); the board's half of D3018 and the typed sim crew name, both named as not built (F6, E6); whether the key line's arrival may move the day under the finger (C4).