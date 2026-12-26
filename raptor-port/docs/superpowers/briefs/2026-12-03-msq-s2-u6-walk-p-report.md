# U6's walk — walker P's report (his iPhone; chat 235's night, 3 Dec 26)

Model: Opus 5.5 (claude-opus-5-5).

**Build walked:** the FIXED frozen build `D:/wt/u6-dist-2cbe70819`, bundle `index-T2fanHcW.js` (checked on every load),
served inside the browser at `http://localhost:4796`. **Browser:** Playwright WebKit 402×874, deviceScaleFactor 3,
hasTouch, isMobile; on its side 874×402. **Font drawn:** the page names Inter Tight, which is not on this PC; WebKit drew
its fallback, whose measured widths equal Arial's exactly (canvas: Arial 232.09 = sans-serif 232.09 = "Inter Tight"
232.09; Segoe UI 237.24) — every fit below is Arial's; his iPhone draws Apple's wider letters.
**Stopping line** read as the root's scroll padding (the bar, 49) + `--pin-band` (93) + 8 = **150** upright; on its side
59 + 61 + 8 = **128**; with the failed-save band 85 + 93 + 8 = **186**.
**Walking time:** 08:56–09:33 (37 minutes; cap 90). Every world laid by `layWorld` into a fresh context, whole-checked
("People · 59", four jumps) after each load. No clock moved. No console errors, page errors or failed requests in any run
(each script's `errors` line: none).
**Stand-ins, named:** WebKit takes no outside drag or wheel ("Mouse wheel is not supported in mobile WebKit"): a slow drag
is the browser's own instant scroll in 10–40px steps, a flick the browser's own smooth scroll, a finger drag during a run
an instant script scroll (no touch events — see J08). The keys are the stand-in keyboard (window.visualViewport replaced,
336 high upright, 200 on its side; Pass C2's K walk) — it proves the app's handling, never his keys. Selects (Role, Seat,
CAT) picked by the driver's `selectOption` (an iPhone's picker wheel cannot be driven). The phone's turn = the window
resized. J42's set-up presses on the Leave War and Archived row used the driver's tap (parts that are not pinned).

## Faults first

### F-P1 — tapping the pinned search box moves the page when the keys come up (the fixer's open question: proven, on the stand-in keys) — FAIL
- **Presses:** jump142, Hunter, Users; scroll to 1500 (band stuck); tap the stuck search box at its own place (the page
  does not move: 1500); the keys rise (stand-in) → **the page moves to 1418 (−82px)**: the list slides down 82px under
  the band (Outlaw 147 → 229; picture pair). The box itself stays at 68.5 (pinned). After that, a second tap in the box,
  a typed space and Backspace move nothing (1418 held); keys down — 1418 stays.
- **Seen four times:** p-s2 X1 at 1500, 2848, 300 (each −82); p-s3 X1r at 1500 and 2200 (−82, fresh world); p-s6 J44 on
  `cards` signed in as Saber (−82); with the keys already up from a row's sign-in box, a tap on the search box moved the
  page 1224 → 1142 (−82). **On its side** (desktop layout, p-s12): −48 at 1500 and 2400 (the line 128 − the box's top 81).
- **Expected:** the page does not move (the box is pinned and in sight; walker D's F1 fixed this for typed keys on the
  desktop). **Cause read from the numbers, not the code:** 82 = the stopping line 150 − the box's top 68.5 (and 48 on
  its side): the keys' lift "lowers" a focused box that stands above the pinned foot — the fixer's note on `kbscroll.ts`
  `lower` — and the pinned box cannot move, so the page does.
- **Control (correct):** an open row's sign-in box in sight at 514 with the keys' top at 538 → lifted to 490 (page +24),
  as built; a box in sight near the band → no move.
- **Pictures:** `X1r-1500-1-before.png`, `X1r-1500-2-tap-tap.png`, `X1r-1500-3-keys-up.png`, `X1r-2200-*`,
  `X1-1500-keys-up.png`, `X1-2848-keys-up.png`, `X1-other-box-then-find-tap.png`, `X1-other-box-then-find-settled.png`,
  `J44-search-pinned.png`, `X1-side-1500-before.png`, `X1-side-1500-keys-up.png`, `X1-side-2400-*`.
- **His iPhone only:** whether Safari's own pan adds to or hides this on real keys.

### F-P2 — a held jump is dropped when a Filter tick shortens the page at its foot (to check against the "browser moved it" exception) — FAIL
- **Presses:** jump142, Hunter; at the foot tap "Incoming" (held, white comes and goes); Filter → tick **WSOs** → the
  page shortens 2848 → 1161; the browser moves the page by itself to fit (one scroll event, no hand); **"Incoming" goes
  out, "From other squadrons" lit** on the first recorded frame — though Incoming's group is live and still shows Basher.
  The same with Pilots (1633) and Personnel (198) — these empty Incoming to "Nobody matches.", which J23 says keeps the
  group and its jump live. Seen in p-s10 and again in p-s11 (all three ticks, held and free).
- **Expected (J19):** "tick/untick … held and live, it stays". **Why it may be RECORD instead:** the scenario's row branch
  says "unless the page itself scrolled (RECORD whether the browser moved it)" — here the browser did move it, because the
  page had to shrink under the reader. The host decides; the light was "From other squadrons" with Incoming's heading at
  407–473, below the line.
- **Pictures:** `J19-r-WSOs-held.png`, `J19-r-Pilots-held.png`, `J19-r-Personnel-held.png` (and the `-free` twins).

## Each scenario of my share (the brief's order)

| Scenario | Result | What the screen showed | Pictures |
|---|---|---|---|
| **PU-P 1** | PASS | First Admin screen: Users, Squadrons, Squadron config, Data; no jump, no list under Users | `PU-P-1-admin-first.png` |
| **PU-P 2** | PASS | "‹ Users" whole; search and Filter one row; People 59 · Outgoing 1 · Incoming 1 · Others 1, each 77.5 wide, People lit; "+ Add a person" 328 = the jumps' row; "Waiting for access" 18 under it; no hairline at rest (re-read with my reader fixed: none) | `PU-P-2-users-tap.png`, `PU-P-2-users.png`, `PU-P-2-users-top.png`, `PU-P-5-users.png` |
| **PU-P 3** | PASS | Sticks at y 80; hairline 1px only while stuck; band 59–131 (72 tall, pad 93); at the foot "+ Add a person" and "‹" far above the bar; back at the top unstuck, no hairline. Smooth scroll to the foot 206ms. | `PU-P-3-stuck.png`, `PU-P-3-foot.png`, `PU-P-3-back-top.png`, `J34-flick-foot.png` |
| **PU-P 4** | PASS (row, Filter) · RECORD (outside tap) | Row opened/closed by Cancel, the row, a tap on its name (all close). Filter: opens 101–400, Pilots ticks "Filter · 1", "Clear all" keeps it open, closes by Filter; **a tap outside the panel that lands on a row closes the panel AND opens that row (Reaper)** — RECORD. Jump counts never changed. | `PU-P-4-open-*.png`, `PU-P-4-closed-*.png`, `PU-P-4-head-name-tap.png`, `PU-P-4b-filter-*.png`, `PU-P-4b-filter-close-outside-tap.png` |
| **PU-P 5** | PASS | "‹" → the first Admin screen, no jumps; Users → y 0, People lit, not stuck, no hairline | `PU-P-5-back-tap.png`, `PU-P-5-back.png`, `PU-P-5-users-tap.png`, `PU-P-5-users.png` |
| **PU-P 6** | PASS | Form 10 under the jumps (207 → 217), jumps kept, button gone; Cancel → button back 328 wide | `PU-P-6-add-tap.png`, `PU-P-6-add.png`, `PU-P-6-cancel-*.png` |
| **PU-P 7** (PU-D 9, Saber, 149) | PASS (walked parts) · NOT WALKED (new man's sign-in) | "People · 10" → Walkthree added: "People · 11", jump "People 11", the note "Walkthree added to the roster — set flight and quals on the Quals page", the form cleared and still open; Quals and Leave War show him; Squadrons "149 · 11 people". Role offered only once a sign-in is typed. Second man (fresh world, seat picked — my first try left the seat empty and the app rightly said "Pick pilot, WSO or personnel") with wkthree@mail and Post in Fri 4 Dec: "Walksix added — wkthree@mail can sign in now", "▾ Incoming · 1" and its jump appear, People stays 10 in that world. **Not walked:** signing in as wkthree@mail (no password known to the walk) and the reload. | `PU-P-7-*.png`, `PU-P-7b-*.png` |
| **PU-P 8** (PU-D 10, 142) | PASS | Outlaw's row: sign-in, Role, access lines, Save/Suspend/Archive/Delete/Cancel; "What each role allows" opens (table) and closes (▸); Role changed, Cancel, reopen → Member; Admin and Save → "Saved", row reads Admin; Suspend → "Outlaw suspended", the button becomes Enable; Enable → "Outlaw can sign in again"; Kraken (no sign-in) → "Give sign-in" → "Kraken can sign in now", one row (61 before and after). RECORD: the closed row's words do not change while suspended (the open row shows Enable). | `PU-P-8-*.png`, `PU-P-8b-*.png`, `J36-b-roles.png` |
| **PU-P 9** (PU-D 12) | PASS | Delete once → "Tap again to delete Ratchet"; Cancel → Ratchet still there, People · 61 | `PU-P-9-delete-once-tap.png`, `PU-P-9-delete-once.png` |
| **J04** | PASS · SHOW HIM | 12 taps (top/mid/foot × four): People's heading stops at 149.5 (line 150); Outgoing, Incoming, Others run to the end (2848) and stay lit; the pressed one lit on every frame, never two, never none; white shown then gone (painted rgb 241,244,247 → 182,192,203); at the foot the press of an already-reached group moves nothing and still whitens. WebKit's run 214–234ms. SHOW HIM: one line, the white after rest, the run length. | `J04-{top,mid,foot}-{people,outgoing,incoming,others}-tap.png` / `-stop.png` |
| **J05** | RECORD | Kestrel, cards 149 (People 9 · Incoming 1 · Others 3, max scroll 512): lit at 0 People, at half People, at full Others — **Incoming is never lit by place**; every press: People to 149.5, Incoming and Others to the end, each lit and white | `J05-149-top.png`, `J05-149-last.png` |
| **J06** | PASS · SHOW HIM | Slow, 40px steps: People → Outgoing at 2600 → Incoming 2640 → Others 2720; up: Incoming 2648 → Outgoing 2608 → People 2528; never People lit over the last groups. The smooth scroll skipped straight People → Others (frames). SHOW HIM: "in view" near the end. | `J06-down-*.png`, `J06-up-*.png` |
| **J07** | PASS | Held Incoming: (a) a tap on empty page, (b) a row opened (Cinch), (c) a tap in the search box, (d) Filter, (e) a scroll at the end that moves nothing, (h) `bas` typed (the page shrinks to 0, Incoming still lit) → still Incoming, page unmoved; (i) a scroll up → the place decides (Others). Repeated after a bell landing hold (Others held): (a)–(d), (h) keep it; (i) → People. | `J07-*.png`, `J07-bell-*.png` |
| **J08** | RECORD (c only) | A script scroll (±200) 60 or 130ms into the run to Others: the run stops, the light goes to People by place — but **Others' heading takes the white at the cut frame and keeps it ~1.3s**, off screen (its heading ~1,860 below). The stand-in sends no touch, so the app may not know a finger is there; a real finger drag is his iPhone's. (a)(b)(d)(e)(f) are wheel/key/scrollbar — D's and E's. | `J08-c-*.png`, `J08-c2-*.png` |
| **J10** | PASS | (a) Others then People 60ms later → only People white; 200ms later → Others' run had already ended at 199ms and whitened at 216, then People's (WebKit's short run; never two at once); (b) Outgoing then Incoming in the white and in the fade → Outgoing's white goes, Incoming's shows; (c) three fast taps → one white; leave Users mid-run, back after 2.5s → no late white, People lit. (d) keys — D's. | `J10-a-people-tap.png`, `J10-b-incoming-tap.png`, `J10-leave-return.png` |
| **J11** | PASS · RECORD | Outgoing folded ("▸ Outgoing · 1"), its jump still "Outgoing 1", live; pressed → "▾", runs; pressed again → stays open; Others folded → its jump opens it, "▸ View only" stays folded; with `cinc` typed and Outgoing folded, its jump opens it; **cleared → stays open (RECORD)**; left Admin (Edit Schedule) and back → both groups open (RECORD). From mid-list (stuck) the jump's box 120.5/103 before, right after, three frames on, at rest — unmoved. The heading pressed at the foot: page 2848 → 2782, unfold stays 2782. | `J11-*.png` |
| **J12** | PASS | Outlaw's row open, Role → Admin and sign-in typed "outlawx", no Save; each jump, a hand scroll, the white and fade → the row still open with the same values, no note, Undo still greyed (no new step). Cinch's row open under Outgoing, then Outgoing pressed → the heading at 149.5 (the longer page lets it reach), the row 181–539 whole under it. Not walked: Saber's short-row/archived-row parts, the throwaway Undo. | `J12-changed.png`, `J12-*-tap.png`, `J12-after-jumps.png`, `J12-cinch-outgoing-tap.png` |
| **J13** | PASS | Reduce motion: every jump lands in one step (one distinct scroll value), white from ~12ms to ~1,000ms, two colours only (no fade) | `J13-*-tap.png` |
| **J15** | RECORD | A tap on Incoming 70ms into the browser's smooth scroll down → lit People → Incoming, page to the end; during the smooth scroll up → Incoming → People (by place) → Incoming (the tap), page to the end. The rest is his iPhone's (A27). | `J15-down-tap.png`, `J15-up-tap.png` |
| **J17** | PASS | Incoming held; on the phone "+ Add a person" scrolls away, so a hand brings the page to the top first → the hold ends, People lit; Add → form; Walkfour typed; Role appears with a sign-in and goes when it is cleared; each jump with Add open → the form stays, Walkfour kept, People · 59; back at the top the form 10 under the jumps, the button gone; Cancel → the button 328 wide | `J17-*.png` |
| **J19** | RECORD · **FAIL (F-P2)** | Near the end (2698, Others lit by place): folding Outgoing, Incoming and unfolding → Others stays, never two, never none; at the end Cinch's row opened → Outgoing lit (the page grew, max 3152); closed → Others; held Incoming, a row opened/closed with no scroll → Incoming kept. Ticks: F-P2. | `J19-fold-*.png`, `J19-cinch-open*.png`, `J19-r-*.png` |
| **J20** | PASS · RECORD (4) | (1) `hun` at the top: People live and lit, the rest grey in place (boxes moved 0/0); (2) taps on each grey jump → nothing (no move, no light, no white); (3) `cinc`, `bas`, `kes` → only Outgoing, Incoming, Others live and lit; cleared → all live; (4) at the foot (Others lit) tap the stuck box, type `hun` → **the page goes to 0 (the list shrinks), Hunter at 313 in sight, People lit** (RECORD); (5) mid-list `zzqq` → "Nobody matches." at 269, all grey, none lit; (6) mid-list, a held People, one space → 1400 held, People held; (7) Saber on cards 149: `bol` → all three grey; `hun` → Others live and lit. (Enter: keys — D's.) | `J20-*.png` |
| **J22** | PASS | Incoming pressed; `hun` → Incoming grey, People lit; cleared → Incoming not lit again (People by place) | `J22-hun.png`, `J22-cleared.png` |
| **J23** | PASS | Personnel ticked: panel stays open, "Filter · 1"; Outgoing, Incoming and "From other squadrons" keep "· 1" with "Nobody matches." under each; jumps live, same counts; Incoming pressed → runs to its empty heading (white). `zzqq` → all grey; cleared → back live. "Showing 3 of 59 · Clear" clears the tick; "Clear all" clears and keeps the panel open | `J23-*.png` |
| **J31** | PASS | On its side: the column (sticky, 195 tall, scrolls inside itself: 431), the top row stuck, no row of jumps; each jump runs (People and Outgoing to the line 127.5 / 128 — the page is long enough on its side; Incoming and Others to near the end) with the column scrolled first for the last two; scrolling the column after the press → the light kept | `J31-*.png` |
| **J52** | PASS · RECORD | Each turn one set of jumps only (upright four in the row / on its side four in the column); the pad right at once (49+93 upright, 59+61 on its side); no sideways scroll; Walkfive typed in Add kept, form 10 under; Outlaw's Role Admin kept. The hold: Incoming upright → People on its side → Others upright again (dropped, the place decides) | `J52-*.png` |
| **J34** | PASS | Slow 10px steps 0–700: 63 stuck reads, 0 hits of any list part between the bar and the band, beside it, between the two pinned rows, or in the band's 10px foot; at the foot after the flick 0. The sweep, pinch and spring: the host's and his iPhone's. | `J34-stuck-700.png`, `J34-flick-foot.png`, `PU-P-3-stuck.png` |
| **J35** | PASS | No leak with (a) Add open, (b) Filter opened at the top then stuck, (c) a row open under the band, (e) a search typed (`a`, the page long enough) — every stuck read clean | `J35-*.png` |
| **J36** | PASS (b, d) · RECORD (a, e) · SHOW HIM (c) | (b) Outlaw's row just under the band: Role box at 219 (clear of 131), "What each role allows" opens below, in sight; (d) the "Saved" note while stuck at 813–849, readable; (a) Nomad archived, his Post in calendar opens as a card over a dimmed screen (the band dimmed under the scrim, the card 253–621, not over the band); the page did not move under a script scroll while it was open; (c) see X2; (e) blank band parts: the 8 between the two rows, the sides, the gap search–Filter → nothing; **a tap 2–9px under the row of jumps (the band's painted 10px foot) presses the jump above it** — the browser moves the click into the button (click recorded at y 125–128 for a tap at 134–140; four places: People, Incoming, the Outgoing/Incoming gap → Outgoing, Others) — RECORD, his iPhone's touch adjustment likely the same | `J36-b-*.png`, `J36-d-note.png`, `J36-a-*.png`, `J36-e-*.png`, `J36-e2-*.png` |
| **J37** | PASS · SHOW HIM | Panel at rest 177–476, stuck 101–400, "Nobody matches." 177–476, keys up 101–400 with the visible foot 538 (138 clear); scrolls inside itself (its content 297 fits); every tick reached by a finger in place, the page unmoved. **SHOW HIM: stuck, the panel (top 101) hangs over the row of jumps (103–131); a tap on "Incoming" lands in the panel — no run, the panel stays open.** Turning with keys up: not walked. | `J37-*.png` |
| **J39** | PASS · SHOW HIM | Waiting 18 under the button; the button 8 under the jumps, 36 high, 328 = the jumps' width; the form 10 under; stuck: search row top 59, jumps foot 131. Beside the drawings (their look) — SHOW HIM, none marked accepted. Real-iPhone fit in Apple's font: his look. | `J39-rest.png`, `J39-stuck.png`, `J39-form.png`, `J39-rest-beside-j6-p-149.png`, `J39-stuck-beside-j6-p-mid.png` |
| **J42** (People, Archived, Incoming, the block) | SHOW HIM | Each line made through the app; tapped from another page and from Users at its foot, twice each: **People** ("Posted out · now SANS", Nomad posted to SANS today by Hunter) → Users, Nomad ringed 476–539 in People, People lit, no white; **Archived** ("Posted out · archived") → ringed in Archived 472–544, no hold (Others lit by place); **Incoming** (Nomad restored with Post in 14 Dec — no new line; the earlier line tapped) → ringed in Incoming 477–540, Incoming lit; **block** ("Given Plan of 142 · Saber") → Kestrel ringed 568–614 in "From other squadrons", Others lit. All in sight, clear of the band (131), the keys on the page. A scroll after → the place decides. First attempt (spare man Kraken, not in the Leave War's visible rows on the phone): set-up failed — pictures `J42-*-noline.png`, `J42-setup-noperson-Kraken.png`, `J42-arch-error.png` are that attempt, not cited. | `J42-{people,archived,incoming,block}-from-{home,users-foot}-tap.png` / `.png` |
| **J44** | PASS · **FAIL (F-P1)** | Stand-in keys 336: Add's callsign, initials, sign-in, Seat, CAT, Role (all in sight at the top — no extra lift, 0 moved); Outlaw's sign-in low at 761 → lifted to 490–530, above the keys' 538, below the pinned 131; in sight near the band → 0; moving between boxes, closing and reopening the keys → no jump; **the pinned search box → −82 (F-P1)**. Not walked: the request's boxes (no request in `cards` — J01's set-up is E's/Q's), an archived man's name, the Post in calendar with the keys. | `J44-*.png` |
| **J45** | SHOW HIM | One line: jump People 149.5/150; Add 10 under; a cleared search with a row open — the row whole in sight (736–865); bell rings clear of 131; the keys' lift above the keys. With the failed-save band (`?savefail`, "Not saved — keep this page open · Retry", fixed 48–84): the pad 85+93, the line 186 — People's heading at 185.5, Add 10 under, a cleared-search row at 524 — none a band's height lower. Not walked: Quals' add-person opener; Tab (upright has no keys). | `J45-*.png` |
| **J54** | PASS · RECORD (e), (2) | Kestrel's short row under "▸ 149" (Hunter, jump142), View picked; `kes` → the row follows him into "View only" (344), pick kept; cleared by (a) Backspace, (b) select all + Delete, (c) the box's ✕, (d) select all + one space → each time the page goes 0 → 3028 in one step and the row stands 736–865, whole, under the band, View kept. **(e) Escape with the keys in the box → the search stays "kes" and the open row closes (its pick gone)** — RECORD. (2) controls: with `outl` the page is too short to move — not a real control. (4) Saber, cards 149: Hunter under "▸ 142", View, `hun` → carried into the block (300), cleared → back under "▸ 142", 736–865, View kept. | `J54-1-*.png`, `J54-1-space-b.png`, `J54-1-escape.png`, `J54-4-*.png` |
| **J57 (a)** | SHOW HIM | Saber, world 142: Osprey View saved ("Saved"); reopened — **Plan is greyed for a member ("Plan is for admins only"), so None was picked** (named); Undo in the top bar → the row still open, None kept, the Undo's own note "Undid: View of 142 given · Osprey" (no refusal note); another fold opened, `osprey` typed and cleared → the row follows, the pick kept (711); Save → "Osprey’s row changed while it was open, so nothing was saved. Open it again.", the row closes; Osprey holds None of 142. (e) afresh: View, Save → "Saved", holds View. | `J57-a-undo-tap.png`, `J57-a-undo.png`, `J57-a-refused.png`, `J57-a-reread.png` |
| **J18** (if time) | RECORD | first Admin screen: no jumps · top/mid: People lit · end: Others lit · `outlaw`: People live+lit, the rest grey · `cinc`: Outgoing only · `kes`: Others only · `mako`: all grey, none lit · `zzqq`: all grey, none lit · Add open: People lit · a row open: People lit. Not done: a tick emptying Incoming (J23 has it). | (log only) |
| **J29** (if time, on its side) | PASS · SHOW HIM | Tab from the Users entry: People, Outgoing, Incoming, From other squadrons, Squadrons, Squadron config, Data, then the search — the page unmoved (1500) throughout; the column scrolls itself to keep each stop in sight (0 → 17 → 161 → 236); rings inside the column (edge ≥ 0; "From other squadrons" at 0 — its ring touches the column's scroll edge, picture). With `hun`: the three grey jumps still stopped on — SHOW HIM. My first try started from a list row (script) — not cited. | `J29-b-plain.png`, `J29-b-hun.png` |
| **J40** (if time, on its side) | PASS | Tab down from "Data": the search, Filter, "+ Add a person" — the page unmoved (979) at each; the next Tab onto the first row moves it to show the row (71). Shift+Tab up from a row walks rows upward ~46px a row (12 steps did not yet reach the stuck row). | `J40-side-tab.png` |

**The coordinator's two extra checks:** (1) tapping the pinned search box itself with the keys up — **moves the page 82px
(F-P1)**; (2) a tap on a row's visible half under the pinned rows (X2: Outlaw, Nomad, Kraken, the row's top at 121, its
visible half 141–167 tapped at 154) → **opens in place**, the page unmoved, the editor's first box at 188, in sight under
the band; the row's name line stays under the band — **SHOW HIM** (the same reading as the desktop's F5 note).
Pictures `X2-Outlaw-tap.png`, `X2-Outlaw.png`, `X2-Nomad-*`, `X2-Kraken-*`. (A first try tapped 7px under the jumps
instead — that is J36 (e)'s finding, not a row.)

## Clashes on my run
- J05 (W2560/PC67 parts): E's. On the phone the short page scrolls 512: recorded above.
- J08 (f) (the 120ms reading, both sides): needs a wheel — not reachable in mobile WebKit; D's.

## What only his iPhone can show
Real finger drags, flicks and the first tap that stops a glide (J08 c, J15); real keys and Safari's pan with the pinned
search box (F-P1); the fat-finger tap under the jumps (J36 e); the fit in Apple's font (every fit here is Arial's); the
spring at the foot and a pinch (J34).

## Lessons my scenarios name — what showed
- **1** (a check over a list asserts its size): every lit/white read asserted four jumps drawn and the world whole first.
- **2 / 20 / 22** (painted, first frames): the white judged by its painted colour on every frame (241,244,247 →
  182,192,203); J08's white found on the cut frame itself.
- **3** (press the part at its own place): every tap measured; the driver's tap never used on anything pinned (the
  Leave War set-up only).
- **5 / 30 / 32** (the stopping line read, never assumed): read in two parts after fix round 1 — 150, 128, 186.
- **14 / 17** (a "nothing moved" step proves the press happened): X1 and J20 (6) read the keys' focus and the box's
  value before judging the page's place.
- **24** (a turn): J52 read both layouts' pads right after each turn.
- **28** (what a press opens pictured before anything in it is pressed): Filter, Add, the calendar, the bell — each
  pictured first.
- My own mistakes, caught before reporting: the hairline reader took the band's background for a line (fixed: the
  `::after` only); the leak look counted "‹ USERS" before the band sticks (fixed: stuck reads only); J31's judge expected
  Outgoing at the page's end (on its side it reaches the line); J29's first run started from a list row; J07 (b)'s first
  run looked for Basher in a world without him; PU-P 7's second man first tried with no seat. Each re-run, the earlier
  pictures of those tries not cited.

## Not walked, and why
PU-P 7: the new sign-in's own sign-in and reload (no password known). J12: Saber's short-row, copy-under-"▸ 142" and
archived-row parts, the throwaway Undo. J19: the Undo branch, "What each role allows"/Add redraws. J37: turning with the
keys up. J44: the request's boxes (needs J01's set-up), an archived man's name, the Post in calendar with the keys. J45:
Quals' opener. J57 (b)–(d): D's.

## Scripts (all under `raptor-port/scripts/handpass/n235/p/`, run from `raptor-port/`)
`p-lib.mjs` (the library) · `p-probe.mjs`, `p-probe2.mjs` (the page's parts, the font) · `p-s1.mjs` (PU-P 1–6, J04, J06,
J34) · `p-s2.mjs` (PU-P 4–5, J34/J35, X1, X2 first try, J07, J08, J10, J11) · `p-s3.mjs` (X1r, X2, J36 e, J08/J10 frames,
J11, J35 e) · `p-s4.mjs` (J12, J15, J17, J19, J20, J22, J23, J13, J05, J20 7) · `p-s5.mjs` (J31, J52, J36 a b d, J37, J39,
J23) · `p-s6.mjs` (J54, J57 a, J44) · `p-s7.mjs` (J42, J54 d) · `p-s8.mjs`, `p-s8b.mjs` (PU-P 7–9) · `p-s9.mjs` (J45,
J18, J40, J29 first try) · `p-s9b.mjs` (J29, J07 after a landing) · `p-s10.mjs` (J36 e again, J19 ticks) · `p-s11.mjs`
(F-P2 frames) · `p-s12.mjs` (X1 on its side). Logs and row dumps: `raptor-port/.tmp/n235-p/`. Every browser each script
started was closed by it.

**Walk:** 365 pictures (`raptor-port/docs/img/handpass/2026-12-03-msq-s2-u6/p/`; 7 of them from the failed first J42
set-up and a probe, named above, not cited) · 31 of 31 scenarios of my share walked on the phone (some in part, named
above) plus the two extra checks and J18/J29/J40 · open findings 2 (F-P1, F-P2), RECORDs and SHOW HIMs as listed.
