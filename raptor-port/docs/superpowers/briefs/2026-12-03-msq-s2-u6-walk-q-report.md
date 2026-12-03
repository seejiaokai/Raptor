# U6's walk — walker Q's report (phones at every zoom; chat 235's night, 3 Dec 26)

Model: Opus 5.5 (claude-opus-5-5).

**Build walked:** the FIXED frozen build `D:/wt/u6-dist-2cbe70819`, bundle `index-T2fanHcW.js` (checked on every load),
served inside the browser at `http://localhost:4797`. **Sizes:** **iP** WebKit 402×874 ×3 touch; **iP125 / iP150 / iP200**
321×699 ×3.75, 268×582 ×4.5, 201×437 ×6; **SE** WebKit 375×667 ×2 touch; **SE125 / SE150 / SE200** 300×533 ×2.5,
250×444 ×3, 187×333 ×4 — each zoom the window divided by the zoom and the density times it, a **stand-in for Safari's page
zoom**; **PC200** Chromium *started* at 2.5, window 768×365 (his PC at 200%, the phone's layout), pressed by the mouse.
**Font drawn:** the page names Inter Tight, not on this PC; the browsers drew the fallback, whose canvas widths equal
Arial's exactly (Arial 263.27 = sans-serif 263.27 = Helvetica 263.27 for one test string) — **every fit below is Arial's;
his iPhone draws Apple's wider letters.** **Stopping line** read as the root's scroll padding (the bar) + `--pin-band` + 8:
150 at iP and SE, ~150 at iP125/SE125, 184 at iP150/iP200/SE150 (two rows), 252 at SE200 (one to a row), 149.8 at PC200;
with the "Not saved" band 186 (iP) and 288 (SE200).
**Walking time:** 02:26–02:55 UTC (about 30 minutes of script time, plus reading; cap 90). Worlds laid by `layWorld` into
fresh contexts, whole-checked after each load ("People · 59", four jumps, where `jump142`). Clock moved only in J25 (the
test browser's clock, the page left open — a stand-in). **Stand-ins, named:** WebKit takes no outside drag or wheel — a
slow drag is the browser's own instant scroll in 8–10px steps, a flick its own smooth scroll; the keys are the stand-in
keyboard (window.visualViewport replaced; 336/zoom high on his iPhone, 260/zoom on the 375 phone) — it proves the app's
handling, never his keys; selects picked by the driver (no picker wheel); a part that is not pinned and lies off screen is
brought into sight by the browser's own scroll (a finger's stand-in), then pressed at its place.
**Errors:** none from the app in any walk script. One WebKit page error "SecurityError: The operation is insecure." on a
reload (J26) and once on a load whose sign-in had failed — the test browser's storage (as trap 10), not the app's.
**My own script slips (re-walked, not findings):** the first runs at SE200 and PC200 never reached Admin (the drawer's
link and the sign-in button lay below the short window) — the library fixed to turn the drawer and press Enter, and every
one re-walked; a select-all by Meta on WebKit typed after "kes" (re-walked with Control+A); a tap at iP150's "move between
boxes" landed on a jump when the box had gone under the pinned rows (a script artefact, no person taps a hidden box).

## New fault first

### F-Q1 — in the phone's taller looks, removing a Filter tick throws the page thousands of pixels away — FAIL (the host decides; reproduced 6 times)
- **Presses (iP150, Hunter, `jump142`):** mid-list at 1200 ("People" lit, Ghost and Grit under the band); Filter; the
  panel scrolled inside itself; tick **Master admin** → the list shrinks to Saber, the page falls to its foot (448),
  "From other squadrons" lit by place; then **"Clear all"** → **the page jumps to 2816** (Scribe, Sidewinder under the
  band — Saber's neighbourhood), "People" lit. The same by pressing the "Master admin" tick again (untick) → 2816.
- **SE150:** 1200 → tick → 600 (foot) → Clear all / untick → **4890**, "From other squadrons" heading at the line,
  "From other squadrons" lit. **SE200:** the J37 stuck pass moved +10,953; **iP200:** +9,249.
- **Controls:** his iPhone at 100% (one row of jumps): 1200 → 106 → **106 held** (no move); the 375 phone at 100%:
  313 → 289 (−24).
- **Seen:** q-r1 (two reps each, SE150 and iP150, and SE and iP), q-r2 (untick, iP150 and SE150), q-s3's J37 stuck pass
  (SE, SE150, SE200, iP200) — six separate runs.
- **Expected (J19):** "tick/untick … unheld, the light follows at once" — the light does follow the place, but the page
  itself should not run away: he was mid-People, ticked and unticked, and lands 1,600–4,300px from where he was (or
  stood after the tick), with nothing pressed but the tick.
- **Cause read from the numbers, not the code:** the page keeps whatever stood **behind the pinned rows** at the tick
  (Saber's row on iP150; the "From other squadrons" heading on SE150) at the same place when the list comes back —
  the shape of the browser's scroll anchoring that walker D's F5 traced to the pad. It shows only where the pinned rows
  are taller (two rows, one to a row), where more of the list hides behind them. Whether the build before U6 did the same
  cannot be walked here.
- **Pictures:** `R1-SE150-1-a-open.png`, `R1-SE150-1-b-tick.png`, `R1-SE150-1-c-clear.png`, `R1-SE150-1-d-close.png` (the
  page at 4890, "Others" lit), `R1-iP150-1-*.png`, `R1-iP150-2-*.png`, `R1-SE-1-*.png`, `R1-iP-1-*.png` (controls),
  `R2-iP150-b-untick-tap.png`, `R2-iP150-b-untick.png`, `R2-SE150-b-untick*.png`; `J37-SE150-stuck-open.png`.

## Faults already found, as they show at my sizes
- **F-P1** (a tap in the pinned search box with the keys up moves the page): the move grows with the zoom — **−82** at
  the 375 phone (same as P's), **−116** at iP150, **−184** at SE200 (`J44-SE-search-pinned.png`,
  `J44-iP150-search-pinned.png`, `J44-SE200-search-pinned.png`).
- **F-P2, F-E1, F-E2:** not met on my run (no held jump with a tick at the foot; no Tab ring at the column's foot; Users
  was never reached by widening a window).

## Each scenario of my share (the brief's order)

| Scenario | Result | What the screen showed | Pictures |
|---|---|---|---|
| **J03** (iP, PC200) | **PASS** · RECORD | First screen: Users, Squadrons, Squadron config, Data; no jumps, the root's pad `auto`, no band, on the first screen and Squadrons, Squadron config, Data, and back. Squadrons → 142 opens a Place picker, "Saved at once. The new place applies from tomorrow.", Save / Cancel; Cancel → closed (Hunter is offered no "+ New place" — RECORD). "Day templates…" opens full-screen, Done closes, page unmoved. Data: "A specific date" → its calendar opens as a card over a dimmed screen (iP 253–621; PC200 41–357), the date box pressed again closes it, the box unmoved. Same on PC200. | `J03-iP-0…11-*.png`, `J03-PC200-0…11-*.png` |
| **J49** (all nine) | **PASS** · SHOW HIM | iP: one row, counts, 77.5 ×4 equal; iP125: one row by words, no counts (45 / 58.9 / 58.9 / 44.3); iP150: two rows of two, counts, 94.1; iP200: two rows of two, no counts, 60.5; SE: one row, counts, 70.8 equal; SE125: by words, no counts; SE150: two rows of two, counts, 85; SE200: one to a row, counts, 113 (band 195 of the 333 window); PC200: one row, counts, 169.1. None cut, the page never wider. Each jump pressed from the top: its heading at the line (−0.5 to +0.2) or the page at its foot. A search (`hun`) greys in place, widths unchanged at every size. **Width sweep** (1px steps down to 55% and back up, at each density): iP and SE — equal with counts → (369) by words with counts → (347) no counts → (298) two rows with counts → (218) two rows no counts, and back up through the same edges in reverse (219, 299, 348, 370) — no cut, no wider page, the same look either way; iP150/SE150 — two rows → (196/197) one to a row with counts → (143) one to a row no counts. Not filmed frame by frame through a change (a resize is not Safari's zoom): a "squeezed frame" not proven either way. SHOW HIM: SE200's band 195 of 333; the counts all or none. | `J49-<size>-1-top.png`, `-2-press-incoming(-tap).png`, `-3-incoming-landed.png`, `-4-search-hun.png` for each size |
| **J50** (iP150, iP200, SE200) | RECORD · SHOW HIM | Mako (`cards` 150, three jumps): iP150 one row by words with counts (55.8 / 69.8 / 55.1); iP200 two rows, the third under the first (60.5 each); SE200 one to a row (113). Saber (`world` 142, two jumps "People 61", "Others 0"): iP150 one row, 94.1 each; iP200 one row by words with counts (62.7 / 55.4); SE200 one row, no counts ("People", "Others"). Never an empty second row; nothing cut. "Outgoing" fills its 60.5 box at iP200 in Arial — tight for Apple's letters. | `J50-<size>-mako150-three.png`, `J50-<size>-saber142-two.png` |
| **J51** (SE) | **PASS** · RECORD | Kestrel, `cards` 149, SE 375: People 9 → "+ Add a person" Walkone → "People · 10", jump "People 10", the look kept (96.3 ×3). At the equal look's edge (266 wide, by words with counts): People 10 → the look turned to no counts at once, with no resize; archived again → counts back. **RECORD:** Undo is grey for an add — "Adding, archiving or restoring a person, and a posting, aren't undone here…" (D350), so Undo/Redo of the add cannot be walked. **The hundred (if time):** 41 Walk men added by the form → "People · 100", the jump "People 100"; the look stayed one row equal with counts (70.8 ×4) from 59 to 100; nothing cut in Arial, "People 100" fills its box edge to edge (SHOW HIM: Apple's wider letters). | `J51-SE-1…3-*.png`, `J51-SE-edge266-1…3-*.png`, `J51h-SE-0-before.png`, `J51h-SE-99.png`, `J51h-SE-100.png`, `J51h-SE-after.png` |
| **J34** (iP125, iP150, iP200, SE, SE150, SE200; also iP and PC200) | **PASS** · SHOW HIM | Slow (10px steps 0–900): 83 stuck reads at each size, **0 hits** of any list part between the bar and the band, beside it, between the two pinned rows, inside the jumps' own gaps (two-row and one-to-a-row looks) or in the band's foot. The smooth scroll to the foot and back: 0 at both ends; the lit jump steps in order. Hairline: none at rest, a 1px line once stuck at the foot. The pinch and the spring: his iPhone only. SHOW HIM: the fill's spacing and what makes the hairline show. | `J34-<size>-1-stuck-900.png`, `J34-<size>-2-smooth-foot.png` |
| **J35** (SE200) | **PASS** | No leak through the sticking point with (a) Add open (53 stuck reads), (b) Filter opened at the top then stuck (the panel 101–325), (c) a row open under the band (69), (e) `hun` typed; (f) the one-to-a-row look's own gaps read in every pass; every other size's two-row gaps in J34. | `J35-SE200-a-add-stuck.png`, `-b-filter-stuck.png`, `-c-row-under-band.png`, `-e-search.png` |
| **J37** (SE, SE150, SE200, iP200) | **PASS** · SHOW HIM · see F-Q1 | At rest, stuck and with only "Nobody matches.": the panel's foot 8 clear of the window at SE150, SE200, iP200 (191 at SE, where it fits whole); it scrolls inside itself where it must (SE150 399/257, SE200 549/146, iP200 515/250), the page unmoved by its own scroll; the last tick (Master admin) pressed in place → "Filter · 1", the panel stays open; "Clear all" → "Filter". SHOW HIM: at every size the open panel hangs over the row of jumps. The stuck pass's "Clear all" is F-Q1. Tab through the ticks and turning the phone with the keys up: not walked (WebKit). | `J37-<size>-rest-open(-tap).png`, `-stuck-open`, `-nobody-open` |
| **J38** (iP, SE200) | **PASS** | `?savefail` (his D1666 switch — a stand-in): stuck at 1500, Outlaw's Role changed, Save → "Not saved — keep this page open", Retry. Every frame from the press: the pinned rows' top stayed exactly 10 under the bar's foot — bar 49 → 85 and rows 59 → 95 in the same frame (iP at 303ms, SE200 at 677ms); nothing of the list in the gap; the page moved +36 with the bar. "People" pressed → its heading at the taller line (iP 185.5 / 186; SE200 288 / 288). Retry → the failure stays, never a false success. | `J38-iP-1…4-*.png`, `J38b-iP-save(-tap).png`, `J38b-iP-settled.png`, `J38-SE200-*.png`, `J38b-SE200-*.png` |
| **J39** (SE, iP150) | **PASS** · SHOW HIM | Hunter: "‹ USERS" row 19 under the top bar (18.9 at iP150); "+ Add a person" 8 under the jumps, 36 high, the band's full width (301 / 194.3); "Waiting for access" 18 under it; the form opens 10 under the jumps, the button gone. Stuck: the search row's top 59 (58.9). Mako (three jumps): the same 8 / 36 / 18. Beside the drawings: not laid side by side here — the numbers only; the drawing check's 12 named differences are SHOW HIM, none marked accepted. The fit in Apple's font: his look. | `J39-SE-hunter-1-rest.png`, `-2-form(-tap).png`, `-3-stuck.png`, `J39-iP150-hunter-*.png`, `J39-SE-mako150-1-rest.png`, `J39-iP150-mako150-1-rest.png` |
| **J44** (SE, iP150, SE200) | **PASS** · RECORD · F-P1 | Saber, `cards`. SE (keys 260): Add's callsign, initials, Seat, CAT in sight → no lift (0); sign-in low 397 → 359 (above the keys' 407, below the rows' foot); Role low 462 → 356; Outlaw's sign-in low 608 → 359; near the band → 0. iP150 (keys 224): every low box lifted to 307–310, above the keys' 358, below the foot 165–241; near → 0. **SE200 (keys 130): no room at all** — the keys' top 203 stands above the pinned rows' foot 233 (−30); boxes lifted 21px to 252, under the keys — the size's own limit, named for his iPhone, not a fault. Moving between boxes, keys down and up: no leftover spacer (page height unchanged). An open whole row's editor (332 / 342 tall) is taller than the room (276 / 193): its top shows. The pinned search box: F-P1. Not walked: the request's boxes, an archived man's name, the Post in calendar with the keys; at SE200 the row's sign-in (the row not reached in that run). | `J44-<size>-<box>-low.png`, `-near.png`, `-search-pinned.png` |
| **J11** (PC200) | **PASS** | Outgoing folded by its heading ("▸ Outgoing · 1"), its jump still "Outgoing 1", live; pressed → "▾", runs, its heading at the line (149.7 / 149.8) in white; pressed again → stays open. From mid-list (stuck): the jump's box 102.8 → 103.2 over every frame of the press and run — it did not move under the pointer. "From other squadrons" folded, its jump → the block opens, "▸ View only" stays folded. | `J11-PC200-1-press-outgoing(-tap).png`, `-2-outgoing-opened.png`, `-3-press-others*.png`, `-4-others-opened.png`, `J11b-PC200-*.png` |
| **J17** (SE200) | **PASS** | "Incoming" held mid-list (11560); the page to its top by a hand → "People" lit; "+ Add a person" (brought into sight, it lay below the 333 window) → the form 10 under the jumps; Walkqq typed; every jump pressed → its heading at the line 252 (−0.5), the form stays open, the typing kept; Cancel → the button back, "People · 59" (nobody added). | `J17-SE200-1-add(-tap).png`, `-2-jump-others(-tap).png`, `-3-cancel(-tap).png` |
| **J54** (SE200) | **RECORD** · SHOW HIM | Kestrel's short row under "▸ 149", View picked, `kes` typed; cleared by Backspace → the row's top at 244, clear of the rows' foot 233, the pick kept — but only 100px of room: the name lines show, **its Save is not in sight** (the row 145 tall). Select all + one space → the same (244, pick kept). The box's ✕: **none drawn at SE200** (the search squeezed to a 2px box beside its icon — the older squeezed-search lead), so (c) cannot be pressed. Escape with the keys in the box → the search stays "kes", the row closed (RECORD: the row's open work is gone, the search kept). A whole row (Outlaw, 570 tall) open, `outl` typed and emptied → its top at 244, Save 748 (out of sight). | `J54-SE200-backspace.png`, `J54b-SE200-1d-space.png`, `J54b-SE200-1e-escape.png`, `J54-SE200-whole-row-cleared.png` |
| **J24** (iP) | RECORD | The top bar's Undo cannot take back an archive (Ace): grey, "Adding, archiving or restoring a person, and a posting, aren't undone here — use Restore, Delete or the posting sheet's own Undo. A delete is final." (D350) — a group-removing Undo needs the posting sheet's own Undo: not walked. | `J24-iP-1-after-archive.png` |
| **J25** (iP) | **PASS** (1–3) · RECORD (4) | Clock stand-in. Hunter, "Incoming" held; 14 Dec 00:00:01, the page open: "People · 60", Basher on People, no Incoming heading or jump, three jumps equal (105.3), "Others" lit by place (the page at its end). 4 Jan 27: Outgoing gone, two jumps (161 each), "▸ Archived · 1" (Cinch). Kestrel's 149 on 14 Dec: "People · 10", no Incoming, two jumps, "▸ 142 · 61 people". Saber on 150 past 4 Jan (S4): "People · 1" — Mako still there, no Outgoing, four in the block. The copy with Users hidden: not walked. | `J25-iP-1-14dec.png`, `-1b-14dec-top.png`, `-2-4jan.png`, `-3-kestrel-149-14dec.png`, `-4-saber-150-4jan.png` |
| **J46** (iP) | **PASS** | From Users stuck to the first Admin screen, Squadrons, Squadron config, Data, Edit Schedule, View-only Sched, Inputs, Quals, Logic, Leave War, Tracker, Help: the root's pad `auto`, no band, no jumps on every one; back by the Users entry → the pad back once (49 + 93, the line 150), four jumps. Quals' "+ Add person" back: walked at SE200 in J45 (Users, the form at 244). A bell line back, Tab low on Quals and the Leave War: not walked. | `J46-iP-<page>.png`, `J46-iP-back-users(-tap).png` |
| **J47** (iP) | **PASS** | "Incoming" held; the drawer's "Switch to the member view" → View-only Sched, no Admin link, no list; "Back to the admin view" → View-only Sched; Admin → the first screen, no jumps; Users → y 0, "People" lit, the search empty. Logout, in as Kestrel → his own 149 page ("People · 10", two jumps), nothing of Hunter's. | `J47-iP-1…8-*.png` |
| **J48** (iP WebKit) | **PASS** (part) | A request to 142 made at the sign-in screen (an unknown sign-in "wknova@mail" → "Request access", Walknova, Pilot, OCU, sent); Hunter signs in, the first Admin screen stands 3.2s: "Users 1 · 1 waiting for access", no jump, no white. The Undo / day change while hidden: not walked. | `J48-iP-1-first-screen-unseen.png` |
| **J53** (iP) | **PASS** | Saber, `world` 142: Kestrel's short row under "▸ 149", Plan picked → "Full access to 142, every page, except making its admins, changing their sign-ins or who has Plan." — two lines inside the row (81–365 within 37–365), nothing cut, no sideways scroll. Other rows, Save and reopen: E's / not walked. | `J53-iP-Kestrel-plan-line.png` |
| **J55** (iP) | RECORD | Mako, 150: "People · 0", its SIGN-IN / ROSTER heads (foot 387.5), nothing under them, "▾ Outgoing · 1" 24 below (as E's 24). Pilots ticked → one "Nobody matches." (at 420); cleared. `zzqq` → the page's one "Nobody matches.", every jump grey. The jump "People 0" pressed from the foot → runs, white; its heading at 245.5, not the line (the page too short to bring it there). A new empty squadron: not walked. | `J55-iP-1-mako-150.png`, `-2-tick-pilots.png`, `-3-zzqq.png`, `-4-people0-pressed.png` |
| **J56** (iP) | RECORD · SHOW HIM | Saber on 142: "▸ 149 · 9 people" opened → Heron alone tagged "POSTING IN 14 DEC" in amber (229,168,59); **on the phone the tag sits on his second line after "WSO · CAT A", about 8px after it** (c72 drew it touching — SHOW HIM). `heron` → "▾ 149 · 9 people" still 9. Admin → Squadrons: "142 · 60 people", "149 · 9 people", "150 · 1 person". Kestrel's 149: "People · 9", "▾ Incoming · 1" (Heron). Other counting places, Heron's block row, a new squadron: not walked. | `J56-iP-1-142-fold-149-heron.png`, `-2-heron-search.png`, `-3-squadrons.png`, `-4-kestrel-149.png` |
| **J63** (iP) | RECORD | Hunter at 142's foot ("Others" lit) picks 149 → 149's page, its own jumps (People 9, Incoming 1, Others 3 — three, equal 105.3), "Others" lit, the page at its foot (512). Picks 150 (View) → View-only Sched, no Admin. Saber at 1500 on 142 picks 150 → People 0, Outgoing 1, Others 4, "Others" lit, the page at its foot (82). Unsaved work at the pick and a pick from another Admin page: not walked. | `J63-iP-1-hunter-pick-149.png`, `-2-hunter-pick-150.png`, `-3-saber-pick-150.png` |
| **J64** (iP) | **PASS** · RECORD | Hunter 142 (four jumps 77.5) / 149 (three, 105.3); Kestrel 149 (three); Mako 150: People 0, Outgoing 1, Others 4 — three sharing the row equally (105.3 each, `s2-09`); Saber 142 / 149 / 150. Hunter on 150 and Kestrel on 142 (View): no Admin; Ranger, Osprey: no Admin. **RECORD:** Kestrel on 150 (Plan of 150 in these worlds) gets Admin → Users on 150 (People 0, Outgoing 1, Others 4). | `J64-iP-<who>-<page>.png` (12) |
| **J66** (iP) | SHOW HIM | Mako's 150: "▸ 149 · 9 people" opened → Heron tagged "posting in 14 Dec" (an admin with no right over 149 told the day a man joins it); Heron's short row as Mako: "No sign-in. Ask 149's admin to give him one first." and Cancel only. `heron` from 150 → the same row and tag. On 142's page (Hunter) "▾ 150": "Mako Pilot · CAT B · admin" — no tag for a man leaving. `ad2` on Hunter's home 142 finds Hunter. The made View holder (Kestrel archives and restores): not walked. | `J66-iP-1-mako-150-fold-149.png`, `-2-mako-heron-row(-tap).png`, `-3-mako-heron-search.png`, `-4-hunter-142-fold-150-mako.png` |
| **J01** (iP, if time) | RECORD (part) | Walknova's request sent; Hunter → Users: "Waiting for access" above People, no jump for it (People 61, Others 0); "Give access" → "On the roster", "New person", "Add person and give access", Cancel → closed; Refuse → "Refused wknova@mail", it leaves ("Nobody is waiting for access."). Linking to a roster man and approving a new person: not walked. | `J01-iP-1…7-*.png` |
| **J45** (SE200, if time) | RECORD · SHOW HIM | Each road at rest, the pinned rows' foot 233: a jump → its heading at 252 (the line); "+ Add a person" → the form at 244 (the page at 75 — the phone keeps "nearest"); a cleared search with Outlaw open → his row at 244; the keys' lift (Add's sign-in) → 252; Quals' "+ Add person" → Admin → Users, the form at 244. So every road stops at 244 except the jump and the keys' lift, 8 lower (SHOW HIM). With the "Not saved" band (bar 85): a jump → 288 (the line); "+ Add a person" then lies at the window's foot with only ~20px of it in sight under the pinned rows (the size's limit). The bell at SE200 lies past the window's right edge — the top bar scrolls sideways (312 in 187) — the older top-bar lead. Tab and a bell line: not walked. | `J45-SE200-plain-1…5-*.png`, `J45-SE200-failband-1-jump.png`, `-2-add.png` |
| **J26** (iP, if time) | RECORD | At the foot ("Others" lit), reload → the app comes back signed in on View-only Sched at its top (not Admin → Users), so no restored scroll to judge. The browser's Back from Quals leaves the app (the address never changes; Back went to a blank page). | `J26-iP-1-after-reload.png`, `J26-iP-2-after-back.png` |

## Clashes on my run
- J45: the scenario wants "one stopping space; only the jump adds its heading's 8" — the keys' lift also stops 8 lower
  (252 vs 244 at SE200). Pictured; SHOW HIM, not a pass or fail.

## What only his iPhone can show
The fit of every look in Apple's letters (iP125's switch to words, "People 100", "Outgoing" at iP200, the Plan line's
wrap); his real keyboard (J44, F-P1's size at his zoom); a real pinch and the spring at the foot (J34); Safari's own page
zoom (every zoom here is the window-divided stand-in); whether F-Q1 shows with his finger on the real panel.

## The lessons my scenarios name — what showed
- **1** (state tables): the looks table walked cell by cell at nine sizes and through every width edge (J49).
- **2** (drag and flick): slow steps and the smooth-scroll stand-in, no leak (J34). **3** (what tells him): each press
  pictured. **5** (a box moved into sight, checked against what stands over it): J44, J45, J54 — at SE200 the room under
  the pinned rows is too small for Save and the keys. **6, 7** (the phone's own keyboard and motion): stand-ins named.
- **8, 9** (drawings, lists measured): numbers measured; drawings not laid side by side (named). **10** (hidden and
  shown): J25, J46, J47, J48 (WebKit). **11** (fits by zoom): J49, J50, J51. **12** (every opener): J03, J46.
- **14** (keyboard boxes from the code): the add form's boxes and a row's sign-in; the rest not walked (named).
- **15** (a bar over a scrolling area): J38 frame by frame. **17** (shows, hides, resizes): J17, J37, J51 — F-Q1 came
  from here. **19** (each window closed by its own ways): the template window (Done), the calendar, the Filter panel.
- **20, 21** (gestures, the test browser's touch): named stand-ins. **22** (what is drawn, first frames): J38's frames,
  the white's painted colour (J11, J55). **23, 23b**: what each tap opened pictured before pressing in it.
- **25** (made through the app's own controls): the adds (J51), the request (J01). **27** (neighbours measured): J11's
  jump box frame by frame. **28, 30** (phone taps pictured at the lift and settled): every tap with a name.
- **29** (the day passing): J25 with the clock stand-in. **31** (real windows at 125%): PC200 started at 2.5.
- **32, 33** (ruled words, read as their reader): the Plan line (J53); Heron's row as Mako (J66).

## Scripts (`raptor-port/scripts/handpass/n235/q/`)
`q-lib.mjs` (copied from walker P's library: zoom profiles, PC200, the drawer turned on short windows, Enter at sign-in),
`q-probe.mjs`–`q-probe4.mjs` (aiming), `q-s1.mjs` (J49, J34, width sweep), `q-s2.mjs` (J03, J46, J47), `q-s3.mjs` (J50,
J39, J37, J51), `q-s4.mjs` (J44), `q-s5.mjs` (J54, J17, J35, J38, J11 at SE200 / PC200), `q-s6.mjs` (J64, J63, J55, J56,
J66, J53, J25, J48 set-up, J24), `q-s7.mjs` (J38 frames, J11 mid-list, J54 space and Escape), `q-s8.mjs` (J26),
`q-s9.mjs` (J48, J01), `q-s10.mjs` (J45), `q-s11.mjs` (J51's hundred), `q-r1.mjs`, `q-r2.mjs` (F-Q1). Logs and row dumps:
`raptor-port/.tmp/n235-q/` (not committed). Every browser each script started was closed by it; none left running.

**Walk:** 408 pictures · 27 scenarios walked (24 of the run, and J01, J45, J26 and J51's hundred from "if time"; none
cut) · 1 open finding (F-Q1), plus F-P1 seen larger at the zoomed sizes.
