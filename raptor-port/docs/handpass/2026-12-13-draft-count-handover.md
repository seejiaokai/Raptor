# Evidence sheet — [DRAFT-COUNT-HANDOVER], the FULL bug check (chat 378, 13 Dec 26)

Branch `claude/draft-count-handover-360`, pull request 965. Built in chats 360–372 (the heading in fixed places, the
History button, "To sign" / "To publish", and the count rebuilt as "known state against now" by a fresh Fable, red
first). This sheet is written DURING the check; a blank cell is a row not yet walked.

## 1. The eight answers and the tier

| # | Question | Answer | Why |
|---|---|---|---|
| 1 | Money, or how many count as present | NO | Counts changes, not people; no OIL figure, no availability read or written (the count reads the history only). |
| 2 | The published record | YES | It reads a published day's state: "N pending" with its gold dot, an unseen publish counts "1 new" (D3957), the issued face's History button (D3959), "To sign" / "To publish" on the line of amendments (D3495). |
| 3 | Saved data | YES | Two new fields on every history line (`pl`, `pv`), kept by `elogLoad` across a reload. |
| 4 | A shared drawer | YES | One heading builder (`dayStatParts`) placed on Edit Schedule, View-only Sched and the Board, phone and desktop; one count read by the heading, the Day details panel, the window's dots, the top bar's clock and the OG tag. |
| 5 | A new gesture or mode | YES | The History button (the clock alone) opens the window on "All changes". |
| 6 | A new surface | NO | No new screen, window or panel; the heading's parts move into fixed places. |
| 7 | Roles | YES | Each person's own count; a member's door into the window where no count shows (D171, D3959). |
| 8 | The warning list | NO | No warning's words or rules change. |

**Tier: FULL** (YES to 2, 3 and 7). Security read: YES — a member's way into the full change history from View-only's
issued face (D1411; what one person can see of another is unchanged — D169 already lets members read all of it).

## 2. The rulings that apply (the sweep — each checked against the running build)

In the app's words; "Result" is filled by the walk (PASS / FAIL with its picture, or the test that carries it). Full
rows: `.claude/decisions-full/scheduler.md`. No clash between them found: D3501 replaced D3467, D3964 replaced D3963
(both archived); D3466 and D3954–D3957 narrow D170 / D338 and are stated beside them on the scheduler page.

| Ruling | What it says, in the app's words | Result |
|---|---|---|
| D3466 | A change you had seen, put back by someone else (Undo or by hand), shows "1 new"; a change and its put-back you never saw, nothing; your own put-back, nothing; a seen sign-off cleared by another; a Redo of a change you saw undone; members too, each their own | |
| D3954 | Your own change that someone else puts back shows "1 new" | |
| D3955 | A place someone else changed that you change yourself before seeing theirs is not new; the place their change left still counts | replaced by D4074 (15 Dec 26), not walked |
| D3956 | One changed input counts once, as "pending" does | |
| D3957 | A day someone else published that you have not looked at since shows "1 new" | replaced by D4076 (15 Dec 26), itself replaced by D4196 (16 Dec 26), not walked |
| D170 / D118 / D3461 / D3462 | A move counts one; a change and its Undo, or a move put back, count nothing whoever made them — no "N new", no gold dot; the window still lists both lines; "Mark all as seen" clears your own "new" only | |
| D338 / D3501 | One count a day in one place: "N pending", else "N new", else the History button; never "N changes"; the history outlives a sign-out and a reload | |
| D3964 | The heading's "N new" in "N pending"'s look on all three pages; the window's NEW tags, the clock's number and the gold dot unchanged | |
| D3960 (look only) | The Day details panel: "N new" when something is new to you, otherwise no count | |
| D3958 (look only) | The window's "New to you" tab counts its lines, not matched to the heading | replaced by D4130 (16 Dec 26), not walked |
| D171 / D3959 / D3962 (look only) | A member opens the window from the day's count or its History button, on View-only's issued face too (iPhone: the clock at the left of the second row; PC: before the version tag; heading no taller, 73 / 42; opens on "All changes"); the admin's top-bar clock on Edit Schedule only | |
| D3961 (look only) | View-only's "Working draft" chip stays gone | |
| D3502 (look only) | The History button is the clock alone, in the quiet count's grey, no word | |
| D3494 / D3498 | One heading in fixed places on the three pages, phone and desktop; its height never changes with the day's state (only the line of amendments may wrap) | |
| D3495 / D3497 (look only) | "To sign" / "To publish" on the line of amendments after the waiting amendment, never on the issued face, the same spot on all three pages | |
| D3496 (look only) | The Board's day section in the week's order: what waits, selector, ⓘ; version tag and Unpublish left, Publish right; Signed; the line of amendments; the sign-off boxes last | |
| D3493 (look only) | On a phone a day not yet published does not grow a line after a change and its Undo | |
| D169 / D211 | Members see the full change history, read only | |
| D785 | A scheduler is always an admin — no scenario for a scheduler who is not | n/a |

**How this check's fix round and re-walk run — his two one-offs, given to chat 379 on 13 Dec 26, recorded by chat 380;
the re-walk's changed by his D3968 the same day, recorded by chat 386:**
D3968 (replacing D3966, under which Astra walked alone) — the re-walk is two Sonnet walkers and Astra as a third, Sonnet's
walk signing off: Astra from the walkers' briefs only, never its own code read; about five scenarios first, the host
opening their pictures before it goes on; the host reproduces every finding; every known fault kept, to prove each fix on
screen, what passed and the fixes do not touch skipped. D3967 — Astra builds the fix round; the risky fixes (how the
change history is saved or "new" counted, the published record, the security fix) are read by a fresh, blind Fable and a
fresh, blind Opus, the lower-risk ones (the four browser tests' expectations, the heading's measurements and button
width, comments) by a fresh, blind Opus alone; nothing owed.

**Readings to show him (lesson 32), each with a case on each side:** the build's (a)–(f) (the item's "Chat 372" line),
and `npm run readings`' flag that D3964, D3960, D3957 and D3494 name an "agent's reading" not marked open — §7.

## 3. The roll-call

The thing: the day's one count ("N pending" / "N new" / the History button) and the "new to you" behind it.

| # | Where the app draws it | SHOWS (count / History button as ruled) | USABLE (press opens the window on the right tab) | PAINTED beside / over it | Walked |
|---|---|---|---|---|---|
| R1 | Edit Schedule's day heading, desktop (admin) | | | | |
| R2 | Edit Schedule's day heading, phone (admin) | | | | |
| R3 | View-only Sched, working copy of a day not yet published (member; admin) | | | | |
| R4 | View-only Sched, a published day's working draft (member; admin) | | | | |
| R5 | View-only Sched, a published day's issued face — the History button only (D3959, D3962), phone and desktop | | | | |
| R6 | The Scheduler Board's day section, desktop | | | | |
| R7 | The Scheduler Board's day section, phone | | | | |
| R8 | The Day details panel (ⓘ) on each of the three pages — "N new" or no count (D3960) | | | | |
| R9 | The changes window: day picker's gold dots, "New to you" / "All changes" tabs, NEW tags, "Mark all as seen" | | | | |
| R10 | Edit Schedule's top-bar clock number (admin only, Edit Schedule only) | | | | |
| R11 | The OG corner tag on a puck (a day not yet published; week and board) | | | | |
| R12 | History mode's gold dots on changed details | | | | |
| R13 | A look at an older version or a saved plan (edit surfaces' eye look) — no count, no History button | | | | |
| R14 | The next-week peek | | | | |
| R15 | "To sign" / "To publish" on the line of amendments (D3495, D3497), three pages | | | | |
| R16 | After a reload, a sign-out and back, a week change and back | | | | |

## 4. The five sizing lines (§7.0)

1. **Type:** A (one count, "known state against now", read by every surface), D (that count and the History button
   drawn by the heading on three pages, the Day details panel, the window's dots, the top bar's clock and the OG tag),
   E (the heading's parts moved into fixed places — an approved drawing), G (two new saved fields on every history line;
   orders around publish, Unpublish, Undo, Redo, a reload, a sign-out), H (each person's own count; a member's door
   from View-only's issued face), C (the History button).
2. **What only a walk can find here:** a surface that places the parts on its own (Edit Schedule's week, the Board's
   day section, View-only's two faces, at each size) drawing a different count or no button; the button pressed on
   each face and the window opening on the right tab; the heading's height across the day's states on a phone (D3493,
   D3498); counts across two real people signed in one after the other, with real drags, Undo and a hand put-back (the
   tests call the writers straight); a reload and a sign-out reading the saved `pl` / `pv` back; WebKit's own drawing
   of the selector beside the clock. Carried already: the count's arithmetic in `changes-fresh.test.ts` (42) and the
   heading's in `draft-count-fresh.test.tsx` (20), `draft-heading-places.test.tsx`, `draft-heading-count.test.tsx` —
   each to be checked and named in §6, never in place of a surface.
3. **The ledger:** the closest row is 11 Dec 26's FULL check of the count's first form ([DRAFT-COUNT-AFTER-UNDO], pull
   request 922): Astra 30 and Fable 39 scenarios, combined 43; five Sonnet walkers on one frozen build, both sizes; it
   found 4 faults in the change (a publish taken back by Undo still cut the netting; a sign-off's and a publish's Undo
   left sign-off lines counted; a move out and in counted 4 not 3) and readings for his look; a walker cost 0.36–0.61
   million tokens. Order faults (publish / Undo / sign-off) are where that walk found its faults.

4. **The walk chosen (chat 379, 13 Dec 26):** the two lists combined into 41 scenarios
   (`docs/superpowers/briefs/2026-12-13-draft-count-full-scenarios-combined.md`, each set-aside with its reason there);
   six Sonnet walkers, each in its own world on one frozen build (`D:/raptor-work/379/build-3260c6e`, served inside the
   test browser, ports 4381–4386), P = WebKit 402, D = Chromium 1536 at 125%: W1 identity writers (C02–C06, C09, C10),
   W2 counting core and the two-day Undo (C01, C08, C11–C15, C37, C39), W3 inputs (C07, C16–C20), W4 publishing and
   signing (C21–C25, C40), W5 surfaces, layout, doors and the plain-user round (C27–C31, C33, C34), W6 unplaced writers,
   persistence, each person their own (C26, C32, C35, C36, C38). Briefs: `D:/raptor-work/379/brief-common.md`,
   `briefs-walkers.md`. C41 (the memo at the history's cap) carried by a unit test, not a walker (no screen route).
   The host's own short walk first (`D:/raptor-work/379/h1*.mjs`) proved the driver and met F2 below. Drawing check:
   chat 368's `D:/raptor-work/368/check.mjs` re-run after the walk.
5. **After the walk:** its row in `docs/walk-ledger.md`.

## 5. The scenarios (Astra and a fresh, blind Fable, combined) and the orders walked

Designed blind, each on an exported copy of b13ce9734 with this branch's handoff block taken out (chat 378, 13 Dec 26),
from one brief (`docs/superpowers/briefs/2026-12-13-draft-count-full-scenario-brief.md`): a fresh Fable 5.2, 33
scenarios (`…-scenarios-fable.md`); GPT-6.3 Astra, 35 (`…-scenarios-astra.md`). Both put first, independently, an Undo
whose one step touches two days that are not neighbours. Combined: chat B.

## 6. The cases carried by a test (each with its test and what it proves)

## 7. The open readings — a case on each side, shown to him

## 8. Pictures

## 9. Break tests

## 10. Errors seen

## 11. What was NOT walked, and why

## 12. The code reads

## 13. Findings and dispositions

(chat 379, as found — each reproduced by the host before it stands)

- **F1 (C01, both designers' top suspect) — CONFIRMED at the count, new in this change:** one step that changed two days
  that are not neighbours; its Undo writes one line per run of neighbouring days (`state/changelines.ts logReversed`),
  and `ui/changesmodel.ts newPlaces` plays the whole step on the FIRST line only, so the second day's part is known or new
  by the first day's line: marked from the second day's own window, it keeps a count with nothing there to mark; marked
  from the first day, the second clears silently. Red test: `src/ui/changes-fresh.test.ts` "C01 — …" (2 of 3 red).
  Screen route: see F2 — the week's cross-day drag writes no line on the second day, so F1 needs another route (an
  input's date moved; W2 walks it). Fix: to the fix round (Fable — high risk, saved data).
- **F2 — CONFIRMED, PRE-EXISTING (the same on `main` 51c700ca5, built `D:/raptor-work/379/build-main-51c700c`):** on
  Edit Schedule's week a man dragged from Tue's SODB onto a Thu place moves, but the history writes only his leaving
  Tue; Undo then puts him back on Tue AND leaves him on Thu (both after a reload). Seen in `D:/raptor-work/379/h1b–h1e`.
  Reachable by any admin; it doubles a man and leaves no line. Disposition: to file (not this change's), with its place.
- **L1 (lead, to check — C35):** Hex puts a man on Tue, moves him off, presses Undo: Saber, without a reload, reads Tue
  "1 new"; with a reload in Hex's tab before Saber signs in, Saber read no count (`h1e`–`h1i`; the lines, their steps
  and pids survive the reload). Not yet explained. W6 walks both orders.
- **L2 (lead, to check — C41):** the count's memo key (`changesmodel.ts memoKey`: history next number and length, seen
  version, week, person, boxes) holds no squadron; after a squadron switch (`state/store.ts` → `elogLoad`, which sets
  `next = rows.length + 1`) two squadrons' histories of the same length — certain at the 2,000-line cap — give the same
  key. The key is `main`'s (it fed `chgDayCounts` there); the new count reads it too.

### Every claim of the walk and the reads, to reproduce before it stands (chat 379, 13 Dec 26)

The walk's six reports: `D:/raptor-work/379/walks/2026-12-13-draft-count/w1-report.md` … `w6-report.md` (pictures
beside them, two weeks past merge — D3391); the four reads: `docs/superpowers/briefs/2026-12-13-c379-reads/`. Mostly at
D: W1, W6 and much of W3/W4 walked no phone (drags that would not land in WebKit) — the re-walk owes P. "Seen" in the
window's New to you while the heading reads zero (W1, W3, W4 "FAILs") is D3958 / D3462's reading — not a finding.

| # | Claim | Who | Status |
|---|---|---|---|
| A1 | F1, the two-day Undo: on screen via an input's date moved Thu → Tue (Undo, Redo, a chain Thu → Tue → Fri) | W2 C01; Fable 2; Astra | walker-seen; red test pinned |
| A2 | An input's words that coincide hide a change (OIL part answers swapped; dates without a year; filed; title) — no `pv` | Fable 1; Astra 5 | to reproduce |
| A3 | A day note added, typed, removed, unseen: "1 new" (positional `dn:` key blanked by `elogRemap`) | W1 C02a; Fable 3; Opus F3; Astra 15 | walker-seen |
| A4 | Red box / info-only switches write NO history line (all row kinds), survive a reload | W1 C04; Astra 1 | walker-seen; `main` same (Astra) |
| A5 | MAIN/SPARE, Flies on standby and Remarks share one place: putting one back hides the others' standing change | W1 C05 | walker-seen |
| A6 | A cancel's reason changed: hand put-back 0, Undo put-back "1 new" — disagree; a changed reason counts nothing | W1 C03; Astra 8 | walker-seen |
| A7 | A swap of two men reads "3 new" (D109: 2) | W2 C15 V4; Astra 4 | walker-seen once |
| A8 | Blade → Tally → Blade+Tally → Blade on one input, unseen: "3 new" (expected 0) | W3 C07A | walker-seen |
| A9 | A crowd replacement counts 1 new against 2 pending (D113: a crowd is one each) | Opus F1; Astra 4; W2 C08 RECORD | to reproduce |
| A10 | Load onto working copy: W6 "6 pending" on a day equal to its Original (D98: nothing pending); W4 "2 new" on a day equal to what Saber knew | W6 C26; W4 C22f; Astra 3; Opus F2 | to reproduce — first |
| A11 | A plan switch / template applied leaves stale places counting and an OG tag on a man nobody moved | Opus F2 | to reproduce |
| A12 | A removed line's Blue/Red answer still counts | Opus F4 | to reproduce (W1 could not raise the question) |
| A13 | Unpublish + re-publish under one label reads nothing new | W4 C22a/e; Astra 2 | reading for him (D3957) |
| A14 | A member's forged history line with a made-up place hides others' "new" (`newPlaces` trusts `pl`) | Security H1 | to reproduce; low |
| A15 | View-only's heading 37 / 59 on a draft day against 42 / 73 issued (D3498: one height) | W5 F1; Fable 4 (look) | to measure again |
| A16 | "Publish ALn" 15px narrower once the fourth box signs, its left edge moving (the lock icon goes) | W5 F2 | to check against the drawing |
| A17 | Edit Schedule's heading 90 on P against the drawing's 97 | W5 F3 | to check what the 97 measured |
| A18 | Calendar notes and "Cleared N items of old clutter" are unplaced writers not in the designed list | Opus F5 | reading for him |
| A19 | Ranger (a member) accepted in SKED CK / PLANNED BY / APPROVED BY, "appointed schedulers only" | W4 C24 | lead; likely `main`'s (D212) |
| A20 | A Quals tick then Undo: Undo does nothing | W6 C26 | lead |
| A21 | Readings for him (lesson 32, a picture of each side): (a) opening marks nothing; (b) input counting; (c) seat → input one move; (d) a new row's cells (Opus: contradicted by D170/D3461 — 4/5 new against 1 pending, W3 C19); (e) ⓘ panel; (f) a rename between signatures; sign-offs counted per box (W4: one clear-all press "4 new"); Unpublish counting; unplaced writers put back by hand "2 new" | W3, W4, W6; readers | for his look card |

### The seven red browser tests of pull request 965 — causes (chat 379)

- `e2e/amendbatch.spec.ts:323` — expects the line of amendments to read AL1…AL8; the build reads ORIG first: his D3139
  (3 Dec 26: the line "reads ORIG, AL1, AL2 …") — the test predates it. Change the expectation, citing D3139.
- `e2e/geometry.spec.ts:5515` — pins "desktop keeps one row" (owner, 26 Aug 26); D3498 (11 Dec 26, later) puts the
  buttons on a second line on a desktop. The later ruling wins (D90): the test's desktop claim becomes D3498's.
- `e2e/board-escape-traffic.spec.ts:172` — Shift+Tab from Templates expected to reach the date; under D3498 the
  selector and ⓘ stand between them on the first line. The test's premise changes; the date still reached by keys.
- `e2e/board-undo-land.spec.ts:491` — its "published" read is "#sbSignBar's text starts with Signed"; D3496 puts what
  waits, the selector and ⓘ first. To confirm on the running build.
- `e2e/lookbanner.spec.ts:404` (main's LOOK-CLOSE-KEYS) — scrolling the week past the selector's right edge now carries
  the whole day off (the selector stands at the heading's right end, D3498), Switch with it. Its set-up changes, its
  claim stays; chat 377 (whose branch also changes this file) agreed I change only that block.
- `e2e/day-head-places.spec.ts:38` (this branch's own) — on GitHub's Linux Tuesday's heading is 1px shorter (66/67,
  91/92); not reproduced yet — to run with wide letters (§7.2).

## 14. Gates
