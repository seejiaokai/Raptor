Opus 5.5 (claude-opus-5-5)

# Walker P — his iPhone — S2's card answers + the posting guard (chat 244, 4 Dec 26)

**Status: DONE.** Walk: 306 pictures · 27 scenarios walked (A1, A2–A5, A8, A15, A25, A27, A29, A39, F1–F6, F26, F39,
F40, F55, F72, F81, F82, F84, F88, F96; parts not walked named below) · 2 open findings (P-F1, P-F2) + 2 leads for the
host. About 35 minutes of walking (00:35–01:06 by the PC's clock), inside the 90-minute cap.

## Set-up and instruments

- Browser: WebKit 402×874, deviceScaleFactor 3, hasTouch, isMobile (Playwright's WebKit on Windows). Frozen build
  `D:/wt/u6c-dist-3b1e19143`, bundle `index-BSYqDXQl.js` checked on every load, served inside the browser (no port
  bound). World `cards` copied to `raptor-port/.tmp/n244-p/worlds/`, laid by `layWorld` into each fresh context; the
  headings asserted after the first sign-in ("People · 59", jumps People 59 · Outgoing 1 · Incoming 1 · Others 1).
  People took turns in one tab (sign-out, sign-in) only after a write.
- Presses: every chip, card button, jump, row and menu row by a finger (`page.touchscreen.tap`) at its own measured
  middle; a picture within ~100 ms of the lift (`…-tap.png`) and the settled one. A Leave War grid cell (not pinned) was
  brought into sight by the browser's own `scrollIntoView` before its tap — a set-up scroll, named. The drag window was
  opened by a MOUSE drag in WebKit (WebKit takes no outside finger drag; the app arms a mouse at 4 px, a finger after a
  180 ms hold — only his iPhone shows the finger's). The page was moved by the browser's own scroll: instant = a hand's
  drag, smooth = the flick's stand-in (WebKit takes no outside gesture). The native role box was never driven.
- Fonts: every test browser here draws Arial; his iPhone draws Apple's wider letters — every fit below is Arial's.
- Day: 4 Dec 26, the PC's real day; no clock moved anywhere in run P.
- Errors: no console error, page error or failed request on any page of any run (each run's error row is empty).
- Ground crew named before the steps: 142's Personnel — Cotter, Ratchet, Widget (none with a sign-in in `cards`; Widget
  was given one by a finger on his Users row for A8's sign-in case). 149 has no ground crewman in `cards` (149's men:
  Condor, Merlin, Gannet, Falcon, Shrike, Osprey, Harrier, Raven, Kestrel) — A8's "150 ground crewman" walked on 142's
  as a stand-in, named. Men with no sign-in: Comet, Forge, Havoc, Trident, Blade, Cobra, Vandal, Ace (142).

Pictures: `raptor-port/docs/img/handpass/2026-12-04-msq-s2-u6c/p/`. Scripts: `raptor-port/scripts/handpass/n244/p/`.
Logs and per-run JSON: `raptor-port/.tmp/n244-p/` (`s1-one.txt`, `s1-b.txt`, `s2.txt`, `s2-slide.txt`, `s2-slide2.txt`,
`s3-pick.txt`, `s3-pu.txt`, `s3-first.txt` (P5's run), `s4.txt`, `s4-layers2.txt`, `s5.txt`, `s6.txt`, `probe2.txt`,
`probe3.txt`, `probe4.txt`).

## Open findings

### P-F1 — FAIL (against the build's own call, D3163; S5 SHOW HIM): on the phone a squadron picked while Users is scrolled opens at the OLD page's place, not at its top
- Presses (reproduced twice, Saber and Hunter): `cards`, sign in `ad`; ☰ → Admin → Users; flick to the foot (142 at
  y 2848, "Others" lit); ☰ → the squadron line → tap "149". The menu stays open after the pick (picture
  `P4-02-pick-149.png`: the menu over 149's Users). Close the menu by a tap on the dim area right of it.
- What showed: behind the open menu 149's Users stood at its top (the frame recorder: "People" lit); the moment the menu
  closed, the page jumped to 149's FOOT (y 512 = 149's last scroll position) with "Others 3" lit (`P4-02-pick-149-rest.png`;
  recorder: lit others → people → others, last scroll 1.9 s after the tap, when the menu closed). Hunter with Basher's
  row open, picking 149: the same, y 512, Others lit (`P4-06-hunter-pick-149-rest.png`); no 142 row carried (PASS for
  that part).
- Expected: the build's call (D3163, S5) — "a squadron picked while Users is on screen opens the picked one at its top,
  People lit". On the phone the only door to the pick is the menu, and closing the menu puts the old scroll position
  back: the menu (Drawer.tsx's scroll lock) restores the page's scroll when it closes on the same page it was opened on,
  and a squadron pick stays on Admin, so 142's foot position is laid on 149 (clamped to 149's end). The lit jump agrees
  with what is in view (D3103 holds), so this is not a mismatch of lit and view — it is the page's place.
- Only his iPhone can show whether Safari's own scroll restoration does the same; the app's code path is the same there.

### P-F2 — FAIL candidate (WebKit only; for the host to reproduce, and his iPhone's look): on the existing posting's sheet the armed Delete card covers the SANS chip, and a finger on the card's words over it picks AND SAVES SANS
- Presses: `cards`, Hunter; Leave War → Forge's 9 Dec → ⋯ → Post out → Overseas, PO from 20 Dec → Post out. Tap Forge's
  28 Dec (the existing sheet, Overseas lit) → tap Delete: the card "Delete Forge?" hangs from the Delete chip
  (`P1-60-card-over-sans.png`). Tap at the SANS chip's middle (x 112, y 661) — which is ON the card (elementFromPoint:
  the card, 12 px below its top edge, 35 px right of its left edge).
- What showed: the card went, SANS lit and saved ("On 20 Dec: becomes SANS.", `P1-61-tap-sans-middle-under-card-tap.png`,
  and again `P1-7A-webkit-card-words-tap.png`). The same tap in Chromium with touch emulation did nothing — the card
  stayed (`P1-7A-chromium-card-words.png`). A finger on the card's words over the date box (point B), at its right (C), and
  the one-day sheet's card over its date box (D) did nothing in either engine (`probe3.txt`).
- Why it matters: WebKit (Safari's engine) moves a tap that lands on something not pressable to a pressable part near
  the finger; the card leaves a 3 px strip of SANS above it and a 52 px sliver at its left, so a finger near the card's
  top-left corner — where "Delete Forge?" is written — can land on SANS. On the existing sheet a chip commits at once,
  so the posting is changed to SANS and saved (its bell lines follow), by a tap on the question's words. Expected: a
  tap on the card is a tap on the card (nothing under it acts — as F85 asks of the pinned rows; S7 "never a sheet with
  none lit" holds). Also RECORD: at 402 the card hides SANS's word entirely on the existing sheet (`P1-28-Forge-card-lit-delete-tap.png`).
- Not reproduced on his device; it rests on the test browser's tap adjustment. Put on his look card: on his iPhone, arm
  Delete on a posted man's sheet and tap the "Delete …?" title near its left end.

### Leads for the host (to check — not my run's scenarios)
- **L-1 the 142 count.** Admin → Squadrons reads "142 · Home base · 59 people" and 149's page's fold "▸ 142 · 59 people"
  (`PX-142-count-squadrons.png`, `PX-142-count-149-page-fold.png`, `probe4.txt`); U6's world table for `cards` says
  "142 · 60 people". 142's own page shows People · 59 + Outgoing · 1 (Cinch, 4 Jan, ahead) + Incoming · 1 (Basher). The
  three places agree with each other (S3's agreement holds); whether 59 or 60 is right as of 4 Dec is the count walkers'
  (E / G) to judge.
- **L-2 a Plan holder told to ask the admin.** Hunter (Plan of 149) opening Condor's short row in 149's fold reads "No
  sign-in. Ask 149's admin to give him one first." beside "Edit on 149 →" (`P3-fold-people-Condor-1-open.png`) — Hunter
  can do it himself; L33 (words read as their reader). Not in run P's scenarios.

## Run P, scenario by scenario

### PU-P — the plain-user round by taps (A1, F96 phone parts)
| Check | Mark | What showed | Pictures |
|---|---|---|---|
| Users: search "outlaw", cleared by the keys | PASS | Outlaw alone under People · 59; cleared: the whole page back | `PU-01-search-outlaw-tap.png`, `PU-02-clear-tap.png` |
| Filter opened, closed by its own button | PASS | panel shown, then gone | `PU-03-filter-open*.png`, `PU-04-filter-closed*.png` |
| Own row (Hunter) cannot open | PASS | no row opened | `PU-05-own-row*.png` |
| The role explanation opened / closed by its line | PASS | open true → false | `PU-07-roles-open*.png`, `PU-08-roles-closed*.png` |
| Outlaw: 149 access View picked → Cancel → None; picked → Save ("Saved") → reopened View; put back | PASS | None → View → None after Cancel; View after Save | `PU-09a-view-picked*.png`, `PU-09-cancel*.png`, `PU-10-save*.png`, `PU-11-reopened*.png` |
| + Add a person opened, Cancel | PASS | opened, closed | `PU-12-add-open*.png`, `PU-13-add-cancel*.png` |
| Leave War: LL placed on Vandal 16 Dec, the day shows "LL", reopened, closed by ✕ | PASS | | `PU-14…PU-17*.png` |
| F96 SHOW HIM: the Post out sheet a person meets for "he's going to 149" | SHOW HIM | "Ace Post out ✕ · Posting · ✓ Overseas Sqn · Delete · SANS · PO from Thu 10 Dec 26 · On 10 Dec: archived. · Post out" — three chips, Overseas lit, nothing about a move; a tap on the lit chip does nothing (P1). A person meaning a move most likely leaves Overseas lit → the man is archived (and suspended if he has a sign-in) on the date | `PU-18-F96-postout-sheet.png`, `P1-03-postout-opens.png` |
| The bell | NOT WALKED | not reached in time on this run (D's plain-user round carries it on PC) | — |

### P1 — the three doors by touch (A2–A5, F1–F6, F6, F26, S7)
| Scenario | Mark | What showed | Pictures |
|---|---|---|---|
| A2/F1 one-day sheet opens on Overseas Sqn | PASS | "✓ Overseas Sqn" lit, Delete, SANS; "On 10 Dec: archived." | `P1-01-day-tap*.png`, `P1-02-more*.png`, `P1-03-postout-opens*.png` |
| F1 the lit Overseas tapped once and ×5 fast | PASS | stays lit, the line unchanged, no error | `P1-04-*`, `P1-05-*` |
| A2/F2 SANS, SANS again ×6; Delete, Delete again — no card before Post out | PASS | one chip lit throughout; lines "becomes SANS." / "deletes him automatically. Days he flew keep his puck." | `P1-06…08*.png` |
| F26/S7 one-day: Post out → card; Cancel on screen | PASS | card 674–808, Cancel 751–795 of 874, the finger at Cancel meets Cancel | `P1-09-card*.png` |
| S7 one-day: card up, the lit Delete ×1 and ×5 | PASS | card stays, Delete lit, nobody deleted, no error (the card hangs over the date box and line, Delete stays reachable) | `P1-10-*`, `P1-11-*` |
| A2/F2 card up → Overseas | PASS | card gone, Overseas lit, nothing posted | `P1-12-*` |
| S7 Cancel leaves Delete lit, sheet up | PASS | | `P1-13-*` |
| A2 Overseas, 20 Dec, Post out → reopened | PASS | one posting; reopened Overseas, 20 Dec | `P1-14…16*.png` |
| A4/F4 existing Overseas / SANS / Delete postings (Forge 20, Havoc 21, Trident 22 Dec): the lit chip ×1, ×5; closed, reopened | PASS ×3 | lit = saved each time; nothing changed; Trident's lit Delete: no card | `P1-20…23-{Forge,Havoc,Trident}*.png` |
| A4 a deliberate change saves: Overseas → SANS → Overseas, reopened each | PASS | | `P1-24…26*.png` |
| F26/S7/A5 existing: Delete arms the card (Cancel on screen); lit Delete ×1/×5 keeps it; Cancel → Overseas | PASS | | `P1-27…30*.png` |
| F25/A5 existing: armed → SANS (card gone, SANS saved); armed → Overseas (card gone, saved) | PASS | both reopened as chosen. NOTE: the SANS tap's middle lay under the card — see P-F2 | `P1-31…34*.png` |
| F5/A39 existing: armed Delete, then a tap outside / the ✕ → reopened the saved Overseas | PASS | the outside tap closed card AND sheet together; nobody deleted | `P1-35…37*.png` |
| F5 "leave the Leave War and come back" with Delete armed | RECORD | on a phone the first tap on ☰ closes the sheet (and its card) rather than opening the menu; nobody deleted; reopened Overseas 20 Dec (`p-s6`) | `P6-27-F5-armed*.png`, `P6-28-F5-on-admin.png`, `P6-29…30*.png` |
| A3 drag over two men (Blade, Cobra) | PASS | ⋯ holds CSE, OD, Attach, Other — no Post out | `P1-40*.png`, `P1-41*.png` |
| A3/F3 drag window, one man (Blade 15–17 Dec): opens on Overseas | PASS | | `P1-42…44*.png` |
| A3/F3 drag window chips: lit ×1/×5, SANS again, Delete again | PASS | | `P1-45…48*.png` |
| F26/S7 drag window: card, Cancel on screen; lit Delete ×1/×5 keeps it; Cancel → Delete lit | PASS | | `P1-49…51*.png` |
| A3 drag window: card → Overseas, 21 Dec, Post out → reopened Overseas 21 Dec | PASS | | `P1-52…55*.png` |
| A3 the quick drag gesture | NOT WALKED | WebKit takes no finger drag; the mouse stand-in was one speed — his iPhone only |  |
| F6 each sheet's chips measured (402) | RECORD | one-day and drag: Overseas 25–198 and Delete 204–377 on one line, SANS alone below (25–198), each 173×30, no word cut (Arial); ground crew: two chips on one line, 173×30. Existing sheet the same layout (`P1-60`). 30 px tall chips — a finger's size is his call (D487) | `P1-03`, `P1-44`, `P6-02` |

### P2 — the fold laid out on a phone (F40, A15, F55 at 402; S1) — beside `c84-a-p.png`
| Scenario | Mark | What showed | Pictures |
|---|---|---|---|
| set-up: Kestrel posts Harrier out 16 Jul 27 by the one-day sheet, chip left as it opens | PASS | Overseas lit, "On 16 Jul: archived." | `P2-00-harrier-day*.png`, `P2-01-harrier-sheet.png` |
| F40/A15 "▸ 149 · 9 people" opened → People · 8 / Outgoing · 1 (Harrier) / Incoming · 1 (Heron), in order; 8 + 1 = 9, Heron not counted | PASS | Condor, Falcon, Gannet, Kestrel, Merlin, Osprey, Raven, Shrike; nothing sideways; laid as drawn it matches `c84-a-p.png` part for part (one look by eye; the drawing check is E's) | `P2-02-fold-149-tap*.png`, `P2-03-fold-149-open-as-drawn.png`, `P2-04-fold-149-moving-parts.png` |
| S1 / F44 the tag: the fold's vs 149's own page | PASS (alike) + RECORD (drawing) | both "posting out 16 Jul · Overseas Sqn" and "posting in 14 Dec"; the drawing's shorter "posting out 16 Jul" differs because its Harrier had no choice | `P2-04`, `P2-05-149-own-page-outgoing-incoming.png` |
| F55 the fold's rows at 402 | RECORD | rows 46 (People) / 47 (with a tag) tall, one name line each, no name cut; Harrier's tag 111–324 inside the row (to 365), 41 px spare in Arial — with Apple's wider letters the tag is the line most likely to tighten; Heron's 116–228. Dots: the fold's short rows draw none (as the drawing) | `P2-03`, `P2-04` |

### P3 — a row opened half under the pinned rows (F82 phone, F88, A27 phone; F84)
The pinned rows' foot, read as where a finger stops meeting them: y 142 (the drawn box ends at 131; the 11 px below it
also takes the finger). Each row laid with 45 % of it under that foot, the finger on the middle of its showing part
(checked to be that row first).
| Row | Mark | What showed | Pictures |
|---|---|---|---|
| People — Rune | PASS | opened; the page slid 13 px; his name at 142.5 — whole, just under the pinned rows | `P3-people-Rune-0-before.png`, `…-1-open-tap.png`, `…-1-open.png` |
| Outgoing — Cinch | PASS | slid 21 px, name at 142.5 | `P3-outgoing-Cinch-*` |
| Incoming — Basher | PASS | slid 21 px, name at 142.5 | `P3-incoming-Basher-*` |
| 149's fold, People — Condor | PASS | slid 13 px, name at 142.5 (short row: Cancel, "Edit on 149 →") | `P3-fold-people-Condor-*` |
| 149's fold, People (Merlin), Outgoing (Harrier), Incoming (Heron) | RECORD | the page ends before these rows can reach the pinned rows (page max 3482; rows stay at 285 / 530 / 638) — the case cannot arise on this world at 402 | `P3-fold-*-0-cannot.png` |
| F84 a row fully in view (Saint) | PASS | opened, nothing moved | `P3-inview-Saint*.png` |
| F84 the page's last row (Heron) at the page's end | RECORD | cannot reach the pinned rows (as above) | `P3-last-Heron-0-cannot.png` |
| F88 Outlaw opened half under, his sign-in box tapped | PASS | name at 142.5; the box 201–241 below the pinned rows, Save on screen (443); focus in the box. The keys rising: his iPhone only | `P3-people-Outlaw-signin-*.png` |
| A27 with Filter open | NOT WALKED | time spent on P-F1/P-F2's reproduction |  |
| F88's pinch | NOT WALKED | no pinch in WebKit here; no pinch surface changed (the combined list's set-aside) |  |
| "Smoothly, once" (F82) | RECORD | one scroll each (the recorder in p-s2 read only the end); the slide's feel: his iPhone |  |

### P4 — a squadron picked while scrolled (F81, A25 phone; S5)
| Scenario | Mark | What showed | Pictures |
|---|---|---|---|
| F81/S5 Saber, 142 at its foot, picks 149 | **FAIL (P-F1)** + SHOW HIM | first frame: the menu open over 149's Users at its top (People lit behind it); at rest after the menu closes: 149's FOOT, Others lit; pinned rows solid (background rgb 20,24,29, opacity 1) | `P4-01-saber-142-foot.png`, `P4-02-pick-149-tap.png`, `P4-02-pick-149.png`, `P4-02-pick-149-rest.png` |
| F81 flicked to the foot again on 149 (L24) | PASS | Others lit, pinned rows solid; back at the top | `P4-03-149-flicked-to-foot.png`, `P4-04-149-back-at-top.png` |
| A25 Hunter, Basher's row open far down, picks 149 | RECORD (rows/counts PASS; place = P-F1) | 149's own rows and counts (People 9, Incoming 1, Others 3), no 142 row open; landed at 149's foot | `P4-05-hunter-142-row-open.png`, `P4-06-hunter-pick-149*.png` |
| A25 Hunter picks 150 (View only) | RECORD | lands on View-only Sched; the menu holds View-only Sched and Help only — no Users | `P4-07-hunter-pick-150-viewonly*.png` |
| F81 at the zoom where the jumps stand two rows of two | NOT WALKED (pick); see A29 for the jumps' rows |  |  |

### P5 — the phone's jumps after a search and another Admin page (F72)
| Scenario | Mark | What showed | Pictures |
|---|---|---|---|
| "cinc" typed; Admin's list and Squadrons carry no jumps; back to Users | PASS | searching: People 59 (grey) · Outgoing 1 (lit) · Incoming 1 (grey) · Others 1 (grey); on the Admin list and Squadrons no jumps drawn; back: "cinc" kept, the same four, Cinch alone | `P5-01…07*.png` |
| F72's PC window-drag part | NOT MINE | (F's) |  |

### P6 — ground crew by touch (A8 fresh sheets; F39's phone look)
| Scenario | Mark | What showed | Pictures |
|---|---|---|---|
| A8 one-day, Widget (no sign-in) | PASS | two chips, no SANS, Overseas lit; lit ×6 nothing; Delete again; card; Cancel; back; "On 10 Dec: archived." (no account named) | `P6-01…06*.png` |
| A8 drag window, Ratchet | PASS | two chips, Overseas lit | `P6-07*.png` |
| A8 existing sheet, Cotter (Overseas 20 Dec) | PASS | two chips, Overseas lit, lit ×6 nothing, card, Cancel → Overseas | `P6-08…10*.png` |
| A8 with a sign-in: Widget given "wkwidget@mail" on his row ("Widget can sign in now"), then Post out | PASS | two chips, Overseas lit; "On 10 Dec: archived, account suspended."; Delete card: "…deletes him automatically, with his account. Days he flew keep his puck." | `P6-22…26*.png` |
| A8 old no-choice records | NOT MINE | (G's) |  |
| F39 phone: Cinch (Outgoing) opened on Users | PASS | no posting control, no chip; buttons None/View/Plan ×2, Give sign-in, Archive, Delete, Cancel; no "nothing else" words | `P6-20-F39-cinch-row*.png`, `P6-21-F39-cinch-row-open.png` |

### P7 — close every layer by touch in WebKit (A39 phone)
| Scenario | Mark | What showed | Pictures |
|---|---|---|---|
| one-day, the date calendar open (it floats over the sheet's head, the sheet dimmed); a finger on the dimmed Delete chip | PASS | the finger meets the calendar's scrim; the calendar alone closes, Delete NOT picked, nothing posted | `P7-11*.png`, `P7-12*.png` |
| existing, the calendar open; a finger on the dimmed SANS | PASS | the calendar alone closes, SANS not saved; reopened Overseas 20 Dec | `P7-14…16*.png` |
| one-day, the Delete card up; a finger on the grid behind the sheet | RECORD | one tap closes the card AND the sheet; nobody posted (Comet's later day opens the ordinary bid sheet) | `P7-13*.png` |
| L4 one-day: Cobra's Post out (SANS picked), Vandal's day tapped behind | PASS | the tap closes the sheet; nothing carried | `P7-17*.png` |
| existing: Forge's Delete armed, Trident's posted-out day tapped behind | PASS | the sheet closes, no card carried; Forge reopened Overseas 20 Dec | `P7-05*.png`, `P7-06-forge-reopened.png` |
| Users: Filter, an open row (Cancel), the role explanation, the Add form — each by its own close | PASS | (PU-P rows) |  |
| p-s4's first two layer rows (a tap on the sheet's head with the calendar open) | script's | the sheet's head lies UNDER the floating calendar, so the finger met the calendar card — my aim, not the app; superseded by p-s5's rows. In that run the next taps closed the calendar on the scrim and then pressed Post out with Overseas lit, posting Comet — the app did what was pressed | `P7-01…03*.png`, `P7-07`, `P7-08` |

### If time — A29 stand-ins (named: Safari's page zoom played by the window divided by the zoom; deviceScaleFactor kept at 3)
| Size | Mark | What showed | Pictures |
|---|---|---|---|
| iP150 (268×583) | RECORD | jumps two rows of two (People 59 · Outgoing 1 / Incoming 1 · Others 1), nothing sideways; search, Filter, a row (Outlaw) all reached | `A29-iP150-01…04*.png` |
| iP200 (201×437) | RECORD | jumps two rows of two, their counts left out ("People", "Outgoing"…), nothing sideways; search, Filter, a row reached | `A29-iP200-01…04*.png` |
| Real keys, toolbar, bounce, pinch (A29, F92) | NOT WALKED | his iPhone only — his look card |  |

## What only his iPhone can show
- P-F1: whether Safari itself also restores the page's place when the menu closes (the app's own code does it).
- P-F2: whether his finger on the "Delete …?" title near its left end lands on SANS (WebKit's tap adjustment).
- The drag window by a finger (a 180 ms hold, then a drag), quick and slow; the slide's feel (F82/F92); the keys over
  F88's sign-in box; Apple's wider letters on Harrier's fold tag and the 173-wide chips; the bounce at the foot (L24).

## Lessons named by run P's scenarios, and what showed
- L1 (state × reading): the three doors × Overseas/SANS/Delete × lit-tap/armed/Cancel/reopen — all one-lit (P1, P6).
- L3 (what tells him a press happened): lit chip taps change nothing on screen, by design; a chip change shows its line.
- L4 (the page behind a window): a tap behind closes the sheet; nothing carried (P7).
- L5 / L47 (a row moved into sight, both measures): names at 142.5 against a finger-measured foot of 142 (P3).
- L8 (the drawing): the fold matches `c84-a-p.png`; the tag differs only by S1.
- L9 (measure every list): F55 rows and F6 chips measured.
- L10 / L24 (shown again, flicked to the foot): P4 — and P-F1.
- L12 (every door): one-day, drag, existing, ground crew on each.
- L19 (each way a window closes, touch in WebKit): Cancel, outside, ✕, the scrim, ☰ (P1, P7, F5).
- L22 / L30 (pictures right after each lift): every tap pictured; no tint or see-through cell seen in the lift pictures I opened.
- L23 / L23b, L25, L27, L28 (what a press opens proved before pressing inside; nothing scrolled first): sheets, cards and
  calendars pictured before any press in them.
- L28 also: the card's Cancel always on screen (y ≤ 819 of 874).
- L32 (readings): S1 and S5 pictured both sides; S5 shown as built AND as it lands on the phone (P-F1).
- L33 (words read as their reader): Widget's sign-in lines read right; lead L-2.
- L34 / L37 / L40 / L49 / L51: L34 — the half-hidden row pressed by a real finger, the page's place read after; L37 — the
  "at its top" claim set beside what landed (P-F1); L40, L49, L51 not exercised on this run.
- L13, L18, L21: not applicable / his iPhone (as the combined list says).

## Scripts (all in `raptor-port/scripts/handpass/n244/p/`)
`p-lib.mjs` (copied from `n235/p/p-lib.mjs`, its folders changed, the Leave War posting readers added), `p-probe.mjs`,
`p-s1.mjs` (P1, P6 doors), `p-s2.mjs` (P2, P3), `p-s3.mjs` (P4, P5, PU-P), `p-s4.mjs` (P7 first try, A29),
`p-s5.mjs` (P7), `p-s6.mjs` (F39, A8 sign-in, F5), `p-probe2.mjs` / `p-probe3.mjs` (P-F2, both engines), `p-probe4.mjs`
(lead L-1).

## Housekeeping
Every script and browser I started is stopped. One WebKit network process from a run I stopped (started 00:54 today)
is still listed by Windows but answers "no running instance" to a kill — a dead entry, like twelve older ones from
earlier days that are not mine (left alone). No app, test or record file changed; nothing committed or pushed; no lock
taken.
