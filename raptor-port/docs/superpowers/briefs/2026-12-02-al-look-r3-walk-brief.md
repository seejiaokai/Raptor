# [AL-LOOK] round 3 — the walkers' brief (2 Dec 26, chat 233)

Two Sonnet walkers (his D3070: for this check Astra and a fresh Opus designed the scenarios, a Sonnet walker runs them),
each in its own world, on one frozen build. The scenarios below are the two blind lists combined by the host —
Astra's `2026-12-02-al-look-r3-scenarios-astra.md` (A01–A18) and the fresh Opus's
`2026-12-02-al-look-r3-scenarios-opus-blind.md` (S1–S16) — each combined case naming its sources. Read both lists for a
case's detail before walking it; where this brief and a list differ, this brief wins.

## What changed, and the two rulings (copied from their full rows, `.claude/decisions-full/scheduler.md`)

- **D3068:** "Under the new amendment look, a changed request's amendment line — solid, dotted or none — stays exactly
  as it is while the mouse is over its name, on Edit Schedule and the Scheduler Board, so a mark never changes its
  meaning; a request no amendment marks keeps its click underline." Not D3016's: the shading and cyan line under a
  typing box stay; a request's name is a button. Built in `src/ui/scheduler/14-input-editors.css`.
- **D3069:** "Under the new amendment look, on Edit Schedule the dotted or solid line under every emptied box — an
  erased remark, a cleared area, emptied stores and the rest — is 1.5px thick, as an emptied time's is (D3065) and as
  the Scheduler Board and View-only Sched already draw it." Built in `src/ui/scheduler/04-pucks-sections.css` as one
  rule over every typing box of the week (`#eWeek [contenteditable]:empty` with a waiting or newest mark).
- The marks themselves (D2618, D2974, D3018, D3061, D3063, D3013, D3060): waiting = the next amendment's colour, dotted
  line; newest out = solid line; older = colour only, no line (an emptied place keeps a small dot). AL1 lemon, AL2
  orange. Changed words keep a 1px line; only an emptied box's line is 1.5px.
- Not in scope, never a finding: anything a screen reader says (his D3071, D3072 — no screen-reader work); colour
  blindness (D2735); a scheduler who is not an admin (D785); a fault living only in data already stored (D56).

## The build, the world, the tools

- **The frozen build:** `D:/w233new`, built from commit 8f71a770b; its page loads `index-DfHVi7h0.js`. Serve it
  yourself on your own port — walker A `npx vite preview --outDir D:/w233new --port 4871 --strictPort`, walker B
  port 4872 — and first prove the page it serves names that bundle. **Trap: the server listens on `localhost`, not
  `127.0.0.1`** — use `http://localhost:<port>/` (the host's first run failed on 127.0.0.1).
- **The driver:** `scripts/handpass/alw-lib.mjs` (settings `ALW_URL`, `ALW_OUT`, `ALW_TAG` from the first line;
  `world('D'|'P'|'PC')`, `signIn`, `go`, `weekDay`, `publishDay`, `publishAL`, `signAll`, `openBoard`, `closeBoard`,
  `pic`, `tapPic`, `check`, `dayState`, `note`) and `scripts/handpass/alw-a-lib.mjs` (`fileRequest`, `traffic`, `as`).
  Every change goes through the app's own controls; reads may use computed styles and the page's globals.
  **The recipe every scenario starts from** is the host's passing run `scripts/handpass/alw-r3-host.mjs`: sign in
  `ad`/`a`, Edit Schedule, `publishDay(p, 0)`, erase Monday's first flight remark (click its box, Ctrl+A, Backspace),
  clear Monday's first area (`.areacell[data-area^="0."]`, Ctrl+A, Delete), `publishAL(p, 0)` → "Published AL1 · 2
  items". A typing box's key is `data-txt` (not `data-k`); an area's `data-area`.
- **Trap: the week redraws its marks only once the cursor leaves the typing boxes.** Tab from one box to the next keeps
  the cursor in a box, so the waiting mark and the "Publish AL1" button do not appear yet. Leave the boxes as a person
  does — click a plain part of the page (not another box) — before reading a mark or pressing Publish. The host's run
  read "no mark" until it did. This is as built (the caret is kept while typing), not a finding — but RECORD how long
  a mark takes to show after a person's click away.
- Desktop: 1536×864, Chromium, `deviceScaleFactor` 1, and once at 1.25 for the thickness (his PC runs at 125%). Phone:
  402×874 WebKit (`world('P')`, scale 2). Clock set and left running (the driver does).
- Read `docs/walk-scripts.md` before writing a script; scripts go in `scripts/handpass/` named `alw-r3a-*` (walker A)
  or `alw-r3b-*` (walker B), written with the file tool, run from `raptor-port/`, a version line printed at the top;
  never rewrite and run in one step. Pictures: `docs/img/handpass/2026-12-01-al-look/r3a/` or `.../r3b/`. Write
  nothing outside your own names and folders. Do not commit.
- One picture per assertion that matters, cropped to the place; a mark is judged by what is drawn — pixels in its box
  — and by its computed style, never by an attribute alone (the order's §10, anti-pattern 21). On a phone, a picture
  within about 100ms of the tap, pointer left there, beside the settled one.
- Stop after 3 failed tries at one gesture and report it NOT WALKED with the route tried. Never set a mark, a record or
  a value by script to reach a state.
- **Report:** one file, `docs/handpass/parts/2026-12-01-al-look/r3a.md` (or `r3b.md`): each case PASS / FAIL /
  RECORD / NOT WALKED, what was seen (the values), its picture paths, and for a FAIL the steps that reproduce it. Then
  stop every server and browser you started, and send a short summary ONCE.

## Each EXPECTED's source

Every PASS/FAIL line below names its source; a line marked RECORD has none the host could settle — write exactly what
it shows, with a picture, and judge nothing.

## Walker A — desktop, Chromium 1536×864 (his PC's size)

- **C1 · a cleared area and area time** (A06, S1). Publish; clear only an area through its box, leave the boxes; read
  waiting, then publish AL1 (newest), then an unrelated change published as AL2 (older). Repeat for the area time; then
  both on a fresh line. EXPECTED: waiting — dotted, 1.5px, lemon; newest — solid, 1.5px; older — the small dot, no
  line; the neighbour unchanged; one mark per box (D3069, D3018, D3061). The board and View-only Sched show the same
  place as before this change: RECORD each.
- **C2 · erased notes, public and scheduler-only** (A07, S2). The Public notes / Scheduler notes boxes under the Common
  Programme, Duties, Sims and Ground Programme: fill, make one public, publish, erase each, leave the boxes. EXPECTED on
  Edit Schedule: waiting and newest 1.5px; older the dot (D3069 "every emptied box", D3018). View-only Sched after it
  goes out: RECORD what the public note's place shows; a scheduler-only note never shows there (D1588).
- **C3 · every other typed box** (A09, A08, S3, S5). A flight remark, duty remark, sim remark, ground remark, callsign,
  mission, wave label, duty block label, duty role, Common Programme name, day note, a sim's label; each filled before
  publishing, erased alone through its box, carried waiting → newest → older. EXPECTED: 1.5px dotted, 1.5px solid, then
  the dot (D3069, D3018). A sim label that never held words, on a row changed some other way (its CX): its plain grey
  dash, no line (fix-read case B, as on `main`). A box that refuses empty: RECORD the refusal and the value kept.
- **C4 · an emptied time inside the missing-time outline** (A10, S15). Clear a flight's landing, a duty's end, a sim's
  end on the published day; EXPECTED waiting line 1.5px dotted inside the grey outline, the outline unchanged (D3065,
  D2853). For newest/older clear both times of a row with nobody on it — a blank row with nobody is left out
  of the guard (D2852), while one time typed without the other is refused — RECORD what the app allows.
- **C5 · erase, refill, erase again; Undo and Redo** (A11, A14, S6). A published remark: Ctrl+A Backspace, click away;
  then Delete; then a two-line remark. Type new words into the empty box, click away, erase again. EXPECTED: the empty
  box 1.5px; new words a 1px line and no dot or thick line beside them (D3069, D3018). Undo and Redo with the app's
  buttons (never Ctrl+Z): EXPECTED content and mark come back together, and back to the issued words means nothing
  pending (D98). Repeat once on an area and once on a note.
- **C6 · stores and Traffic** (A12, A13). Remove a jet's stores all through their controls, remark untouched; then
  erase the remark; then refill the remark. EXPECTED: stores keep their own short mark (D3015); the remark gets its
  own; refilling the remark leaves the stores mark (D3015, D3069). Traffic emptied through its window: EXPECTED the
  word "Traffic" keeps its amendment colour and word line, never the emptied-box dash (D3014, D2976).
- **C7 · a request's name on Edit Schedule, its whole life** (A03, A05, S7, S9). A leave filed under Unavailable after
  publishing (use `fileRequest`), and one changed through its window; read each unmarked → waiting → newest → older.
  At each, the mouse away, on the name, on its edges and on the kind label beside it, away again — picture each.
  EXPECTED: the line exactly as it was in every mouse position — dotted while waiting, solid newest, none older
  (D3068, D3063, D3013, D3060); an unmarked one underlines under the mouse (D3068 "keeps its click underline"). Reach
  each by Tab / Shift+Tab: EXPECTED the cyan focus ring, distinct from the line (the design guide); Enter opens the
  request's window; close it by ✕ and by Escape: RECORD where the keyboard lands.
- **C8 · the same request on the Scheduler Board** (S8, A04). The pill on the working board in the four states, mouse
  away / on / away. EXPECTED: the line's style unchanged under the mouse (D3068). The pill brightens under the mouse (as
  on `main`): RECORD the line's drawn colour with the mouse away and on (crop and read the pixel) — a brighter shade of
  the same line is an open question, not a pass or a fail. An unmarked pill: brightens, no underline (as on `main`).
- **C9 · cancelled and rejected** (A02, S10). Cancel a request through its schedule controls (CX with a reason) on the
  published day; read it waiting / newest / older, mouse away and on. RECORD whether the red strike and the amendment
  line both show, in each state — the Opus designer expects the strike may vanish while marked; that predates this
  change and is recorded, not judged. Reject an activity request under Personal Inputs: RECORD its entry's marks; it
  reopens the right request.
- **C10 · unmarked names and the programme row** (A04, A01, S11, S14). An untouched request on the published day and
  one on an unpublished day; Personal Inputs unfolded. EXPECTED: the click underline under the mouse on Edit Schedule
  (D3068); a click opens the right request. A request's Ground Programme row is a typing box: EXPECTED under the mouse
  its shading and thin cyan line as before, its amendment line kept (D3016). An emptied typing box under the mouse:
  RECORD what shows (D3016 beside D3069).
- **C11 · a shared request and ALL AVAIL** (A01, S10). A titled Meeting for two people filed on the Inputs page; changed
  through its programme row after publishing; its Personal Inputs name and programme row read in the four states, mouse
  on and off; then one with ALL AVAIL on the Common Programme. EXPECTED: as C7 and C10 (D3068, D3016); the Inputs page
  shows the same words (D739, D755).
- **C12 · drawn thickness at 125%** (S4). At `deviceScaleFactor` 1.25: an emptied remark's line and a changed remark's
  1px line, cropped side by side and read in pixels. EXPECTED the emptied line visibly thicker (D3069). RECORD the
  pixel rows each covers.

## Walker B — phone (WebKit 402×874) and the read-only pages (desktop)

- **C13 · the phone** (S12, A06, A07, A11). On the phone Edit Schedule: erase a remark and clear an area by taps and
  the keyboard; tap a marked request name and an unmarked one. EXPECTED: the emptied lines 1.5px (D3069 is on Edit
  Schedule at any size); a tap opens the request; no tint or line left behind after the tap. Picture within 100ms of
  each tap and settled.
- **C14 · the read-only faces** (A16, S13, S16). AL1 with a request change and an emptying, AL2 unrelated, one edit
  waiting. EXPECTED: View-only Sched does not show the waiting change on the published face (D2982); a look back at AL1
  lines AL1's changes as newest (D2970); the board's OIL Earn view keeps names and badges unmarked, the "Changed in"
  line kept (D3019). Signed in as the member `us`/`us`: RECORD what the issued day shows. Print preview of the issued
  day in Chromium and WebKit: RECORD its look.
- **C15 · hidden page, week change, reload, sign-in** (A15). Leave a waiting request and an emptied remark; go to the
  Inputs page and change the request; wait 60 seconds; come back; enter and leave the board; another week and back by
  the week buttons; reload; sign out and in. EXPECTED: the first frame and the settled one show the current words and
  marks, 1.5px kept (D3068, D3069). WebKit and Chromium.
- **C16 · History and the windows** (A17). History on and off; the request's window and its Type legend; Traffic's
  window; each closed every way it offers (✕, its button, Escape on desktop). EXPECTED: the gold history dot, the
  missing-time outline, the focus ring and the amendment line each still told apart; each window closes back to the
  page as it was (the design guide §2). RECORD anything covered.
- **C17 · the plain-user round** (A18; the order §7.0a, his D1557). Desktop and phone: as the member, file an allowed
  appointment; as the admin find it on Edit Schedule, open it from its name, change its remark and save; change it again
  through its programme row; fold and unfold Personal Inputs; open the board, then ✓ Done; Undo and Redo once; sign and
  publish the amendment through the four boxes and Publish; as the member read the issued day and the bell. Every
  control that opens or closes something pressed, every place that shows the result looked at, a picture each.
  EXPECTED: each step visibly works, both editing routes change the one request (D739, D755), the marks as C7 and C3.

## The lessons (§7.11), as they bear on this walk

1 the four states × each place (C1–C11); 3 a picture after every press; 4 a window that leaves the page working — C16;
5 a box at its resting place under bars — C13, C16; 6 and 21 the phone's own keyboard and tap: only his iPhone shows
them, say so; 10 hidden page — C15 in WebKit; 12 each window from each page it opens from — C7, C16; 14 the boxes
from the code's search (the host's list: `.txed`, `.areacell`, `.timecell`, `.blknote.ed`, `.itline`, `.bombs`); 16
after a refusal tap away and afresh — C3, C4; 17 fold and unfold — C17; 18 print — C14; 19 every close way — C16; 22
drawn pixels — C8, C12; 23 what a tap opens, as ruled — C7, C10; 23b side-by-side boxes measured in each picture; 25
made through controls in each place — C3, C11; 27 neighbours measured before and after a refill — C5; 28 on a phone a
window proved on screen before pressing in it — C13; 30 the 100ms phone picture — C13; 32 the open question (C8's
brighter line) recorded on each side, never passed; 33 every pictured line read as its reader. Not applicable: 2, 7,
13, 20, 26 (no gesture changed), 9 (no list changed), 11 (nothing depends on width), 15 and 24 (no bar changed), 29
(nothing reads today), 31 (no scrolling area changed).
