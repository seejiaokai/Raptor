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
| R1 | Edit Schedule, the week's day chip — admin (`html.ts` day head, `chgDayCounts`) | | | | |
| R2 | View-only Sched, the day chip — member; and an admin there (same builder; the issued face never reads it) | | | | |
| R3 | The Scheduler Board's heading chip (`ui/board.ts` `.sb-pub`, the same `dayStatHTML`) — added from Fable's list | | | | |
| R3b | The Day details panel — the day's name or ⓘ, from Edit Schedule, View-only and the board (`html.ts dayInfoHTML`, its own kept room) — the host's "board's day line" was this; named by Fable | | | | |
| R13 | The changes window's own numbers — the week subtitle, the tab counts, the phone's "History on · N changes" bar (`ChangesWindow.tsx`) — still raw lines (Fable M11) | | | | |
| R14 | History mode's dots and bubbles on an undone place (`histbubble.ts`) — Fable | | | | |
| R15 | A member's way into the window for a day whose count is now nothing (D171 (3), D3462) — Fable M3 | | | | |
| R16 | Two squadrons — each its own day's count, the memo not shared (Fable M2) | | | | |
| R4 | The changes window's day picker, gold dots (`ChangesWindow.tsx` `dayCounts`) | | | | |
| R5 | The changes window's lists, All and New tabs — MUST still list both lines (D338) | | | | |
| R6 | Edit Schedule, the admin's clock number (`Shell.tsx` `weekNew`) | | | | |
| R7 | The OG tag on a puck — week and board (`engine/publish.ts` via `newToMe`, `ogSet`) | | | | |
| R8 | The kept room — a day whose changes came back to nothing: unseen, untouchable, nothing moves (day head and board line) | | | | |
| R9 | A published day's "N pending" — must NOT change (`dayDelta` against the issued version) | | | | |
| R10 | A look at a version or a saved plan (PV) — must show no count and no tag | | | | |
| R11 | After a reload and a sign-out / sign-in — the count read from the stored lines (`elogLoad`) | | | | |
| R12 | Two tabs — the second opened before the first's first write (§6 storage row) | | | | |
| D1 | Inputs → an input's window, the Document button (`InputWindow.tsx` `DocField` → `docPick`) — A and B | | | | |
| D2 | Leave War → a leave's window, the Document button, full and compact rows (`ReqWords.tsx` in `BidPicker.tsx`) | | | | |
| D3 | Any other document save that fails late (`boot.ts` → `docWarning([])`) — the words of B | | | | |
| D4 | Sign-out with a warning raised just before (`ui/logout.ts`) — the wait (C) | | | | |
| D5 | The sign-in screen after that reload — MUST NOT carry the warning (D3459) | | | | |
| D6 | The failed-page Retry while a save waits (D3456 beside C) | | | | |
| D7 | The demo seed's certificates at start-up — MUST NOT raise the note (quiet adds) | | | | |
| D8 | The next person signing in during sign-out's wait — MUST NOT read the last person's note (D3459; Fable M5 — for the security read) | | | | |
| D9 | The Leave War's read-only documents row — a pick there (Fable M9) | | | | |
| D10 | The file removed, or the window cancelled, before a late note — and the note replaced by "Input added" inside its time (Fable) | | | | |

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
| D3461 | A day not yet published: a change and its Undo, or a move put back, leave the day's heading with no count; the changes window still lists both lines | |
| D3462 | The same when someone else made them: no "N new", no gold dot | |
| D118 | A move counts one; a move put back counts nothing | |
| D170 | Someone else's changes are new to you until "Mark all as seen" | |
| D338 | One count per day: "N pending" on a published day, else "N new", else "N changes"; history outlives sign-out and reload; the clock on Edit Schedule only | |
| D3457, D3463 | One grey note naming both files — the warning first, then the over-8 MB refusal | |
| D3458, D3463 | "Couldn't save that document: it may be gone after a reload. Keep your own copy." | |
| D3459 | Sign-out waits for the warning to be read; the sign-in screen never shows it | |
| D3456 | A sign-in Retry pressed while a save waits owes its reload, and stays "Retry" (beside C) | |
No clash found among them: D3461 replaced D3460 wholly; D3462 narrows D170 and D338 (2) for this case only.

## Scenarios — Astra's and Fable's, combined

## Orders walked (what the screen said)

## Cases carried by a test

## Break tests

## Pictures

## Errors seen

## NOT walked, and why

## The reads

## What the walk and reads found, and each disposition
Walkers' reports: `D:/raptor-work/345/walks/w1…w5/w<n>-report.md`, pictures `D:/raptor-work/345/walks/2026-12-11-w<n>/`.
W1, W2, W4, W5 reported; **W3 still out when chat 345 handed off** (its report will be `w3/w3-report.md`). No console or
page error in any world. A comparison build of `main` 63d74ccfe: `D:/raptor-work/345/build-main-63d74cc` (serve it with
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
Walker read errors the host caught: W5-5b "no note ever drawn" — false; the picture `w5-W5-5b-D-LATE1s-t2528` shows the note
on the sign-in screen before the reload (D3459 PASS).

## Gates

## §12's boxes

## Walk line
