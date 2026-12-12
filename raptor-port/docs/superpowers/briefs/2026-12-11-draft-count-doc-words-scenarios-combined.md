# The combined scenarios — [DRAFT-COUNT-AFTER-UNDO] and [DOC-WARNING-WORDS] A, B, C (chat 345, 11 Dec 26)

The host's combination of two blind designs (D2443): Fable's (`…-scenarios-fable.md`, IDs F-C1… F-D1…) and Astra's
(`…-scenarios-astra.md`, IDs A-1…). Every scenario of both is here, merged where they are the same case, or set aside
with its reason. EXPECTED lines carry their source; a case on an open reading is **RECORD — the reading's case, shown to
him**, never a pass (bug-check order §4, "Before a brief leaves"). Sizes: P = phone 402 × 874; D = his PC, 1536 × 730 at
125%. "Both" = each size. People: A, B = two admins; M = a member. Every change made through the app's own controls.

## Walker W1 — the count, one admin's own changes (Edit Schedule week, the board, Day details) — both sizes
| ID | From | Scenario | EXPECTED (source) |
|---|---|---|---|
| W1-1 | F-C7, A-11 | A drop on a draft day → Undo → a redraw (a drag let go over the top bar; leave and come back) → Redo → Undo → Redo; the window's All changes after each | heading: "1 change" / none / none / "1 change" / none / "1 change"; never "0 changes"; All changes lists 2, 3, 4, 5 lines (D3461, D338 (4)) |
| W1-2 | F-C8, A-12 | A man moved X → Y → back to X by hand → Undo → Undo → Redo → Redo | none / "1 change" / none / "1 change" / none (D118, D3461) |
| W1-3 | F-C9, A-14 | Three changes (a drop, a time, another drop) → Undo once → a fourth change | "2 changes", then "3 changes"; Redo greyed after the fourth (D3461's reading — told to him) |
| W1-4 | F-C10 | A man dragged from Monday's row to Tuesday's → Undo; second pass: dragged back by hand | each day "1 change" after the drag; both days none after (D109, D3461, D118) |
| W1-5 | F-C11 | Two men swapped, then swapped back by hand; Y dropped on X's place, then X dropped back | none after each put-back (D118); RECORD the count after the first swap |
| W1-6 | F-C12, A-15 | A wave's time 07:00 → 07:30 → 07:00; a remark typed and typed back; then the same by Undo | none (the plan's netting by place); RECORD an input's times typed back (known limit: 2) |
| W1-7 | A-13 | Put one man on → Undo → Redo → Undo → put a different man elsewhere → Redo's state | "1 change" for the standing edit only; Redo greyed (D3461) |
| W1-8 | F-C16, F-C17, A-24 | The kept room: Monday changed-and-undone, Tuesday never changed, Wednesday "1 change"; measure the first row's top and the Publish day button before the drop, after it, after Undo, after Redo, on the week, the board and Day details; press where the room is; Tab past it (D) | nothing moves at Undo / Redo (the build's reading; `e2e/board-undo-land.spec.ts`); the room takes no press, no focus, no hover words; RECORD whether Monday's heading is visibly taller than Tuesday's; from "12 changes" and from "3 new" down to nothing too |
| W1-9 | F-C21, A-2 | Day details (the day's name, the ⓘ) open at each stage of W1-1, opened from Edit Schedule, View-only Sched and the board; Undo / Redo pressed with it open | its words agree with the heading at each stage, without close and reopen (ui-contracts "The ? day panel"; D118 in a second place) |
| W1-10 | the host | The plain-user round (D1557): make a change on the board, Done, see the week's count, open the changes window from the count, close it each way (✕, Escape, the count again), Undo from the week, Redo | each control does what it says; the page under the window as left |

## Walker W2 — the publish boundary, looks, reload, two tabs — both sizes
| ID | From | Scenario | EXPECTED (source) |
|---|---|---|---|
| W2-1 | F-C1 | A draft day: drop Comet on a row → Publish day → Undo once (the publish taken back) → drag Comet off by hand → a redraw | **RECORD — the reading's case (is a day published and then un-published by Undo "a day not yet published"?), shown to him.** The host's reading: none (D3461). Also RECORD the count straight after the publish's Undo |
| W2-2 | F-C18, A-20 | A draft day whose history nets to nothing (on, off by hand) → Publish day → look at Edit Schedule, View-only (issued face, Working draft), the board; then on the published day a drop → Undo; then B makes a change on it, A looks | "N pending" as on main today; "1 pending" then 0 after Undo; a gold dot when B's change is new to A (D338); RECORD what the chip says straight after publishing with nothing pending |
| W2-3 | A-21 | A freshly published day: one move → Undo → Redo → put back the issued arrangement by hand; To go out each time | pending follows the issued difference: 1 / 0 / 1 / 0 (D338) |
| W2-4 | F-C19, A-8 | On a day with a count, a day with the kept room, and a published day: a look at an older version and at a saved plan; the heading, the pucks, Day details in each; then leave the look | no count, no gold, no OG tag, no room in the look; all back on leaving (the `PV` guard; P4); RECORD what the saved plan's Day details says |
| W2-5 | F-C14, A-25 | After W1-1's Undo: reload → look; Logout, sign in → look; after a Redo: reload → look; after a reload (Undo list empty), take the man off by hand | none / none / "1 change" / none (D338 (1): the history outlives a sign-out and a reload); the reload itself writes no line (walk-scripts §8) |
| W2-6 | F-C15, A-25 | Two tabs of A on Edit Schedule: tab 1 drop + Undo; tab 2 looked at, then reloaded; then tab 2 changes the same place and tab 1 presses Undo of the older step | tab 2 never reads "2 changes" after its reload; RECORD a refused Undo's words and that the count stays (changelines: "never on a refusal") |

## Walker W3 — every other kind of change, then Undo — mostly desktop
| ID | From | Scenario | EXPECTED (source) |
|---|---|---|---|
| W3-1 | F-C5, A-6, A-16 | One at a time on a fresh draft day, each followed by Undo and a redraw: cancel a flying line with a reason ("Weather"); apply a day template; the day's OIL switch; one person's OIL switch; Sort all; add an Aircraft, Line, Wave, Note, programme item, duty row, duty block, sim row, AMT block, ground item; delete one of each; hide a warning; a mission-role answer; a note's visibility; sign the day (if Undo takes it); "+ Add" an input from the board | after each Undo the day returns to its count before the action (D3461); RECORD each action's own count before its Undo; list every offender |
| W3-2 | A-1 | ALL AVAIL's window on the board: OIL Earn on → one person's earning switched → the board's Undo → Redo → Undo | the person and the earnings restore, and the count with them (D3461; the plan's F1) |
| W3-3 | F-C6 | The board's "+ Add" under Unavailable: an Upchit (its summary sheet), a medical that clashes (its clash sheet), a leave that raises the OIL question — confirm on the second sheet → each day's count across the span → Undo | no count on any day of the span after Undo (D3461) |
| W3-4 | F-C25, A-9 | An input over three draft days across a week's end on the Inputs page → Undo there → Edit Schedule, both weeks; a Leave War leave on separated dates → Undo on the Leave War → Edit Schedule; a drop in week 1, step to week 2, Undo | every day touched none; a day in the gap untouched; the clock counts a line over several days once (D3461, D338 (5), D171) |
| W3-5 | A-10 | Own input on a draft day: add `proof.pdf` → Save → open it → Undo → Redo; then remove it → Undo | the file and its count go and come together; the history keeps both lines (D3461, ui-contracts [BLOCK-NO-HISTORY-LINE]) |
| W3-6 | F-C24 | An admin of two squadrons: a drop on Monday in squadron 1; switch to squadron 2, a drop on Tuesday; switch back; switch again | each squadron shows its own day's "1 change" (its own history); never squadron 1's count on Tuesday; the room and the OG tag too |
| W3-7 | A-7 | Admin → Users: a person of another squadron with a future OIL award deleted → Undo → that squadron's history through an authorised account | RECORD; NOT WALKED if no control can set it up (no planted records) |

## Walker W4 — someone else's changes, seen and not seen; the OG tag; the window's own numbers — both sizes
| ID | From | Scenario | EXPECTED (source) |
|---|---|---|---|
| W4-1 | F-C13, A-17 | B: Monday one drop + Undo; Tuesday three drops + Undo one. A signs in; Edit Schedule, then the board; then M on View-only Sched | Monday: no "N new", no gold dot, no OG tag; Tuesday "2 new"; the clock 2; the picker's dot on Tuesday only (D3462); the window's New to you lists Monday's two lines NEW (by design — D3462's reading; lesson 32: marked to show him); Mark all as seen → Tuesday "2 changes", the clock none |
| W4-2 | F-C3, F-C3b | B drags Comet onto Monday; A (not marking seen) drags him off by hand. Mirror: A puts him on, B takes him off, A looks | **RECORD — the reading's case ("put back by hand" by whom?), shown to him.** Predicted by Fable: "1 new" for A in both |
| W4-3 | F-C4, A-18, A-19 | B puts Comet on; A marks all seen; then (i) B presses Undo; (ii) in a second world B drags him off by hand. Then F-C4b: B change, B Undo, A marks seen, B Redo | (ii) "1 new" for A (D170; the plan's F3). **(i) and C4b: RECORD — the reading's case (seen in between, then their Undo), shown to him**, side by side with (ii) |
| W4-4 | F-C20, A-23 | OG: B on + Undo → no tag; B on P1 then dragged to P2 → tag on P2 only; B on, off, on → one tag, "1 new"; B's change on one of two like-named rows, then the rows reordered → the tag follows its row; B puts X on P1, A replaces X with Y → RECORD whether Y wears it | as written (D3462; the OG row-identity contract, D172) |
| W4-5 | F-C2, A-22 | B makes one drop on Monday and Undo; no other day changed. M on View-only Sched (P and D): every way into the window for Monday — the heading, Day details, the top bar, the board's History button, another day's count and the picker; the same for A on View-only Sched | **RECORD exactly how M can open the window for Monday** (D171 (3), D3462) — if no way, that is put to him |
| W4-6 | F-C22, A-22 | After a change + Undo: the window from the clock; its week subtitle, both tab counts, Group by Item / Who, fold and unfold, a line pressed, on the phone Hide → the bar, Show, close | every line listed (D338); **RECORD the window's own numbers and the phone bar's words** (expected to count lines, not the net change — for his look) |
| W4-7 | F-C23 | History mode on (the window open) after a change + Undo: tap each of the two lines; hover / tap the place | no error; the day comes on screen; RECORD what the dot and the bubble show on the now-empty place |

## Walker W5 — the document note and sign-out — both sizes
Files: `scan1.jpg`, `photo2.jpg` (small), `proof.pdf` (small, valid), `oversize.jpg` of 8,388,609 bytes, `exact.jpg` of
8,388,608 bytes. The store broken on purpose from the first paint, the earlier walk's way (FAIL: the store's open fails at
once; HANG: it never answers; a write that rejects after 1 s — see `raptor-port/scripts/handpass/` and chat 329's
`walk.mjs`, copied to `D:/raptor-work/345/walks/c329-doc-warning-walk.mjs`).
| ID | From | Scenario | EXPECTED (source) |
|---|---|---|---|
| W5-1 | F-D4, A-26 | FAIL; Inputs → a new input → Document: `scan1.jpg` + `oversize.jpg` in ONE pick; then the reverse order | ONE grey note (not amber): "Couldn't save that document: scan1.jpg may be gone after a reload. Keep your own copy. · oversize.jpg is over 8 MB — attach a smaller photo or PDF" — the warning first, each file named; readable whole at 402 (D3457, D3463; `docs.ts`) |
| W5-2 | F-D5, A-26, A-3 | The same pick when the warning comes late (HANG for 3 s; a write that rejects after 1 s); and two small files where one fails at once and the other late; the reverse order | one grey note saying both at the end (D3463); **RECORD every note in order and its time** (Fable predicts an amber unnamed refusal first, then replaced) |
| W5-3 | F-D6, F-D7 | FAIL: two small files; three; two + one refused; two files both named `image.jpg` | "…scan1.jpg and photo2.jpg may be gone after a reload. Keep your own copies." (D3463); RECORD three ("a, b and c") and the two same-named files |
| W5-4 | F-D8, A-27 | One small file alone (FAIL); a healthy store; `oversize.jpg` alone (healthy); `exact.jpg` (healthy); a cancelled pick; a non-photo forced past the picker; Save and reload | alone: "Couldn't save that document: it may be gone after a reload. Keep your own copy." (D3463); healthy: no note, the file opens after reload; oversize alone: "That file is over 8 MB — attach a smaller photo or PDF" (as on main today); `exact.jpg` accepted; a cancel says nothing; "your browser storage may be full" nowhere (D3458) |
| W5-5 | F-D2, A-4 | HANG; attach one file; Logout at once — D the top bar, P the drawer | the note comes and stays its normal time, then the page reloads to a sign-in screen with no note (D3459, D3463); no "Leave site?" box; RECORD what stands behind the note while it waits and the seconds from note to reload |
| W5-6 | F-D3 | HANG; one pick of `scan1.jpg` + `oversize.jpg`; Logout at once | **RECORD the seconds** ("a few seconds", D3459 — the reading's case: the long note's time, shown to him) |
| W5-7 | F-D1, A-5 | HANG (and a write rejecting at 3 s); A attaches, Logout within 1 s; M signs in at once (under 2 s); watch to second 6. Again with M signing in after the note shows but before the reload | **RECORD whether M ever reads of A's file and whether M is reloaded** (D3459 — the reading's case: the next person before any reload; for the security read too) |
| W5-8 | F-D12, A-30 | FAIL: attach (the note up) → Logout 1 s later; and an ordinary Logout with nothing waiting, both sizes; a Tracker with unsaved edits → Logout → Stay, then Save / Discard | RECORD the first; the ordinary Logout reloads at once (as on main today); Stay keeps the session |
| W5-9 | F-D9, A-3 | The Leave War's leave windows (the bid window's row; the closed day's rows; a day-list entry; a leave whose documents cannot be changed): W5-1's pick, FAIL then HANG | the same one note (D3463); RECORD the read-only row (Fable predicts the note for a file never attached) |
| W5-10 | F-D10, F-D11 | HANG: attach, then the chip's ✕ (or Cancel) within 1 s; FAIL: attach then Save within 2 s | RECORD whether a late note still comes for a file no longer attached; RECORD whether "Input added" replaces the warning |
| W5-11 | F-D13, A-29 | HANG: attach; break a Leave War (or Tracker) page's download; Retry inside 3 s; again just after the note shows; again after the write succeeds | no reload while the save waits (savewait); RECORD whether Retry's reload wipes the note unread |
| W5-12 | F-D14, A-30 | FAIL and HANG from the first load, a fresh world and a stored one; sign in without attaching | no document note on the first screen (`docs.ts` quiet); the seed's certificates open in the viewer |
| W5-13 | A-28 | One failed small-file upload through every input door: the Inputs list, its calendar, the schedule's input row (week and board), + Medical, the viewer's Edit input, a pending Upchit, the SANS commitment window, the OIL day-list; a file named `a&b "quote" <scan>.jpg` | the same note at each, readable above its window; the name shown as plain text (D3463) |

## Set aside, with the reason
- A-7 is kept as W3-7 but may be NOT WALKED: it needs a person of another squadron with a future OIL award, made through
  controls only.
- Fable's negatives and Astra's (no other Undo door; no other upload door; the boot fallback unreachable; Power Apps has
  no sign-out; old stored lines — D56) — nothing to walk.
- A-28's "spoken warning" (a screen reader's announcement) — read by the walker as the note's live region text; no
  screen reader is driven.
- A-26's "printed / exported issued schedule unchanged" — the count never reaches print or export (Fable's negative: no
  export or print reader of the count); not walked.
