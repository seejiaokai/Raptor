# S2 step U6 — Pass 0's report: U5 read as built, and measured (3 Dec 26)

**Builder: Opus 5.5** (checked — the model this helper runs on). Worktree `D:/wt/a232-u6`, branch `claude/msq-s2-u6-232`,
read at `a5a9107ad` (S2 brought in at its tip). Brief: `2026-12-02-msq-s2-u6-brief.md` revision 3, with its head "His
answers, 2 Dec 26" (D3097–D3104), which wins over every "interim" below it.

**Nothing under `raptor-port/src` changed.** Two scratch tests were run from `src/ui/` and moved out the moment they had
run; they are kept as `.txt` beside the pictures. Scripts, pictures and listings:
`raptor-port/docs/mock/2026-12-03-msq-s2-u6-pass0/` (named below by file name only).

**How it was measured.** A fresh `npm run build` (bundle `index-CFbEj7j5.js`; `main` and S2 had come in since the
questions kit's `index-BgsJKOC5.js`) under the checks lock ("claude/msq-s2-u6-232 — U6 Pass 0 measures", taken 16:12Z,
released when the last run ended), served by `vite preview` on 4756 (checked free first), stopped afterwards. The
questions kit's staged world `jump142` (Hunter, 142's admin, on his own 142: "People · 59", Outgoing 1, Incoming 1,
"From other squadrons" 1, Waiting none) re-used as saved. Sizes: **his PC** — Chromium *started* at 1.25
(`--force-device-scale-factor=1.25`, no viewport emulation; read back: `devicePixelRatio` 1.25, 1536×730) and the same
browser zoomed to 67% and 150% (the sweep's `deskout` / `deskin` way); **his iPhone** — WebKit 402×874 ×3, touch;
**the shortest phone** — WebKit 375×667 ×2; **a phone on its side** — WebKit 874×402 ×3 (the desktop layout — also the
WebKit check of every desktop shape); a phone zoomed — the viewport divided by the zoom, the density times it. Every
trial shape (`display: contents`, the wrapper, `overflow: clip`, the root's pad, the band) is injected by the measuring
script (`p0-inject.mjs`), never written into `src`. No fixed waits stand in for a measure: each waits on frames or on
what it measures.

---

## 1. Every place the brief no longer fits

1. **The column cannot "stay put" at the page's end where it is taller than the room above the card's foot (R3).**
   The page's `body` carries `padding-bottom: 120px` (with `.adm-inner`'s 18, the card ends 138px above the window's
   foot at the page's end). A sticky column stops at its parent's foot (`.adm-shell`), so at the very end it is pushed
   up: on a phone on its side the held column's top went to **−53px** (under the bar, its first entries out of sight —
   `c-s-stuck-foot.png`); at his PC zoomed to 150%, **−9px**. R3's "scrolls inside itself where it is taller than the
   room" must measure the room **to the card's foot at the page's end** (window − bar − 18 − 138), not to the window's
   foot. At his PC at 100% it still fits — 436 (the list) or 502 (with a fifth entry) against 517 — **by 15px with a
   fifth entry**, not "with room to spare".
2. **R5's pad on a desktop is no longer "the bar's height" alone:** with D3102 the stuck top row is pinned too, so the
   desktop pad is the bar **plus the band** (§3 A below: without it, "+ Add a person" pressed from halfway and a box
   reached by Tab both end under the band, on both engines).
3. **Answer A's band against D3006's 18px and the drawn rest look.** A band built on `#accTop`'s own box (its fill,
   padding and hairline) changes the page at rest: the first line under the row moves down by the band's bottom padding
   and hairline (D3006's 18px from the row's foot breaks), and a hairline shows under the row at rest. The drawn phone
   at rest (`j6-p-149`) shows **no hairline under the jumps** at the page's top; it appears only once the rows are
   stuck (`j6-p-mid`). So on **both devices the hairline shows only while stuck** — and there is no stylesheet-only way
   to know "stuck" on Safari: it needs a small watcher (a 1px marker above the part, read by an IntersectionObserver).
   The fill itself can be had with nothing moving at rest (§4 decision 6).
4. **R8's pinned part: 93 drawn, 97 measured.** Decision 6's shape keeps the search row exactly where it is at rest
   (16px card padding above it), so stuck it is 97 high; the drawing's stuck part is 93 (about 10.5 above the search row
   when stuck). The same "stuck a few pixels up under the bar" way that keeps the rest place gives the drawn 93 and is
   also R8's "fill reaching up under the bar" (§4 decision 6).
5. **R4 has no answer past its third look.** In the test browser's font (§3 N), the four jumps take R4's looks as:
   his iPhone at 100% — equal shares (one- and two-figure counts); the 375 phone at 100% — equal (one figure), by words
   (two figures); **at 125% page zoom on either phone — the third look (no counts); at 150% and 200% on either phone —
   even the words alone overrun the row** (they need 219px; the row is 194 / 127 on his iPhone, 176 / 114 on the 375
   phone). Apple's letters are wider than the test browser's, so on his iPhone the overrun starts sooner. A fourth look
   (two rows? the row scrolling sideways? shorter words?) is not ruled — a question for him, drawn first (`fit.txt`,
   `k-se-z200-row-keys-up.png` shows the four over-running at 200%).
6. **Decision 6's readers of `#accTop`'s box are more than the brief lists, and on a desktop too.** On a phone under
   `display: contents` `#accTop` measures 0×0; on a desktop under answer A its box grows from 36 to 61 (or 65). Readers
   of its box (each must be re-pointed, named "U6 — D2652 way A"): `e2e/users-fit.spec.ts` l.191–197 (D3004's 18px,
   desktop and phone), l.211 and l.319 (`firstUnderTop` and the fold's gap — `#admUsers > .od-top`'s bottom);
   `scripts/drawcheck/specs/msq-s2-u4.mjs` l.210 (the frame) and l.274–275 (`top-row` place and size, the search
   `rel: 'top-row'`); `msq-s2-u5.mjs` l.328 (`top-row`), l.391, l.416, l.430 (gaps anchored on `#accTop`). The jsdom
   readers (§2) read order, not boxes, and stand unchanged.
7. **D3100 does not turn U5's pin round.** The pin (Raven *posting out* 4 Jan → Admin → Squadrons "Home base · 10
   people") is still true under D3100 — a man leaving counts until his date. What changes is a man **arriving**
   (Heron, post-in 14 Dec: "9", not "10") — a new test. The pin's comment (`msq-s2-u5-model.test.ts` l.603–608, "U6
   turns this pin round") and `ui/squadrons-model.ts` l.8–10 say otherwise; both to be corrected in the same change.
8. **D3101's hole is the short row's, and only the short row's** (§5): a man of another squadron's row "holds no copy"
   (`UsersPanel.tsx` l.449–454, by design since round 2), so a redraw between his open and his Save lets the Save write
   after another admin's change. The whole row compares its copy on every draw and is not affected (by its comment; the
   proof below tests the short row).
9. **D3099 carries a reading.** "No line shows under it" — the card boxed only "Nobody matches."; whether "People · 0"
   keeps its two column heads (SIGN-IN · ROSTER) with nothing under them is not said. Proposed: the line goes, the
   heads stay as built (nothing else moves), named at his look — or the coordinator rules it.
10. **At his PC zoomed to 200% the window is 768 CSS px wide — the phone's layout** (no top nav; Admin drills in). The
    phone's pinned rows will be seen there in **Chromium**, which the brief's checks give only WebKit; and the sweep's
    `deskin` stops at 150%. Pass C2's leak check should add his PC at 200%.
11. **G cannot be read off the film.** Both films (`s2-03-d-jump.mp4`, `s2-03-p-jump.mp4`) and their `-reached`
    stills jump to "Outgoing", which on 142 cannot reach the stopping line (the page's end — the nav report §3): the
    heading stands 424px down on the desktop still. **G stays the kit's 8px.** The white heading's colour reads off both
    stills: **#F1F4F7 — the app's `--ink`**, over the headings' **#B6C0CB — `--ink-2`**: no new colour.
12. **§1's line numbers:** the left column is now `AdminPage.tsx` l.308–321 (was 314–327); every other place named in
    §1 stands where the brief says (`UsersPanel.tsx` top row l.2509–2528, `GroupHead` l.2094–2097, `pressFold` l.2464,
    the landing l.1428, the Add form's scroll l.2274; `usersfilter-model.ts` `PageGroup` l.113; `15-admin-help.css`
    l.37; `postout.css` l.58, l.94, l.108, l.186–189; `kbscroll.ts` the page lift l.333–334, as the brief says).
13. **R3 on Squadrons:** its card is 350px tall, the column with the list 436 — on Squadrons the column sets the page's
    height and nothing scrolls; harmless, named so the walk expects it.

**What still fits, checked:** the model's four groups (§2); `viewOnly`'s `parent: 'others'`; `UsersPanel` mounted under
every Admin page (§4 C); `overflow: clip` keeps the round edge and lets both shapes stick on both engines, `hidden` never
does (§3 S, A); nothing of the list shows in the strip at any zoom (§3 S); the head "‹ USERS" whole and pressable at
rest; WebKit honours the heading's margin and the root's pad for `scrollIntoView` and for focus (§3 P); a tap leaves no
focus ring (§3 R); the Filter panel fits under the pinned search row at 100% on both phones (§3 F); KR has not landed and
no bell branch has touched `AdminPage.tsx` (§6).

---

## 2. Read in the code, no browser

**The model as U5 built it** (`model-read.txt`, from the scratch test `model-read.test.ts.txt`; Kestrel on 149 with U5's
five postings — Raven, Shrike, Merlin, Harrier out; Heron in from 14 Dec):

| State | people | outgoing | incoming | others | viewonly |
|---|---|---|---|---|---|
| no search, no tick | on, shows, 5 (5 rows) | on, shows, 4 | on, shows, 1 | on, shows, 3 (2 named) | on, shows, 1, closed, `parent: others` |
| search "rav" (only Raven) | shows **false**, count 5 | shows, 4 (1 row) | shows **false**, 1 | shows **false**, 3 | shows false |
| search "hun" (only Hunter) | false, 5 | false, 4 | false, 1 | **shows**, 3 (1 row) | false |
| search "zzqq" (nobody) | false | false | false | false | false — `nobody: true` |
| tick Pilots | shows, 5 (3 rows) | shows, 4 (2) | **shows, 1 (0 rows)** | shows, 3 | shows |
| tick Personnel | shows, 5 (0 rows) | shows, 4 (0) | shows, 1 (0) | shows, 3 (0) | shows |

`onPage` true throughout; every count whole whatever the search or tick; a group a tick empties with no search still
shows (R9 holds as written); the block's count includes "View only" (3 = 2 named + 1). Exactly as the brief's decision 1
and R1/R9 assume.

**Every reader of `.adm-cat`, `.adm-rail`, `.adm-pane`, `#accTop`, `.od-top`, `.od-findrow`:**
- **In `src` (app):** `AdminPage.tsx` (draws them), `15-admin-help.css`, `postout.css` (l.52–108, 179–189 — the sibling
  rules `.od-top + #accWaitHead` etc. read DOM order, which `display: contents` does not change), `UsersPanel.tsx`.
- **jsdom tests — find the entry by `.adm-cat` and its text, press it:** `test-support/msq-guard-testkit.ts` l.217;
  `accounts-newperson` l.442, 448; `msq-admin-config` l.28 (and `.adm-pane-head h3` l.34); `msq-fix3-admin-panel-undo`
  l.24, 59 (and `section.adm-panel.on`); `msq-guard-doors` l.359; `msq-guard-open` l.291, 453; `msq-s2-rejudge4` l.903
  (`.adm-cat-l`'s text). **Decision 3's card keeps the class, the text and the button: all stand.**
- **jsdom tests — the top row's order:** `msq-guard-g` l.110, 130; `msq-s2-page` l.70, 75–77; `msq-s2-u5-page` l.197,
  611 (`.od-top`'s next sibling), 802, 830 (`#accTop ~ *`); `msq-users-filter` l.60 (`.closest('.od-findrow')`). **The
  wrapper inside `#accTop` changes no sibling and no order: all stand** (none reads `#accTop`'s children by position).
- **Browser tests:** `cslong-users-fit` l.17, `geometry` l.5901, 6301, `onedoor` l.19, `users-fit` l.13 — press the
  entry by `.adm-cat` + text: stand. `consistency-heights` l.37 reads `.adm-rail h2`: stands. `users-fit` l.191–197, 211,
  319 read `.od-top`'s **box**: re-point (§1 item 6).
- **Drawing-check specs:** `msq-s2-u4` l.77, `msq-s2-u5` l.72, `save-band` l.40, `taken-back-sans` l.73 press the entry
  (stand); `msq-s2-u4` l.210, 274–275 and `msq-s2-u5` l.328, 391, 416, 430 read `#accTop`'s box (re-point).
- **Walk kits:** 226 scripts under `scripts/handpass/` and 29 under `docs/mock/` find `.adm-cat` by its text
  (`adminCat`); `scripts/itflow/j/export.mjs` l.24–26 and `settings.mjs` l.10–13 use `.adm-rail .adm-cat:has-text(…)`.
  All press the button: stand. Old walk kits are frozen records, not re-run.

**Every handler a press on a jump would reach (decision 2's portal):**
- **React's own bubbling** (a portal bubbles through its React parents, not its DOM ones): `UsersPanel` → `section#admUsers`
  → `.adm-pane-body` → `.adm-pane` → `.adm-shell` → `AdminPage` → `Shell`'s page container. **None carries an
  onClick, onKeyDown or onPointerDown** (Shell's handlers sit on its own nav links and buttons). Nothing fires.
- **Document listeners:** the Filter panel's outside press (`UsersFilter.tsx` l.53–56, `pointerdown`) — a jump is
  outside it, so **an open Filter panel closes**, as any press outside does (wanted). **Escape** (`sheetfocus.ts escTop`)
  closes the newest open thing — the open row, the Add form, the Filter panel — wherever the keys are, unless they are in
  one of the schedule's own text boxes: a jump with the keys on it is the same as the rail's buttons today. **The guard**
  (`guard.ts useGuardSection`) listens to nothing; it only records whether Users is in sight — a jump never asks it.
  `barfree.ts` (the board's bar menu), `histbubble.ts` (History), `Drawer.tsx` (the phone's menu): only while each is
  open, none on Admin. Nothing else.
- **Mounted, switched, left (measured, §3 C):** `UsersPanel` stays mounted while Squadrons, Squadron config or Data is
  open (its section `display: none`, its 61 rows and `#accTop` there). The member view switch takes him to View-only
  Sched and unmounts the Admin page (and the portal with it); back to the admin view he stays on View-only Sched;
  Admin re-entered opens on Users, fresh. So the portal is drawn afresh with the page every time — nothing to keep.

---

## 3. Measured in a real browser — each with its pictures

### C — the left column (answer C, D3104), `p0-desk.mjs … C`

| Where | four entries | with the list | + a fifth entry | room to the window's foot | room to the card's foot at the end |
|---|---|---|---|---|---|
| his PC (1536×730, 1.25), Users | 298 | **436** | 502 | 655 | **517** |
| his PC, Squadrons / Squadron config / Data | — | 436 each | 502 each | 655 | 517 |
| his PC zoomed 150% (1024×487, bar 102.5) | 296 | 434 | 499 | 366 | 228 |
| a phone on its side (874×402, bar 59), every page | 297 | 435 | 501 | 325 | 187 |

The list adds 138 (118 + its 8 margin + the card's 12 of padding the lines take) — the kit's 438/504 within 2px. Held
under the bar (R3, trial) at the page's end: his PC — top stays 75 (fits); on its side — top **−53**; 150% — **−9**
(§1 item 1). Pictures: `c-d-users-list.png` (the column cropped), `c-d-Squadrons-list.png`,
`c-d-Squadronconfig-list.png`, `c-d-Data-list.png`, `c-d-stuck-foot.png`; on its side `c-s-*`; at 150% `dz1.5/c-d-*`.

### A — answer A on a desktop (D3102), `p0-desk.mjs … A`

- **Which box sticks:** `#accTop` itself (the wrapper `display: contents` at a desktop's width), its parent
  `section#admUsers`, which spans the whole Users page (120 → 3813 of a 3968 document at his PC) — so it sticks down
  the page to its end.
- **The card's clipping:** with `overflow: hidden` (today) it **never sticks** — Chromium and WebKit alike (it rides
  away with the list; at rest it is even pushed 13px down inside the card). With `overflow: clip` it **sticks at the
  bar's foot, gap 0**, mid-page and at the end, on Chromium (his PC at 67%, 100%, 150%) and WebKit (on its side); the
  card keeps its 12px round edge. The Filter panel's own rule (`postout.css` l.108, `visible` while open) still wins —
  the trial rule applies only `:not(:has(.od-fpanel))`.
- **The band's height at his PC:** **60.8px** (Chromium at a started 1.25) as card A drew it (12 above and under the
  row, a hairline) — 8.3% of 730; 61 on WebKit. **At rest the drawn band moves the row up 4px** (136.4 → 132.4). The
  "kept" way — the card's own 16 above the row, stuck 4px up under the bar — keeps the row exactly where it is at rest
  and shows the same 61 while stuck (`keptRest` 136.4 + 16 inside, `keptMid` top 53.2, foot 118).
- **No leak in the strip** from the bar's foot to the band's foot, at 67%, 100% and 150% (`a-d-clip-mid.png`,
  `dz0.67/a-d-clip-mid.png`, `dz1.5/a-d-clip-mid.png`; WebKit `a-s-clip-mid.png`). (One point at 67% read a row at
  119.8 with the band's foot at 119.5 — the probe's 0.4px allowance below the foot, where nothing abuts: not a leak.)
- **"+ Add a person" pressed from halfway** (today's code: the form opens, `scrollIntoView({block:'nearest'})`, the keys
  in the Callsign box): **without a pad the form's heading and the Callsign box — with the keys in it — end under the
  band** (form top 0, Callsign 39–79, band 57–118 — `a-d-add-nopad.png`; WebKit the same, `a-s-add-nopad.png`). **With
  the root's pad (bar + band + 8) the page goes to its top and the form opens under the row** (`a-d-add-pad.png`). The
  brief's "brings the page to its top" is then what the pad does by itself.
- **An opened row's first box brought under the band, reached by Tab and by `focus()`:** without the pad it **stays
  under the band** (72.7–112.7 under 57–118) on both engines (`a-d-row-nopad.png`, `a-s-row-nopad.png`); with the pad
  Chromium brings it to 440 (its own centring) and WebKit to 176.5 — clear (`a-d-row-pad.png`, `a-s-row-pad.png`).

### T — the phone's top row before and after decision 6's shape, `p0-phone.mjs … T`

At 402×874 (the 375 phone the same in every gap — `t-se-*`):

| | search row | "+ Add a person" | search → button | button → first line | Add form open: row → form |
|---|---|---|---|---|---|
| today | 135–171, 328 wide | 179–215, **328 wide** | **8** | **18** | **10** |
| naive `display: contents` | same | 171–207, **113 wide** | **0** | 18 | — |
| rebuilt on the children (decision 6 b) | same | 179–215, 328 | 8 | 18 | 10 |
| rebuilt + the jumps' row, pinned | same | 224–260, 328 | 8 under the pinned part's foot (216) | 18 | 10 under the part's foot |

The naive shape loses the button's width and the 8 exactly as the red team said (`t-phone-z100-naive.png`); rebuilt
with three rules (`display:block; width:100%; margin:8px 0 12px` on the button, 12 under the wrapper when it is last)
**every number equals today's** (`t-phone-z100-before.png` beside `t-phone-z100-shape-jumps.png`, and `…-add.png`).
With the jumps' row the button and everything under it move down 45px (the row's 28 + 8, the part's 8 + hairline) —
every measure of the U4 and U5 specs below the top row on a phone moves by that (§1 item 6).

### S — the phone's pinned rows, `p0-phone.mjs … S`

| | his iPhone 67% | 100% | 150% | 200% | 375 phone 100% | 200% |
|---|---|---|---|---|---|---|
| `overflow: hidden` | never sticks | never | never | never | never | never |
| `overflow: clip` — stuck mid-page and at the end, gap to the bar | 0 | 0 | 0 | 0 | 0 | 0 |
| band (stuck) | 97 | 97 | 96.9 | 97 | 97 | 97 |
| points of the list in the strip | 0 | 0 | 0 | 0 | 0 | 0 |
| "‹ USERS" head at rest: wrapper's top = head's foot, back arrow pressable | yes | yes | yes | yes | yes | yes |

Sticking is down the whole page (to the end) once `#accTop` is `display: contents`; the card's edge stays round (12px).
Pictures `s-<size>-z<zoom>-rest|mid|end.png`. **What a test browser cannot show:** a fractional gap his iPhone may draw
between the bar and the stuck part at some zoom, a pinch, and the spring at the foot (§3 D1873).

### F — the Filter panel opened with the rows pinned, `p0-phone.mjs … F`

142's whole list of ticks (Seat 3, CAT 8 — IP IW IR A B C D OCU, Role 4; 15 chips):

| | panel height | room under the search row | past the screen's foot |
|---|---|---|---|
| his iPhone 100% | 299 | 767 | fits |
| his iPhone 200% | 517 | 330 | **187 — its last ticks and Clear out of reach** |
| 375 phone 100% | 299 | 560 | fits |
| 375 phone 200% | 551 | 227 | **324** |

So R8's cap (no taller than the room, scrolling inside itself) is needed only zoomed in — but then it is needed.
Pictures `f-*-filter-pinned.png`.

### P — the root's pad and the heading's margin on WebKit, `p0-phone.mjs … P`

His iPhone, rows stuck (their foot 146): a row given `scroll-margin-top: 8px`, `scrollIntoView({block:'start'})` →
**7.5** with no pad, **153.5** with the pad 146 (wanted 8 and 154). A row's button brought under the pinned rows, then
`focus()` → **stays at 116.5 (hidden) with no pad; 145.5 with the pad** (wanted 146). **WebKit honours both, for the run
and for focus.**

### K — the keys' lift with the rows pinned (a stand-in keyboard), `p0-phone.mjs … K`

The visual viewport replaced by a stand-in (the way `scripts/handpass/am/b3-03-keyboard.mjs` does; `kbscroll.ts` reads it
afresh at each focus); keys 336pt high (an iPhone with the word bar), divided by the zoom. Results:
- **A box low on the screen, tapped, keys up:** an opened row's first box at 666 → **lifted to 489.5** (his iPhone 100%),
  282.5 (375 phone 100%), 221 (his iPhone 200%) — clear of the pinned rows. **On the 375 phone at 200%** the room between
  the pinned rows' foot (146) and the keys (166) is **20px**, and the lift — which never takes a box's top above the
  visible top plus 8 — stops it at **118–158: under the pinned rows** (`k-se-z200-row-keys-up.png`). The Add form's
  boxes the same (118–158).
- **A box already under the pinned rows, focused (as the keys' "next" arrow or Safari's own pan can leave it), keys up:
  it stays there, at every size** (116–156 under a foot of 146 — `k-phone-z100-hidden-keys-up.png`). The lift moves a
  box only up, and counts a box above the keys as "in sight", whatever covers it.

### R — a tap on WebKit, `p0-phone.mjs … R`

A finger's tap on a folding heading ("Outgoing") and on Filter: **the keys go nowhere** (the page keeps them; the
button is not focused), `:focus-visible` false, no ring drawn. R10's "after a tap the keys stay where the press put
them" is: nowhere. (A real iPhone does the same: Safari does not focus a button on a tap.)

### N — the font the phone page drew

The page names "Inter Tight, system-ui, sans-serif". In the test browser (WebKit on Windows) **Inter Tight is not
installed and `system-ui` resolves to nothing, so the page drew the plain sans-serif — Arial** (the same width as Arial
and Helvetica, 295.3 for the test line; Inter Tight, SF Pro, `-apple-system` and `system-ui` all fall to the monospace
fallback, 355.9). **Apple's font cannot be had here** (it is not on a Windows PC and is licensed for Apple machines
only). Every phone fit in this report is Arial's; **the fit in Apple's font goes on his iPhone look** (decision 5). His
PC's Chromium font was not measured (its `system-ui` is Segoe UI by Windows' default — not checked).

### D1873 — the spring at the page's foot, weighed

Read: D1873's full row (the top bar stays on screen as a page springs past its foot, on his iPhone; built by Astra's fix,
pull request 694 — the bar `position: fixed`), D2056 (in Chrome on his iPhone a few frames of page above the bar at a
spring are accepted; the cure — every page in a box of its own — not built), and the design page's line ("On his iPhone
the top bar stays on screen as a page springs past its foot; Chrome's few frames of page above it are ok"). **What can be
known beforehand:** the pinned rows are `sticky` inside the page, not `fixed`; during a spring the page's offset goes past
its end; whether Safari keeps a stuck part stuck through that is its scrolling engine's, which no test browser runs (the
PC's browsers neither spring nor fold a toolbar). The part's parent (`#admUsers`) ends ~150px above the window's foot at
the page's end, so a short spring does not reach the point where the parent's foot would push the part up; a long one
might. In Chrome the accepted "few frames" (D2056) would presumably carry the part too — not ruled for a part under the
bar. **The item for his iPhone look:** "Admin → Users on your iPhone, at 142's foot: flick hard to the end, twice — do
the search and the row of jumps stay under the bar while the page springs, or do they ride the spring for a moment?
(Film it.)" If he rejects it, the cure is decided then (the brief's own line).

### The approved drawings' measures (decision 8 — partly)

Read off the drawings and the nav report §6: the desktop list's lines 28px with 2 between (`s2-02` — 30px from line to
line, the kit's the same); the phone's jumps 28 high, 6 apart, 78 wide each at 402 (the kit the same); the pinned part
**93** (`j6-p-mid`: about 10.5 above the search row, 8 between the rows, 10.5 under the jumps, the hairline) against the
shape's 97 (§1 item 4); **no hairline at rest** (`j6-p-149`); the greyed jump at 38% (the report — no drawing of it
measured here); the white heading `--ink` over `--ink-2` (§1 item 11). **Not done here:** the by-eye, side-by-side
comparison of the U6 kit's drawing with each of `s2-02`, `j6-p-mid`, `j6-*-search`, `s2-11-*`, `s2-03-*-reached`,
every difference named — that is the first step of Pass C2's drawing-check spec (decision 8), and it needs the built
shape, not this trial.

---

## 4. Proposals

**Decision 6, both devices, given answer A (D3102):**
- **The shape stands as the brief writes it,** confirmed: `#accTop` keeps its id, class and place; a wrapper inside it
  holds the search row and the jumps' row; at a phone's width `#accTop` is `display: contents` and the wrapper sticks;
  at a desktop's width the wrapper is `display: contents` and **`#accTop` itself sticks**, its parent `section#admUsers`
  spanning the page. The phone's top row is rebuilt with three rules and measures equal to today in every number (§3 T).
- **The card's clipping: `overflow: clip`** on `.adm-pane` — both shapes stick on both engines, at every zoom tried, the
  round edge kept, the Filter panel's `visible` rule still winning while it is open. (WebKit has `clip` since Safari 16;
  his iPhone runs a newer one — the test browser reports Safari 26.5.)
- **The fill and the hairline without moving anything at rest** (§1 items 3, 4): the pinned part keeps the card's own 16
  above its first row at rest and sticks **a few pixels up under the bar** (`top: calc(var(--topbar-h) - 6px)` on a phone
  → 93 stuck, as drawn; `- 4px` on a desktop → 61 stuck, as card A drew it). That is also R8's "fill reaching up under the
  bar while stuck" (a rounding gap at some zoom shows the part's own colour), and the head at rest is never covered —
  with no `::before` fill at all. **The hairline shows only while stuck**, set by a small watcher (a 1px marker above the
  part, one IntersectionObserver — read once a crossing, never on scroll). On a desktop the band's bottom padding is
  drawn the same way (outside the row's box, or only while stuck), so D3006's 18px and the drawing-check's `top-row` box
  stay as they are at rest.
- **The root's pad (R5):** the bar + the stuck part's measured height on both devices (on a desktop, the band — §1 item
  2), set only while Admin → Users is on screen.

**The portal, given answer C (D3104):** decision 2 works unchanged on every Admin page — `UsersPanel` is mounted under
Squadrons, Squadron config and Data (measured), so the list's model is its own view, kept up by its own draws; **no
copy, no lifting.** Options weighed: (a) the portal from `UsersPanel` — recommended; (b) lifting the page's view into
`AdminPage` — rejected (the brief's reason); (c) a second read of the view in `AdminPage` for the other pages — rejected
(a copy kept in step, decision 2). What answer C adds to the portal: it is drawn whenever the Admin page is up at a
desktop's width (not only while Users is open); `p.shown` (false on the other pages) already gives R7's point 0 ("none
lit, nothing judged"); a jump pressed on another page needs one callback from `AdminPage` (open Users), the run then
asked by an effect once `shown` is true — never a scroll of a hidden page; the screen-reader name stays a marked
placeholder until Fable's words are ruled (his answers' Card C line). **The column's max height must count the 138px under
the card** (§1 item 1): `calc(100dvh − bar − 18 − 138)` or the body's 120 moved — at his PC the list (436) and a fifth
entry (502) still fit within 517; on its side and at 150% it scrolls inside itself.

**The keys' lift (R5) — the two cures weighed:**
1. **A small change in `kbscroll.ts`:** the page lift counts the root's `scroll-padding-top` as the top of what is in
   sight — a box above it is not "in sight", and the lift's ceiling is that line, not the bare visible top. Where the
   pad is not set (every other page) nothing changes. It cures case B (a box left under the pinned rows, §3 K) on every
   engine; it cannot cure the 375 phone at 200% with the keys up, where 20px of room holds no 40px box. About 1.5–2 h with
   its stand-in-keyboard test, seen failing first; it touches D1412's ground (nothing moves but what the keys need), so
   it is one more look on his iPhone.
2. **A lead filed for his iPhone look:** Safari's own pan to a focused box may already honour the root's pad (the test
   WebKit does for `focus()` and `scrollIntoView` — §3 P); if it does, case B never arises on his phone.
**Recommended: cure 1,** scoped as written — it is small, it does nothing where Safari already got it right, and the test
browser shows the lift today leaves a focused box hidden at every size; plus a line at his iPhone look for the zoomed
shortest phone (no room — a reading of "never hidden" he may want to rule on: release the pinned rows while the keys are
up and the room is under ~one box?). This is a change to `ui/kbscroll.ts`, which §6 holds out unless the orchestrator
allows it.

**Where D3097–D3101 land** (each read against the build):

| | What it does today | Files and tests | Overlap with U6 | Proposed landing |
|---|---|---|---|---|
| **D3101** (a fault) | A short row (another squadron's man) holds no copy; after an unseen change and any redraw (a fold opened, a search typed and cleared) its Save writes — **proof red today** (§5) | `UsersPanel.tsx` (the short row's open work, `ForeignEditor`'s Save, `judgeRow`'s `short` case); tests: the proof turned into `msq-s2-u6-d3101.test.tsx`, `msq-s2-u5-page` R8 (l.273–293, stays: no Save), R8a (l.299+), `msq-s2-rejudge3` §15 (a sign-in given under an open short row followed live — stays while no pick is made) | Same file as Passes B and C1, different functions; no shared lines | **First, before Pass A**, its own commit, ~2.5 h + its reads (permissions: two readers, D1770) |
| **D3097** | The Plan line reads "Full access to 149, every page: its schedule and publishing, its settings, its people and their sign-ins." | `ui/useraccess-model.ts` l.101; pin `msq-users-row.test.tsx` l.63; no doc carries the old words but archives and mock-ups (left as records) | none | **Pass E** (or with D3101), 0.3 h — his own words, ruled exactly: no Fable review needed |
| **D3098** | Clearing the search scrolls nowhere; an open row followed into the block comes back ~1,240px below (desktop) | `UsersPanel.tsx` — the search box's change, an effect on clearing with a row open (`scrollIntoView` nearest, after the draw); tests in a new U6 page test | **Yes:** it is one more scroll that must stop under the pinned rows — R5's root pad covers it | **Pass E, after C2** (needs the pad on both devices), 1.5 h |
| **D3099** | "People · 0", its column heads and "Nobody matches." with no search and no tick | `UsersPanel.tsx` l.2502, 2588–2589 (`peopleEmpty`); pin `msq-s2-u5-page.test.tsx` l.1300–1317 turns (named "changes at his D3099") | Same file, different lines | **Pass E**, 1 h — with the column-heads reading settled first (§1 item 9) |
| **D3100** | Admin → Squadrons counts the whole roster, a man arriving counted before his post-in date | `ui/squadrons-model.ts` l.42 (`squadronRows` — less the men with a post-in still to come, through `postingAheadOf`); its head comment; `msq-s2-u5-model.test.ts` l.603–620 (comment corrected; a new arriving-man test); `docs/ui-contracts.md`'s Admin → Squadrons line | none | **Pass E** (or beside Pass A, a different file), 1 h |

**A corrected size of the remaining passes** (the brief's 24 h + 12 h walk, revision 2's figures):
- D3101 first: **2.5 h** (+ its two reads).
- Pass A: **2.5 h** (unchanged).
- Pass B: **9 h** (was 7) — the portal on every Admin page and the jump from another page (answer C), the column's
  room counted to the card's foot, the desktop band (answer A) with its pad and its stuck-only hairline.
- Pass C1: **3.5 h** (unchanged; plus 0.5 h if a fourth look is ruled for the zoomed phones).
- Pass C2: **7.5 h** (was 6.5) — the stuck-only hairline watcher, the "few pixels under the bar" fill on both devices,
  the readers of `#accTop`'s box re-pointed on the desktop too, his PC at 200% added to the leak check, and cure 1 of
  the keys' lift if allowed (+1.5 h).
- Pass D: **1.5 h**. Pass E (D3097, D3098, D3099, D3100): **4 h**.
- **Build: about 30–32 h; with the WALK check (about 12 h, now with answer A's and C's cases) about 43 h** — was 36.

---

## 5. D3101's failing test, written now as a proof (scratch only)

`d3101-proof.test.tsx.txt` (run from `src/ui/` as `zz-u6p0-d3101.test.tsx`, then removed; its run `d3101-proof-run.txt`).
Kestrel on 149 opens Hunter's short row under "▾ 142" and picks View; Saber ends Hunter's Plan of 149 unseen; then:
- **"▸ 150" opened, Save → RED today:** expected nothing written and the note once; got **View written, no note**.
- **A search "Hun" typed and cleared, Save → RED today:** the same — View written, no note.
- **Control, nothing between, Save → GREEN today:** refused with the note (U5's R8a).
So D3101's fix is the short row's: it must hold what it showed of his access at the open and compare it at the Save.

---

## 6. Has KR landed? Has the bell section touched `AdminPage.tsx`?

- **S1's KR has not landed** — not in this branch and not in `main` (`git log origin/main` holds no KR commit). On
  `origin/claude/msq-s1-guard-6ae5e1` (last commit 1 Dec 26): KR's failing-first tests (`e9e462773`), KR-1a
  (`df9f606d9`) and KR-2 (`951e0f927`) are built; KR-1b has a brief only; KR-3 and KR-4 are not built. None of S1's
  changes since its base with this branch touches `AdminPage.tsx`, `UsersPanel.tsx`, `usersfilter-model.ts`,
  `postout.css`, `15-admin-help.css`, `kbscroll.ts` or `topbarvar.ts`.
- **No branch has touched `AdminPage.tsx` or `15-admin-help.css`** since its base with this branch — the bell branches
  (`night-1125-bell-pages-170`, `postout-bell-look`) and every branch pushed since 20 Nov 26 searched. `HANDOFF.md`: the
  bell section (S3) has not started. U6 reaches the file first (decision 4 stands).

---

## 7. What I could not measure, and why

- **Anything only his iPhone shows:** Apple's font (not on a PC), the spring at the foot (no test browser springs), a
  pinch, a finger's flick, the real keyboard and Safari's own pan to a focused box (a stand-in was used), a fractional
  gap between the bar and a stuck part at his zoom.
- **G from the film:** both films jump to a heading that cannot reach the line (§1 item 11).
- **His PC's Chromium font** (not asked of the page — Segoe UI by Windows' default, unchecked).
- **The by-eye comparison of the kit's drawing with each approved drawing** — left to Pass C2's spec, which needs the
  built shape (§3, the approved drawings).
- **The phone's pinned rows in Chromium** (his PC at 200% takes the phone's layout) — WebKit only here (§1 item 10).

**Readings named in this report (none settled here):** the column heads under an empty "People · 0" (D3099, §1 item 9);
a fourth look for the zoomed phones (R4, §1 item 5); the zoomed shortest phone with the keys up (R5, §4).

---

## 8. The coordinator's answers (chat 235, Opus 5.5, 3 Dec 26) — these govern Passes A–E

1. **Decision 6, both devices — confirmed as §4 proposes:** `overflow: clip` on `.adm-pane`; on a phone the wrapper
   sticks, on a desktop `#accTop` itself (answer A, D3102); the phone's top row rebuilt by the three rules, measured equal
   to today (§3 T) — a narrower button or a moved form is never a new baseline; the part sticks a few pixels up under the
   bar (−6 phone, −4 desktop); the hairline only while stuck, by one IntersectionObserver on a 1px marker; nothing at rest
   moves (D3006's 18px and the U4/U5 specs' `top-row` box stand at rest). The stuck look is checked against card A's
   drawing and `j6-p-mid` by the drawing check, each difference over ~2px named.
2. **The root's pad:** the bar plus the stuck part's measured height, on both devices, set only while Admin → Users is
   on screen.
3. **The portal, answer C (D3104):** option (a) — from `UsersPanel`, drawn whenever the Admin page is up at a desktop's
   width; a jump pressed on another Admin page calls back to `AdminPage` to open Users, and the run is asked by an effect
   once Users is shown — never a scroll of a hidden page. The screen-reader name stays a marked placeholder until a fresh
   Fable's words are put to him (D2441, D2611).
4. **The column's room** is counted to the card's foot at the page's end (§1 item 1), as §4 writes it; the body's 120px
   is not moved (it is the whole app's).
5. **The keys' lift: cure 1 is allowed**, scoped exactly so — the page lift's ceiling becomes the larger of the visible
   top and the root's own `scroll-padding-top`; where the root carries no pad (every page but Admin → Users — checked:
   no page sets one on the root today) nothing changes, and a test pins that, seen failing first for the Users case.
   It lands in Pass C2. The 375 phone at 200% with the keys up (20px of room) is not built for: an item for his iPhone
   look.
6. **D3101 first**, before Pass A, its own commit, red first (§5's proof made the test `msq-s2-u6-d3101.test.tsx`), by a
   fresh Opus. Its reads fold into U6's read of four of the finished code (Astra, a fresh blind Opus, a fresh blind
   Fable, the security reader) — nothing reaches `main` before them; named on the reads list.
7. **Pass E** (after D): D3097 (his words exactly, from card 64 as a fresh Fable worded it — no further review), D3100 (the
   arriving man's new test; the pin's comment, `squadrons-model.ts`'s head comment and `ui-contracts.md`'s line
   corrected — the leaving man's pin stands), D3099, and D3098 (needs C2's pad).
8. **Put to him, drawn first, before the pass that needs each** (a separate helper, cards 70 on, the questions page):
   (a) R4's fourth look for the zoomed phones (before C1 — C1 builds the three looks and, until he answers, the card's
   recommendation as the interim, pinned "— changes at his card"); (b) D3099's column heads under an empty "People · 0"
   (before Pass E — interim if unanswered: the line gone, the heads kept, pinned the same way); (c) D3100's other
   squadrons' headings on Admin → Users (drawn, not built); (d) card C's screen-reader name, a fresh Fable's words.
9. **Checks added:** his PC at 200% (Chromium, the phone's layout) joins the leak check in C2 and the walk (§1 item 10).
   G stays 8px; the white heading is `--ink` over `--ink-2` — no new colour.
10. **Size accepted:** about 30–32 h of building plus about 12 h of WALK check.
