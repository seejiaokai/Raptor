Opus 5.5 (claude-opus-5-5)

# Walker D's report — S2 card answers + the posting guard, his PC (chat 244's FULL check, 4 Dec 26)

**Written as the walk goes; a stopped run keeps what it found.**

Set-up: Chromium STARTED at 1.25 (`--force-device-scale-factor=1.25`), window 1536×730, nothing emulated (the page
reads 1536×730 at density 1.25 on every load). The frozen build `D:/wt/u6c-dist-3b1e19143`, bundle
`index-BSYqDXQl.js` — checked on every load. Served inside the test browser (`serveDist`, origin
`http://localhost:4801`, no port bound). The worlds copied to `raptor-port/.tmp/n244-d/worlds/` and laid with
`layWorld` into a fresh context per step. The real clock (4 Dec 26, Singapore). Every set-up by presses on screen.
Fonts: the test browser draws Arial — his PC's Windows draws the same family, so fits here hold for his PC.

Scripts: `raptor-port/scripts/handpass/n244/d/` (`d-lib.mjs`, `d-lw.mjs`, `d-run.mjs`, `d-probe*.mjs`, `d-s*.mjs`).
Pictures: `raptor-port/docs/img/handpass/2026-12-04-msq-s2-u6c/d/`. Logs: `raptor-port/.tmp/n244-d/`.

Cast used: Hunter (`ad2`, 142's admin), Kestrel (`ad9`, 149's admin), Saber (`ad`). **Ground crewmen:** 142's
Personnel rows Cotter, Ratchet, Widget; 149 has none on the grid (its groups: SXO, OPS P, IWSO, OPS W, OCU).
**A man with no sign-in:** Anvil (142) — his one-day sheet's line reads "On 4 Dec: archived." with no "account
suspended"; Admin → Users reads "no sign-in" on his row (as on Blade's, Cobra's, Comet's).

**The scripts' own pass/fail lines in the logs are first readings:** where a log line says FAIL and this report says
PASS (D8's first double-click read, D10's "Undo post out" read counting the world's own Cinch, D11's "None" hit, A1's
first Save that pressed off screen), the report gives the re-walk or the picture that settled it.

**Walk: 135 pictures · 36 of my run's 37 scenarios walked (F11 found no door; A12's published half not walked) · 1 open
finding (a FAIL candidate) + 3 leads to check.** Walking time about 32 minutes of the 90 cap (16:33–17:05 UTC).

**In short:** the posting guard holds on every door I could reach on his PC. All three sheets — the one-day sheet, the
drag window, an existing posting's sheet — always had exactly one chip lit: opening on Overseas Sqn for a fresh posting,
on the saved choice for an existing one; the lit chip tapped once, five times fast, or by Space / Enter changed nothing
and saved nothing; an armed Delete card stayed through taps on the lit Delete and left by Cancel, Escape, another chip,
✕, a press on the grid or leaving the page — never a sheet with none lit, nobody deleted by accident. Choices were never
carried from one man to the next. Refusals (a master admin, himself, a date before a post-in) kept the chip lit and named
the real reason; the "Pick Overseas Sqn…" sentence never showed on a fresh sheet. Double posts made one posting. The
top bar's Undo/Redo never touched a posting. No Transfer and no "nothing else" words anywhere.

**The one FAIL candidate:** with the Delete question card up, a tap on the posting sheet itself but off the card leaves the
card up (one-day sheet and existing sheet alike); only a tap outside the whole sheet closes it — and then it closes the
sheet too. S7 lists "a tap outside" among the ways the card is left. Nothing is ever saved or deleted by it. Host to judge.

(Results follow, group by group.)

## D1 — the one-day sheet's chips (A2, F1, F2, F7 / S6) — Hunter, 142, a day → ⋯ → Post out

⋯ on an ordinary 142 day lists Attach · Other · Post out · Post in (no Transfer). The sheet: POSTING · three chips in
the order Overseas Sqn · Delete · SANS, "✓ Overseas Sqn" lit (`aria-pressed` and class agree on every read), PO FROM
the day pressed, the line under it, the Post out button.

| Scenario | Mark | What the screen showed | Pictures |
|---|---|---|---|
| A2/F1 opens on Overseas | PASS | Anvil (no sign-in): Overseas lit alone, line "On 4 Dec: archived."; no Transfer anywhere on the sheet | D1-1-opens-overseas |
| F1 lit Overseas tapped once, then 5 times fast (70 ms apart) | PASS | still lit alone, line unchanged, nothing written to the browser's store (its fingerprint unchanged) | D1-2-lit-overseas-tapped-x6 |
| A2 SANS picked, lit SANS tapped once and 5 fast, back to Overseas | PASS | SANS lit alone throughout, line "On 4 Dec: becomes SANS."; back to Overseas lit alone | D1-3-lit-sans-tapped-x6 |
| F7/S6 Space, then Enter, on the lit chip (the keys on it after its own press) | PASS | nothing changed — Overseas lit, sheet open, nothing written | D1-4-keys-space-enter-on-lit |
| F7 Tab to the next chip, Space picks it; Shift+Tab back, Space | PASS | Tab moved the keys to Delete, Space lit Delete alone (line: "…the app deletes him automatically. Days he flew keep his puck."); Shift+Tab to Overseas, Space lit it alone | — |
| A2 date moved to Sun 20 Dec, Post out | PASS | sheet closed; one posting: Anvil's row hatched "PO" from 20 Dec (19 Dec drawn as his last day); his posted-out day reopens the existing sheet with Overseas lit, PO FROM 20 Dec | D1-5, D1-6, D1-7 |
| F2 Delete picked, tapped again | PASS | Delete still lit alone, no card (the card comes from Post out) | D1-8 |
| F2/S7 Post out → card "Delete Cobra?"; the lit Delete chip tapped once, then 5 fast with the card up | PASS | the card stays, one card drawn, Delete lit, nothing written, Cobra still on the grid | D1-9, D1-10 |
| F2 card up, Overseas tapped | PASS | card gone, Overseas lit alone, nothing posted | D1-11 |
| S7 card left by its Cancel / by Escape | PASS | card gone, sheet stays, Delete still lit alone (a fresh sheet: Delete is the pick), nothing written | D1-12-card-closed-by-cancel, …-escape |
| S7 / A39 card and "a tap outside" | **FAIL candidate — host to judge** | A tap on the sheet itself, off the card (its blank lower right, or its title row), leaves the card up, Delete lit, nothing written. A tap on the grid outside the sheet closes the sheet and the card together (the sheet is modal: a see-through scrim covers the grid), nothing written. So "a tap outside" leaves the card only when it is outside the whole sheet. S7 lists "a tap outside" among the ways the card is left; the design rule "A click-open popup closes on a click outside it" would expect the in-sheet tap to close it. The same holds on the existing posting's sheet (D3 below). **Presses:** Hunter, Leave War, Cobra's 4 Dec → ⋯ → Post out → Delete → Post out (card up) → press the sheet's blank area right of Post out (or its title row) → the card stays. | D1-13-outside-sheet-blank-right, D1-14-outside-sheet-title (card still up, the press ringed), D1-15-outside-grid-above-sheet, D1-16-outside-grid-left-of-sheet (sheet closed) |

## D6 — a choice never carried from one man to the next (F8, F10; F9, F32 below)

| Scenario | Mark | What the screen showed | Pictures |
|---|---|---|---|
| F8 SANS picked on Comet, closed by ✕; Cotter (ground crew) → Post out | PASS | Cotter's sheet: two chips (Overseas Sqn, Delete — no SANS), Overseas lit; posted 21 Dec, no "Ground crew can't be made SANS" | D6-2 |
| F8 (L4) the grid behind the open one-day sheet pressed | RECORD | The one-day sheet is modal: a press on the grid outside it closes the sheet (nothing written); the cell under the sheet cannot be reached. So no second man's sheet can open while the first is up — the carry-over F8 fears cannot arise by that road. | D6-1, D1-15, D1-16 |
| F10 Delete picked on Forge, closed; Blade → Post out | PASS | Blade's sheet opens on Overseas lit alone | D6-3 |
| F32 (L4) Blade's existing sheet with Delete armed; Cobra's posted-out day pressed on the grid beside it | RECORD | the existing sheet is modal too: the press landed on its see-through scrim and closed Blade's sheet and card (nothing written); Cobra's sheet, opened next, showed his own SANS lit, no card — no armed Delete carried to him | D6-6 |

## D2 — the drag window (A3, F3 PC part; F9, F10 in the drag window)

| Scenario | Mark | What the screen showed | Pictures |
|---|---|---|---|
| A3 Kestrel, a slow drag 7→10 Dec on Falcon (149, WSO) → ⋯ → Post out | PASS | window "Falcon · 7–10 Dec · 4 days"; ⋯ Attach · Other · Post out · Post in; Post out: "Falcon Post out", Overseas lit alone, PO FROM 7 Dec (the selection's first day) | D2-1 |
| A3/F3 lit chips tapped (Overseas ×1, ×5; SANS ×1, ×5; Delete, again) | PASS | one lit throughout, no card from a chip, nothing written | D2-2 |
| F3/S7 Post out → "Delete Falcon?"; lit Delete ×1 and ×5 with the card up | PASS | card stays, one card, Falcon on the grid, nothing written | D2-3, D2-4 |
| F3 card up, Overseas tapped | PASS | card gone, Overseas lit, nothing posted | D2-5 |
| S7 card left by Cancel, by Escape | PASS | card gone, window stays, Delete lit alone | D2-6 |
| A3 date moved to 22 Dec, Post out | PASS | window closed; one posting; his posted-out day's sheet: Overseas lit, PO FROM 22 Dec | D2-7, D2-8 |
| A3 a quick drag right to left, 17→14 Dec | PASS | window "14–17 Dec · 4 days" — the drag landed on Kestrel himself (149's last admin): his sheet adds the amber line "Kestrel is 149's last admin. The posting waits until 149 has another admin." and Overseas lit alone | D2-9 |
| A3 several people selected (a drag down across rows) | PASS | window "Merlin, Harrier, Falcon · 15–16 Dec · 2 days"; ⋯ Attach · Other only — no Post out, no Post in | D2-10 |
| F10 Delete on Havoc in the drag window, closed; Trident dragged → Post out | PASS | Trident's opens on Overseas lit alone | D2-12 |
| F9 SANS on Havoc, window closed by ✕, Ratchet (ground crew) dragged → Post out | PASS | Ratchet's window: two chips (Overseas Sqn, Delete), Overseas lit alone, "On 7 Dec: archived."; posted 28 Dec in the first run with no refusal | D2-14 |
| F9 (L4) the same with the drag window left open | RECORD / NOT WALKED | the window (560×279 at the screen's middle) stood over Ratchet's 7–9 Dec cells — my drag pressed the window's form, so the window stayed "Havoc" (D2-11, D2-13: not the app's fault). A second try looked for any Ratchet day beside the window (24–31 Dec) and found none in sight without scrolling the grid; not walked further. The drag window is not modal (unlike the one-day sheet), so this road exists for a person who scrolls the grid first | D2-11, D2-13 |

## D3 — an existing posting's sheet (A4, F4, F5) — postings made by presses, dated Sun 20 Dec; his posted-out day tapped

| Scenario | Mark | What the screen showed | Pictures |
|---|---|---|---|
| A4/F4 Blade's Overseas posting: reopens on it; lit chip ×1, ×5; close and reopen | PASS | "Posted out" sheet: Overseas lit alone, PO FROM 20 Dec, "On 20 Dec: archived."; taps change nothing, nothing written; reopened the same | D3-1-Blade…, D3-2-Blade… |
| A4/F4 Cobra's SANS posting | PASS | SANS lit alone, "On 20 Dec: becomes SANS."; lit SANS ×1/×5 nothing | D3-1-Cobra…, D3-2-Cobra… |
| A4/F4 Comet's Delete posting | PASS | Delete lit alone, line "On 20 Dec the app deletes him automatically. Days he flew keep his puck."; lit Delete ×1/×5: no card, nothing deleted, nothing written | D3-1-Comet…, D3-2-Comet… |
| F5 Overseas → SANS → Overseas → Delete (card) → Cancel | PASS | SANS and Overseas each saved at once; Delete raised "Delete Blade?" hanging from the Delete chip; Cancel → Overseas (the saved chip) lit alone, never none | D3-3, D3-4 |
| F5 the card left by Escape / a tap on the grid / ✕ / leaving the Leave War for Quals and back; each reopened | PASS | each: reopened on Overseas lit alone, no card, nothing written | D3-5-…-escape, …-outside-grid, …-x, …-leave-page |
| F5 the card and a tap on the sheet itself, off the card | **same as D1's FAIL candidate** | card stays up (reopening afterwards shows Overseas, nothing written) | D3-5-blade-card-then-outside-sheet |

## D4 — Delete armed, then chips (A5, F25, F26 / S7) — Blade's Overseas posting

| Scenario | Mark | What the screen showed | Pictures |
|---|---|---|---|
| F25 Delete armed, then the saved chip (Overseas) | PASS | card gone, Overseas lit alone, nothing re-saved (store unchanged) | D4-1 |
| A5/F25 Delete armed, then SANS | PASS | card gone, SANS saved and lit alone; reopened: SANS | D4-2 |
| F26/S7 Delete armed; lit Delete ×1 and ×5 fast | PASS | card stays, one card, nothing written, Blade on the grid; its Cancel on screen (at 631 of 730); Cancel → Overseas lit alone | D4-3, D4-4 |

## D5 — a Delete date brought forward (A6, F27) — Comet's Delete posting, 20 Dec

Moving PO FROM to today raised "Delete Comet now?" hanging from the date box, the box reading Fri 4 Dec 26 and the line
"On 4 Dec the app deletes him automatically…" while it is up. **The card covers the three chips and the title** (picture
D5-2-overseas-after), so F27's (a) "tap the lit Delete chip" and (b) "tap Overseas" with the question up cannot be done by
a person: the chips are under the card. My two scripted presses at the chips' middles landed on the card instead — (a) on
its Cancel (the question closed, the date back to 20 Dec), (b) on its blank body (nothing happened). Recorded as such, not
as the chips' behaviour.

| Scenario | Mark | What the screen showed | Pictures |
|---|---|---|---|
| F27 (a)/(b) the chips with the question up | RECORD | the chips are covered by the question card; not reachable | D5-1-lit-delete…, D5-2-lit-delete-after, D5-1-overseas…, D5-2-overseas-after |
| F27 (c) Cancel, (d) Escape, (e) ✕, (f) leave the Leave War and come back — then reload | PASS | each: nothing written; after the reload Comet still on the grid, his sheet Delete lit alone, PO FROM 20 Dec | D5-1-*/D5-2-* for cancel, escape, x, leave-page |
| A6 date moved to yesterday (3 Dec) | PASS | "Delete Comet now?" beside the date; Cancel → 20 Dec back | D5-3 |
| A6 future to future (20 → 27 Dec) and back | PASS | no question; each move saved; Comet not deleted | D5-4 |

## D7 — refusals keep a chip lit and name the real reason (F12, F13, F14, F30, F31)

| Scenario | Mark | What the screen showed | Pictures |
|---|---|---|---|
| F13 Hunter posts Saber (master) Overseas, 20 Dec | PASS | refused in the sheet: "Only a master admin can do that"; Overseas still lit, sheet up. Then SANS → posted (sheet closed). (S4-style note for him: the line under the chips said "archived, account suspended" before the press, nothing warned first.) | D7-1, D7-2 |
| F14 Hunter deletes himself (Delete → Post out → card's Delete) | PASS | "You can't delete yourself — ask another admin", Delete still lit, sheet up; pressed again: the same sentence, drawn once | D7-3, D7-4 |
| F14 then the lit Delete tapped, then Overseas | RECORD | lit Delete tap: nothing changes, the refusal sentence stays; Overseas: lit alone, the sentence goes, line "On 20 Dec: archived, account suspended." (not posted — closed by ✕) | D7-5 |
| F30 Basher, PO FROM moved to 10 Dec (before his 14 Dec post-in) | PASS | refused: "Basher was posted out on 3 Dec 26 and came back on 14 Dec 26 — an earlier stint's dates can't be moved here." — never the "Pick Overseas Sqn…" sentence; Overseas still lit; pressed again: once; lit chip tapped: sentence stays (nothing was fixed); 27 Dec → posted | D7-6, D7-7, D7-8 |
| F31 can the date be emptied? | PASS | the PO FROM box is a button opening the app's calendar; Backspace and Delete on it change nothing; the date stays 4 Dec; no empty state exists | D7-9 |
| F12 Hunter (Plan of 149) on 149's Falcon | PASS | 149 picked: one-day sheet Overseas lit alone; Post out 20 Dec went through with no sentence | D7-10 |
| F12 a man archived by hand (Wisp, Archive on Admin → Users, no question asked) — his Leave War day | PASS | the posting sheet opens locked: no chips, one amber line "Wisp was archived on Admin → Users — restore him there", PO FROM box still drawn (reading 4 Dec) | D7-12-wisp-archived-by-hand-2026-12-04, …-2026-12-08 |
| F12 a man archived by his own posting (Anvil, Overseas dated today, ran) — his posted-out day | RECORD | NOT locked: the sheet opens with three chips, Overseas lit alone, "On 4 Dec: archived." — the posting that archived him stays changeable on his sheet (D8's ran half shows such a change taken back cleanly). A deleted man: NOT WALKED | D7-11 |

## D8 — quick taps and double posts (F28, F29)

| Scenario | Mark | What the screen showed | Pictures |
|---|---|---|---|
| F28 existing Overseas posting ahead: SANS, Overseas, SANS within about 0.6 s | PASS | SANS lit alone, saved; reopened SANS | D8-1 |
| F28 the ran half: Blade posted Overseas dated today (ran: archived), then on his sheet SANS, Overseas, SANS within about 0.6 s | PASS | final SANS lit alone, "On 4 Dec: becomes SANS."; the bell gained ONE line for him, "Posted out · now SANS" (the archive's line taken back, not doubled); Users: Blade back under People, "posted out 4 Dec · SANS", no Archived fold left | D8-7, D8-8, D8-9 |
| F29 double click on the one-day sheet's Post out | PASS | one posting (one end drawn), no refusal flashed, sheet closed | D8-2 |
| F29 double click on the drag window's Post out | PASS | one posting, no refusal flashed | D8-3 |
| F29 double click on the card's Delete, PO FROM today (Nomad) | PASS | deleted once: the bell gained one "Nomad · Fri 4 Dec / Posted out · deleted" line; Admin → Users search "nomad" → "Nobody matches.", People 59 → 58; no error, no refusal. (The Leave War grid keeps his row for the year, hatched PO from 4 Dec, as it does for a single-press delete — Trident in D10b; my first run's "still on the grid" test was the wrong measure.) | D8-4, D8-5, D8-6 |

## D9 — the top bar's Undo/Redo is not a posting door (A9)

| Scenario | Mark | What the screen showed | Pictures |
|---|---|---|---|
| A9 Undo ×2 / Redo ×2 around a posting (first run: no leave edits made — my script missed the leave button) | PASS | Undo greyed throughout, its hover: "Adding, archiving or restoring a person, and a posting, aren't undone here — use Restore, Delete or the posting sheet's own Undo. A delete is final."; the posting untouched | D9-1 |
| A9 re-walk: OL on Piston 9 Dec, Warden posted 20 Dec, OL on Piston 10 Dec; top-bar Undo ×3, Redo ×2 | PASS | Undo 1: the 10 Dec OL goes ("Undid: placing and approving leave"); Undo 2: the 9 Dec OL goes, note "Undid: placing and approving leave — the later posting stays; it isn't undone here."; Undo then greyed with the hover above; Undo 3 nothing; Redo ×2 brings both leaves back ("Redid: placing and approving leave"); Warden's posting hatch untouched by every press | D9-4 |
| A9 "Undo post out" on its sheet; then the top bar | PASS | the posting gone (no hatch), sheet closed, no passing note; top-bar Undo / Redo then change nothing | D9-2 |
| A9 Delete armed, sheet left by ✕, top bar pressed, reopened | PASS | reopened on Overseas, no card | D9-3 |

## D10 — both sides of the seam (A12, F36, F37)

| Scenario | Mark | What the screen showed | Pictures |
|---|---|---|---|
| F36 three postings dated 20 Dec — Blade Overseas (one-day sheet), Cobra SANS (drag window), Comet Delete (one-day sheet, card confirmed) | PASS | Admin → Users: People · 56, "▾ Outgoing · 4" listing Blade "POSTING OUT 20 DEC · OVERSEAS SQN", Cobra "… · SANS", Comet "… · AUTO DELETE", Cinch (the world's, 4 Jan); none of the three under People; jumps People 56 · Outgoing 4 · Incoming 1 · From other squadrons 1; Admin → Squadrons still "142 · Home base · 59 people" (unchanged till the date, 56 + 3); Approvals: "Blade · posting out 20 Dec · Overseas Sqn"; Quals: Cobra's row already reads "Cobra SANS" on Quals' Leave-War-side list (see leads), the three rows hatched PO from 20 Dec on Quals' year strip | D10-1 (my own press folded Outgoing in this one — see D10-9), D10-2, D10-3, D10-9, D10-10 |
| F36 "Undo post out" on each, then a reload | PASS | each sheet closed with no passing note; Users back to People · 59, Outgoing · 1 (Cinch only), no tags on the three; the same after a reload | D10-4 |
| F37 dated today (runs at once): Anvil Overseas, Vandal SANS, Trident Delete | PASS | bell, one line each: "Anvil · Fri 4 Dec / Posted out · archived" (no sign-in, so no "account suspended"), "Vandal … / Posted out · now SANS", "Trident … / Posted out · deleted"; Users: People · 57, "▸ Archived · 1" holding Anvil ("Archived 4 Dec 26 by his posting (Overseas Sqn)"), Vandal under People "posted out 4 Dec · SANS", Trident gone; nobody under Outgoing but Cinch; Quals: "Vandal SANS". The Leave War grid keeps all three rows for the year, hatched PO from 4 Dec | D10-5, D10-6, D10-7, D10-8 |
| A12 the schedule half: Overseas / SANS / Delete dated Thu 16 Jul 26 (Warden, Blade, Anvil — all on that week) | RECORD | The schedule's own week in `cards` is Mon 13 – Sun 19 Jul 26 ("Monday Jul 13 · Today"), every day DRAFT, while postings run on the real day (4 Dec 26) — two clocks (walk-scripts §7). A 16 Jul date is therefore past and ran at once (Anvil's Delete asked "Delete Anvil?" first). Bell: one line each. Edit Schedule afterwards: the same pucks on the same days (Warden, Anvil still on 17, 22, 24 Jul), issue counts unchanged — by the real calendar those days are past, where a deleted or archived man's days are kept. View-only Sched: DRAFT days, the same names. "Undo post out" on Warden and Blade went through | D10-11, D10-12, D10-13, D10-14 |
| A12 the published half (before/after publishing the affected day) | NOT WALKED | every day of the schedule's week is a draft, and its week is July while postings run in December; publishing needs the four sign-offs and the OIL questions — beyond this run; the published-record side wants a test with both clocks pinned (walk-scripts §7) or a walk of its own | — |

## D11 — no Transfer, no leftover "nothing else" words (F38, F39, F97)

| Scenario | Mark | What the screen showed | Pictures |
|---|---|---|---|
| F38 Transfer anywhere | PASS | no "Transfer" on any of the three sheets with any chip lit, the bell, the Users page, Blade's open row, Help | D11-1, D11-2, D11-9 |
| F38/F97 the words "nothing else", "off the manpower", "un-pick", "undefined", "null", "NaN" | PASS | none on the three sheets (each chip lit in turn), the bell, Users, the open row, the role table, Help. (The search's only hits were the access buttons' "None" on the opened row — "149 None · View · Plan" — not a posting outcome.) | D11-1, D11-2, D11-8, D11-9 |
| F39 Admin → Users has no Post out of its own | PASS | Blade's open row (an Outgoing man, posting set): Callsign/Name, Role, the access line per squadron (None · View · Plan), Give sign-in, Archive, Delete, Cancel — no posting control, no outcome choice | D11-2 |
| F97 the change history after a chip change | RECORD | the top bar's "Changes — every change this week, and who made it" is Edit Schedule's week history: no posting lines in it at all (a posting's changes are not listed there); nothing reading "none" | D11-7 |

## D12 — close every layer (A39, PC)

| Scenario | Mark | What the screen showed | Pictures |
|---|---|---|---|
| the one-day sheet's PO FROM calendar: Escape / a tap on the sheet / a day picked | PASS | each closes the calendar only; the sheet stays, Overseas lit; a picked day becomes PO FROM | D12-1 |
| the existing sheet's calendar: Escape / a tap on the sheet | PASS | the calendar closes, the sheet stays, nothing written | — |
| the drag window's calendar: Escape, then Escape again | PASS | the first closes the calendar only; the second closes the window | D12-2 |
| a Delete card up, then Admin → Users, then back | PASS | no card on Users; back on the Leave War the sheet and the card are gone | — |
| Users: Filter by Escape and by a press on the search box; an open row by Escape and by Cancel | PASS | each closes its own layer | D12-3 |
| the Delete card and a tap on the sheet off the card | see D1's FAIL candidate | | |

## PU-D — the plain-user round (A1, F96, F100)

| Scenario | Mark | What the screen showed | Pictures |
|---|---|---|---|
| A1 Users: the world whole, search "outlaw", cleared | PASS | People · 59 and four jumps on load; "outlaw" → People with Outlaw alone; cleared → the whole list back | — |
| A1 Filter opened and closed | PASS | | — |
| A1 a row opened (Outlaw), "View" of 149 picked, Cancel | PASS | nothing written, the row closed; reopened: "None" still lit | PU-1, PU-16 |
| A1 the same, Save | PASS | the passing note "Saved", the store written; the row closes (his row shows no access words — Ranger's, with the world's View of 149, does not either) | PU-11, PU-14 |
| A1 the admin's own row (Hunter) | PASS | does not open | — |
| A1 "+ Add a person" opened, Cancel | PASS | the form opens at the top, Cancel closes it | PU-3 |
| A1 the Leave War: an OL placed on Piston's 9 Dec, reopened, Escape | PASS | the cell reads OL; reopened, the day's sheet; Escape closes it; the Inputs page lists "Piston · OL" | PU-4, PU-5, PU-15 |
| F100 Post in untouched | PASS | ⋯ (one day and drag): Attach · Other · Post out · Post in; the Post in sheets have no chips — "PI FROM … Their first day in the squadron. Days before it are blank and count nobody — leave can still be dated there."; Basher's pre-joining day opens his Post in sheet ("Back from a posting on 3 Dec 26 — on the manpower from 14 Dec 26…") | PU-6, PU-7, PU-8 |
| F96 the everyday task: "he's going to 149" | SHOW HIM | Post out offers exactly Overseas Sqn · Delete · SANS, Overseas lit; tapping it does nothing; nothing on the sheet speaks of a move to another squadron. What each does if picked for a move: Overseas archives him and suspends his sign-in (a man with no sign-in: archived); SANS keeps him flying with 142 as SANS; Delete removes him. The likeliest pick is the lit Overseas Sqn — he would be archived from 142 on the date, as D3164 intends until Transfer | PU-9 |
| the bell opened and closed | PASS | | PU-10 |

## If time — F11 (S8): a SANS man made ground crew

| Scenario | Mark | What the screen showed | Pictures |
|---|---|---|---|
| F11 Cobra posted SANS (20 Dec), then made ground crew | NOT WALKED (no door found) — SHOW HIM | I found no control that changes an existing man's seat to ground crew: his Quals row holds CAT, flight, quals ticks; Quals' "Personnel" button is a view filter (Pilots · WSOs · Personnel · All), not his seat; his Admin → Users row has no seat. His posting sheet stayed SANS lit. If no door exists the state F11 fears cannot be made through the app (§7.7) — to confirm by the host from the rulings, not from me | D11-3, D11-4, D11-5, D11-6 |

## What was NOT walked, each with its reason

- A12's published half (above): the schedule's week is all drafts and on another clock; wants a test or a walk of its own.
- F9 with the drag window left open on clear days: the window covered the ground crewman's days; not walked further.
- F12's deleted man's sheet.
- F11: no seat door found.
- Every phone part: walker P's.
- A second admin's change under an open sheet (F33): set aside in the combined list (two tabs never sync).

## Leads seen in passing — "to check", not findings (no rulings read against them beyond what is quoted)

1. **Vandal posted SANS dated today:** his Leave War row is hatched "PO" from 4 Dec like Trident's (deleted) and Anvil's
   (archived) (D10-6). People & accounts' D283 line: "with SANS off the Leave War… the war still shows him in his old
   place, his name wearing the purple SANS line, his leave untracked". Whether the war's SANS setting is on in `cards`,
   and whether the hatch is the "untracked" look, I did not check. Not part of this change.
2. **Cobra's SANS posting dated 20 Dec:** Quals' list read "Cobra SANS" while the date was still ahead (D10-3) — D2313: "a
   man counts as SANS only from his SANS date, on every screen". Read from a text dump of Quals' rows; not pictured on
   that cell; to check. Not part of this change.
3. **After "Undo post out" on Blade's ran SANS posting (16 Jul):** his puck on Thu 16 Jul in Edit Schedule wore a
   warning class it did not wear before (read from the page's classes, not seen on a picture). To check.

## Lessons of §7.11 my scenarios name — what showed

- **L1** (state × reading): each sheet × each chip × each press (×1, ×5, keys) read every time — one lit throughout.
- **L3** (what tells him it happened): an existing sheet's chip change saves with no passing note (the chip is the
  feedback); "Undo post out" closes the sheet with no note; the top bar's Undo says when a posting stays.
- **L4** (the page behind a window): both posting sheets are modal (a scrim) — a press behind closes them; the drag window is
  not, and covers the cells under it.
- **L12** (every door): one-day, drag, existing — each walked for every chip and the card.
- **L16** (after a refusal): Basher's refused date, pressed again: the sentence once; a lit-chip tap leaves it; a good date posts.
- **L19** (every window closed each way): the card by Cancel, Escape, another chip, the grid, ✕, leaving the page — and the
  one gap: a tap on the sheet off the card leaves it up (the FAIL candidate).
- **L22** (drawn, first frames): every chip read by its painted state (`aria-pressed` and its class agreed on every read).
- **L23** (what a tap opens): a posted-out day opens the posting sheet; a pre-joining day the Post in sheet; an archived-by-
  hand man's day a locked sheet.
- **L25** (every place): Users Outgoing, Squadrons, Approvals, Quals, the bell, the schedule week.
- **L27** (neighbours not moving): chips never moved on a press (the same boxes read each time).
- **L28**: the date question's card covers the chips — what a press there reaches (the card) named.
- **L32/L33**: F96 and S8 pictured to show him; every line read as its reader — no "none" or "nothing else" anywhere.
- **L42** (A9 names it — a change put back): A9's Undo/Redo around a posting walked; the posting never moved.

## Gestures — what only his PC's real mouse or keyboard can show

Every press here is Playwright's mouse at a part's measured middle in a Chromium started at 125%; the double clicks are
the browser's own double click. A real mouse's double click at his speed, and a trackpad tap, are his PC's to confirm.

## Scripts

`raptor-port/scripts/handpass/n244/d/`: `d-lib.mjs` (copied from U6's walker D lib, constants changed; ring copied from
the cards kit), `d-lw.mjs` (Leave War doors), `d-run.mjs` (step runner), `d-s3x.mjs` (a posting by presses),
`d-probe.mjs`, `d-probe2.mjs`, `d-probe3.mjs`, `d-s1.mjs`, `d-s1b.mjs`, `d-s2.mjs`, `d-s3.mjs`, `d-s4.mjs`, `d-s5.mjs`,
`d-s6.mjs`, `d-s7.mjs`, `d-s8.mjs`, `d-s9.mjs`, `d-s10.mjs`, `d-s11.mjs`. Logs and results: `raptor-port/.tmp/n244-d/`
(`run-log.txt`, `*-results.json`, `s*-out.txt`). Every browser was closed by each script's end; no server was started.
Console errors, page errors and failed requests: none on any page of any run.
