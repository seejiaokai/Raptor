# Round 3's sentences ([READINGS-LAPSE-FIX], D2856, D2855, D2940–D2946) — the FULL bug check (chat 213, 29 Nov 26)

Branch `claude/round3-words-212`, pull request 867. Built by chats 212 (F1–F7, D2940–D2944) and 213 (D2946). Walked on
the frozen build of commit ff06c01e0 (bundle `index-CTkf9T7R.js`).

## 1. The eight answers and the tier

| # | Question | Answer | Why |
|---|---|---|---|
| 1 | Money (OIL) | YES (words) | the Leave War OIL card's "Where it came from" line (D2941) and the OIL Earn window's hint (F1) say what a day's OIL rests on; no figure changes |
| 2 | The published record | NO | no publish, sign or amendment path is touched; a hide on a published day keeps D471 as before (the hover only) |
| 3 | Saved data | NO | no stored shape changes; the hide's key (hideKey) is the same function, its test renamed to `keptByItems` only |
| 4 | A shared drawer | YES | the ✕ hover is drawn by two lists (the board's, the week's); the refusal line by four doors; the OIL card by two sheets |
| 5 | A new gesture or mode | NO | no control added; a hand award's sheet gains a read-only row |
| 6 | A new surface | NO | no new screen or panel |
| 7 | Roles | YES (words) | the refusals now say WHO may change an input — the man, the filer while the members' switch lets him, an admin |
| 8 | The warning list | YES | warning headings, the Legend, the hidden-warning note and the ✕ hover change |

**Tier: FULL** (questions 1, 7, 8).

## 2. The rulings that apply (in the app's words), each checked on the running build

F1 (D2856, D2802) the OIL Earn hint names nobody · F2/F7 → D2940, D2941 the OIL card's one source sentence · F3 (D2856,
D2855) the input window's foot · D2944 the three refusal pop-ups take F3's line · F4 (D2615, D2855) "overlap" on the four
brief checks' headings, Legend, Logic page names and key, a flagged puck's hover · F5 (D2856, E10) and D2943 the note after
the ✕ · F6 → D2942 the Logic page's input line · D2946 the ✕'s hover in his words. Unchanged: D2001 (a hidden conflict
keyed by its two items), D471, D475, D838/D839. Each to be checked on the running build in the walk (chat 214).

## 3. Scenario design (Astra and a fresh, blind Fable, each blind to the other — D2443)

The brief: `docs/superpowers/briefs/2026-11-29-round3-words-scenarios-brief.md` (the finder wording, D56, the open reading
D2946 as a target). Astra's 30 (`…-scenarios-astra.md`, an exported copy of ff06c01e0, read-only, about 25 min) and
Fable's 30 (`…-scenarios-fable.md`, about 6 min, 0.25 M tokens). **Combined list for the walk** — each designer's number
in brackets (A = Astra, F = Fable); the host's EXPECTED lines are the designers', each source named there:

| # | Scenario | Phone / desktop | From |
|---|---|---|---|
| W1 | The ✕ hover on a Conflict and on every other kind; ✕ pressed: F5's note, pictured right after the tap; one item's time moved — stays hidden | both (hover desktop) | F11, F19, F21, A9, A14 |
| W2 | The same on the Scheduler Board's list | both | F11, A16 |
| W3 | D2946's reading, a case on each side, shown to him: same two items (seat swap, time moved) and a different item (man moved to a third line) | desktop | F12, F13, A9, A10 |
| W4 | "Overlaps standby" — a ground row and a Meeting input inside an SC shift; hover, hide, move it; then the standby line set to fly | desktop | F18, A12, A13 |
| W5 | Two seats on one line — what hover and note say ("2 items" for one line) — RECORD for him | desktop | F17, A11 |
| W6 | Same thing to a person, new thing to the app: a line deleted and remade; a row retyped — RECORD for him | desktop | F14, F15, A10 |
| W7 | Who sees the ✕: a member, View-only Sched, a published day, an old version — none; a hidden line struck as it went out | both | F22, A15, A17 |
| W8 | "Overlap" everywhere: Edit Schedule's and View-only's Legend, the week's headings, a puck's hover and chip, the Logic page's names and key, Insights; the warning's own "Misses …" sentence beside its heading pictured for him | both | F23, A7, A8 |
| W9 | The Legend at an iPhone's width (402) beside the parked AIRCREW tab: "overlap sim debrief" clear, height as on main | phone | F24, A30 |
| W10 | The input window's foot as Outlaw, a guest, Ace, Ranger (filer), Saber; switch off and on; from every opener (month bar, opened day, List, phone card) | both | F2, F3, A18, A19 |
| W11 | The calendar's Delete / Backspace on another man's one-man input (fixed, 9397906e4) — Ranger named; switch off — not | desktop | F1, A2 |
| W12 | The filer who has left (suspended, archived, posted out) — not named (fixed, 9397906e4); the kind retyped; an admin's change | desktop | F5, F7, F8, A20, A23 |
| W13 | ALL AVAIL and several people keep the shared sentence (window, Delete key, a refused move) | both | F10, A3, A21 |
| W14 | The OIL Earn hint unanswered / No / Yes; the puck hovers pictured for him (the siblings) | both | F28, F29, A4, A5, A24 |
| W15 | The Leave War OIL card's three sources, as Saber and as the member, open and closed days; the member's closed-day award card pictured for him | both | F25, A1, A25 |
| W16 | A day with two credits; a credit an admin tapped in OIL Earn — RECORD for him (the readings) | both | F26, F27, A26, A27 |
| W17 | The Logic page's input line tried on screen: busy from filing, not after Reject / CX / Info only, SANS and upchits never; ATT B and an input of several RECORD | desktop | F30, A28, A29 |
| W18 | The plain-user round (§7.0a): file, open, edit, close an input; open and close the warning list, the Legend, the OIL card | both | §7.0a |

Set aside, each with its reason: A15/A17's publish orders beyond W7 — the hide's publish path is unchanged by this branch
(only its words), walked by `[WARN-HIDE-KEPT]`'s check (`docs/handpass/2026-10-01-warn-hide-check.md`); F4/A19's stale-window break and F6's
rank change — unit-carried (`leavewar/groupwrite.test.ts`), the refusal drawn by the same one body (`oneManRefusal`).

## 4. The roll-call

**The wording roll-call** (§6, a wording ruling's own): every place that draws each changed sentence, searched phrase by
phrase across the app, the unit and browser tests and `scripts/`, uncapped (29 Nov 26, chat 213):

| Sentence | Where a person meets it | Says the new words? |
|---|---|---|
| The ✕ hover (D2946) | Edit Schedule's week list (`ui/html.ts`), the Scheduler Board's list (`ui/board.ts`) | YES both — one body, `engine/warnhide.ts hideTitle`; seen on the frozen build (probe, Monday's three conflicts) |
| The note after ✕ (F5, D2943) | the toast (`ui/interactions.ts`), both lists | YES — one body, `hideNote` |
| The four check names (F4) | Legend, week headings, Logic names and key, puck hover, Insights | YES — `WCODE`, `CHIP_LABEL`, the Legend; the warning's own sentence still "Misses …" — NO-because: ruled D2424/D2427, filed [ALL-AVAIL-WINDOW-FLAGS], not this branch's; to him as a sibling |
| The foot (F3) | the input window | YES — `oneManRefusal` |
| The refusals (D2944) | change, delete, move toasts; **the calendar's Delete key** | change/delete/move YES; **Delete key MISSING → fixed 9397906e4** (Fable M1, Astra) |
| The OIL Earn hint (F1) | the OIL Earn window | YES; the puck hovers "Ace answered No …", "— whoever filed … answered No to OIL …" and the count's "follows the answer of whoever filed it" — NO-because: siblings, to him (D2802) |
| The OIL card source line (D2941) | the admin's sheet, the read-only credit sheet | YES; **the member's closed-day award card** says "Given by an admin — only an admin can change it." — NO-because: a sibling, to him (Fable M5, Astra 1) |
| The Logic page's input line (D2942) | the Logic page | YES |

## 5. The door check

Passed — question 5 is NO: no control, gesture or mode is added or removed; a hand award's sheet gains a read-only row,
which the walk reads (W15). (Chat 214.)

## 6. The five sizing lines (§7.0)

Written by the host (Opus, chat 214, 29 Nov 26) before any walker started.
1. **Type:** F (words) leading in effect, walked as **D** (each sentence drawn in several places by its own code — the ✕
   hover by two lists, the refusal by four doors, the OIL card by three sheets, "overlap" by six surfaces) and **H**
   (the refusals now say who may change an input — the man, the filer while he may, an admin).
2. **What only a walk could find:** a place that draws the old words (never wired up); the note cut or covered on a
   phone; the Legend's longer word breaking at an iPhone's width; a role that sees a ✕ or a foot it should not; the
   readings (W3–W6, W16, W17) shown as the person meets them. The unit tests carry the bodies (`hideTitle`, `hideNote`,
   `oneManRefusal`, `oilSourceLine` through `creditdoor`, `WCODE`) — not that each surface reads them.
3. **The ledger:** walks led by D found a real fault every time (10 of 10, 57 faults in the change); H 2 of 2; F was
   never a leading type. Opus walkers measured at about 0.62 million tokens each.
4. **The walk chosen:** three Opus walkers in parallel (D787, D2256 — Opus walks), each its own fresh browser world on
   ONE frozen build of 9397906e4 (`index-DfDJt4ei.js`, served inside the browser — no port), the host opening every
   deciding picture and reproducing every finding: **A** the warning lists W1–W9 and W18's warning part; **B** the
   inputs W10–W13, W17 and W18's input part; **C** OIL W14–W16 and W18's Leave War part. All 18 scenarios; desktop
   1440×900 and phone 390×844 (402 for W9's Legend; WebKit once for the phone note, W1/W21). No short screen: no
   viewport-tall column changes. **Carried by a test:** the stale window meeting the switch (F4, A19) and the filer's
   rank change (F6) — `leavewar/groupwrite.test.ts`, which calls the one refusal body directly (not through the
   screen); its screen route is that same body, which W10–W12 walk through the real window and calendar. No surface
   touched has an approved drawing (words only) — the drawing check does not apply.
   **The lessons (§7.11), each against the walk:** 3 (what tells the person a press happened — the note after ✕ pictured,
   W1/W2), 12 (every opener of the input window — W10), 16 (after a refusal: tap away, tap afresh — W11/W13), 19 (the
   window closed each of its ways — W18), 22 (what is drawn, pixels in its box — every hover read off the drawn button,
   every note pictured), 23b (side-by-side boxes on a phone — the Legend, W9), 30 (a phone tap pictured within about
   100ms — W1, W2, W10), 32 (each open reading a case on each side — W3, W5, W6, W4, W16, W17), 33 (each line read as
   its reader, siblings listed — W8, W14, W15), 2 (a drag at ordinary speed as well as slowly — the refused move, W13).
   The rest cannot apply: no gesture, scroll, pinch, print, clock, keyboard path, top-bar placement or fit-to-screen
   page is changed (1, 4–11, 13–15, 17, 18, 20, 21, 24–29, 31), and nothing a tap opens is newly ruled (23).
5. **After the walk:** its row in `docs/walk-ledger.md` — §8 below says when.

## 7. The plain-user round (§7.0a)

Split by area across the three walkers (W18). **Warnings (A, run-29 desktop, run-31 phone):** the day's list closes by its
bar and a press on empty page, not by Escape; the Board by Done and Escape; the Legend by its own heading only — RECORD,
none of it this branch's. After every hide and flag-again the day's count, the puck's ring and chip and the Board's list
agree. **Inputs (B):** filed, opened, edited and closed as a member and as Saber; ✕ and Escape ask "Close it and lose
them?" over typed changes, Cancel closes without asking, a press outside never closes it (RECORD — D1622 names the ✕ and
Escape; not this branch's); the input then seen on the calendar, the List, the week and the bell. **OIL (C):** every OIL
card, sheet and day's list closes by its ✕, Escape and a press outside, both widths; the OIL Earn window by its ✕ and
Escape, not by a press outside (RECORD); an award or credit shows on the grid cell, the card, the day's list and the OIL
tracker; no bell line reaches the member for an award (RECORD — not this branch's).

## 8. The walk — orders walked, what the screen said

Three Opus walkers, 29 Nov 26, on the frozen build of 9397906e4 (`index-DfDJt4ei.js`, served inside the browser), each its
own world; reports `docs/handpass/parts/2026-11-29-round3-words-{a,b,c}.md` (the scenario-by-scenario tables, verbatim
words). **A** (warnings, W1–W9, W18): 140 PASS · 0 FAIL · 0 NOT WALKED, the rest RECORD; 156 pictures cited; 0.37 M
tokens. **B** (inputs, W10–W13, W17, W18): 86 PASS · 1 FAIL · about 61 RECORD · 1 NOT WALKED; 246 pictures cited; 0.38 M.
**C** (OIL, W14–W16, W18): 71 PASS · 0 FAIL (two FAIL lines its own script's — the tracker award fell on a closed day) ·
38 RECORD; 96 pictures cited; 0.42 M.
- **W1, W2** PASS: D2946's hover and F5's note on every Conflict, the old hover and note on 16 other kinds, "Flag this
  again" / "Warning flagged again"; a Conflict stays hidden when a time moves (still overlapping), a brief line returns;
  the note whole on a phone, clear of the ✕ (Chromium; in WebKit the picture 125ms after the tap catches it still fading
  in, settled correct); the Board's list the same, desktop and phone, the week agreeing.
- **W4** PASS: an "Overlaps standby" line from a LECTURE row and from a Meeting added by the Ground Programme's "+ Inputs"
  both read D2946's hover and the two-items note; the hide holds when the lecture moves.
- **W7** PASS: no ✕ and no arrow on View-only Sched (admin and member, both widths) or an old version; hidden lines struck,
  the line's hover unchanged. Edit Schedule's working copy of a published day keeps its ✕ (D471, as before).
- **W8** PASS: "overlap …" in both Legends, the week's headings, a puck's hover and its B / D chip (chips still B, D), the
  Logic page's names and key, Insights by type.
- **W9** PASS: "overlap sim debrief" whole on one line at 402 wide, clear of the AIRCREW tab, Chromium and WebKit; the
  Legend measured 336px (Edit Schedule) and 275px (View-only) in Chromium — no build of `main` measured beside it.
- **W10** PASS: "Only Hex, Ranger (who filed it) or an admin can change this." to Outlaw from the month bar, the opened
  day and the List, desktop and phone (taps pictured 22–39ms after the lift); none to Hex, Ranger, Saber, who have Save
  and Delete; switch off "Only Hex or an admin can change this.", on again Ranger named. A guest reaches only the
  waiting screen (RECORD).
- **W11** PASS: Delete and Backspace say "Only Hex, Ranger (who filed it) or an admin can delete this input."; tap away,
  afresh, the same; switch off, Ranger not named.
- **W12** PASS: Ranger suspended, or archived — not named; the kind retyped to OL — not named, back to Meeting — named;
  Saber's time change — Ranger still named and still has Save (the foot agrees with who may).
- **W13** FAIL → fixed: the window's foot from every opener says the "for everyone" sentence; a refused drag (slow and
  ordinary speed) never lifts the chip, an admin's does (the calibration); **the calendar's Delete key on an ALL AVAIL
  input said "Only Ranger — who filed it — or an admin can delete this input"** — §16, find 4.
- **W14** PASS: the hint unanswered and answered No, both widths, as F1; Yes — no hint.
- **W15** PASS: the three D2941 sentences as Saber and as Ranger, open and closed days, both widths; the hand award from
  the grid and from the OIL tracker.
- **W17** PASS: the Logic line word for word; a Meeting filed for Hex makes him busy at once, Reject, CX and Info only each
  free him; a SANS filing and an upchit make nobody busy.

## 9. Cases carried by a test, each with its test and what it proves

- The stale window meeting the switch (F4, A19) and the filer's rank change (F6): `leavewar/groupwrite.test.ts` — calls
  the one refusal body directly, not through the screen; the screen's route is that body, walked in W10–W12.
- The ALL AVAIL / ALL Delete key's words (find 4): `ui/placeholderdoors.test.tsx`, four tests through the opened day's
  card and a real keydown — red before the fix (4 failed of 82), green after (82 of 82).

## 10. Pictures

`docs/img/handpass/2026-11-29-round3-words/{A,B,C}/run-<n>` — the cited runs are named in each walker's report (§4 of
A's, the head of B's and C's); every other run folder is an earlier attempt, named as such there. The host opened the
deciding pictures, cropped: A run-2/01, run-3/03, run-26/01; B run-2/02, 15, 18; C run-5/12, run-3/05, 06, 07, 09, 13.

## 11. Break tests

Each fix's own test was run red before its fix — the break test of the surface it wires (chat 213's three, §16 finds 1–3;
chat 214's, find 4: four tests red, 4 of 82, then 82 of 82). No other surface was changed after the walk, so no wider
break run.

## 12. Errors seen

None — no console or page error in any cited run of the three walkers.

## 13. What was NOT walked, and why

- W17's Meeting across a standby shift (B): no standby man on that day without building one; walked by A as W4.
- F27's schedule-line version (a credit tapped on a spare or AVALON line): the demo weekend has no such line; the input
  version was walked (W16).
- A Meeting under Personal Inputs (W4's (b) by the Inputs page): the Ground Programme's "+ Inputs" puts it straight on
  the Ground Programme; the hover and note were walked on that one.

## 14. The code reads (Astra and a fresh, blind Opus)

After the walk and its fix, on an exported copy of c893bf8d3 (`D:/rc214a`: the evidence sheet, the walkers' reports, the
scenario and walk briefs, this branch's handoff block, backlog line and skill notes taken out), the same brief
(`docs/superpowers/briefs/2026-11-29-round3-words-read-brief.md`, the finder wording, D56, D785), each blind to the other
and to the walk. Reports saved whole: `docs/handpass/parts/2026-11-29-round3-words-read-{astra,opus,security}.md`.
- **Astra** (gpt-6-astra, high; about 6 minutes): 3 — (1) the OIL Earn puck hovers name who answered No (D2802) = the
  sibling already for his look; (2) **a suspended MAN is still named**: "Only Hex, Ranger (who filed it) or an admin …"
  with Hex's account off — **new, reproduced by the host** (a probe in `leavewar/groupwrite.test.ts`, run and removed);
  (3) the member's closed-day award card keeps "Given by an admin — only an admin can change it." — the sibling already
  for his look, Astra reading D2941 as covering it. Tidiness: the account check duplicates the account code's; the
  warnhide header says every hide is keyed by words; OIL comments and test names still say the filer answered — filed.
- **A fresh, blind Opus** (0.29 M tokens; about 12 minutes): 5 — (1), (2) the OIL Earn hovers (= Astra 1); (3) the
  shared "for everyone" sentence names a filer who may not act — switch off, suspended, archived = §16 find 5, now also
  reached by the chip move this branch sends there; (4) "Overlap …" heading over a "Misses …" sentence (the sibling,
  D2427's, filed) — and **the scheduler page's short line "'overlap' replaces 'misses' everywhere" says more than
  D2855's full row** (which names the Logic page's names, key and a puck's hover) — filed, a rules-page rewrite needing
  its own two reads (D1738); (5) the member's award card (= Astra 3), read by this reader as a reading to put to him.
- **The security read** (D1411 — the refusal now reads another person's account; a fresh Opus, 0.19 M): no hole — every
  sentence sits behind the unchanged permission check. S1 (low): a member can tell from the line dropping a filer's name
  that his account was suspended or made an admin, which only Admin → Users shows — **for his look**, beside Astra 2;
  S2: at the database step a member may not read others' account rows — fails safe (the name dropped); S3: a man not on
  the roster could print his raw id — **not reproduced** (the probe's man not on the roster still read "Hex"); S4: the
  members' switch read is the viewer's squadron's — words only, the door decides right; filed with S2.
- **What the host did with them:** no new code fix — every remaining finding needs words he has not seen (D2611) or is
  his reading to settle; they go to him as the look page's questions (§16).

## 15. Gate counts

GitHub's run on c893bf8d3 (the walk's fix): 26 checks passed, none failed (2 skipped by design — the PC gates, the
deploy); Docs guard, Secrets scan and GitHub Pages green. On his PC: `ui/placeholderdoors.test.tsx` 82 of 82; the
desktop re-walk 59 PASS · 0 FAIL · 0 errors. The full unit suite and the browser tests: GitHub's run (D1086).
GitHub's run on 46fd8feb6 (his three answers built): 27 passed, none failed (2 skipped by design). The re-walk of them
(chat 219): 197 PASS · 0 FAIL · 0 errors across the five scripts.

## 16. What the check found, and each disposition

**Before the walk (chat 213), from the scenario designers — each reproduced in a unit test that failed first:**
1. The Inputs calendar's Delete / Backspace on another man's one-man input said "Only Hex or an admin can delete this
   input", no filer, no full stop (Fable M1, Astra) — confirmed-new (D2944 changed every other door) — **fixed**,
   `ui/placeholderdoors.test.tsx` (two tests).
2. The filer named while he can no longer sign in — suspended or archived (Fable M7; Astra 23) — confirmed-new —
   **fixed**: named only while his account is on and he is on the roster; of `by` / `grpBy`, the one who may (Fable M8) —
   `leavewar/groupwrite.test.ts`.
3. A refused move of an input filed for ALL AVAIL / ALL alone said the one-man line, "Only ALL AVAIL or an admin …"
   (Astra 3) — confirmed-new (on `main` it said the untrue "Only a scheduler can move …") — **fixed**,
   `ui/caldrag.test.tsx` (two tests).

**From the walk (chat 214) — each reproduced by the host on its picture:**
4. The Inputs calendar's Delete / Backspace on an input for ALL AVAIL or ALL, pressed by someone who may not delete it,
   said "Only Ranger — who filed it — or an admin can delete this input" — every other door says "… delete this for
   everyone" (walker B, W13; B run-2/18) — older than this branch (the same line on `main`), on the door chat 213
   changed — **fixed** red first: `ui/placeholderdoors.test.tsx` (four tests, 4 failed → 82 of 82).
5. The shared sentence names a filer who can no longer change the input: Ranger archived (or suspended), Outlaw opens
   the ALL AVAIL input Ranger filed — "Only Ranger — who filed it — or an admin can change this for everyone." (walker B,
   W12, outside its EXPECTED line; B run-2/99) — older than this branch; the same cause chat 213 fixed for the one-man
   line (find 2). Its fix needs words he has not seen — with the filer dropped, "Only an admin can change this for
   everyone." — so by his D2611 the reading goes to him first: **a question at his look**, recommended; filed meanwhile.

**From the code reads (chat 214, §14):**
6. The one-man line names the MAN while he cannot sign in — Hex's account suspended: "Only Hex, Ranger (who filed it) or
   an admin …" (Astra 2; reproduced by the host) — new in this branch's sentence. Its fix needs words he has not seen
   ("Only Ranger (who filed it) or an admin …", "Only an admin …") and weighs against S1 (the line then tells another
   member the account was suspended) — **one question at his look with find 5 and S1**; filed meanwhile.
7. The member's closed-day award card (Astra 3, Opus 5) — the readers split on whether D2941 already covers it: **a
   question at his look**, recommended yes ("Awarded by hand by an admin."); not built.
8. The OIL Earn puck and row hovers naming who answered (Astra 1, Opus 1–2) — new words needed (D2802, D2611, D2441):
   **a question at his look**, recommended a small job of its own (drafted, a fresh Fable adjusting, put to him).
9. The scheduler page's "'overlap' replaces 'misses' everywhere" says more than D2855 (Opus 4) — **filed**, a rules-page
   rewrite with its own two reads (D1738).

**The re-walk (chat 214):** walker B's desktop script re-run whole on the frozen build of c893bf8d3 (`index-EkJg4JaX.js`,
`B/rewalk-1`, 99 pictures): 59 PASS · 0 FAIL · 32 RECORD · 0 errors — the Delete key on the ALL AVAIL input and on the
input of several both say "Only Ranger — who filed it — or an admin can delete this for everyone" (host opened
`rewalk-1/18`).

**The re-walk of his answers (chat 219, 29 Nov 26):** D2947–D2949 built red first by chat 214 (be008bf40); the walkers'
scripts given his new words as their EXPECTED lines and re-run on ONE frozen build of 46fd8feb6 (`index-DqXSy5nh.js`,
served inside the browser), each into its own `rewalk-2` folder:
- **B, desktop** (`r3w-b-desk.mjs` v2, `B/rewalk-2`, 116 pictures): 75 PASS · 0 FAIL · 32 RECORD · 0 errors. New steps:
  Hex (the man) suspended, Ranger able — "Only Ranger (who filed it) or an admin can change this." by the bar, the day and
  the list, the Delete key "… delete this input." (`rewalk-2/88–91`); Hex enabled — both named again (93); Ranger suspended
  or archived — the ALL AVAIL input "Only an admin can change this for everyone." (82, 108); Ranger archived and Hex
  suspended — "Only an admin can change this." from all three openers, the key "Only an admin can delete this input."
  (110–113); Hex archived too — the same (115).
- **A** (`r3w-a-w1/w2/w4.mjs`, `A/rewalk-2-w{1,2,4}`): the ✕'s hover on a kept conflict reads "… on the same 2 items …" on
  Edit Schedule's week list and the Scheduler Board's list, the other kinds unchanged — 55 + 9 + 5 PASS · 0 FAIL · 0 errors.
- **C** (`r3w-c-lw.mjs` v3, `C/rewalk-2`): the member's own award card on a closed day — the grid's hand award and the
  tracker's credit — "Where it came from: Awarded by hand by an admin." (`rewalk-2/13`, 14); 53 PASS · 0 FAIL · 0 errors.
The host opened B 82, 89, 108, 111, 113 and C 13 (the hover is a browser tooltip, read by its words, never pictured).
**A fix is new code:** a fresh Opus read the fix commit alone (`parts/2026-11-29-round3-words-read-narrow-219.md`): the
three fixes right and complete for his words; two older twins and one reading, reproduced by the host in its scratch tests
(N1–N3), none made worse by this branch, filed as one question for him ([R3W-CHECK-LEFT] (4)); one stale walk check
(`mv/mv-10-awards.mjs` B1) given D2948's line. One round; nothing more to read.

**Walk:** `docs/handpass/2026-11-29-round3-words.md` · 830 pictures cited (A 156 + re-walk 2, B 246 + re-walks 99 and
116, C 96 + re-walk 2; re-walk 2 of A and C 117) · 20 surfaces (the roll-call §4's places) · 18 scenarios, every opener of
the input window and every close of each window · MISSING: 1 fixed red-first (find 4); 5 to him at his look (finds 5–8,
S1) — answered, 3 built and re-walked, 1 filed, 1 left; 1 filed (find 9); the narrow read's 3 filed as one question.

**His look (chat 214):** the questions page https://claude.ai/artifact/QWEdgPJ63goSTV1CeSEcbZ (source
`docs/mock/2026-11-29-round3-look/`) — Q1 finds 5, 6 and S1 (the three drafted lines read by a fresh Fable, kept); Q2
find 7; Q3 find 8; Q4, Q5 D2946's reading and Fable's "the same"; Q6 W16's tapped credit; Q7 W5; the rest "for your eye".
The preview: https://seejiaokai.github.io/Raptor/ (`gh-pages`, c893bf8d3 built with base /Raptor/).

**To him, with pictures, not changed (lesson 33 — siblings; lesson 32 — readings):**
- **From the walk:** W3 — the man moved to the other front seat of the same line, or the line's times moved: stays
  hidden; moved to a third overlapping line: a new, unhidden Conflict (A run-10). W5 — "Ranger — Conflict: in two seats
  on VL BFM (T/O 12:40) at once" gets "2 items" / "the same two items" though one line (A run-11). W6 — a ground row
  retyped stays hidden under its new words; a line removed and made again brings the Conflict back unhidden (A run-9).
  W4 — the standby line set to fly: the two hidden "Overlaps standby" lines become two new, unhidden Conflicts
  (A run-14). W16 — a credit Saber gave by tapping an unlit puck in OIL Earn, then published, reads "Worked out by the
  app from an accepted duty input." (C run-3/09); a Saturday of a desk and a Duty answered Yes reads only the schedule's
  sentence, the input's hours folded in; with a hand award added the day's list shows "OIL earned (Duty) … · given by
  Weekend/PH — From the published schedule." beside "OIL award" with no source line (C run-3/24–27). W14 — the puck
  hovers "Reaper — whoever filed this Duty answered No to OIL; tap to credit him anyway", "Ranger answered No for this
  Duty — tap to put him on it anyway", the row's "This request follows the answer of whoever filed it …" (C run-5);
  and on a phone the note "tap a puck to stop that man earning…" above a hint that says to tap an unlit puck to credit
  one (C). W15 — the member's closed-day card "Given by an admin — only an admin can change it." (C run-3/13). W10 —
  Ranger, the switch off, told "Only Hex or an admin can change this." of his own filing, where his shared input says
  "Filing for other people is switched off — an admin can change this." (B). The shared toasts end with no full stop
  where the one-man lines have one (B run-2/18 beside 15).
- Siblings: the OIL Earn puck hovers "Ace answered No for this … — tap to put him on it anyway", "Ace — whoever filed this
  … answered No to OIL; tap to credit him anyway", and the count's "This request follows the answer of whoever filed it"
  (D2802: the words name nobody); the member's closed-day award card "Given by an admin — only an admin can change it."
  beside D2941's "Awarded by hand by an admin."; the warning's own "Misses the flight brief …" under the "Overlap …"
  heading, and alone on the Scheduler Board (D2427, filed); the Logic page's "… or a missed brief"; the filer told
  "Only Ace or an admin can change this." with the switch off, where a shared input tells him the switch is off (Fable R-h).
- Readings: D2946's "on 2 items" — the same two items (the app's rule) or any two (W3, a case each side); two seats on one
  line called "2 items" (W5); the same two ROWS, not the same two things by name (W6); a standby line set to fly ends the
  hide (W4); a credit an admin tapped in OIL Earn reads "Worked out by the app from the published schedule." (W16, D2940
  "not manually given"); "an accepted duty input" where nobody pressed Accept (W16); F6's "the man it is for" and "busy"
  beside an input of several, ATT B and a standby Meeting (W17).
- Fable's form read of D2946 (`docs/superpowers/briefs/2026-11-29-d2946-hover-form-fable.md`): no form change; five word
  suggestions for him, the first "on the same 2 items".
