# Evidence sheet — [DRAFT-COUNT-AFTER-UNDO] and [DOC-WARNING-WORDS] A, B, C (chat 345, 11 Dec 26)

Branch `claude/m365-hosting-trial-264`, pull request 922. One FULL check of a batch (D485):
- **[DRAFT-COUNT-AFTER-UNDO]** (D3461, D3462; D118, D170, D338): on a day not yet published, a change and its Undo, or a
  move put back by hand, leave the heading with no count; the changes window still lists both lines. Built c0a7e91fa,
  aaa8f3602, 4c39f9325 (`src/ui/changesmodel.ts` `netLines`; `src/state/changelines.ts`; `src/engine/editlog.ts`;
  `src/undo/timeline.ts`; `src/ui/html.ts` the kept room). Plan: `docs/superpowers/plans/2026-12-11-draft-count-after-undo.md`.
- **[DOC-WARNING-WORDS] A and B** (D3457, D3458, D3463): the document warning's new words; one grey note naming both files
  when one is also refused as over 8 MB. Built cde1bd804 (`src/state/docs.ts` `docWarning`, `docPick`;
  `src/ui/InputWindow.tsx`; `src/boot.ts`).
- **[DOC-WARNING-WORDS] C** (D3459): sign-out's reload waits for a document warning raised after it to be read; the
  warning never carried onto the sign-in screen. Built 86a08af54 (`src/ui/logout.ts`).

## The eight answers and the tier
1 money NO (a count of history lines in a day's heading; no OIL, pay or who counts present; a published day's "N pending"
is worked out against the issued version and is untouched) · 2 the published record NO (nothing is written to a publish,
the issued copy or a version; the count only reads the day's newest publish line as a cut — F2) · **3 saved data YES**
(every history line kept inside a step stores `step`; an Undo / Redo line stores `rv` and `steps`; how older lines are
read) · 4 a shared drawer YES (the count on five surfaces; the OG tag in the shared puck drawer; the document note at every
Document button) · 5 a new gesture or mode NO (the kept room is unseen and untouchable) · 6 a new surface NO (the joined
note is the existing grey note) · 7 roles NO (nobody gains or loses a right to do or see anything) — but C touches
sign-out, so **the security read** (D1411) · **8 the warning list YES** (a warning's words change). **Tier: FULL** (3, 8).

## Roll-call — where the app draws the thing
Thing 1: **a day's count of changes** (and the OG tag), now the net change. Thing 2: **the document note** and sign-out's
wait. Columns: SHOW (draws the new behaviour) · USABLE (its control works) · PAINTED (what else is on those pixels).
Each cell YES / NO-because / MISSING, filled from the walk.

| # | Surface | SHOW | USABLE | PAINTED | Proved by |
|---|---|---|---|---|---|
| R1 | Edit Schedule, the week's day chip — admin (`html.ts` day head, `chgDayCounts`) | YES — W1-1 D/P "1 change"/none/none/"1 change"/none/"1 change", never "0" (D-s1 03-drop, 06-Undo, 12-Redo); W1-2, W1-8b (12→none), W2-5 | YES — W1-10 D/P: the count opens the window, closes by ✕ and Escape (D-s10 03-win-from-count, 04-closed-cross, 05-closed-escape) | YES — W1-8 D/P: the first row, Publish day and the heading do not move at Undo/Redo (D-s8 03-geo-Mon-undone-room-, P-s8 04-geo-Mon-undone-room-); phone heading 28 px taller (F6) | W1-1, W1-2, W1-8, W1-10, W2-5. W1-6 desk/programme time typed back stays "1 change" (F3, D56). W3-1.6 sign-off Undo stayed "1 change" (F4, fixed, re-run none). W2-1 (F1, F4, fixed, re-run D-f4run3). W3-5 a removed document counts 2 (F15). W1-3 heading "4" against window tab "3" (no F) |
| R2 | View-only Sched, the day chip — member; and an admin there (same builder; the issued face never reads it) | YES — W1-9 admin "1 change" (D-s9 05-B-head); W4-1 M: Monday hidden, Tuesday "2 new" shown to M (W4-1-D/06-M-viewsched); W2-2 issued face has no chip, Working draft "7 changes" (w22-09, w22-10) | YES — walker B (chat 351, `D:/raptor-work/351/walks/walker-B-report.md`) B8 (a) D/P, again by walker D: M's "2 new" pressed opens the changes window on Tue, "New to you 2" (b8abc-01..04); W4-5: the hidden chip takes no press (F5) | YES — B8 (a): the count's own pixels topmost before and after the press; beside it the day head and the ⓘ button (desktop), the day head both sides (phone) | W1-9, W4-1, W4-5, W2-2, B8 (a) |
| R3 | The Scheduler Board's heading chip (`ui/board.ts` `.sb-pub`, the same `dayStatHTML`) — added from Fable's list | YES — W1-9 follows sbUndo/sbRedo with the board open (D-s9 09-C-undo-open, 10-C-redo-open); W4-1 Monday hidden, Tuesday "2 new" (W4-1-D/03-A-board-day0, 04-A-board-day1); W2-2 "7 changes" (w22-11) | YES — B8 (b) D/P: the board's "2 new" pressed opens the window narrowed to Tue, the board open behind it (b8abc-05..08); its History button opens the window (W4-5 A, 07-A-board-history) | YES — W1-8 D: the board's own top positions held through sbUndo/sbRedo (D-s8 11, 12); B8 (b): beside it "Live working copy" and DRAFT; the window opened from it stands over the board's right side (desktop), its lower part (phone) — host opened b8abc-11 | W1-8, W1-9, W4-1, W2-2, B8 (b) |
| R3b | The Day details panel — the day's name or ⓘ, from Edit Schedule, View-only and the board (`html.ts dayInfoHTML`, its own kept room) — the host's "board's day line" was this; named by Fable | YES — W1-9 D/P agrees with the heading at every stage, from all three doors (D-s9 01-A-open, 02-A-undo-open, 06-B-open, 08-C-open); walker D D3: heading and panel agree after every press of a quick Undo / Redo burst | YES — W1-9 and walker D D3: Undo/Redo pressed with it open update it without closing and reopening (D-s9 02, 03, 09, 10; D3 01-13) | YES — the panel is a window over the week's middle, nothing drawn over it; its own "2 changes" beside "Draft — not yet published"; the week dimmed behind (walker D `run3/D-D3/01-d3-start`, opened by the host) | W1-9, D3. W2-4: a saved plan's Day details still says "2 changes" (F9, older, filed) |
| R13 | The changes window's own numbers — the week subtitle, the tab counts, the phone's "History on · N changes" bar (`ChangesWindow.tsx`) — still raw lines (Fable M11) | YES (raw lines, as the row says) — W4-6 "4 changes this week", tabs 4/4, phone bar "History on · 4 changes" (W4-6-D/02-window-opened, W4-6-P/07-line-pressed); W4-1 6/6; B8 "New to you 2 / All changes 2" | YES — W4-6 D/P: All changes tab, Group by Who, fold/unfold, a line pressed, Show, close (W4-6-*/03..08). W4-6's "no Hide button found on the phone" is wrong: the phone's window has "Hide ▾" beside ✕ (B8 P `b8abc-04-a-M-window-open`, opened by the host) | YES — the window's own header and tabs; nothing drawn over them; on the phone the window covers the page's lower part, the day head and its "2 new" left in sight above it (b8abc-04 P) | W4-6, W4-1, B8; F8 (for his look) |
| R14 | History mode's dots and bubbles on an undone place (`histbubble.ts`) — Fable | YES — W4-7 D/P: no dot and no bubble on the emptied place (W4-7-D/04-place-hovered) | YES — W4-7: line 2 brings Monday on screen and rings the empty seat ("That seat is empty now"); line 1 (the Undo) is not a button, titled "no place on this page to go to" (W4-7-D/02-tapped-line-0, 03-tapped-line-1) | YES — W4-7: nothing else drawn on the place after hover or tap (04-place-hovered) | W4-7 |
| R15 | A member's way into the window for a day whose count is now nothing (D171 (3), D3462) — Fable M3 | NO-because no way in exists: M, and an admin on View-only, have no clock, no board, no History button, and the chip is hidden (W4-5-D/01-M-viewsched-top, 02-M-viewsched-Monday-dayinfo) | NO-because there is no control to press (W4-5); an admin on Edit Schedule gets in by the clock and the board's History button (05-A-editsched-top, 06-A-edit-clock-pressed, 07-A-board-history) | NO-because nothing is drawn for M (the chip is hidden) — W4-5 01/02 | W4-5; F5 (question for him) |
| R16 | Two squadrons — each its own day's count, the memo not shared (Fable M2) | NO-because the build has no second squadron or squadron switch (W3-6, w3-6 pictures) — accepted by the host (chat 353): this branch has one squadron; the count's memo is keyed per schedule week, and the multi-squadron batch walks it there | NO-because, as SHOW (W3-6) | NO-because, as SHOW (W3-6) | W3-6 NOT WALKED; F15 lists it as not walked |
| R4 | The changes window's day picker, gold dots (`ChangesWindow.tsx` `dayCounts`) | YES — W4-1: dot on Tuesday only, none on Monday (W4-1-D/05-A-window-new-to-you); W4-6 same; W4-5 no dot at all; B8: the dot on Tue | YES — B8 (c) D/P: Mon narrows to Mon ("Nothing new to you on Monday", 0 / 0), Tue the 2 lines, Week "2 changes this week" (b8abc-07..21) | YES — the dot sits on the day button's top right, nothing over it; the picker inside the window's own header (b8abc-11 D, b8abc-04 P, opened by the host) | W4-1, W4-5, W4-6, B8 (c) |
| R5 | The changes window's lists, All and New tabs — MUST still list both lines (D338) | YES — W1-1 All changes 1,2,2,3,4,5 (D-s1 08-Undo-win, 18-Redo-again-win); W4-1 New to you lists Monday's two lines NEW (05-A-window-new-to-you); W4-6 every line; W3-5 five lines; W2-5 2 before and after a reload; walker D D1–D2 the tab counts | YES — W4-6 tab switch, Group by Who, fold/unfold (W4-6-D/03..06); W1-10 ✕ and Escape close it; pressing the count again does not close it (RECORD) | YES — the lists fill the window's body, nothing over them; the window over the board's right side (desktop) or the page's lower part (phone), the page under it as left (W1-10 scroll 0/0; b8abc-11 D, b8abc-04 P, opened by the host) | W1-1, W1-10, W2-5, W3-5, W4-1, W4-6, B8; F7 (W4-2, W4-3 readings) |
| R6 | Edit Schedule, the admin's clock number (`Shell.tsx` `weekNew`) | YES — W4-1 clock 2, gone after Mark all as seen (W4-1-D/02-A-tuesday-head, 07-A-after-seen); W4-2/W4-4b clock 1; W4-3(i) none; W2-2 gold "1" (w22-14-A-looks) | YES — W4-5 A: the clock opens the window (W4-5-D/06-A-edit-clock-pressed); W4-1, W4-6 | NO-because the number is drawn inside the top bar's own history button, which this batch did not move or change and nothing stands over (top bar in every walker's desktop picture, e.g. walker D `D-D3/01`); W4's phone "blocked by" read was its own open crew drawer | W4-1, W4-2, W4-4, W4-5, W4-6, W2-2; F7 |
| R7 | The OG tag on a puck — week and board (`engine/publish.ts` via `newToMe`, `ogSet`) | YES — W4-1 Monday 0, Tuesday 2 on week and board, 0 after seen; W4-4 a 0 / b one, on the new seat / c one (W4-4-D/01-a-A-looks, 02-b-A-looks, 03-c-A-looks) | NO-because the tag is a drawn mark, not a control — B8 (e) D/P: drawn on the seat, set to ignore presses; a press on it lands on the row beneath and nothing happens; the seat's hover words "A change new to you - see the changes" (b8e-*) | YES — B8 (e): on the desktop the tag sits at the top right of the puck's corner, over the row above (b8abc-11 D shows it on SODB and MASS BRIEF) — its place unchanged by this batch | W4-1, W4-4, B8 (e). W4-4e: Havoc wears B's OG tag after A replaced Comet (F17). W4-4d NOT WALKED |
| R8 | The kept room — a day whose changes came back to nothing: unseen, untouchable, nothing moves (day head and board line) | YES — W1-8 D/P: hidden, no count seen (D-s8 04-Mon-room, P-s8 05-Mon-room); W4-1, W4-4a hidden | YES (untouchable, as it must be) — W1-8 D/P: a press opens nothing, Tab never reaches it, no hover words (D-s8 08-press-room, 09-hover-room; P-s8 11-press-room) | YES — W1-8: nothing moves at Undo/Redo; on the phone a blank 28 px band, Monday's heading 113 against Tuesday's 85 (P-s8 04-geo-Mon-undone-room-) | W1-8, W4-1; F6 (for his look) |
| R9 | A published day's "N pending" — must NOT change (`dayDelta` against the issued version) | YES (as MUST) — W2-3 D/P pending 1/0/1/0, desktop Amendments agrees (w23-16..20); W2-2 "1 pending", then none after Undo (w22-12, w22-13); walker D B6 again | YES — B8 (d) D/P: "1 pending" opens the changes window on its "To go out - AL1 1" tab, "Waiting to go out as AL1 - 1 change" (b8d-*) | YES — B8 (d): beside it ⓘ and "Publish AL1" (desktop); its own pixels topmost | W2-2, W2-3, B6, B8 (d). After publishing with nothing pending the chip reads "6/7 changes" (sign-off lines counted) — B5/B7, on his look card (R1). Phone: no Amendments panel |
| R10 | A look at a version or a saved plan (PV) — must show no count and no tag | YES (as MUST) — W2-4 D/P: no count chip in the Original look or the saved plan look (w24-23-look-orig, w24-26-look-plan) | YES — W2-4: leaving each look brings every chip back (w24-25-left-look, w24-28-left-plan-look) | YES — W2-4: the ORIG tag is still drawn, twice, in the Original look (w24-23) | W2-4; F9 (saved plan Day details "2 changes", ORIG tag: older, filed). The OG tag in a look was not tested (no second person) |
| R11 | After a reload and a sign-out / sign-in — the count read from the stored lines (`elogLoad`) | YES — W2-5 D/P none/none/"1 change"/none, the reload writes no line (w25-30-after-reload, w25-31-after-signout-in, w25-33-redo-reload) | YES — W2-5: after sign-out Undo/Redo greyed; a man taken off by hand after the reload reads none (w25-34-taken-off) | NO-because it is R1's own chip read after a reload — R1's PAINTED (W1-8) covers its pixels | W2-5. A reload signed the person out each time (W2 RECORD) |
| R12 | Two tabs — the second opened before the first's first write (§6 storage row) | YES — W2-6a D/P: tab 2 never "2 changes" after its reload (w26b-35-tab2-look, w26b-36-tab2-reload) | YES — W2-6a/b: tab 1's stale Redo and Undo both act, with no refusal words (w26a-38-tab1-press-300ms, w26c-40-tab1-undo-300ms) | NO-because it is R1's own chip in a second tab — R1's PAINTED (W1-8) covers its pixels | W2-6; F12 (two live tabs, filed) |
| D1 | Inputs → an input's window, the Document button (`InputWindow.tsx` `DocField` → `docPick`) — A and B | YES — W5-1 D/P one grey note, warning first, both names, both orders; W5-3 plural; W5-4 alone (w5-W5-1-D-FAIL scan1+oversize-a, w5-W5-3-*, w5-W5-4-D-FAIL one small-a) | YES — W5-4: exact.jpg accepted, oversize refused (amber), a cancel says nothing, healthy file opens after a reload (D, w5-W5-4-D-healthy-viewer); phone reload-and-open NOT WALKED | YES — fits whole on the phone, x=12 w=378 (W5-1 P); stands over the window's footer buttons (W5-13 D w5-W5-13-D-Inputslistrowe-note) | W5-1, W5-2, W5-3, W5-4, W5-13; F11 (amber then grey), F13 (older, filed), F14 (same-named files) |
| D2 | Leave War → a leave's window, the Document button, full and compact rows (`ReqWords.tsx` in `BidPicker.tsx`) | YES — walker A (chat 352) A6 D/P, admin (Static's leave) and member (his own): ONE grey note "Couldn't save that document: scan1.jpg may be gone after a reload. Keep your own copy. · oversize.jpg is over 8 MB — attach a smaller photo or PDF", FAIL and HANG (A6-*) | YES — A6: the window stays open; the pick at the Document button | YES — the note bottom centre as on Inputs, over the leave window's lower edge (its last row of codes), the window open behind it (A6-D-a-FAIL-t1912, opened by the host) — the same place as F13, filed | A6 (`D:/raptor-work/352/walks/walker-A-report.md`) |
| D3 | Any other document save that fails late (`boot.ts` → `docWarning([])`) — the words of B | NO-because no screen reaches it: the only callers of `docAdd` are the Document button's pick (`docPick`, its own note) and the demo seed (quiet) — checked in the code by the host, chat 353 | NO-because as SHOW | NO-because as SHOW | code search, chat 353 |
| D4 | Sign-out with a warning raised just before (`ui/logout.ts`) — the wait (C) | YES — W5-5b D: a warning raised after the press held the reload 6.65 s (1 s case) / 8.64 s (3 s case); host-opened picture w5-W5-5b-D-LATE1s-t2528 shows the note (the walker wrongly read "no note") | YES — W5-8 D/P: an ordinary Logout reloads at once (w5-W5-8-D-ordinary-signin); phone Logout only after Cancel (the Menu is covered) | YES — W5-5b D: during the wait the sign-in card stands behind the note (t2528); W5-5 D: the splash after the reload | W5-5, W5-5b, W5-6, W5-8. W5-5 "FAIL" (note cut at ~0.7 s, raised before the press) is F10, as built. **Re-walked after every fix round:** walkers A (A1, A4), C, E (E3, E4, E7) and F (F3, F4, F7b, F11, both sizes where asked) — the person who signed out, or nobody, keeps the note about 6.0 s before the reload (F3-D-t5000, opened by the host) |
| D5 | The sign-in screen after that reload — MUST NOT carry the warning (D3459) | YES (as MUST) — W5-5 D, W5-6, W5-8 D: no note on the sign-in screen after the reload (w5-W5-5-D-wait-signin, w5-W5-8-D-wait-signin) | YES — W5-7 HANG: M signs in after the reload (w5-W5-7-D-HANGMatonce-M-in) | YES — nothing over the sign-in card after the reload (w5-W5-5-D-wait-signin) | W5-5, W5-6, W5-7, W5-8. Before the reload the note IS on the sign-in card (W5-5b t2528); the host marked that D3459 PASS. F2's fix sends a late note to the sign-in screen; **re-walked** by A, C, E, F: no note on the card after any reload (every `*-emptycard` picture); the note before the reload is D3459's open reading, on his look card |
| D6 | The failed-page Retry while a save waits (D3456 beside C) | YES (RECORD) — walker A A7 D (the Leave War and the Tracker, their files blocked): Retry within 3 s, just after the note, after the store answered — no reload while the save waits, the note stays | YES (RECORD) — A7 with the block lifted: after the store answered, Retry reloads at once and wipes a note shown under 1 s (on his look card) | YES — the Retry card stands in the page's middle (A7-D-leavewar-afteranswerunblock-1-retryshown, opened by the host); the note is drawn bottom centre, clear of it | A7 |
| D7 | The demo seed's certificates at start-up — MUST NOT raise the note (quiet adds) | YES (as MUST) — W5-12 D/P: no note on the first screens, FAIL and HANG, fresh and after a reload (w5-W5-12-D-FAIL-first, -HANG-reload-first, w5-W5-12-P-FAIL-first) | YES (desktop) — W5-12 D: a seed certificate opens in the viewer (w5-W5-12-D-FAIL-seedviewer); phone NOT WALKED (0 chips read) | YES — no note anywhere on the first screens (same pictures) | W5-12 |
| D8 | The next person signing in during sign-out's wait — MUST NOT read the last person's note (D3459; Fable M5 — for the security read) | YES (as MUST NOT) on 2f5a9b3ee — the re-walks in the last cell; it was broken on eb63601: with a 3 s late failure, A's note was drawn on M's screen (W5-7 D/P, w5-W5-7-D-LATE3sMatonce-wait-t2509); held in the HANG cases. F2 fixed since by a unit test, NOT re-walked | YES — W5-7: M can sign in during the wait (149 ms D / 139 ms P, page not reloaded; w5-W5-7-D-LATE3sMatonce-M-in) | YES — on eb63601, A's grey note over M's schedule, "RANGER · MEMBER" (t2509) | W5-7; F2 (fixed). **Re-walked after each fix round** (walkers A A2/A8/A9, E E1/E2/E5, F F1/F2/F5, both sizes where asked): M is never let in on the old page; on 2f5a9b3ee the note is never drawn when M presses before it (F1: no note at any poll, the screen-reader line empty) and is gone within 2 ms of M's press over it, the screen-reader line emptied (F2, F5: the in-page trace), reload about 0.08 s after; M signs in afresh and sees only his own (F10, whose own note shows its normal time) |
| D9 | The Leave War's read-only documents row — a pick there (Fable M9) | NO-because there is no such row: `WordsRow`'s `readOnlyDocs` is set by no caller (both callers in `leavewar/ui/ReqWords.tsx` leave it off), so every Leave War documents row is D2's; walker A found none in about 25 windows (A6) — the dead setting filed as tidiness | NO-because as SHOW | NO-because as SHOW | code search (chat 353), A6 |
| D10 | The file removed, or the window cancelled, before a late note — and the note replaced by "Input added" inside its time (Fable) | YES (RECORD) — W5-10 D/P: the late note stays about 7 s after the ✕; after Save, "Input added" was never seen replacing it (w5-W5-10-D-after-remove, -save-b) | YES — re-walked by the host (chat 355) on the build of ecd562706, both sizes: the ✕ pressed while the write hangs takes the file off at once (the field reads "Document" alone), the warning keeps its normal time (`D:/raptor-work/355/walks/2026-12-11-w5x/`, D-after-remove opened by the host; kept). W5's "the ✕ did nothing" was its script pressing the file's NAME (its recorded label "scan1.jpg") — F18 | YES — W5-10 D: the warning stays over the Inputs list after the window closed (w5-W5-10-D-save-b) | W5-10; W5-7 P (the window cancelled, the note still came) |

**Filled 11 Dec 26 (chat 346)** from the five walkers' reports by a fresh Opus helper (its hand-back kept whole in its transcript, put here by script). The host checked each NO cell against the findings below (R15 = F5, R16 = W3-6's missing second squadron, D8 = F2, D10's ✕ = an undispositioned observation, below); the MISSING cells are listed for disposal next — each to be walked in the re-walk, or filed with its place. Walked on eb6360188, before the fixes of F1, F2 and F4; what those fixes owe is in "Owed by fixes" below.

### (2) The MISSING cells, and which scenario would cover each
**Closed (chats 351–355):** every cell below is now filled in the roll-call — walked by B, A, C, D, E, F and G, or
NO-because with its reason (R16, D3, D9 by code search); the fixes' owed re-walks done after each round. Kept as chat
346 listed them:

- **Chips nobody pressed (USABLE):** R2 (a shown chip on View-only: W4-1's M state, press Tuesday's "2 new"), R3 (the board's chip: W1-10 on the board), R4 (a day in the picker: W4-5/W4-6), R9 (the pending chip: W2-3), R7 (the OG tag: W4-4, if it has a control — if it has none, this becomes NO-because).
- **No overlap read (PAINTED):** R2, R3b, R4, R5, R6, R7, R9, R11, R12, R13. Nothing in the reports says what else is drawn on those pixels. The natural coverers are W1-8/W1-9 (R3b), W4-1/W4-6 (R4, R5, R6, R13), W4-4 (R7), W2-3 (R9), W2-5 (R11) and W2-6 (R12): open their existing pictures, or add a neighbour measurement.
- **Whole rows not walked:** D2 and D9 (W5-9, Leave War windows), D6 (W5-11, Retry), D3 (set aside as unreachable — the host decides NO-because or a walk).
- **Possible NO-because:** R16 is filled NO-because on W3-6's search finding no second squadron. If the host does not accept that, all three cells are MISSING.
- **Owed by fixes made after the walk:**
- D8, D4 and D5 need W5-7 and W5-5b re-walked after F2 (the late note now goes to the sign-in screen).
- R1 on the phone, and W3-1.6, after F4: the re-run was desktop only.
- R9's "N changes" fall-back after publishing needs W2-2 and W2-3 re-read after F4.
- **Other gaps the reports name:** W1-6's Inputs-page time; W1-8 "from 3 new"; Undo and Redo on View-only (there is no button); W4-4d; W5-8's Tracker part; six of W5-13's eight doors; the phone halves of W5-4 and W5-12 (the viewer).

### (3) Where the reports disagree

1. **Taking a man off by letting go over the top bar.** W1 says that on the desktop it changed nothing; only the phone took him off. W2 used exactly that as its desktop "take off by hand", and it worked ("Comet off by hand", w21-05-man-off), only with the seat at mid-screen. This bears on the W2-1 and W2-2 readings.
2. **W5-5b, no note.** The walker says no note was ever drawn. The host's picture t2528 shows the note on the desktop (already noted in the sheet). The phone's 3 s case says the same "no note ever drawn"; the host has not checked that one.
3. **The sign-in screen.** D5's row says MUST NOT carry the warning, and D3459 says the sign-in screen never shows it. Yet W5-5b's t2528 shows the note on the sign-in card before the reload, and the host marked that PASS. F2's fix now sends a late note to the sign-in screen while nobody is signed in. These need squaring against D3459's words.
4. **The gold dot.** W2-2's own script read no gold dot in the chip, but its picture w22-14 shows one.
5. **Heading against window.** At W1-3's three-change stage the heading said "4 changes" while the window's tab said 3, so the net count was higher than the raw lines. No F-number covers it.
6. **W4's picture numbers.** The report's numbers are one ahead of the real files in W4-1-D (it says 02-A-week, 06-A-window, 07-M-viewsched, 08-A-after-seen; the files are 01, 05, 06, 07). The table uses the real names.
7. **Undispositioned observations.** Neither appears in the sheet's F1–F15: W4-4e (Havoc wears B's OG tag after A replaced Comet) and W5-10 (the chip's ✕ does nothing while the write hangs; "Input added" never replaces the warning).

## The five sizing lines (§7.0)
1. **Type:** D (a count drawn on six surfaces and a tag in the shared puck drawer, each by its own reader), G (saved
   history fields, Undo, Redo, a reload, the publish boundary), F (the warning's words), and a storage-failure path
   behind one existing control (the document note), with sign-out touched.
2. **What only a walk could find here:** a surface that still reads the old count (the board heading, Day details, the
   window's own numbers); a writer whose Undo leaves a line counted (a cancel's reason, a template, OIL switches — lines
   kept after their step); the kept room seen or moved; a member's way into the window once the count is gone; the
   note's words, order and colour at each upload door, both sizes; sign-out's wait and what the next person sees. The
   unit tests carry the netting arithmetic on drawn fixtures (`changesmodel.test.ts`, `draft-count-after-undo.test.tsx`,
   `corelines-sched-day.test.ts`, `docwarning-words.test.tsx`, `toastblocked.test.ts`, `logout.test.ts`); none drives
   the screens.
3. **What the ledger says:** type D — 10 walks of 10 found faults (57 in the change); type G — 4 of 7 (20). A walker
   costs 0.36–0.61 million tokens (Sonnet, measured).
4. **The walk chosen:** five Sonnet walkers, each in its own world on the one frozen build of eb6360188
   (`D:/raptor-work/345/build-eb63601`, served inside each test browser, no server): W1 one admin's own changes (10),
   W2 the publish boundary, looks, reload, two tabs (6), W3 every other kind of change (7), W4 someone else's changes,
   seen and not, the OG tag, the window's own numbers (7), W5 the document note and sign-out (13) — 43 scenarios from
   Astra's 30 and Fable's 39, both sizes except W3 (desktop; the phone where a step names it). The list:
   `docs/superpowers/briefs/2026-12-11-draft-count-doc-words-scenarios-combined.md`. Nothing is left to a test beyond
   the arithmetic above; every row of the roll-call is seen and pressed on its own surface. The route was driven first
   by the host (`D:/raptor-work/345/walks/c345-route.mjs`: "1 change" → Undo → the room, hidden → Redo "1 change", no
   errors). No drawing check: no surface with a drawing changed (the note's look is the existing grey note; its words
   are compared with the approved pictures by eye, lesson 8).
5. **After the walk:** the ledger row — added at the close.

## The lessons of §7.11 — each one's scenario or test, or why it cannot apply
(The host's first pass, before the scenarios came back; each applying lesson gets its scenario number once combined.)
- **1 states × readings:** a day not yet published / published with changes waiting / published and clean / a look at a
  version × the chip, the board line, the picker dot, the clock, the OG tag — a table in the combined list.
- **3 after every press:** each Undo, Redo and put-back pictured with the chip, the clock and the window's lists.
- **8 a drawing:** the joined note (A) and the new words (B) were drawn and approved (D3463, pictures
  `D:\raptor-work\331\walks\2026-12-09-doc-words\`): the walk's note pictured beside them.
- **12 every page a window opens from:** the changes window opened from the chip, the board's History button and the
  clock, closed each way, the page under it as left.
- **16 after a refusal at a box:** the document refused as over 8 MB, then a fresh pick at the same button.
- **19 a window over another closed each way:** the input window's Document note while the window closes.
- **22 drawn, not existing:** the kept room asserted unseen by pixels, the count's absence by what is drawn.
- **25 made in every place it can be put:** a change and its Undo on each kind of row — a flying seat, a duty desk, a
  sim, a ground row, a Common Programme row, a time typed, a word typed — since netting is by the place's key.
- **27 neighbours measured:** at an Undo that empties the count, the day's other parts and the board below measured
  before and after, phone and desktop (the kept room's purpose).
- **28, 30 the phone:** the chip and the board line on a phone, each tap pictured within ~100ms and settled.
- **32 a second answer to the same question:** the chip (nothing) beside the window's New tab (two NEW lines) — by design
  per D3462's reading; marked to show him, not a pass.
- **33 every line read as its reader:** the document note's sibling lines (the refusal "over 8 MB", the start-up warning,
  two lost files) read side by side.
- **Not applying:** 2, 7, 13, 20, 26 (no new gesture — an existing drag and Undo); 6, 21 (nothing handed to the phone's
  own scrolling); 10, 29 (nothing reads today or hides the page — the count is the week's lines); 11 (no fit-dependent
  reading); 14 (no keyboard walk); 15, 24 (no bar over a scroller, nothing against the top bar); 17 (no show/hide
  control); 18 (nothing printed); 23 (no new tap target); 23b (no side-by-side boxes changed); 31 (no page fitted to the
  screen changed); 4 and 5 — the changes window leaves the page behind it working: the page pressed behind it (4) is in
  the combined list; nothing is moved into sight (5).

## The rulings that apply (in the app's words), each checked against the running build
| Ruling | In the app's words | Checked on the build |
|---|---|---|
| D3461 | A day not yet published: a change and its Undo, or a move put back, leave the day's heading with no count; the changes window still lists both lines | PASS — W1-1 D/P "1 change" / none / "1 change", never "0"; walkers B and D: B1 (three changes, Undo, a fourth), B2 phone, B3 a sign-off and its Undo; R8 the kept room unseen |
| D3462 | The same when someone else made them: no "N new", no gold dot | PASS — W4-1: Monday, whose changes came back to nothing, shows no "N new" and no gold dot, for A and for M; B8 (c) Mon "Nothing new to you"; readings F7, F17 on his look card |
| D118 | A move counts one; a move put back counts nothing | PASS — B1 D/P: two moves and a time read "3 changes"; F16 fixed (a cell emptied then refilled) |
| D170 | Someone else's changes are new to you until "Mark all as seen" | PASS — W4-1 "2 new" and the OG tag until Mark all as seen, none after; B8 (a) M's "2 new" |
| D338 | One count per day: "N pending" on a published day, else "N new", else "N changes"; history outlives sign-out and reload; the clock on Edit Schedule only | PASS — B6 pending 1 / 0 / 1 / 0, To go out agreeing; W2-5 history through a reload and a sign-out; the clock on Edit Schedule only (W4-1). On his look card: "7 changes" straight after a publish with nothing pending (B5), "1 change" after Unpublish (B7) |
| D3457, D3463 | One grey note naming both files — the warning first, then the over-8 MB refusal | PASS — W5-1, walker A A6 (the Leave War) and A10, walker F F6 and F9: one grey note, the warning first, each file named, said once (F9-D-t2500, opened by the host) |
| D3458, D3463 | "Couldn't save that document: it may be gone after a reload. Keep your own copy." | PASS — the words exactly, on every walker's note picture (F3-D-t5000, F9-D-t2500, A6-D-a-FAIL-t1912, opened by the host) |
| D3459 | Sign-out waits for the warning to be read; the sign-in screen never shows it | PASS — the note keeps about 6.0 s before the reload (A1, A4, E3, E7, F3, F7b, F11); never on the card after the reload; another person never reads it (F1, F2, F5). Readings on his look card: the note on the card BEFORE the reload; only the person who signed out keeps its time (T1); a note already up keeps its rest (R3) |
| D3456 | A sign-in Retry pressed while a save waits owes its reload, and stays "Retry" (beside C) | PASS (RECORD) — A7: no reload while the save waits, at three moments; after the store answered, Retry reloads and wipes a note shown under 1 s — on his look card |
No clash found among them: D3461 replaced D3460 wholly; D3462 narrows D170 and D338 (2) for this case only.

## Scenarios — Astra's and Fable's, combined
- **The first walk (chat 345):** `docs/superpowers/briefs/2026-12-11-draft-count-doc-words-scenarios-combined.md` — 43
  scenarios in five walkers' groups (W1 10, W2 6, W3 7, W4 7, W5 13), combined by the host from Astra's 30
  (`…-scenarios-astra.md`) and a fresh, blind Fable's 39 (`…-scenarios-fable.md`), each blind to the other (D2443);
  every case on an open reading marked RECORD, never a pass. Set aside with reasons at the list's foot (Fable's and
  Astra's negatives; A-28's screen reader; A-26's print and export, which the count never reaches).
- **The re-walks after each fix round** — written by the host from what each round changed and from the readers' own
  cells (Fable's C1–C6, Astra's 175-cell matrix), not a fresh blind design: the order's "re-walk what the fixes touched"
  (§5). Walker B 8 (chat 351, `D:/raptor-work/351/walks/rewalk-B.md`); A 10, C 7, D 3 plus B1–B8 again, E 7 (chat 352,
  `D:/raptor-work/352/walks/rewalk-*.md`); F 11 and a plain-user round, G 6 (chat 354, `D:/raptor-work/353/walks/rewalk-{F,G}.md`).

## Orders walked (what the screen said)
No money in this change (question 1 NO): the downstream result read is the saved history — the changes window's lines,
and the count read back after a reload and a sign-out — and, for sign-out, what the next person sees and the Tracker's
saved edit. Times are from the Logout press unless said.
| Order | Walked | What the screen said | Where |
|---|---|---|---|
| A change → Undo → a redraw → Redo → Undo → Redo | both sizes | "1 change" / none / none / "1 change" / none / "1 change"; never "0"; the window lists every line (1…5) | W1-1, B2, D (B1–B3) |
| A man moved, put back by hand → Undo → Undo → Redo → Redo | both | none / "1 change" / none / "1 change" / none | W1-2 |
| Three changes → one Undo → a fourth | both | "3", "2", "3 changes"; Redo greyed (F16's "4" fixed, re-walked by B1 and D) | W1-3, B1 |
| Across two days: dragged Mon → Tue, Undo; and put back by hand | desktop | each "1 change", then both none | W1-4 (phone: no target, NOT WALKED) |
| A swap, swapped back; a man dropped on another's seat and put back | desktop; phone the swap | none after each put-back; "2 changes" after the first swap (RECORD) | W1-5 |
| A time typed and typed back; a remark typed and deleted; each by Undo | both | the flying line's time and the remark: none; a desk's and a programme row's start: "1 change" (F3 — the demo seed's stored form, D56) | W1-6 |
| Twelve changes, then twelve Undos | both | 12 → 11 … → "1 change" → none, never "0" | W1-8b |
| Undo / Redo pressed with Day details open, from Edit Schedule, View-only Sched and the board; a fast burst U U R R U R U R | both | the panel agrees with the heading after every press, without reopening | W1-9, D3 |
| 29 kinds of change, each → Undo → a redraw (a cancel with a reason, a template, Sort all, a hidden warning, a note made public, a sign-off, notes, programme items, waves, lines, in-times, duty rows and blocks, sim rows and blocks, ground items, the OIL switches; two on the phone) | desktop, 2 on the phone | 28 back to their count; the sign-off stayed "1 change" (F4, fixed; B3 and D re-walked: none) | W3-1 |
| ALL AVAIL's "Who earns OIL": one person off → Undo → Redo → Undo | both | 5 / 6 / 5 / 6 / 5 changes; 45 / 44 / 45 / 44 / 45 earning | W3-2 |
| The board's + Add: a medical, a clashing medical, a leave with the OIL question → Undo | desktop | every day of the span back to its count; the clash's Undo leaves the first medical (RECORD) | W3-3 |
| An input over a week's end on Inputs → Undo; a Leave War leave on two dates → Undo twice; a drop, step a week, Undo | desktop | both weeks none; the day between untouched | W3-4 |
| A document added, Undo, Redo, removed, Undo | desktop | the file and the count go and come together; removing is a second change (F15, as built) | W3-5 |
| A day published → its Undo → the man taken off by hand | both | after the fix: "1 change" after the publish's Undo, none once he is off (F1, F4) | W2-1, B4, `D:/raptor-work/346/walks/2026-12-11-w2c/D-f4run3/` |
| Published day: a drop → Undo; another admin's change; moved → Undo → Redo → put back | both (the Amendments panel desktop only) | "1 pending" / "7 changes" after the Undo; "N pending" 1 / 0 / 1 / 0 with To go out agreeing; a gold dot for the other admin's change | W2-2, W2-3, B5, B6 |
| Published → Unpublish → Undo | both | "1 change" after Unpublish; "6 changes" after its Undo (his look card) | B7 |
| A look at the Original and at a saved plan, then leave | both | no count in a look; all back on leaving; the saved plan's Day details "2 changes" (F9, older, filed) | W2-4 |
| A reload, a sign-out and sign-in, a Redo then a reload, a man off after a reload | both | none / none / "1 change" / none; the reload writes no line | W2-5 |
| Two tabs of one person | both | tab 2 never "2 changes"; a stale tab's Undo / Redo goes through (F12, two live tabs, filed) | W2-6 |
| Another admin's change and Undo, then A and M look; Mark all as seen | both | Monday none for A and M; Tuesday "2 new", clock 2, the dot on Tuesday only; after seen "2 changes", no clock | W4-1, B8 |
| Another's change put back by A; seen then undone (two tabs); OG through on / off / on and a move; A replaces the man B put on | both | "1 new" for A (F7, his look); one OG tag where the man now is; Havoc wears B's tag (F17, his look) | W4-2, W4-3, W4-4 |
| Every way into the window for a day whose count came back to nothing | both | an admin on Edit Schedule: the clock and the board's History button; M and an admin on View-only Sched: none (F5, his question) | W4-5 |
| The changes window's own numbers; History mode on an emptied place | both | "4 changes this week" against a net of 2 (F8, his look); "That seat is empty now", no dot or bubble | W4-6, W4-7 |
| One pick of two files, each order; late; three; same names; alone; healthy; 8 MB exactly; cancelled | both | one grey note, the warning first, both named (D3457, D3463); late: the amber refusal first, then the grey note (F11, as built); same names said as one file (F14 filed; S2 fixed — E6, F6) | W5-1–W5-4, A10, C4, C5, E6, F6, F9 |
| The same pick at the Leave War's Document button, admin and member | both | the same one grey note | A6 |
| Logout with a document save waiting, nobody presses | both | the note on the sign-in card, about 6.0 s, then the reload; the card after it empty | A1, A4, C6, E7b, F7b, F11, G1 |
| …the next person presses Sign in before the note / after it / Enter twice / Enter held / a wrong password | both (the phone's presses later — its route is Cancel, Menu, Logout) | never let in on the old page; the note never drawn when pressed before it, gone within 2 ms when pressed over it; one reload; a wrong password changes nothing; he types the password again (his look card) | A2, A3, A8, A9, C1–C3, E1, E2, E5, F1, F2, F5, G1 |
| …the person who signed out presses Sign in, once and twice | both | held; the note keeps its time; one reload about 6.0 s after the note | E3, E4, F3, F4, G1 |
| Logout twice; an ordinary Logout | desktop | one reload; an ordinary Logout reloads at once | F8, A5, C7, E7a, F7a, W5-8 |
| The failed-page Retry while a save waits, at three moments | desktop | no reload while the save waits; after the store answered, Retry reloads and wipes a note shown under 1 s (his look card) | A7 |
| Logout with unsaved Tracker edits → the question → Stay / Save them / Discard them; a second Logout by keyboard | both (the answers desktop) | the question over the Tracker; Stay keeps the edit; Save keeps it; Discard drops it; one reload; a second Logout brings the Tracker and its question back (V3) | G2–G5 |
| The demo seed's certificates at start-up | both | no note; a certificate opens in the viewer (desktop) | W5-12 |
| A plain-user round: sign in, attach, sign out, nothing held | both | the file listed, no note, the sign-in card | F, G6 |

## Cases carried by a test
Each is a case the walk did not press, carried by a test that drives the app's own doors where it has one (§7.0):
- **The netting's arithmetic** — `src/ui/changesmodel.test.ts` (a move one line; a line over several days once; the
  counts) and `src/ui/draft-count-after-undo.test.tsx` (a real drop by `applyDrop`, the top bar's Undo / Redo by
  `globalUndo` / `globalRedo`): a drop, Undo, redraw → none and both lines still listed; Undo then Redo; a move put back
  by hand; someone else's change and Undo (D3462); the link between an Undo and its change kept through a reload; a
  sign-off and its Undo / Redo; W2-1's publish and its Undo; a box cleared by hand or re-signed; the day changed under a
  signed box; W1-3's emptied cell; R1's Unpublish; R10's boxes emptied with no line.
- **The memo behind every day's chip** — `draft-count-memo-shown.test.tsx` (the chip follows the boxes as shown, not as
  stored), `draft-count-memo-cost.test.tsx` (a repaint with nothing changed reads no box).
- **The note's words and the joined note** — `src/ui/docwarning-words.test.tsx`: the words alone, named, plural; one
  note for a refused file and one over 8 MB, either order; late; two late; one refused and one kept; same names; and the
  note never said to the next person or under a drawer started since the pick (S1, S2, T4, U4).
- **Where a late warning goes** — `src/state/docs-failed-drawer.test.ts`: a late warning to the person who attached, or
  to the sign-in screen with nobody in, never someone else (F2); the drawer failing at start, slow, or answering after a
  newer one; the demo seed's quiet adds.
- **Sign-out × who presses × when** — `src/ui/logout-matrix.test.tsx`: Astra's 175 cells (7 states of what is waiting ×
  5 who presses × 5 orders) and 50 NEW cells; `src/ui/logout-cells.test.ts`: Fable's C1–C6 (same then other, other then
  same, an unknown name, U4 beside sign-out, a wrong password over a write that never answers); `src/ui/logout.test.ts`
  (the reload held while a save is sent — V1; another person's press ends the wait — V2; a second Logout brings the
  Tracker's question back — V3); `src/storage/savewait.test.ts` (a save waiting OR being sent holds the reload).
- **Nothing moves at an Undo or Redo** — `e2e/board-undo-land.spec.ts` (a real browser, the board's own places).
- **Not carried by any test, and not walked:** W3-6 / R16 (two squadrons — no second squadron in this build), W4-4d (two
  like-named rows reordered — no such pair the app lets a person reorder), the phone halves named under NOT walked.

## Break tests
Run by a fresh Opus helper (chat 355) with `scripts/handpass/breaks.mjs` and the list
`scripts/handpass/breaks/draft-count-doc-words.json` (25 entries), under the checks lock; the list proved to run first
(every `find` once, every test file there, the guard files green unbroken). **Final whole-list run: 25 of 25 caught.**
Six wires had no test in the first run (reading 1) — each test below written, red on its broken line and green on the
true code; breaks 2 and 14 re-run by the host: caught (3 and 7 failed).
| n | Wire broken | Caught by |
|---|---|---|
| 1 | the netting: an undone step's lines still counted | `changesmodel.test.ts`, `draft-count-after-undo.test.tsx` (18 failed) |
| 2 | the day heading's chip (Edit Schedule, View-only Sched, the board — R1, R2, R3) shows a count on any day with history | **new** `draft-count-surfaces.test.tsx` (3): a drop "1 change", its Undo no count; "1 new" for someone else's; its Undo no "N new" — none of the 8 files that draw the heading saw it before |
| 3 | the heading's kept room not drawn (R8) | **new** surfaces: the room drawn, hidden, not a button ("nothing moves" itself: `e2e/board-undo-land.spec.ts`, a browser) |
| 4, 5 | Day details' count and its room (R3b) | **new** surfaces: the panel "1 change", none after the Undo; its room hidden |
| 6 | the picker's gold dots count raw lines (R4) | **new** surfaces: no gold dot after someone else's change and its Undo, and one while it stands |
| 7 | the clock (R6) counts raw lines | `draft-count-after-undo.test.tsx` (D3462) |
| 8 | the OG tag (R7) ignores undone steps | **new** surfaces: the change standing wears the tag, the place undone none |
| 9, 18, 19 | the Undo line's link to its change not written, or not read back after a reload (R11) | `draft-count-after-undo.test.tsx` (16 failed at 19) |
| 10 | a sign-off's Undo writes no line on its day (F4) | `draft-count-after-undo.test.tsx` F4 |
| 11, 24 | the warning's words back to "your browser storage may be full", alone and named | `docwarning-words.test.tsx`, new doors (10, 17 failed) |
| 12, 13 | one pick split into two notes; the input window's Document button (D1) treating each file alone | `docwarning-words.test.tsx` A (3, 23 failed) |
| 14 | the Leave War window's Document button (D2) bypassing the pick | **new** `docwarning-doors.test.tsx`: the bid window and the drag window, two files not kept → one grey note, both named |
| 15 | sign-out no longer waits for the warning (D4) | `logout-cells.test.ts`, `logout-matrix.test.tsx` (63 failed) |
| 16, 20 | a late warning told to someone else (D8, F2) | `docs-failed-drawer.test.ts`, `docwarning-words.test.tsx` S1, U4 |
| 17, 21, 22, 23 | the demo seed's quiet adds raise the note (D7) | `docs-failed-drawer.test.ts` |
| 25 | another person's Sign in no longer takes the last person's warning down (D5, D8) | `logout-cells.test.ts` C1–C4, `logout-matrix.test.tsx` (39 failed) |
**Not a wire of this change:** R9's pending count and R10's look (MUST NOT change — their readers untouched), R13 and R5
(the window's lists keep every line, D338), D6 (Retry — D3456's, older). **Odd, told to chat 348 for [TEST-DIET]:** under break 6
`histjump.test.tsx`, and under break 25 `logout.test.ts`, never finish (the runner's 240 s limit) instead of failing —
a test that waits for ever when its condition breaks turns a caught break into "did not finish"; both pass unbroken and
were taken off those two entries only. **Settled 12 Dec 26 (chat 350, [TEST-DIET] batch 2, his D3908):** `logout.test.ts`
was a leak — one test failing mid-send left the page's one sign-out running, and every later test joined it and sat out
its 20 s limit; its block now lands a held send and waits for its own sign-outs, so break 25 fails in 6 s (8 failed),
and the file is back on entry 25 (7 s, 47 failed). `histjump.test.tsx` never waited: it was slow (209 s alone before
[TEST-DIET] batch 1, about 100 s since), and it does not guard break 6 (all 69 pass under it), so it stays off entry 6;
its own lines break fast (29 and 2 failed, about 100 s each, no test sitting out a limit).

## Pictures
- **Kept** (in the project, the ones that decided something, D3391):
  `docs/handpass/kept/2026-12-11-draft-count-and-doc-words/` — 17 pictures: the everything-day as two board pictures
  (the flying lines with one cancelled; the sims and the ground programme), R1's "1 change", R2's member pressing "2 new"
  (phone), F1/F4 after the fix ("1 change" after a publish's Undo), F4 before it (a sign-off's Undo still "1 change"),
  F2 before its fix (A's note over M's schedule), F5 (no way in for a member), F6 (the phone's taller heading), F13
  (the note over a window's footer), F17 (Havoc wearing B's OG tag), D2 (the Leave War's one note), D3463 (one note,
  both files named), D4 (the note kept about 6 s), D3459's reading (the note on the sign-in card before the reload),
  V3 after its fix, and D10 (the ✕ pressed while the save hangs — F18).
- **Every walk's pictures**, on D, kept until two weeks after the merge (D3391): `D:/raptor-work/345/walks/2026-12-11-w{1…5}/`
  (W1's cited set is `final/`; the others hold their walkers' earlier tries, named in each report), `…/2026-12-11-route/`,
  `D:/raptor-work/346/walks/2026-12-11-w{2c,5c}/`, `D:/raptor-work/351/walks/2026-12-11-B/`,
  `D:/raptor-work/352/walks/2026-12-11-{A,C,D,E}/`, `D:/raptor-work/353/walks/2026-12-11-{F,G}/` — 2,772 files in all;
  and chat 355's re-run of W5-10, `D:/raptor-work/355/walks/2026-12-11-w5x/` (8).

## Errors seen
None in any walk: every world's console and page-error list was empty, and no "Leave site?" box came up (W1–W5, B, A,
C, D, E, F, G). The only errors printed were walker A's own, in A7, where it blocked the page's script file on purpose
to make the Retry card show ("Failed to fetch dynamically imported module").

## NOT walked, and why
- **R16 / W3-6, W3-7:** two squadrons — this build has no second squadron and no squadron switch; the count's memo is
  kept per schedule week, and the multi-squadron batch walks it there (accepted by the host, chat 353).
- **W4-4d:** two like-named rows reordered — the demo week has no such pair a person can reorder.
- **D3 and D9:** no screen reaches them (code search, chat 353): `boot.ts`'s fallback has no caller but the Document
  button's pick and the quiet demo seed; the Leave War's read-only documents row is set by no caller.
- **The phone halves:** a drag across two days and the crew-list drag (W1-4, W1-5 — no target on screen under a held
  finger); a file opened after a reload, and the seed's certificate in the viewer (W5-4, W5-12 — the phone's Inputs list
  draws no chip the walker could find); the Leave War pick and the Tracker's answers were walked on the desktop only,
  the Tracker's question on both; the phone cannot press Logout within 1 s of an attach (its route is Cancel, Menu,
  Logout), so its "press before the note" cases became "press after it".
- **Others:** W1-6's Inputs-page time typed back; W1-8 "from 3 new" (no published day in W1's world — B5/B6 cover a
  published day); Undo / Redo on View-only Sched (there is no button); W5-13's other doors — the Inputs calendar, the
  board's input row, + Medical, the viewer's Edit input, a pending Upchit, the SANS commitment window, the OIL day-list
  (W5 reached the week's input row, the SANS card and the Inputs list's row edit; A6 the Leave War's door; the pick itself has two screen
  callers, the input window's Document button and the Leave War window's, both walked).

## The reads
Every read, its readers, findings, reproduction and disposition: `docs/superpowers/briefs/2026-12-11-c346-reads/combined-findings.md`
— chat 346's FULL read (four readers), then fix rounds 1–6, each read blind by four (Astra, a fresh Opus, a fresh Fable,
the security read) in its own exported copy: chat 351 (round 1), chat 352 (rounds 2–5's reads of N, S, T, U), chat 354
(round 5's read → V1–V3; round 6's read — **no finding from any of the four**, 7ffacd0c1). Walks after the fixes:
A, C, D, E (chat 352), F (chat 354, round 5's build) and G (chat 354, round 6's build) — no FAIL in any; reports
`D:/raptor-work/352/walks/walker-*-report.md`, `D:/raptor-work/353/walks/walker-{F,G}-report.md`.

## What the walk and reads found, and each disposition
Walkers' reports: `D:/raptor-work/345/walks/w1…w5/w<n>-report.md`, pictures `D:/raptor-work/345/walks/2026-12-11-w<n>/`.
All five reported (W3's came after chat 345 handed off: `w3/w3-report.md`, its findings F4's (a) and F15 below). No
console or page error in any world. A comparison build of `main` 63d74ccfe: `D:/raptor-work/345/build-main-63d74cc` (serve it with
`C345_BUILD=<it>` before any walk script).
| # | Found | Reproduced by the host | Disposition |
|---|---|---|---|
| F1 | W2-1: a publish taken back by Undo still cut the netting — on before it, off by hand after it, counted 2 (Fable M1) | YES — the history dumped by `D:/raptor-work/345/walks/c345-probe-w21.mjs`: the publish line's step listed in the Undo's `steps`, still used as the cut | **FIXED red-first** — `changesmodel.ts netRows` skips an undone publish line; `changesmodel.test.ts` "a publish taken back by Undo is no cut" failed before (2), passes after |
| F2 | W5-7: an admin's late "Couldn't save that document" note drawn over the next person's (a member's) schedule, when the member signed in before the refused save came (Fable M5, Astra 5) | YES — the walker's picture `w5-W5-7-D-LATE3sMatonce-wait-t2509` opened by the host (the note over "RANGER · MEMBER") | **FIXED red-first** — `state/docs.ts` docAdd: a late warning goes to the person who attached, or to the sign-in screen while nobody is in, never to someone else; `docs-failed-drawer.test.ts` "a late warning and the next person…" (3 cases; the first failed before). For the security read |
| F3 | W1-6: a desk's and a programme row's start typed back still read "1 change" | YES — `c345-probe-time.mjs`: the first line's `from` is "0700" (the demo seed's stored form), the last `to` "07:00" | **NOT A FINDING (D56)** — only the demo weeks (`engine/data.ts`, `week2.ts`, `week149.ts`) store a time without its colon; every typed time is stored "HH:MM". Named on his look card |
| F4 | W2-1: after the publish's Undo the four sign-off lines still count ("4 to sign" again, the heading "4 changes" once F1 is fixed) — keyless lines, not marked by the publish's Undo | YES — same history dump: "Signed · CUR CK · Blade" ×4, steps s2–s5, the Undo's `steps` only s6 | **FIXED red-first (chat 346), two causes.** (a) W3-1.6, the sign-off's OWN Undo: reproduced on eb6360188 (`D:/raptor-work/346/walks/c346-probe-f4.mjs` — after the Undo the history held the sign-off line and NO Undo line): a sign-off lives in the day's book record (`sched.book`), which `state/changelines.ts logReversed` placed on no day, so its Undo wrote no line and nothing marked the step undone. Fix: an Undo / Redo also lands on every day a line of its own step was written on, whatever the record. (b) W2-1, the publish's Undo: it clears the four boxes on purpose (`schedPostRestore`, GU5-005 — re-sign before it goes out) and writes no line, so the four sign-off lines (their own steps) still counted. Fix: `ui/changesmodel.ts netRows` — after the day's netting point a box's sign-off lines are ONE change while the box SHOWS a name now (`signShown`; the last "Signed" line stands for it), none while it is empty (signed and cleared, cleared by a publish's Undo, or moved out from under by a content change). Tests in `draft-count-after-undo.test.tsx`: four (sign-off + Undo + Redo; W2-1's sequence; cleared by hand / re-signed; content changed under it) — each failed before its fix (5→1, 2→0, 2→1, the Undo case 1→0) and passes after. 83 related test files green (2,010 tests). Re-run on the fixed build (`D:/raptor-work/346/build-f4b`): the sign-off's Undo reads none; W2-1 reads "1 change" after the publish's Undo, none once Comet is taken off (pictures `D:/raptor-work/346/walks/2026-12-11-w2c/D-f4run3/`). The cyan dot left on "Jul 13" is the today-week mark, there before any change — not this. |
| F15 | W3: 28 of 29 kinds of change return to their count after Undo; records — removing a document is a second change ("2 changes"); in a medical clash, Undo goes back to after the first medical; LL on a weekend raises no OIL question | walker | **AS BUILT / FOR HIS LOOK** — not walked: W3-6, W3-7 (no second squadron in this build), Upchit, a mission-role answer, an AMT block's delete |
| F5 | W4-5 (Fable M3, Astra 22): a member, and an admin on View-only Sched, have no way into the changes window for a day whose count came back to nothing (no clock, no History button there, the chip hidden) | walker's pictures, W4-5 — to open | **QUESTION FOR HIM** (D171 (3), D3462) — next chat |
| F6 | W1-8: on the phone the kept room makes a changed-and-undone day's heading 28 px taller than a never-changed day's (113 vs 85; desktop equal) | walker's picture `P-s8 04-geo-Mon-undone-room` — to open | **FOR HIS LOOK** (something he will see, D1625): the builder's choice, not a ruling |
| F7 | W4-2, W4-3 (i), C4b: someone else's change put back by hand by A, or seen in between then undone — "1 new" for A | walker's pictures | **READINGS TO SHOW HIM** (D3462's reading, lesson 32) |
| F8 | W4-6 / Fable M11: the changes window's own numbers and the phone's "History on · 4 changes" count lines, not the net change | walker's pictures | **FOR HIS LOOK** (D338 lets the lists keep both lines; the numbers are unruled) |
| F9 | W2-4: a saved plan's Day details says "2 changes" while its heading has none; the ORIG tag stays in the Original look | walker's pictures | **OLDER — FILED (chat 346):** walker 2's script run on `main` 63d74ccfe (`D:/raptor-work/346/walks/c346-probe-w21.mjs D 4 main`) reads the same — the saved plan's Day details "2 changes", the ORIG tag twice. The first is [DAYPOP-PLAN-PREVIEW] (Astra's 3 Dec claim, now reproduced — a line added); the second filed in [W345-OLDER-FINDS] |
| F10 | W5-5 / F-D12: a note already up when Logout is pressed is taken down at once (sign-out's [ACCOUNTS] clear) | by the code (`ui/logout.ts` comment) | **AS BUILT** — D3459 covers a warning raised after the press; shown to him as a reading |
| F11 | W5-2: a late-failing pick shows the amber unnamed "over 8 MB" note first, then the grey joined note | walker's times | **AS BUILT** (Fable's view of 9 Dec, D3457's technical note) — told him |
| F12 | W2-6: two tabs of one person — a stale tab's Undo / Redo goes through after the other tab changed the same place | two live tabs only | **NOT THIS CHANGE'S — ALREADY FILED (chat 346):** it cannot happen in one tab — a person's Undo list lives in its tab and clears at sign-out (D148), and another person's change is met only after a sign-out — so it is two live tabs never syncing (walk-scripts §3), the whole app's known limit filed as [DB-READINESS] (6), "two tabs of one browser … the last save wins" |
| F13 | W5-13: the note stands over an input window's footer buttons | walker's pictures | **OLDER — FILED (chat 346):** `main` raises the same warning (older words, `boot.ts`) as the same note, and this branch changed nothing of where notes sit (`ui/toast.ts` against `main`: words and look only) — every note is drawn bottom centre, over an open window's footer. Filed in [W345-OLDER-FINDS] (2), a drawing first (D1625). (Walker 5's door script on `main` raised no note in 1.6 s — its failure hook does not reach `main`'s older path; the comparison rests on the code.) |
| F14 | W5-3 / Fable M8: two files of one name are said as one ("copy") | walker | **FILE** — rare; [DOC-WARNING-WORDS] follow-up |
| F16 | W1-3 (found undispositioned by chat 346's roll-call): three changes — a drop, a time, a second drop into the cell the first had emptied — read "4 changes" in the heading, 3 on the window's tab | YES — `draft-count-after-undo.test.tsx` "W1-3": one man moved out of his row, another moved into it, read 3 (two moves) | **FIXED red-first (chat 346)** — the netting joined the emptied cell's two lines (him off, the other on) into one, so neither move paired; `ui/changesmodel.ts netRows` now keeps a cell's first line and last line as they are when a man left it and another came in. The test failed before (3), passes after (2). This branch's own (the netting is new). A known limit, named here for the readers' round and his look: a third man passing through the same cell in between still splits his own move |
| F17 | W4-4e (undispositioned): A replaced Comet, B's change, with Havoc — Havoc wears the OG tag ("new to you") | walker's picture `W4-4-D/04-e-A-replaced` — host to open | **A READING FOR HIS LOOK, with F7** — what is "new to you" on a place you have since changed yourself (D170, D3462's reading) |
| F18 | W5-10 (undispositioned): while the document store hangs, the file chip's ✕ does nothing for about 6 s; and "Input added" never replaced the late warning | YES for the second; NO for the first | **The ✕: NOT A FINDING — a walk error (chat 355).** Walker 5's script pressed the first button of the document field, which is the file's name (its own recorded label, "scan1.jpg"), never the ✕; re-run with the ✕ pressed, both sizes, it takes the file off at once (D10). **"Input added" never replacing the warning:** as built — the warning outranks a routine note (D3459's "its normal time on screen") — the host's reading, told him |
Walker read errors the host caught: W5-5b "no note ever drawn" — false; the picture `w5-W5-5b-D-LATE1s-t2528` shows the note
on the sign-in screen before the reload (D3459 PASS).

## Gates
- **GitHub's run** (the five gates — the unit suite, the build and its type check, the original's 728 assertions, the
  browser tests, the Tracker smoke — the full check while the project is public, D1086): green on `7ffacd0c1` (fix
  round 6, the last code change); the run on chat 355's push (the two new test files) — see the closing report.
- **His PC, the two local-only gates** (chat 355, the build of `ecd562706`, under the checks lock): `npm run perf` 4 of 4
  passed (the week's DOM 5,147 under 5,450; the board's 1,082 under 1,150; B and D held). `npm run probes:adapted` 4 of 6:
  `audit-async` 12 and `drop-async` B6 fail the same on `main` 63d74ccfe's build, twice each — older than this branch,
  filed as [PROBES-ADAPTED-RED].
- **Related tests on his PC:** chat 354's 52 files / 1,444 tests; chat 355's final run after the break tests, 13 files /
  458 tests (the 2 new files and the branch's 11 count and document files), green.
- `npm run readings`: 2 not asked — D3459's (a warning already up when Sign out is pressed keeps its rest, built by chat
  350, R3) goes to him on the look card; D2946 is not this change's.
- `Docs: OUTSTANDING 258 items (+8 −0) · DECISIONS D1–D3903 (new: … D3455–D3467, D3500) · homes OK`
- `docsize: OVER by 53, deferred (D29)` — the backlog's tripwire, on a change that touches `raptor-port/src`.

## §12's boxes
- [x] The eight questions answered and the tier chosen, in writing — FULL (the head of this sheet).
- [x] Applicable rulings listed; any clash flagged and resolved — the rulings table; no clash.
- [x] `npm run readings` shows no reading "not asked" on what this change builds — D3459's R3 reading answered by his D3469 (chat 358, his look card J1, as built), the code's two tags now cite it; F5, F8, F17 and the published day's "7 changes" moved to [DRAFT-COUNT-HANDOVER] (its drawing goes to him first), F6 by his D3493 (look card J2), F7 settled by his D3466, F10 by D3469; F11 and F18's second half as built, rare.
- [x] Roll-call complete — every row YES or NO-because with its reason; the MISSING list closed.
- [x] The exact production build was driven, at both widths — each round's frozen build, desktop 1229 × 584 at 1.25 and the phone 402 × 874.
- [x] The fixture was created through the app's own controls — every walker's world (W4's one call, `raptorRole('admin')` for Hex, named in its report).
- [x] Every required surface was both SEEN and OPERATED — the roll-call's USABLE column.
- [x] The walk was sized in writing before it started (§7.0); every required order has a result, after publishing included — the sizing lines; the orders table; NOT walked, with reasons.
- [x] The real downstream result was observed — the saved history after a reload and a sign-out; what the next person sees; the Tracker's saved edit (G5).
- [x] Tests use production routes, or say what they prove — the count's tests drive the real drop and the top bar's Undo; the matrix and cells set the waiting state directly and are named as cells, the doors pressed by the walks.
- [x] One red break test per wired surface — 25 of 25 caught (above).
- [x] The five gates pass — green on GitHub at the last code change and on the two new test files (8642a3285, read by chat 355); chat 358's push (two code comments citing D3469) read green before his "merge live"; the PC's probes 4 of 6, the 2 red older and filed.
- [x] Required model reads done, reconciled, every finding dispositioned against `main` — rounds 1–6, four readers each (the findings file); round 6 none.
- [x] The sheet exists with its pictures, and names what was NOT walked.
- [x] The owner's look — his look card, https://claude.ai/artifact/6B7JVAk32RUpfjgBLC6ysG (chat 358): J1 A (D3469), J2 A (D3493), J3 D (D3468, how we work); the rest of the carried list sorted there — settled by his rulings, moved to [DRAFT-COUNT-HANDOVER], or as built and rare.

## Walk line
`Walk: docs/handpass/2026-12-11-draft-count-and-doc-words.md · 2,780 pictures (17 kept) · 24 surfaces · 92 orders · MISSING: 0 — R16, D3, D9 NO-because (no second squadron; no screen reaches them)`
