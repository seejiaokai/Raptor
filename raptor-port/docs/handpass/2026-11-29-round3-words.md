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

## 6. The five sizing lines (§7.0)

## 7. The plain-user round (§7.0a)

## 8. The walk — orders walked, what the screen said

## 9. Cases carried by a test, each with its test and what it proves

## 10. Pictures

## 11. Break tests

## 12. Errors seen

## 13. What was NOT walked, and why

## 14. The code reads (Astra and a fresh, blind Opus)

## 15. Gate counts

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

**To him, with pictures, not changed (lesson 33 — siblings; lesson 32 — readings):**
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
